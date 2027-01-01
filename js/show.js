// Runs the 3D council beside the real check. If it cannot open, every method quietly does nothing and the flat view carries on.
const sleep = ms => new Promise(r => setTimeout(r, ms));
export class Show {
  constructor(o) { Object.assign(this, o); this.$('stSkip').onclick = () => this.close(); addEventListener('keydown', e => { if (this.m && e.key === 'Escape') this.close(); }); }
  allowed() { const c = document.documentElement.classList; return !this.still() && !c.contains('a-images') && !c.contains('a-simple'); }
  // Builds the scene early and out of sight, so it can open at once.
  prepare() {
    if (this.next || this.m || !this.allowed()) return this.next;
    return this.next = (async () => { const { Majlis } = await import('./majlis.js'), m = new Majlis(this.$('stageCv'), () => this.close()); await m.warm(); return m; })().catch(e => { console.warn('3D view is not available', e); this.next = null; return null; });
  }
  async open(voice, seconds) {
    if (!this.allowed()) return;
    const host = this.$('stage'); host.hidden = false; host.className = ''; document.body.style.overflow = 'hidden'; this.skipped = false; this.card(this.t('stOpen'), ''); this.$('stSkip').focus({ preventScroll: true });
    const m = await Promise.race([this.prepare(), sleep(9000)]);
    if (!m || this.skipped) { this.close(); return; }
    this.next = null; this.m = m; m.fit(); m.voice(voice, seconds); m.start(); await sleep(1700);
  }
  card(title, line, state = '') { const c = this.$('stageCard'); this.big(this.$('stName'), title); this.$('stLine').textContent = line; c.className = ''; void c.offsetWidth; c.className = 'in ' + state; }
  focus(id) { if (!this.m) return; this.m.focus(id); this.card(this.t(id), this.t(this.questions[id])); }
  found(id, r) { if (!this.m) return; this.m.set(id, r.state); this.card(this.t(id), this.t(...r.line), r.state); }
  wide() { if (this.m) { this.m.overview(); this.card(this.t('stOpen'), ''); } }
  rest(on) { if (this.m) this.m.gap = on ? 80 : 30; }
  progress(p) { this.m?.progress(p); }
  judge() { if (this.m) { this.m.progress(1); this.m.judge(); this.card(this.t('stJudge'), this.t('stJudgeP')); } }
  beat(show, flat) { return sleep(this.m ? show : flat); }
  async verdict(r, cuts) { if (!this.m) return; this.m.verdict(r.tone, cuts); this.card(this.t(r.title), '', r.tone); await sleep(2100); if (this.m) { this.$('stage').className = 'wipe ' + r.tone; await sleep(620); } }
  async leave() { if (!this.m) return; const s = this.$('stage'); this.stop(); s.classList.add('gone'); await sleep(520); s.hidden = true; }
  stop() { this.m?.stop(); this.m = null; document.body.style.overflow = ''; const old = this.$('stageCv'), c = old.cloneNode(); old.replaceWith(c); setTimeout(() => this.prepare(), 4000); }
  close() { this.skipped = true; this.$('stage').hidden = true; if (this.m) this.stop(); document.body.style.overflow = ''; }
}
