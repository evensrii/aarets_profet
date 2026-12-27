// Felles hjelpefunksjoner for quiz-siden og admin-siden.
window.Quiz = (function () {
  const C = window.QUIZ_CONFIG;
  let client = null;

  function configured() {
    return (
      C.supabaseUrl && !C.supabaseUrl.includes("DITT-PROSJEKT") &&
      C.supabaseKey && !C.supabaseKey.includes("DIN-")
    );
  }

  function db() {
    if (!client) {
      client = window.supabase.createClient(C.supabaseUrl, C.supabaseKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
    }
    return client;
  }

  async function rpc(fn, params) {
    const { data, error } = await db().rpc(fn, params || {});
    if (error) throw new Error(error.message || "Ukjent feil fra databasen.");
    return data;
  }

  // Lager DOM-elementer trygt (all tekst settes som tekst, aldri som HTML).
  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === "class") node.className = v;
      else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
      else if (k in node && typeof v !== "string") node[k] = v;
      else node.setAttribute(k, v === true ? "" : v);
    }
    for (const c of children.flat(Infinity)) {
      if (c == null || c === false) continue;
      node.append(c instanceof Node ? c : String(c));
    }
    return node;
  }

  // ---- spørsmål: flat liste med nummer, del og tema ----
  const questions = [];
  if (C.sections) {
    for (const section of C.sections) {
      const blocks = [];
      if (section.questions) blocks.push({ title: null, questions: section.questions });
      for (const t of section.topics || []) blocks.push(t);
      for (const block of blocks) {
        for (const q of block.questions) {
          questions.push(Object.assign(q, { section, topic: block.title }));
        }
      }
    }
  } else {
    questions.push(...(C.questions || []));
  }
  questions.forEach((q, i) => {
    q.num = i + 1;
    if (q.type === "yesno") q.options = ["Ja", "Nei"];
  });
  const byId = new Map(questions.map((q) => [q.id, q]));

  // Bytter {spm:ID} med «spørsmål N»
  function fillRefs(text) {
    return String(text).replace(/\{spm:([\w-]+)\}/g, (m, id) =>
      byId.has(id) ? `spørsmål ${byId.get(id).num}` : m);
  }

  function formatAnswer(q, v) {
    if (Array.isArray(v)) {
      const items = v.filter((x) => x != null && String(x).trim() !== "");
      return items.length ? items.join(", ") : "—";
    }
    if (v == null || v === "") return "—";
    if (q.type === "number") {
      const n = Number(v);
      const txt = Number.isFinite(n)
        ? n.toLocaleString("nb-NO", { minimumFractionDigits: q.decimals || 0, maximumFractionDigits: Math.max(q.decimals || 0, 2) })
        : String(v);
      return q.unit ? `${txt} ${q.unit}` : txt;
    }
    return String(v);
  }

  // ---- poeng ----
  function pointsText(q) {
    if (q.pointsLabel) return q.pointsLabel;
    if (!q.points) return null;
    return `${q.points} poeng` + (q.bonus ? ` + ${q.bonus} bonus` : "");
  }

  function maxPoints() {
    return questions.reduce((sum, q) => sum + (q.points || 0) + (q.bonus || 0), 0);
  }

  // Overskrift for et spørsmål: nummer, tekst og poengmerke
  function questionHeading(q, extra) {
    const pts = pointsText(q);
    return [
      el("span", { class: "qtext" },
        el("span", { class: "qnum" }, String(q.num)),
        el("span", {}, q.text, extra || null)),
      pts ? el("span", { class: "points" }, pts) : null,
    ];
  }

  // Forklaring og poengberegning under spørsmålet
  function questionNotes(q) {
    return [
      q.help ? el("p", { class: "help" }, q.help) : null,
      q.scoring ? el("p", { class: "scoring" }, q.scoring) : null,
    ];
  }

  // Lager overskrifter for deler og temaer, og kaller render(q) for hvert spørsmål
  // Hver del blir en egen boks (<section class="quiz-section">) med spørsmålene inni.
  function grouped(render) {
    const out = [];
    let section = null, topic = null, box = out;
    for (const q of questions) {
      if (q.section && q.section !== section) {
        section = q.section;
        topic = null;
        const [kicker, ...rest] = String(section.title).split(":");
        const hasKicker = rest.length > 0;
        const container = el("section", { class: "quiz-section" },
          el("div", { class: "section-head" },
            hasKicker ? el("p", { class: "section-kicker" }, kicker.trim()) : null,
            el("h2", {}, hasKicker ? rest.join(":").trim() : section.title),
            section.intro ? el("p", { class: "section-intro" }, fillRefs(section.intro)) : null));
        out.push(container);
        box = { push: (n) => container.append(n) };
      }
      if (q.topic && q.topic !== topic) {
        topic = q.topic;
        box.push(el("h3", { class: "topic-head" }, topic));
      }
      box.push(render(q));
    }
    return out;
  }

  // ---- frist ----
  function deadlinePassed() {
    return !!C.deadline && Date.now() > Date.parse(C.deadline);
  }

  function countdown(iso) {
    const ms = Date.parse(iso) - Date.now();
    if (!Number.isFinite(ms)) return null;
    if (ms <= 0) return "Fristen har gått ut";
    const days = Math.floor(ms / 86400000);
    if (days >= 2) return `Om ${days} dager`;
    const hours = Math.floor(ms / 3600000);
    if (hours >= 1) return `Om ${hours} ${hours === 1 ? "time" : "timer"}`;
    return "Under én time igjen!";
  }

  // ---- introduksjon ----
  // Et avsnitt eller en regel kan være en tekst, eller { text, bold: true } / { text, blue: true }
  const textOf = (p) => (typeof p === "string" ? p : p.text);
  const textClass = (p) => (typeof p === "string" ? null : [p.bold && "bold", p.blue && "blue"].filter(Boolean).join(" ") || null);

  function introBlock() {
    const intro = C.intro;
    if (!intro || typeof intro === "string") return null;
    const max = maxPoints();
    return el("div", { class: "intro-block" },
      (intro.dates || []).length
        ? el("div", { class: "dates" }, intro.dates.map((d, i) => {
            const left = d.countdownTo ? countdown(d.countdownTo) : null;
            return el("div", { class: "date-tile" + (i === 0 ? " primary" : "") },
              el("span", { class: "date-label" }, d.label),
              el("span", { class: "date-value" }, d.value),
              d.detail ? el("span", { class: "date-detail" }, d.detail) : null,
              left ? el("span", { class: "date-countdown" }, left) : null);
          }))
        : null,
      el("section", { class: "card about" },
        (intro.paragraphs || []).map((p) => el("p", { class: textClass(p) }, fillRefs(textOf(p)))),
        (intro.rules || []).length
          ? [
              el("div", { class: "rules-head" },
                el("span", { class: "rules-title" }, "Regler"),
                max ? el("span", { class: "rules-max" }, `Maks ${max} poeng`) : null),
              el("ul", { class: "rules-list" }, intro.rules.map((r) => el("li", { class: textClass(r) }, fillRefs(textOf(r))))),
            ]
          : null));
  }

  // Et levert navn kan være én person eller et par: «Helene og Øyvind», «Helene & Øyvind», «Helene, Øyvind»
  const norm = (s) => String(s).trim().toLowerCase().replace(/\s+/g, " ").replace(/\.$/, "");
  function answeredSet(names) {
    const have = new Set();
    for (const n of names || []) {
      have.add(norm(n));
      for (const part of String(n).split(/\s+og\s+|\s*[&+,\/]\s*/i)) {
        if (part.trim()) have.add(norm(part));
      }
    }
    return have;
  }

  function hasAnswered(participant, names) {
    return answeredSet(names).has(norm(participant));
  }

  // ---- snøfall i toppen: hvert fnugg får tilfeldig form, størrelse, fart, svai og rotasjon ----
  function letItSnow() {
    const header = document.querySelector("header");
    if (!header || header.querySelector(".snow")) return;
    const layer = document.createElement("div");
    layer.className = "snow";
    layer.setAttribute("aria-hidden", "true");
    const glyphs = ["❄", "❅", "❆", "✻", "✼", "❉"];
    const rand = (a, b) => a + Math.random() * (b - a);
    const fall = header.offsetHeight + 80;
    const count = Math.round(Math.min(55, Math.max(20, header.offsetWidth / 22)));
    for (let i = 0; i < count; i++) {
      const s = document.createElement("span");
      // \uFE0E ber om tekstvariant, så fnuggene ikke blir fargede emoji
      s.textContent = glyphs[Math.floor(Math.random() * glyphs.length)] + "\uFE0E";
      const size = rand(8, 24);
      const dur = rand(10, 24) * (24 / (size + 12)); // små fnugg faller saktere
      s.style.left = rand(-2, 100) + "%";
      s.style.fontSize = size.toFixed(1) + "px";
      s.style.opacity = rand(0.35, 0.95).toFixed(2);
      if (size < 12) s.style.filter = "blur(0.6px)";
      s.style.setProperty("--dur", dur.toFixed(1) + "s");
      s.style.setProperty("--delay", (-rand(0, dur)).toFixed(1) + "s");
      s.style.setProperty("--fall", fall + "px");
      s.style.setProperty("--sway", rand(-45, 45).toFixed(0) + "px");
      s.style.setProperty("--spin", rand(-360, 360).toFixed(0) + "deg");
      s.style.setProperty("--still", rand(0, fall - 120).toFixed(0) + "px");
      layer.append(s);
    }
    header.prepend(layer);
  }
  letItSnow();

  function missing(names) {
    const have = answeredSet(names);
    return (C.participants || []).filter((p) => !have.has(norm(p)));
  }

  // Boks med alle inviterte, der de som har svart er markert
  function invitedBox(names) {
    const list = C.participants || [];
    if (!list.length) return null;
    const have = answeredSet(names);
    const done = list.filter((p) => have.has(norm(p))).length;
    return el("section", { class: "card invited" },
      el("div", { class: "invited-head" },
        el("span", { class: "invited-title" }, `Inviterte (${list.length})`),
        el("span", { class: "invited-count" }, done === list.length ? "Alle har svart!" : `${done} av ${list.length} har svart`)),
      el("div", { class: "progress" }, el("div", { class: "progress-fill", style: `width:${(done / list.length) * 100}%` })),
      el("ul", { class: "invited-list" }, list.map((p) => {
        const ok = have.has(norm(p));
        return el("li", { class: "person-chip" + (ok ? " answered" : ""), title: ok ? "Har svart" : "Har ikke svart ennå" },
          el("span", { class: "dot" }, ok ? "✓" : ""), p);
      })));
  }

  // ---- sammenligning av svar (brukes av resultatsiden og poengutregningen) ----
  // Innstillinger fra spørsmålet, eller fra delen det står i (gjelder da tekstspørsmålene)
  function resultOptions(q) {
    if (q.results) return q.results;
    if (q.type === "text" && q.section && q.section.results) return q.section.results;
    return {};
  }

  // Sammenligningsnøkkel: små bokstaver, uten aksenter, tegn og «FC»
  function key(s) {
    return String(s).toLowerCase()
      .replace(/ø/g, "o").replace(/æ/g, "ae").replace(/å/g, "a")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9 ]+/g, " ")
      .replace(/\b(a?fc|f c)\b/g, " ")
      .replace(/\s+/g, " ").trim()
      .replace(/^sir /, "");  // «Sir David Attenborough» = «David Attenborough»
  }

  // Antall skrivefeil mellom to ord (ombyttede nabobokstaver, «Arsneal», teller som én)
  function distance(a, b) {
    if (a === b) return 0;
    let prev2 = null;
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (prev2 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], prev2[j - 2] + 1);
      }
      prev2 = prev;
      prev = cur;
    }
    return prev[b.length];
  }
  // Hvor mange skrivefeil som tåles, etter lengden på ordet
  const tolerance = (k) => (k.length <= 3 ? 0 : k.length <= 6 ? 1 : 2);
  const close = (a, b) => distance(a, b) <= Math.min(tolerance(a), tolerance(b));

  // Kjente navn (deltakere eller en liste i config) som svarene kan slås sammen med
  function canonicalList(opts) {
    if (opts.canonical === "participants") return (C.participants || []).map((name) => ({ name }));
    return opts.canonical || [];
  }
  // Finner det kjente navnet et svar passer best med. Uklare treff («Thomas» når det finnes tre) gir null.
  function matchCanonical(k, list) {
    const score = (c) => {
      let best = Infinity;
      for (const ck of [c.name, ...(c.aliases || [])].map(key)) {
        if (ck === k) return 0;
        if (close(k, ck)) best = Math.min(best, distance(k, ck));
      }
      // mønster for navn som er lette å stave feil («Atenborogh», «Attenbrough» …)
      if (c.pattern && c.pattern.test(k)) best = Math.min(best, 0.25);
      // bare fornavnet holder også («Tom» → «Tom Håkon»)
      if (key(c.name).split(" ")[0] === k) best = Math.min(best, 0.5);
      return best;
    };
    const scored = list.map((c) => ({ c, s: score(c) })).filter((x) => x.s < Infinity).sort((x, y) => x.s - y.s);
    if (!scored.length || (scored[1] && scored[1].s === scored[0].s)) return null;
    return scored[0].c;
  }

  function notConfiguredNotice() {
    return el("div", { class: "card notice" },
      el("h2", {}, "Ikke koblet til databasen ennå"),
      el("p", {}, "Fyll inn supabaseUrl og supabaseKey i config.js. Se README.md for fremgangsmåte."));
  }

  return {
    C, questions, configured, rpc, el, formatAnswer, missing, hasAnswered, invitedBox, notConfiguredNotice,
    pointsText, maxPoints, questionHeading, questionNotes, grouped, fillRefs,
    deadlinePassed, introBlock,
    resultOptions, key, distance, close, canonicalList, matchCanonical,
  };
})();
