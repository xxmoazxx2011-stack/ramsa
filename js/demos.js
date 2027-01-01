// One small moving picture for each agent, showing the question it asks.
const C = { night: '#0a1f3f', weft: '#1b4377', madder: '#e0304c', saffron: '#ffb02e', bone: '#fff3dc', mint: '#2fd0c0' };
const ease = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k);
const bar = (g, x, h, H, w, c) => { g.fillStyle = c; g.fillRect(x, H / 2 - h / 2, w, h); };
const amp = i => .25 + .75 * Math.abs(Math.sin(i * .55) * Math.sin(i * .17 + 1));
const DRAW = {
  // The same word, "very", in four dialects.
  dialect(g, W, H, t) {
    const words = ['وايد', 'أوي', 'مرة', 'كتير'], k = t / 1300, now = Math.floor(k) % 4, f = k % 1; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
    words.forEach((w, i) => { const on = i === now, s = on ? 1 + .35 * Math.sin(Math.min(1, f * 1.6) * Math.PI / 2) : 1; g.font = `600 ${H * .2 * s}px Readex`; g.fillStyle = on ? C.saffron : '#7f97b8'; g.fillText(w, W * (1 - (i + .5) / 4), H / 2 + Math.sin(t / 500 + i) * 4); });
  },
  // Speech, a pause, a breath.
  breath(g, W, H, t) {
    const n = 46, w = W / n, sh = t / 70; for (let i = 0; i < n; i++) { const p = (i + sh) % 30, quiet = p > 20; bar(g, i * w, quiet ? 3 : H * .62 * amp(Math.floor(i + sh)), H, w * .6, C.bone); }
    for (let j = 0; j < 3; j++) { const x = (25 - sh % 30 + j * 30) * w, r = 8 + 6 * Math.sin(t / 260); g.strokeStyle = C.mint; g.lineWidth = 3; for (const q of [r, r + 9]) { g.beginPath(); g.arc(x, H / 2, q, 0, 7); g.stroke(); } }
  },
  // A scanner finds a pattern that repeats too perfectly.
  machine(g, W, H, t) {
    const n = 22, w = W / n, x = (t / 2600 % 1.25) * W; for (let i = 0; i < n; i++) for (let r = 0; r < 7; r++) { const fake = i > 10, seen = i * w < x, v = fake ? (i + r) % 3 === 0 : Math.abs(Math.sin(i * 12.9 + r * 78.2) * 43758) % 1 > .62; g.fillStyle = v ? fake && seen ? C.madder : seen ? C.mint : '#50698c' : C.weft; g.fillRect(i * w + 1, H * .12 + r * H * .108, w - 2, H * .108 - 2); }
    g.fillStyle = C.saffron; g.fillRect(x, 0, 3, H);
  },
  // The sound of a room, then the room changes.
  place(g, W, H, t) {
    const k = t / 3600 % 1, big = k < .5, m = ease(Math.abs(k - .5) * 9), bw = W * (big ? .8 : .36), bh = H * (big ? .8 : .56); g.strokeStyle = big ? C.bone : C.madder; g.lineWidth = 3; g.globalAlpha = .35 + .65 * m; g.strokeRect((W - bw) / 2, (H - bh) / 2, bw, bh); g.globalAlpha = 1;
    g.save(); g.beginPath(); g.rect((W - bw) / 2, (H - bh) / 2, bw, bh); g.clip(); for (let i = 0; i < 4; i++) { const r = (t / 9 + i * W * .13) % (W * .5); g.globalAlpha = 1 - r / (W * .5); g.strokeStyle = C.mint; g.beginPath(); g.arc(W / 2, H / 2, r, 0, 7); g.stroke(); } g.restore(); g.globalAlpha = 1; g.fillStyle = C.saffron; g.beginPath(); g.arc(W / 2, H / 2, 6, 0, 7); g.fill();
  },
  // The words that matter light up.
  words(g, W, H, t) {
    const rows = [[['السلام', 0], ['عليكم', 0], ['حوّل', 1]], [['المبلغ', 2], ['الحين', 3]], [['ولا تقول', 4], ['لأحد', 4]]], k = Math.floor(t / 600) % 8; g.textBaseline = 'middle'; g.textAlign = 'right'; g.direction = 'rtl'; const fs = H * .15; g.font = `600 ${fs}px Readex`;
    rows.forEach((row, j) => { let x = W - 22; const y = H * (.24 + j * .27); for (const [w, n] of row) { const s = g.measureText(w).width, on = n && k >= n; if (on) { g.fillStyle = C.madder; g.fillRect(x - s - 7, y - fs * .85, s + 14, fs * 1.7); } g.fillStyle = on ? '#fff' : '#9db2cf'; g.fillText(w, x, y); x -= s + 24; } });
  },
  // The voice and its copy slide together, and the gap between them is measured.
  twin(g, W, H, t) {
    const k = ease(Math.sin(t / 900) * .5 + .5), n = 30, w = W / n, gap = H * .2 * (1 - k); for (let i = 0; i < n; i++) { const a = H * .36 * amp(i), b = H * .36 * (amp(i) * .8 + .1); g.fillStyle = C.saffron; g.fillRect(i * w, H / 2 - gap - a, w * .6, a); g.fillStyle = C.mint; g.fillRect(i * w, H / 2 + gap, w * .6, b); }
    g.fillStyle = C.bone; g.fillRect(0, H / 2 - 1, W, 2);
  }
};
export function demo(id, cv, t) {
  const d = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== Math.round(W * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
  const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = C.night; g.fillRect(0, 0, W, H); DRAW[id](g, W, H, t);
}
