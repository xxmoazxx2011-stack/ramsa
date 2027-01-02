// Brings the newest code of this project from its own GitHub page before starting. Without internet, the current copy runs.
import { writeFile } from 'node:fs/promises';
const FROM = 'https://raw.githubusercontent.com/xxmoazxx2011-stack/ramsa/main/';
const FILES = ['js/config.js', 'js/dsp.js', 'js/engine.js', 'js/experts.js', 'js/judge.js', 'js/probe.js', 'bot/check.mjs', 'bot/ears.mjs', 'bot/reply.mjs', 'bot/telegram.mjs'];
try {
  const got = await Promise.all(FILES.map(async f => { const r = await fetch(FROM + f, { cache: 'no-store', signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error(f); return [f, await r.text()]; }));
  for (const [f, t] of got) await writeFile(new URL('../' + f, import.meta.url), t);
  console.log('RAMSA is up to date.');
} catch { console.log('Could not check for updates. Starting the copy on this computer.'); }
