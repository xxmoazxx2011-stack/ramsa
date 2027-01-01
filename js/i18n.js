// Every word on the page, in Arabic and English. Values that depend on a finding are functions.
import { WORDS } from './type.js';
const pl = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : n <= 10 ? `${n} ${few}` : `${n} ${many}`;

export const T = {
  ar: {
    title: 'رمسة: هل هذا الصوت حقيقي؟', skip: 'تخطَّ إلى الفحص', home: 'رمسة، الصفحة الرئيسية', navCouncil: 'المجلس', navReport: 'أرقام الإبلاغ', navLimits: 'الدقة', access: 'الوصول', accessFull: 'تسهيلات الوصول', lang: 'English', langLabel: 'Switch to English',
    h1: 'هذا صوت ابنك. هل هو ابنك؟', sub: 'صار تقليد أي صوت سهلًا. رمسة تفحص الرسالة الصوتية قبل أن تصدّقها، وتريك أين الخلل، وماذا تفعل الآن.',
    sWho: 'ابني أحمد', sNum: 'رقم غير محفوظ', sHear: 'شغّل المشهد بالصوت', sMute: 'أوقف الصوت', sAgain: 'أعد المشهد', sNote: 'مشهد تمثيلي بصوت مولَّد', sStop: 'توقف. لا تحوّل.', sAria: 'مشهد متحرك: رسالة بصوت ابن تطلب مالًا. تُنسج الرسالة، ويلتقط وكيل الكلام طلب المال والاستعجال والسرية، فتظهر نصيحة: توقف، لا تحوّل.', fTrouble: 'ضائقة', fMoney: 'مال', fRush: 'استعجال', fSecret: 'سرية', sep: '، ',
    pick: 'اختر رسالة صوتية', rec: 'سجّل بصوتك', stop: 'أوقف التسجيل', sample: 'جرّب مثالًا مزيفًا', privacy: 'التسجيل لا يغادر جهازك.',
    loom: 'نسيج متحرك مستوحى من السدو، يتغير مع الصوت', judge: 'الحَكَم',
    reading: 'نقرأ الملف', preparing: 'نجهّز النموذج', download: (a, b) => `ننزّل النموذج مرة واحدة: ${a} من ${b} ميغابايت`, hearing: 'وكيل الآلة يستمع', twinning: 'وكيل التوأم ينسج نسخته', writing: 'وكيل الكلام يكتب ما قيل', weighing: 'الحَكَم يزن الأدلة', done: 'انتهى الفحص', recording: s => `نسجّل الآن ${s}. تكلّم عشر ثوانٍ على الأقل.`, recorded: 'تسجيل مباشر', sampleName: 'مثال مولَّد بالذكاء الاصطناعي (صوت من Munsit)',
    eFile: 'لم نستطع قراءة هذا الملف. جرّب رسالة أخرى أو صيغة MP3.', eShort: 'المقطع أقصر من ثانية واحدة. جرّب مقطعًا أطول.', eSilent: 'لم نسمع كلامًا في هذا المقطع.', eNet: 'توقف الفحص. تأكد من اتصالك بالإنترنت، ثم أعد المحاولة.', eMic: 'لم نستطع استخدام الميكروفون. اسمح به من إعدادات المتصفح، أو اختر ملفًا.',
    alert: 'لاحظ شيئًا', calm: 'لا ملاحظات', unsure: 'لا يجزم', off: 'لم يشارك', work: 'يفحص',
    vFake: 'غالبًا مزيف', vClear: 'لم نجد علامات تزييف', vUnclear: 'الأدلة غير كافية', vScam: 'احذر: في الرسالة أسلوب احتيال',
    about: t => `عن الصوت نفسه: ${t}.`, whyClear: 'لم يجد وكيل الآلة أنماط توليد واضحة، ولم يعترض بقية المجلس.', whyUnclear: 'إشارات الوكلاء متقاربة، فلا يكفي ما وجدوه للحكم.', whyLimited: a => `الفحص محدود: ${a.map(k => T.ar[k]).join('، ')}.`,
    gShort: 'الكلام أقل من أربع ثوانٍ', gNoisy: 'الضوضاء قريبة من مستوى الصوت', gClip: 'الصوت مشوّه من شدة الارتفاع', gBand: 'جودة التسجيل منخفضة، كأنه عبر خط هاتف',
    now: 'ماذا أفعل الآن؟', actScam: 'لا تحوّل مالًا ولا ترسل رمزًا. في الرسالة أسلوب احتيال، سواء أكان الصوت مزيفًا أم حقيقيًا.', actFake: 'لا تعتمد على هذا الصوت. تأكد من صاحبه بنفسك قبل أي خطوة.', actSome: 'تمهّل، وتأكد من المتحدث قبل أن تفعل ما طلبه.', actClear: 'غياب العلامات لا يعني أن الصوت حقيقي حتمًا. تأكد من المتحدث إن طلب شيئًا.', actUnclear: 'لا نستطيع الجزم. تصرّف كأن الصوت قد يكون مزيفًا حتى تتأكد من صاحبه.',
    safe: 'إن طُلب منك مال أو رمز تحقق، فأغلق، واتصل بالشخص أو الجهة على رقم تعرفه بنفسك.',
    byRules: 'صدر هذا الرأي بقواعد ثابتة من أدلة الوكلاء.', byAI: 'صاغ الحَكَم الذكي هذا الرأي من أدلة الوكلاء.', judgeDown: 'تعذّر الوصول إلى الحَكَم الذكي، فطُبّقت القواعد الثابتة.', cut: s => `فُحصت أول ${s} ثانية فقط.`,
    readOut: 'استمع إلى النتيجة', print: 'احفظ التقرير PDF', again: 'افحص صوتًا آخر', callNow: 'أرقام الإبلاغ',
    woven: 'هذا الصوت منسوجًا', legend: 'كل صوت ينسج قطعة لا تتكرر. اضغط على النسيج لتسمع من ذلك الموضع.', kVoice: 'صوت', kHiss: 'حروف مهموسة ونَفَس', kQuiet: 'سكون', kCut: 'خيوط مقطوعة: موضع لاحظه المجلس', noMarks: 'لم يعلّم المجلس موضعًا بعينه.', listen: (a, b) => `من ${a} إلى ${b}`, by: n => `وكيل ${n}`,
    said: 'أقوال المجلس', text: 'ما قيل في الرسالة', noText: 'لم نفهم كلامًا واضحًا.', textNote: 'كتابة آلية قد تخطئ، وخصوصًا في اللهجات. الكلمات المظللة هي ما أثار انتباه وكيل الكلام.',
    twinT: 'اسمع توأم هذا الصوت', twinP: 'صنع جهازك الآن نسخة صناعية بدائية من أول أربع ثوانٍ، ولم يرسلها ولم يحفظها. قارن بأذنك.', twinA: 'الأصل', twinB: 'التوأم',
    stamp: (n, d, w, h) => `الملف: ${n}. المدة: ${d}. وقت الفحص: ${w}. بصمة الملف SHA-256: ${h}`,
    theftH: 'هكذا يُسرق الصوت', theftP: 'مقطع قصير منشور قد يكفي لصنع نسخة تتكلم بلسان صاحبه، وتقول ما لم يقله.', theftA: 'خيوط صوت شاب تنتقل من فمه وتنسج رأسًا بلا ملامح يشبهه.',
    stageL: 'المجلس يفحص الصوت', stSkip: 'تخطَّ العرض', stOpen: 'المجلس ينعقد', stJudge: 'الحَكَم', stJudgeP: 'يزن ما وجده الوكلاء',
    council: 'كيف يحكم المجلس؟', councilP: 'كل وكيل يسأل سؤالًا واحدًا، ولا أحد يحكم وحده. وقد جرّبنا أسئلتهم على تسجيلات عربية، فأعطينا كل وكيل الدور الذي أثبت أنه يصلح له.',
    counts: 'أساس الحكم', little: 'يزيد الشك قليلًا', advice: 'يحدد النصيحة', guides: 'يوجّه الحَكَم', points: 'يدلّك على المواضع', research: 'تجربة بحثية',
    whyDialect: k => `اللهجة أقرب إلى ${T.ar['d_' + k] === 'شامية' ? 'الشامية' : 'الإماراتية أو الخليجية'}، ولم نختبر النموذج عليها بعد، فطلب الحَكَم أدلة أقوى.`,
    aDialect: 'يقدّر لهجة المتحدث من كلماته: إماراتية أو مصرية أو غيرهما.', bDialect: 'يوجّه الحَكَم: إن كانت لهجةً لم نختبرها بعد، طلب أدلة أقوى قبل أن يحكم.',
    aBreath: 'يتتبع التوقف والتنفس بين الجمل، ويعلّم مواضعهما لتسمعها بنفسك.', bBreath: 'يدلّك ولا يحكم، لأن الأصوات المزيفة صارت تقلّد النَّفَس.',
    aMachine: 'نموذج ذكاء اصطناعي تعلّم من مئات التسجيلات العربية الحقيقية والمزيفة.', bMachine: 'يبحث في كل أربع ثوانٍ عن آثار التوليد، ورأيه هو الأثقل في الحكم.',
    aPlace: 'يسمع ما وراء الكلام: ضوضاء المكان والسكون بين الكلمات.', bPlace: 'إن وجد صمتًا تامًا لا يحدث في مكان حقيقي، زاد شكّ الحَكَم قليلًا.',
    aWords: 'يكتب ما قيل، ويبحث عن حيل المحتالين: المال والاستعجال والسرية.', bWords: 'يحدد النصيحة، فيحذّرك حتى إن كان الصوت حقيقيًا.',
    aTwin: 'يصنع داخل جهازك نسخة صناعية من الصوت، لتقارن بينهما بأذنك.', bTwin: 'يقيس المسافة بينهما لأجل البحث، ولن تدخل في الحكم حتى نتأكد من فائدتها.',
    report: 'أبلغ قبل أن يتكرر', reportP: 'إن حوّلت مالًا أو أعطيت رمزًا، فاتصل ببنكك أولًا من الرقم المكتوب على بطاقتك، ثم أبلغ.',
    r901: 'شرطة دبي', r901p: 'للبلاغات غير الطارئة', r800: 'خدمة أمان، شرطة أبوظبي', r800p: 'أو رسالة نصية إلى 2828', r999: 'الطوارئ', r999p: 'عند الخطر المباشر في أي إمارة', rweb: 'منصة eCrime، شرطة دبي', rwebp: 'بلاغ إلكتروني عن الجرائم الإلكترونية', reportN: 'لا ترسل «رمسة» بلاغًا نيابة عنك، وليست تابعة لأي من هذه الجهات.',
    limits: 'ما نعرفه وما لا نعرفه', nCaught: n => `من ${n} مقطعًا مزيفًا قال عنها وكيل الآلة: مزيفة`, nCleared: n => `من ${n} مقطعًا حقيقيًا قال عنها: لا أرى توليدًا`, nFalse: 'من المقاطع الحقيقية اتُّهمت بالخطأ', nUnsure: 'من كل المقاطع قال فيها: لا أجزم',
    l1: '«رمسة» نموذج أولي من إعداد طالب، ونتيجتها ليست دليلًا قضائيًا.', l2: 'تخطئ في الاتجاهين: قد تشك في صوت حقيقي، وقد يفوتها صوت مزيف.', l3: 'الرسالة القصيرة أو المشوشة تحصل على فحص محدود، قد يحذّرك لكنه لا يطمئنك.', l4: 'الفيديو يُفحص صوته فقط، أما الصورة فلا تُفحص بعد.', l5: 'هذه الأرقام من تسجيلات سعودية ومصرية وفصيحة ضُغطت كما تضغط تطبيقات المراسلة. لم نختبر أصواتًا إماراتية بعد، وقد تقل الدقة مع أدوات توليد أحدث.',
    foot: 'مشروع مستقل لتحدي DeepfakeX، من إعداد معاذ إبراهيم.', code: 'الشيفرة على GitHub', motto: 'ليس كل كلامٍ يُصدَّق',
    consent: 'هل نرسل نص الرسالة إلى الحَكَم الذكي؟', consentP: 'يذهب إليه نص الكلام وملاحظات الوكلاء فقط. الصوت يبقى في جهازك.', yes: 'أرسل النص', no: 'اكتفِ بالقواعد الثابتة', close: 'إغلاق',
    aContrast: 'تباين عالٍ', aSize: 'تكبير النص', aSpace: 'تباعد النص', aLine: 'ارتفاع السطر', aFont: 'قراءة أسهل', aLinks: 'إبراز الروابط', aMotion: 'إيقاف الحركة', aImages: 'إخفاء الرسوم', aCursor: 'مؤشر كبير', aGray: 'بلا ألوان', aSpeak: 'قراءة النتيجة', aSimple: 'عرض مبسّط', aReset: 'إعادة الضبط', aKey: 'تفتح هذه القائمة أيضًا بالضغط على Alt + A.', on: 'مفعّل', level: n => `الدرجة ${n}`,
    dialect: 'اللهجة', breath: 'النَّفَس', machine: 'الآلة', place: 'المكان', words: 'الكلام', twin: 'التوأم',
    qDialect: 'كيف يتكلم صاحب الصوت؟', qBreath: 'أين يتوقف ويتنفس؟', qMachine: 'هل في الصوت آثار توليد؟', qPlace: 'هل المكان حوله حقيقي؟', qWords: 'هل يطلب ما يطلبه المحتال؟', qTwin: 'هل يشبه نسخته الصناعية؟',
    dialectFew: 'الكلام المفهوم قليل، فلم نقدّر اللهجة.', dialectNone: 'لم نجد كلمات تميّز لهجة بعينها.', dialectMix: a => `${a.length > 1 ? 'خليط' : 'الأقرب'}: ${a.map(([k, v]) => `${T.ar['d_' + k]} ${v}%`).join('، ')}. الخلط بين اللهجات طبيعي، ولا يُحسب على المتحدث.`, d_gulf: 'إماراتية أو خليجية', d_egypt: 'مصرية', d_saudi: 'سعودية', d_levant: 'شامية', d_msa: 'فصحى',
    breathShort: 'المقطع أقصر من أن نحكم على التنفس فيه.', breathRun: s => `كلام متصل مدته ${s} ثانية بلا توقف واضح. هذا غير معتاد.`, breathHeard: n => `وجدنا ${pl(n, 'موضعًا واحدًا يشبه التنفس', 'موضعين يشبهان التنفس', 'مواضع تشبه التنفس', 'موضعًا يشبه التنفس')}. لا نعدّ ذلك دليلًا، لأن الأدوات الحديثة تقلّد النَّفَس.`, breathNone: 'التوقفات طبيعية، لكن صوت التنفس غير مسموع. قد تحذفه تطبيقات المراسلة.',
    placeDead: 'في التسجيل صمت تام لا يحدث في مكان حقيقي. قد يكون السبب توليدًا، أو إزالة ضوضاء تلقائية.', placeJump: 'تتغيّر خلفية الصوت فجأة. يحدث هذا في تسجيلات حقيقية أيضًا، فلا يُحسب دليلًا.', placeFew: 'لا توجد توقفات كافية لسماع خلفية المكان.', placeCalm: 'خلفية الصوت ثابتة تقريبًا من أوله إلى آخره.',
    machineNone: 'لم يجد النموذج كلامًا كافيًا.', machineAlert: 'في الصوت أنماط تشبه ما تنتجه أدوات التوليد.', machineCalm: 'لم يجد النموذج أنماط توليد واضحة.', machineUnsure: 'إشارات النموذج متقاربة، فلا يميل إلى جهة.',
    twinOff: 'يحتاج التوأم إلى ثانيتين على الأقل.', twinGap: n => `المسافة بين الأصل وتوأمه ${n} من 100. هذه إشارة بحثية، ولا تدخل في الحكم.`,
    wordsFew: 'لم نفهم من الكلام ما يكفي.', wordsNone: 'لم نجد في الكلام أسلوب احتيال معروفًا.', wordsSigns: a => `في الكلام: ${a.map(k => T.ar['s_' + k]).join('، ')}.`, s_code: 'يطلب رمزًا أو بيانات سرية', s_money: 'يتحدث عن مال أو تحويل', s_rush: 'يستعجل', s_secret: 'يطلب السرية', s_power: 'يتكلم باسم جهة رسمية', s_trouble: 'يذكر ضائقة أو حادثًا', s_link: 'يطلب فتح رابط أو تطبيق',
    pRun: 'كلام متصل بلا توقف', pBreath: 'موضع يشبه التنفس', pDead: 'صمت تام بلا أي خلفية', pJump: 'تغيّر مفاجئ في خلفية الصوت', pMachine: 'أنماط تشبه الصوت المولَّد'
  },
  en: {
    title: 'RAMSA: Is this voice real?', skip: 'Skip to the check', home: 'RAMSA home', navCouncil: 'The council', navReport: 'Report numbers', navLimits: 'Accuracy', access: 'Access', accessFull: 'Accessibility', lang: 'العربية', langLabel: 'التبديل إلى العربية',
    h1: 'Your son’s voice. Is it him?', sub: 'Any voice can now be copied. RAMSA checks a voice note before you believe it, shows you what is wrong, and tells you what to do.',
    sWho: 'My son Ahmed', sNum: 'Unknown number', sHear: 'Play the scene with sound', sMute: 'Stop the sound', sAgain: 'Replay', sNote: 'A staged scene with a generated voice', sStop: 'Stop. Do not pay.', sAria: 'Animated scene: a message in a son’s voice asks for money. It is woven, and the Words agent catches the request for money, the rush and the secrecy. The advice appears: stop, do not pay.', fTrouble: 'trouble', fMoney: 'money', fRush: 'rush', fSecret: 'secrecy', sep: ', ',
    pick: 'Choose a voice note', rec: 'Record your voice', stop: 'Stop recording', sample: 'Try a fake example', privacy: 'The recording never leaves your device.',
    loom: 'A moving weave inspired by Al Sadu that changes with sound', judge: 'Judge',
    reading: 'Reading the file', preparing: 'Preparing the model', download: (a, b) => `Downloading the model, once only: ${a} of ${b} MB`, hearing: 'The Machine agent is listening', twinning: 'The Twin agent is weaving its copy', writing: 'The Words agent is writing what was said', weighing: 'The judge is weighing the evidence', done: 'Check complete', recording: s => `Recording ${s}. Speak for at least ten seconds.`, recorded: 'Live recording', sampleName: 'AI-generated example (Munsit voice)',
    eFile: 'We could not read this file. Try another voice note, or an MP3.', eShort: 'The clip is under one second. Try a longer one.', eSilent: 'We heard no speech in this clip.', eNet: 'The check stopped. Make sure you are online, then try again.', eMic: 'We could not use the microphone. Allow it in your browser settings, or choose a file.',
    alert: 'Noticed something', calm: 'Nothing to note', unsure: 'Cannot say', off: 'Did not take part', work: 'Checking',
    vFake: 'Likely fake', vClear: 'No signs of forgery found', vUnclear: 'Not enough evidence', vScam: 'Careful: this message uses a scam tactic',
    about: t => `On the voice itself: ${t.charAt(0).toLowerCase() + t.slice(1)}.`, whyClear: 'The Machine agent found no clear traces of generation, and no one on the council objected.', whyUnclear: 'The signals are too close together to support a decision.', whyLimited: a => `This was a limited check: ${a.map(k => T.en[k]).join(', ')}.`,
    gShort: 'there are under four seconds of speech', gNoisy: 'the noise is close to the level of the voice', gClip: 'the sound is distorted', gBand: 'the quality is low, as if over a phone line',
    now: 'What do I do now?', actScam: 'Do not transfer money or send any code. The message uses a scam tactic, whether the voice is fake or real.', actFake: 'Do not rely on this voice. Check with its owner yourself before doing anything.', actSome: 'Slow down. Check who is speaking before you do what they ask.', actClear: 'No signs does not mean the voice is certainly real. If it asks for something, check with the person.', actUnclear: 'We cannot say. Treat the voice as possibly fake until you have checked with its owner.',
    safe: 'If you are asked for money or a code, hang up and call the person or organisation on a number you already know.',
    byRules: 'This opinion came from fixed rules applied to the agents’ evidence.', byAI: 'The AI judge wrote this opinion from the agents’ evidence.', judgeDown: 'The AI judge could not be reached, so fixed rules were used.', cut: s => `Only the first ${s} seconds were checked.`,
    readOut: 'Listen to the result', print: 'Save the report as PDF', again: 'Check another voice', callNow: 'Report numbers',
    woven: 'This voice, woven', legend: 'Every voice weaves a piece that never repeats. Press the weave to hear that moment.', kVoice: 'Voice', kHiss: 'Hissing sounds and breath', kQuiet: 'Quiet', kCut: 'Cut threads: a moment the council marked', noMarks: 'The council did not mark a specific moment.', listen: (a, b) => `${a} to ${b}`, by: n => `${n} agent`,
    said: 'What the council said', text: 'What was said', noText: 'We could not make out clear speech.', textNote: 'Automatic transcript. It makes mistakes, especially with dialects. Highlighted words caught the Words agent’s attention.',
    twinT: 'Hear this voice’s twin', twinP: 'Your device has just made a crude synthetic copy of the first four seconds. It was not sent or saved. Compare them by ear.', twinA: 'Original', twinB: 'Twin',
    stamp: (n, d, w, h) => `File: ${n}. Length: ${d}. Checked: ${w}. SHA-256 fingerprint: ${h}`,
    theftH: 'This is how a voice is stolen', theftP: 'A short clip posted online can be enough to build a copy that speaks in someone’s voice and says things they never said.', theftA: 'Threads of a young man’s voice leave his mouth and weave a faceless head shaped like his.',
    stageL: 'The council is checking the voice', stSkip: 'Skip the show', stOpen: 'The council is in session', stJudge: 'The judge', stJudgeP: 'Weighing what the agents found',
    council: 'How does the council decide?', councilP: 'Each agent asks one question, and no one decides alone. We tried their questions on Arabic recordings. So each agent has the role it proved fit for.',
    counts: 'The main evidence', little: 'Adds a little doubt', advice: 'Sets the advice', guides: 'Guides the judge', points: 'Shows you where to listen', research: 'A research trial',
    whyDialect: k => `The dialect is closest to ${T.en['d_' + k]}, which we have not tested the model on yet, so the judge asked for stronger evidence.`,
    aDialect: 'Estimates the speaker’s dialect from their words: Emirati, Egyptian or another.', bDialect: 'Guides the judge. If we have not tested that dialect yet, the judge asks for stronger evidence.',
    aBreath: 'Follows the pauses and breaths between sentences, and marks them so you can listen.', bBreath: 'It points but does not judge, because fake voices now imitate breath.',
    aMachine: 'An AI model that learned from hundreds of real and fake Arabic recordings.', bMachine: 'Looks for traces of generation every four seconds. Its view weighs the most.',
    aPlace: 'Listens behind the speech: the noise of the place and the quiet between words.', bPlace: 'Total silence does not occur in a real place. If it finds any, the judge’s doubt grows a little.',
    aWords: 'Writes down what was said and looks for scam tactics: money, rush and secrecy.', bWords: 'Sets the advice, so you are warned even if the voice is real.',
    aTwin: 'Builds a synthetic copy of the voice on your device, so you can compare them by ear.', bTwin: 'Measures the distance between them for research. It stays out of the decision until we know it helps.',
    report: 'Report it now', reportP: 'If you sent money or gave out a code, first call your bank on the number printed on your card. Then report it.',
    r901: 'Dubai Police', r901p: 'For non-emergency reports', r800: 'Aman service, Abu Dhabi Police', r800p: 'Or text 2828', r999: 'Emergency', r999p: 'For immediate danger, in any emirate', rweb: 'eCrime platform, Dubai Police', rwebp: 'Report cybercrime online', reportN: 'RAMSA does not send reports for you, and is not part of any of these organisations.',
    limits: 'What we know, and what we do not', nCaught: n => `of ${n} fake clips were called fake by the Machine agent`, nCleared: n => `of ${n} real clips were found to have no traces of generation`, nFalse: 'of the real clips were wrongly accused', nUnsure: 'of all clips got the answer: cannot say',
    l1: 'RAMSA is a first prototype made by a student. Its result is not legal proof.', l2: 'It makes mistakes both ways. It can doubt a real voice, and it can miss a fake one.', l3: 'A short or noisy message gets a limited check, which may warn you but never reassures you.', l4: 'For videos, only the sound is checked. The picture is not examined yet.', l5: 'These numbers come from Saudi, Egyptian and Standard Arabic recordings, compressed the way messaging apps do. We have not tested Emirati voices yet, and accuracy may fall with newer generators.',
    foot: 'An independent entry for the DeepfakeX Challenge, by Moaz Ibrahim.', code: 'Code on GitHub', motto: 'Not all talk should be believed',
    consent: 'Send the transcript to the AI judge?', consentP: 'Only the written words and the agents’ notes are sent. The sound stays on your device.', yes: 'Send the text', no: 'Use the fixed rules', close: 'Close',
    aContrast: 'High contrast', aSize: 'Larger text', aSpace: 'Text spacing', aLine: 'Line height', aFont: 'Easier reading', aLinks: 'Highlight links', aMotion: 'Stop motion', aImages: 'Hide graphics', aCursor: 'Large cursor', aGray: 'No colour', aSpeak: 'Read results aloud', aSimple: 'Simple view', aReset: 'Reset everything', aKey: 'You can also open this menu with Alt + A.', on: 'On', level: n => `Level ${n}`,
    dialect: 'Dialect', breath: 'Breath', machine: 'Machine', place: 'Place', words: 'Words', twin: 'Twin',
    qDialect: 'How does this person speak?', qBreath: 'Where do they pause and breathe?', qMachine: 'Are there traces of generation?', qPlace: 'Is the place around them real?', qWords: 'Do they ask for what a scammer asks for?', qTwin: 'Does it resemble its synthetic copy?',
    dialectFew: 'Too few words were understood to estimate the dialect.', dialectNone: 'We found no words that mark a particular dialect.', dialectMix: a => `${a.length > 1 ? 'A mix' : 'Closest to'}: ${a.map(([k, v]) => `${T.en['d_' + k]} ${v}%`).join(', ')}. Mixing dialects is natural and never counts against the speaker.`, d_gulf: 'Emirati or Gulf', d_egypt: 'Egyptian', d_saudi: 'Saudi', d_levant: 'Levantine', d_msa: 'Standard Arabic',
    breathShort: 'The clip is too short to judge the breathing.', breathRun: s => `${s} seconds of speech with no clear pause. That is unusual.`, breathHeard: n => `We found ${n === 1 ? 'one moment that sounds' : n + ' moments that sound'} like breathing. That is not proof, because newer tools imitate breath.`, breathNone: 'The pauses are natural, but no breathing can be heard. Messaging apps may remove it.',
    placeDead: 'The recording has total silence, which does not occur in a real place. The cause could be generation or automatic noise removal.', placeJump: 'The background changes suddenly. This happens in real recordings too, so it is not proof.', placeFew: 'There are not enough pauses to hear the background.', placeCalm: 'The background stays about the same from start to end.',
    machineNone: 'The model did not find enough speech.', machineAlert: 'The voice has patterns like those that generation tools leave.', machineCalm: 'The model found no clear traces of generation.', machineUnsure: 'The model’s signals are close together, so it leans neither way.',
    twinOff: 'The twin needs at least two seconds.', twinGap: n => `The distance between the original and its twin is ${n} out of 100. This is a research signal and is left out of the decision.`,
    wordsFew: 'We did not understand enough of the speech.', wordsNone: 'We found no known scam tactic in the words.', wordsSigns: a => `The speaker ${a.map(k => T.en['s_' + k]).join(', ')}.`, s_code: 'asks for a code or private details', s_money: 'talks about money or a transfer', s_rush: 'rushes you', s_secret: 'asks for secrecy', s_power: 'claims to be an authority', s_trouble: 'mentions trouble or an accident', s_link: 'asks you to open a link or app',
    pRun: 'Speech with no pause', pBreath: 'A moment like breathing', pDead: 'Total silence, no background at all', pJump: 'Sudden change in the background', pMachine: 'Patterns like a generated voice'
  }
};

export let lang = 'ar';
export const setLang = l => { lang = l === 'en' ? 'en' : 'ar'; };
export const t = (k, ...a) => { const v = T[lang][k]; return typeof v === 'function' ? v(...a) : v ?? k; };

// Headlines are vector outlines, one per word, so they wrap like text and screen readers get the real words.
export function big(node, text) {
  const words = text.split(' ');
  if (words.some(w => !WORDS[w])) { node.textContent = text; return; }
  const read = document.createElement('span'); read.className = 'sr'; read.textContent = text;
  node.replaceChildren(read, ...words.flatMap(w => {
    const [width, d] = WORDS[w], s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS(s.namespaceURI, 'path');
    s.setAttribute('viewBox', `0 -1000 ${width} 1400`); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'gl'); s.style.width = width / 1000 + 'em'; p.setAttribute('d', d); s.append(p); return [s, (node.id === 'h1' || node.parentNode?.id === 'sStop') && w.endsWith('.') ? document.createElement('br') : ' '];
  }));
}
