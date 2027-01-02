// The six agents, drawn live as one family of robots. Each pose shows the question that agent asks.
const C = { night: '#02183c', ink: '#04122c', madder: '#d2213c', hot: '#ff3b57', deep: '#8f1029', saffron: '#ffb02e', bone: '#fff3dc', shade: '#f1c58c', mint: '#2fd0c0', joint: '#8fdcc4' };
const { sin, cos, PI, min, max, hypot, atan2, acos, abs, floor } = Math;
const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
const mix = (a, b, k) => a + (b - a) * k;
const GRAIN = Array.from({ length: 190 }, (_, i) => { const r = n => abs(sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1; return [r(1), r(2) * r(3), .5 + r(4) * .9]; });

function line(g, pts, c, w = 4, glow = 12) { g.save(); g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.shadowColor = c; g.shadowBlur = glow; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.restore(); }
const run = (a, b, f, step = 6) => { const o = []; for (let x = a; x < b; x += step) o.push([x, f(x)]); o.push([b, f(b)]); return o; };
function fill(g, path, c, lw = 3) { g.fillStyle = c; g.fill(path); g.strokeStyle = C.ink; g.lineWidth = lw; g.stroke(path); }
function grain(g, path, x, y, w, h) { g.save(); g.clip(path); const s = g.createLinearGradient(x, 0, x + w * .55, 0); s.addColorStop(0, 'rgba(241,197,140,.95)'); s.addColorStop(1, 'rgba(241,197,140,0)'); g.fillStyle = s; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(214,150,84,.5)'; for (const [a, b, r] of GRAIN) g.fillRect(x + b * w * .75, y + a * h, r, r); g.restore(); }

// A woven eye: rows of stitches that form a Sadu diamond, or a curve when it is closed.
function eye(g, x, y, open, c, s = 1) {
  g.save(); g.translate(x, y); g.fillStyle = c; g.shadowColor = c; g.shadowBlur = 11; const q = 4.3 * s, d = q * .84;
  if (open < .15) for (let i = -2; i <= 2; i++) g.fillRect(i * q - d / 2, (4 - i * i) * .9 * s - d / 2, d, d);
  else for (let r = -3; r <= 3; r++) { const n = 3 - abs(r); for (let i = -n; i <= n; i++) if (n < 2 || i || r) g.fillRect(i * q * .82 - d / 2, r * q * open - d * open / 2, d * .9, d * open); }
  g.restore();
}
function tassel(g, x, y, a, c = C.saffron) { g.save(); g.translate(x, y); g.strokeStyle = c; g.lineCap = 'round'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 2); g.quadraticCurveTo(-2, -14, 10, -17); g.stroke(); g.translate(10, -17); g.rotate(a); g.fillStyle = C.madder; g.fillRect(-4, 0, 8, 6); g.lineWidth = 2; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 1.6, 6); g.lineTo(i * 2.7, 20 - abs(i)); g.stroke(); } g.restore(); }

// Hands: open, pinch, point, rest. The wrist is at 0,0 and the fingers go up.
function hand(g, x, y, a, kind, side) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(side, 1); g.lineCap = 'round';
  const finger = (x0, y0, x1, y1, w = 9) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokeStyle = C.ink; g.lineWidth = w + 5; g.stroke(); g.strokeStyle = C.bone; g.lineWidth = w; g.stroke(); };
  const palm = new Path2D(); palm.ellipse(0, -9, 13, 12, 0, 0, 7);
  if (kind === 'open') { finger(-8, -14, -12, -30); finger(0, -16, 0, -35); finger(8, -14, 12, -30); finger(-9, -6, -20, -13, 8); }
  if (kind === 'point') { finger(-5, -14, -6, -38); }
  fill(g, palm, C.bone);
  if (kind === 'open') { g.fillStyle = C.bone; g.beginPath(); g.ellipse(0, -12, 10.5, 9, 0, 0, 7); g.fill(); }
  if (kind === 'pinch' || kind === 'point') { for (const i of kind === 'point' ? [0, 1] : [-1, 0, 1]) finger(i * 8 + (kind === 'point' ? 3 : 0), -17, i * 8 + (kind === 'point' ? 3 : 0), -11, 7); finger(-9, -6, -3, -6, 7); }
  if (kind === 'rest') { finger(-7, -15, -8, -27, 8); finger(1, -17, 1, -30, 8); finger(9, -14, 10, -26, 8); g.fillStyle = C.bone; g.beginPath(); g.ellipse(0, -11, 10.5, 9, 0, 0, 7); g.fill(); }
  g.restore();
}
function arm(g, sx, sy, a, side) {
  if (!a) return; const U = 50, F = 54; let dx = a.x - sx, dy = a.y - sy; const d = min(hypot(dx, dy), U + F - 1), base = atan2(dy, dx), k = acos(max(-1, min(1, (U * U + d * d - F * F) / (2 * U * d)))), bend = (a.bend ?? 1) * side, ex = sx + U * cos(base + bend * k), ey = sy + U * sin(base + bend * k), wx = sx + d * cos(base), wy = sy + d * sin(base);
  g.lineCap = 'round'; const mx = (sx + ex) / 2, my = (sy + ey) / 2 + 7; for (const [w, c] of [[17, C.ink], [12, C.joint]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx, my, ex, ey); g.stroke(); }
  const t = atan2(wy - ey, wx - ex), L = hypot(wx - ex, wy - ey); g.save(); g.translate(ex, ey); g.rotate(t); const p = new Path2D(); p.moveTo(0, -15); p.bezierCurveTo(L * .5, -17, L * .8, -12, L, -10); p.lineTo(L, 10); p.bezierCurveTo(L * .8, 12, L * .5, 17, 0, 15); p.bezierCurveTo(-18, 12, -18, -12, 0, -15); fill(g, p, C.bone); grain(g, p, -18, -18, L * .8, 36); g.restore();
  const s = new Path2D(); s.ellipse(sx, sy, 17, 18, 0, 0, 7); fill(g, s, C.bone);
  if (a.hold) a.hold(g, wx, wy); hand(g, wx, wy, a.turn ?? t + PI / 2, a.hand || 'open', a.mirror ?? side);
}
// Options: x, y (neck), s, face (-1 to 1, where it turns), nod, tilt, open, eye, l and r arms, breath, t, sash.
export function robot(g, o) {
  const t = o.t || 0, face = o.face || 0, nod = o.nod || 0, br = o.breath || 0; g.save(); g.translate(o.x, o.y + sin(t / 900 + (o.seed || 0)) * 2.5); g.scale(o.s || 1, o.s || 1);
  if (o.back) for (const k of o.back) arm(g, k === 'l' ? -55 : 55, 30, o[k], k === 'l' ? -1 : 1);
  const w = 56 + br * 3.5, B = new Path2D(); B.moveTo(-30, -4); B.bezierCurveTo(-w - 6, 6, -w - 8, 90, -w + 6, 130); B.bezierCurveTo(-w + 20, 172, w - 20, 172, w - 6, 130); B.bezierCurveTo(w + 8, 90, w + 6, 6, 30, -4); B.closePath(); fill(g, B, C.bone); grain(g, B, -62, -4, 124, 170);
  g.save(); g.clip(B); g.rotate(.72); const band = o.sash || C.madder; g.fillStyle = C.ink; g.fillRect(-70, 3, 260, 38); g.fillStyle = band; g.fillRect(-70, 6, 260, 32); g.fillStyle = C.saffron; g.fillRect(-70, 10, 260, 2); g.fillRect(-70, 32, 260, 2); g.fillStyle = C.bone; for (let i = 0; i < 17; i++) { const x = -60 + i * 15; for (let r = -2; r <= 2; r++) { const n = 2 - abs(r); for (let j = -n; j <= n; j++) if (n !== 1 || j) g.fillRect(x + j * 2.6 - 1.1, 22 + r * 2.9 - 1.1, 2.3, 2.3); } } g.restore();
  for (const k of ['l', 'r']) if (!o.front?.includes(k) && !o.back?.includes(k)) arm(g, k === 'l' ? -55 : 55, 30, o[k], k === 'l' ? -1 : 1);
  g.save(); g.translate(0, -2 - br * 2); g.rotate(o.tilt || 0); tassel(g, 2, -122, sin(t / 420 + (o.seed || 0)) * .35 - (o.tilt || 0));
  const H = new Path2D(); H.moveTo(0, -125); H.bezierCurveTo(56, -125, 80, -92, 78, -56); H.bezierCurveTo(76, -14, 40, 4, 0, 4); H.bezierCurveTo(-40, 4, -76, -14, -78, -56); H.bezierCurveTo(-80, -92, -56, -125, 0, -125); fill(g, H, C.bone); grain(g, H, -80, -126, 160, 132);
  const vx = face * 15, vy = -56 + nod * 7, V = new Path2D(); V.roundRect(vx - 55, vy - 39, 110, 78, 36); g.fillStyle = C.ink; g.fill(V); g.save(); g.clip(V); g.fillStyle = 'rgba(47,208,192,.16)'; g.beginPath(); g.ellipse(vx + 30, vy - 32, 26, 9, .5, 0, 7); g.fill(); g.strokeStyle = C.saffron; g.globalAlpha = .75; g.lineWidth = 2.5; g.setLineDash([5, 4]); const V2 = new Path2D(); V2.roundRect(vx - 50, vy - 34, 100, 68, 31); g.stroke(V2); g.restore();
  const cyc = (t + (o.seed || 0) * 900) % 3700, blink = o.open === undefined ? (cyc < 130 ? .16 + abs(cyc - 65) / 78 : 1) : o.open, lx = vx + face * 9 + (o.look || 0) * 6, ly = vy + 3 + nod * 6; eye(g, lx - 21, ly, blink, o.eye || C.mint, o.big || 1); eye(g, lx + 21, ly, blink, o.eye || C.mint, o.big || 1); g.restore();
  for (const k of o.front || []) arm(g, k === 'l' ? -55 : 55, 30, o[k], k === 'l' ? -1 : 1);
  g.restore();
}
const write = (g, s, x, y, size, c, a = 'center') => { g.font = `600 ${size}px Readex, "Readex Pro", sans-serif`; g.textAlign = a; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = c; g.fillText(s, x, y); };

// Every scene is 280 units high with 0,0 in the middle; E is the distance to the side edge.
const POSE = {
  dialect(g, E, t) {
    const words = ['وايد', 'أوي', 'مرة', 'كتير'], cs = [C.madder, C.saffron, C.bone, C.mint], now = floor(t / 1300) % 4, f = t / 1300 % 1, px = 42, py = 2;
    line(g, run(-E - 9, -118, x => -8 + sin(x / 15 + t / 130) * 5), C.bone);
    const hold = (q, x, y) => { q.save(); q.translate(x + 2, y - 26); q.rotate(.22); q.beginPath(); q.roundRect(-15, -27, 30, 54, 6); q.fillStyle = C.ink; q.fill(); q.strokeStyle = C.mint; q.lineWidth = 3.5; q.stroke(); for (let i = -2; i <= 2; i++) { const h = 5 + 13 * abs(sin(t / 170 + i * 1.3)); q.fillStyle = cs[now]; q.fillRect(i * 5 - 1.5, -h / 2, 3, h); } q.restore(); };
    words.forEach((w, i) => { const on = i === now, y = -87 + i * 52, x0 = px + 12, x1 = E - 52; line(g, run(x0, x1, x => { const k = ease((x - x0) / (x1 - x0)); return mix(py - 20, y, k) + sin(x / 11 - t / 110) * (on ? 4 : 1) * k; }), cs[i], on ? 5 : 3, on ? 16 : 5); write(g, w, E - 26, y, on ? 19 + 4 * sin(min(1, f * 3) * PI / 2) : 17, on ? cs[i] === C.madder ? C.hot : cs[i] : '#7f97b8'); });
    robot(g, { x: -64, y: 42, t, seed: 1, face: .55 + sin(t / 1300) * .12, tilt: -.07 + sin(t / 1100) * .035, l: { x: -74, y: -26 + sin(t / 260) * 1.5, turn: .28, hand: 'open', bend: 1 }, r: { x: 106, y: -14, hand: 'pinch', turn: .1, bend: 1, hold }, front: ['l', 'r'] });
  },
  breath(g, E, t) {
    const b = sin(t / 1050), y = x => 62 - b * 5 + sin(x / 34 - t / 620) * (17 + b * 9);
    for (let i = 0; i < 3; i++) { const k = (t / 4200 + i / 3) % 1; g.strokeStyle = C.mint; g.globalAlpha = (1 - k) * .4; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 20, 70 + k * 130, 55 + k * 100, 0, 0, 7); g.stroke(); } g.globalAlpha = 1;
    line(g, run(-E - 9, 0, y), C.mint, 4.5); line(g, run(0, E + 9, y), C.bone, 4.5);
    robot(g, { x: 0, y: 38, t, seed: 2, open: 0, nod: .55 + b * .2, tilt: .035, breath: b, l: { x: -66, y: 118, hand: 'rest', turn: PI }, r: { x: 21, y: 62 - b * 2, hand: 'rest', turn: -1.05, bend: -1 }, front: ['r'] });
  },
  machine(g, E, t) {
    const y = 6, hx = 66 + sin(t / 1700) * 12; line(g, run(-E - 9, hx, x => y + sin(x / 21 + t / 260) * 7 * ease((hx - x) / 90) + sin(x / 7.3 + t / 190) * 2.5 * ease((hx - x) / 90)), C.bone, 4.5);
    robot(g, { x: -52, y: 42, t, seed: 3, face: .8, nod: .5, look: .5, tilt: .1, big: 1.16, l: { x: -66, y: 118, hand: 'rest', turn: PI }, r: { x: hx + 52, y: y - 30, hand: 'pinch', turn: .15, bend: 1 }, front: ['r'] });
    const q = 9, sh = t / 45 % (q * 2); g.save(); g.beginPath(); g.rect(hx + 13, -60, E, 140); g.clip(); g.shadowColor = C.hot; for (let r = -1; r <= 1; r++) for (let i = -2; i < (E - hx) / q + 3; i++) if ((i + r) & 1) { const x = hx + 8 + i * q + sh; g.fillStyle = C.mint; g.fillRect(x, y + r * q - 3.5, 7, 7); } g.restore();
    const gx = mix(hx + 40, E - 42, sin(t / 1500) * .5 + .5); g.save(); g.beginPath(); g.arc(gx, y, 33, 0, 7); g.fillStyle = C.night; g.fill(); g.clip(); for (let r = -3; r <= 3; r++) for (let i = -4; i <= 4; i++) if ((i + r) & 1) { g.fillStyle = C.hot; g.fillRect(gx + i * 11 + sh * 1.2 - 15, y + r * 11 - 4, 9, 9); } g.restore(); g.strokeStyle = C.saffron; g.lineWidth = 4; g.beginPath(); g.arc(gx, y, 33, 0, 7); g.stroke();
  },
  place(g, E, t) {
    const k = t / 5200 % 1, sm = ease((k - .52) * 9) - ease((k - .93) * 15), w = mix(min(E - 22, 176), 104, sm), h = mix(112, 74, sm), c = sm > .5 ? C.hot : C.saffron, draw = min(1, k * 4.5 + .02);
    g.save(); g.beginPath(); g.rect(-E, -140, E * 2, 280); g.clip(); for (let i = 0; i < 4; i++) { const q = (t / 2600 + i / 4) % 1, R = mix(1, .62, sm); g.strokeStyle = C.mint; g.globalAlpha = (1 - q) * .5; g.lineWidth = 2.5; g.beginPath(); g.ellipse(0, -14, (60 + q * 150) * R, (45 + q * 110) * R, 0, 0, 7); g.stroke(); } g.globalAlpha = 1;
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) line(g, [[a * w, -12 + b * h], [a * mix(w, E + 40, draw), -12 + b * mix(h, 190, draw)]], c, 3, 8); line(g, [[-w, -12 - h], [w, -12 - h], [w, -12 + h], [-w, -12 + h], [-w, -12 - h]], c, 4, 12); g.restore();
    const ax = mix(124, 88, sm), ay = mix(2, -14, sm) + sin(t / 700) * 4; robot(g, { x: 0, y: 44, t, seed: 4, face: sin(t / 850) * .75, look: sin(t / 850), nod: -.35, l: { x: -ax, y: ay, hand: 'open', turn: -.75, bend: -1 }, r: { x: ax, y: ay, hand: 'open', turn: .75, bend: -1 }, back: ['l', 'r'] });
  },
  words(g, E, t) {
    const y = -2, W = ['حوّل', 'الحين', 'لا تقول'], gap = 98, hot = 74, sh = t / 26 % (gap * 3); let alarm = 0; const knots = []; for (let i = -1; i < 8; i++) { const x = E + 60 - sh + i * gap - gap * 3; if (x > hot - 30 && x < E + 50) { const on = ease((E - 24 - x) / 40); knots.push([x, W[((i % 3) + 3) % 3], on]); alarm = max(alarm, x < hot + 62 ? 1 : on * .8); } }
    line(g, run(-E - 9, hot, x => y + sin(x / 17 + t / 150) * 3), C.bone, 4.5); line(g, [[hot, y], [E + 9, y]], C.hot, 4.5);
    for (const [x, w, on] of knots) { g.save(); g.globalAlpha = ease((x - hot + 26) / 26); g.translate(x, y); g.strokeStyle = mix(0, 1, on) > .5 ? C.hot : C.saffron; g.lineWidth = 5; g.shadowColor = g.strokeStyle; g.shadowBlur = 14; g.beginPath(); for (let a = 0; a <= 6.4; a += .2) { const X = sin(a) * 17, Y = sin(a * 2) * 10; a ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); g.shadowBlur = 0; const s = .6 + .4 * on; g.scale(s, s); g.beginPath(); g.roundRect(-38, -60, 76, 34, 8); g.fillStyle = C.madder; g.fill(); write(g, w, 0, -42, 19, '#fff'); g.restore(); }
    robot(g, { x: -74, y: 42, t, seed: 5, face: .75, tilt: .04, look: .4, eye: alarm > .5 ? C.hot : C.mint, l: { x: -66, y: 118, hand: 'rest', turn: PI }, r: { x: 104, y: 2 + sin(t / 210) * 2.5, hand: 'point', turn: 1.0, bend: 1 }, front: ['r'] });
  },
  lips(g, E, t) {
    const k = t / 5400 % 1, shut = k > .55 && k < .86, v = abs(sin(t / 95) * sin(t / 310 + 1)), o = shut ? .5 : 2 + v * 15, x = 88, y = -22, c = shut ? C.hot : C.saffron;
    g.fillStyle = C.ink; g.beginPath(); g.roundRect(x - 68, y - 76, 136, 152, 12); g.fill(); g.strokeStyle = c; g.lineWidth = 4.5; g.stroke();
    g.fillStyle = shut ? C.hot : C.madder; g.beginPath(); g.moveTo(x - 42, y - 20); g.quadraticCurveTo(x - 18, y - 40 - o * .5, x, y - 31 - o * .5); g.quadraticCurveTo(x + 18, y - 40 - o * .5, x + 42, y - 20); g.quadraticCurveTo(x, y + 6 + o, x - 42, y - 20); g.fill(); g.fillStyle = C.ink; g.beginPath(); g.ellipse(x, y - 19, 30, o * .72, 0, 0, 7); g.fill(); if (o > 7) { g.fillStyle = C.bone; g.beginPath(); g.ellipse(x, y - 19 - o * .45, 19, o * .2, 0, 0, 7); g.fill(); }
    for (let i = 0; i < 17; i++) { const h = 4 + 22 * abs(sin((t / 95) + i * .8) * sin(t / 310 + i * .35)); g.fillStyle = shut ? C.hot : C.mint; g.fillRect(x - 54 + i * 6.5, y + 46 - h / 2, 4, h); }
    line(g, run(-E - 9, -120, q => 8 + sin(q / 17 + t / 150) * 4), C.bone);
    robot(g, { x: -84, y: 42, t, seed: 6, face: .8, look: .5, nod: .05, tilt: .05, eye: shut ? C.hot : C.mint, l: { x: -66, y: 118, hand: 'rest', turn: PI }, r: { x: 98, y: 48, hand: 'open', turn: .5, bend: 1 }, front: ['r'] });
  },
  sun(g, E, t) {
    const k = t / 7600 % 1, fake = k > .62, q = fake ? .8 : .12 + k * 1.1, a = PI * (1 - q), sx = cos(a) * min(E - 30, 165), sy = 92 - sin(a) * 200, px = 92, gy = 108, L = fake ? 74 : max(-96, min(96, -(sx - px) / max(40, gy - sy) * 92)), c = fake ? C.hot : C.saffron;
    g.fillStyle = '#0a2a5a'; g.fillRect(-E - 9, gy, E * 2 + 18, 60); g.strokeStyle = C.saffron; g.globalAlpha = .3; g.setLineDash([3, 9]); g.lineWidth = 3; g.beginPath(); g.ellipse(0, 92, min(E - 30, 165), 200, 0, PI, 0); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    g.save(); g.translate(sx, sy); g.rotate(t / 2600); g.fillStyle = C.saffron; g.shadowColor = C.saffron; g.shadowBlur = 24; for (let i = 0; i < 8; i++) { g.rotate(PI / 4); g.beginPath(); g.moveTo(-5, -23); g.lineTo(0, -34); g.lineTo(5, -23); g.fill(); } g.beginPath(); g.arc(0, 0, 18, 0, 7); g.fill(); g.restore();
    line(g, [[px, gy + 2], [px + L, gy + 14]], fake ? C.hot : '#7f97b8', 9, fake ? 14 : 0); line(g, [[px, gy], [px, gy - 92]], C.bone, 7, 4); g.fillStyle = C.madder; g.beginPath(); g.moveTo(px, gy - 94); g.lineTo(px + 34 + sin(t / 260) * 3, gy - 82); g.lineTo(px, gy - 68); g.fill();
    robot(g, { x: -70, y: 42, t, seed: 7, face: fake ? .8 : max(-.9, min(.9, (sx + 70) / 110)), nod: fake ? .6 : -.5, look: .4, eye: fake ? C.hot : C.mint, l: { x: -66, y: 118, hand: 'rest', turn: PI }, r: fake ? { x: 106, y: 52, hand: 'point', turn: 1.9 } : { x: 74, y: -44 + sin(t / 600) * 2, hand: 'open', turn: -.5, bend: 1 }, front: ['r'] });
  },
  twin(g, E, t) {
    const near = ease(sin(t / 1400) * .8 + .5), d = min(E - 66, 128), v = (i, c) => 5 + 15 * abs(sin(i * .9) * sin(i * .31 + 1)) * (c ? .72 + .28 * sin(i * 2.1) : 1);
    const wave = (x, c, k) => { for (let i = 0; i < 17; i++) { const a = v(i + floor(t / 160), k); g.fillStyle = k && abs(a - v(i + floor(t / 160))) > 4 ? C.hot : c; g.beginPath(); g.roundRect(x - a, -62 + i * 11, a * 2, 6, 3); g.fill(); } };
    for (const s of [-1, 1]) robot(g, { x: s * d, y: 46, s: .82, t, seed: s + 3, face: -s * .85, look: -s * .6, sash: s > 0 ? '#0b6b67' : C.madder, l: s < 0 ? { x: -60, y: 116, hand: 'rest', turn: PI } : { x: -94 + near * 9, y: -18, hand: 'pinch', turn: -.1, bend: 1 }, r: s > 0 ? { x: 60, y: 116, hand: 'rest', turn: PI } : { x: 94 - near * 9, y: -18, hand: 'pinch', turn: .1, bend: 1 }, front: [s < 0 ? 'r' : 'l'] });
    const o = mix(27, 15, near); wave(-o, C.saffron, 0); wave(o, C.mint, 1);
  }
};
export const ROBOTS = Object.keys(POSE);
export function scene(id, cv, t, bg = C.night) {
  const d = min(2, globalThis.devicePixelRatio || 1), W = cv.clientWidth || cv.width, H = cv.clientHeight || cv.height; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
  const g = cv.getContext('2d'), k = min(H / 280, W / 400); g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = bg; g.fillRect(0, 0, W, H); g.translate(W / 2, H / 2); g.scale(k, k); POSE[id](g, W / 2 / k, t);
}

// One agent alone on a clear background, for the 3D room. It sleeps until its turn, then its eyes take the colour of what it found.
const LIGHT = { calm: C.mint, alert: C.hot, unsure: C.saffron, work: C.mint, idle: C.mint, off: '#7f97b8' };
const SOLO = {
  dialect: t => ({ tilt: -.06 + sin(t / 900) * .05, l: { x: -74, y: -26 + sin(t / 240) * 2, turn: .28, hand: 'open' }, r: { x: 62, y: 112, hand: 'rest', turn: PI }, front: ['l'] }),
  breath: t => ({ open: 0, nod: .5, breath: sin(t / 800), l: { x: -66, y: 112, hand: 'rest', turn: PI }, r: { x: 21, y: 62, hand: 'rest', turn: -1.05, bend: -1 }, front: ['r'] }),
  machine: t => ({ face: .5, nod: .4, big: 1.16, l: { x: -66, y: 112, hand: 'rest', turn: PI }, r: { x: 104, y: 4 + sin(t / 500) * 6, hand: 'pinch', turn: .15, hold: (g, x, y) => { g.strokeStyle = C.saffron; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x, y - 34); g.stroke(); g.fillStyle = 'rgba(47,208,192,.35)'; g.beginPath(); g.arc(x, y - 56, 23, 0, 7); g.fill(); g.stroke(); } }, front: ['r'] }),
  place: t => ({ face: sin(t / 700) * .8, look: sin(t / 700), l: { x: -116, y: 0 + sin(t / 500) * 5, turn: -.75, bend: -1 }, r: { x: 116, y: 0 + sin(t / 500) * 5, turn: .75, bend: -1 }, back: ['l', 'r'] }),
  lips: t => ({ face: .3, l: { x: -66, y: 112, hand: 'rest', turn: PI }, r: { x: 36, y: 4 + sin(t / 260) * 3, hand: 'point', turn: -.35, bend: 1 }, front: ['r'] }),
  sun: t => ({ face: .4, nod: -.5, look: .3, l: { x: -66, y: 112, hand: 'rest', turn: PI }, r: { x: 74, y: -46 + sin(t / 500) * 3, hand: 'open', turn: -.5, bend: 1 }, front: ['r'] }),
  words: t => ({ face: .6, look: .4, l: { x: -66, y: 112, hand: 'rest', turn: PI }, r: { x: 104, y: 2 + sin(t / 200) * 4, hand: 'point', turn: .9 }, front: ['r'] })
};
const ASLEEP = { open: 0, nod: .6, tilt: .07, l: { x: -66, y: 112, hand: 'rest', turn: PI }, r: { x: 66, y: 112, hand: 'rest', turn: PI } };
export function solo(id, cv, t, state) {
  const g = cv.getContext('2d'), k = cv.width / 320, c = LIGHT[state], awake = state !== 'idle' && state !== 'off', seed = id.charCodeAt(0); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(k, 0, 0, k, cv.width / 2, cv.height); const busy = state === 'work' ? t : t * .45;
  if (id === 'twin') { for (const s of [-1, 1]) robot(g, { x: s * 76, y: -124, s: .7, t, seed: s + 3, eye: c, sash: s > 0 ? '#0b6b67' : C.madder, ...(awake ? { face: -s * .8, look: -s * .6, l: s > 0 ? { x: -86, y: -6 + sin(busy / 260) * 8, hand: 'open', turn: -.3 } : ASLEEP.l, r: s < 0 ? { x: 86, y: -6 + sin(busy / 260) * 8, hand: 'open', turn: .3 } : ASLEEP.r, front: [s > 0 ? 'l' : 'r'] } : ASLEEP) }); return; }
  robot(g, { x: id === 'machine' || id === 'words' ? -18 : 0, y: -168, t, seed, eye: c, ...(awake ? SOLO[id](busy) : ASLEEP), ...(awake && id === 'breath' && state !== 'work' ? { open: undefined } : {}) });
}

// The opening picture: a grandfather on the phone and the robot that guards him. k goes from 0 (listening) to 1 (alarmed).
const elder = globalThis.Image ? new Image() : null; if (elder) elder.src = 'assets/father.webp';
export function listener(cv, t, k) {
  const d = min(2, globalThis.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (!W) return; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
  const g = cv.getContext('2d'), q = H / 708, e = ease(k), c = e > .5 ? C.hot : C.mint, shake = e * sin(t / 45) * 2, m = (a, b) => mix(a, b, e); g.setTransform(d * q, 0, 0, d * q, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 1060, 708);
  if (elder?.complete && elder.naturalWidth) {
    g.drawImage(elder, 0, 0, 1060, 708); g.globalCompositeOperation = 'destination-in';
    for (const [x, y, a, b] of [[1060, 0, .2, 0], [0, 170, 0, 1]]) { const f = g.createLinearGradient(0, 0, x, y); f.addColorStop(x ? .78 : 0, x ? '#000' : '#0000'); f.addColorStop(1, x ? '#0000' : '#000'); g.fillStyle = f; g.fillRect(0, 0, 1060, 708); }
    g.globalCompositeOperation = 'source-over';
  }
  // Sound rings from the phone.
  for (let i = 0; i < 3; i++) { const r = (t / 2600 + i / 3) % 1; g.strokeStyle = c; g.globalAlpha = (1 - r) * .5; g.lineWidth = 4; g.beginPath(); g.arc(486, 215, 46 + r * 190, -1.1, 1.1); g.stroke(); } g.globalAlpha = 1;
  robot(g, { x: 178 + shake, y: 508 - e * 14, s: 1.72, t, seed: 1, face: m(.5, .85), look: m(.35, .6), nod: m(-.18, -.05), tilt: m(.1 + sin(t / 1100) * .03, -.03), big: m(1, 1.12), eye: c, l: { x: -66, y: 118, hand: 'rest', turn: PI }, r: { x: m(74, 128), y: m(-32, 6) + sin(t / 260) * 1.5, hand: 'open', turn: m(-.28, .35), bend: 1 }, front: ['r'] });
}
