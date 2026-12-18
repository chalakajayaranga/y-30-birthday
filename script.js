const cover = document.getElementById("cover");
const card = document.getElementById("card");
const again = document.getElementById("again");
const frameShift = document.getElementById("frameShift");
const canvas = document.getElementById("fx");
const ctx = canvas.getContext("2d");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const motes = [];
const bits = [];
let width = 0;
let height = 0;

function resize() {
  width = window.innerWidth;
  height = window.innerHeight;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  canvas.style.width = width + "px";
  canvas.style.height = height + "px";
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function seedMotes() {
  motes.length = 0;
  const count = Math.round((width * height) / 18000);
  for (let i = 0; i < count; i += 1) {
    motes.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.8 + 0.4,
      s: Math.random() * 0.35 + 0.08,
      drift: Math.random() * 0.4 - 0.2,
      a: Math.random() * 0.55 + 0.15,
      hue: Math.random() < 0.72 ? "232, 205, 140" : "186, 224, 200",
    });
  }
}

function burst(originX, originY) {
  const colors = ["#e8d5a3", "#f4efe4", "#d98aa0", "#8ecfb0", "#c45a66", "#f7f1e7"];
  const amount = reduceMotion ? 0 : 90;
  for (let i = 0; i < amount; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 7 + 2;
    bits.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2,
      w: Math.random() * 7 + 3,
      h: Math.random() * 4 + 2,
      color: colors[i % colors.length],
      life: 1,
      spin: Math.random() * 0.3 - 0.15,
      rot: Math.random() * Math.PI,
      round: Math.random() > 0.7,
    });
  }
}

function draw() {
  ctx.clearRect(0, 0, width, height);

  for (const mote of motes) {
    mote.y -= mote.s;
    mote.x += mote.drift;
    if (mote.y < -4) {
      mote.y = height + 4;
      mote.x = Math.random() * width;
    }
    if (mote.x < -4) mote.x = width + 4;
    if (mote.x > width + 4) mote.x = -4;
    ctx.beginPath();
    ctx.fillStyle = `rgba(${mote.hue}, ${mote.a})`;
    ctx.arc(mote.x, mote.y, mote.r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = bits.length - 1; i >= 0; i -= 1) {
    const bit = bits[i];
    bit.vy += 0.08;
    bit.x += bit.vx;
    bit.y += bit.vy;
    bit.rot += bit.spin;
    bit.life -= 0.008;
    if (bit.life <= 0) {
      bits.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.translate(bit.x, bit.y);
    ctx.rotate(bit.rot);
    ctx.globalAlpha = Math.max(bit.life, 0);
    ctx.fillStyle = bit.color;
    if (bit.round) {
      ctx.beginPath();
      ctx.arc(0, 0, bit.w / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(-bit.w / 2, -bit.h / 2, bit.w, bit.h);
    }
    ctx.restore();
  }

  requestAnimationFrame(draw);
}

function openCard() {
  if (card.classList.contains("is-open")) return;
  cover.classList.add("is-opening");
  cover.setAttribute("aria-hidden", "true");
  card.classList.add("is-open");
  card.setAttribute("aria-hidden", "false");
  const rect = cover.getBoundingClientRect();
  burst(rect.left + rect.width / 2, rect.top + rect.height * 0.55);
  window.setTimeout(() => {
    cover.style.display = "none";
  }, 800);
}

cover.addEventListener("click", openCard);

again.addEventListener("click", () => {
  const rect = again.getBoundingClientRect();
  burst(rect.left + rect.width / 2, rect.top);
});

if (!reduceMotion) {
  card.addEventListener("mousemove", (event) => {
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    frameShift.style.transform = `translate(${x * 10}px, ${y * 8}px)`;
  });

  card.addEventListener("mouseleave", () => {
    frameShift.style.transform = "translate(0, 0)";
  });
}

window.addEventListener("resize", () => {
  resize();
  if (!reduceMotion) seedMotes();
});

resize();
if (!reduceMotion) {
  seedMotes();
  draw();
}
