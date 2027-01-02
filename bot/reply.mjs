// What RAMSA says back. Short, and what to do comes first.
const SITE = 'https://xxmoazxx2011-stack.github.io/ramsa/';
const W = {
  ar: {
    signs: { code: 'رمزًا أو كلمة مرور', money: 'مالًا', rush: 'الاستعجال', secret: 'السرية', power: 'الخوف من جهة رسمية', trouble: 'قصة ضيق أو حادث', link: 'فتح رابط أو تثبيت تطبيق' },
    list: a => a.join('، و'), has: l => `في الرسالة علامات احتيال معروفة: ${l}.`,
    stop: '⛔ *توقف. لا تحوّل.*', fake: '⚠️ *الصوت غالبًا مزيف.*', wait: '🟠 *لا تتصرف قبل أن تتأكد.*',
    voice: { fake: 'الصوت: غالبًا مزيف.', clear: 'الصوت: لم نجد علامات تزييف، وهذا لا يكفي وحده.', unclear: 'الصوت: لا نستطيع الجزم بأنه مزيف أو حقيقي.' },
    heard: t => `سمعت: «${t}»\nإن لم يكن هذا ما قيل، فلا تعتمد على هذه النتيجة.`, quiet: '🔎 *لم أسمع طلب مال أو رمز.*', rule: 'إن طُلب منك مال أو رمز، فلا ترسل شيئًا قبل أن تتأكد.',
    limited: 'التسجيل قصير أو مشوّش، فالفحص محدود.', tongue: 'لا نفهم لغة هذه الرسالة بعد، فلم نفحص كلامها.',
    call: 'اتصل بالشخص نفسه على رقم تعرفه أنت، لا على الرقم الذي أرسل الرسالة.', bank: 'إن حوّلت مالًا أو أعطيت رمزًا، فاتصل ببنكك الآن.', report: 'للبلاغ في دبي: 901. وفي الخطر المباشر: 999.',
    foot: '_رمسة نموذج تجريبي مستقل، وقد يخطئ. حذفنا التسجيل بعد الفحص._', textFoot: '_رمسة نموذج تجريبي مستقل، وقد يخطئ._',
    short: 'التسجيل قصير جدًا. حوّل رسالة أطول من ثانية واحدة.', bad: 'لم نستطع قراءة هذا الملف. حوّل الرسالة الصوتية نفسها.', busy: 'حدث خطأ أثناء الفحص. لا تحوّل مالًا قبل أن تتصل بالشخص على رقم تعرفه.',
    hello: `مرحبًا، أنا *رمسة*.\n\nوصلتك رسالة صوتية تشك فيها؟ *حوّلها إليّ*، وسأخبرك ماذا تفعل. وتستطيع أيضًا أن تحوّل رسالة مكتوبة.\n\nيُفحص التسجيل على جهاز المشروع ثم يُحذف. رمسة نموذج تجريبي مستقل، وليست تابعة لأي جهة رسمية.\n\nللتواصل: ${SITE}`,
    textCalm: 'لم نجد في الكلام علامات احتيال نعرفها. إن طُلب منك مال أو رمز، فاتصل بالشخص على رقم تعرفه.'
  },
  en: {
    signs: { code: 'a code or password', money: 'money', rush: 'a rush', secret: 'secrecy', power: 'fear of an authority', trouble: 'a story of trouble', link: 'a link or an app to install' },
    list: a => a.join(', '), has: l => `This message has known scam signs: ${l}.`,
    stop: '⛔ *Stop. Do not pay.*', fake: '⚠️ *The voice is likely fake.*', wait: '🟠 *Check before you act.*',
    voice: { fake: 'Voice: likely fake.', clear: 'Voice: no signs of forgery found, which is not enough on its own.', unclear: 'Voice: we cannot say whether it is fake or real.' },
    heard: t => `I heard: “${t}”\nIf that is not what was said, do not rely on this result.`, quiet: '🔎 *I did not hear a request for money or a code.*', rule: 'If you are asked for money or a code, send nothing until you have checked.',
    limited: 'The recording is short or unclear, so the check was limited.', tongue: 'We do not understand the language of this message yet, so its words were not checked.',
    call: 'Call the person on a number you already know, not the one that sent the message.', bank: 'If you sent money or gave a code, call your bank now.', report: 'To report in Dubai: 901. In immediate danger: 999.',
    foot: '_RAMSA is an independent prototype and can be wrong. We deleted the recording after the check._', textFoot: '_RAMSA is an independent prototype and can be wrong._',
    short: 'The recording is too short. Forward one longer than a second.', bad: 'We could not read this file. Forward the voice note itself.', busy: 'Something went wrong during the check. Do not send money before you call the person on a number you know.',
    hello: `Hello, I am *RAMSA*.\n\nDid you get a voice note you doubt? *Forward it to me* and I will tell you what to do. You can forward a written message too.\n\nThe recording is checked on the project's computer and then deleted. RAMSA is an independent prototype and is not part of any authority.\n\nContact: ${SITE}`,
    textCalm: 'We found no scam signs that we know in the words. If you are asked for money or a code, call the person on a number you know.'
  }
};
const pick = tongue => W[tongue === 'ar' ? 'ar' : 'en'];
const join = (...lines) => lines.filter(Boolean).join('\n\n');

export const say = (key, tongue = 'ar') => pick(tongue)[key];

export function forVoice(r) {
  const w = pick(r.tongue); if (r.short) return W.ar.short;
  const risky = r.risk === 'high' || r.verdict === 'fake', understood = ['ar', 'en'].includes(r.tongue);
  const head = r.risk === 'high' ? w.stop : r.verdict === 'fake' ? w.fake : r.risk === 'none' && r.verdict === 'clear' && r.sharp ? w.quiet : w.wait;
  const heard = understood && r.heard ? w.heard(r.heard.length > 400 ? r.heard.slice(0, 400) + '…' : r.heard).replace(/[*_`[\]]/g, '') : '';
  return join(head, heard, r.signs.length ? w.has(w.list(r.signs.map(s => w.signs[s]))) : '', w.voice[r.verdict], r.limited ? w.limited : '', understood ? '' : w.tongue, risky ? '' : w.rule, w.call, risky ? w.bank + ' ' + w.report : '', w.foot);
}

export function forText(r) {
  const w = pick(r.tongue);
  if (!r.signs.length) return join(w.textCalm, w.textFoot);
  return join(r.risk === 'high' ? w.stop : w.wait, w.has(w.list(r.signs.map(s => w.signs[s]))), w.call, r.risk === 'high' ? w.bank + ' ' + w.report : '', w.textFoot);
}
