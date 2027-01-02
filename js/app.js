import { SEATS, gate, prepare, breath, place, machine, twinTest, dialect, words, caught, clock } from './experts.js';
import { decide } from './judge.js';
import { Forward, shared, install } from './forward.js';
import { load, embed, transcribe, decode } from './engine.js';
import { JUDGE_URL, MAX_SECONDS, SAMPLE } from './config.js';
import { TEST } from './probe.js';
import { t, big, lang, setLang } from './i18n.js';
import { Loom, murmur } from './loom.js';
import { Scene } from './scene.js';
import { scene as demo } from './robots.js';
import { Show } from './show.js';
import { Hall } from './hall.js';
import { Journey } from './journey.js';
import { seal, code } from './seal.js';
import { Scales } from './scales.js';
import { picture, mouth, lips, seek } from './lips.js';
import { PLACES, sun } from './sun.js';

const $ = id => document.getElementById(id), all = q => [...document.querySelectorAll(q)], root = document.documentElement, body = document.body;
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const keep = (k, v) => { try { localStorage.setItem('ramsa-' + k, v); } catch { /* private mode */ } }, kept = k => { try { return localStorage.getItem('ramsa-' + k); } catch { return null; } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
let status = ['privacy'], last = null, url, stopAt = 0, mode = 'rest', progress = 0;
const say = (...k) => { status = k; $('status').textContent = t(...k); $('stageStatus').textContent = t(...k); };

// The agents hang from the weave like tassels.
const drop = [10, 24, 36, 44, 44, 36, 24, 10];
SEATS.forEach((s, i) => {
  const li = el('li'), L = drop[i]; li.id = 'seat-' + s.id;
  li.innerHTML = `<svg viewBox="0 0 44 ${L + 62}" height="${L + 62}" aria-hidden="true"><path d="M22 0V${L}" stroke-width="3"/><path d="M22 ${L}l11 12-11 12-11-12z"/><path d="M22 ${L + 6}l5 6-5 6-5-6z" fill="#02183c" stroke="none"/><path d="M12 ${L + 26}h20" stroke-width="4"/>${[13, 17.5, 22, 26.5, 31].map((x, j) => `<path d="M${x} ${L + 28}v${[26, 31, 33, 30, 27][j]}" stroke-width="2.600"/>`).join('')}</svg>`;
  li.append(el('b'), el('small')); $('seats').append(li);
  if (i === 3) { const p = el('li', null, 'pearl'); p.id = 'pearl'; p.append(el('i')); $('seats').append(p); }
  const d = el('div', null, s.weight), v = el('canvas'); v.setAttribute('aria-hidden', 'true'); d.append(v, el('dt'), el('dd', null, 'w'), el('dd'), el('dd')); d.id = 'role-' + s.id; $('roles').append(d);
});
const seat = (id, state) => { const li = $('seat-' + id); li.className = state || ''; li.lastChild.textContent = state ? t(state) : ''; };

// Words
function paint() {
  root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr'; document.title = t('title');
  all('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); }); all('[data-l]').forEach(e => e.setAttribute('aria-label', t(e.dataset.l))); all('[data-h]').forEach(e => big(e, t(e.dataset.h)));
  { const y = new Date().getFullYear(); $('copy').textContent = t('copy', y > 2027 ? `2027–${y}` : 2027); } $('lang').lang = lang === 'ar' ? 'en' : 'ar'; $('pearl').firstChild.textContent = t('judge'); if (recorder) $('rec').textContent = t('stop');
  for (const s of SEATS) { big($('seat-' + s.id).children[1], t(s.id)); seat(s.id, $('seat-' + s.id).className); const [, a, w, b, c] = $('role-' + s.id).children, K = s.id[0].toUpperCase() + s.id.slice(1); big(a, t(s.id)); w.textContent = t(s.weight); b.textContent = t('a' + K); c.textContent = t('b' + K); }
  $('numbers').replaceChildren(...(TEST ? [[TEST.caught, t('nCaught', TEST.fake)], [TEST.cleared, t('nCleared', TEST.real)], [TEST.wrong, t('nFalse')], [TEST.unsure, t('nUnsure')]].map(([v, x]) => { const d = el('div'); d.append(el('b', Math.round(v * 100) + '%'), el('span', x)); return d; }) : []));
  hall.words(); scales.weigh(); for (const o of $('sunPlace').options) o.textContent = t('at_' + o.value); scene.words(); say(...status); tiles(); if (last) show(false);
}
$('lang').onclick = () => { setLang(lang === 'ar' ? 'en' : 'ar'); keep('lang', lang); speechSynthesis?.cancel(); paint(); };

// Looms
const loom = new Loom($('loom')), cloth = new Loom($('cloth')), hem = new Loom($('hem'));
const swell = { x: .5, k: 0 }; let live = null, tick = 0;
const fill = l => { while (l.cols.length < l.n) l.push(murmur()); l.from = 0; };
const still = () => root.classList.contains('a-motion') || matchMedia('(prefers-reduced-motion:reduce)').matches;
$('loom').onpointermove = e => { const b = $('loom').getBoundingClientRect(); swell.x = (e.clientX - b.left) / b.width; swell.k = 1; };
const scene = new Scene({ $, t, big, seat, loom, still, seats: SEATS, setMode: m => { mode = m; }, src: SAMPLE });
const show3d = new Show({ $, t, big, still, questions: Object.fromEntries(SEATS.map(s => [s.id, s.q])) });
const hall = new Hall({ $, t, big, still, seats: SEATS }); show3d.before = () => hall.drop();
const scales = new Scales({ $, t, big });
const journey = new Journey({ $, all, still, loom, cloth, active: () => mode === 'scene' ? scene.over : false });
const forward = new Forward({ $, still });
const demos = SEATS.map(s => ({ id: s.id, cv: $('role-' + s.id).firstChild }));
function frame(ms) {
  requestAnimationFrame(frame);
  if (ms - tick < 33) return; tick = ms;
  if (mode === 'scene') scene.step(ms);
  journey.step(ms); forward.step(ms);
  for (const d of demos) { const r = d.cv.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight && r.width && (!still() || !d.once)) { demo(d.id, d.cv, still() ? 2600 : ms); d.once = true; } }
  const b = $('loom').getBoundingClientRect();
  if (b.bottom > 0 && b.top < innerHeight) {
    if (mode === 'rest' && !still()) { loom.push(murmur()); swell.k *= .93; loom.draw(swell); }
    if (mode === 'live' && live) { live.getFloatTimeDomainData(live.wave); let e = 0, z = 0; for (let i = 1; i < live.wave.length; i++) { e += live.wave[i] ** 2; if (live.wave[i] * live.wave[i - 1] < 0) z++; } const p = 10 * Math.log10(e / live.wave.length + 1e-9); loom.push({ a: Math.max(0, Math.min(1, (p + 52) / 36)), n: z / live.wave.length > .16 ? 1 : 0 }); loom.draw(); }
    if (mode === 'check') { const to = progress * loom.n; loom.head += (to - loom.head) * .08; loom.draw(); }
  }
  if (!$('result').hidden && !$('player').paused) { cloth.head = $('player').currentTime / cloth.secs * cloth.n; cloth.draw(); }
}
function resize() {
  if (mode === 'scene') scene.resize();
  for (const l of [loom, hem]) { if (l === loom && mode === 'scene') continue; const head = l.head / l.n; l.size(); if (mode === 'rest' || l === hem) { l.cols = []; fill(l); } else if (l.m) { l.fit(l.m, l.secs); l.head = head * l.n; } l.draw(); }
  if (last && !$('result').hidden) spread();
  journey.route();
}
let width = innerWidth; addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; resize(); } });

async function check(blob, name) {
  if (body.classList.contains('busy')) return;
  scene.stop();
  body.classList.add('busy'); $('result').hidden = true; last = null; for (const b of ['rec', 'file', 'sample']) $(b).disabled = true;
  SEATS.forEach(s => seat(s.id)); $('player').pause();
  const fail = k => Object.assign(new Error(k), { key: k });
  try {
    say('reading'); let clip;
    try { clip = await decode(blob); } catch { throw fail('eFile'); }
    const whole = clip.x.length / 16000, x = clip.x.slice(0, MAX_SECONDS * 16000);
    if (whole < 1) throw fail('eShort');
    const m = prepare(x), g = gate(m), c = {};
    if (!g.usable) throw fail('eSilent');
    Object.assign(loom, { m, secs: x.length / 16000 }); loom.fit(m, loom.secs); loom.head = 0; progress = .06; mode = 'check'; loom.draw();
    $('loom').scrollIntoView({ block: 'center' });
    // The model loads while the first two agents, who do not need it, are at work.
    let got = null; const model = load((a, b) => { got = [a, b]; }); model.catch(() => {});
    await show3d.open(m, loom.secs);
    const run = async (id, work) => { seat(id, 'work'); show3d.focus(id); show3d.progress(progress); await show3d.beat(950, 450); c[id] = await work(); seat(id, c[id].state); show3d.found(id, c[id]); show3d.progress(progress + .05); await show3d.beat(1250, 0); };
    await run('breath', () => breath(m)); progress = .12; await run('place', () => place(m)); progress = .18;
    const pic = await picture(blob);
    if (pic) {
      say('watching'); await run('lips', async () => { try { const from = Math.max(0, Math.min(.2, pic.duration - 4)); return lips(await mouth(pic, from), x, from); } catch (e) { console.warn(e); return { state: 'off', lean: 0, line: ['lipsFail'], points: [] }; } });
      await run('sun', async () => ({ state: 'unsure', lean: 0, line: ['sunAsk'], points: [] }));
    } else for (const id of ['lips', 'sun']) { c[id] = { state: 'off', lean: 0, line: ['needVideo'], points: [] }; seat(id, 'off'); }
    say('preparing'); let ready = false; model.then(() => { ready = true; }, () => { ready = true; }); await sleep(60);
    if (!ready) show3d.wide(); while (!ready) { if (got) { progress = .18 + .3 * got[0] / got[1]; show3d.progress(progress); say('download', Math.round(got[0] / 1e6), Math.round(got[1] / 1e6)); } await sleep(200); } await model;
    progress = .5; say('hearing'); await run('machine', async () => machine(await embed(x)));
    progress = .66; say('twinning'); await run('twin', () => twinTest(x, embed, c.machine.segs[0]));
    progress = .8; say('writing'); seat('words', 'work'); seat('dialect', 'work'); show3d.focus('words'); show3d.progress(.9); await show3d.beat(700, 60);
    show3d.rest(true); let text = '', tongue = 'ar'; try { ({ text, tongue } = await transcribe(x)); } catch (e) { console.warn(e); } show3d.rest(false);
    c.words = words(text, tongue); seat('words', c.words.state); show3d.found('words', c.words); await show3d.beat(1700, 0); await run('dialect', () => dialect(text, tongue));
    progress = .97; say('weighing'); $('pearl').classList.add('work'); show3d.judge();
    const remote = JUDGE_URL && await consent(), [r] = await Promise.all([decide({ gate: g, council: c, seconds: whole, text }, remote, t, lang), show3d.beat(2300, 900)]);
    progress = 1; await sleep(350); loom.head = -1; mode = 'done'; loom.draw();
    last = { pic, r, c, g, m, x, text, name, hash: clip.hash, whole, at: new Date() };
    if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(blob); $('player').src = url;
    say('done'); const torn = marks().filter(p => p.text !== 'pBreath'); await show3d.verdict(r, torn); show(true); await show3d.leave(); journey.tear(); hall.load();
  } catch (e) { console.error(e); show3d.close(); say(e.key || 'eNet'); SEATS.forEach(s => seat(s.id)); mode = 'rest'; loom.head = -1; }
  finally { body.classList.remove('busy'); for (const b of ['rec', 'file', 'sample']) $(b).disabled = false; $('pearl').classList.remove('work'); }
}
const consent = () => new Promise(done => { const d = $('consent'), old = sessionStorage.ramsaText; if (old) return done(old === '1'); d.returnValue = '0'; d.showModal(); d.onclose = () => { sessionStorage.ramsaText = d.returnValue; done(d.returnValue === '1'); }; });
all('#consent button').forEach(b => { b.onclick = () => $('consent').close(b.value); });

const marks = () => SEATS.flatMap(s => last.c[s.id].state === 'calm' ? [] : last.c[s.id].points.map(p => ({ ...p, to: Math.min(p.to, last.x.length / 16000), who: s.id }))).sort((a, b) => a.from - b.from);
function spread() { cloth.size(); cloth.secs = last.x.length / 16000; cloth.fit(last.m, cloth.secs, marks().filter(p => p.text !== 'pBreath')); cloth.draw(); }
const reason = r => (r.scam ? t('about', t(r.voice)) + ' ' : '') + (typeof r.why === 'string' ? r.why : r.why.map(w => t(...w)).join(' '));
const play = (from, to) => { stopAt = to; $('player').currentTime = from; $('player').play(); };

function show(fresh) {
  const { r, c, text, name, hash, whole, at } = last;
  $('result').hidden = false; $('box').className = 'verdict ' + r.tone; big($('verdict'), t(r.title)); $('why').textContent = reason(r); $('act').textContent = t(r.act);
  $('by').textContent = [t(r.by === 'ai' ? 'byAI' : 'byRules'), r.note && t(r.note), whole > MAX_SECONDS && t('cut', MAX_SECONDS)].filter(Boolean).join(' ');
  const list = marks(); $('cloth').setAttribute('aria-label', t('woven'));
  $('moments').replaceChildren(...(list.length ? list.map(p => { const li = el('li'), b = el('button'); b.append(el('b', t('listen', clock(p.from), clock(p.to))), el('span', t(p.text)), el('small', t('by', t(p.who)))); b.onclick = () => play(p.from, p.to); li.append(b); return li; }) : [el('li', t('noMarks'))]));
  $('said').replaceChildren(...SEATS.map(s => { const d = el('div'), h = el('div'), n = el('h3'); big(n, t(s.id)); h.append(n, el('em', t(c[s.id].state), c[s.id].state)); d.append(h, el('p', t(...c[s.id].line))); return d; }));
  const hot = caught(text, c.dialect.tongue); $('text').lang = c.dialect.tongue || 'ar'; $('text').replaceChildren(...(text ? text.split(/\s+/).flatMap(w => [hot(w) ? el('mark', w) : w, ' ']) : [t('noText')]));
  $('twinBox').hidden = !c.twin.copy; $('player').classList.toggle('pic', !!last.pic); $('sunBox').hidden = !last.pic; if (fresh && last.pic) sunStart();
  seal($('seal'), hash); $('sealNo').textContent = code(hash); $('stamp').textContent = t('stamp', t(name), clock(whole), at.toLocaleString(lang === 'ar' ? 'ar-AE' : 'en-AE', { dateStyle: 'medium', timeStyle: 'short' }), hash);
  if (last.pic) { const q = c.sun; $('sunSay').className = q.state; $('sunSay').textContent = q.up == null ? '' : t(...q.line); sunDraw(); }
  cloth.rip = fresh && !still() ? 0 : 1; spread(); journey.route();
  if (fresh) { $('box').classList.add('reveal'); $('result').focus({ preventScroll: true }); $('result').scrollIntoView({ behavior: 'instant' }); if (kept('aSpeak') === '1') read(); }
}
$('cloth').onclick = e => { if (!last) return; const b = $('cloth').getBoundingClientRect(); stopAt = 0; $('player').currentTime = (e.clientX - b.left) / b.width * cloth.secs; $('player').play(); };
$('player').ontimeupdate = () => { if (stopAt && $('player').currentTime >= stopAt) { $('player').pause(); stopAt = 0; } };
$('player').onseeked = () => { if (last) { cloth.head = $('player').currentTime / cloth.secs * cloth.n; cloth.draw(); } };
$('player').onended = () => { cloth.head = -1; cloth.draw(); };

// The Sun agent needs three marks on one frame, and the place and time the video claims.
const SUNKEYS = ['sunTop', 'sunFoot', 'sunTip']; let spots = [], aim = { x: .5, y: .5 };
$('sunPlace').replaceChildren(...Object.keys(PLACES).map(k => { const o = el('option'); o.value = k; return o; }));
function sunDraw() {
  const cv = $('sunCv'), v = last?.pic; if (!v) return; cv.width = Math.min(960, v.videoWidth); cv.height = Math.round(cv.width * v.videoHeight / v.videoWidth); const g = cv.getContext('2d'), q = cv.width / 480; g.drawImage(v, 0, 0, cv.width, cv.height); g.lineWidth = 4 * q; g.lineCap = 'round';
  const P = spots.map(s => [s.x * cv.width, s.y * cv.height]); for (const [a, b, c] of [[0, 1, '#fff3dc'], [1, 2, '#ff3b57']]) if (P[b]) { g.strokeStyle = c; g.beginPath(); g.moveTo(...P[a]); g.lineTo(...P[b]); g.stroke(); }
  P.forEach(([x, y], i) => { g.fillStyle = ['#2fd0c0', '#ffb02e', '#ff3b57'][i]; g.strokeStyle = '#02183c'; g.lineWidth = 2 * q; g.beginPath(); g.moveTo(x, y - 9 * q); g.lineTo(x + 8 * q, y); g.lineTo(x, y + 9 * q); g.lineTo(x - 8 * q, y); g.closePath(); g.fill(); g.stroke(); });
  if (document.activeElement === cv && spots.length < 3) { const x = aim.x * cv.width, y = aim.y * cv.height; g.strokeStyle = '#2fd0c0'; g.lineWidth = 2 * q; g.beginPath(); g.moveTo(x - 14 * q, y); g.lineTo(x + 14 * q, y); g.moveTo(x, y - 14 * q); g.lineTo(x, y + 14 * q); g.stroke(); }
  $('sunStep').textContent = t(SUNKEYS[spots.length] || 'sunReady'); $('sunGo').disabled = spots.length < 3 || !$('sunTime').value;
}
function sunStart() { spots = []; $('sunSay').textContent = ''; $('sunSay').className = ''; $('sunAt').max = Math.max(.1, last.pic.duration - .1); $('sunAt').value = 0; seek(last.pic, 0).then(sunDraw, sunDraw); }
const mark = p => { if (spots.length < 3) { spots.push(p); sunDraw(); } };
$('sunCv').onclick = e => { const b = $('sunCv').getBoundingClientRect(); mark({ x: (e.clientX - b.left) / b.width, y: (e.clientY - b.top) / b.height }); };
$('sunCv').onfocus = $('sunCv').onblur = sunDraw; $('sunTime').oninput = sunDraw;
$('sunCv').onkeydown = e => { const d = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, -.02], ArrowDown: [0, .02] }[e.key]; if (d) { e.preventDefault(); aim = { x: Math.max(0, Math.min(1, aim.x + d[0])), y: Math.max(0, Math.min(1, aim.y + d[1])) }; sunDraw(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mark({ ...aim }); } };
$('sunAt').oninput = () => { spots = []; seek(last.pic, +$('sunAt').value).then(sunDraw, () => {}); };
$('sunClear').onclick = () => { spots = []; sunDraw(); };
$('sunGo').onclick = () => { const v = last.pic, r = last.c.sun = sun({ place: $('sunPlace').value, local: $('sunTime').value, marks: spots.map(s => ({ x: s.x * v.videoWidth, y: s.y * v.videoHeight })) }); seat('sun', r.state); show(false); };
let ear; const hear = a => { ear?.close(); $('player').pause(); ear = new AudioContext(); let top = 0; for (const v of a) top = Math.max(top, Math.abs(v)); const b = ear.createBuffer(1, a.length, 16000); b.copyToChannel(Float32Array.from(a, v => v / (top || 1) * .8), 0); const s = ear.createBufferSource(); s.buffer = b; s.connect(ear.destination); s.start(); };
$('twinA').onclick = () => hear(last.x.slice(0, 64000)); $('twinB').onclick = () => hear(last.c.twin.copy);

function read() {
  if (!last || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance([t(last.r.title), reason(last.r), t(last.r.act), t('safe')].join('. '));
  u.lang = lang === 'ar' ? 'ar-SA' : 'en-GB'; u.voice = speechSynthesis.getVoices().find(v => v.lang.startsWith(lang)) || null; u.rate = .92; speechSynthesis.speak(u);
}
$('read').onclick = read; $('print').onclick = () => window.print();
$('again').onclick = () => { speechSynthesis?.cancel(); $('player').pause(); $('result').hidden = true; journey.route(); last = null; mode = 'rest'; loom.head = -1; SEATS.forEach(s => seat(s.id)); say('privacy'); $('hero').scrollIntoView(); $('file').focus({ preventScroll: true }); };
$('file').onchange = e => { const f = e.target.files[0]; if (f) check(f, f.name); e.target.value = ''; };
if (SAMPLE) { $('sample').hidden = false; $('sample').onclick = async () => { try { check(await (await fetch(SAMPLE)).blob(), 'sampleName'); } catch { say('eNet'); } }; }
for (const k of ['dragover', 'drop']) addEventListener(k, e => { e.preventDefault(); if (k === 'drop' && e.dataTransfer.files[0]) check(e.dataTransfer.files[0], e.dataTransfer.files[0].name); });

let recorder;
$('rec').onclick = async () => {
  if (recorder) return recorder.stop();
  scene.stop();
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { noiseSuppression: false, echoCancellation: false, autoGainControl: false } }), parts = [], t0 = Date.now();
    const ctx = new AudioContext(); live = ctx.createAnalyser(); live.fftSize = 1024; live.wave = new Float32Array(1024); ctx.createMediaStreamSource(stream).connect(live);
    $('result').hidden = true; last = null; SEATS.forEach(s => seat(s.id)); loom.head = -1; loom.cols = Array.from({ length: loom.n }, () => ({ a: 0, n: 0 })); mode = 'live';
    recorder = new MediaRecorder(stream); recorder.ondataavailable = e => parts.push(e.data);
    const timer = setInterval(() => { const s = (Date.now() - t0) / 1000; $('status').textContent = t('recording', clock(s)); if (s > MAX_SECONDS) recorder?.stop(); }, 1000);
    recorder.onstop = () => { clearInterval(timer); ctx.close(); live = null; stream.getTracks().forEach(k => k.stop()); const b = new Blob(parts, { type: recorder.mimeType }); recorder = null; $('rec').textContent = t('rec'); $('rec').setAttribute('aria-pressed', 'false'); check(b, 'recorded'); };
    recorder.start(); $('rec').textContent = t('stop'); $('rec').setAttribute('aria-pressed', 'true'); say('recording', '0:00');
  } catch { recorder = null; live = null; mode = 'rest'; say('eMic'); }
};

// Access menu. Every choice stays on this device.
const ICON = { aSize: 'M3 19L9 5l6 14M5 14h8M16 19l3-7 3 7M17 17h4', aContrast: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 3v18M12 7h5M12 12h8M12 17h5', aSpace: 'M3 5v14M21 5v14M7 12h10M10 9l-3 3 3 3M14 9l3 3-3 3', aLine: 'M5 4v16M2 7l3-3 3 3M2 17l3 3 3-3M12 6h9M12 12h9M12 18h9', aFont: 'M3 5c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-7 0-9 2-2-2-5-3-9-2zM12 7v14', aLinks: 'M10 14a4 4 0 005.700 0l3-3a4 4 0 00-5.700-5.700l-1 1M14 10a4 4 0 00-5.700 0l-3 3a4 4 0 005.700 5.700l1-1', aMotion: 'M12 3a9 9 0 100 18 9 9 0 000-18zM10 9v6M14 9v6', aImages: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M3 3l18 18', aCursor: 'M5 3l14 10-7 1-3 7z', aGray: 'M12 3s6 7 6 11a6 6 0 01-12 0c0-4 6-11 6-11zM12 3v17', aSpeak: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 010 6M18.500 6.500a8 8 0 010 11', aSimple: 'M4 6h16M4 12h10M4 18h6' };
const SIZES = [1, 1.15, 1.3, 1.5];
function tiles() {
  const box = $('tiles'); if (!box.children.length) for (const k in ICON) { const b = el('button'); b.dataset.k = k; b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`; b.append(el('span'), el('small')); b.onclick = () => { const v = +kept(k) || 0; set(k, k === 'aSize' ? (v + 1) % SIZES.length : v ? 0 : 1); }; box.append(b); }
  for (const b of box.children) { const v = state[b.dataset.k] || 0; b.children[1].textContent = t(b.dataset.k); b.children[2].textContent = v ? b.dataset.k === 'aSize' ? t('level', v) : t('on') : ''; b.setAttribute('aria-pressed', !!v); }
}
const state = {};
function set(k, v, quiet) {
  state[k] = v; if (!quiet) keep(k, v);
  if (k === 'aSize') root.style.setProperty('--k', SIZES[v] || 1); else root.classList.toggle('a-' + k.slice(1).toLowerCase(), !!v);
  if (k === 'aMotion') root.classList.contains('a-motion') && loom.draw();
  if (!quiet) { tiles(); if (k === 'aImages') resize(); }
}
const openAccess = () => { $('access').open ? $('access').close() : $('access').showModal(); };
$('ease').onclick = openAccess; all('.x').forEach(b => { b.onclick = () => b.closest('dialog').close(); });
$('access').onclick = e => { if (e.target === $('access')) { const b = $('access').getBoundingClientRect(); if (e.clientX < b.left || e.clientX > b.right) $('access').close(); } };
$('reset').onclick = () => Object.keys(ICON).forEach(k => set(k, 0));
addEventListener('keydown', e => { if (e.altKey && e.code === 'KeyA') { e.preventDefault(); openAccess(); } });

for (const k in ICON) set(k, +kept(k) || 0, true);
setLang(kept('lang') || 'ar'); paint(); resize(); requestAnimationFrame(frame); install($('install')); shared(check); addEventListener('load', () => journey.route());
scene.prepare();
(() => new IntersectionObserver((list, me) => { if (list.some(e => e.isIntersecting) && mode === 'rest') { me.disconnect(); scene.start(); } }, { threshold: .25 }).observe($('scene')))();

// Get the 3D council ready once the visitor shows interest, or when the opening scene has finished.
for (const e of ['pointerenter', 'focusin', 'touchstart']) $('controls').addEventListener(e, () => show3d.prepare(), { once: true, passive: true });

// Threads of a stolen voice weave its copy when the picture comes into view.
{
  const box = $('steal'), c = ['#2fd0c0', '#d2213c', '#ffb02e', '#fff3dc', '#d2213c', '#2fd0c0', '#ffb02e'];
  box.lastChild.innerHTML = c.map((k, i) => { const a = (i - 3) * 30, b = (i % 2 ? 1 : -1) * (26 + i * 7); return `<path pathLength="100" stroke="${k}" style="--i:${i}" d="M274 152C360 ${152 + a} 420 ${150 + a + b} 496 ${150 + b}S640 ${150 - a * .7} 717 147"/>`; }).join('');
  new IntersectionObserver((list, me) => { if (list.some(e => e.isIntersecting)) { me.disconnect(); box.classList.add('go'); } }, { threshold: .5 }).observe(box);
}

// The measured numbers count up when they come into view.
new IntersectionObserver((list, me) => { for (const e of list) if (e.isIntersecting && !still()) { me.disconnect(); all('#numbers b').forEach(b => { const to = parseInt(b.textContent), t0 = performance.now(); const go = n => { const k = Math.min(1, (n - t0) / 1100); b.textContent = Math.round(to * (1 - (1 - k) ** 3)) + '%'; if (k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); }); } }, { threshold: .4 }).observe($('numbers'));
