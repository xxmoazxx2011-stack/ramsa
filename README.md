# RAMSA | رمسة

**Arabic Voice Verification System | نظام التحقق من الصوت العربي**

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
| Breath | Pauses, breaths, long speech without a pause | Signal measurements | Never (see results) |
| Place | Digital silence, sudden changes in background sound | Signal measurements | Silence counts a little |
| Words | Money, codes, urgency, secrecy | Whisper transcript + published word rules | Sets the advice, not the fake/real call |
| Dialect | Estimates the dialect mix | Transcript word lists | Never |
| Twin | Rebuilds the clip synthetically and compares the two | Mel + Griffin-Lim rebuild, then deleted | Never. Research only |

3. **Judge.** Fixed rules in [`js/judge.js`](js/judge.js) give *likely fake*, *no signs of forgery found*, or *not enough evidence*. An optional AI judge ([`worker/`](worker)) can explain the evidence through an API. It receives text only, after the visitor agrees, and it can be more careful than the rules but never more certain.
4. **Report** with the file's SHA-256 fingerprint and one fixed safety line: if you are asked for money or a code, hang up and call a number you already know.

## Measured results

Testing is under way. Measured numbers will be added here.

## Accessibility

Arabic and English. An access menu (Alt + A) offers larger text, high contrast, text spacing, line height, easier reading, highlighted links, stopped motion, hidden graphics, a large cursor, no colour, read-aloud results and a simple view. Keyboard use, screen-reader labels and reduced-motion settings are supported.

## Run it

It is a static site with no build step:

```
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
- The built-in example is an AI-generated voice from Munsit, written and made for this demo. It imitates no real person.

---

<div dir="rtl">

## بالعربية

«رمسة» نموذج أولي يفحص الرسائل الصوتية العربية داخل جهازك، من دون رفع التسجيل. يوضح هل الصوت مزيف على الأرجح، ولماذا، وفي أي ثانية، ثم يخبرك ماذا تفعل. قد يخطئ في الاتجاهين، ونتيجته إرشادية وليست دليلًا قضائيًا. التفاصيل في [ملف PDF](docs/RAMSA.pdf).

</div>
