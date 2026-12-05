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

  function formatAnswer(q, v) {
    if (v == null || v === "") return "—";
    if (q.type === "number") {
      const n = Number(v);
      const txt = Number.isFinite(n) ? n.toLocaleString("nb-NO") : String(v);
      return q.unit ? `${txt} ${q.unit}` : txt;
    }
    return String(v);
  }

  // ---- poeng ----
  function pointsText(q) {
    if (!q.points) return null;
    return `${q.points} poeng` + (q.bonus ? ` + ${q.bonus} bonus` : "");
  }

  function maxPoints() {
    return C.questions.reduce((sum, q) => sum + (q.points || 0) + (q.bonus || 0), 0);
  }

  // Overskrift for et spørsmål: nummer, tekst og poengmerke
  function questionHeading(q, i, extra) {
    const pts = pointsText(q);
    return [
      el("span", { class: "qtext" },
        el("span", { class: "qnum" }, String(i + 1).padStart(2, "0")),
        el("span", {}, q.text, extra || null)),
      pts ? el("span", { class: "points" }, pts) : null,
    ];
  }

  function scoringNote(q) {
    return q.scoring ? el("p", { class: "scoring" }, q.scoring) : null;
  }

  function rulesCard() {
    const rules = C.rules || [];
    const max = maxPoints();
    if (!rules.length && !max) return null;
    const pointed = C.questions.filter((q) => q.points);
    return el("details", { class: "card rules" },
      el("summary", {},
        el("span", { class: "rules-title" }, "Poeng og regler"),
        max ? el("span", { class: "rules-max" }, `Maks ${max} poeng`) : null),
      rules.length ? el("ul", { class: "rules-list" }, rules.map((r) => el("li", {}, r))) : null,
      pointed.length
        ? el("table", { class: "points-table" },
            el("thead", {}, el("tr", {}, el("th", {}, "Spørsmål"), el("th", {}, "Poeng"), el("th", {}, "Slik beregnes det"))),
            el("tbody", {}, pointed.map((q) =>
              el("tr", {},
                el("td", {}, q.text),
                el("td", { class: "num" }, pointsText(q)),
                el("td", { class: "muted" }, q.scoring || "")))),
            el("tfoot", {}, el("tr", {}, el("td", {}, "Totalt"), el("td", { class: "num" }, `${max} poeng`), el("td", {}))))
        : null);
  }

  function missing(names) {
    const have = new Set((names || []).map((n) => n.trim().toLowerCase()));
    return (C.participants || []).filter((p) => !have.has(p.trim().toLowerCase()));
  }

  function notConfiguredNotice() {
    return el("div", { class: "card notice" },
      el("h2", {}, "Ikke koblet til databasen ennå"),
      el("p", {}, "Fyll inn supabaseUrl og supabaseKey i config.js. Se README.md for fremgangsmåte."));
  }

  return {
    C, configured, rpc, el, formatAnswer, missing, notConfiguredNotice,
    pointsText, maxPoints, questionHeading, scoringNote, rulesCard,
  };
})();
