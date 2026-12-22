(function () {
  const { C, rpc, el } = Quiz;
  const root = document.getElementById("main");
  const CODE_KEY = "quiz-admin-code" + (C.storageKey ? ":" + C.storageKey : "");

  document.title = "Admin – " + C.title;
  document.getElementById("title").textContent = C.title;

  function code() { return sessionStorage.getItem(CODE_KEY); }

  function renderLogin(message) {
    const input = el("input", { type: "password", placeholder: "Admin-kode", required: true, autocomplete: "current-password" });
    const form = el("form", { class: "card" },
      el("label", { class: "field" }, el("span", {}, "Admin-kode"), input),
      message ? el("p", { class: "error" }, message) : null,
      el("div", { class: "actions" }, el("button", { type: "submit", class: "primary" }, "Logg inn")));
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      sessionStorage.setItem(CODE_KEY, input.value);
      load();
    });
    root.replaceChildren(form);
    input.focus();
  }

  async function load() {
    if (!Quiz.configured()) { root.replaceChildren(Quiz.notConfiguredNotice()); return; }
    if (!code()) { renderLogin(); return; }
    let data;
    try {
      data = await rpc("admin_overview", { p_code: code() });
    } catch (e) {
      sessionStorage.removeItem(CODE_KEY);
      renderLogin(e.message);
      return;
    }
    render(data);
  }

  function render({ revealed, closed, deadline, auto_reveal, submissions }) {
    const names = submissions.map((s) => s.name);
    const missing = Quiz.missing(names);
    const fmt = (d) => new Date(d).toLocaleString("nb-NO", { dateStyle: "short", timeStyle: "short" });
    const deadlineText = deadline ? fmt(deadline) : null;

    let statusText;
    if (revealed) statusText = "Svarene er avslørt og synlige for alle.";
    else if (closed) statusText = "Svarfristen har gått ut, men svarene er skjult.";
    else if (deadline && auto_reveal) statusText = `Svarene er skjult. Folk kan levere svar frem til ${deadlineText}. Da blir svarene automatisk synlige for alle.`;
    else if (deadline) statusText = `Svarene er skjult. Folk kan levere svar frem til ${deadlineText}. Automatisk avsløring er slått av.`;
    else statusText = "Svarene er skjult. Folk kan levere svar.";

    const toggle = el("button", {
      class: revealed ? "danger" : "primary big",
      onclick: async () => {
        let msg = revealed
          ? (closed
              ? "Skjule svarene igjen? Den automatiske avsløringen slås da av, så svarene forblir skjult til du avslører dem."
              : "Skjule svarene igjen? Da kan folk levere svar igjen frem til fristen.")
          : `Avsløre alle svarene for alle med lenken nå? (${submissions.length} har svart)` +
            (closed ? "" : "\n\nSvarfristen har ikke gått ut, så det tas ikke imot flere svar etter dette.");
        if (!revealed && missing.length) msg += `\n\nOBS: Disse har ikke svart: ${missing.join(", ")}`;
        if (!confirm(msg)) return;
        try {
          await rpc("admin_set_revealed", { p_code: code(), p_revealed: !revealed });
          load();
        } catch (e) { alert(e.message); }
      },
    }, revealed ? "Skjul svarene igjen" : "Avslør svarene 🔮");

    root.replaceChildren(...[
      el("div", { class: "card status" + (revealed ? " revealed" : "") },
        el("p", {}, el("strong", {}, "Status: "), statusText),
        deadline === undefined
          ? el("p", { class: "error" }, "Databasen mangler svarfrist. Kjør supabase/setup.sql på nytt i Supabase.")
          : null,
        (C.participants || []).length
          ? el("p", {}, missing.length ? "Venter på: " + missing.join(", ") : "Alle på deltakerlisten har svart ✅")
          : null,
        el("div", { class: "actions" }, toggle,
          el("a", { class: "button", href: "./" }, "Gå til quizen"))),
      revealed
        ? el("div", { class: "card" },
            el("h2", {}, "Eksporter resultatene"),
            el("p", { class: "muted small" },
              "Last ned alle svarene, så har du dem selv om Supabase-prosjektet pauses eller slettes. " +
              "CSV åpnes i Excel, og JSON inneholder alt, også spørsmålene."),
            el("div", { class: "actions" },
              el("button", { onclick: () => exportResults("csv") }, "Last ned CSV (Excel)"),
              el("button", { onclick: () => exportResults("json") }, "Last ned JSON")))
        : null,
      el("div", { class: "card" },
        el("h2", {}, `Leverte svar (${submissions.length})`),
        submissions.length
          ? el("ul", { class: "admin-list" }, submissions.map((s) =>
              el("li", {},
                el("span", { class: "who" }, s.name),
                el("span", { class: "muted small" }, fmt(s.created_at)),
                el("button", {
                  class: "small danger",
                  onclick: async () => {
                    if (!confirm(`Slette svarene til «${s.name}»? Det kan ikke angres.`)) return;
                    try {
                      await rpc("admin_delete_submission", { p_code: code(), p_id: s.id });
                      load();
                    } catch (e) { alert(e.message); }
                  },
                }, "Slett"))))
          : el("p", { class: "muted" }, "Ingen har svart ennå.")),
      el("div", { class: "actions" },
        el("button", { class: "link", onclick: () => load() }, "Oppdater"),
        el("button", { class: "link", onclick: () => { sessionStorage.removeItem(CODE_KEY); renderLogin(); } }, "Logg ut"))].filter(Boolean));
  }

  async function exportResults(format) {
    let rows;
    try {
      rows = await rpc("quiz_results");
    } catch (e) { alert(e.message); return; }

    const slug = C.title.toLowerCase().replace(/[^a-z0-9æøå]+/g, "-").replace(/^-|-$/g, "") || "resultater";
    if (format === "json") {
      const data = {
        title: C.title,
        exported_at: new Date().toISOString(),
        questions: Quiz.questions.map((q) => ({
          num: q.num, id: q.id, section: q.section ? q.section.title : null, topic: q.topic || null,
          text: q.text, type: q.type, options: q.options, unit: q.unit, help: q.help,
          points: q.points, pointsLabel: q.pointsLabel,
        })),
        submissions: rows,
      };
      download(`${slug}.json`, JSON.stringify(data, null, 2), "application/json");
    } else {
      // Semikolon og BOM, så norsk Excel åpner fila riktig med æøå
      const cell = (v) => {
        const s = v == null ? "" : String(v);
        return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
      };
      const header = ["Navn", "Levert", ...Quiz.questions.map((q) => `${q.num}. ${q.text}` + (q.unit ? ` (${q.unit})` : ""))];
      const lines = [header, ...rows.map((r) => [
        r.name,
        new Date(r.created_at).toLocaleString("nb-NO"),
        ...Quiz.questions.map((q) => {
          const v = r.answers[q.id];
          if (Array.isArray(v)) return v.filter((x) => x).join(" / ");
          return q.type === "number" && v != null ? String(v).replace(".", ",") : v;
        }),
      ])].map((cols) => cols.map(cell).join(";"));
      download(`${slug}.csv`, "﻿" + lines.join("\r\n"), "text/csv;charset=utf-8");
    }
  }

  function download(filename, text, type) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = el("a", { href: url, download: filename });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  load();
})();
