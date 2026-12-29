import { SITE_CONFIG } from "./config.js";

const $ = (id) => document.getElementById(id);

/* ==================== 0. PRE-DECODE CRITICAL OPENING IMAGES ==================== */
function preloadAndDecodeImages() {
  const urls = [
    SITE_CONFIG.images.door,
    SITE_CONFIG.images.curtain,
    SITE_CONFIG.images.nandi,
    SITE_CONFIG.images.kailash,
    SITE_CONFIG.images.paperBg,
    SITE_CONFIG.photos.couple
  ];
  urls.forEach((src) => {
    if (!src) return;
    const img = new Image();
    img.src = src;
    if (img.decode) img.decode().catch(() => {});
  });
}

/* ==================== 1. SHARED VELVET ROSE PETAL SPRITE CACHE ==================== */
const ROSE_PALETTES = [
  { base: "#5B0621", mid: "#91123C", outer: "#C21F56", rim: "#E25B89", vein: "rgba(65,4,24,0.22)", edge: "rgba(95,10,38,0.28)" },
  { base: "#7E0E38", mid: "#BD1D58", outer: "#E44A82", rim: "#F893B8", vein: "rgba(110,12,48,0.18)", edge: "rgba(130,20,62,0.24)" },
  { base: "#9C1E4D", mid: "#D43B74", outer: "#F279A6", rim: "#FDBAD3", vein: "rgba(140,26,70,0.16)", edge: "rgba(162,40,86,0.22)" },
  { base: "#B74171", mid: "#E675A0", outer: "#F9B2CD", rim: "#FFE1EC", vein: "rgba(155,48,90,0.14)", edge: "rgba(182,78,118,0.24)" },
  { base: "#CA6B93", mid: "#F1A2C0", outer: "#FDD4E4", rim: "#FFF2F7", vein: "rgba(168,72,110,0.13)", edge: "rgba(190,104,138,0.26)" },
  { base: "#D6A3B7", mid: "#F3CFD9", outer: "#FFF0F5", rim: "#FFFFFF", vein: "rgba(180,115,140,0.12)", edge: "rgba(196,130,156,0.3)" }
];

let cachedPetalSprites = null;
function getRosePetalSprites() {
  if (cachedPetalSprites) return cachedPetalSprites;

  cachedPetalSprites = ROSE_PALETTES.map((palette) => {
    const size = 96;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const g = c.getContext("2d");
    g.translate(size / 2, size / 2);

    const rx = 26;
    const ry = 31;

    const definePath = () => {
      g.beginPath();
      g.moveTo(0, ry);
      g.bezierCurveTo(rx * 0.95, ry * 0.55, rx * 1.18, -ry * 0.25, rx * 0.72, -ry * 0.85);
      g.bezierCurveTo(rx * 0.42, -ry * 1.18, rx * 0.14, -ry * 0.96, 0, -ry * 0.76);
      g.bezierCurveTo(-rx * 0.16, -ry * 0.98, -rx * 0.46, -ry * 1.16, -rx * 0.74, -ry * 0.82);
      g.bezierCurveTo(-rx * 1.16, -ry * 0.22, -rx * 0.94, ry * 0.58, 0, ry);
      g.closePath();
    };

    // Velvet radial shading from dark petal base to soft blush edge
    definePath();
    const grad = g.createRadialGradient(0, ry * 0.52, 4, 0, -ry * 0.25, ry * 1.48);
    grad.addColorStop(0, palette.base);
    grad.addColorStop(0.42, palette.mid);
    grad.addColorStop(0.86, palette.outer);
    grad.addColorStop(1, palette.rim);
    g.fillStyle = grad;
    g.fill();

    // Inner cupped depth & delicate organic veins
    g.save();
    definePath();
    g.clip();

    const fold = g.createLinearGradient(-rx, -ry * 0.4, rx * 0.8, ry * 0.2);
    fold.addColorStop(0, "rgba(255, 240, 246, 0.22)");
    fold.addColorStop(0.48, "rgba(0, 0, 0, 0)");
    fold.addColorStop(1, "rgba(85, 8, 36, 0.22)");
    g.fillStyle = fold;
    g.fillRect(-size / 2, -size / 2, size, size);

    g.strokeStyle = palette.vein;
    g.lineWidth = 1.1;
    g.lineCap = "round";
    [-0.48, -0.22, 0.04, 0.28, 0.5].forEach((spread) => {
      g.beginPath();
      g.moveTo(0, ry * 0.92);
      g.quadraticCurveTo(rx * spread * 0.65, 0, rx * spread * 1.12, -ry * 0.82);
      g.stroke();
    });

    // Subtle upper rim sheen
    g.strokeStyle = "rgba(255, 245, 250, 0.45)";
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(-rx * 0.72, -ry * 0.72);
    g.bezierCurveTo(-rx * 0.4, -ry * 1.06, -rx * 0.14, -ry * 0.9, 0, -ry * 0.72);
    g.bezierCurveTo(rx * 0.14, -ry * 0.9, rx * 0.4, -ry * 1.06, rx * 0.7, -ry * 0.72);
    g.stroke();

    g.restore();

    // Soft contour so blush petals stay crisp over light ivory paper
    definePath();
    g.strokeStyle = palette.edge;
    g.lineWidth = 0.8;
    g.stroke();

    return c;
  });

  return cachedPetalSprites;
}

/* ==================== 2. PERSONALISATION (?to=...&mode=family|solo|none&p=...) ==================== */
function setupPersonalisation() {
  const params = new URLSearchParams(window.location.search);
  const rawName = (params.get("to") || "").trim();
  const mode = (params.get("mode") || SITE_CONFIG.defaultGuestMode).toLowerCase();
  const prefix = (params.get("p") || "shriyut").toLowerCase();

  const guestName = rawName || SITE_CONFIG.defaultGuestName;
  let displayName = guestName;

  if (prefix === "shri") {
    displayName = guestName.startsWith("श्री") ? guestName : `श्री ${guestName}`;
  } else if (prefix === "shrimati") {
    displayName = guestName.startsWith("श्रीमती") ? guestName : `श्रीमती ${guestName}`;
  } else if (prefix === "dr") {
    displayName = guestName.startsWith("डॉ") ? guestName : `डॉ. ${guestName}`;
  } else if (prefix === "none") {
    displayName = guestName;
  } else {
    displayName = /^(श्री|डॉ)/.test(guestName) ? guestName : `श्रीयुत् ${guestName}`;
  }

  $("guestNameDisplay").textContent = displayName;

  const modeEl = $("guestModeDisplay");
  if (mode === "solo") modeEl.textContent = "(सादर आमंत्रित)";
  else if (mode === "none") modeEl.textContent = "";
  else modeEl.textContent = "(सपरिवार)";

  $("doorInvocation").textContent = SITE_CONFIG.invocation;
  if (rawName) $("senderName").value = guestName;
}

/* ==================== 3. HYDRATE CONTENT + WORD-SPLIT SHLOKA + TIMELINE ==================== */
function hydrateConfig() {
  const c = SITE_CONFIG.couple;
  $("nandiKicker").textContent = SITE_CONFIG.nandiText.kicker;
  $("nandiMain").textContent = SITE_CONFIG.nandiText.main;
  $("nandiPlace").textContent = SITE_CONFIG.nandiText.place;

  $("blessingsLine").textContent = SITE_CONFIG.blessingsLine;
  $("heroGroom").textContent = c.groomShort;
  $("heroBride").textContent = c.brideShort;
  $("heroSubLine").textContent = SITE_CONFIG.heroSubLine;

  $("shlokaInvocation").textContent = SITE_CONFIG.invocation;

  const shlokaLines = SITE_CONFIG.shloka.split("\n");
  $("shlokaVerse").innerHTML = shlokaLines
    .map((line) =>
      line
        .trim()
        .split(/\s+/)
        .map((w) => `<span class="shloka-word">${w}</span>`)
        .join(" ")
    )
    .join("<br />");

  $("bigDateText").textContent = SITE_CONFIG.weddingDateDisplay;
  $("bigDayText").textContent = `${SITE_CONFIG.weddingDayDisplay} • वाराणसी`;

  $("groomCardName").textContent = c.groomFull;
  $("groomCardParents").textContent = `${c.groomParents}\n${c.groomCity}`;
  $("brideCardName").textContent = c.brideFull;
  $("brideCardParents").textContent = `${c.brideParents}\n${c.brideCity}`;

  $("eventsList").innerHTML = SITE_CONFIG.events
    .map(
      (ev) => `
      <article class="tl-item reveal">
        <span class="tl-node" aria-hidden="true"></span>
        <div class="tl-band">
          <img class="tl-bg" src="${ev.image}" alt="" aria-hidden="true" loading="lazy" />
          <div class="tl-scrim"></div>
          <div class="tl-content">
            <h3 class="tl-title">${ev.title}</h3>
            <p class="tl-datetime">${ev.date} • ${ev.time}</p>
            <p class="tl-note">${ev.note}</p>
          </div>
        </div>
      </article>`
    )
    .join("");

  $("venueName").textContent = SITE_CONFIG.venue.name;
  $("venueAddress").textContent = `${SITE_CONFIG.venue.area}\n${SITE_CONFIG.venue.city}`;
  $("venueMapFrame").src = SITE_CONFIG.venue.mapEmbedUrl;
  $("directionsBtn").href = SITE_CONFIG.venue.directionsUrl;
  $("footerContact").textContent = `संपर्क: ${SITE_CONFIG.contact.name} • ${SITE_CONFIG.contact.phones.join(" / ")}`;
}

/* ==================== 4. SAFE PHOTO SLOT FALLBACKS ==================== */
function setupPhotoSlots() {
  document.querySelectorAll("[data-slot]").forEach((wrapper) => {
    const img = wrapper.querySelector(".real-photo");
    const target = wrapper.classList.contains("hero-couple-frame")
      ? wrapper
      : wrapper.querySelector(".photo-frame");
    if (!img || !target) return;

    const markEmpty = () => target.classList.add("is-empty");
    const markLoaded = () => target.classList.remove("is-empty");

    img.addEventListener("error", markEmpty);
    img.addEventListener("load", markLoaded);
    if (img.complete && img.naturalWidth === 0) markEmpty();
  });
}

/* ==================== 5. DUAL AUDIO ENGINE ==================== */
const shankhAudio = new Audio(SITE_CONFIG.audio.shankh);
shankhAudio.preload = "auto";
shankhAudio.volume = 0.96;

const dhunAudio = new Audio(SITE_CONFIG.audio.dhun);
dhunAudio.preload = "auto";
dhunAudio.loop = true;
dhunAudio.volume = 0;

let isMuted = false;
let audioStarted = false;

function getSyncedDoorDurationMs() {
  const d = shankhAudio.duration;
  if (Number.isFinite(d) && d > 1) {
    return Math.round(Math.max(4200, Math.min(8500, d * 1000)));
  }
  return SITE_CONFIG.timings.fallbackDoorDurationMs;
}

function updateAudioIcons() {
  $("iconSoundOn").classList.toggle("hidden", isMuted);
  $("iconSoundOff").classList.toggle("hidden", !isMuted);
}

function fadeVolume(audio, target, durationMs) {
  const start = audio.volume;
  const startTime = performance.now();
  clearInterval(audio._fadeTimer);
  audio._fadeTimer = setInterval(() => {
    const progress = Math.min((performance.now() - startTime) / durationMs, 1);
    audio.volume = Math.max(0, Math.min(1, start + (target - start) * progress));
    if (progress >= 1) {
      clearInterval(audio._fadeTimer);
      if (target === 0 && audio === shankhAudio) audio.pause();
    }
  }, 45);
}

function startOpeningAudio(crossfadeAtMs) {
  if (audioStarted) return;
  audioStarted = true;
  $("audioToggle").classList.remove("hidden");

  shankhAudio.play().catch(() => {});
  dhunAudio.muted = true;
  dhunAudio.play()
    .then(() => {
      dhunAudio.pause();
      dhunAudio.currentTime = 0;
      dhunAudio.muted = false;
    })
    .catch(() => { dhunAudio.muted = false; });

  setTimeout(() => {
    if (isMuted) return;
    dhunAudio.volume = 0;
    dhunAudio.play().catch(() => {});
    fadeVolume(shankhAudio, 0, 1400);
    fadeVolume(dhunAudio, SITE_CONFIG.audio.dhunTargetVolume, 2200);
  }, crossfadeAtMs);
}

$("audioToggle").addEventListener("click", () => {
  isMuted = !isMuted;
  shankhAudio.muted = isMuted;
  dhunAudio.muted = isMuted;
  if (!isMuted && dhunAudio.paused) {
    dhunAudio.volume = SITE_CONFIG.audio.dhunTargetVolume;
    dhunAudio.play().catch(() => {});
  }
  updateAudioIcons();
});

/* ==================== 6. SILKY OPENING CHOREOGRAPHY ==================== */
$("openInviteBtn").addEventListener("click", () => {
  window.scrollTo(0, 0);

  const T = SITE_CONFIG.timings;
  const doorDurationMs = getSyncedDoorDurationMs();
  const curtainOpenStart = T.doorStartDelay + doorDurationMs + T.curtainPauseAfterDoorMs;
  const nandiDateAt = curtainOpenStart + T.nandiDateDelayAfterCurtainMs;
  const kailashStartAt = curtainOpenStart + T.curtainDurationMs + T.nandiHoldBeforeKailashMs;
  const kailashDoneAt = kailashStartAt + T.kailashCrossfadeMs;

  startOpeningAudio(Math.max(2500, T.doorStartDelay + doorDurationMs - 900));

  const overlay = $("doorOverlay");
  const doorStage = $("doorStage");
  const curtainStage = $("curtainStage");
  const hero = $("heroCinema");
  const nandiLayer = $("layerNandi");
  const kailashLayer = $("layerKailash");

  overlay.style.setProperty("--door-dur", `${doorDurationMs}ms`);
  kailashLayer.style.setProperty("--kailash-fade-dur", `${T.kailashCrossfadeMs}ms`);
  void overlay.offsetWidth;

  setTimeout(() => {
    overlay.classList.add("door-opening");
  }, T.doorStartDelay);

  setTimeout(() => {
    doorStage.classList.add("done");
    requestAnimationFrame(() => {
      curtainStage.classList.add("parting");
      hero.classList.add("nandi-active");
    });
  }, curtainOpenStart);

  setTimeout(() => {
    overlay.classList.add("gone");
  }, curtainOpenStart + T.curtainDurationMs);

  setTimeout(() => {
    $("filmDateReveal").classList.add("show");
  }, nandiDateAt);

  setTimeout(() => {
    requestAnimationFrame(() => {
      kailashLayer.classList.add("show");
    });
    setTimeout(() => {
      initBlessingPetalShower();
      $("blessingCanvas").classList.add("active");
    }, 900);
  }, kailashStartAt);

  setTimeout(() => {
    nandiLayer.classList.add("is-hidden");
    document.body.classList.remove("locked");
  }, kailashDoneAt);
});

/* ==================== 7. REALISTIC 60FPS ROSE PETAL SHOWER (NO SPRINKLES) ==================== */
let petalsRunning = false;
function initBlessingPetalShower() {
  if (petalsRunning) return;
  petalsRunning = true;

  const canvas = $("blessingCanvas");
  const wrap = $("kailashComposition");
  const artBox = $("kailashArtBox");
  const coupleBox = $("heroCoupleFrame");
  if (!canvas || !wrap || !artBox || !coupleBox) return;

  const ctx = canvas.getContext("2d", { alpha: true });
  const sprites = getRosePetalSprites();
  let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let visible = true;
  let shivaOrigin = { x: 0, y: 0 };
  let parvatiOrigin = { x: 0, y: 0 };
  let coupleTarget = { x: 0, bottom: 0 };

  const measureLayout = () => {
    const wrapR = wrap.getBoundingClientRect();
    const artR = artBox.getBoundingClientRect();
    const cpR = coupleBox.getBoundingClientRect();

    w = Math.max(1, wrapR.width);
    h = Math.max(1, wrapR.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const sc = SITE_CONFIG.handOrigins.shiva;
    const pc = SITE_CONFIG.handOrigins.parvati;
    shivaOrigin = {
      x: artR.left - wrapR.left + artR.width * sc.x,
      y: artR.top - wrapR.top + artR.height * sc.y
    };
    parvatiOrigin = {
      x: artR.left - wrapR.left + artR.width * pc.x,
      y: artR.top - wrapR.top + artR.height * pc.y
    };
    coupleTarget = {
      x: cpR.left - wrapR.left + cpR.width * 0.5,
      bottom: cpR.bottom - wrapR.top + 38
    };
  };

  measureLayout();
  window.addEventListener("resize", measureLayout, { passive: true });
  if ("ResizeObserver" in window) new ResizeObserver(measureLayout).observe(wrap);
  const cpImg = $("photoCoupleHero");
  if (cpImg && !cpImg.complete) cpImg.addEventListener("load", measureLayout, { once: true });

  new IntersectionObserver(
    (entries) => { visible = entries[0].isIntersecting; },
    { threshold: 0.04 }
  ).observe(wrap);

  const particles = [];
  function spawnFromHand(handKey, burst = false) {
    const o = handKey === "shiva" ? shivaOrigin : parvatiOrigin;
    const sprite = sprites[Math.floor(Math.random() * sprites.length)];
    const dxToCouple = coupleTarget.x - o.x;
    const spreadDir = (Math.random() - 0.5) * 1.1;

    particles.push({
      x: o.x + (Math.random() - 0.5) * 10,
      y: o.y + (Math.random() - 0.5) * 6,
      vx: (dxToCouple / (burst ? 128 : 158)) + spreadDir * 0.65,
      vy: (burst ? 0.34 : 0.24) + Math.random() * 0.85,
      gravity: 0.014 + Math.random() * 0.01,
      maxVy: 1.55 + Math.random() * 0.55,
      swayAmp: 0.65 + Math.random() * 1.05,
      swayFreq: 0.022 + Math.random() * 0.024,
      phase: Math.random() * Math.PI * 2,
      flipPhase: Math.random() * Math.PI * 2,
      flipSpeed: 0.036 + Math.random() * 0.042,
      tiltPhase: Math.random() * Math.PI * 2,
      tiltSpeed: 0.028 + Math.random() * 0.032,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.036,
      size: 20 + Math.random() * 13,
      age: 0,
      maxY: coupleTarget.bottom + Math.random() * 44,
      alpha: 0,
      sprite
    });
  }

  // Lush staggered initial shower directly from both hands
  for (let i = 0; i < 12; i++) {
    setTimeout(() => {
      spawnFromHand("shiva", true);
      spawnFromHand("parvati", true);
    }, 160 + i * 130);
  }

  let frame = 0;
  let lastTime = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    if (!visible) { lastTime = now; return; }
    const dt = Math.min((now - lastTime) / 16.67, 2);
    lastTime = now;

    ctx.clearRect(0, 0, w, h);
    frame += dt;

    // Gentle wide aura at both palms (no hard sparkling dots)
    [shivaOrigin, parvatiOrigin].forEach((o, i) => {
      const pulse = 1 + Math.sin(frame * 0.032 + i) * 0.1;
      const g = ctx.createRadialGradient(o.x, o.y, 2, o.x, o.y, 34 * pulse);
      g.addColorStop(0, "rgba(255, 224, 236, 0.24)");
      g.addColorStop(1, "rgba(255, 224, 236, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(o.x, o.y, 34 * pulse, 0, Math.PI * 2);
      ctx.fill();
    });

    if (Math.floor(frame) !== Math.floor(frame - dt) && Math.floor(frame) % 18 === 0 && particles.length < 52) {
      spawnFromHand("shiva", false);
      if (Math.random() < 0.72) spawnFromHand("parvati", false);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.age += dt;
      p.vy = Math.min(p.maxVy, p.vy + p.gravity * dt);
      p.x += (p.vx + Math.sin(p.age * p.swayFreq + p.phase) * p.swayAmp) * dt;
      p.y += p.vy * dt;
      p.rot += (p.rotSpeed + Math.sin(p.age * p.swayFreq + p.phase) * 0.012) * dt;
      p.flipPhase += p.flipSpeed * dt;
      p.tiltPhase += p.tiltSpeed * dt;

      if (p.age < 14) p.alpha = p.age / 14;
      else if (p.y > p.maxY - 72) p.alpha = Math.max(0, (p.maxY - p.y) / 72);
      else p.alpha = 0.96;

      if (p.y > p.maxY || p.alpha <= 0.01) {
        particles.splice(i, 1);
        continue;
      }

      const flipX = Math.max(0.28, Math.abs(Math.cos(p.flipPhase)));
      const flipY = 0.76 + 0.24 * Math.abs(Math.cos(p.tiltPhase));

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(flipX, flipY);
      ctx.drawImage(p.sprite, -p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    }
  }
  requestAnimationFrame(animate);
}

/* ==================== 8. SCROLL-SCRUBBED WORD-BY-WORD SHLOKA ==================== */
function setupShlokaWordReveal() {
  const section = $("shlokaSection");
  const words = Array.from(document.querySelectorAll(".shloka-word"));
  const lead = $("inviteLead");
  if (!section || !words.length) return;

  let ticking = false;
  const update = () => {
    const r = section.getBoundingClientRect();
    const vh = window.innerHeight;
    const start = vh * 0.88;
    const end = vh * 0.34;
    const progress = Math.max(0, Math.min(1, (start - r.top) / (start - end)));
    const litCount = Math.round(progress * words.length);
    words.forEach((w, idx) => w.classList.toggle("lit", idx < litCount));
    if (lead) lead.classList.toggle("lit", progress > 0.82);
    ticking = false;
  };

  window.addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  update();
}

/* ==================== 9. LAZY OVAL SCRATCH CARD (ROSE-GOLD BLUSH FOIL) ==================== */
let scratchReady = false;
function initScratchCardLazy() {
  const section = $("dateRevealSection");
  if (!section) return;
  const io = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        initScratchCard();
        io.disconnect();
      }
    },
    { rootMargin: "320px 0px" }
  );
  io.observe(section);
}

function initScratchCard() {
  if (scratchReady) return;
  const card = $("ovalScratchCard");
  const canvas = $("scratchCanvas");
  const confettiCanvas = $("confettiCanvas");
  const fallbackBtn = $("revealFallbackBtn");
  if (!card || !canvas) return;
  scratchReady = true;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const cCtx = confettiCanvas.getContext("2d");
  const sprites = getRosePetalSprites();
  let w = 0, h = 0, scratching = false, revealed = false;

  const drawFoil = () => {
    const r = card.getBoundingClientRect();
    w = Math.max(200, Math.round(r.width));
    h = Math.max(150, Math.round(r.height));
    canvas.width = w;
    canvas.height = h;
    confettiCanvas.width = w;
    confettiCanvas.height = h;

    ctx.globalCompositeOperation = "source-over";
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#F4D4E1");
    grad.addColorStop(0.28, "#D493AF");
    grad.addColorStop(0.54, "#F7DCE7");
    grad.addColorStop(0.78, "#C67E9D");
    grad.addColorStop(1, "#EFC8D9");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 420; i++) {
      const gx = Math.random() * w;
      const gy = Math.random() * h;
      const gs = Math.random() * 2 + 0.5;
      ctx.fillStyle = Math.random() > 0.45
        ? `rgba(255,246,250,${(Math.random() * 0.6).toFixed(2)})`
        : `rgba(140,22,74,${(Math.random() * 0.22).toFixed(2)})`;
      ctx.fillRect(gx, gy, gs, gs);
    }

    ctx.fillStyle = "#8C164A";
    ctx.textAlign = "center";
    ctx.font = '600 18px "Tiro Devanagari Hindi", serif';
    ctx.fillText("शुभ तिथि के लिए", w / 2, h / 2 - 8);
    ctx.font = '600 20px "Tiro Devanagari Hindi", serif';
    ctx.fillText("यहाँ खुरचें", w / 2, h / 2 + 20);
  };

  drawFoil();
  window.addEventListener("resize", () => { if (!revealed) drawFoil(); }, { passive: true });

  // Soft rose petal burst on date reveal (replaces square confetti)
  const burstRosePetals = () => {
    const bits = Array.from({ length: 30 }, () => ({
      x: w / 2 + (Math.random() - 0.5) * 60,
      y: h / 2 + (Math.random() - 0.5) * 30,
      vx: (Math.random() - 0.5) * 4.4,
      vy: -2.0 - Math.random() * 2.8,
      s: 16 + Math.random() * 11,
      sprite: sprites[Math.floor(Math.random() * sprites.length)],
      a: 1,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.08,
      fp: Math.random() * Math.PI * 2
    }));
    const tick = () => {
      cCtx.clearRect(0, 0, w, h);
      let alive = false;
      bits.forEach((b) => {
        b.vy = Math.min(2.1, b.vy + 0.09);
        b.x += b.vx + Math.sin(b.fp) * 0.45;
        b.y += b.vy;
        b.rot += b.vr;
        b.fp += 0.08;
        b.a -= 0.013;
        if (b.a > 0) {
          alive = true;
          cCtx.save();
          cCtx.globalAlpha = b.a;
          cCtx.translate(b.x, b.y);
          cCtx.rotate(b.rot);
          cCtx.scale(Math.max(0.32, Math.abs(Math.cos(b.fp))), 1);
          cCtx.drawImage(b.sprite, -b.s / 2, -b.s / 2, b.s, b.s);
          cCtx.restore();
        }
      });
      if (alive) requestAnimationFrame(tick);
      else cCtx.clearRect(0, 0, w, h);
    };
    tick();
  };

  const revealAll = () => {
    if (revealed) return;
    revealed = true;
    canvas.classList.add("revealed");
    fallbackBtn.classList.add("hidden");

    const cdGrid = $("countdownGrid");
    const cdNote = $("countdownLockNote");
    if (cdGrid) cdGrid.classList.remove("is-locked");
    if (cdNote) cdNote.classList.add("hidden");

    burstRosePetals();
  };

  const getPos = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const scratchAt = (x, y) => {
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();
  };

  const checkPercent = () => {
    const data = ctx.getImageData(0, 0, w, h).data;
    const rx = w / 2, ry = h / 2;
    let cleared = 0, total = 0;
    for (let y = 0; y < h; y += 6) {
      const ny = (y - ry) / ry;
      for (let x = 0; x < w; x += 6) {
        const nx = (x - rx) / rx;
        if (nx * nx + ny * ny <= 0.94) {
          total++;
          if (data[(y * w + x) * 4 + 3] < 128) cleared++;
        }
      }
    }
    if (total > 0 && cleared / total > 0.4) revealAll();
  };

  canvas.addEventListener("pointerdown", (e) => {
    if (revealed) return;
    scratching = true;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getPos(e);
    scratchAt(x, y);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!scratching || revealed) return;
    const { x, y } = getPos(e);
    scratchAt(x, y);
  });
  canvas.addEventListener("pointerup", () => { scratching = false; if (!revealed) checkPercent(); });
  canvas.addEventListener("pointercancel", () => { scratching = false; });
  fallbackBtn.addEventListener("click", revealAll);
}

/* ==================== 10. COUNTDOWN ==================== */
function startCountdown() {
  const target = new Date(SITE_CONFIG.weddingDateISO).getTime();
  const pad = (n) => String(Math.max(0, n)).padStart(2, "0");
  const tick = () => {
    const diff = target - Date.now();
    if (diff <= 0) return;
    $("cdDays").textContent = pad(Math.floor(diff / 86400000));
    $("cdHours").textContent = pad(Math.floor((diff % 86400000) / 3600000));
    $("cdMins").textContent = pad(Math.floor((diff % 3600000) / 60000));
    $("cdSecs").textContent = pad(Math.floor((diff % 60000) / 1000));
  };
  tick();
  setInterval(tick, 1000);
}

/* ==================== 11. GENERAL SCROLL REVEAL ==================== */
function setupScrollReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 }
  );
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}

/* ==================== 12. GOOGLE SHEETS DATABASE (RSVP + LIVE PUBLIC WISHES) ==================== */
const FALLBACK_KEY = "abhinav_lakshmi_wishes_v5";
const SEED_WISHES = [
  {
    name: "जयेश",
    attendance: "सादर शुभकामनाएँ",
    guests: 1,
    message: "आदरणीय भैया और भाभी, बाबा श्री काशी विश्वनाथ जी एवं माँ अन्नपूर्णा जी की असीम कृपा आप दोनों पर सदा बनी रहे। आपका यह नया सफर हर दिन स्नेह, विश्वास और खुशियों से भरा रहे — आपके सुखद एवं मंगलमय वैवाहिक जीवन की ढेरों हार्दिक शुभकामनाएँ!",
    createdAt: 1735500000000
  }
];

let liveWishes = [...SEED_WISHES];

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderWishes(items) {
  const wall = $("wishesWall");
  const countPill = $("wishesCountPill");
  if (countPill) countPill.textContent = `${items.length} संदेश`;

  wall.innerHTML = items
    .map(
      (item) => `
      <article class="wish-card">
        <p class="wish-card-text">“${escapeHtml(item.message)}”</p>
        <div class="wish-card-meta">
          <span>— ${escapeHtml(item.name)}</span>
          <span class="wish-card-tag">${escapeHtml(item.attendance || "स्नेहाशीष")}${
            item.guests && item.guests > 1 ? ` (${escapeHtml(item.guests)} सदस्य)` : ""
          }</span>
        </div>
      </article>`
    )
    .join("");
}

function readLocalWishes() {
  try {
    const raw = localStorage.getItem(FALLBACK_KEY);
    if (!raw) return SEED_WISHES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : SEED_WISHES;
  } catch {
    return SEED_WISHES;
  }
}

function hasSheetsBackend() {
  const u = (SITE_CONFIG.googleSheetsUrl || "").trim();
  return u.startsWith("https://script.google.com/");
}

async function initDatabase() {
  if (!hasSheetsBackend()) {
    liveWishes = readLocalWishes();
    renderWishes(liveWishes);
    return;
  }

  renderWishes(SEED_WISHES);

  try {
    const res = await fetch(`${SITE_CONFIG.googleSheetsUrl}?t=${Date.now()}`, {
      method: "GET",
      redirect: "follow"
    });
    const data = await res.json();
    if (data && data.status === "ok" && Array.isArray(data.wishes) && data.wishes.length) {
      liveWishes = data.wishes;
      renderWishes(liveWishes);
    }
  } catch (err) {
    console.warn("Google Sheets fetch fallback:", err);
  }
}

$("wishForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $("submitWishBtn");
  const status = $("formStatus");
  const name = $("senderName").value.trim();
  const attendance = $("attendanceSelect").value;
  const guests = Math.max(1, Math.min(20, parseInt($("guestCount").value || "1", 10)));
  const message = $("wishText").value.trim();

  if (!name || !message) {
    status.textContent = "कृपया नाम और शुभकामना संदेश दोनों भरें।";
    return;
  }

  const payload = { name, attendance, guests, message, createdAt: Date.now() };
  btn.disabled = true;
  status.textContent = "आपका संदेश सहेजा जा रहा है...";

  try {
    if (hasSheetsBackend()) {
      const res = await fetch(SITE_CONFIG.googleSheetsUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        redirect: "follow",
        body: JSON.stringify(payload)
      });
      const result = await res.json();
      if (!result || result.status !== "ok") throw new Error("Sheet write failed");
      liveWishes = [payload, ...liveWishes];
      renderWishes(liveWishes);
    } else {
      liveWishes = [payload, ...readLocalWishes()];
      localStorage.setItem(FALLBACK_KEY, JSON.stringify(liveWishes));
      renderWishes(liveWishes);
    }

    status.textContent = "आपका स्नेहाशीष सफलतापूर्वक दर्ज हो गया। हृदय से धन्यवाद!";
    $("wishText").value = "";
    const waText = `सादर प्रणाम!\nनाम: ${name}\nस्थिति: ${attendance} (${guests} सदस्य)\nशुभकामना: ${message}`;
    $("optionalWaLink").href = `https://wa.me/${SITE_CONFIG.contact.whatsappNumber}?text=${encodeURIComponent(waText)}`;
    $("optionalWaWrap").classList.remove("hidden");
  } catch (err) {
    console.error(err);
    status.textContent = "अभी संदेश नहीं जा सका। कृपया इंटरनेट जाँचकर पुनः प्रयास करें।";
  } finally {
    btn.disabled = false;
  }
});

/* ==================== INIT ==================== */
preloadAndDecodeImages();
setupPersonalisation();
hydrateConfig();
setupPhotoSlots();
startCountdown();
setupScrollReveal();
setupShlokaWordReveal();
initScratchCardLazy();
initDatabase();