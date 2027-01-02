// The 3D council on the page itself: drag to look around, choose an agent to meet it.
// It loads when the reader comes near, draws only while it is on screen, and lets go of the graphics chip during a check.
import { murmur } from './loom.js';

export class Hall {
  constructor(o) {
    Object.assign(this, o); const { $ } = this; this.box = $('hallBox'); this.at = null;
    $('hallPick').append(...this.seats.map(s => { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = s.id; b.setAttribute('aria-pressed', 'false'); b.onclick = () => this.meet(this.at === s.id ? null : s.id); return b; }));
    new IntersectionObserver(l => { if (l.at(-1).isIntersecting) this.load(); }, { rootMargin: '500px' }).observe(this.box);
    new IntersectionObserver(l => { this.seen = l.at(-1).isIntersecting; this.turn(); }, { threshold: .05 }).observe(this.box);
    document.addEventListener('visibilitychange', () => this.turn());
    let x = null; const box = this.box; box.addEventListener('pointerdown', e => { x = e.clientX; box.setPointerCapture(e.pointerId); box.classList.add('held'); });
    box.addEventListener('pointermove', e => { if (x == null || !this.m) return; this.m.spin += (e.clientX - x) * .006; x = e.clientX; if (this.at) this.meet(null); });
    for (const k of ['pointerup', 'pointercancel']) box.addEventListener(k, () => { x = null; box.classList.remove('held'); });
  }
  allowed() { const c = document.documentElement.classList; return !this.still() && !c.contains('a-images') && !c.contains('a-simple'); }
  async load() {
    if (this.m || this.busy || this.off || !this.allowed()) return; this.busy = true;
    try {
      const { Majlis } = await import('./majlis.js'); if (this.off) return;
      const m = new Majlis(this.$('hallCv'), () => { this.off = true; this.drop(); }, this.box);
      m.loom.cols = Array.from({ length: m.loom.n = 220 }, murmur); m.loom.w = Math.ceil(1500 / 220); m.loom.draw(); m.tex.needsUpdate = true; m.progress(1); for (const s of this.seats) m.set(s.id, 'calm');
      await m.warm(); this.m = m; this.box.classList.add('on'); if (this.at) m.focus(this.at); this.turn();
    } catch (e) { console.warn('3D view is not available', e); this.off = true; } finally { this.busy = false; }
  }
  turn() { if (!this.m) return; if (this.seen && !document.hidden && this.$('stage').hidden && this.allowed()) { if (!this.m.run) this.m.start(); } else this.m.run = false; }
  meet(id) {
    if (this.m && this.at) this.m.set(this.at, 'calm'); this.at = id; if (this.m) id ? this.m.focus(id) : this.m.overview(); this.words();
  }
  words() {
    for (const b of this.$('hallPick').children) { b.textContent = this.t(b.dataset.id); b.setAttribute('aria-pressed', b.dataset.id === this.at); }
    this.box.parentNode.classList.toggle('met', !!this.at); const s = this.seats.find(s => s.id === this.at); this.$('hallCard').hidden = !s; if (s) { this.big(this.$('hallName'), this.t(s.id)); this.$('hallSay').textContent = this.t(s.q); }
  }
  // A check has its own full-screen council, so this one gives its memory back.
  drop() { if (!this.m) return; this.m.stop(); this.m = null; this.box.classList.remove('on'); const old = this.$('hallCv'), c = old.cloneNode(); old.replaceWith(c); }
}
