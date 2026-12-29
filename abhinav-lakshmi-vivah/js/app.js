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

/* ==================== 1. PERSONALISATION (?to=...&mode=family|solo|none&p=...) ==================== */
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

/* ==================== 2. HYDRATE CONTENT + WORD-SPLIT SHLOKA + TIMELINE ==================== */
function hydrateConfig() {
  const c = SITE_CONFIG.couple;
  $("nandiKicker").textContent = SITE_CONFIG.nandiText.kicker;
  $("nandiMain").textContent = SITE_CONFIG.nandiText.main;
  $("nandiPlace").textContent = SITE_CONFIG.nandiText.place;

  $("blessingsLine").textContent = SITE_CONFIG.blessingsLine;
  $("heroBride").textContent = c.brideShort;
  $("heroGroom").textContent = c.groomShort;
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

  $("brideCardName").textContent = c.brideFull;
  $("brideCardParents").textContent = `${c.brideParents}\n${c.brideCity}`;
  $("groomCardName").textContent = c.groomFull;
  $("groomCardParents").textContent = `${c.groomParents}\n${c.groomCity}`;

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

/* ==================== 3. SAFE PHOTO SLOT FALLBACKS ==================== */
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

/* ==================== 4. DUAL AUDIO ENGINE ==================== */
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

/* ==================== 5. SILKY OPENING CHOREOGRAPHY ==================== */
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

/* ==================== 6. CACHED 60FPS FLOWER SHOWER ==================== */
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
      bottom: cpR.bottom - wrapR.top + 28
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

  const TYPES = [
    { kind: "petal", c1: "#C9354B", c2: "#8F1828", rx: 9.6, ry: 6.2 },
    { kind: "petal", c1: "#E48D9A", c2: "#C25B6B", rx: 8.6, ry: 5.6 },
    { kind: "petal", c1: "#F4A62A", c2: "#D86D14", rx: 8.2, ry: 5.1 },
    { kind: "petal", c1: "#FFF8EC", c2: "#E7DAC0", rx: 7.2, ry: 4.4 },
    { kind: "spark", c1: "#FFE89E", c2: "#C29B48", rx: 2.5, ry: 2.5 }
  ];

  const particles = [];
  function spawnFromHand(handKey, burst = false) {
    const o = handKey === "shiva" ? shivaOrigin : parvatiOrigin;
    const isSpark = Math.random() < 0.2;
    const t = isSpark ? TYPES[4] : TYPES[Math.floor(Math.random() * 4)];
    const dxToCouple = coupleTarget.x - o.x;

    particles.push({
      x: o.x + (Math.random() - 0.5) * 12,
      y: o.y + (Math.random() - 0.5) * 8,
      vx: (dxToCouple / (burst ? 118 : 148)) + (Math.random() - 0.5) * 0.75,
      vy: (burst ? 0.55 : 0.38) + Math.random() * 1.15,
      gravity: isSpark ? 0.014 : 0.022 + Math.random() * 0.014,
      swayAmp: 0.42 + Math.random() * 0.85,
      swayFreq: 0.025 + Math.random() * 0.03,
      phase: Math.random() * Math.PI * 2,
      flipPhase: Math.random() * Math.PI * 2,
      flipSpeed: 0.045 + Math.random() * 0.055,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.048,
      scale: 0.78 + Math.random() * 0.48,
      age: 0,
      maxY: coupleTarget.bottom + Math.random() * 34,
      alpha: 0,
      t
    });
  }

  for (let i = 0; i < 14; i++) {
    setTimeout(() => {
      spawnFromHand("shiva", true);
      spawnFromHand("parvati", true);
    }, 180 + i * 110);
  }

  let frame = 0, lastTime = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    if (!visible) { lastTime = now; return; }
    const dt = Math.min((now - lastTime) / 16.67, 2);
    lastTime = now;

    ctx.clearRect(0, 0, w, h);
    frame += dt;

    [shivaOrigin, parvatiOrigin].forEach((o, i) => {
      const pulse = 1 + Math.sin(frame * 0.05 + i) * 0.14;
      const g = ctx.createRadialGradient(o.x, o.y, 1, o.x, o.y, 28 * pulse);
      g.addColorStop(0, "rgba(255, 240, 190, 0.44)");
      g.addColorStop(1, "rgba(255, 240, 190, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(o.x, o.y, 28 * pulse, 0, Math.PI * 2);
      ctx.fill();
    });

    if (Math.floor(frame) !== Math.floor(frame - dt) && Math.floor(frame) % 16 === 0 && particles.length < 55) {
      spawnFromHand(Math.random() < 0.5 ? "shiva" : "parvati", false);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.age += dt;
      p.vy += p.gravity * dt;
      if (p.vy > 2.4) p.vy = 2.4;
      p.x += (p.vx + Math.sin(p.age * p.swayFreq + p.phase) * p.swayAmp) * dt;
      p.y += p.vy * dt;
      p.rot += p.rotSpeed * dt;
      p.flipPhase += p.flipSpeed * dt;

      if (p.age < 12) p.alpha = p.age / 12;
      else if (p.y > p.maxY - 62) p.alpha = Math.max(0, (p.maxY - p.y) / 62);
      else p.alpha = 0.96;

      if (p.y > p.maxY || p.alpha <= 0.01) {
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      const flipX = Math.max(0.24, Math.abs(Math.cos(p.flipPhase)));
      ctx.scale(p.scale * flipX, p.scale);

      if (p.t.kind === "spark") {
        const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, p.t.rx * 2.2);
        rg.addColorStop(0, p.t.c1);
        rg.addColorStop(1, "rgba(255,232,158,0)");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(0, 0, p.t.rx * 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const rx = p.t.rx, ry = p.t.ry;
        const g = ctx.createLinearGradient(-rx, -ry, rx, ry);
        g.addColorStop(0, p.t.c1);
        g.addColorStop(1, p.t.c2);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, -ry);
        ctx.bezierCurveTo(rx * 1.15, -ry * 1.1, rx * 1.15, ry * 0.85, 0, ry * 1.18);
        ctx.bezierCurveTo(-rx * 1.15, ry * 0.85, -rx * 1.15, -ry * 1.1, 0, -ry);
        ctx.fill();

        ctx.strokeStyle = "rgba(255,255,255,0.28)";
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(0, -ry * 0.5);
        ctx.lineTo(0, ry * 0.75);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  requestAnimationFrame(animate);
}

/* ==================== 7. SCROLL-SCRUBBED WORD-BY-WORD SHLOKA ==================== */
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

/* ==================== 8. LAZY OVAL SCRATCH CARD (UNLOCKS COUNTDOWN TOO) ==================== */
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
    grad.addColorStop(0, "#E4CFA0");
    grad.addColorStop(0.28, "#C29B48");
    grad.addColorStop(0.55, "#E8C5B8");
    grad.addColorStop(0.8, "#B48636");
    grad.addColorStop(1, "#DFC487");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 420; i++) {
      const gx = Math.random() * w;
      const gy = Math.random() * h;
      const gs = Math.random() * 2 + 0.5;
      ctx.fillStyle = Math.random() > 0.45
        ? `rgba(255,250,235,${(Math.random() * 0.55).toFixed(2)})`
        : `rgba(110,68,26,${(Math.random() * 0.25).toFixed(2)})`;
      ctx.fillRect(gx, gy, gs, gs);
    }

    ctx.fillStyle = "#5B1820";
    ctx.textAlign = "center";
    ctx.font = '600 18px "Tiro Devanagari Hindi", serif';
    ctx.fillText("शुभ तिथि के लिए", w / 2, h / 2 - 8);
    ctx.font = '600 20px "Tiro Devanagari Hindi", serif';
    ctx.fillText("यहाँ खुरचें", w / 2, h / 2 + 20);
  };

  drawFoil();
  window.addEventListener("resize", () => { if (!revealed) drawFoil(); }, { passive: true });

  const burstConfetti = () => {
    const bits = Array.from({ length: 44 }, () => ({
      x: w / 2 + (Math.random() - 0.5) * 80,
      y: h / 2 + (Math.random() - 0.5) * 40,
      vx: (Math.random() - 0.5) * 5.2,
      vy: -2.5 - Math.random() * 3.5,
      s: 4 + Math.random() * 5,
      c: ["#C9354B", "#E48D9A", "#F4A62A", "#C29B48", "#FFF8EC"][Math.floor(Math.random() * 5)],
      a: 1,
      rot: Math.random() * Math.PI
    }));
    const tick = () => {
      cCtx.clearRect(0, 0, w, h);
      let alive = false;
      bits.forEach((b) => {
        b.vy += 0.14;
        b.x += b.vx;
        b.y += b.vy;
        b.rot += 0.12;
        b.a -= 0.015;
        if (b.a > 0) {
          alive = true;
          cCtx.save();
          cCtx.globalAlpha = b.a;
          cCtx.translate(b.x, b.y);
          cCtx.rotate(b.rot);
          cCtx.fillStyle = b.c;
          cCtx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2);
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

    // Unblur countdown smoothly once the date is revealed
    const cdGrid = $("countdownGrid");
    const cdNote = $("countdownLockNote");
    if (cdGrid) cdGrid.classList.remove("is-locked");
    if (cdNote) cdNote.classList.add("hidden");

    burstConfetti();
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

/* ==================== 9. COUNTDOWN ==================== */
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

/* ==================== 10. GENERAL SCROLL REVEAL ==================== */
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

/* ==================== 11. GOOGLE SHEETS DATABASE (RSVP + LIVE PUBLIC WISHES) ==================== */
const FALLBACK_KEY = "lakshmi_abhinav_wishes_v4";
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

  // Show Jayesh's seed instantly while fetching live Google Sheet rows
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
      // text/plain avoids CORS preflight OPTIONS failure on Google Apps Script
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