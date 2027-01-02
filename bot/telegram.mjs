// RAMSA on Telegram: forward a voice note to the bot and it answers. It asks Telegram for new messages, so it needs no public address.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import ffmpeg from 'ffmpeg-static';
import { wake, check, readText } from './check.mjs';
import { forVoice, forText, say } from './reply.mjs';

const FILE = new URL('.env', import.meta.url), HOST = process.env.TELEGRAM_HOST ?? 'https://api.telegram.org', LIMIT = 20 * 1024 * 1024;
const env = Object.fromEntries((existsSync(FILE) ? readFileSync(FILE, 'utf8') : '').split(/\r?\n/).filter(l => l.includes('=')).map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]));
const save = () => writeFileSync(FILE, Object.entries(env).map(([k, v]) => `${k}=${v}`).join('\n') + '\n', { mode: 0o600 });
const ask = q => new Promise(ok => { const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true }); let muted = false; const write = rl._writeToOutput.bind(rl); rl._writeToOutput = s => { if (!muted || s.includes('\n')) write(s); }; rl.question(q, a => { rl.close(); console.log(`  (${a.trim().length} characters)`); ok(a.trim()); }); muted = true; });
const wait = ms => new Promise(ok => setTimeout(ok, ms));

async function call(method, body = {}, seconds = 30) {
  const r = await fetch(`${HOST}/bot${env.TELEGRAM}/${method}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(seconds * 1000) });
  const j = await r.json(); if (!j.ok) throw Object.assign(new Error(`Telegram: ${j.description}`), { code: j.error_code }); return j.result;
}

console.log('\nRAMSA on Telegram\n');
let me;
while (!me) {
  while (!/^\d+:[\w-]{30,}$/.test(env.TELEGRAM ?? '')) { if (env.TELEGRAM) console.log('That is not a bot token. It looks like 123456789:AAE...'); env.TELEGRAM = await ask('Bot token from @BotFather (paste, then Enter; it stays hidden): '); }
  try { me = await call('getMe'); save(); }
  catch (e) { if (e.code === 401 || e.code === 404) { console.log('Telegram refused the token.'); env.TELEGRAM = ''; } else { console.log('No connection to Telegram. Trying again...'); await wait(5000); } }
}
if (!existsSync(ffmpeg)) { console.log('Downloading the audio tool...'); execFileSync(process.execPath, [fileURLToPath(new URL('node_modules/ffmpeg-static/install.js', import.meta.url))], { stdio: 'inherit' }); }
console.log('Loading the model...'); await wake();

const send = (m, text) => call('sendMessage', { chat_id: m.chat.id, text, parse_mode: 'Markdown', link_preview_options: { is_disabled: true }, reply_parameters: { message_id: m.message_id, allow_sending_without_reply: true } });

async function answer(m) {
  const media = m.voice ?? m.audio ?? m.video ?? m.video_note ?? (/^(audio|video)\//.test(m.document?.mime_type ?? '') ? m.document : null);
  const typing = () => call('sendChatAction', { chat_id: m.chat.id, action: 'typing' }).catch(() => {}); typing();
  if (!media) { const text = (m.text ?? m.caption ?? '').trim(); return send(m, text.split(/\s+/).length >= 5 && !text.startsWith('/') ? forText(readText(text)) : say('hello', text && !text.startsWith('/') && !/[\u0621-\u064A]/.test(text) ? 'en' : 'ar')); }
  if (media.file_size > LIMIT) return send(m, say('bad'));
  const beat = setInterval(typing, 4500), t = Date.now(); let out;
  try {
    const f = await call('getFile', { file_id: media.file_id }), r = await fetch(`${HOST}/file/bot${env.TELEGRAM}/${f.file_path}`, { signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error(`file ${r.status}`);
    out = forVoice(await check(Buffer.from(await r.arrayBuffer()))); console.log(`  checked in ${((Date.now() - t) / 1000).toFixed(1)} s`);
  } catch (e) { console.log('  ' + e.message); out = say(e.message === 'unreadable' ? 'bad' : 'busy'); } finally { clearInterval(beat); }
  return send(m, out);
}

console.log(`\nReady. Open https://t.me/${me.username} and forward a voice note. Keep this window open.\n`);
for (let offset = 0; ;) {
  let list = [];
  try { list = await call('getUpdates', { offset, timeout: 25, allowed_updates: ['message'] }, 40); }
  catch (e) { if (e.code === 409) console.log('Another copy of this program, or another service, is using the same bot.'); await wait(3000); continue; }
  for (const u of list) { offset = u.update_id + 1; if (!u.message) continue; console.log('message received'); try { await answer(u.message); } catch (e) { console.log('  ' + e.message); } }
}
