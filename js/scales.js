// The scales: the visitor moves the evidence and the site's own judge (judge.js) answers, so the rules can be tried instead of read.
import { rules } from './judge.js';
export class Scales {
  constructor({ $, t, big }) { Object.assign(this, { $, t, big }); for (const i of document.querySelectorAll('#scales input')) i.oninput = () => this.weigh(); }
  weigh() {
    const { $, t } = this, on = id => $(id).checked, p = +$('wP').value / 100, hard = on('wDialect');
    const r = rules({ gate: { usable: true, limited: on('wShort'), why: ['gShort'] }, council: { machine: { p, lean: (p - .5) * 2, line: ['machineAlert'] }, breath: { lean: 0 }, place: on('wDead') ? { lean: .12, state: 'alert', line: ['placeDead'] } : { lean: 0 }, dialect: { mix: hard ? [['gulf', 100]] : [] }, words: { risk: on('wMoney') ? 'high' : 'none' } } });
    const need = hard ? .65 : .45, edge = Math.round(50 + need * 50), at = Math.max(0, Math.min(100, p * 100 + (on('wDead') ? 6 : 0)));
    const b = $('beam'); b.style.setProperty('--a', 100 - edge + '%'); b.style.setProperty('--b', edge + '%'); b.style.setProperty('--at', at + '%'); $('wAt').textContent = Math.round(at); $('wLow').textContent = 100 - edge; $('wHigh').textContent = edge;
    $('wOut').className = r.tone; if (this.was !== r.title + document.documentElement.lang) { this.was = r.title + document.documentElement.lang; this.big($('wOut').firstElementChild, t(r.title)); } $('wWhy').textContent = (r.scam ? t('about', t(r.voice)) + ' ' : '') + t(r.act);
  }
}
