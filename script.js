const canvas = document.getElementById("snow-canvas");
const ctx = canvas.getContext("2d");
const snowToggle = document.getElementById("snowToggle");
const greetingsContainer = document.getElementById("greetingsRain");

let width = 0;
let height = 0;
let dpr = 1;
let snowEnabled = true;
let snowflakes = [];
let stars = [];
let windTime = 0;

const isMobile = () => window.innerWidth <= 640;

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;

  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  initStars();
  initSnow();
}

function initStars() {
  const maxStars = isMobile() ? 55 : 110;
  const count = Math.min(maxStars, Math.floor((width * height) / 12000));
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * (height * 0.72),
    r: Math.random() * 1.1 + 0.25,
    alpha: Math.random() * Math.PI * 2,
    speed: Math.random() * 0.012 + 0.004
  }));
}

function createFlake(randomY = true) {
  const depth = Math.random();
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -10,
    r: 0.5 + depth * 1.55,
    vy: 0.35 + depth * 1.15,
    driftAmp: 0.15 + depth * 0.45,
    driftFreq: 0.006 + Math.random() * 0.014,
    phase: Math.random() * Math.PI * 2,
    opacity: 0.2 + depth * 0.65,
    depth
  };
}

function initSnow() {
  const maxFlakes = isMobile() ? 110 : 260;
  const divisor = isMobile() ? 4200 : 4800;
  const count = Math.min(maxFlakes, Math.floor((width * height) / divisor));
  snowflakes = Array.from({ length: count }, () => createFlake(true));
}

function animate() {
  ctx.clearRect(0, 0, width, height);
  windTime += 0.004;

  const globalWind = Math.sin(windTime) * 0.35 + Math.cos(windTime * 0.45) * 0.15;

  for (const s of stars) {
    s.alpha += s.speed;
    const glow = 0.2 + Math.abs(Math.sin(s.alpha)) * 0.65;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(230, 240, 255, ${glow})`;
    ctx.fill();
  }

  if (snowEnabled) {
    for (let i = 0; i < snowflakes.length; i++) {
      const f = snowflakes[i];
      f.phase += f.driftFreq;
      f.y += f.vy;
      f.x += Math.sin(f.phase) * f.driftAmp + globalWind * (0.35 + f.depth * 0.9);

      if (f.y > height + 8) {
        snowflakes[i] = createFlake(false);
        continue;
      }
      if (f.x > width + 8) f.x = -8;
      if (f.x < -8) f.x = width + 8;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(240, 248, 255, ${f.opacity})`;
      ctx.fill();
    }
  }

  requestAnimationFrame(animate);
}

if (snowToggle) {
  snowToggle.addEventListener("click", () => {
    snowEnabled = !snowEnabled;
    const label = snowToggle.querySelector(".btn-label");
    if (label) {
      label.textContent = snowEnabled ? "❄️ Снег: вкл" : "❄️ Снег: выкл";
    }
    if (greetingsContainer) {
      greetingsContainer.style.opacity = snowEnabled ? "1" : "0";
    }
  });
}

const greetingsList = [
  "С Новым годом!", "З Новим роком!", "Happy New Year!", "Bonne année!",
  "Frohes Neues Jahr!", "¡Feliz Año Nuevo!", "Felice Anno Nuovo!",
  "明けましておめでとう！", "새해 복 많이 받으세요!", "新年快乐！",
  "Szczęśliwego Nowego Roku!", "Boldog új évet!", "Mutlu Yıllar!"
];

function spawnGreeting() {
  if (!greetingsContainer || !snowEnabled) return;

  const el = document.createElement("span");
  el.className = "greeting-drop";
  el.textContent = greetingsList[Math.floor(Math.random() * greetingsList.length)];

  const mobile = isMobile();
  const left = mobile ? Math.random() * 68 + 4 : Math.random() * 88 + 4;
  const duration = Math.random() * 8 + (mobile ? 9 : 10);
  const fontSize = mobile ? Math.random() * 7 + 12 : Math.random() * 11 + 13;
  const maxOpacity = (Math.random() * 0.22 + 0.14).toFixed(2);

  el.style.left = `${left}%`;
  el.style.fontSize = `${fontSize}px`;
  el.style.animationDuration = `${duration}s`;
  el.style.setProperty("--max-opacity", maxOpacity);

  greetingsContainer.appendChild(el);
  el.addEventListener("animationend", () => el.remove());
}

for (let i = 0; i < 10; i++) {
  setTimeout(spawnGreeting, i * 650);
}
setInterval(spawnGreeting, 1100);

const meetDate = new Date("2026-05-09T00:00:00");

function updateRecapStats() {
  const now = new Date();
  const diffMs = Math.max(0, now - meetDate);

  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const weeks = Math.floor(days / 7);

  const daysEl = document.getElementById("daysTogether");
  const hoursEl = document.getElementById("hoursTogether");
  const weeksEl = document.getElementById("weeksTogether");

  if (daysEl) daysEl.textContent = days.toLocaleString("ru-RU");
  if (hoursEl) hoursEl.textContent = hours.toLocaleString("ru-RU");
  if (weeksEl) weeksEl.textContent = weeks.toLocaleString("ru-RU");
}

updateRecapStats();
setInterval(updateRecapStats, 60000);

const storyCard = document.querySelector(".story-card");
const slides = document.querySelectorAll(".story-slide");
const segments = document.querySelectorAll(".progress-seg");
const prevSlideBtn = document.getElementById("prevSlideBtn");
const nextSlideBtn = document.getElementById("nextSlideBtn");

const finaleOverlay = document.getElementById("finaleOverlay");
const waterfallLayer = document.getElementById("waterfallLayer");
const finaleMessage = document.getElementById("finaleMessage");
const restartFromFinaleBtn = document.getElementById("restartFromFinaleBtn");

let currentSlide = 0;
let waterfallTimers = [];

function renderSlide(index) {
  currentSlide = Math.max(0, Math.min(index, slides.length - 1));

  slides.forEach((slide, i) => {
    slide.classList.toggle("active", i === currentSlide);
  });

  segments.forEach((seg, i) => {
    seg.classList.toggle("done", i < currentSlide);
    seg.classList.toggle("active", i === currentSlide);
  });

  if (prevSlideBtn) {
    prevSlideBtn.disabled = currentSlide === 0;
  }

  if (nextSlideBtn) {
    nextSlideBtn.textContent =
      currentSlide === slides.length - 1 ? "Финал ✨" : "Дальше →";
  }
}

function clearWaterfall() {
  waterfallTimers.forEach((id) => clearTimeout(id));
  waterfallTimers = [];
  if (waterfallLayer) waterfallLayer.innerHTML = "";
}

function startFinaleWaterfall() {
  if (!finaleOverlay || !waterfallLayer || !finaleMessage) return;

  clearWaterfall();
  if (storyCard) storyCard.classList.add("hide");

  finaleMessage.classList.remove("show");
  finaleOverlay.hidden = false;

  const mobile = isMobile();
  const stepMs = 320;
  const duration = mobile ? 2.8 : 3.2;

  greetingsList.forEach((phrase, index) => {
    const t = setTimeout(() => {
      const el = document.createElement("span");
      el.className = "waterfall-drop";
      el.textContent = phrase;

      el.style.fontSize = mobile ? "20px" : "28px";
      el.style.animationDuration = `${duration}s`;

      waterfallLayer.appendChild(el);
      el.addEventListener("animationend", () => el.remove());
    }, index * stepMs);

    waterfallTimers.push(t);
  });

  const totalTimeMs = greetingsList.length * stepMs + duration * 650;
  const showTimer = setTimeout(() => {
    finaleMessage.classList.add("show");
  }, totalTimeMs);
  waterfallTimers.push(showTimer);
}

function resetToStart() {
  clearWaterfall();
  if (finaleMessage) finaleMessage.classList.remove("show");
  if (finaleOverlay) finaleOverlay.hidden = true;
  if (storyCard) storyCard.classList.remove("hide");
  renderSlide(0);
}

if (prevSlideBtn) {
  prevSlideBtn.addEventListener("click", () => renderSlide(currentSlide - 1));
}

if (nextSlideBtn) {
  nextSlideBtn.addEventListener("click", () => {
    if (currentSlide === slides.length - 1) {
      startFinaleWaterfall();
    } else {
      renderSlide(currentSlide + 1);
    }
  });
}

if (restartFromFinaleBtn) {
  restartFromFinaleBtn.addEventListener("click", resetToStart);
}

renderSlide(0);

window.addEventListener("resize", resize);
resize();
animate();