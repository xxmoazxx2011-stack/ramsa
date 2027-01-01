// Runs the 3D council beside the real check. If it cannot open, every method quietly does nothing and the flat view carries on.
const sleep = ms => new Promise(r => setTimeout(r, ms));
export class Show {
  constructor(o) { Object.assign(this, o); this.$('stSkip').onclick = () => this.close(); addEventListener('keydown', e => { if (this.m && e.key === 'Escape') this.close(); }); }
  async open(voice, seconds) {
    const plain = document.documentElement.classList; this.m = null;
    if (this.still() || plain.contains('a-images') || plain.contains('a-simple')) return;
    try {
      const { Majlis } = await import('./majlis.js'); const host = this.$('stage'); host.hidden = false; host.className = ''; document.body.style.overflow = 'hidden';
      this.m = new Majlis(this.$('stageCv'), () => this.close()); this.m.voice(voice, seconds); this.m.start(); this.card(this.t('stOpen'), ''); this.$('stSkip').focus({ preventScroll: true }); await sleep(1700);
    } catch (e) { console.warn('3D view is not available', e); this.close(); }
  }
  card(title, line, state = '') { const c = this.$('stageCard'); this.big(this.$('stName'), title); this.$('stLine').textContent = line; c.className = ''; void c.offsetWidth; c.className = 'in ' + state; }
  focus(id) { if (!this.m) return; this.m.focus(id); this.card(this.t(id), this.t(this.questions[id])); }
  found(id, r) { if (!this.m) return; this.m.set(id, r.state); this.card(this.t(id), this.t(...r.line), r.state); }
  wide() { if (this.m) { this.m.overview(); this.card(this.t('stOpen'), ''); } }
  progress(p) { this.m?.progress(p); }
  judge() { if (this.m) { this.m.progress(1); this.m.judge(); this.card(this.t('stJudge'), this.t('stJudgeP')); } }
  beat(show, flat) { return sleep(this.m ? show : flat); }
  async verdict(r, cuts) { if (!this.m) return; this.m.verdict(r.tone, cuts); this.card(this.t(r.title), '', r.tone); await sleep(2100); if (this.m) { this.$('stage').className = 'wipe ' + r.tone; await sleep(620); } }
  async leave() { if (!this.m) return; const s = this.$('stage'); this.stop(); s.classList.add('gone'); await sleep(520); s.hidden = true; }
  stop() { this.m?.stop(); this.m = null; document.body.style.overflow = ''; const old = this.$('stageCv'), c = old.cloneNode(); old.replaceWith(c); }
  close() { this.$('stage').hidden = true; if (this.m) this.stop(); document.body.style.overflow = ''; }
}
