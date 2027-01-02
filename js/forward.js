// The proposed forwarding service, shown as a short chat, and the share button that works today on Android.
import { solo } from './robots.js';
const AT = [400, 1500, 3600, 5200, 6900];

export class Forward {
  constructor(o) {
    Object.assign(this, o); this.timers = []; this.state = 'idle'; this.cv = this.$('waBot'); this.cv.width = 640; this.cv.height = 680;
    const bars = Array.from({ length: 30 }, (_, i) => { const b = document.createElement('i'); b.style.height = 18 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * .6)) * 82 + '%'; return b; }); this.$('waBars').append(...bars);
    this.$('waAgain').onclick = () => this.play();
    new IntersectionObserver((l, me) => { if (l.at(-1).isIntersecting) { me.disconnect(); this.play(); } }, { threshold: .35 }).observe(this.$('phone'));
  }
  play() {
    this.timers.forEach(clearTimeout); const p = this.$('phone'); p.dataset.step = 0; this.state = 'idle';
    const go = n => { p.dataset.step = n; this.state = n < 2 ? 'idle' : n === 2 ? 'work' : 'alert'; };
    if (this.still()) { go(5); return; }
    this.timers = AT.map((ms, i) => setTimeout(() => go(i + 1), ms));
  }
  step(ms) { const r = this.cv.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight && r.width) solo('words', this.cv, this.still() ? 2600 : ms, this.state); }
}

// A file that another app shared with the installed site.
export async function shared(check) {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('sw.js').catch(() => {});
  if (!new URLSearchParams(location.search).has('shared')) return;
  history.replaceState(null, '', location.pathname);
  try { const box = await caches.open('shared'), r = await box.match('clip'); if (!r) return; await box.delete('clip'); const b = await r.blob(); check(b, decodeURIComponent(r.headers.get('x-name') || '') || 'sharedName'); } catch (e) { console.warn(e); }
}

// Browsers that allow it offer to add the site to the phone.
export function install(button) {
  let ask = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; button.hidden = false; });
  button.onclick = async () => { if (!ask) return; ask.prompt(); await ask.userChoice; ask = null; button.hidden = true; };
}
