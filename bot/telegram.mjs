// RAMSA on Telegram: forward a voice note to the bot and it answers. It asks Telegram for new messages, so it needs no public address.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import ffmpeg from 'ffmpeg-static';
import { wake, sharpen, check, readText } from './check.mjs';
import { forVoice, forText, say } from './reply.mjs';

const FILE = new URL('.env', import.meta.url), HOST = process.env.TELEGRAM_HOST ?? 'https://api.telegram.org', LIMIT = 20 * 1024 * 1024;
const env = Object.fromEntries((existsSync(FILE) ? readFileSync(FILE, 'utf8') : '').split(/\r?\n/).filter(l => l.includes('=')).map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]));
const save = () => writeFileSync(FILE, Object.entries(env).map(([k, v]) => `${k}=${v}`).join('\n') + '\n', { mode: 0o600 });
// Asks for the token on a page that only this computer can open. It goes straight into bot/.env.
const PAGE = bad => `<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>رمسة على تليجرام</title>
<style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#02183c;color:#fff;font:18px/1.7 "Segoe UI",Tahoma,sans-serif;padding:20px}main{width:min(620px,100%)}h1{font-size:2.2rem;margin:0 0 6px}ol{padding-inline-start:1.3em}a{color:#ffb02e}label{display:block;font-weight:700;margin:22px 0 8px}input{width:100%;padding:15px;font:17px Consolas,monospace;direction:ltr;border:3px solid #2fd0c0;border-radius:6px;background:#fff3dc;color:#02183c}input:focus-visible,button:focus-visible{outline:3px solid #ffb02e;outline-offset:3px}#say{min-height:1.8em;margin:10px 0;font-weight:600}button{font:700 18px "Segoe UI",Tahoma,sans-serif;padding:13px 30px;border:0;border-radius:6px;background:#ffb02e;color:#02183c;cursor:pointer}button:disabled{opacity:.45;cursor:default}.bad{color:#ff8fa0}.ok{color:#2fd0c0}</style>
<main><h1>الصق توكن البوت</h1><ol><li>افتح <a href="https://t.me/BotFather" target="_blank" rel="noopener">BotFather</a>، واضغط على السطر الذي فيه التوكن ليُنسخ.</li><li>الصقه هنا بالضغط على Ctrl + V.</li></ol>
<form><label for="t">التوكن</label><input id="t" autocomplete="off" spellcheck="false" autofocus placeholder="123456789:AAE..."><p id="say" role="status" class="bad">${bad}</p><button disabled>احفظ وشغّل رمسة</button></form></main>
<script>const t=document.getElementById('t'),s=document.getElementById('say'),b=document.querySelector('button'),f=document.querySelector('form');const find=v=>(v.match(/\\d{6,}:[\\w-]{30,}/)||[])[0];
t.oninput=()=>{const k=find(t.value);if(k)t.value=k;b.disabled=!k;s.className=k?'ok':'bad';s.textContent=k?'التوكن مكتمل. اضغط الزر.':t.value?'هذا ليس توكنًا كاملًا. انسخ السطر كله من BotFather.':''};
f.onsubmit=async e=>{e.preventDefault();b.disabled=true;s.className='ok';s.textContent='نتأكد من التوكن...';try{const r=await(await fetch(location.pathname,{method:'POST',body:find(t.value)})).json();if(r.ok){f.innerHTML='<p class="ok" style="font-size:1.4rem;font-weight:700">تم الحفظ. يبدأ تشغيل رمسة الآن.</p><p>افتح البوت بعد نحو نصف دقيقة: <a href="https://t.me/'+r.name+'">@'+r.name+'</a><br>واترك الشاشة السوداء مفتوحة.</p>'}else{s.className='bad';s.textContent=r.why;b.disabled=false}}catch{s.className='bad';s.textContent='انقطع الاتصال بالبرنامج. شغّله من جديد.'}}</script></html>`;

function askOnPage(bad = '') {
  const path = '/' + randomBytes(12).toString('hex');
  return new Promise(ok => {
    const server = createServer((q, r) => {
      const mine = `127.0.0.1:${server.address().port}`;
      if (q.headers.host !== mine || q.url !== path || (q.method === 'POST' && q.headers.origin !== `http://${mine}`)) return r.writeHead(404).end();
      if (q.method === 'GET') return r.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' }).end(PAGE(bad));
      let b = ''; q.on('data', d => { b += d; if (b.length > 500) q.destroy(); }); q.on('end', async () => {
        const end = o => r.writeHead(200, { 'content-type': 'application/json', connection: 'close' }).end(JSON.stringify(o));
        if (!/^\d+:[\w-]{30,}$/.test(b)) return end({ why: 'هذا ليس توكنًا كاملًا.' });
        env.TELEGRAM = b;
        try { const bot = await call('getMe'); save(); end({ ok: true, name: bot.username }); server.close(); ok(bot); }
        catch (e) { env.TELEGRAM = ''; end({ why: e.code ? 'رفض تليجرام هذا التوكن. انسخ أحدث توكن من BotFather.' : 'لا يوجد اتصال بتليجرام. تحقق من الإنترنت وحاول مرة أخرى.' }); }
      });
    });
    server.listen(0, '127.0.0.1', () => {
      const url = `http://127.0.0.1:${server.address().port}${path}`; console.log(`A page opened in your browser. Paste the bot token there.\nIf it did not open, use this address: ${url}\n`);
      const [cmd, args] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
      spawn(cmd, args, { stdio: 'ignore', detached: true, windowsHide: true }).on('error', () => {}).unref();
    });
  });
}
const wait = ms => new Promise(ok => setTimeout(ok, ms));

async function call(method, body = {}, seconds = 30) {
  const r = await fetch(`${HOST}/bot${env.TELEGRAM}/${method}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(seconds * 1000) });
  const j = await r.json(); if (!j.ok) throw Object.assign(new Error(`Telegram: ${j.description}`), { code: j.error_code }); return j.result;
}

console.log('\nRAMSA on Telegram\n');
let me;
while (!me) {
  if (!env.TELEGRAM) { me = await askOnPage(); break; }
  try { me = await call('getMe'); }
  catch (e) { if (e.code === 401 || e.code === 404) { env.TELEGRAM = ''; me = await askOnPage('رفض تليجرام التوكن المحفوظ. الصق توكنًا جديدًا.'); } else { console.log('No connection to Telegram. Trying again...'); await wait(5000); } }
}
if (!existsSync(ffmpeg)) { console.log('Downloading the audio tool...'); execFileSync(process.execPath, [fileURLToPath(new URL('node_modules/ffmpeg-static/install.js', import.meta.url))], { stdio: 'inherit' }); }
// One bot can run in one place only. A copy that starts asks the older copy on this computer to close, then takes over.
const DOOR = 47811;
for (let i = 0; i < 20; i++) {
  const mine = await new Promise(ok => { const d = createServer((q, r) => { const go = q.headers['x-ramsa'] === 'close'; r.end('', () => { if (go) { console.log('\nA newer copy of RAMSA started, so this one is closing.'); process.exit(); } }); }); d.once('error', () => ok(false)); d.listen(DOOR, '127.0.0.1', () => ok(true)); });
  if (mine) break; if (i === 0) console.log('RAMSA is already open. Closing the older copy...');
  await fetch(`http://127.0.0.1:${DOOR}/`, { headers: { 'x-ramsa': 'close' }, signal: AbortSignal.timeout(2000) }).catch(() => {}); await wait(500);
}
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
sharpen(console.log).then(() => console.log('Listening with the better model now.')).catch(e => console.log('The better listening model did not open (' + e.message + '). RAMSA still works, with the smaller one.'));
let clash = false;
for (let offset = 0; ;) {
  let list = [];
  try { list = await call('getUpdates', { offset, timeout: 25, allowed_updates: ['message'] }, 40); if (clash) { clash = false; console.log('This window is the only one now. All good.'); } }
  catch (e) { if (e.code === 409 && !clash) { clash = true; console.log('\nRAMSA is open in two windows. Close the other black window and keep this one.\n'); } await wait(3000); continue; }
  for (const u of list) { offset = u.update_id + 1; if (!u.message) continue; console.log('message received'); try { await answer(u.message); } catch (e) { console.log('  ' + e.message); } }
}
