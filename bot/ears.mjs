// The larger listening model. It is fetched once, in pieces, and a broken connection carries on where it stopped.
import { createWriteStream, existsSync, mkdirSync, statSync, renameSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { listen } from '../js/engine.js';

const NAME = 'onnx-community/whisper-large-v3-turbo';
const FILES = ['config.json', 'generation_config.json', 'preprocessor_config.json', 'tokenizer.json', 'tokenizer_config.json', 'onnx/encoder_model_q4.onnx', 'onnx/decoder_model_merged_q4.onnx'];

// The exact sizes. A file of another size is broken or unfinished, and is fetched again.
const SIZE = { 'onnx/encoder_model_q4.onnx': 424942775, 'onnx/decoder_model_merged_q4.onnx': 334147222 };
const whole = (name, file) => existsSync(file) && (!SIZE[name] || statSync(file).size === SIZE[name]);

async function fetchFile(name, to, log) {
  if (whole(name, to)) return;
  mkdirSync(dirname(to), { recursive: true });
  const part = to + '.part', url = `https://huggingface.co/${NAME}/resolve/main/${name}`;
  for (let fails = 0; ;) {
    if (SIZE[name] && existsSync(part) && statSync(part).size > SIZE[name]) rmSync(part);
    const have = existsSync(part) ? statSync(part).size : 0;
    try {
      const r = await fetch(url, { headers: have ? { range: `bytes=${have}-` } : {} });
      if (r.status !== 416) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const on = r.status === 206 ? have : 0, total = SIZE[name], big = !!total;
        let got = on, told = Date.now();
        const body = Readable.fromWeb(r.body); body.on('data', d => { got += d.length; if (big && Date.now() - told > 5000) { told = Date.now(); log(`  ${name.includes('encoder') ? 'part 1 of 2' : 'part 2 of 2'}: ${Math.min(100, Math.round(100 * got / total))}%`); } });
        await pipeline(body, createWriteStream(part, { flags: on ? 'a' : 'w' }));
        if (big && statSync(part).size !== total) throw new Error('cut short');
      }
      renameSync(part, to); return;
    } catch (e) {
      const now = existsSync(part) ? statSync(part).size : 0; fails = now > have ? 0 : fails + 1;
      if (fails > 8) throw e;
      log(`  The connection dropped. Carrying on from where it stopped...`); await new Promise(ok => setTimeout(ok, 3000));
    }
  }
}

export const ears = {
  ready: false,
  async open(library, folder, log = () => {}) {
    const at = join(folder, NAME), missing = FILES.some(f => !whole(f, join(at, f)));
    if (missing) log('Fetching the better listening model (about 760 MB, once only). Keep this window open.');
    for (const f of FILES) await fetchFile(f, join(at, f), log);
    if (missing) log('The listening model is here.');
    library.env.localModelPath = folder; library.env.allowLocalModels = true;
    const proc = await library.AutoProcessor.from_pretrained(NAME, { local_files_only: true });
    const model = await library.WhisperForConditionalGeneration.from_pretrained(NAME, { device: 'cpu', dtype: { encoder_model: 'q4', decoder_model_merged: 'q4' }, local_files_only: true });
    listen({ model, proc }); ears.ready = true;
  }
};
