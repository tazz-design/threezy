/* ═══════════════════════════════════════════════
   THREEZY — site config (edit these)
   ═══════════════════════════════════════════════ */

// Booking inbox (shown as the Email link).
const BOOKING_EMAIL = "ethanrwoody@gmail.com";

// Web3Forms delivers booking-form submissions to the inbox tied to this key.
// Get one free at https://web3forms.com using ethanrwoody@gmail.com, then paste it here.
// Until it's set, the form falls back to opening the visitor's email app.
const WEB3FORMS_KEY = ""; // TODO: paste access key
const HCAPTCHA_SITEKEY = "50b2fe65-b00b-4b9e-ad62-3ba471098be2"; // Web3Forms' shared free sitekey

// Upcoming shows. Leave empty to show the "no dates yet" panel.
// Example: { date: "2027-01-17", city: "Austin, TX", venue: "Venue Name", tickets: "https://..." }
const SHOWS = [];

/* ═══════════════════════════════════════════════ */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ─── Mobile nav ─── */
const menuBtn = document.querySelector(".menu-btn");
const nav = document.getElementById("nav");
menuBtn.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
});
nav.addEventListener("click", (e) => {
  if (e.target.closest("a")) { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", false); }
});

document.getElementById("year").textContent = new Date().getFullYear();

/* ─── Terminal boot text ─── */
const termLines = [
  ['<span class="p">$</span> ./threezy --init', 0],
  ['loading low_freq.bass ........ <span class="ok">[OK]</span>', 0],
  ['routing signal → AUSTIN_TX . <span class="ok">[OK]</span>', 0],
  ['crowd.sync() ............... <span class="ok">[LOCKED-IN]</span>', 0],
  ['<span class="p">&gt;</span> status: READY TO PLAY', 0],
];
const term = document.getElementById("term");
function typeTerminal() {
  if (reduceMotion) { term.innerHTML = termLines.map((l) => l[0]).join("\n") + ' <span class="caret"></span>'; return; }
  let line = 0, char = 0, out = "";
  const step = () => {
    if (line >= termLines.length) { term.innerHTML = out + '<span class="caret"></span>'; return; }
    const src = termLines[line][0];
    // skip over tags in one go
    if (src[char] === "<") char = src.indexOf(">", char) + 1;
    else if (src[char] === "&") char = src.indexOf(";", char) + 1;
    else char++;
    term.innerHTML = out + src.slice(0, char) + '<span class="caret"></span>';
    if (char >= src.length) { out += src + "\n"; line++; char = 0; setTimeout(step, 260); }
    else setTimeout(step, 18 + Math.random() * 28);
  };
  setTimeout(step, 500);
}
typeTerminal();

/* ─── Circuit board canvas (hero + header) ─── */
function circuit(cvs, { grid = 28, density = 38, maxPulses = 26, spawn = 0.18, tail = 36 } = {}) {
  const ctx = cvs.getContext("2d");
  const GRID = grid;
  let W, H, traces = [], pulses = [], dpr;

  const COLORS = { line: "rgba(183,123,255,0.16)", node: "rgba(183,123,255,0.45)", gold: "#e3b74c", purple: "#b77bff" };

  function build() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cvs.clientWidth; H = cvs.clientHeight;
    cvs.width = W * dpr; cvs.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    traces = [];
    const cols = Math.ceil(W / GRID), rows = Math.ceil(H / GRID);
    const count = Math.round((cols * rows) / density);
    const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    for (let i = 0; i < count; i++) {
      let x = Math.floor(Math.random() * cols), y = Math.floor(Math.random() * rows);
      let d = dirs[Math.floor(Math.random() * 4)];
      const pts = [[x * GRID, y * GRID]];
      const segs = 2 + Math.floor(Math.random() * 4);
      for (let s = 0; s < segs; s++) {
        const len = 2 + Math.floor(Math.random() * 7);
        x += d[0] * len; y += d[1] * len;
        pts.push([x * GRID, y * GRID]);
        // turn 90° or go 45° (PCB style)
        if (Math.random() < 0.35) {
          const diag = 1 + Math.floor(Math.random() * 3);
          const side = Math.random() < 0.5 ? 1 : -1;
          x += (d[0] || side) * diag; y += (d[1] || side) * diag;
          pts.push([x * GRID, y * GRID]);
        } else {
          d = Math.random() < 0.5 ? [d[1], d[0]] : [-d[1], -d[0]];
        }
      }
      // precompute length
      let total = 0; const lens = [];
      for (let k = 1; k < pts.length; k++) { const l = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); lens.push(l); total += l; }
      traces.push({ pts, lens, total });
    }
    pulses = [];
  }

  function pointAt(t, dist) {
    for (let k = 0; k < t.lens.length; k++) {
      if (dist <= t.lens[k]) {
        const r = dist / t.lens[k], a = t.pts[k], b = t.pts[k + 1];
        return [a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r];
      }
      dist -= t.lens[k];
    }
    return t.pts[t.pts.length - 1];
  }

  function drawStatic() {
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1;
    ctx.strokeStyle = COLORS.line;
    for (const t of traces) {
      ctx.beginPath();
      ctx.moveTo(t.pts[0][0], t.pts[0][1]);
      for (const p of t.pts.slice(1)) ctx.lineTo(p[0], p[1]);
      ctx.stroke();
    }
    for (const t of traces) {
      const s = t.pts[0], e = t.pts[t.pts.length - 1];
      ctx.fillStyle = COLORS.node;
      ctx.fillRect(s[0] - 2, s[1] - 2, 4, 4);
      ctx.beginPath(); ctx.arc(e[0], e[1], 3, 0, Math.PI * 2);
      ctx.strokeStyle = COLORS.node; ctx.stroke();
      ctx.strokeStyle = COLORS.line;
    }
  }

  // render static layer once to an offscreen canvas for perf
  let layer;
  function bake() {
    build(); drawStatic();
    layer = document.createElement("canvas");
    layer.width = cvs.width; layer.height = cvs.height;
    layer.getContext("2d").drawImage(cvs, 0, 0);
  }

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(cvs);

  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cvs.width, cvs.height);
    ctx.drawImage(layer, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (pulses.length < Math.min(maxPulses, traces.length / 3) && Math.random() < spawn) {
      const t = traces[Math.floor(Math.random() * traces.length)];
      pulses.push({ t, d: 0, v: 1.2 + Math.random() * 2.2, c: Math.random() < 0.4 ? COLORS.gold : COLORS.purple });
    }
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i];
      p.d += p.v;
      if (p.d > p.t.total) { pulses.splice(i, 1); continue; }
      ctx.strokeStyle = p.c; ctx.lineWidth = 1.6;
      ctx.shadowColor = p.c; ctx.shadowBlur = 10;
      ctx.beginPath();
      for (let s = 0; s <= tail; s += 4) {
        const pt = pointAt(p.t, Math.max(0, p.d - s));
        s === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1]);
      }
      ctx.stroke();
      const head = pointAt(p.t, p.d);
      ctx.fillStyle = "#fff"; ctx.fillRect(head[0] - 1.5, head[1] - 1.5, 3, 3);
      ctx.shadowBlur = 0;
    }
  }

  bake();
  if (!reduceMotion) requestAnimationFrame(frame);
  let rt;
  window.addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => { bake(); if (reduceMotion) drawStatic(); }, 200);
  });
}
circuit(document.querySelector(".circuit--hero"));
circuit(document.querySelector(".circuit--bar"), { grid: 12, density: 9, maxPulses: 14, spawn: 0.12, tail: 24 });

/* ─── Scramble/decode headings + reveal on scroll ─── */
const GLYPHS = "01<>/\\[]{}#$%&*+=?_ABCDEFXYZ";
function scramble(el) {
  const final = el.dataset.final || el.textContent;
  el.dataset.final = final;
  if (reduceMotion) return;
  let frame = 0;
  const total = 22;
  const run = () => {
    el.textContent = final.split("").map((ch, i) => {
      if (ch === " ") return " ";
      return frame / total > i / final.length ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    }).join("");
    if (++frame <= total) requestAnimationFrame(() => setTimeout(run, 28));
    else el.textContent = final;
  };
  run();
}

const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    if (e.target.matches("[data-scramble]")) scramble(e.target);
    else e.target.classList.add("in");
    io.unobserve(e.target);
  }
}, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
document.querySelectorAll(".reveal, [data-scramble]").forEach((el) => io.observe(el));

/* ─── Waveforms ─── */
function seeded(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }
function drawWaves() {
  document.querySelectorAll(".wave").forEach((cvs) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = cvs.clientWidth, h = cvs.clientHeight;
    cvs.width = w * dpr; cvs.height = h * dpr;
    const ctx = cvs.getContext("2d");
    ctx.scale(dpr, dpr);
    const rnd = seeded(Number(cvs.dataset.seed) || 7);
    const bars = Math.floor(w / 4);
    for (let i = 0; i < bars; i++) {
      const env = Math.sin((i / bars) * Math.PI) * 0.6 + 0.4;
      const v = (0.15 + rnd() * 0.85) * env;
      const bh = Math.max(2, v * h);
      ctx.fillStyle = i < bars * 0.32 ? "#e3b74c" : "rgba(183,123,255,0.7)";
      ctx.fillRect(i * 4, (h - bh) / 2, 2, bh);
    }
  });
}
drawWaves();
window.addEventListener("resize", drawWaves);

/* ─── Dot-matrix display (cycles 3ZY / ATX / 512) ─── */
(function dots() {
  const cvs = document.getElementById("dots");
  if (!cvs) return;
  const FONT = {
    "3": ["11110", "00001", "00110", "00001", "00001", "11110", "00000"],
    "Z": ["11111", "00010", "00100", "01000", "10000", "11111", "00000"],
    "Y": ["10001", "10001", "01010", "00100", "00100", "00100", "00000"],
    "A": ["01110", "10001", "10001", "11111", "10001", "10001", "00000"],
    "T": ["11111", "00100", "00100", "00100", "00100", "00100", "00000"],
    "X": ["10001", "01010", "00100", "00100", "01010", "10001", "00000"],
    "5": ["11111", "10000", "11110", "00001", "00001", "11110", "00000"],
    "1": ["00100", "01100", "00100", "00100", "00100", "01110", "00000"],
    "2": ["01110", "10001", "00010", "00100", "01000", "11111", "00000"],
  };
  const words = ["3ZY", "ATX", "512"];
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = 260, H = 74;
  cvs.width = W * dpr; cvs.height = H * dpr;
  const ctx = cvs.getContext("2d"); ctx.scale(dpr, dpr);
  const cols = 3 * 6 - 1, rows = 7, cell = Math.min(W / cols, H / rows);
  let w = 0;
  function render(word) {
    ctx.clearRect(0, 0, W, H);
    for (let c = 0; c < 3; c++) {
      const g = FONT[word[c]];
      for (let r = 0; r < rows; r++) for (let k = 0; k < 5; k++) {
        const on = g[r][k] === "1";
        ctx.beginPath();
        ctx.arc((c * 6 + k) * cell + cell / 2, r * cell + cell / 2, cell * (on ? 0.36 : 0.12), 0, Math.PI * 2);
        ctx.fillStyle = on ? "#f3f0fa" : "rgba(183,123,255,0.25)";
        ctx.fill();
      }
    }
  }
  render(words[0]);
  if (!reduceMotion) setInterval(() => render(words[++w % words.length]), 2200);
})();

/* ─── Shows ─── */
(function shows() {
  const list = document.getElementById("shows-list");
  const upcoming = SHOWS
    .filter((s) => new Date(s.date + "T23:59:59") >= new Date())
    .sort((a, b) => a.date.localeCompare(b.date));
  if (!upcoming.length) {
    list.innerHTML = `
      <li class="shows-empty">
        <span class="shows-empty__sig" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        <p>New dates are being routed. Follow along or book a date of your own.</p>
        <a href="#booking" class="btn btn--ghost"><span>Book a date</span><i aria-hidden="true">→</i></a>
      </li>`;
    return;
  }
  const fmt = (d) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "2-digit" }).toUpperCase().replace(" ", ".");
  list.innerHTML = upcoming.map((s) => `
    <li class="show">
      <span class="show__date">${fmt(s.date)}</span>
      <span class="show__venue">${s.venue}</span>
      <span class="dim">${s.city}</span>
      ${s.tickets ? `<a class="btn btn--ghost" href="${s.tickets}" target="_blank" rel="noopener"><span>Tickets</span><i aria-hidden="true">↗</i></a>` : `<span class="gold">TBA</span>`}
    </li>`).join("");
})();

/* ─── Booking form → mailto ─── */
document.getElementById("email-link").href = `mailto:${BOOKING_EMAIL}`;
const form = document.getElementById("booking-form");
const status = document.getElementById("form-status");
const submitBtn = form.querySelector('button[type="submit"]');
const captchaEl = document.getElementById("booking-captcha");
let captchaToken = "";
let captchaId = null;

if (WEB3FORMS_KEY) {
  window.onBookingCaptcha = () => {
    captchaId = window.hcaptcha.render(captchaEl, {
      sitekey: HCAPTCHA_SITEKEY,
      theme: "dark",
      size: window.innerWidth < 380 ? "compact" : "normal",
      callback: (t) => { captchaToken = t; },
      "expired-callback": () => { captchaToken = ""; },
      "error-callback": () => { captchaToken = ""; },
    });
  };
  const sc = document.createElement("script");
  sc.src = "https://js.hcaptcha.com/1/api.js?render=explicit&recaptchacompat=off&onload=onBookingCaptcha";
  sc.async = true;
  document.head.appendChild(sc);
} else {
  captchaEl.hidden = true;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  let ok = true;
  form.querySelectorAll("[required]").forEach((f) => {
    const bad = !f.value.trim() || (f.type === "email" && !f.checkValidity());
    f.closest(".field").classList.toggle("invalid", bad);
    if (bad) ok = false;
  });
  if (!ok) { status.textContent = "> Please add your name, a valid email and some event details."; return; }
  const d = Object.fromEntries(new FormData(form));

  if (!WEB3FORMS_KEY) {
    const body = `Name: ${d.name}\nEmail: ${d.email}\nEvent date: ${d.date || "-"}\nCity / venue: ${d.venue || "-"}\n\n${d.message}`;
    window.location.href = `mailto:${BOOKING_EMAIL}?subject=${encodeURIComponent("Booking request — " + d.name)}&body=${encodeURIComponent(body)}`;
    status.textContent = "> Opening your email app with your request filled in. Just hit send.";
    return;
  }
  if (!captchaToken) { status.textContent = "> Please complete the captcha first."; return; }

  submitBtn.disabled = true;
  status.textContent = "> Sending…";
  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: WEB3FORMS_KEY,
        subject: `Booking request — ${d.name}`,
        from_name: "Threezy website",
        replyto: d.email,
        name: d.name,
        email: d.email,
        "event date": d.date || "-",
        "city / venue": d.venue || "-",
        message: d.message,
        botcheck: d.botcheck || "",
        "h-captcha-response": captchaToken,
      }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.success) throw new Error(json.message || "failed");
    form.reset();
    status.textContent = "> Request sent. Threezy will get back to you soon.";
  } catch {
    status.textContent = `> Something went wrong. Please email ${BOOKING_EMAIL} directly.`;
  } finally {
    submitBtn.disabled = false;
    captchaToken = "";
    if (captchaId !== null) window.hcaptcha.reset(captchaId);
  }
});
