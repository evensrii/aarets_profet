// En liten nisse som firer seg ned i et tau i takt med at man scroller nedover siden.
(function () {
  const svg = `
<svg viewBox="0 0 64 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <!-- tauet gjennom hendene -->
  <path d="M33 0 L33 14 Q31 40 29 70 L30 96" fill="none" stroke="#c9a25a" stroke-width="2.2" stroke-linecap="round"/>
  <!-- bein og støvler, sparker ut mot "veggen" -->
  <path d="M28 66 L38 81" stroke="#b8232f" stroke-width="7" stroke-linecap="round"/>
  <path d="M36 65 L49 74" stroke="#b8232f" stroke-width="7" stroke-linecap="round"/>
  <ellipse cx="41" cy="84" rx="5.5" ry="3.6" fill="#1f2a24" transform="rotate(30 41 84)"/>
  <ellipse cx="52" cy="76" rx="5.5" ry="3.6" fill="#1f2a24" transform="rotate(30 52 76)"/>
  <!-- øvre arm opp til tauet -->
  <path d="M39 50 Q46 32 34 16" fill="none" stroke="#b8232f" stroke-width="6" stroke-linecap="round"/>
  <!-- kropp -->
  <rect x="21" y="46" width="22" height="24" rx="9" fill="#b8232f"/>
  <rect x="30" y="46" width="4" height="24" fill="#fff" opacity="0.9"/>
  <rect x="21" y="59" width="22" height="4.5" fill="#1f2a24"/>
  <rect x="28.5" y="58" width="7" height="6.5" rx="1" fill="none" stroke="#e0b450" stroke-width="1.8"/>
  <!-- nedre arm (bremsehånd) -->
  <path d="M23 52 Q17 62 28 70" fill="none" stroke="#b8232f" stroke-width="6" stroke-linecap="round"/>
  <circle cx="29" cy="70" r="3.8" fill="#1b6545"/>
  <!-- hode -->
  <circle cx="32" cy="35" r="9.5" fill="#f6cdb0"/>
  <path d="M22.5 37 Q21 51 32 53 Q43 51 41.5 37 Q37 42 32 41.5 Q27 42 22.5 37 Z" fill="#fff"/>
  <path d="M27 41 Q32 38.5 37 41" fill="none" stroke="#e9e2d6" stroke-width="2.4" stroke-linecap="round"/>
  <circle cx="32" cy="38" r="2" fill="#e59a86"/>
  <circle cx="28.6" cy="34.2" r="1.2" fill="#1f2a24"/>
  <circle cx="35.4" cy="34.2" r="1.2" fill="#1f2a24"/>
  <circle cx="26.5" cy="37.5" r="1.6" fill="#f2a3a3" opacity="0.6"/>
  <circle cx="37.5" cy="37.5" r="1.6" fill="#f2a3a3" opacity="0.6"/>
  <!-- lue -->
  <path d="M22 30 Q23 17 33 17 Q44 16 51 24 L42 30 Z" fill="#b8232f"/>
  <circle cx="51.5" cy="24" r="3.4" fill="#fff"/>
  <rect x="21" y="27.5" width="22" height="5.5" rx="2.75" fill="#fff"/>
  <!-- øvre hånd rundt tauet -->
  <circle cx="33.5" cy="15" r="4" fill="#1b6545"/>
</svg>`;

  const rappel = document.createElement("div");
  rappel.className = "rappel";
  rappel.setAttribute("aria-hidden", "true");
  rappel.innerHTML = `<div class="rope"></div><div class="santa">${svg}</div>`;
  document.body.append(rappel);
  const rope = rappel.querySelector(".rope");
  const santa = rappel.querySelector(".santa");

  let stopTimer = null;

  function update() {
    const small = window.innerWidth < 600;
    const h = small ? 66 : 96;
    const w = small ? 44 : 64;
    // Plasser nissen i den tomme margen til høyre for innholdet, eller helt ut mot kanten på mobil
    const gutter = (window.innerWidth - 700) / 2;
    const right = gutter > w + 24 ? Math.round(gutter / 2 - w / 2) : 2;
    rappel.style.right = right + "px";
    rappel.style.width = w + "px";

    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    const top = 24;
    const bottom = window.innerHeight - h - 16;
    const y = Math.round(top + progress * (bottom - top));
    rope.style.height = y + 4 + "px";
    santa.style.top = y + "px";
    santa.style.width = w + "px";
    santa.style.height = h + "px";
    rappel.classList.toggle("landed", progress > 0.985);
  }

  function onScroll() {
    rappel.classList.add("moving");
    clearTimeout(stopTimer);
    stopTimer = setTimeout(() => rappel.classList.remove("moving"), 450);
    update();
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  // Siden blir lengre når spørsmålene er lastet inn
  new ResizeObserver(onScroll).observe(document.body);
  update();
})();
