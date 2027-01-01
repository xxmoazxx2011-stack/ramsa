# RAMSA | رمسة

**Arabic Voice Verification System | نظام التحقق من الصوت العربي**

> Concept stage. The system has not been built or measured yet, so there are no accuracy or speed figures here.

*Ramsa* means "talk" in Emirati Arabic, and is also a name for the dialect itself. Not all talk should be believed.

RAMSA is a proposal for the **Deepfake Detection & Analysis** track of the DeepfakeX Challenge. Someone sends a suspicious voice note and learns whether it is likely fake, **and why**, with the exact seconds to listen to.

📄 **[Read the full concept (PDF, Arabic)](docs/RAMSA.pdf)**

## How it works

1. **Quality gate:** clips that are too short or too damaged are not judged.
2. **Six experts** each examine one side of the recording:

| Expert | Role |
|---|---|
| Dialect | Estimates the dialect and guides the others. Never votes |
| Breath | Looks for natural breathing |
| Letters | Checks letter sounds for that dialect |
| Place | Compares echo and background noise across the clip |
| Machine | Looks for traces of speech generation |
| Twin | Makes a temporary synthetic copy, measures how close it is, then deletes it |

3. **Evidence collector:** organises the findings without giving an opinion.
4. **Judge:** applies published rules. The result is *likely fake*, *no signs of forgery found*, or *not enough evidence*.
5. **Signed PDF report** with a fixed safety line: if you are asked for money or a code, hang up and call a number you already know.

Videos are checked through their soundtrack. Lip-sync checking is planned for a later phase.

## First experiment

Is a fake recording closer to its synthetic twin than a real recording is? We will test this before and after messaging-app compression. If there is no clear difference, the twin is dropped and the result is published anyway.

## Ground rules

- Voices are used only with their owner's consent or under a suitable licence. No recordings are stored in this repository.
- Results are guidance, not legal proof.
- This is an independent entry, not an official Dubai Police project. Operation by Dubai Police and the eCrime link are proposals.

---

<div dir="rtl">

## بالعربية

رمسة مقترح لنظام يفحص الرسائل الصوتية العربية، ويوضح هل التسجيل مزيف على الأرجح، ولماذا، وفي أي ثانية. المشروع في مرحلة الفكرة، ولم يُبنَ بعد. التفاصيل في [ملف PDF](docs/RAMSA.pdf).

</div>
