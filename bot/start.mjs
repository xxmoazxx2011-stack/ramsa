// One command: asks for the secrets once, opens a public address, links it to the Meta app and starts answering.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { createInterface } from 'node:readline';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import ffmpeg from 'ffmpeg-static';
import { bin, install, Tunnel } from 'cloudflared';
import { open } from './server.mjs';
import { wake } from './check.mjs';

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
const graph = async (path, token, body) => { const r = await fetch(`${GRAPH}/${path}`, { method: body ? 'POST' : 'GET', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: body && JSON.stringify(body) }); return { ok: r.ok, data: await r.json().catch(() => ({})) }; };

console.log('\nRAMSA on WhatsApp\n');
await need('APP_ID', 'App ID: '); await need('PHONE_ID', 'Phone Number ID: '); await need('ACCOUNT_ID', 'Messaging account ID: ');
await need('APP_SECRET', 'App secret (paste, then Enter; it stays hidden): ', true);
env.VERIFY ||= randomBytes(18).toString('hex'); save();
for (;;) {
  await need('TOKEN', 'Access token (paste, then Enter; it stays hidden): ', true);
  const r = await graph(`${env.PHONE_ID}?fields=display_phone_number`, env.TOKEN);
  if (r.ok) { console.log(`Number: ${r.data.display_phone_number}`); break; }
  console.log(`Meta refused the token: ${r.data.error?.message ?? 'unknown reason'}\nGenerate a new one on the Meta page.`); env.TOKEN = ''; save();
}

// Some npm versions skip install scripts, so fetch the audio tool here if it is missing.
if (!existsSync(ffmpeg)) { console.log('Downloading the audio tool...'); execFileSync(process.execPath, [fileURLToPath(new URL('node_modules/ffmpeg-static/install.js', import.meta.url))], { stdio: 'inherit' }); }

console.log('Loading the model. The first time downloads about 150 MB...'); await wake();
await open({ token: env.TOKEN, secret: env.APP_SECRET, verify: env.VERIFY, phone: env.PHONE_ID });

if (!existsSync(bin)) { console.log('Downloading the tunnel tool...'); await install(bin); }
const tunnel = Tunnel.quick('http://localhost:8787');
const address = await new Promise((ok, no) => { tunnel.once('url', ok); tunnel.once('exit', c => no(new Error(`tunnel stopped (${c})`))); setTimeout(() => no(new Error('the tunnel took too long')), 60000); });
process.on('SIGINT', () => { tunnel.stop(); process.exit(); });

await graph(`${env.ACCOUNT_ID}/subscribed_apps`, env.TOKEN, {}).then(r => { if (!r.ok) console.log('Could not link the account: ' + r.data.error?.message); });
let linked = false;
for (let i = 0; i < 8 && !linked; i++) { // a new address needs a few seconds to become reachable
  await new Promise(r => setTimeout(r, 5000));
  const r = await graph(`${env.APP_ID}/subscriptions`, `${env.APP_ID}|${env.APP_SECRET}`, { object: 'whatsapp_business_account', callback_url: `${address}/webhook`, verify_token: env.VERIFY, fields: ['messages'] });
  linked = r.ok; if (!linked && i === 7) console.log('Could not link the address: ' + r.data.error?.message);
}
console.log(linked ? '\nReady. Forward a voice note to the number. Keep this window open.\n' : '\nNot linked yet. Close this window and start again.\n');
