// ---------- Settings ----------
const BIRTHDAY_MONTH = 11; // JS months are 0-based: 11 = December
const BIRTHDAY_DAY = 21;
const BIRTHDAY_NAME = "ari";
const FORMAL_NAME = "arpita";

const FORMAL_MESSAGES = [
  "Arpita? That's way too formal 😌 Enter the name I call you with love 💖",
  "Hmm, still too formal! You know the name I use… 🥰",
  "Hint: it's short, sweet, and only for you 💕",
];

const WISH_TEXT =
  "Wishing you a year full of laughter, love and little adventures. You make every day brighter 💖";

// For testing on other days, open the page as: index.html?test=1  (or add #test to the URL)
const TEST_MODE =
  new URLSearchParams(window.location.search).has("test") || window.location.hash === "#test";

// ---------- Helpers ----------
const $ = (id) => document.getElementById(id);
const rand = (a, b) => Math.random() * (b - a) + a;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const COLORS = ["#ff6ec4", "#7873f5", "#4ade80", "#ffd36e", "#38bdf8", "#f97316", "#ffffff"];

const sections = {
  notToday: $("not-today"),
  askName: $("ask-name"),
  notAri: $("not-ari"),
  gift: $("gift"),
  birthday: $("birthday"),
};

function show(name) {
  Object.values(sections).forEach((s) => s.classList.add("hidden"));
  sections[name].classList.remove("hidden");
}

// ---------- Date check ----------
function isBirthday(date = new Date()) {
  return date.getMonth() === BIRTHDAY_MONTH && date.getDate() === BIRTHDAY_DAY;
}

function startCountdown() {
  function tick() {
    const now = new Date();
    let target = new Date(now.getFullYear(), BIRTHDAY_MONTH, BIRTHDAY_DAY);
    if (now > target) target = new Date(now.getFullYear() + 1, BIRTHDAY_MONTH, BIRTHDAY_DAY);
    const diff = target - now;
    $("cd-d").textContent = Math.floor(diff / 86400000);
    $("cd-h").textContent = String(Math.floor((diff / 3600000) % 24)).padStart(2, "0");
    $("cd-m").textContent = String(Math.floor((diff / 60000) % 60)).padStart(2, "0");
    $("cd-s").textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, "0");
    if (isBirthday()) location.reload(); // flip over at midnight
  }
  tick();
  setInterval(tick, 1000);
}

// ---------- Name handling ----------
let formalTries = 0;

$("name-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $("name-input");
  const name = input.value.trim();
  const lower = name.toLowerCase();
  const hint = $("name-hint");

  if (lower === BIRTHDAY_NAME) {
    hint.classList.add("hidden");
    show("gift");
    heartBurst(30);
  } else if (lower === FORMAL_NAME) {
    hint.textContent = FORMAL_MESSAGES[Math.min(formalTries, FORMAL_MESSAGES.length - 1)];
    formalTries++;
    // re-trigger the pop animation
    hint.classList.add("hidden");
    void hint.offsetWidth;
    hint.classList.remove("hidden");
    shakeCard();
    heartBurst(14);
    input.value = "";
    input.focus();
  } else {
    hint.classList.add("hidden");
    $("hello-text").textContent = `Hi, ${name}! 👋`;
    show("notAri");
  }
});

$("try-again").addEventListener("click", () => {
  $("name-input").value = "";
  show("askName");
  $("name-input").focus();
});

function shakeCard() {
  const card = $("card");
  card.classList.remove("shake");
  void card.offsetWidth;
  card.classList.add("shake");
}

// ---------- Gift ----------
$("gift-box").addEventListener("click", () => {
  const box = $("gift-box");
  if (box.classList.contains("open")) return;
  box.classList.add("open");
  burstConfetti(120, canvas.width / 2, canvas.height / 2);
  setTimeout(celebrate, 900);
});

// ---------- Celebration ----------
function celebrate() {
  show("birthday");
  document.body.classList.add("party");
  buildTitle("Happy Birthday");
  burstConfetti(320);
  launchBalloons();
  startFireworks();
  typeWish(WISH_TEXT);
}

function buildTitle(text) {
  const el = $("bday-title");
  el.innerHTML = "";
  [...text].forEach((ch, i) => {
    const span = document.createElement("span");
    if (ch === " ") span.className = "gap";
    else span.textContent = ch;
    span.style.animationDelay = `${i * 0.08}s`;
    el.appendChild(span);
  });
}

function typeWish(text) {
  const el = $("wish");
  el.textContent = "";
  el.classList.remove("done");
  const chars = [...text]; // keeps emoji intact
  let i = 0;
  const timer = setInterval(() => {
    el.textContent += chars[i++];
    if (i >= chars.length) {
      clearInterval(timer);
      el.classList.add("done");
    }
  }, 45);
}

$("cake").addEventListener("click", () => {
  const cake = $("cake");
  if (cake.classList.contains("blown")) return;
  cake.classList.add("blown");
  $("cake-tip").textContent = "Your wish is on its way ✨";
  burstConfetti(200, canvas.width / 2, canvas.height * 0.55);
  heartBurst(25);
  for (let i = 0; i < 4; i++) setTimeout(firework, i * 250);
});

$("more-confetti").addEventListener("click", () => burstConfetti(250));

// ---------- Starfield background ----------
const starCanvas = $("stars");
const sctx = starCanvas.getContext("2d");
let stars = [];

function makeStars() {
  starCanvas.width = window.innerWidth;
  starCanvas.height = window.innerHeight;
  const count = Math.floor((starCanvas.width * starCanvas.height) / 6000);
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * starCanvas.width,
    y: Math.random() * starCanvas.height,
    r: rand(0.3, 1.6),
    phase: rand(0, Math.PI * 2),
    speed: rand(0.01, 0.04),
  }));
}

let shootingStar = null;
function drawStars() {
  sctx.clearRect(0, 0, starCanvas.width, starCanvas.height);
  for (const s of stars) {
    s.phase += s.speed;
    sctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(s.phase));
    sctx.beginPath();
    sctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    sctx.fillStyle = "#fff";
    sctx.fill();
  }
  // occasional shooting star
  if (!shootingStar && Math.random() < 0.004) {
    shootingStar = { x: rand(0, starCanvas.width * 0.6), y: rand(0, starCanvas.height * 0.3), len: rand(80, 160), life: 1 };
  }
  if (shootingStar) {
    const s = shootingStar;
    sctx.globalAlpha = s.life;
    const grad = sctx.createLinearGradient(s.x, s.y, s.x - s.len, s.y - s.len * 0.4);
    grad.addColorStop(0, "#fff");
    grad.addColorStop(1, "transparent");
    sctx.strokeStyle = grad;
    sctx.lineWidth = 2;
    sctx.beginPath();
    sctx.moveTo(s.x, s.y);
    sctx.lineTo(s.x - s.len, s.y - s.len * 0.4);
    sctx.stroke();
    s.x += 12; s.y += 4.8; s.life -= 0.02;
    if (s.life <= 0) shootingStar = null;
  }
  sctx.globalAlpha = 1;
  requestAnimationFrame(drawStars);
}

// ---------- Floating hearts & sparkles ----------
const FLOATERS = ["💖", "✨", "💕", "⭐", "💗"];
function spawnFloater(char = pick(FLOATERS)) {
  const el = document.createElement("div");
  el.className = "floater";
  el.textContent = char;
  el.style.left = rand(0, 100) + "vw";
  el.style.fontSize = rand(14, 30) + "px";
  const duration = rand(8, 14);
  el.style.animationDuration = duration + "s";
  $("floaters").appendChild(el);
  setTimeout(() => el.remove(), duration * 1000);
}
setInterval(spawnFloater, 1200);

// ---------- Canvas effects (confetti, hearts, fireworks, cursor sparkles) ----------
const canvas = $("fx");
const ctx = canvas.getContext("2d");
let particles = [];

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  makeStars();
}
window.addEventListener("resize", resize);
resize();

function burstConfetti(count, x = canvas.width / 2, y = canvas.height / 2) {
  for (let i = 0; i < count; i++) {
    particles.push({
      type: "confetti",
      x: x + rand(-80, 80), y,
      vx: rand(-13, 13), vy: rand(-19, -6),
      size: rand(6, 12), color: pick(COLORS),
      rot: rand(0, Math.PI * 2), vrot: rand(-0.3, 0.3),
      life: 1, decay: rand(0.003, 0.007),
    });
  }
}

function heartBurst(count) {
  const cx = canvas.width / 2, cy = canvas.height / 2;
  for (let i = 0; i < count; i++) {
    const angle = rand(0, Math.PI * 2);
    const speed = rand(2, 7);
    particles.push({
      type: "heart",
      x: cx, y: cy,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 2,
      size: rand(10, 20), color: pick(["#ff6ec4", "#ff4d8d", "#ffb3de"]),
      life: 1, decay: rand(0.01, 0.018),
    });
  }
}

function firework() {
  const x = rand(canvas.width * 0.1, canvas.width * 0.9);
  const y = rand(canvas.height * 0.08, canvas.height * 0.45);
  const color = pick(COLORS);
  const n = 80;
  for (let i = 0; i < n; i++) {
    const angle = (Math.PI * 2 * i) / n;
    const speed = rand(2, 6.5);
    particles.push({
      type: "spark", x, y,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      size: rand(1.5, 3), color,
      life: 1, decay: rand(0.012, 0.02),
    });
  }
}

let fireworksTimer = null;
function startFireworks() {
  if (fireworksTimer) return;
  firework();
  fireworksTimer = setInterval(firework, 1000);
}

// sparkle trail under the mouse / finger
function sparkleAt(x, y) {
  for (let i = 0; i < 2; i++) {
    particles.push({
      type: "spark", x, y,
      vx: rand(-1, 1), vy: rand(-1, 1),
      size: rand(1, 2.5), color: pick(["#fff", "#ffd36e", "#ff6ec4"]),
      life: 1, decay: 0.03,
    });
  }
}
window.addEventListener("mousemove", (e) => sparkleAt(e.clientX, e.clientY));
window.addEventListener("touchmove", (e) => {
  const t = e.touches[0];
  if (t) sparkleAt(t.clientX, t.clientY);
}, { passive: true });

function drawHeart(x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 20, size / 20);
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-10, -4, -10, -14, 0, -8);
  ctx.bezierCurveTo(10, -14, 10, -4, 0, 6);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles = particles.filter((p) => p.life > 0 && p.y < canvas.height + 50);

  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.life -= p.decay;
    ctx.globalAlpha = Math.max(p.life, 0);

    if (p.type === "confetti") {
      p.vy += 0.35;
      p.vx *= 0.99;
      p.rot += p.vrot;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.restore();
    } else if (p.type === "heart") {
      p.vy += 0.08;
      p.vx *= 0.98;
      drawHeart(p.x, p.y, p.size, p.color);
    } else {
      p.vy += 0.05;
      p.vx *= 0.98;
      p.vy *= 0.98;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = p.color;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(animate);
}

// ---------- Balloons ----------
let balloonTimer = null;
function launchBalloons() {
  if (balloonTimer) return;
  const container = $("balloons");
  function spawn() {
    const b = document.createElement("div");
    b.className = "balloon";
    const color = pick(COLORS);
    b.style.background = `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.65), ${color} 40%)`;
    b.style.left = rand(0, 95) + "vw";
    const duration = rand(7, 12);
    b.style.animationDuration = duration + "s";
    const scale = rand(0.7, 1.2);
    b.style.width = 60 * scale + "px";
    b.style.height = 75 * scale + "px";
    container.appendChild(b);
    setTimeout(() => b.remove(), duration * 1000);
  }
  for (let i = 0; i < 10; i++) setTimeout(spawn, i * 250);
  balloonTimer = setInterval(spawn, 700);
}

// ---------- Start ----------
drawStars();
animate();

if (isBirthday() || TEST_MODE) {
  show("askName");
  $("name-input").focus();
} else {
  show("notToday");
  startCountdown();
}
