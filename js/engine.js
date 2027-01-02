// Loads the open model once, then turns audio into features and text. Audio never leaves the device.
import { LIBRARY, MODEL } from './config.js';
let T, model, proc, ready, ears = null;

// The page loads the library from its address. The WhatsApp program passes its own copy and device.
export function load(onProgress = () => {}, own = null) {
  return ready ??= (async () => {
    T = own?.library ?? await import(LIBRARY);
    let gpu = false;
    try { gpu = !!(navigator.gpu && await navigator.gpu.requestAdapter()); } catch { /* no GPU */ }
    const files = {};
    const progress_callback = e => { if (e.status === 'progress' && e.total > 1e6) { files[e.file] = [e.loaded, e.total]; const v = Object.values(files); onProgress(v.reduce((s, f) => s + f[0], 0), v.reduce((s, f) => s + f[1], 0)); } };
    const open = (device, decoder) => T.WhisperForConditionalGeneration.from_pretrained(MODEL, { device, dtype: { encoder_model: 'fp32', decoder_model_merged: decoder }, progress_callback });
    proc = await T.AutoProcessor.from_pretrained(MODEL);
    if (own) { model = await open(own.device, 'q8'); return; }
    try { model = gpu ? await open('webgpu', 'q4') : await open('wasm', 'q8'); }
    catch (e) { if (!gpu) throw e; model = await open('wasm', 'q8'); }
  })().catch(e => { ready = null; throw e; });
}

// Mean and spread of the encoder output over every 4 seconds.
export async function embed(x) {
  const out = [];
  for (let at = 0; at < x.length; at += 480000) {
    const part = x.slice(at, at + 480000); if (at && part.length < 32000) break;
    const { input_features: f } = await proc(part);
    const r = await model.sessions.model.run({ input_features: f.ort_tensor ?? f });
    const t = r.last_hidden_state ?? Object.values(r)[0], d = t.data?.length ? t.data : await t.getData();
    const D = 512, n = Math.min(1500, Math.floor(part.length / 320));
    for (let a = 0; a < Math.max(1, n - 60); a += 200) {
      const b = Math.min(n, a + 200); if (b - a < 60) break;
      const m = new Float32Array(D * 2);
      for (let k = 0; k < D; k++) { let s = 0, q = 0; for (let i = a; i < b; i++) { const v = d[i * D + k]; s += v; q += v * v; } s /= b - a; m[k] = s; m[D + k] = Math.sqrt(Math.max(0, q / (b - a) - s * s)); }
      out.push(m);
    }
  }
  return out;
}

// The programs can listen with a larger model. The small one still feeds the voice check.
export const listen = e => { ears = e; };

// The language being spoken: the same model names it from the first 30 seconds.
async function tongueOf(input_features) {
  const g = model.generation_config, out = await model({ input_features, decoder_input_ids: new T.Tensor('int64', [BigInt(g.decoder_start_token_id)], [1, 1]) });
  const l = out.logits.data; let best = 'ar', top = -Infinity;
  for (const [k, i] of Object.entries(g.lang_to_id)) if (l[i] > top) { top = l[i]; best = k.slice(2, -2); }
  return best;
}

export async function transcribe(x, quick = false) {
  let text = '', tongue = null;
  for (let at = 0; at < x.length; at += 464000) {
    const part = x.slice(at, at + 464000); if (at && part.length < 16000) break;
    const { input_features } = await proc(part);
    if (!tongue) try { tongue = await tongueOf(input_features); } catch (e) { console.warn(e); tongue = 'ar'; }
    const big = ears && !quick, by = big ? ears : { model, proc }, input = big ? (await ears.proc(part)).input_features : input_features;
    const ids = await by.model.generate({ input_features: input, language: tongue, task: 'transcribe', max_new_tokens: 200, no_repeat_ngram_size: 4 });
    text += ' ' + by.proc.batch_decode(ids, { skip_special_tokens: true })[0];
  }
  return { text: text.trim(), tongue };
}

export async function decode(blob) {
  const bytes = await blob.arrayBuffer();
  const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(b => b.toString(16).padStart(2, '0')).join('');
  const ctx = new OfflineAudioContext(1, 16000, 16000), a = await ctx.decodeAudioData(bytes);
  const x = new Float32Array(a.length);
  for (let c = 0; c < a.numberOfChannels; c++) { const d = a.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] += d[i] / a.numberOfChannels; }
  return { x, hash };
}
