import { SEATS, gate, prepare, breath, place, machine, twinTest, dialect, words, clock } from './experts.js';
import { decide, SAFE } from './judge.js';
import { load, embed, transcribe, decode } from './engine.js';
import { JUDGE_URL, MAX_SECONDS } from './config.js';
import { TEST } from './probe.js';

const $ = id => document.getElementById(id), body = document.body;
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const say = t => { $('status').textContent = t; };
const WORD = { alert: 'وجد ما يستحق الانتباه', calm: 'لا ملاحظات', unsure: 'لا يجزم', off: 'لم يشارك', work: 'يفحص الآن' };

// Seats, in reading order around the arc.
const spots = [[11, 69], [18, 42], [33, 21], [67, 21], [82, 42], [89, 69]].reverse();
SEATS.forEach((s, i) => {
  const li = el('li'); li.id = 'seat-' + s.id; li.style.left = spots[i][0] + '%'; li.style.top = spots[i][1] * .825 + '%';
  li.append(el('i'), el('span', s.name)); $('seats').append(li);
  $('roles').append(Object.assign(el('div')));
  $('roles').lastChild.append(el('dt', s.name), el('dd', s.role));
});
const seat = (id, state) => { const li = $('seat-' + id); li.className = state || ''; li.setAttribute('aria-label', SEATS.find(s => s.id === id).name + (state ? ': ' + WORD[state] : '')); };

if (TEST) {
  const pc = v => Math.round(v * 100) + '%';
  for (const [v, t] of [[pc(TEST.caught), `من ${TEST.fake} مقطعًا مزيفًا في الاختبار كشفها وكيل الآلة`], [pc(TEST.cleared), `من ${TEST.real} مقطعًا حقيقيًا عرف أنها ليست مزيفة`], [pc(TEST.unsure), 'من مقاطع الاختبار قال فيها: لا أجزم']]) {
    const d = el('div'); d.append(el('strong', v), el('span', t)); $('numbers').append(d);
  }
  $('numbers').after(el('p', TEST.note));
}

let url, stopAt = 0, last = null;
const next = () => new Promise(r => setTimeout(r, 30));

async function check(blob, name) {
  if (body.classList.contains('busy')) return;
  body.classList.add('busy'); $('result').hidden = true; $('rec').disabled = true; $('bar').hidden = false; $('bar').value = .02;
  SEATS.forEach(s => seat(s.id)); $('pearl').classList.remove('work');
  try {
    say('نقرأ الملف...');
    let clip;
    try { clip = await decode(blob); } catch { throw new Error('لم نستطع قراءة هذا الملف. جرّب رسالة صوتية أخرى أو صيغة MP3.'); }
    const whole = clip.x.length / 16000, x = clip.x.slice(0, MAX_SECONDS * 16000);
    if (whole < 1) throw new Error('المقطع أقصر من ثانية واحدة.');
    const m = prepare(x), g = gate(m), c = {};
    if (!g.usable) throw new Error('لم نسمع كلامًا في هذا المقطع.');
    seat('breath', 'work'); await next(); c.breath = breath(m); seat('breath', c.breath.state);
    seat('place', 'work'); await next(); c.place = place(m); seat('place', c.place.state);
    say('نجهّز النموذج...');
    await load((a, b) => { $('bar').value = .1 + .4 * a / b; say(`يُنزَّل النموذج مرة واحدة: ${Math.round(a / 1e6)} من ${Math.round(b / 1e6)} ميغابايت`); });
    $('bar').value = .5; say('وكيل الآلة يستمع...'); seat('machine', 'work'); await next();
    c.machine = machine(await embed(x)); seat('machine', c.machine.state);
    $('bar').value = .65; say('وكيل التوأم يصنع النسخة المؤقتة...'); seat('twin', 'work'); await next();
    c.twin = await twinTest(x, embed, c.machine.segs[0]); seat('twin', c.twin.state);
    $('bar').value = .78; say('نكتب ما قيل في الرسالة...'); seat('words', 'work'); seat('dialect', 'work'); await next();
    let text = ''; try { text = await transcribe(x); } catch (e) { console.warn(e); }
    c.dialect = dialect(text); seat('dialect', c.dialect.state); c.words = words(text); seat('words', c.words.state);
    $('bar').value = .93; say('الحَكَم يراجع الأدلة...'); $('pearl').classList.add('work'); await next();
    const remote = JUDGE_URL && (sessionStorage.ok === '1' || (sessionStorage.ok = confirm('هل توافق على إرسال نص الرسالة وملاحظات الوكلاء إلى الحَكَم الذكي؟ لن يُرسل الصوت نفسه.') ? '1' : '0') === '1');
    const r = await decide({ gate: g, council: c, seconds: whole, text }, remote);
    last = { r, c, g, m, text, name, hash: clip.hash, whole, cut: whole > MAX_SECONDS };
    show(last, blob); $('bar').value = 1; say('انتهى الفحص. النتيجة في الأسفل.');
  } catch (e) { console.error(e); say(e.message?.match(/[\u0600-\u06FF]/) ? e.message : 'توقف الفحص. تأكد من اتصالك بالإنترنت، ثم أعد المحاولة.'); SEATS.forEach(s => seat(s.id)); }
  finally { body.classList.remove('busy'); $('rec').disabled = false; $('bar').hidden = true; $('pearl').classList.remove('work'); }
}

function show({ r, c, g, m, text, name, hash, whole, cut }, blob) {
  $('result').hidden = false; $('box').className = 'verdict ' + r.tone;
  $('verdict').textContent = r.title; $('why').textContent = r.why; $('act').textContent = r.act; $('safe').textContent = SAFE;
  $('by').textContent = (r.by === 'ai' ? 'صاغ الحَكَم الذكي هذا الرأي من أدلة الوكلاء.' : 'صدر هذا الرأي بقواعد ثابتة من أدلة الوكلاء.') + (r.note ? ' ' + r.note : '') + (cut ? ` فُحصت أول ${MAX_SECONDS} ثانية فقط.` : '');
  if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(blob); $('player').src = url;
  const secs = Math.min(whole, MAX_SECONDS), N = 120, step = m.level.length / N;
  $('wave').replaceChildren(...Array.from({ length: N }, (_, i) => { let p = -90; for (let k = Math.floor(i * step); k < (i + 1) * step; k++) p = Math.max(p, m.level[k] ?? -90); const b = el('b'); b.style.height = Math.max(2, Math.min(100, (p - m.top + 34) / 36 * 100)) + '%'; return b; }));
  const marks = SEATS.flatMap(s => c[s.id].state === 'calm' ? [] : c[s.id].points.map(p => ({ ...p, who: s.name }))).sort((a, b) => a.from - b.from);
  for (const p of marks) { const u = el('u'); u.style.left = p.from / secs * 100 + '%'; u.style.width = Math.max(.8, (Math.min(p.to, secs) - p.from) / secs * 100) + '%'; $('wave').append(u); }
  $('wave').setAttribute('aria-label', marks.length ? `موجة الصوت، وفيها ${marks.length} من المواضع المعلّمة` : 'موجة الصوت بلا مواضع معلّمة');
  $('moments').replaceChildren(...(marks.length ? marks.map(p => { const li = el('li'), b = el('button'), to = Math.min(p.to, secs); b.append(el('b', `استمع من ${clock(p.from)} إلى ${clock(to)}: `), `${p.text} (وكيل ${p.who})`); b.onclick = () => { $('player').currentTime = p.from; stopAt = to; $('player').play(); }; li.append(b); return li; }) : [el('li', 'لا توجد مواضع محددة.')]));
  $('said').replaceChildren(...SEATS.map(s => { const d = el('div'), h = el('p'); h.append(el('strong', s.name), el('em', WORD[c[s.id].state])); d.append(h, el('p', c[s.id].line)); return d; }));
  $('text').textContent = text || 'لم نفهم كلامًا واضحًا.';
  $('stamp').textContent = `الملف: ${name}. المدة: ${clock(whole)}. وقت الفحص: ${new Date().toLocaleString('ar-AE', { dateStyle: 'medium', timeStyle: 'short' })}. بصمة الملف SHA-256: ${hash}`;
  $('result').focus(); $('result').scrollIntoView();
  if ($('speak').checked) read();
}

function read() {
  if (!last || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance([last.r.title, last.r.why, last.r.act, SAFE].join('. '));
  u.lang = 'ar'; u.voice = speechSynthesis.getVoices().find(v => v.lang.startsWith('ar')) || null; u.rate = .92; speechSynthesis.speak(u);
}
$('player').ontimeupdate = () => { if (stopAt && $('player').currentTime >= stopAt) { $('player').pause(); stopAt = 0; } };
$('read').onclick = read; $('print').onclick = () => window.print();
$('again').onclick = () => { speechSynthesis?.cancel(); $('result').hidden = true; SEATS.forEach(s => seat(s.id)); $('main').scrollIntoView(); $('file').focus(); say('اختر ملفًا جديدًا.'); };
$('file').onchange = e => { const f = e.target.files[0]; if (f) check(f, f.name); e.target.value = ''; };
for (const t of ['dragover', 'dragleave', 'drop']) $('majlis').addEventListener(t, e => { e.preventDefault(); $('drop').classList.toggle('over', t === 'dragover'); if (t === 'drop' && e.dataTransfer.files[0]) check(e.dataTransfer.files[0], e.dataTransfer.files[0].name); });

let recorder;
$('rec').onclick = async () => {
  if (recorder) return recorder.stop();
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { noiseSuppression: false, echoCancellation: false, autoGainControl: false } }), parts = [], t0 = Date.now();
    recorder = new MediaRecorder(stream); recorder.ondataavailable = e => parts.push(e.data);
    const tick = setInterval(() => { say(`نسجّل: ${clock((Date.now() - t0) / 1000)}. تكلّم عشر ثوانٍ على الأقل، ثم اضغط «أوقف التسجيل».`); if (Date.now() - t0 > MAX_SECONDS * 1000) recorder.stop(); }, 1000);
    recorder.onstop = () => { clearInterval(tick); stream.getTracks().forEach(t => t.stop()); const b = new Blob(parts, { type: recorder.mimeType }); recorder = null; $('rec').textContent = 'سجّل بصوتك'; $('rec').setAttribute('aria-pressed', 'false'); check(b, 'تسجيل مباشر'); };
    recorder.start(); $('rec').textContent = 'أوقف التسجيل'; $('rec').setAttribute('aria-pressed', 'true'); say('بدأ التسجيل.');
  } catch { recorder = null; say('لم نستطع استخدام الميكروفون. اسمح به من إعدادات المتصفح، أو اختر ملفًا.'); }
};

// Access preferences stay on this device.
const keep = (k, v) => { try { localStorage.setItem('ramsa-' + k, v); } catch { /* private mode */ } }, kept = k => { try { return localStorage.getItem('ramsa-' + k); } catch { return null; } };
$('ease').onclick = () => { const open = $('easePanel').hidden; $('easePanel').hidden = !open; $('ease').setAttribute('aria-expanded', open); };
const size = v => { document.documentElement.style.setProperty('--k', v); document.querySelectorAll('[data-size]').forEach(b => b.setAttribute('aria-pressed', b.dataset.size === String(v))); keep('size', v); };
document.querySelectorAll('[data-size]').forEach(b => b.onclick = () => size(b.dataset.size)); size(kept('size') || '1');
for (const k of ['contrast', 'simple', 'speak']) { const on = () => { if (k !== 'speak') document.documentElement.classList.toggle(k, $(k).checked); }; $(k).checked = kept(k) === '1'; on(); $(k).onchange = () => { on(); keep(k, $(k).checked ? '1' : '0'); }; }
