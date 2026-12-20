// En liten nisse som firer seg ned i et tau i takt med at man scroller nedover siden.
// Nederst forsvinner han ned i pipa på et hus, og lyset tennes i alle vinduene.
(function () {
  const svg = `
<svg viewBox="0 0 64 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <!-- tauet gjennom hendene -->
  <path d="M33 0 L33 14 Q31 40 29 70 L30 96" fill="none" stroke="#c9a25a" stroke-width="2.2" stroke-linecap="round"/>
  <!-- bein og støvler, sparker ut mot "veggen" -->
  <g class="legs-kick">
    <path d="M28 66 L38 81" stroke="#b8232f" stroke-width="7" stroke-linecap="round"/>
    <path d="M36 65 L49 74" stroke="#b8232f" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="41" cy="84" rx="5.5" ry="3.6" fill="#1f2a24" transform="rotate(30 41 84)"/>
    <ellipse cx="52" cy="76" rx="5.5" ry="3.6" fill="#1f2a24" transform="rotate(30 52 76)"/>
  </g>
  <!-- bein rett ned, klar for pipa -->
  <g class="legs-down">
    <path d="M28 66 L28 85" stroke="#b8232f" stroke-width="7" stroke-linecap="round"/>
    <path d="M36 66 L36 85" stroke="#b8232f" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="27" cy="88" rx="4.6" ry="3.4" fill="#1f2a24"/>
    <ellipse cx="37" cy="88" rx="4.6" ry="3.4" fill="#1f2a24"/>
  </g>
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

  // Huset. Pipa er på x 68–96 (bred nok til nissen), og toppen av pipa (åpningen) er på y = 10.
  const HOUSE_W = 120, HOUSE_H = 110, CHIMNEY_X = 82, CHIMNEY_TOP = 10;
  const houseSvg = `
<svg viewBox="0 0 ${HOUSE_W} ${HOUSE_H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <!-- snø på bakken -->
  <ellipse cx="60" cy="106" rx="62" ry="7" fill="#fff"/>
  <!-- pipe -->
  <rect x="68" y="14" width="28" height="36" fill="#8c3a33"/>
  <path d="M68 24 H96 M68 34 H96 M68 44 H96 M77 14 V24 M87 14 V24 M72 24 V34 M82 24 V34 M92 24 V34 M77 34 V44 M87 34 V44" stroke="#6e2b26" stroke-width="1"/>
  <rect x="65" y="10" width="34" height="6" rx="1" fill="#5e231f"/>
  <path d="M64 11 Q70 6 76 9 Q82 5 88 9 Q94 6 100 11 Z" fill="#fff"/>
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
    `<div class="house">${houseSvg}</div><div class="fireworks"></div>`;
  document.body.append(wrap);
  const clip = wrap.querySelector(".clip");
  const swing = wrap.querySelector(".swing");
  const rope = wrap.querySelector(".rope");
  const santa = wrap.querySelector(".santa");
  const house = wrap.querySelector(".house");
  // vinduene tennes etter tur: loftet, stua, kjøkkenet og døra
  wrap.querySelectorAll(".win").forEach((w, i) => w.style.setProperty("--d", (0.35 + i * 0.3).toFixed(2) + "s"));

  let stopTimer = null;
  let isHome = false;

  // ---- fyrverkeri over huset når nissen er kommet hjem ----
  const sky = wrap.querySelector(".fireworks");
  const colors = ["#e0b450", "#ffd36b", "#b8232f", "#e2434f", "#1b6545", "#3aa36f", "#2f6bff", "#ff8a5c"];
  const rand = (a, b) => a + Math.random() * (b - a);
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  let fwTimers = [];

  function burst() {
    const box = house.getBoundingClientRect();
    const wrapBox = wrap.getBoundingClientRect();
    // raketten skytes opp fra taket, skrått mot venstre eller høyre
    const launchX = rand(box.width * 0.3, box.width * 0.7);
    const launchY = box.top - wrapBox.top + box.height * 0.25;
    const height = rand(150, 330);
    const tilt = (Math.random() < 0.5 ? -1 : 1) * rand(8, 32); // grader fra loddrett
    const x = launchX + Math.tan((tilt * Math.PI) / 180) * height;
    const y = launchY - height;
    const c1 = colors[Math.floor(Math.random() * colors.length)];
    const c2 = colors[Math.floor(Math.random() * colors.length)];
    const b = document.createElement("div");
    b.className = "burst";
    b.style.left = x.toFixed(0) + "px";
    b.style.top = y.toFixed(0) + "px";
    // raketten som går opp
    const rocket = document.createElement("i");
    rocket.className = "rocket";
    rocket.style.setProperty("--sx", (launchX - x).toFixed(0) + "px");
    rocket.style.setProperty("--sy", (launchY - y).toFixed(0) + "px");
    rocket.style.setProperty("--tilt", tilt.toFixed(1) + "deg");
    rocket.style.setProperty("--c", c1);
    b.append(rocket);
    // gnistene
    const n = Math.round(rand(14, 22));
    const radius = rand(38, 70);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + rand(-0.12, 0.12);
      const r = radius * rand(0.75, 1.1);
      const spark = document.createElement("span");
      spark.style.setProperty("--dx", (Math.cos(a) * r).toFixed(1) + "px");
      spark.style.setProperty("--dy", (Math.sin(a) * r).toFixed(1) + "px");
      spark.style.setProperty("--c", k % 3 === 0 ? c2 : c1);
      b.append(spark);
    }
    sky.append(b);
    setTimeout(() => b.remove(), 2400);
  }

  function startFireworks() {
    if (calm.matches) return;
    stopFireworks();
    // et lite show på noen sekunder
    const times = [500, 900, 1400, 1700, 2300, 2700, 3200, 3500, 4100, 4700];
    fwTimers = times.map((t) => setTimeout(burst, t));
  }
  function stopFireworks() {
    fwTimers.forEach(clearTimeout);
    fwTimers = [];
  }

  function update() {
    const small = window.innerWidth < 600;
    const scale = small ? 0.95 : 1.5;   // størrelsen på huset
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

    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    // Huset står nederst på siden: det kommer til syne først når man er helt nede
    const remaining = Math.max(0, max - window.scrollY);
    const bottomGap = 10;
    const hidden = houseH + bottomGap + 30;
    const shift = Math.min(remaining, hidden);
    house.style.transform = `translateY(${shift}px)`;
    house.style.visibility = shift >= hidden ? "hidden" : "visible";

    // Klippeboksen slutter ved pipeåpningen (der den er nå), så nissen forsvinner ned i pipa
    const chimneyTop = window.innerHeight - bottomGap - houseH + CHIMNEY_TOP * scale;
    // Klippeboksen er mye bredere enn nissen, så bare bunnen (pipeåpningen) klipper.
    // Ellers blir lue og støvler kuttet av når han svinger og sparker.
    const pad = 70;
    clip.style.left = Math.round(CHIMNEY_X * scale - ropeX - pad) + "px";
    clip.style.width = w + pad * 2 + "px";
    swing.style.left = pad + "px";
    swing.style.width = w + "px";
    clip.style.height = Math.round(chimneyTop + Math.min(remaining, window.innerHeight)) + "px";
    const start = 24;
    const end = chimneyTop + 4;         // helt nede i pipa
    const y = Math.round(start + progress * (end - start));
    rope.style.height = y + 6 + "px";
    santa.style.top = y + "px";
    santa.style.width = w + "px";
    santa.style.height = h + "px";

    // Nær pipa slutter han å svinge, så han treffer åpningen
    wrap.classList.toggle("near", y > chimneyTop - h * 1.6);
    // Hjemme når nissen er helt nede i pipa
    const home = remaining <= 2;
    wrap.classList.toggle("home", home);
    if (home && !isHome) startFireworks();
    if (!home && isHome) stopFireworks();
    isHome = home;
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
