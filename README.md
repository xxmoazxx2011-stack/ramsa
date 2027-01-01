# RAMSA | رمسة

**Arabic Voice Verification System | نظام التحقق من الصوت العربي**

### [▶ Open the live site | افتح الموقع](https://xxmoazxx2011-stack.github.io/ramsa/)

![The opening scene: a message in a son's voice is woven and its warning signs are caught](docs/img/opening.jpg)

*Ramsa* means "talk" in Emirati Arabic, and is also a name for the dialect itself. Not all talk should be believed.

Someone receives a suspicious voice note. RAMSA says whether it is likely fake, **why**, and which seconds to listen to. It also reads what was said, because a real voice can still be running a scam.

Entry for the **Deepfake Detection & Analysis** track of the DeepfakeX Challenge. This is a first working prototype, built by a student. 📄 [Concept paper (PDF, Arabic)](docs/RAMSA.pdf)

## How it works

Everything runs inside the browser. The recording is never uploaded. While it is checked, the voice is woven into a band inspired by Al Sadu: red for voice, green for hissing sounds, navy for quiet. Where the council noticed something, the threads are cut, and a tap plays that moment.

1. **Quality gate.** A short or damaged clip gets a *limited check*. A limited check may warn, but it can never reassure.
2. **Six agents** examine different sides of the recording:

| Agent | What it does | How | Counts in the verdict? |
|---|---|---|---|
| Machine | Looks for traces of speech generation | Whisper encoder features + a small classifier trained on Arabic real and fake speech | Yes, the main signal |
| Breath | Pauses, breaths, long speech without a pause | Signal measurements | No. It marks moments to listen to |
| Place | Digital silence, sudden changes in background sound | Signal measurements | Silence counts a little |
| Words | Money, codes, urgency, secrecy | Whisper transcript + published word rules | Sets the advice, not the fake/real call |
| Dialect | Estimates the dialect mix | Transcript word lists | It guides the judge: for a dialect the model was not tested on, stronger evidence is needed. It never counts against the speaker |
| Twin | Rebuilds the clip synthetically and compares the two | Mel + Griffin-Lim rebuild, then deleted | Never. Research only |

3. **Judge.** Fixed rules in [`js/judge.js`](js/judge.js) give *likely fake*, *no signs of forgery found*, or *not enough evidence*. An optional AI judge ([`worker/`](worker)) can explain the evidence through an API. It receives text only, after the visitor agrees, and it can be more careful than the rules but never more certain.
4. **Report** with the file's SHA-256 fingerprint and one fixed safety line: if you are asked for money or a code, hang up and call a number you already know.

![The council in 3D while a voice is being checked](docs/img/council-3d.jpg)

## Measured results

The Machine agent learned from 855 Arabic clips. It was then tested once on 117 to 118 different clips that played no part in training or tuning, using the same scoring as the site (fake above 0.7, clear below 0.3, otherwise "cannot say").

| | Original audio | Opus, 20 kbit/s (like a messaging app) |
|---|---|---|
| Fake clips caught | 50 of 72 (69%) | 48 of 71 (68%) |
| Fake clips wrongly cleared | 3 of 72 (4%) | 4 of 71 (6%) |
| Real clips cleared | 37 of 46 (80%) | 37 of 46 (80%) |
| Real clips wrongly accused | 2 of 46 (4%) | 4 of 46 (9%) |

The rest got the answer "cannot say". Read this with care:

- It is one small test from the same collection as the training data (Saudi, Egyptian and Standard Arabic). **Emirati voices have not been tested yet.**
- On our own example, made with a generator that is not in the collection, the Machine agent answered "cannot say". The Words agent caught the scam.

We also tried the other agents on 130 clips, and changed the rules to match what we saw:

- Breath-like sounds appeared in 41% of fakes and 26% of real clips, so breathing is never treated as proof.
- Digital silence appeared in 37% of fakes and 12% of real clips, so it counts a little.
- Sudden background changes appeared in 14% of fakes and 19% of real clips, so they are only pointed out.
- The twin has not been validated, so it is left out of the decision.

## Accessibility

Arabic and English. An access menu (Alt + A) offers larger text, high contrast, text spacing, line height, easier reading, highlighted links, stopped motion, hidden graphics, a large cursor, no colour, read-aloud results and a simple view. Keyboard use, screen-reader labels and reduced-motion settings are supported.

## Run it

It is a static site. The source is in `js/` and `css/`. After a change, `sh build.sh` packs it into `dist/` for older browsers and refreshes the version stamps.

```
sh build.sh
python3 -m http.server 8000
```

The first check downloads the speech model (about 200 MB), then the browser keeps it. A recent Chrome or Edge with WebGPU is fastest.

## Limits

- It makes mistakes in both directions. Results are guidance, not legal proof.
- Generators it has not seen, heavy noise and recordings replayed through a speaker will lower its accuracy.
- Videos are checked through their soundtrack only. The picture is not examined.
- This is an independent student entry, not an official Dubai Police project. Operation by Dubai Police and the eCrime link are proposals.

## Credits

- [Whisper](https://github.com/openai/whisper) base (MIT), as [`onnx-community/whisper-base`](https://huggingface.co/onnx-community/whisper-base), running on [Transformers.js](https://github.com/huggingface/transformers.js) (Apache-2.0).
- The classifier was trained and tested on [ArA-DF-2026](https://huggingface.co/datasets/ArabicSpeech/ArA-DF-2026) by ArabicSpeech. No recordings from it are stored or shared here; check its licence before any commercial use.
- Fonts: Readex Pro, Handjet and Aref Ruqaa (SIL OFL), with licences in [`fonts/`](fonts). Headlines are drawn in Thmanyah Sans as outlines. The font file itself is not included, in line with its licence.
- Illustrations: generated with ChatGPT by Moaz Ibrahim for this project, then cut out and animated in code. They show no real person.
- The robot agents: drawn and animated in code (`js/robots.js`), from a storyboard that Moaz Ibrahim generated with an image tool.
- The 3D council is built in code with [three.js](https://github.com/mrdoob/three.js) (MIT). It runs beside the real check and shows each agent's real finding. It can be skipped, and it stays off when motion is turned off or WebGL is missing.
- The built-in example is an AI-generated voice from Munsit, written and made for this demo. It imitates no real person.

---

<div dir="rtl">

## بالعربية

«رمسة» نموذج أولي يفحص الرسائل الصوتية العربية داخل جهازك، من دون رفع التسجيل. يوضح هل الصوت مزيف على الأرجح، ولماذا، وفي أي ثانية، ثم يخبرك ماذا تفعل. قد يخطئ في الاتجاهين، ونتيجته إرشادية وليست دليلًا قضائيًا. التفاصيل في [ملف PDF](docs/RAMSA.pdf).

</div>
