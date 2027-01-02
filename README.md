# RAMSA | رمسة

**Arabic Voice Verification System | نظام التحقق من الصوت العربي**

### [▶ Open the live site | افتح الموقع](https://xxmoazxx2011-stack.github.io/ramsa/)

![The opening scene: a robot agent sits by a grandfather, hears a message in a son's voice and raises the alarm as the scam words arrive](docs/img/opening.jpg)

*Ramsa* means "talk" in Emirati Arabic, and is also a name for the dialect itself. Not all talk should be believed.

Someone receives a suspicious voice note or video. RAMSA says whether the voice is likely fake, **why**, and which seconds to listen to. It also reads what was said, because a real voice can still be running a scam.

> **بالعربية:** تفحص «رمسة» الرسالة الصوتية أو الفيديو داخل متصفحك، فتخبرك هل يبدو الصوت مزيفًا، ولماذا، وفي أي ثانية، وماذا تفعل الآن. التسجيل لا يغادر جهازك.

Entry for the **Deepfake Detection & Analysis** track of the DeepfakeX Challenge. A first working prototype, built by a student.

[Live site](https://xxmoazxx2011-stack.github.io/ramsa/) · [Concept paper (PDF, Arabic)](docs/RAMSA.pdf) · [How it decides](#how-the-council-decides) · [Measured results](#measured-results) · [Limits](#limits)

![The agents, drawn as one family of robots](docs/img/robots.jpg)


[![Watch the RAMSA film](docs/img/film.jpg)](https://xxmoazxx2011-stack.github.io/ramsa/#watch)

The site also has a 45-second film and a screen recording of a real check.

## The agents

Everything runs inside the browser. The recording is never uploaded.

| Agent | The question it asks | How | Role in the verdict |
|---|---|---|---|
| **Machine** | Are there traces of generation? | Whisper encoder features + a small classifier trained on Arabic real and fake speech | The main evidence |
| **Place** | Is the place around the speaker real? | Digital silence, sudden background changes | Total silence adds a little doubt |
| **Dialect** | How does this person speak? | Word lists on the transcript | Guides the judge: an untested dialect needs stronger evidence. Never counts against the speaker |
| **Words** | Do they ask for what a scammer asks for? | Whisper transcript + published word rules | Sets the advice, even for a real voice |
| **Breath** | Where do they pause and breathe? | Signal measurements | Points to moments only |
| **Twin** | Does it resemble its synthetic copy? | Mel + Griffin-Lim rebuild, then deleted | Research only |
| **Lips** *(video)* | Does the mouth move with the words? | MediaPipe Face Mesh: mouth opening per frame against loudness | Points to moments only |
| **Sun** *(video)* | Does the shadow fit the claimed place and time? | Sun position (NOAA method) against a shadow the visitor marks | Answers separately |

## How the council decides

It is **not a vote**. Each piece of evidence weighs as much as it proved worth in testing. The rules are fixed and public in [`js/judge.js`](js/judge.js), and the site has interactive scales that run that same code.

```mermaid
flowchart LR
  A[Voice note or video] --> Q{Quality gate}
  Q --> M[Machine: score 0 to 100]
  Q --> P[Place: total silence adds 6]
  Q --> D[Dialect: untested raises the bar]
  Q --> W[Words: scam tactics]
  M --> J((Judge))
  P --> J
  D --> J
  J --> V[Likely fake / No signs found / Not enough evidence]
  W --> N[Advice: what to do now]
  V --> R[Report + the file's seal]
  N --> R
```

| Score after adding Place | Usual limits | Gulf or Levantine dialect |
|---|---|---|
| Likely fake | above 72.5 | above 82.5 |
| Not enough evidence | 27.5 to 72.5 | 17.5 to 82.5 |
| No signs of forgery found | below 27.5 | below 17.5 |

- A short or damaged clip gets a *limited check*. It may warn, but it can never reassure.
- If the words ask for a code, or for money in a rush, the visitor is warned whatever the voice score says.
- An optional AI judge ([`worker/`](worker)) can explain the evidence through an API. It receives text only, after the visitor agrees, and can be more careful than the rules but never more certain. It is not switched on in the live site.

![The council in 3D while a voice is being checked](docs/img/council-3d.jpg)

## Forward it, before you send the money

- **Works now, on Telegram:** forward a voice note or a written message to [@RamsaCheckBot](https://t.me/RamsaCheckBot). It answers what to do, why, and what it heard. This is a trial that runs on the project's own computer, so it can be slow or offline. It listens with Whisper large-v3-turbo, a larger model than the one on the site. Messages to a Telegram bot pass through Telegram's servers. The program deletes the audio after the check.
- **Run it yourself:** `npm run telegram` inside `bot/`, or `start-telegram.bat` on Windows. It needs only a bot token. [`bot/server-setup.sh`](bot/server-setup.sh) puts it on an Ubuntu server so it answers day and night.
- **Next in the plan, WhatsApp:** one saved number, "RAMSA", so people can forward a message straight from WhatsApp. The program is built but no number is active. [WhatsApp policy](https://whatsappbusiness.com/policy/) does not let law enforcement agencies use the business platform, so a non-police body would have to run it, while reports still go to the police.
- **WhatsApp program:** [`bot/`](bot/) also answers voice notes sent to a Meta test number, with the same agents and judge as the site. Run `npm install` and `npm start` inside it, or `start-windows.bat`. It keeps no recordings, rejects messages Meta did not sign, and stores its keys only in a local `bot/.env`. `npm test` runs it against a pretend Meta server.
- **Works today on Android:** add the site to the phone from Chrome, then share a voice note to RAMSA. The check runs inside the phone (`manifest.webmanifest`, `sw.js`, `js/forward.js`).

## The seal and the report

- **A seal for every file.** The file's SHA-256 fingerprint is drawn as a Sadu motif with a short code. The same file always gets the same seal, and a changed file gets a different one. It shows that the file is unchanged. It is not an official stamp.
- **A PDF report** with the verdict, the marked moments and the seal.
- **Reporting stays with the person.** The site lists 901, 800 2626, 999 and the [eCrime platform](https://www.dubaipolice.gov.ae/app/services/ecrime), with steps for adding the report. RAMSA sends nothing by itself.

## Measured results

The Machine agent learned from 855 Arabic clips. It was then tested once on 117 to 118 different clips that played no part in training or tuning, using the same scoring as the site (fake above 0.7, clear below 0.3, otherwise "cannot say").

| | Original audio | Opus, 20 kbit/s (like a messaging app) |
|---|---|---|
| Fake clips caught | 50 of 72 (69%) | 48 of 71 (68%) |
| Fake clips wrongly cleared | 3 of 72 (4%) | 4 of 71 (6%) |
| Real clips cleared | 37 of 46 (80%) | 37 of 46 (80%) |
| Real clips wrongly accused | 2 of 46 (4%) | 4 of 46 (9%) |

The rest got the answer "cannot say". Read this with care:

- It is one small test from the same collection as the training data (Saudi, Egyptian and Standard Arabic). Fake Emirati voices and English voices have not been tested yet.
- **Real Emirati voices:** on 326 clips from [Casablanca](https://huggingface.co/datasets/UBC-NLP/Casablanca) and [Mixat](https://huggingface.co/datasets/sqrk/mixat-tri), compressed to Opus at 20 kbit/s, the Machine agent wrongly accused 4 (1.2%). The clips were used for testing only and are not stored here.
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

## Repository map

| Path | What is there |
|---|---|
| `js/app.js` | The check from start to finish |
| `js/experts.js`, `js/lips.js`, `js/sun.js` | The agents |
| `js/judge.js`, `js/scales.js` | The rules, and the interactive scales that use them |
| `js/seal.js` | The seal drawn from the file's fingerprint |
| `js/robots.js`, `js/majlis.js`, `js/loom.js` | The robots, the 3D council and the weave |
| `js/i18n.js` | Every word on the site, in Arabic and English |
| `worker/` | The optional AI judge |

## Limits

- The Words agent reads Arabic and English. The spoken language is recognised automatically. The English wording rules are new and have only been tried on a few written examples.
- It makes mistakes in both directions. Results are guidance, not legal proof.
- Generators it has not seen, heavy noise and recordings replayed through a speaker will lower its accuracy.
- The Lips agent was tried on seven real talking clips only. Matching mouth movement to loudness was too weak to call a video fake, so it marks just one thing: speech of 0.8 seconds or more with the mouth shut. None of the seven had that, but a voice-over would.
- The Sun agent assumes an upright object, flat ground and a level camera. "No conflict" does not prove the claimed time.
- No agent looks for a swapped or generated face.
- This is an independent student entry, not an official Dubai Police project. Operation by Dubai Police and the eCrime link are proposals.

## Credits

- [Whisper](https://github.com/openai/whisper) base (MIT), as [`onnx-community/whisper-base`](https://huggingface.co/onnx-community/whisper-base), running on [Transformers.js](https://github.com/huggingface/transformers.js) (Apache-2.0).
- The classifier was trained and tested on [ArA-DF-2026](https://huggingface.co/datasets/ArabicSpeech/ArA-DF-2026) by ArabicSpeech. No recordings from it are stored or shared here; check its licence before any commercial use.
- [MediaPipe Face Mesh](https://www.npmjs.com/package/@mediapipe/face_mesh) (Apache-2.0) finds the mouth in videos.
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

---

© 2027 Moaz Ibrahim. All rights reserved.

<div dir="rtl">© 2027 معاذ إبراهيم. جميع الحقوق محفوظة.</div>
