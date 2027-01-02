// The opening scene. A message in a son's voice arrives, is woven, and the words that give it away fly to the agent that caught them.
import { CLIP } from './scene-data.js';
import { listener } from './robots.js';

// When each word is spoken in the example clip, in seconds. The fourth value names the sign it sets off.
const LINE = [[.1, 'ألو'], [.45, 'يبه،'], [.85, 'أنا'], [1.05, 'في'], [1.2, 'مشكلة', 'fTrouble'], [1.6, 'كبيرة!'], [2.2, 'تلفوني'], [2.6, 'ضاع،'], [2.95, 'وهذا'], [3.2, 'رقم'], [3.4, 'ربيعي.'], [3.95, 'حوّل لي', 'fMoney'], [4.35, 'خمسة'], [4.6, 'آلاف'], [4.85, 'درهم'], [5.1, 'الحين،', 'fRush'], [5.3, 'ضروري!'], [5.82, 'ولا تقول', 'fSecret'], [6.25, 'لأمي.']];
const CUTS = [{ from: 3.95, to: 6.6 }], LEN = 7.2, BARS = 44;
const COLORS = ['#d2213c', '#ffb02e', '#fff3dc', '#2fd0c0'];

export class Scene {
  constructor(o) { Object.assign(this, o); this.on = false; this.audio = null; this.$('hear').onclick = () => this.sound(); this.fear = 0; this.goal = 0; this.watch(); this.$('replay').onclick = () => { this.hush(); this.start(); }; }
  // The robots keep breathing and blinking while they are on screen. Each scam word raises their alarm.
  watch() {
    const cv = this.$('father'); let seen = true, was = 0; new IntersectionObserver(l => { seen = l.at(-1).isIntersecting; }).observe(cv);
    const go = now => { requestAnimationFrame(go); if (!seen || now - was < 30) return; was = now; if (this.still()) { listener(cv, 400, this.goal); return; } this.fear += (this.goal - this.fear) * .09; listener(cv, now, this.fear); }; requestAnimationFrame(go);
  }
  prepare() {
    this.m = CLIP; this.track = new Audio(); this.track.preload = 'auto'; this.track.src = this.src;
    const L = this.m.level, step = L.length / BARS;
    this.$('bars').replaceChildren(...Array.from({ length: BARS }, (_, i) => { const b = document.createElement('b'); let p = -90; for (let j = Math.floor(i * step); j < (i + 1) * step; j++) p = Math.max(p, L[j] ?? -90); b.style.height = Math.max(8, Math.min(100, (p - this.m.top + 34) / 36 * 100)) + '%'; return b; }));
  }
  words() { this.big(this.$('sStop').firstChild, this.t('sStop')); this.$('hear').textContent = this.t(this.audio ? 'sMute' : 'sHear'); if (this.over) this.found(); }
  found() { this.$('seat-words').lastChild.textContent = ['fMoney', 'fRush', 'fSecret'].map(k => this.t(k)).join(this.t('sep')); }
  start() {
    if (!this.m) return;
    this.on = true; this.over = false; this.goal = 0; this.t0 = null; this.next = 0; this.rest = 0; this.setMode('scene');
    this.$('sStop').hidden = true; this.$('pearl').classList.remove('work'); this.seats.forEach(s => this.seat(s.id)); this.$('status').textContent = this.t('privacy');
    this.$('spoken').replaceChildren(...LINE.map(([, w, hot]) => { const s = document.createElement('span'); s.textContent = w; if (hot) s.className = 'hot'; return s; }));
    this.resize(); this.strand();
    if (this.still()) { this.end(true); return; }
    this.$('threads').classList.add('on');
  }
  resize() { const l = this.loom; l.size(); l.bare = true; l.fit(this.m, LEN, CUTS); l.rip = this.over ? 1 : 0; l.head = this.over ? -1 : 0; l.draw(); this.strand(); }
  // Threads run from the voice note down to the loom.
  strand() {
    const host = this.$('hero').getBoundingClientRect(), a = this.$('bars').getBoundingClientRect(), b = this.$('loom').getBoundingClientRect(), svg = this.$('threads'), n = 13;
    svg.setAttribute('viewBox', `0 0 ${host.width} ${host.height}`);
    const f = this.$('father').getBoundingClientRect(), c = this.$('bars').closest('.chat').getBoundingClientRect(), ltr = document.documentElement.dir === 'ltr';
    const px = f.left + f.width * (ltr ? .525 : .475) - host.left, py = f.top + f.height * .3 - host.top, cx = (ltr ? c.right - 4 : c.left + 4) - host.left, cy = c.top + 46 - host.top, near = Math.abs(cx - px);
    svg.innerHTML = Array.from({ length: n }, (_, i) => `<path stroke="${COLORS[i % 4]}"/>`).join('') + (f.width && near < 260 && innerWidth > 1150 ? [0, 1, 2, 3, 4].map(i => `<path class="call" stroke="${COLORS[i % 4]}" d="M${cx} ${cy + i * 9}C${cx + (px - cx) * .4} ${cy - 70 + i * 26} ${px + (cx - px) * .35} ${py + 60 - i * 24} ${px} ${py}"/>`).join('') : '');
    this.geo = { x: a.left - host.left, y: a.bottom - host.top - 4, w: a.width, top: b.top - host.top + 2, W: host.width, n };
  }
  pull(k) {
    const g = this.geo, hx = k * g.W;
    [...this.$('threads').children].slice(0, g.n).forEach((p, i) => { const sx = g.x + (i + .5) / g.n * g.w, ex = hx + (i - g.n / 2) * 7, mid = (g.y + g.top) / 2; p.setAttribute('d', `M${sx} ${g.y}C${sx} ${mid + 26} ${ex} ${mid - 26} ${ex} ${g.top}`); });
  }
  step(ms) {
    if (!this.on) return;
    if (this.over) { if (this.loom.rip < 1) { this.loom.rip = Math.min(1, this.loom.rip + .05); this.loom.draw(); } return; }
    this.t0 ??= ms + 500;
    const t = this.audio ? this.audio.currentTime : Math.max(0, (ms - this.t0) / 1000) * .9, k = Math.min(1, t / LEN);
    this.loom.head = k * this.loom.n; this.loom.draw(); this.pull(k);
    [...this.$('bars').children].forEach((b, i) => b.classList.toggle('on', i / BARS < k)); this.$('sTime').textContent = `0:0${Math.min(7, Math.floor(t))}`;
    while (this.next < LINE.length && LINE[this.next][0] <= t) { const s = this.$('spoken').children[this.next]; s.classList.add('in'); if (LINE[this.next][2]) { this.goal = Math.min(1, this.goal + .34); } if (LINE[this.next][2]) this.fly(s, LINE[this.next][2]); this.next++; }
    const stage = [['dialect', .3], ['breath', .9], ['machine', 1.5], ['place', 2.1], ['twin', 2.7]];
    for (const [id, at] of stage) { const c = this.$('seat-' + id).className; if (t > at && !c) this.seat(id, 'work'); if (t > at + 2.6 && c === 'work') this.seat(id, 'unsure'); }
    if (t > LEN - .25 || this.audio?.ended) this.end();
  }
  fly(from, key) {
    const a = from.getBoundingClientRect(), seat = this.$('seat-words'), b = seat.getBoundingClientRect(); if (a.bottom < 0 || a.top > innerHeight) return;
    const f = document.createElement('div'); f.className = 'fly'; f.textContent = this.t(key); document.body.append(f);
    const w = f.offsetWidth, x0 = a.left + a.width / 2 - w / 2, x1 = b.left + b.width / 2 - w / 2, y1 = b.top + 70;
    f.animate([{ left: x0 + 'px', top: a.top + 'px', transform: 'scale(1)' }, { left: (x0 + x1) / 2 + 'px', top: Math.min(a.top, y1) - 20 + 'px', transform: 'scale(1.25)', offset: .45 }, { left: x1 + 'px', top: y1 + 'px', transform: 'scale(.7)', opacity: .6 }], { duration: 850, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => { f.remove(); if (!this.on) return; this.seat('words', 'alert'); seat.classList.add('hit'); setTimeout(() => seat.classList.remove('hit'), 900); seat.lastChild.textContent = this.t(key); };
  }
  end(now) {
    this.over = true; this.goal = 1; this.loom.head = -1; this.loom.bare = false; this.loom.rip = now ? 1 : 0; this.loom.draw(); this.$('threads').classList.remove('on');
    [...this.$('spoken').children].forEach(s => s.classList.add('in')); this.seats.forEach(s => this.seat(s.id, s.id === 'words' ? 'alert' : 'unsure')); this.found();
    this.$('pearl').classList.add('work'); setTimeout(() => { if (this.on && this.over) { this.$('sStop').hidden = false; this.$('pearl').classList.remove('work'); } }, now ? 0 : 1100);
    this.hush();
  }
  sound() {
    if (this.audio) { this.hush(); return; }
    this.audio = this.track; this.audio.currentTime = 0; this.start(); const go = this.audio.play(); if (go) go.catch(() => this.hush());
    // If the sound has not begun after three seconds, carry on in silence.
    setTimeout(() => { if (this.audio && this.audio.currentTime < .05) this.hush(); }, 3000); this.$('hear').textContent = this.t('sMute');
  }
  hush() { if (this.audio) { this.audio.pause(); this.audio = null; if (this.on && !this.over) this.t0 = performance.now() - this.loom.head / this.loom.n * LEN / .9 * 1000; } this.$('hear').textContent = this.t('sHear'); }
  stop() { this.hush(); this.goal = 0; this.on = false; this.over = false; this.loom.bare = false; this.loom.rip = 1; this.$('threads').classList.remove('on'); this.$('sStop').hidden = true; this.$('pearl').classList.remove('work'); document.querySelectorAll('.fly').forEach(f => f.remove()); }
}
