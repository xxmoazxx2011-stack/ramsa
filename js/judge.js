// The judge. Asks the remote judge when one is configured and allowed, and always falls back to fixed rules.
import { JUDGE_URL } from './config.js';

const TITLE = { fake: 'vFake', clear: 'vClear', unclear: 'vUnclear' };

export function rules({ gate, council }) {
  const c = council, score = c.machine.lean + c.breath.lean + c.place.lean;
  let verdict = 'unclear';
  // The dialect guides the judge: where the model has not been tested, stronger evidence is needed either way.
  const near = c.dialect.mix?.[0]?.[0], untested = ['gulf', 'levant'].includes(near), foreign = c.dialect.tongue, need = untested || foreign ? 0.65 : 0.45;
  if (c.machine.p != null) {
    if (score > need) verdict = 'fake';
    else if (score < -need) verdict = 'clear';
  }
  // A limited check can warn, but it must never reassure.
  if (gate.limited && verdict === 'clear') verdict = 'unclear';
  if (!gate.usable) verdict = 'unclear';
  const why = [];
  if (verdict === 'fake') why.push(c.machine.line);
  if (verdict === 'clear') why.push(['whyClear']);
  if (verdict === 'unclear') why.push(gate.limited ? ['whyLimited', gate.why] : ['whyUnclear']);
  if (c.place.state === 'alert') why.push(c.place.line);
  if (untested && !gate.limited) why.push(['whyDialect', near]);
  if (foreign && !gate.limited) why.push(['whyTongue', foreign]);
  return finish({ verdict, why, risk: c.words.risk, by: 'rules' });
}

// Titles, reasons and advice are keys, so the result can be shown in either language.
function finish(r) {
  const high = r.risk === 'high', some = r.risk === 'some', scam = high && r.verdict !== 'fake';
  const act = high ? 'actScam' : r.verdict === 'fake' ? 'actFake' : some ? 'actSome' : r.verdict === 'clear' ? 'actClear' : 'actUnclear';
  return { ...r, scam, act, voice: TITLE[r.verdict], title: scam ? 'vScam' : TITLE[r.verdict], tone: high || r.verdict === 'fake' ? 'warn' : r.verdict === 'clear' && !some ? 'calm' : 'wait' };
}

export async function decide(evidence, allowRemote, say, lang) {
  const local = rules(evidence);
  if (!JUDGE_URL || !allowRemote) return local;
  const c = evidence.council, brief = {
    language: lang,
    check: { limited: evidence.gate.limited, reasons: evidence.gate.why.map(k => say(k)), seconds: Math.round(evidence.seconds) },
    agents: Object.fromEntries(Object.entries(c).map(([k, v]) => [k, { state: v.state, finding: say(...v.line), moments: v.points.map(p => `${p.from.toFixed(1)}-${p.to.toFixed(1)}s ${say(p.text)}`) }])),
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
  } catch { return { ...local, note: 'judgeDown' }; }
}
