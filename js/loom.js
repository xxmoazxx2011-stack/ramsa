// The loom: turns a voice into a woven band inspired by Al Sadu. Every column is a moment of sound.
// a = loudness 0..1, n = how breathy or hissing the sound is 0..1, cut = a moment the council marked.
const C = { night: '#02183c', weft: '#12305a', madder: '#d2213c', wine: '#8f1230', saffron: '#ffb02e', bone: '#fff3dc', mint: '#2fd0c0', teal: '#0f8f8a' };
const ROWS = 45, MID = 22, EDGE = 6, HALF = MID - EDGE;

function edge(i, r) {
  const e = r < EDGE ? r : ROWS - 1 - r;
  if (e === 0) return C.madder;
  if (e === 1) return C.bone;
  if (e === EDGE - 1) return C.madder;
  const p = Math.abs((i % 10) - 5);
  return p <= e - 1 ? C.saffron : C.night;
}
export function stitch(i, r, c) {
  if (r < EDGE || r >= ROWS - EDGE) return edge(i, r);
  const d = Math.abs(r - MID), h = c.a * HALF;
  if (d > h) return (i * 3 + r * 5) % 13 === 0 ? C.teal : (i + r) % 2 ? C.night : C.weft;
  const tri = Math.abs((i % 18) - 9), v = (d + tri) % 9;
  if (d >= h - 1) return C.bone;
  if (c.n > .5) return v < 2 ? C.bone : v < 5 ? C.mint : C.teal;
  return v < 2 ? C.bone : v < 5 ? C.madder : v < 7 ? C.saffron : C.wine;
}
const hash = (i, r) => { const s = Math.sin(i * 127.1 + r * 311.7) * 43758.5; return s - Math.floor(s); };

export class Loom {
  constructor(canvas, fixed) { this.cv = canvas; this.fixed = fixed; this.g = canvas.getContext('2d', { alpha: false }); this.cols = []; this.head = -1; this.from = 0; this.rip = 1; this.bare = false; this.size(); }
  size() {
    const b = this.fixed || this.cv.getBoundingClientRect(), d = this.fixed ? 1 : Math.min(2, devicePixelRatio || 1);
    this.h = Math.max(1, Math.round(b.height * d / ROWS)); this.w = Math.max(2, Math.round(this.h * 1.25));
    this.n = Math.ceil(b.width * d / this.w) || 1; this.cv.width = Math.max(1, b.width * d); this.cv.height = this.h * ROWS;
  }
  draw(swell) {
    const { g, w, h, n } = this, ease = swell ? 1 : 0;
    g.fillStyle = '#02122e'; g.fillRect(0, 0, this.cv.width, this.cv.height);
    for (let x = 0; x < n; x++) {
      const i = x + this.from, base = this.cols[x]; if (!base) continue;
      let c = base;
      if (ease) { const k = Math.exp(-((x - swell.x * n) ** 2) / 160) * swell.k; if (k > .02) c = { ...base, a: Math.min(1, base.a + k * .75) }; }
      const ahead = this.head >= 0 && x > this.head;
      // In the scene, cloth ahead of the shuttle is not woven yet: only the warp is there.
      if (ahead && this.bare) { g.globalAlpha = 1; g.fillStyle = C.weft; g.fillRect(x * w, 0, Math.max(1, w / 4), this.cv.height); continue; }
      const fresh = this.bare && this.head >= 0 ? Math.max(0, 1 - (this.head - x) / 9) : 0;
      for (let r = 0; r < ROWS; r++) {
        let y = r * h + (fresh ? (r - MID) * h * fresh * .5 : 0), col = stitch(i, r, c);
        if (base.cut && r >= EDGE && r < ROWS - EDGE) {
          const q = hash(x, r); if (q < .42 * this.rip) continue;
          if (q > .8) y += h * Math.round(q * 3 * this.rip); if (q < .9 * this.rip) col = q > .7 ? C.saffron : C.bone;
        }
        g.globalAlpha = ahead ? .28 : 1; g.fillStyle = col; g.fillRect(x * w, y, w - (w > 4 ? 1 : 0), h);
        if (h > 3) { g.globalAlpha = ahead ? .04 : .2; g.fillStyle = (x + r) % 2 ? '#000' : '#fff'; g.fillRect(x * w, y + h - 1, w, 1); }
      }
    }
    g.globalAlpha = 1;
    if (this.bare && this.head >= 0 && this.head < n) {
      const X = this.head * w, Y = this.cv.height * (.5 + .36 * Math.sin(this.head * .9)), L = h * 7;
      g.strokeStyle = C.saffron; g.lineWidth = Math.max(2, h / 2); g.beginPath(); g.moveTo(X, 0); g.lineTo(X, this.cv.height); g.stroke();
      g.fillStyle = C.bone; g.beginPath(); g.moveTo(X, Y - L); g.quadraticCurveTo(X + h * 3.4, Y, X, Y + L); g.quadraticCurveTo(X - h * 3.4, Y, X, Y - L); g.fill();
    } else if (this.head >= 0 && this.head < n) { g.fillStyle = '#fff'; g.fillRect(this.head * w, 0, Math.max(3, w / 2), this.cv.height); }
  }
  // The stitches that fall out where the cloth is cut, for the falling-thread effect.
  loose() {
    const out = []; this.cols.forEach((c, x) => { if (c.cut) for (let r = EDGE; r < ROWS - EDGE; r++) if (hash(x, r) < .42) out.push({ x: x * this.w, y: r * this.h, c: stitch(x + this.from, r, { ...c, a: Math.max(.5, c.a) }) }); });
    return out;
  }
  push(c) { this.cols.push(c); this.from++; while (this.cols.length > this.n) this.cols.shift(); }
  // Weaves a whole recording into the width of the band.
  fit(m, seconds, cuts = []) {
    const L = m.level, S = L.length / this.n; this.from = 0; this.head = -1;
    this.cols = Array.from({ length: this.n }, (_, i) => {
      let p = -90, f = 0, k = 0; for (let j = Math.floor(i * S); j < Math.max((i + 1) * S, Math.floor(i * S) + 1) && j < L.length; j++) { p = Math.max(p, L[j]); f += m.flat[j]; k++; }
      const t = (i + .5) / this.n * seconds; return { a: Math.max(0, Math.min(1, (p - m.top + 34) / 36)), n: f / (k || 1) > .07 ? 1 : 0, cut: cuts.some(c => t >= c.from && t <= c.to) };
    });
  }
}

// A made-up murmur for the resting loom: syllables, words and pauses.
let clockT = 0, word = 0, gap = 0, high = .7, hiss = 0;
export function murmur() {
  clockT++;
  if (gap > 0) { gap--; return { a: 0, n: 0 }; }
  if (word <= 0) { word = 20 + Math.random() * 46; high = .45 + Math.random() * .55; hiss = Math.random() < .28 ? 1 : 0; if (Math.random() < .5) { gap = 3 + Math.random() * 9; return { a: 0, n: 0 }; } }
  word--; return { a: high * (.42 + .58 * Math.abs(Math.sin(clockT / 7.3))), n: hiss && word < 12 ? 1 : 0 };
}
