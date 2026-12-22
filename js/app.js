(function () {
  const { C, rpc, el, formatAnswer } = Quiz;
  const statusBox = document.getElementById("status");
  const main = document.getElementById("main");
  // storageKey skiller quizer på samme nettsted (f.eks. /foreldre/) fra hverandre i nettleseren
  const keyBase = "quiz:" + (C.storageKey || C.title) + ":";
  const SUBMITTED_KEY = keyBase + "submitted";
  const DRAFT_KEY = keyBase + "draft";

  const POLL_MS = 20000;
  let pollTimer = null;
  let mode = null; // "form" | "done" | "results"
  let showFormAnyway = false;

  document.title = C.title;
  document.getElementById("title").textContent = C.title;
  document.getElementById("intro").textContent =
    typeof C.intro === "string" ? C.intro : (C.intro && C.intro.lead) || "";
  const introBlock = Quiz.introBlock();
  if (introBlock) document.getElementById("rules").replaceChildren(introBlock);

  // ---------------------------------------------------------------- status
  async function refresh() {
    if (!Quiz.configured()) {
      main.replaceChildren(Quiz.notConfiguredNotice());
      return;
    }
    let status;
    try {
      status = await rpc("quiz_status");
    } catch (e) {
      statusBox.replaceChildren(el("div", { class: "card error" }, "Fikk ikke kontakt med databasen: " + e.message));
      return;
    }

    if (status.revealed) {
      stopPolling();
      if (mode !== "results") {
        try {
          renderResults(await rpc("quiz_results"));
        } catch (e) {
          main.replaceChildren(el("div", { class: "card error" }, e.message));
        }
      }
      return;
    }

    const names = status.names || [];
    // Hvis admin har slettet svaret som ble levert fra denne enheten, vis skjemaet igjen
    const mine = localStorage.getItem(SUBMITTED_KEY);
    if (mine && !names.some((n) => n.toLowerCase() === mine.toLowerCase())) {
      localStorage.removeItem(SUBMITTED_KEY);
    }

    renderStatus(names);
    // Fristen i databasen gjelder; config.js er bare reserve
    const closed = typeof status.closed === "boolean" ? status.closed : Quiz.deadlinePassed();
    scheduleDeadlineRefresh(status.deadline || C.deadline);
    const wanted = localStorage.getItem(SUBMITTED_KEY) && !showFormAnyway ? "done"
      : closed ? "closed"
      : "form";
    if (mode !== wanted) {
      mode = wanted;
      if (wanted === "form") renderForm();
      else if (wanted === "done") renderDone();
      else renderClosed();
    }
    startPolling();
  }

  // Hent status på nytt rett etter fristen, så svarene dukker opp med en gang
  let deadlineTimer = null;
  function scheduleDeadlineRefresh(iso) {
    if (deadlineTimer || !iso) return;
    const ms = Date.parse(iso) - Date.now();
    if (!(ms > 0) || ms > 86400000) return;
    deadlineTimer = setTimeout(refresh, ms + 2000);
  }

  function startPolling() {
    if (!pollTimer) pollTimer = setInterval(refresh, POLL_MS);
  }
  function stopPolling() {
    clearInterval(pollTimer);
    pollTimer = null;
  }

  function renderStatus(names) {
    const invited = Quiz.invitedBox(names);
    // Leverte navn som ikke står på invitasjonslisten (f.eks. skrevet litt annerledes)
    const others = names.filter((n) =>
      !(C.participants || []).some((p) => Quiz.hasAnswered(p, [n])));
    statusBox.replaceChildren(...[
      invited,
      el("div", { class: "status-bar" },
        invited ? null : el("p", {},
          el("strong", {}, names.length === 0 ? "Ingen har svart ennå" : names.length === 1 ? "1 har svart" : `${names.length} har svart`),
          el("span", { class: "muted" }, " · Alle svar vises etter svarfristen.")),
        invited
          ? (others.length ? el("p", { class: "muted small" }, "Har også svart: " + others.join(", ")) : null)
          : (names.length ? el("div", { class: "chips" }, names.map((n) => el("span", { class: "chip" }, n))) : null),
        invited ? el("p", { class: "muted small" }, "Alle svar vises etter svarfristen.") : null)
    ].filter(Boolean));
  }

  // ---------------------------------------------------------------- skjema
  function loadDraft() {
    try { return JSON.parse(localStorage.getItem(DRAFT_KEY)) || {}; } catch { return {}; }
  }

  // Svar som betyr «ingen» godtas ikke der det kreves et navn
  function isNoName(value) {
    const v = String(value).toLowerCase().replace(/[^\p{L} ]+/gu, " ").replace(/\s+/g, " ").trim();
    if (!v) return String(value).trim() !== "";  // bare tegn som «-» eller «?»
    return /^(ingen|ingenting|ikke noen|ikkje nokon|ikke nokon|ikkje noen|null|nei|niks|none|nobody|no one|noone|vet ikke|aner ikke|usikker|kanskje)( |$)/.test(v);
  }

  function renderForm() {
    const draft = loadDraft();
    const draftAnswers = draft.answers || {};
    const errorBox = el("div", { class: "error", hidden: true });
    const submitBtn = el("button", { type: "submit", class: "primary" }, "Lever svarene");

    const nameInput = el("input", {
      type: "text", name: "name", maxlength: "40", autocomplete: "name",
      required: true, list: "participants", placeholder: "Navnet ditt",
    });
    nameInput.value = draft.name || "";

    const questionNodes = Quiz.grouped((q) => {
      const required = q.required !== false;
      const name = "q_" + q.id;
      const saved = draftAnswers[q.id];
      let input;
      if (q.type === "choice" && q.posters) {
        input = el("div", { class: "options posters" }, q.options.map((opt) => {
          const cover = el("span", { class: "cover" });
          const url = q.posters[opt];
          const fallback = () => cover.replaceChildren(el("span", { class: "cover-title" }, opt));
          if (url) {
            const img = el("img", { src: url, alt: "", loading: "lazy", referrerpolicy: "no-referrer" });
            img.addEventListener("error", fallback);
            if (/logo/i.test(url)) cover.classList.add("logo");
            cover.append(img);
          } else fallback();
          return el("label", { class: "option poster" },
            el("input", { type: "radio", name, value: opt, required, checked: saved === opt }),
            cover,
            el("span", { class: "poster-name" }, opt));
        }));
        if (q.other) {
          // «Annen film»: fritekst som erstatter valget blant plakatene
          const radios = [...input.querySelectorAll("input[type=radio]")];
          const otherInput = el("input", { type: "text", name, maxlength: "200", placeholder: "Skriv inn tittelen" });
          if (saved && !q.options.includes(saved)) otherInput.value = saved;
          const sync = () => {
            const hasOther = otherInput.value.trim() !== "";
            for (const r of radios) r.required = required && !hasOther;
            otherInput.closest(".other-row").classList.toggle("filled", hasOther);
          };
          otherInput.addEventListener("input", () => {
            if (otherInput.value.trim() !== "") radios.forEach((r) => { r.checked = false; });
            sync();
          });
          radios.forEach((r) => r.addEventListener("change", () => { otherInput.value = ""; sync(); }));
          input.append(el("label", { class: "other-row" },
            el("span", {}, typeof q.other === "string" ? q.other : "Annet:"), otherInput));
          sync();
        }
      } else if (q.type === "choice" || q.type === "yesno") {
        input = el("div", { class: "options" + (q.type === "yesno" ? " inline" : "") }, q.options.map((opt) =>
          el("label", { class: "option" },
            el("input", { type: "radio", name, value: opt, required, checked: saved === opt }),
            el("span", {}, opt))));
      } else if (q.type === "longtext") {
        input = el("textarea", { name, rows: "4", required, maxlength: "2000" });
        input.value = saved || "";
      } else if (q.type === "number") {
        const step = q.decimals ? String(Math.pow(10, -q.decimals)) : "any";
        input = el("div", { class: "number-row" },
          el("input", { type: "number", step, name, required, inputmode: "decimal" }),
          q.unit ? el("span", { class: "unit" }, q.unit) : null);
        if (saved != null) input.querySelector("input").value = saved;
      } else if (q.type === "multitext") {
        const list = Array.isArray(saved) ? saved : [];
        input = el("div", { class: "multi" }, Array.from({ length: q.count || 3 }, (_, k) => {
          const inp = el("input", { type: "text", name, required, maxlength: "200", placeholder: `${k + 1}.` });
          inp.value = list[k] || "";
          return inp;
        }));
      } else {
        input = el("input", { type: "text", name, required, maxlength: "200" });
        input.value = saved || "";
        if (q.section && q.section.requireName) {
          const field = input;
          field.placeholder = "Et navn";
          const msg = "Skriv et navn. «Ingen» er ikke et gyldig svar.";
          const error = el("p", { class: "field-error", hidden: true }, "⛔ " + msg);
          const check = () => {
            const bad = isNoName(field.value);
            field.setCustomValidity(bad ? msg : "");  // skjemaet kan ikke leveres så lenge feltet er ugyldig
            field.classList.toggle("invalid", bad);
            error.hidden = !bad;
          };
          field.addEventListener("input", check);
          check();
          input = el("div", { class: "name-field" }, field, error);
        }
      }
      const dep = q.dependsOn && Quiz.questions.find((x) => x.id === q.dependsOn.id);
      return el("fieldset", { class: "card question", "data-qid": q.id },
        el("legend", {},
          Quiz.questionHeading(q, required ? null : el("span", { class: "optional" }, " (valgfritt)"))),
        Quiz.questionNotes(q),
        dep ? el("p", { class: "locked-note" },
          `🔒 Besvares bare hvis du svarte «${q.dependsOn.value}» på spørsmål ${dep.num}.`) : null,
        input);
    });

    const resetBtn = el("button", {
      type: "button", class: "link",
      onclick: () => {
        if (!confirm("Tømme alle svarene i skjemaet og begynne på nytt?")) return;
        localStorage.removeItem(DRAFT_KEY);
        renderForm();
        window.scrollTo({ top: 0, behavior: "smooth" });
      },
    }, "Tøm skjemaet");

    const form = el("form", { id: "quiz-form", novalidate: false, autocomplete: "off" },
      el("div", { class: "card" },
        el("label", { class: "field" },
          el("span", {}, "Navn"),
          el("small", { class: "muted" }, (C.participants || []).length ? `Skriv navnet slik det står i listen over. Svarer dere parvis, skriv begge, f.eks. «${C.pairExample || "Helene og Øyvind"}».` : "Svarer dere parvis, skriv begge navnene."),
          nameInput),
        el("datalist", { id: "participants" }, (C.participants || []).map((p) => el("option", { value: p })))),
      questionNodes,
      errorBox,
      el("div", { class: "actions" }, submitBtn),
      el("div", { class: "actions" }, resetBtn));

    // Spørsmål som avhenger av et annet svar (dependsOn) låses og tømmes ellers
    function applyDependencies() {
      for (const q of Quiz.questions) {
        if (!q.dependsOn) continue;
        const box = form.querySelector(`fieldset[data-qid="${q.id}"]`);
        const chosen = form.querySelector(`input[name="q_${q.dependsOn.id}"]:checked`);
        const open = !!chosen && chosen.value === q.dependsOn.value;
        box.disabled = !open;
        box.classList.toggle("locked", !open);
        if (!open) box.querySelectorAll("input, textarea").forEach((inp) => {
          if (inp.type === "radio" || inp.type === "checkbox") inp.checked = false;
          else inp.value = "";
        });
      }
    }
    applyDependencies();
    form.addEventListener("change", applyDependencies);

    function collect() {
      const fd = new FormData(form);
      const answers = {};
      for (const q of Quiz.questions) {
        if (q.type === "multitext") {
          const list = fd.getAll("q_" + q.id).map((x) => String(x).trim());
          if (list.some((x) => x !== "")) answers[q.id] = list;
          continue;
        }
        let v = fd.get("q_" + q.id);
        if (v == null) continue;
        v = String(v).trim();
        if (v === "") continue;
        answers[q.id] = q.type === "number" ? Number(v.replace(",", ".")) : v;
      }
      return { name: String(fd.get("name") || "").trim(), answers };
    }

    form.addEventListener("input", () => localStorage.setItem(DRAFT_KEY, JSON.stringify(collect())));
    form.addEventListener("change", () => localStorage.setItem(DRAFT_KEY, JSON.stringify(collect())));

    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      errorBox.hidden = true;
      if (!form.reportValidity()) return;
      const { name, answers } = collect();
      if (!confirm(`Lever svarene som «${name}»? Du kan ikke endre dem etterpå.`)) return;
      submitBtn.disabled = true;
      submitBtn.textContent = "Leverer …";
      try {
        await rpc("submit_answers", { p_name: name, p_answers: answers });
        localStorage.setItem(SUBMITTED_KEY, name);
        localStorage.removeItem(DRAFT_KEY);
        showFormAnyway = false;
        mode = null;
        window.scrollTo({ top: 0, behavior: "smooth" });
        await refresh();
      } catch (e) {
        errorBox.textContent = e.message;
        errorBox.hidden = false;
        submitBtn.disabled = false;
        submitBtn.textContent = "Lever svarene";
      }
    });

    main.replaceChildren(form);
  }

  function renderDone() {
    const name = localStorage.getItem(SUBMITTED_KEY);
    main.replaceChildren(
      el("div", { class: "card done" },
        el("h2", {}, `Takk, ${name}! 🎅`),
        el("p", {}, "Svarene dine er levert. Denne siden oppdaterer seg selv, og viser alles svar automatisk når svarfristen har gått ut."),
        Quiz.deadlinePassed() ? null : el("button", { class: "link", onclick: () => { showFormAnyway = true; mode = null; refresh(); } },
          "Skal noen andre svare fra denne enheten?")));
  }

  function renderClosed() {
    main.replaceChildren(
      el("div", { class: "card done" },
        el("h2", {}, "Svarfristen har gått ut"),
        el("p", {}, "Det tas ikke imot flere svar. Svarene vises her så snart de blir avslørt.")));
  }

  // ---------------------------------------------------------------- resultater
  function renderResults(rows) {
    mode = "results";
    // Svarfrist-flisen byttes ut med en flis om at svarene er avslørt, over fasit-datoen
    const revealedTile = el("div", { class: "date-tile primary revealed" },
      el("span", { class: "date-label" }, "Svarfristen er ute"),
      el("span", { class: "date-value" }, "Svarene er avslørt 🎉"),
      el("span", { class: "date-detail" },
        `${rows.length} ${rows.length === 1 ? "deltaker" : "deltakere"} har svart. Se alle svarene under.`));
    const oldTile = document.querySelector(".date-tile.primary");
    if (oldTile) {
      oldTile.parentNode.classList.add("single");
      oldTile.replaceWith(revealedTile);
      statusBox.replaceChildren();
    } else {
      statusBox.replaceChildren(el("div", { class: "card status revealed" }, revealedTile));
    }

    const content = el("div");
    const tabs = [
      ["Per spørsmål", () => byQuestion(rows)],
      ["Per person", () => byPerson(rows)],
    ];
    const tabButtons = tabs.map(([label, render], i) =>
      el("button", {
        class: "tab" + (i === 0 ? " active" : ""),
        onclick: (ev) => {
          tabButtons.forEach((b) => b.classList.remove("active"));
          ev.currentTarget.classList.add("active");
          content.replaceChildren(render());
        },
      }, label));

    content.replaceChildren(byQuestion(rows));
    main.replaceChildren(el("div", { class: "tabs" }, tabButtons), content);
  }

  function byQuestion(rows) {
    return el("div", {}, Quiz.grouped((q) => {
      const opts = resultOptions(q);
      let body;
      if (q.type === "choice" || q.type === "yesno") body = choiceSummary(q, rows);
      else if (q.type === "number") body = [numberSummary(q, rows), opts.histogram ? histogram(q, rows, opts.histogram) : null];
      else if (q.type === "text" || q.type === "multitext") body = textSummary(q, rows, opts);
      else body = el("ul", { class: "answers" }, rows.map((r) =>
        el("li", {}, el("span", { class: "who" }, r.name), el("span", { class: "what" }, formatAnswer(q, r.answers[q.id])))));
      return el("section", { class: "card result" },
        el("div", { class: "result-head" }, Quiz.questionHeading(q)), Quiz.questionNotes(q), body);
    }));
  }

  function choiceSummary(q, rows) {
    const groups = new Map(q.options.map((o) => [o, []]));
    const blank = [];
    for (const r of rows) {
      const v = r.answers[q.id];
      if (v == null || v === "") { blank.push(r.name); continue; }
      if (!groups.has(v)) groups.set(v, []);
      groups.get(v).push(r.name);
    }
    const total = rows.length || 1;
    const entries = [...groups];
    if (resultOptions(q).sortByCount) entries.sort((x, y) => y[1].length - x[1].length);  // stabil: likt antall beholder rekkefølgen
    return el("div", { class: "bars" },
      entries.map(([opt, names]) =>
        el("div", { class: "bar-row" + (names.length ? "" : " empty") },
          el("div", { class: "bar-label" },
            el("span", { class: "bar-title" },
              q.posters && q.posters[opt] ? el("img", { class: "thumb", src: q.posters[opt], alt: "", loading: "lazy", referrerpolicy: "no-referrer" }) : null,
              el("span", {}, opt)),
            el("span", { class: "count" }, String(names.length))),
          el("div", { class: "bar" }, el("div", { class: "fill", style: `width:${(names.length / total) * 100}%` })),
          names.length ? el("div", { class: "bar-names" }, names.join(", ")) : null)),
      blank.length ? el("p", { class: "muted small" }, "Ikke svart: " + blank.join(", ")) : null);
  }

  function numberSummary(q, rows) {
    const hasNumber = (r) => r.answers[q.id] != null && Number.isFinite(Number(r.answers[q.id]));
    const vals = rows
      .filter(hasNumber)
      .map((r) => ({ name: r.name, v: Number(r.answers[q.id]) }))
      .sort((a, b) => a.v - b.v);
    const blank = rows.filter((r) => !hasNumber(r)).map((r) => r.name);
    const nums = vals.map((x) => x.v);
    const avg = nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : null;
    const med = nums.length
      ? (nums.length % 2 ? nums[(nums.length - 1) / 2] : (nums[nums.length / 2 - 1] + nums[nums.length / 2]) / 2)
      : null;
    const round = (x) => Math.round(x * 100) / 100;
    return el("div", {},
      // like tall på én linje, fra lavest til høyest
      el("ul", { class: "answers compact" }, [...new Set(nums)].map((v) =>
        el("li", {},
          el("span", { class: "answer-label" }, formatAnswer(q, v)),
          el("span", { class: "bar-names" }, vals.filter((x) => x.v === v).map((x) => x.name).join(", "))))),
      nums.length ? el("p", { class: "muted small" },
        `Snitt: ${formatAnswer(q, round(avg))} · Median: ${formatAnswer(q, round(med))} · ` +
        `Lavest: ${formatAnswer(q, nums[0])} · Høyest: ${formatAnswer(q, nums[nums.length - 1])}`) : null,
      blank.length ? el("p", { class: "muted small" }, "Ikke svart: " + blank.join(", ")) : null);
  }

  // ---------------------------------------------------------------- resultatgrafer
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
      .replace(/\s+/g, " ").trim();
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
      // bare fornavnet holder også («Tom» → «Tom Håkon»)
      if (key(c.name).split(" ")[0] === k) best = Math.min(best, 0.5);
      return best;
    };
    const scored = list.map((c) => ({ c, s: score(c) })).filter((x) => x.s < Infinity).sort((x, y) => x.s - y.s);
    if (!scored.length || (scored[1] && scored[1].s === scored[0].s)) return null;
    return scored[0].c;
  }

  // Slår sammen like svar (også med små skrivefeil). Gir [{ label, logo, names }], mest nevnt først.
  function groupAnswers(q, rows, opts) {
    const list = canonicalList(opts);
    const groups = [];
    for (const r of rows) {
      const raw = r.answers[q.id];
      const values = Array.isArray(raw) ? raw : raw == null ? [] : [raw];
      const seen = new Set();
      for (const v of values) {
        const text = String(v).trim();
        const k = key(text);
        if (!k) continue;
        const c = matchCanonical(k, list);
        let g = c ? groups.find((x) => x.canonical === c)
          : groups.find((x) => !x.canonical && x.keys.some((gk) => close(k, gk)));
        if (!g) {
          g = { canonical: c, keys: [], spellings: new Map(), names: [] };
          groups.push(g);
        }
        g.keys.push(k);
        g.spellings.set(text, (g.spellings.get(text) || 0) + 1);
        if (!seen.has(g)) { g.names.push(r.name); seen.add(g); }
      }
    }
    // Bare etternavnet («Jagland», «Trump») slås sammen med det fulle navnet, hvis det er entydig
    for (const g of [...groups]) {
      if (g.canonical || g.keys.some((k) => k.includes(" "))) continue;
      const fulls = groups.filter((x) => x !== g && !x.canonical &&
        x.keys.some((xk) => xk.includes(" ") && g.keys.some((k) => close(k, xk.split(" ").pop()))));
      if (fulls.length !== 1) continue;
      const target = fulls[0];
      target.keys.push(...g.keys);
      for (const [s, n] of g.spellings) target.spellings.set(s, (target.spellings.get(s) || 0) + n);
      for (const name of g.names) if (!target.names.includes(name)) target.names.push(name);
      groups.splice(groups.indexOf(g), 1);
    }
    for (const g of groups) {
      // navnet vises slik flest skrev det, men det fulle navnet foretrekkes framfor bare etternavnet
      g.label = g.canonical ? g.canonical.name
        : [...g.spellings].sort((a, b) => (b[0].includes(" ") - a[0].includes(" ")) || (upper(b[0]) - upper(a[0])) || b[1] - a[1])[0][0];
      // «girl in red» → «Girl In Red» hvis ingen skrev det med stor forbokstav
      if (!g.canonical && g.label === g.label.toLowerCase()) g.label = g.label.replace(/(^|\s)\S/g, (m) => m.toUpperCase());
      g.logo = g.canonical && g.canonical.logo;
    }
    return groups.sort((a, b) => b.names.length - a.names.length || a.label.localeCompare(b.label, "nb"));
  }

  // antall ord som starter med stor bokstav («Kong Harald» foran «kong Harald»)
  const upper = (s) => (s.match(/(^|\s)\p{Lu}/gu) || []).length;

  const logoImg = (url) => url ? el("img", { class: "logo", src: url, alt: "", loading: "lazy", referrerpolicy: "no-referrer" }) : null;

  function textSummary(q, rows, opts) {
    const groups = groupAnswers(q, rows, opts);
    const answered = new Set(groups.flatMap((g) => g.names));
    const blank = rows.filter((r) => !answered.has(r.name)).map((r) => r.name);
    return el("div", {},
      el("ul", { class: "answers grouped" }, groups.map((g) =>
        el("li", {},
          el("div", { class: "answer-main" },
            el("span", { class: "answer-label" }, g.label, logoImg(g.logo)),
            el("span", { class: "count" }, String(g.names.length))),
          el("div", { class: "bar-names" }, g.names.join(", "))))),
      blank.length ? el("p", { class: "muted small" }, "Ikke svart: " + blank.join(", ")) : null);
  }

  // Søylediagram over tallsvarene, gruppert i intervaller
  function histogram(q, rows, cfg) {
    const vals = rows
      .filter((r) => r.answers[q.id] != null && r.answers[q.id] !== "")
      .map((r) => ({ name: r.name, v: Number(r.answers[q.id]) }))
      .filter((x) => Number.isFinite(x.v));
    if (vals.length < 2) return null;
    let bin = cfg.bin || 1;
    const lo = Math.min(...vals.map((x) => x.v)), hi = Math.max(...vals.map((x) => x.v));
    while ((hi - lo) / bin > 24) bin *= 2;  // hold antall søyler nede ved ekstreme svar
    const start = Math.floor(lo / bin + 1e-9) * bin;
    const n = Math.floor((hi - start) / bin + 1e-9) + 1;
    const bins = Array.from({ length: n }, (_, i) => ({ from: start + i * bin, names: [] }));
    for (const x of vals) bins[Math.min(n - 1, Math.floor((x.v - start) / bin + 1e-9))].names.push(x.name);
    const top = Math.max(...bins.map((b) => b.names.length));
    const dec = String(bin).includes(".") ? String(bin).split(".")[1].length : 0;
    const fmt = (v) => v.toLocaleString("nb-NO", { minimumFractionDigits: dec, maximumFractionDigits: dec });
    const unit = q.unit ? " " + q.unit : "";
    return el("figure", { class: "chart" },
      el("figcaption", {}, "Fordeling"),
      el("div", { class: "histo", style: "--n:" + n }, bins.map((b) =>
        el("div", {
          class: "histo-col" + (b.names.length ? "" : " empty"),
          title: fmt(b.from) + "–" + fmt(b.from + bin) + unit + (b.names.length ? ": " + b.names.join(", ") : ""),
        },
          el("span", { class: "histo-plot" },
            el("span", { class: "histo-count" }, b.names.length ? String(b.names.length) : ""),
            el("span", { class: "histo-bar", style: "height:calc((100% - 18px) * " + (b.names.length / top).toFixed(3) + ")" })),
          el("span", { class: "histo-label" }, fmt(b.from))))),
      el("p", { class: "muted small chart-note" }, "Hver søyle er et intervall på " + fmt(bin) + unit + ", fra tallet under søylen."));
  }

  function byPerson(rows) {
    return el("div", { class: "people" }, rows.map((r) =>
      el("section", { class: "card person" },
        el("h3", {}, r.name),
        el("ol", {}, Quiz.questions.map((q) =>
          el("li", {}, el("div", { class: "muted small" }, q.text), el("div", { class: "what" }, formatAnswer(q, r.answers[q.id]))))))));
  }

  // Oppdater straks fanen blir synlig igjen (f.eks. når mobilen låses opp)
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && mode !== "results") refresh();
  });

  refresh();
})();
