// One command: asks for the secrets once, opens a public address, links it to the Meta app and starts answering.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes, randomInt } from 'node:crypto';
import { createInterface } from 'node:readline';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import ffmpeg from 'ffmpeg-static';
import { bin, install, Tunnel } from 'cloudflared';
import { open } from './server.mjs';
import { wake, sharpen } from './check.mjs';

const FILE = new URL('.env', import.meta.url), GRAPH = 'https://graph.facebook.com/v25.0';
const env = Object.fromEntries((existsSync(FILE) ? readFileSync(FILE, 'utf8') : '').split(/\r?\n/).filter(l => l.includes('=')).map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
const save = () => writeFileSync(FILE, Object.entries(env).map(([k, v]) => `${k}=${v}`).join('\n') + '\n', { mode: 0o600 });

// Typed secrets show as stars.
const ask = (q, hide) => new Promise(ok => {
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true }); let muted = false;
  const write = rl._writeToOutput.bind(rl); rl._writeToOutput = s => write(muted ? (s.includes('\n') || s.includes('\r\n') ? s : '') : s);
  rl.question(q, a => { rl.close(); if (hide) console.log(`  (${a.trim().length} characters)`); ok(a.trim()); }); muted = hide;
});
const need = async (key, q, hide = false) => { while (!env[key]) { env[key] = await ask(q, hide); if (env[key]) save(); } };
const graph = async (path, token, body) => { try { const r = await fetch(`${GRAPH}/${path}`, { method: body ? 'POST' : 'GET', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(20000) }); return { ok: r.ok, data: await r.json().catch(() => ({})) }; } catch (e) { return { ok: false, data: { error: { message: `no connection to Meta (${e.message})` } } }; } };

console.log('\nRAMSA on WhatsApp\n');
await need('APP_ID', 'App ID: '); await need('PHONE_ID', 'Phone Number ID: '); await need('ACCOUNT_ID', 'Messaging account ID: ');
while (!/^[0-9a-f]{32}$/i.test(env.APP_SECRET ?? '')) {
  if (env.APP_SECRET) console.log('That is not the App secret: it has exactly 32 letters and digits.'); env.APP_SECRET = '';
  await need('APP_SECRET', 'App secret (paste, then Enter; it stays hidden): ', true);
}
env.VERIFY ||= randomBytes(18).toString('hex'); save();
for (;;) {
  await need('TOKEN', 'Access token (paste, then Enter; it stays hidden): ', true);
  const r = await graph(`${env.PHONE_ID}?fields=display_phone_number`, env.TOKEN);
  if (r.ok) { console.log(`Number: ${r.data.display_phone_number}`); break; }
  console.log(`Meta refused the token: ${r.data.error?.message ?? 'unknown reason'}\nGenerate a new one on the Meta page.`); env.TOKEN = ''; save();
}

// A new number exists in Meta's system before it is switched on in WhatsApp. Registering it is the last step, and it needs a PIN of our choice.
const state = async () => (await graph(`${env.PHONE_ID}?fields=status`, env.TOKEN)).data.status;
let status = await state();
if (status === 'BANNED') { console.log('Meta has blocked this WhatsApp account, so the number cannot receive messages.\nAsk for a review in Meta Business Support: https://business.facebook.com/business-support-home\nUntil then, use start-telegram.bat.'); process.exit(1); }
if (status !== 'CONNECTED') {
  console.log(`The number is not active on WhatsApp yet (${status ?? 'no status'}). Activating it...`);
  env.PIN ||= String(randomInt(100000, 1000000)); save();
  const r = await graph(`${env.PHONE_ID}/register`, env.TOKEN, { messaging_product: 'whatsapp', pin: env.PIN });
  if (r.ok) { await new Promise(ok => setTimeout(ok, 4000)); status = await state(); console.log(`Activated (${status}).`); }
  else console.log(`Meta did not activate it: ${r.data.error?.message} [${r.data.error?.code ?? ''} ${r.data.error?.error_subcode ?? ''}] ${r.data.error?.error_user_msg ?? ''} ${r.data.error?.error_data?.details ?? ''}`);
} else console.log('The number is active on WhatsApp.');

// Some npm versions skip install scripts, so fetch the audio tool here if it is missing.
if (!existsSync(ffmpeg)) { console.log('Downloading the audio tool...'); execFileSync(process.execPath, [fileURLToPath(new URL('node_modules/ffmpeg-static/install.js', import.meta.url))], { stdio: 'inherit' }); }

console.log(existsSync(new URL('node_modules/@huggingface/transformers/.cache/onnx-community/whisper-base/onnx/encoder_model.onnx', import.meta.url)) ? '1/4 Loading the model...' : '1/4 Downloading the model, about 150 MB...'); await wake();
console.log('2/4 Starting the program...');
await open({ token: env.TOKEN, secret: env.APP_SECRET, verify: env.VERIFY, phone: env.PHONE_ID });

if (!existsSync(bin)) { console.log('Downloading the tunnel tool...'); await install(bin); }
console.log('3/4 Opening a public address...');
const tunnel = Tunnel.quick('http://127.0.0.1:8787');
tunnel.on('stderr', d => { if (/ERR|failed|error/i.test(d)) console.log('  ' + String(d).trim().slice(0, 300)); });
const address = await new Promise((ok, no) => { tunnel.once('url', ok); tunnel.once('exit', c => no(new Error(`tunnel stopped (${c})`))); setTimeout(() => no(new Error('the tunnel took too long')), 60000); });
process.on('SIGINT', () => { tunnel.stop(); process.exit(); });

await graph(`${env.ACCOUNT_ID}/subscribed_apps`, env.TOKEN, {}).then(r => { if (!r.ok) console.log('Could not link the account: ' + r.data.error?.message); });
console.log('4/4 Linking the address to Meta...');
let linked = false;
for (let i = 0; i < 8 && !linked; i++) { // a new address needs a few seconds to become reachable
  await new Promise(r => setTimeout(r, 5000));
  const r = await graph(`${env.APP_ID}/subscriptions`, `${env.APP_ID}|${env.APP_SECRET}`, { object: 'whatsapp_business_account', callback_url: `${address}/webhook`, verify_token: env.VERIFY, fields: ['messages'] });
  linked = r.ok; if (!linked && i === 7) console.log('Could not link the address: ' + r.data.error?.message);
}
console.log(linked ? '\nReady. Forward a voice note to the number. Keep this window open.\n' : '\nNot linked yet. Close this window and start again.\n');
sharpen(console.log).then(() => console.log('Listening with the better model now.')).catch(e => console.log('The better listening model did not open (' + e.message + '). RAMSA still works, with the smaller one.'));
