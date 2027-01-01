// The six council members. Each returns { state, line, points[], lean }.
// state: 'alert' | 'calm' | 'unsure' | 'off'.  lean: how far it pushes towards "fake", from -1 to 1.
import { measure, twin } from './dsp.js';
import { scoreSegments } from './probe.js';

export const SEATS = [
  { id: 'dialect', name: 'اللهجة', role: 'يقدّر لهجة المتحدث ويوجّه البقية. لا يصوّت على التزييف.' },
  { id: 'breath', name: 'النَّفَس', role: 'يتتبع التوقف والتنفس بين الجمل.' },
  { id: 'machine', name: 'الآلة', role: 'نموذج تعلّم من تسجيلات عربية، يبحث عن آثار التوليد.' },
  { id: 'place', name: 'المكان', role: 'يقارن خلفية الصوت من أوله إلى آخره.' },
  { id: 'words', name: 'الكلام', role: 'يقرأ ما قيل، ويبحث عن أساليب الاحتيال.' },
  { id: 'twin', name: 'التوأم', role: 'يصنع نسخة صناعية مؤقتة، ويقارنها بالأصل. تجريبي.' }
];

const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const n1 = v => v.toFixed(1);

export function gate(m) {
  const why = [];
  if (m.speech < 4) why.push('الكلام أقل من أربع ثوانٍ');
  if (m.snr < 14) why.push('الضوضاء قريبة من مستوى الصوت');
  if (m.clipped > 0.01) why.push('الصوت مشوّه من شدة الارتفاع');
  if (m.band < 3000) why.push('جودة التسجيل منخفضة، كأنه عبر خط هاتف');
  return { limited: why.length > 0, usable: m.speech >= 1, why };
}

export const prepare = x => measure(x);

// On our test clips breath-like sounds appeared in 41% of fakes and 26% of real recordings, so they never count as proof.
export function breath(m) {
  const [a, b] = m.longest, run = b - a;
  if (m.speech < 6) return { state: 'unsure', lean: 0, line: 'المقطع أقصر من أن نحكم على التنفس فيه.', points: [] };
  if (run > 13) return { state: 'alert', lean: 0, line: `كلام متصل مدته ${n1(run)} ثانية بلا توقف واضح. هذا غير معتاد.`, points: [{ from: a, to: b, text: 'كلام متصل بلا توقف' }] };
  if (m.breaths.length) return { state: 'unsure', lean: 0, line: `وجدنا ${m.breaths.length === 1 ? 'موضعًا يشبه التنفس' : m.breaths.length + ' مواضع تشبه التنفس'}. لا نعدّها دليلًا، لأن الأدوات الحديثة تقلّد النَّفَس.`, points: m.breaths.slice(0, 2).map(([f, t]) => ({ from: Math.max(0, f - .4), to: t + .4, text: 'موضع يشبه التنفس' })) };
  return { state: 'unsure', lean: 0, line: 'التوقفات طبيعية، لكن صوت التنفس غير مسموع. قد تحذفه تطبيقات المراسلة.', points: [] };
}

// Digital silence appeared in 37% of fakes and 12% of real recordings. Background jumps were as common in real ones, so they are only pointed out.
export function place(m) {
  const points = [];
  const jump = m.beds.length >= 3 && m.jump.size > 18, dead = m.deadSeconds > 0.4;
  if (jump) points.push({ from: Math.max(0, m.jump.at - 1.5), to: m.jump.at + 1.5, text: 'تغيّر مفاجئ في خلفية الصوت' });
  if (dead) for (const [a, b] of m.dead.slice(0, 2)) points.push({ from: Math.max(0, a - .5), to: b + .5, text: 'صمت تام بلا أي خلفية' });
  if (dead) return { state: 'alert', lean: 0.12, line: 'في التسجيل صمت تام لا يحدث في مكان حقيقي. قد يكون السبب توليدًا، أو إزالة ضوضاء تلقائية.', points };
  if (jump) return { state: 'unsure', lean: 0, line: 'تتغيّر خلفية الصوت فجأة. يحدث هذا في تسجيلات حقيقية أيضًا، فلا يُحسب دليلًا.', points };
  if (m.beds.length < 2) return { state: 'unsure', lean: 0, line: 'لا توجد توقفات كافية لسماع خلفية المكان.', points };
  return { state: 'calm', lean: 0, line: 'خلفية الصوت ثابتة تقريبًا من أوله إلى آخره.', points };
}

export function machine(segments) {
  const s = scoreSegments(segments);
  if (!s.length) return { state: 'unsure', lean: 0, p: null, segs: [], line: 'لم يجد النموذج كلامًا كافيًا.', points: [] };
  const sorted = [...s].sort((a, b) => a - b), mid = sorted[Math.floor((sorted.length - 1) / 2)], avg = s.reduce((a, b) => a + b, 0) / s.length;
  const p = (mid + avg) / 2;
  const points = s.map((v, i) => ({ v, from: i * 4, to: i * 4 + 4 })).filter(o => o.v > 0.7).sort((a, b) => b.v - a.v).slice(0, 3).sort((a, b) => a.from - b.from).map(o => ({ from: o.from, to: o.to, text: 'أنماط تشبه الصوت المولَّد' }));
  const state = p > 0.7 ? 'alert' : p < 0.3 ? 'calm' : 'unsure';
  const line = { alert: 'في الصوت أنماط تشبه ما تنتجه أدوات التوليد.', calm: 'لم يجد النموذج أنماط توليد واضحة.', unsure: 'إشارات النموذج متقاربة، فلا يميل إلى جهة.' }[state];
  return { state, lean: (p - 0.5) * 2, p, segs: s, line, points: state === 'calm' ? [] : points };
}

// Runs the clip's twin through the same model. Shown for research and never counted in the verdict.
export async function twinTest(x, embed, own) {
  const clip = x.slice(0, 64000);
  if (clip.length < 32000 || own == null) return { state: 'off', lean: 0, line: 'يحتاج التوأم إلى ثانيتين على الأقل.', points: [] };
  const copy = twin(clip), p = scoreSegments(await embed(copy))[0];
  copy.fill(0);
  const gap = Math.abs(p - own);
  return { state: 'unsure', lean: 0, gap, line: `المسافة بين الأصل وتوأمه ${Math.round(gap * 100)} من 100. هذه إشارة بحثية، ولا تدخل في القرار.`, points: [] };
}

export const plain = t => t.toLowerCase().replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^\u0621-\u064Aa-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

const DIALECTS = {
  'إماراتية أو خليجية': 'وايد مب هب الحين هالحين يرمس رمسه ارمس شحالك ابا ابغي تبا تبي عيل صج جذي اشوي شلون شلونك ليش بعدين يبا وياك ويا ربعي الريال الياهل خلاص وين شو',
  'مصرية': 'مش عايز عايزه عاوز ازيك ازاي دلوقتي كده كدا ايه ليه فين بتاع بتاعت اوي النهارده امبارح ده دي دول علشان برضه بقي اهو احنا انتو مفيش هنا',
  'سعودية': 'وش ايش ابغي ابي كذا مره توني اللحين وشلون عشان هذي ليه زين طيب يبغي',
  'شامية': 'هلق هلا شو بدي بدك كتير منيح هيك ليش وين هاد هاي عم لسا كمان شوي مو',
  'فصحى': 'سوف لقد الذي التي ليس لماذا اريد الان يجب كان حيث كما ايضا نحن هذه ذلك انه عندما'
};

export function dialect(text) {
  const w = plain(text).split(' ').filter(Boolean);
  if (w.length < 4) return { state: 'unsure', lean: 0, line: 'الكلام المفهوم قليل، فلم نقدّر اللهجة.', points: [], mix: [] };
  const hits = Object.entries(DIALECTS).map(([k, v]) => { const set = new Set(v.split(' ')); return [k, w.filter(t => set.has(t)).length]; });
  const total = hits.reduce((s, h) => s + h[1], 0);
  if (total < 2) return { state: 'unsure', lean: 0, line: 'لم نجد كلمات تميّز لهجة بعينها.', points: [], mix: [] };
  const mix = hits.map(([k, h]) => [k, Math.round(100 * h / total)]).filter(h => h[1] >= 15).sort((a, b) => b[1] - a[1]).slice(0, 3);
  return { state: 'calm', lean: 0, mix, points: [], line: `${mix.length > 1 ? 'خليط' : 'الأقرب'}: ${mix.map(([k, v]) => `${k} ${v}%`).join('، ')}. الخلط بين اللهجات طبيعي، ولا يُحسب على المتحدث.` };
}

const SIGNS = [
  ['code', 'يطلب رمزًا أو بيانات سرية', /(رمز|كود|otp|او تي بي|رقم سري|الرقم السري|باسورد|كلمه السر|كلمه المرور|cvv|رقم البطاقه|بيانات البطاقه)/],
  ['money', 'يتحدث عن مال أو تحويل', /(حول(ي|ها|هم| لي| له| المبلغ| الفلوس| فلوس| درهم| \d)|تحول لي|تحويل|فلوس|مبلغ|درهم|دراهم|ريال|جنيه|مصاري|دولار|الحساب البنكي|رقم الحساب|ايبان|iban|ادفع|تدفع|دفعه|سلف)/],
  ['rush', 'يستعجل', /(الحين|هالحين|فورا|بسرعه|ضروري|حالا|دلوقتي|عاجل|مستعجل|قبل ما|في اسرع|هلق|الان)/],
  ['secret', 'يطلب السرية', /(لا تقول|ما تقول|متقول|ماتقول|لا تخبر|ما تخبر|بيني وبينك|بينا|لا تعلم|محد يدري|ما حد يعرف)/],
  ['power', 'يتكلم باسم جهة رسمية', /(شرطه|الشرطه|نيابه|محكمه|مخالفه|مخالفات|قضيه|توقيف|الاقامه|المصرف المركزي|البنك المركزي|هويتك|الهويه الرقميه|ضابط)/],
  ['trouble', 'يذكر ضائقة أو حادثًا', /(مشكله|ورطه|حادث|مستشفي|المستشفي|محتاج|موقوف|انسرق|سرقوا|ضيعت|ساعدني|الحقني)/],
  ['link', 'يطلب فتح رابط أو تطبيق', /(رابط|لينك|اضغط|حمل التطبيق|نزل التطبيق|anydesk|اني ديسك|teamviewer)/]
];

export function words(text) {
  const t = plain(text);
  if (t.split(' ').length < 3) return { state: 'unsure', lean: 0, risk: null, signs: [], points: [], line: 'لم نفهم من الكلام ما يكفي.' };
  const signs = SIGNS.filter(s => s[2].test(t)).map(s => ({ id: s[0], text: s[1] })), has = k => signs.some(s => s.id === k);
  const push = ['rush', 'secret', 'power', 'trouble'].filter(has).length;
  const risk = has('code') || (has('money') && push) || (has('link') && push) ? 'high' : signs.length && !(signs.length === 1 && has('rush')) ? 'some' : 'none';
  const line = risk === 'none' ? 'لم نجد في الكلام أسلوب احتيال معروفًا.' : `في الكلام: ${signs.map(s => s.text).join('، ')}.`;
  return { state: risk === 'high' ? 'alert' : risk === 'some' ? 'unsure' : 'calm', lean: 0, risk, signs, points: [], line };
}

export { clock };
