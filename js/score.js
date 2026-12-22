// Poengutregning ut fra fasiten (et publisert Google-ark, CSV).
// Fasiten fylles ut gradvis gjennom året, og poengene regnes ut på nytt hver gang siden åpnes.
//
// Kolonner i arket (rekkefølgen spiller ingen rolle, store/små bokstaver heller ikke):
//   id        spørsmålets id (fra config.js). Rader uten kjent id hoppes over.
//   fasit     riktig svar. Tomt = ikke avgjort. Flere riktige svar skilles med ; eller komma.
//   avgjort   «ja» (eller x / avkrysset) når svaret er endelig. Ja/Nei- og valgspørsmål regnes
//             som avgjort så snart fasit er fylt ut.
//   poeng     manuelle poeng som overstyrer utregningen, f.eks. «Even: 5; Tina: 3».
//   dato      når det skjedde (vises i «Siste nytt»)
//   kommentar valgfri forklaring
(function () {
  const Q = window.Quiz;
  const { C, questions, key, close, canonicalList, matchCanonical, resultOptions } = Q;

  // ---- CSV ----
  function parseCsv(text) {
    const rows = [];
    let row = [], cell = "", quoted = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (quoted) {
        if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (ch === '"') quoted = false;
        else cell += ch;
      } else if (ch === '"') quoted = true;
      else if (ch === ",") { row.push(cell); cell = ""; }
      else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); rows.push(row); row = []; cell = "";
      } else cell += ch;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    if (!rows.length) return [];
    const head = rows[0].map((h) => h.replace(/^\uFEFF/, "").trim().toLowerCase());
    return rows.slice(1).map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] || "").trim()])));
  }

  // Henter fasiten fra én eller flere adresser (en senere adresse overstyrer en tidligere)
  async function loadFasit() {
    const urls = [].concat(C.fasitUrl || []).filter(Boolean);
    if (!urls.length) return null;
    const fasit = new Map();
    for (const url of urls) {
      const sep = url.includes("?") ? "&" : "?";
      const res = await fetch(url + sep + "t=" + Date.now(), { cache: "no-store" });
      if (!res.ok) throw new Error("Fikk ikke hentet fasiten (" + res.status + ").");
      for (const r of parseCsv(await res.text())) {
        if (r.id && Q.questions.some((q) => q.id === r.id)) fasit.set(r.id, r);
      }
    }
    return fasit;
  }

  // ---- hjelpere ----
  const truthy = (s) => /^(ja|j|x|yes|true|sann|1|✓|✔)$/i.test(String(s || "").trim());
  const splitList = (s) => String(s || "").split(/[;\n]|,(?!\d)/).map((x) => x.trim()).filter(Boolean);
  const toNumber = (s) => {
    const n = Number(String(s).replace(/\s/g, "").replace(",", ".").replace(/[^\d.\-]/g, ""));
    return String(s).trim() !== "" && Number.isFinite(n) ? n : null;
  };
  const normName = (s) => String(s).trim().toLowerCase().replace(/\s+/g, " ");

  // Manuelle poeng: «Even: 5; Helene og Øyvind = 3»
  function manualPoints(text) {
    const out = new Map();
    for (const part of String(text || "").split(/[;\n]/)) {
      const m = part.match(/^(.+?)\s*[:=]\s*(-?\d+(?:[.,]\d+)?)\s*$/);
      if (m) out.set(normName(m[1]), Number(m[2].replace(",", ".")));
    }
    return out;
  }

  // Er et tekstsvar det samme som fasiten? Tåler skrivefeil, kjente navn og bare etternavn.
  function sameText(q, answer, truth) {
    const a = key(answer), t = key(truth);
    if (!a || !t) return false;
    if (a === t) return true;
    const list = canonicalList(resultOptions(q));
    if (list.length) {
      const ca = matchCanonical(a, list), ct = matchCanonical(t, list);
      if (ca && ct) return ca === ct;
    }
    if (close(a, t)) return true;
    // «Jagland» mot «Thorbjørn Jagland» (og omvendt)
    const last = (s) => s.split(" ").pop();
    if (!a.includes(" ") && t.includes(" ") && a.length > 3) return close(a, last(t));
    if (!t.includes(" ") && a.includes(" ") && t.length > 3) return close(t, last(a));
    return false;
  }

  const answered = (v) => Array.isArray(v) ? v.some((x) => String(x || "").trim()) : v != null && String(v).trim() !== "";
  const perItem = (q) => q.pointsEach || (q.count ? (q.points || 0) / q.count : q.points || 0);

  // ---- utregning ----
  // rows: [{ name, answers }]. Gir { byQuestion: Map(id → info), board: [...], settled, news: [...] }
  function score(rows, fasit) {
    const byQuestion = new Map();
    const totals = new Map(rows.map((r) => [r.name, { name: r.name, points: 0, possible: 0, hits: 0 }]));

    for (const q of questions) {
      const f = fasit.get(q.id) || {};
      const truth = (f.fasit || "").trim();
      const hasTruth = truth !== "";
      const manual = manualPoints(f.poeng);
      const final = truthy(f.avgjort) || (hasTruth && (q.type === "yesno" || q.type === "choice"));
      const info = { q, truth, hasTruth, final, status: final ? "avgjort" : hasTruth || manual.size ? "pågår" : "åpen",
        dato: f.dato || "", kommentar: f.kommentar || "", points: new Map(), hitsOf: new Map() };

      // nærmest på tallspørsmål: hvor langt unna var hver enkelt, og hvem var nærmest
      let numberTruth = q.type === "number" && hasTruth ? toNumber(truth) : null;
      let bestDiff = null;
      if (numberTruth != null) {
        const eps = Math.pow(10, -(q.decimals || 0)) / 2;
        const diffs = rows.map((r) => toNumber(r.answers[q.id])).filter((v) => v != null).map((v) => Math.abs(v - numberTruth));
        if (diffs.length) bestDiff = Math.min(...diffs);
        info.exact = bestDiff != null && bestDiff < eps;
        info.eps = eps;
      }

      for (const r of rows) {
        const v = r.answers[q.id];
        let pts = 0, hits = [];
        if (hasTruth && answered(v)) {
          if (q.type === "yesno" || q.type === "choice") {
            if (splitList(truth).concat(truth).some((t) => key(t) === key(v)) ||
                (q.other && !q.options.includes(v) && sameText(q, v, truth))) { pts = q.points || 0; hits = [v]; }
          } else if (q.type === "number") {
            const n = toNumber(v);
            if (n != null) {
              const diff = Math.abs(n - numberTruth);
              if (diff < info.eps) { pts = q.points || 0; hits = [v]; }
              else if (q.closest && !info.exact && diff - bestDiff < info.eps / 10) { pts = q.closest; hits = [v]; }
            }
          } else if (q.type === "multitext" || q.type === "text") {
            const truths = splitList(truth);
            const used = new Set();
            for (const item of (Array.isArray(v) ? v : [v])) {
              const i = truths.findIndex((t, j) => !used.has(j) && sameText(q, item, t));
              if (i >= 0) { used.add(i); hits.push(item); }
            }
            pts = q.type === "text" ? (hits.length ? q.points || 0 : 0) : hits.length * perItem(q);
          }
        }
        // manuelle poeng overstyrer
        const m = manual.get(normName(r.name));
        if (m != null) pts = m;
        if (pts) info.points.set(r.name, pts);
        if (hits.length) info.hitsOf.set(r.name, hits);

        // hva kan personen fortsatt få på dette spørsmålet?
        let left = 0;
        if (!final && answered(v)) {
          if (q.type === "multitext") left = Math.max(0, (Array.isArray(v) ? v.filter((x) => String(x || "").trim()).length : 1) * perItem(q) - pts);
          else left = Math.max(0, (q.points || 0) - pts);
        }
        const t = totals.get(r.name);
        t.points += pts;
        t.possible += left;
        if (pts) t.hits++;
      }
      byQuestion.set(q.id, info);
    }

    // tiebreaker: nærmest på temperaturen
    const tb = questions.find((q) => q.tiebreaker) || questions.find((q) => q.id === "temp_oslo");
    const tbTruth = tb && byQuestion.get(tb.id).hasTruth ? toNumber(byQuestion.get(tb.id).truth) : null;
    const board = [...totals.values()].map((t) => {
      const r = rows.find((x) => x.name === t.name);
      const n = tb ? toNumber(r.answers[tb.id]) : null;
      return Object.assign(t, { tie: tbTruth != null && n != null ? Math.abs(n - tbTruth) : Infinity });
    }).sort((a, b) => b.points - a.points || a.tie - b.tie || a.name.localeCompare(b.name, "nb"));
    board.forEach((t, i) => {
      const prev = board[i - 1];
      t.rank = prev && prev.points === t.points && prev.tie === t.tie ? prev.rank : i + 1;
    });

    const infos = [...byQuestion.values()];
    const news = infos.filter((i) => i.hasTruth || i.points.size)
      .map((i) => Object.assign(i, { when: parseDate(i.dato) }))
      .sort((a, b) => (b.when || 0) - (a.when || 0) || b.q.num - a.q.num);

    return { byQuestion, board, news, settled: infos.filter((i) => i.final).length, total: questions.length, tiebreak: tb, tbTruth };
  }

  // «14.03.2027», «14.3.27», «2027-03-14»
  function parseDate(s) {
    s = String(s || "").trim();
    let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) return new Date(+m[1], m[2] - 1, +m[3]);
    m = s.match(/^(\d{1,2})[./](\d{1,2})[./](\d{2,4})/);
    if (m) return new Date(m[3].length === 2 ? 2000 + +m[3] : +m[3], m[2] - 1, +m[1]);
    return null;
  }

  Object.assign(Q, { parseCsv, loadFasit, score, sameText });
})();
