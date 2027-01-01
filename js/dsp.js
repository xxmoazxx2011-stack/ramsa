// Signal measurements. Pure functions over 16 kHz mono Float32Array, no model needed.
export const SR = 16000;
const HOP = 160, WIN = 400;

export function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let b = n >> 1;
    for (; j & b; b >>= 1) j ^= b;
    j ^= b;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a), h = len >> 1;
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < h; k++) {
        const p = i + k, q = p + h;
        const tr = re[q] * cr - im[q] * ci, ti = re[q] * ci + im[q] * cr;
        re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
}

const pct = (arr, p) => { const s = Float64Array.from(arr).sort(); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : 0; };
const db = v => 20 * Math.log10(v + 1e-7);

// Energy, flatness and peak for every 10 ms.
export function frames(x) {
  const n = Math.max(0, Math.floor((x.length - WIN) / HOP) + 1);
  const level = new Float32Array(n), flat = new Float32Array(n), peak = new Float32Array(n);
  const spectrum = new Float64Array(257), re = new Float64Array(512), im = new Float64Array(512);
  const hann = Float64Array.from({ length: WIN }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (WIN - 1)));
  for (let f = 0; f < n; f++) {
    let e = 0, pk = 0; re.fill(0); im.fill(0);
    for (let i = 0; i < WIN; i++) { const v = x[f * HOP + i]; e += v * v; const a = Math.abs(v); if (a > pk) pk = a; re[i] = v * hann[i]; }
    fft(re, im);
    let lg = 0, sm = 0;
    for (let k = 0; k <= 256; k++) {
      const p = re[k] * re[k] + im[k] * im[k]; spectrum[k] += p;
      if (k >= 10 && k < 200) { lg += Math.log(p + 1e-12); sm += p; }
    }
    level[f] = db(Math.sqrt(e / WIN)); peak[f] = pk;
    flat[f] = Math.exp(lg / 190) / (sm / 190 + 1e-12);
  }
  return { n, level, flat, peak, spectrum };
}

const sec = f => f * HOP / SR;

// Runs of frames that satisfy a test, as [start, end) frame pairs.
function runs(n, test, min) {
  const out = []; let s = -1;
  for (let i = 0; i <= n; i++) {
    const on = i < n && test(i);
    if (on && s < 0) s = i;
    if (!on && s >= 0) { if (i - s >= min) out.push([s, i]); s = -1; }
  }
  return out;
}

export function measure(x) {
  const F = frames(x), { n, level, flat, peak, spectrum } = F;
  const floor = pct(level, 0.08), top = pct(level, 0.95);
  const gate = Math.max(floor + 6, top - 32);
  const pauses = runs(n, i => level[i] < gate, 15);           // at least 150 ms
  const voiced = []; let last = 0;
  for (const [a, b] of [...pauses, [n, n]]) { if (a - last > 8) voiced.push([last, a]); last = b; }
  const speech = voiced.reduce((s, [a, b]) => s + sec(b - a), 0);
  const longest = voiced.reduce((m, r) => (r[1] - r[0] > m[1] - m[0] ? r : m), [0, 0]);

  // A breath is a soft, noisy rise inside a pause.
  const breaths = [];
  for (const [a, b] of pauses) {
    const r = runs(b - a, i => level[a + i] > floor + 3 && level[a + i] < top - 14 && flat[a + i] > 0.12, 8);
    for (const [s, e] of r) breaths.push([a + s, a + e]);
  }

  // Total silence does not occur in a real room. It can also come from noise suppression.
  const dead = runs(n, i => peak[i] < 2.5e-4, 5);
  const inner = dead.filter(([a, b]) => a > 20 && b < n - 20);

  // Background level inside each pause, to spot a change of place.
  const beds = pauses.filter(([a, b]) => b - a >= 15 && a > 5 && b < n - 5)
    .map(([a, b]) => ({ at: sec((a + b) / 2), level: pct(level.subarray(a, b), 0.3) }));
  let jump = { size: 0, at: 0 };
  for (let i = 1; i < beds.length; i++) {
    const d = Math.abs(beds[i].level - beds[i - 1].level);
    if (d > jump.size) jump = { size: d, at: beds[i].at };
  }

  let total = 0, acc = 0, band = 8000;
  for (const v of spectrum) total += v;
  for (let k = 0; k <= 256; k++) { acc += spectrum[k]; if (acc >= 0.997 * total) { band = k * SR / 512; break; } }
  let clipped = 0; for (const v of x) if (Math.abs(v) > 0.985) clipped++;

  const t = rs => rs.map(([a, b]) => [sec(a), sec(b)]);
  return {
    duration: x.length / SR, speech, snr: top - floor, band, clipped: clipped / x.length,
    pauses: t(pauses), breaths: t(breaths), longest: t([longest])[0],
    dead: t(inner), deadSeconds: inner.reduce((s, [a, b]) => s + sec(b - a), 0),
    beds, jump, level: Array.from(level), flat: Array.from(flat), top, floor
  };
}

// The twin: throw away the phase and fine detail, then rebuild the clip as a simple vocoder would.
export function twin(x, iterations = 12) {
  const N = 1024, H = 256, M = 80, K = N / 2 + 1;
  const T = Math.max(1, Math.floor((x.length - N) / H) + 1);
  const w = Float64Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
  const mel = f => 2595 * Math.log10(1 + f / 700), inv = m => 700 * (10 ** (m / 2595) - 1);
  const pts = Array.from({ length: M + 2 }, (_, i) => inv(i * mel(SR / 2) / (M + 1)) * N / SR);
  const bank = pts.slice(1, -1).map((c, i) => {
    const row = []; for (let k = Math.ceil(pts[i]); k <= Math.min(K - 1, Math.floor(pts[i + 2])); k++) {
      const v = k < c ? (k - pts[i]) / (c - pts[i]) : (pts[i + 2] - k) / (pts[i + 2] - c); if (v > 0) row.push([k, v]);
    } return row.length ? row : [[Math.round(c), 1]];
  });
  const norm = new Float64Array(K); for (const r of bank) for (const [k, v] of r) norm[k] += v;
  const re = new Float64Array(N), im = new Float64Array(N);
  const mag = Array.from({ length: T }, (_, t) => {
    for (let i = 0; i < N; i++) { re[i] = x[t * H + i] * w[i]; im[i] = 0; } fft(re, im);
    const m = Float64Array.from({ length: K }, (_, k) => Math.hypot(re[k], im[k])), out = new Float64Array(K);
    for (const r of bank) { let s = 0, q = 0; for (const [k, v] of r) { s += m[k] * v; q += v; } s /= q; for (const [k, v] of r) out[k] += s * v; }
    for (let k = 0; k < K; k++) out[k] = norm[k] ? out[k] / norm[k] : 0;
    return out;
  });
  const L = (T - 1) * H + N; let y = new Float64Array(L), seed = 7;
  const ph = mag.map(() => Float64Array.from({ length: K }, () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 * 2 * Math.PI; }));
  for (let it = 0; it <= iterations; it++) {
    y = new Float64Array(L); const ws = new Float64Array(L);
    for (let t = 0; t < T; t++) {
      for (let k = 0; k < K; k++) { re[k] = mag[t][k] * Math.cos(ph[t][k]); im[k] = -mag[t][k] * Math.sin(ph[t][k]); }
      for (let k = K; k < N; k++) { re[k] = re[N - k]; im[k] = -im[N - k]; }
      fft(re, im);
      for (let i = 0; i < N; i++) { y[t * H + i] += re[i] / N * w[i]; ws[t * H + i] += w[i] * w[i]; }
    }
    for (let i = 0; i < L; i++) y[i] = ws[i] > 0.05 ? y[i] / ws[i] : 0;
    if (it === iterations) break;
    for (let t = 0; t < T; t++) {
      for (let i = 0; i < N; i++) { re[i] = y[t * H + i] * w[i]; im[i] = 0; } fft(re, im);
      for (let k = 0; k < K; k++) ph[t][k] = Math.atan2(im[k], re[k]);
    }
  }
  return Float32Array.from(y);
}
