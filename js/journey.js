// Movement across the page: one rope that follows the reader to the reunion, pictures with depth, falling stitches, and cloth and tassels that answer a touch.
const C = ['#d2213c', '#ffb02e', '#2fd0c0'];
export class Journey {
  constructor(o) {
    Object.assign(this, o); const { $, all } = this; this.fx = []; this.swell = { x: .5, k: 0 }; this.loomSwell = { x: .5, k: 0 }; this.y = -1;
    this.father = $('father'); this.hug = document.querySelector('.tale img'); this.steal = $('steal');
    this.swing = all('#seats li:not(.pearl)').map(li => { const s = { li, svg: li.firstChild, a: 0, v: 0 }; li.addEventListener('pointerenter', e => { s.v += (e.movementX < 0 ? -1 : 1) * (5 + Math.min(9, Math.abs(e.movementX || 4))); }); return s; });
    const track = (cv, s) => cv.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); s.x = (e.clientX - b.left) / b.width; s.k = 1; }); track($('cloth'), this.swell); track($('loom'), this.loomSwell);
    $('hero').addEventListener('pointermove', e => { const b = $('pearl').getBoundingClientRect(), x = Math.max(-1, Math.min(1, (e.clientX - b.left - b.width / 2) / 500)), y = Math.max(-1, Math.min(1, (e.clientY - b.top - b.height / 2) / 400)); $('pearl').style.setProperty('--lx', 50 + x * 34 + '%'); $('pearl').style.setProperty('--ly', 42 + y * 30 + '%'); });
    // Pictures unroll and numbers tick in, once each, as they arrive.
    const seen = new IntersectionObserver(list => { for (const e of list) if (e.isIntersecting) { seen.unobserve(e.target); e.target.classList.add('seen'); if (e.target.matches('#report li') && !this.still()) this.dial(e.target.querySelector('b')); } }, { threshold: .3 }); all('#roles>div,#report li').forEach((e, i) => { e.style.setProperty('--d', i % 3 * .12 + 's'); seen.observe(e); });
  }
  dial(b) { const to = b.textContent, t0 = performance.now(), box = b.closest('a'); box.setAttribute('aria-label', box.textContent); const go = n => { const k = (n - t0) / 900; b.textContent = k >= 1 ? to : [...to].map((c, i) => /[0-9a-zA-Z]/.test(c) && i / to.length > k - .15 ? '0123456789'[Math.floor(Math.random() * 10)] : c).join(''); if (k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); }

  // The rope runs in the page margins, so it never covers the words.
  route() {
    const svg = this.$('rope'), main = this.$('main'), M = main.getBoundingClientRect(), at = id => this.$(id).getBoundingClientRect(), W = M.width, gut = Math.max(7, Math.min(40, W * .025)), rtl = document.documentElement.dir === 'rtl';
    if (!M.width) return; const pearl = at('pearl'), stops = ['theft', 'council'].map(at), tale = this.hug.parentNode.getBoundingClientRect(), y = r => r.top - M.top, far = rtl ? W - gut : gut, near = W - far;
    const px = pearl.left + pearl.width / 2, py = pearl.bottom - M.top, p = [[px, py]], after = this.$('result').hidden ? null : at('result');
    p.push([px, (after ? y(after) : y(stops[0])) - 12]); if (after) p.push([far, y(after) + 30], [far, y(after) + after.height - 40]);
    p.push([far, y(stops[0]) + 40], [far, y(stops[0]) + stops[0].height - 30], [near, y(stops[1]) + 46], [near, y(stops[1]) + stops[1].height - 40], [near, y(tale) + tale.height * .42]);
    let d = `M${p[0]}`; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [x, z] = p[i], q = Math.min(160, Math.max(30, (z - b) * .5)); d += `C${a} ${b + q} ${x} ${z - q} ${x} ${z}`; }
    svg.setAttribute('viewBox', `0 0 ${W} ${M.height}`); svg.style.height = M.height + 'px';
    const probe = document.createElementNS(svg.namespaceURI, 'path'); probe.setAttribute('d', d); const L = this.len = probe.getTotalLength(), n = Math.ceil(L / 7), amp = W < 700 ? 2.6 : 4.5; this.map = [];
    const pt = Array.from({ length: n + 1 }, (_, i) => { const q = probe.getPointAtLength(i / n * L); this.map.push(q.y); return q; });
    svg.replaceChildren(...C.map((c, k) => { const e = document.createElementNS(svg.namespaceURI, 'path'); let s = ''; pt.forEach((q, i) => { const r = pt[Math.min(n, i + 1)], o = pt[Math.max(0, i - 1)], tx = r.x - o.x, ty = r.y - o.y, l = Math.hypot(tx, ty) || 1, w = Math.sin(i * .5 + k * 2.1) * amp; s += (i ? 'L' : 'M') + (q.x - ty / l * w).toFixed(1) + ' ' + (q.y + tx / l * w).toFixed(1); }); e.setAttribute('d', s); e.setAttribute('pathLength', '1000'); e.setAttribute('stroke', c); e.style.strokeWidth = W < 700 ? 2 : 3.2; return e; }));
    this.y = -1; this.drawn ??= 0;
  }
  scroll() {
    const H = innerHeight, still = this.still(), M = this.$('main').getBoundingClientRect(), tip = H * .72 - M.top;
    if (this.map) { let i = this.map.length - 1; while (i > 0 && this.map[i] > tip) i--; const want = still ? 1 : i / (this.map.length - 1); this.drawn += (want - this.drawn) * (still ? 1 : .14); for (const e of this.$('rope').children) e.style.strokeDashoffset = 1000 * (1 - this.drawn); }
    if (still) return;
    const q = Math.max(0, Math.min(1, scrollY / H)); this.father.style.setProperty('--ps', 1 + q * .16); this.father.style.setProperty('--py', q * 46 + 'px');
    const r = this.hug.parentNode.getBoundingClientRect(), k = Math.max(0, Math.min(1, 1 - r.top / H)); this.hug.style.setProperty('--ps', 1.22 - k * .22);
  }
  // Loose stitches fall out of the cut cloth once it is on screen.
  tear() {
    if (this.still() || this.$('result').hidden) { this.cloth.rip = 1; this.cloth.draw(); return; }
    this.cloth.rip = 0; this.cloth.draw(); this.eye?.disconnect(); this.eye = new IntersectionObserver(l => { if (!l.some(e => e.isIntersecting)) return; this.eye.disconnect(); const cv = this.$('fall'), box = cv.parentNode.getBoundingClientRect(), c = this.$('cloth').getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cv.width = box.width; cv.height = box.height; let bits = this.cloth.loose(); const keep = Math.min(1, 900 / (bits.length || 1)); bits = bits.filter(() => Math.random() < keep); this.size = [this.cloth.w / d, this.cloth.h / d]; this.fx = bits.map(b => ({ c: b.c, x: b.x / d, y: b.y / d + c.top - box.top, vx: (Math.random() - .5) * 90, vy: -60 - Math.random() * 170, r: 0, w: (Math.random() - .5) * 12, wait: Math.random() * .7 })); this.ripping = true; }, { threshold: .6 }); this.eye.observe(this.$('cloth'));
  }
  step(ms) {
    const dt = Math.min(.05, (ms - (this.ms || ms)) / 1000); this.ms = ms; this.scroll(); if (this.still()) return;
    for (const s of this.swing) if (Math.abs(s.v) + Math.abs(s.a) > .02) { s.v += (-s.a * 42 - s.v * 1.9) * dt; s.a += s.v * dt * 8; s.svg.style.transform = `rotate(${Math.max(-38, Math.min(38, s.a))}deg)`; }
    const w = this.loomSwell; if (this.active() && w.k > .02) { w.k *= .94; this.loom.draw(w); }
    const q = this.swell; if (!this.$('result').hidden && q.k > .02 && !this.ripping) { q.k *= .94; this.cloth.draw(q); }
    if (this.ripping) { this.cloth.rip = Math.min(1, this.cloth.rip + dt * 1.1); this.cloth.draw(); if (this.cloth.rip === 1) this.ripping = false; }
    if (this.fx.length) { const cv = this.$('fall'), g = cv.getContext('2d'), [bw, bh] = this.size; g.clearRect(0, 0, cv.width, cv.height); this.fx = this.fx.filter(b => b.y < cv.height + 20); for (const b of this.fx) { if ((b.wait -= dt) > 0) continue; b.vy += 620 * dt; b.vx *= .995; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.w * dt; g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.fillStyle = b.c; g.fillRect(-bw / 2, -bh / 2, bw, bh); g.restore(); } if (!this.fx.length) g.clearRect(0, 0, cv.width, cv.height); }
  }
}
