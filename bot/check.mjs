// Runs one recording through the same agents and the same judge as the website.
import * as library from '@huggingface/transformers';
import ffmpeg from 'ffmpeg-static';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { writeFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ears } from './ears.mjs';
import { load, embed, transcribe } from '../js/engine.js';
import * as agents from '../js/experts.js';
import { rules } from '../js/judge.js';

const LONGEST = 90; // seconds

// When the model came with the program, read it from there and never touch the network for it.
const MODELS = fileURLToPath(new URL('node_modules/@huggingface/transformers/.cache/', import.meta.url));
export const packed = existsSync(join(MODELS, 'onnx-community/whisper-base/onnx/encoder_model.onnx')) && existsSync(join(MODELS, 'onnx-community/whisper-base/onnx/decoder_model_merged_quantized.onnx'));
if (packed) { library.env.localModelPath = MODELS; library.env.allowLocalModels = true; library.env.allowRemoteModels = false; }

export const wake = () => load(() => {}, { library, device: 'cpu' });
export const sharpen = log => ears.open(library, MODELS, log);

async function decode(bytes) {
  const file = join(tmpdir(), `ramsa-${randomUUID()}`);
  try {
    await writeFile(file, bytes, { mode: 0o600 });
    const parts = [], p = spawn(ffmpeg, ['-v', 'error', '-i', file, '-vn', '-ac', '1', '-ar', '16000', '-t', String(LONGEST), '-f', 'f32le', '-'], { windowsHide: true });
    p.stdout.on('data', d => parts.push(d)); p.stderr.resume();
    const code = await new Promise((ok, no) => { p.on('close', ok); p.on('error', no); });
    const b = Buffer.concat(parts); if (code || b.length < 4) throw new Error('unreadable');
    return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length - b.length % 4));
  } finally { await rm(file, { force: true }); } // the recording is never kept
}

export async function check(bytes) {
  await wake();
  const x = await decode(bytes); if (x.length < 16000) return { short: true };
  const m = agents.prepare(x), gate = agents.gate(m);
  const machine = agents.machine(await embed(x));
  // A scam heard by the quick model is enough to warn at once. Anything else is heard again by the better one.
  let { text, tongue } = await transcribe(x, true);
  if (ears.ready && agents.words(text, tongue).risk !== 'high') ({ text, tongue } = await transcribe(x));
  const council = { machine, place: agents.place(m), breath: agents.breath(m), dialect: agents.dialect(text, tongue), words: agents.words(text, tongue) };
  return { ...rules({ gate, council }), signs: council.words.signs, heard: text, sharp: ears.ready, tongue, limited: gate.limited, seconds: x.length / 16000 };
}

export const readText = text => { const tongue = /[\u0621-\u064A]/.test(text) ? 'ar' : 'en'; return { ...agents.words(text, tongue), tongue }; };
