// The six council members. Each returns { state, line, points[], lean }. line is a key in i18n.js with its values.
// state: 'alert' | 'calm' | 'unsure' | 'off'.  lean: how far it pushes towards "fake", from -1 to 1.
import { measure, twin } from './dsp.js';
import { scoreSegments } from './probe.js';

export const SEATS = [
  { id: 'dialect', q: 'qDialect', weight: 'guides' }, { id: 'breath', q: 'qBreath', weight: 'points' }, { id: 'machine', q: 'qMachine', weight: 'counts' },
  { id: 'place', q: 'qPlace', weight: 'little' }, { id: 'words', q: 'qWords', weight: 'advice' }, { id: 'twin', q: 'qTwin', weight: 'research' },
  // These two look at the picture, so they join only when the file is a video.
  { id: 'lips', q: 'qLips', weight: 'points', video: true }, { id: 'sun', q: 'qSun', weight: 'asks', video: true }
];

const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const n1 = v => v.toFixed(1);

export function gate(m) {
  const why = [];
  if (m.speech < 4) why.push('gShort');
  if (m.snr < 14) why.push('gNoisy');
  if (m.clipped > 0.01) why.push('gClip');
  if (m.band < 3000) why.push('gBand');
  return { limited: why.length > 0, usable: m.speech >= 1, why };
}

export const prepare = x => measure(x);

// On our test clips breath-like sounds appeared in 41% of fakes and 26% of real recordings, so they never count as proof.
export function breath(m) {
  const [a, b] = m.longest, run = b - a;
  if (m.speech < 6) return { state: 'unsure', lean: 0, line: ['breathShort'], points: [] };
  if (run > 13) return { state: 'alert', lean: 0, line: ['breathRun', n1(run)], points: [{ from: a, to: b, text: 'pRun' }] };
  if (m.breaths.length) return { state: 'unsure', lean: 0, line: ['breathHeard', m.breaths.length], points: m.breaths.slice(0, 2).map(([f, t]) => ({ from: Math.max(0, f - .4), to: t + .4, text: 'pBreath' })) };
  return { state: 'unsure', lean: 0, line: ['breathNone'], points: [] };
}

// Digital silence appeared in 37% of fakes and 12% of real recordings. Background jumps were as common in real ones, so they are only pointed out.
export function place(m) {
  const points = [];
  const jump = m.beds.length >= 3 && m.jump.size > 18, dead = m.deadSeconds > 0.4;
  if (jump) points.push({ from: Math.max(0, m.jump.at - 1.5), to: m.jump.at + 1.5, text: 'pJump' });
  if (dead) for (const [a, b] of m.dead.slice(0, 2)) points.push({ from: Math.max(0, a - .5), to: b + .5, text: 'pDead' });
  if (dead) return { state: 'alert', lean: 0.12, line: ['placeDead'], points };
  if (jump) return { state: 'unsure', lean: 0, line: ['placeJump'], points };
  if (m.beds.length < 2) return { state: 'unsure', lean: 0, line: ['placeFew'], points };
  return { state: 'calm', lean: 0, line: ['placeCalm'], points };
}

export function machine(segments) {
  const s = scoreSegments(segments);
  if (!s.length) return { state: 'unsure', lean: 0, p: null, segs: [], line: ['machineNone'], points: [] };
  const sorted = [...s].sort((a, b) => a - b), mid = sorted[Math.floor((sorted.length - 1) / 2)], avg = s.reduce((a, b) => a + b, 0) / s.length;
  const p = (mid + avg) / 2;
  const points = s.map((v, i) => ({ v, from: i * 4, to: i * 4 + 4 })).filter(o => o.v > 0.7).sort((a, b) => b.v - a.v).slice(0, 3).sort((a, b) => a.from - b.from).map(o => ({ from: o.from, to: o.to, text: 'pMachine' }));
  const state = p > 0.7 ? 'alert' : p < 0.3 ? 'calm' : 'unsure';
  const line = [{ alert: 'machineAlert', calm: 'machineCalm', unsure: 'machineUnsure' }[state]];
  return { state, lean: (p - 0.5) * 2, p, segs: s, line, points: state === 'calm' ? [] : points };
}

// Runs the clip's twin through the same model. Shown for research and never counted in the verdict.
export async function twinTest(x, embed, own) {
  const clip = x.slice(0, 64000);
  if (clip.length < 32000 || own == null) return { state: 'off', lean: 0, line: ['twinOff'], points: [] };
  const copy = twin(clip), p = scoreSegments(await embed(copy))[0];
  const gap = Math.abs(p - own);
  return { state: 'unsure', lean: 0, gap, copy, line: ['twinGap', Math.round(gap * 100)], points: [] };
}

export const plain = t => t.toLowerCase().replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/(\d),(?=\d)/g, '$1').replace(/[^\u0621-\u064Aa-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

const DIALECTS = {
  gulf: 'وايد مب هب الحين هالحين يرمس رمسه ارمس شحالك ابا ابغي تبا تبي عيل صج جذي اشوي شلون شلونك ليش بعدين يبا وياك ويا ربعي الريال الياهل خلاص وين شو',
  egypt: 'مش عايز عايزه عاوز ازيك ازاي دلوقتي كده كدا ايه ليه فين بتاع بتاعت اوي النهارده امبارح ده دي دول علشان برضه بقي اهو احنا انتو مفيش هنا',
  saudi: 'وش ايش ابغي ابي كذا مره توني اللحين وشلون عشان هذي ليه زين طيب يبغي',
  levant: 'هلق هلا شو بدي بدك كتير منيح هيك ليش وين هاد هاي عم لسا كمان شوي مو',
  msa: 'سوف لقد الذي التي ليس لماذا اريد الان يجب كان حيث كما ايضا نحن هذه ذلك انه عندما'
};

export function dialect(text, tongue = 'ar') {
  if (tongue !== 'ar') return { state: 'calm', lean: 0, tongue, points: [], mix: [], line: ['tongue', tongue] };
  const w = plain(text).split(' ').filter(Boolean);
  if (w.length < 4) return { state: 'unsure', lean: 0, line: ['dialectFew'], points: [], mix: [] };
  const hits = Object.entries(DIALECTS).map(([k, v]) => { const set = new Set(v.split(' ')); return [k, w.filter(t => set.has(t)).length]; });
  const total = hits.reduce((s, h) => s + h[1], 0);
  if (total < 2) return { state: 'unsure', lean: 0, line: ['dialectNone'], points: [], mix: [] };
  const mix = hits.map(([k, h]) => [k, Math.round(100 * h / total)]).filter(h => h[1] >= 15).sort((a, b) => b[1] - a[1]).slice(0, 3);
  return { state: 'calm', lean: 0, mix, points: [], line: ['dialectMix', mix] };
}

const SIGNS = [
  ['code', /(رمز|كود|otp|او تي بي|رقم سري|الرقم السري|باسورد|كلمه السر|كلمه المرور|cvv|رقم البطاقه|بيانات البطاقه)/],
  ['money', /(حوال ل|حول(ي|ها|هم| ل| المبلغ| الفلوس| فلوس| درهم| \d)|(الف|الاف|ميه|مليون) دره|تحول لي|تحويل|فلوس|مبلغ|درهم|دراهم|ريال|جنيه|مصاري|دولار|الحساب البنكي|رقم الحساب|ايبان|iban|ادفع|تدفع|دفعه|سلف|فليس|فلوز|بيزات|بيسات|بيزه|مصاريف|ماليه|دعم مالي|قرض|كاش |رصيد|اشحن|ويسترن)/],
  ['rush', /(الحين|هالحين|فورا|بسرعه|ضروري|حالا|دلوقتي|عاجل|مستعجل|قبل ما|في اسرع|هلق|الان)/],
  ['secret', /(لا تقول|ما تقول|متقول|ماتقول|لا تخبر|ما تخبر|بيني وبينك|بينا|لا تعلم|محد يدري|ما حد يعرف)/],
  ['power', /(شرطه|الشرطه|نيابه|محكمه|مخالفه|مخالفات|قضيه|توقيف|الاقامه|المصرف المركزي|البنك المركزي|هويتك|الهويه الرقميه|ضابط)/],
  ['trouble', /(مشكله|ورطه|حادث|مستشفي|المستشفي|محتاج|موقوف|انسرق|سرقوا|ضيعت|ساعدني|ساعدوني|الحقني|ازمه|ضايقه|ظروف|محتاجين|محتاجه|مديون|ديون|دين علي|طالبني|سجن|محبوس|عمليه|مريض|تعبان)/],
  ['link', /(رابط|لينك|اضغط|حمل التطبيق|نزل التطبيق|anydesk|اني ديسك|teamviewer)/]
];

// The same signs in English. Word groups, not single words, where one word alone is common in honest talk.
const SIGNS_EN = [
  ['code', /\b(otp|one time (pass(word|code)?|code|pin)|verification code|security code|(read|give|tell) me (the|your|that) (\w+ )?code|code (you|that you|i) (just )?(got|received|sent)|pin (number|code)|your pin|password|cvv|card (number|details)|passcode)\b/],
  ['money', /\b(send|transfer|wire|pay|lend|deposit|borrow)( \w+){0,4} (money|cash|dirhams?|dollars?|aed|funds|payment|amount|fee|fine|\d+|hundred|thousand)\b|\b(need|want)( \w+){0,3} (money|cash|\d+ (dirhams?|dollars?))\b|\b(bank account|account number|iban|gift cards?|bitcoin|crypto|western union)\b/],
  ['rush', /\b(right now|right away|immediately|urgent(ly)?|as soon as possible|asap|hurry|quickly|before (it s|its) too late|within (the|an|one|\d+) (hour|minutes?))\b/],
  ['secret', /\b((do not|don t|dont|please don t) (tell|say|mention)|between (us|you and me)|keep (it|this) (a )?secret|nobody (can|should|must) know)\b/],
  ['power', /\b(police|officer|prosecut(or|ion)|court|arrest(ed)?|warrant|immigration|central bank|emirates id|your visa|customs|tax (office|authority))\b/],
  ['trouble', /\b(in trouble|accident|hospital|emergency|lost my phone|phone (is )?(lost|broken|stolen)|got robbed|stuck|need your help|help me|new number|in jail)\b/],
  ['link', /\b(click|tap|open)( \w+){0,3} link\b|\b(download|install)( \w+){0,3} app\b|\b(anydesk|any desk|teamviewer|team viewer)\b/]
];
const signsIn = tongue => tongue === 'en' ? SIGNS_EN : SIGNS;

export function words(text, tongue = 'ar') {
  if (tongue !== 'ar' && tongue !== 'en') return { state: 'unsure', lean: 0, risk: null, signs: [], points: [], line: ['wordsTongue', tongue] };
  const t = plain(text);
  if (t.split(' ').length < 3) return { state: 'unsure', lean: 0, risk: null, signs: [], points: [], line: ['wordsFew'] };
  const signs = signsIn(tongue).filter(s => s[1].test(t)).map(s => s[0]), has = k => signs.includes(k);
  const push = ['rush', 'power', 'trouble'].filter(has).length;
  const risk = has('code') || (has('money') && push) || (has('link') && push) || (has('secret') && push > 1) ? 'high' : signs.length && !(signs.length === 1 && has('rush')) ? 'some' : 'none';
  const line = risk === 'none' ? ['wordsNone'] : ['wordsSigns', signs];
  return { state: risk === 'high' ? 'alert' : risk === 'some' ? 'unsure' : 'calm', lean: 0, risk, signs, points: [], line };
}

// The transcript words that set off a sign, for highlighting.
export function caught(text, tongue = 'ar') {
  const t = plain(text), hit = new Set();
  for (const [, re] of signsIn(tongue)) for (const m of t.matchAll(new RegExp(re.source, 'g'))) for (const w of m[0].split(' ')) if (w.length > (tongue === 'en' ? 3 : 2)) hit.add(w);
  return w => { const p = plain(w); return p && [...hit].some(h => p.includes(h)); };
}

export { clock };
