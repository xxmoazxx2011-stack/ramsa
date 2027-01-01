// The judge. Asks the remote judge when one is configured and allowed, and always falls back to fixed rules.
import { JUDGE_URL } from './config.js';

export const SAFE = 'مهما كانت النتيجة: إن طُلب منك مال أو رمز تحقق، فأغلق واتصل بالشخص أو الجهة على رقم تعرفه بنفسك.';

const TITLE = { fake: 'غالبًا مزيف', clear: 'لم نجد علامات تزييف', unclear: 'الأدلة غير كافية' };

export function rules({ gate, council }) {
  const c = council, score = c.machine.lean + c.breath.lean + c.place.lean;
  let verdict = 'unclear';
  if (c.machine.p != null) {
    if (score > 0.45) verdict = 'fake';
    else if (score < -0.45) verdict = 'clear';
  }
  // A limited check can warn, but it must never reassure.
  if (gate.limited && verdict === 'clear') verdict = 'unclear';
  if (!gate.usable) verdict = 'unclear';
  const why = [];
  if (verdict === 'fake') why.push(c.machine.line);
  if (verdict === 'clear') why.push('لم يجد وكيل الآلة أنماط توليد واضحة، ولم يعترض بقية المجلس.');
  if (verdict === 'unclear') why.push(gate.limited ? `الفحص محدود: ${gate.why.join('، ')}.` : 'إشارات الوكلاء متقاربة، فلا يكفي ما وجدوه للحكم.');
  for (const k of ['breath', 'place']) if (c[k].state === 'alert') why.push(c[k].line);
  return finish({ verdict, why: why.join(' '), risk: c.words.risk, by: 'rules' });
}

function finish(r) {
  const high = r.risk === 'high', some = r.risk === 'some';
  const act = high ? 'لا تحوّل ولا ترسل أي رمز. في الرسالة أسلوب احتيال، سواء أكان الصوت مزيفًا أم حقيقيًا.'
    : r.verdict === 'fake' ? 'لا تعتمد على هذا الصوت. تأكد من صاحبه بنفسك قبل أي خطوة.'
      : some ? 'تمهّل، وتأكد من المتحدث قبل أن تفعل ما طلبه.'
        : r.verdict === 'clear' ? 'عدم وجود علامات لا يعني أن الصوت حقيقي حتمًا. تأكد من المتحدث إن طلب شيئًا.'
          : 'لا نستطيع الجزم. تصرّف كأن الصوت قد يكون مزيفًا حتى تتأكد من صاحبه.';
  const title = high && r.verdict !== 'fake' ? 'احذر: في الرسالة أسلوب احتيال' : TITLE[r.verdict];
  const why = high && r.verdict !== 'fake' ? `عن الصوت نفسه: ${TITLE[r.verdict]}. ${r.why}` : r.why;
  return { ...r, why, title, act, tone: high || r.verdict === 'fake' ? 'warn' : r.verdict === 'clear' && !some ? 'calm' : 'wait' };
}

export async function decide(evidence, allowRemote) {
  const local = rules(evidence);
  if (!JUDGE_URL || !allowRemote) return local;
  const c = evidence.council, brief = {
    check: { limited: evidence.gate.limited, reasons: evidence.gate.why, seconds: Math.round(evidence.seconds) },
    agents: Object.fromEntries(Object.entries(c).map(([k, v]) => [k, { state: v.state, finding: v.line, moments: v.points.map(p => `${p.from.toFixed(1)}-${p.to.toFixed(1)}s ${p.text}`) }])),
    machine_probability: c.machine.p, fixed_rules_verdict: local.verdict, transcript: evidence.text.slice(0, 1500)
  };
  try {
    const r = await fetch(JUDGE_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(brief), signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error(r.status);
    const j = await r.json();
    if (!TITLE[j.verdict] || typeof j.why !== 'string') throw new Error('shape');
    let verdict = j.verdict;
    // The remote judge may be more careful than the rules, never more certain.
    if (verdict !== local.verdict && verdict !== 'unclear') verdict = local.verdict === 'unclear' ? 'unclear' : local.verdict;
    const order = { none: 0, some: 1, high: 2 }, risk = (order[j.risk] ?? -1) > (order[local.risk] ?? -1) ? j.risk : local.risk;
    return finish({ verdict, risk, why: verdict === j.verdict ? j.why.slice(0, 500) : local.why, by: 'ai' });
  } catch { return { ...local, note: 'تعذّر الوصول إلى الحَكَم الذكي، فطُبّقت القواعد الثابتة.' }; }
}
