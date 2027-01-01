// The Lips agent. It follows the opening of the mouth in the picture and compares it with the loudness of the speech.
// The face model (MediaPipe Face Mesh, Apache-2.0) runs on this device; no frame is sent anywhere.
import { FACE } from './config.js';
const RATE = 15, LONGEST = 10;
let mesh;
const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = no; document.head.append(s); });
const open = () => mesh ??= (async () => { await script(FACE + 'face_mesh.js'); const m = new window.FaceMesh({ locateFile: f => FACE + f }); m.setOptions({ maxNumFaces: 1, refineLandmarks: false, minDetectionConfidence: .5, minTrackingConfidence: .5 }); m.onResults(r => { m.face = r.multiFaceLandmarks?.[0]; }); await m.initialize(); return m; })().catch(e => { mesh = null; throw e; });

const once = (v, name, ms = 4000) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error(name)), ms); v.addEventListener(name, () => { clearTimeout(t); ok(); }, { once: true }); });
// Opens the picture track. Returns null for a file that only has sound.
export async function picture(blob) {
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = URL.createObjectURL(blob);
  try { if (v.readyState < 2) await once(v, 'loadeddata', 5000); } catch { /* not a video */ }
  if (v.videoWidth) return v; URL.revokeObjectURL(v.src); return null;
}
export const seek = async (v, t) => { if (Math.abs(v.currentTime - t) < .001) return; const done = once(v, 'seeked'); v.currentTime = t; await done; };

// How far the mouth is open in every frame, as a share of the height of the face. Null where no face is seen.
export async function mouth(v, from, onStep) {
  const m = await open(), n = Math.floor(Math.min(LONGEST, v.duration - from - .1) * RATE), out = []; m.reset();
  const cv = document.createElement('canvas'), k = Math.min(1, 480 / Math.max(v.videoWidth, v.videoHeight)); cv.width = Math.round(v.videoWidth * k); cv.height = Math.round(v.videoHeight * k); const g = cv.getContext('2d');
  for (let i = 0; i < n; i++) {
    await seek(v, from + i / RATE); g.drawImage(v, 0, 0, cv.width, cv.height); m.face = null; await m.send({ image: cv }); const f = m.face;
    const d = (a, b) => Math.hypot((f[a].x - f[b].x) * cv.width, (f[a].y - f[b].y) * cv.height, (f[a].z - f[b].z) * cv.width);
    out.push(f ? (d(13, 14) + d(81, 178) + d(311, 402)) / 3 / d(10, 152) : null); onStep?.(i / n);
  }
  return out;
}

const smooth = (a, r) => a.map((_, i) => { let s = 0, n = 0; for (let j = Math.max(0, i - r); j <= Math.min(a.length - 1, i + r); j++) { s += a[j]; n++; } return s / n; });
const high = a => { const b = smooth(a, 11); return a.map((v, i) => v - b[i]); };
function corr(a, b) { const n = a.length, ma = a.reduce((s, v) => s + v, 0) / n, mb = b.reduce((s, v) => s + v, 0) / n; let x = 0, p = 0, q = 0; for (let i = 0; i < n; i++) { x += (a[i] - ma) * (b[i] - mb); p += (a[i] - ma) ** 2; q += (b[i] - mb) ** 2; } return x / Math.sqrt(p * q || 1); }
// Loudness of the speech band at the same rate as the frames.
export function loud(x, from, n) { const w = 16000 / RATE, e = []; let y = 0, prev = 0; for (let i = 0; i < n; i++) { const a = Math.floor((from + (i - .5) / RATE) * 16000); let s = 0; for (let j = Math.max(1, a); j < Math.min(x.length, a + w); j++) { y = .96 * (y + x[j] - prev); prev = x[j]; s += y * y; } e.push(Math.max(-55, 10 * Math.log10(s / w + 1e-9))); } return e; }
// Best agreement at a natural delay, against the best agreement at delays where nothing should match.
export function agree(open, x, from) {
  const seen = open.filter(v => v != null).length, n = open.length; if (n < RATE * 3 || seen < n * .7) return { seen: seen / Math.max(1, n), r: null };
  let last = open.find(v => v != null); const o = high(smooth(open.map(v => last = v ?? last), 1)), P = 30, e = high(smooth(loud(x, from - P / RATE, n + P * 2), 1)), at = [];
  for (let k = -P; k <= P; k++) at.push({ k, r: corr(o, e.slice(P + k, P + k + n)) });
  const near = at.filter(q => Math.abs(q.k) <= 3), best = near.reduce((a, b) => b.r > a.r ? b : a), top = at.reduce((a, b) => b.r > a.r ? b : a), rest = at.filter(q => Math.abs(q.k) > 6).map(q => q.r), mean = rest.reduce((s, v) => s + v, 0) / rest.length, sd = Math.sqrt(rest.reduce((s, v) => s + (v - mean) ** 2, 0) / rest.length);
  const moved = Math.sqrt(o.reduce((s, v) => s + v * v, 0) / n);
  return { seen: seen / n, r: best.r, z: (best.r - mean) / sd, lag: best.k / RATE, top: top.k / RATE, topR: top.r, moved };
}

// Loud speech while the mouth stays shut. None of seven real talking clips we tried had a stretch this long, but a voice-over would, so it is only pointed out.
const SHUT = .015, HOLD = .8;
export function lips(open, x, from) {
  const n = open.length, seen = open.filter(v => v != null).length, off = { lean: 0, points: [], open };
  if (n < RATE * 2 || seen < n * .5) return { ...off, state: 'unsure', line: ['lipsNone'] };
  const e = loud(x, from, n), edge = [...e].sort((a, b) => a - b)[Math.floor(n * .95)] - 15, hit = open.map((v, i) => v != null && v < SHUT && e[i] > edge), points = [];
  for (let i = 1; i < n - 1; i++) if (!hit[i] && hit[i - 1] && hit[i + 1] && open[i] != null && open[i] < SHUT * 1.6) hit[i] = true;
  for (let i = 0; i < n; i++) if (hit[i]) { let j = i; while (j < n && hit[j]) j++; if (j - i >= HOLD * RATE) points.push({ from: from + i / RATE, to: from + j / RATE, text: 'pShut' }); i = j; }
  if (edge > -52 && points.length) return { ...off, state: 'alert', points: points.slice(0, 3), line: ['lipsShut', points.length] };
  return { ...off, state: 'calm', line: ['lipsMove'] };
}
