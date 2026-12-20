// En liten nisse som firer seg ned i et tau i takt med at man scroller nedover siden.
// Nederst forsvinner han ned i pipa på et hus, og lyset tennes i alle vinduene.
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

  // Huset. Pipa er på x 72–92, og toppen av pipa (åpningen) er på y = 10.
  const HOUSE_W = 120, HOUSE_H = 110, CHIMNEY_X = 82, CHIMNEY_TOP = 10;
  const houseSvg = `
<svg viewBox="0 0 ${HOUSE_W} ${HOUSE_H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <!-- snø på bakken -->
  <ellipse cx="60" cy="106" rx="62" ry="7" fill="#fff"/>
  <!-- pipe -->
  <rect x="74" y="14" width="16" height="36" fill="#8c3a33"/>
  <path d="M74 24 H90 M74 34 H90 M82 14 V24 M78 24 V34 M86 34 V44" stroke="#6e2b26" stroke-width="1"/>
  <rect x="71" y="10" width="22" height="6" rx="1" fill="#5e231f"/>
  <path d="M70 11 Q76 6 82 9 Q88 6 94 11 Z" fill="#fff"/>
  <!-- vegger (rødt hus med hvite hjørner) -->
  <rect x="16" y="54" width="88" height="50" fill="#a8282f"/>
  <rect x="16" y="54" width="4" height="50" fill="#f4efe6"/>
  <rect x="100" y="54" width="4" height="50" fill="#f4efe6"/>
  <!-- tak med snø -->
  <path d="M6 58 L60 22 L114 58 Z" fill="#2f2a2a"/>
  <path d="M4 58 L60 20 L116 58 L111 60 Q100 54 92 59 Q82 53 72 58 Q60 52 48 58 Q38 53 28 59 Q18 54 9 60 Z" fill="#fff"/>
  <!-- loftsvindu -->
  <circle class="win" cx="60" cy="44" r="6"/>
  <path d="M54 44 H66 M60 38 V50" stroke="#f4efe6" stroke-width="1.5"/>
  <!-- vinduer -->
  <rect class="win" x="26" y="66" width="20" height="16" rx="1"/>
  <rect class="win" x="74" y="66" width="20" height="16" rx="1"/>
  <path d="M26 74 H46 M36 66 V82 M74 74 H94 M84 66 V82" stroke="#f4efe6" stroke-width="1.6"/>
  <rect x="24" y="64" width="24" height="20" rx="1.5" fill="none" stroke="#f4efe6" stroke-width="2"/>
  <rect x="72" y="64" width="24" height="20" rx="1.5" fill="none" stroke="#f4efe6" stroke-width="2"/>
  <!-- dør med krans og glugge -->
  <rect x="52" y="74" width="16" height="30" rx="1" fill="#5b1d1a" stroke="#f4efe6" stroke-width="2"/>
  <rect class="win" x="56" y="78" width="8" height="6" rx="1"/>
  <circle cx="60" cy="92" r="4" fill="none" stroke="#1b6545" stroke-width="2.4"/>
  <circle cx="60" cy="96" r="1.2" fill="#b8232f"/>
  <circle cx="65" cy="90" r="1" fill="#e0b450"/>
</svg>`;

  const wrap = document.createElement("div");
  wrap.className = "rappel";
  wrap.setAttribute("aria-hidden", "true");
  wrap.innerHTML =
    `<div class="clip"><div class="swing"><div class="rope"></div><div class="santa">${svg}</div></div></div>` +
    `<div class="house">${houseSvg}</div>`;
  document.body.append(wrap);
  const clip = wrap.querySelector(".clip");
  const rope = wrap.querySelector(".rope");
  const santa = wrap.querySelector(".santa");
  const house = wrap.querySelector(".house");
  // vinduene tennes etter tur: loftet, stua, kjøkkenet og døra
  wrap.querySelectorAll(".win").forEach((w, i) => w.style.setProperty("--d", (0.35 + i * 0.3).toFixed(2) + "s"));

  let stopTimer = null;

  function update() {
    const small = window.innerWidth < 600;
    const scale = small ? 0.6 : 1;
    const w = small ? 44 : 64;          // nissens bredde
    const h = small ? 66 : 96;          // nissens høyde
    const houseW = HOUSE_W * scale;
    const houseH = HOUSE_H * scale;
    const ropeX = w * 0.516;            // tauet går gjennom hendene på nissen

    // Plasser alt i den tomme margen til høyre for innholdet, eller helt ut mot kanten på mobil
    const gutter = (window.innerWidth - 700) / 2;
    const right = gutter > houseW + 24 ? Math.round(gutter / 2 - houseW / 2) : 2;
    wrap.style.right = right + "px";
    wrap.style.width = houseW + "px";
    house.style.width = houseW + "px";
    house.style.height = houseH + "px";

    // Klippeboksen slutter akkurat ved pipeåpningen, så nissen forsvinner ned i pipa
    const bottomGap = 10;
    const chimneyTop = window.innerHeight - bottomGap - houseH + CHIMNEY_TOP * scale;
    clip.style.left = Math.round(CHIMNEY_X * scale - ropeX) + "px";
    clip.style.width = w + "px";
    clip.style.height = Math.round(chimneyTop) + "px";

    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    const start = 24;
    const end = chimneyTop + 4;         // helt nede i pipa
    const y = Math.round(start + progress * (end - start));
    rope.style.height = y + 6 + "px";
    santa.style.top = y + "px";
    santa.style.width = w + "px";
    santa.style.height = h + "px";

    // Nær pipa slutter han å svinge, så han treffer åpningen
    wrap.classList.toggle("near", y > chimneyTop - h * 1.6);
    wrap.classList.toggle("home", progress > 0.99);
  }

  function onScroll() {
    wrap.classList.add("moving");
    clearTimeout(stopTimer);
    stopTimer = setTimeout(() => wrap.classList.remove("moving"), 450);
    update();
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", update);
  // Siden blir lengre når spørsmålene er lastet inn
  new ResizeObserver(update).observe(document.body);
  update();
})();
