// Plays the part of Meta: sends signed messages to the program and prints what it answers.
import { createServer } from 'node:http';
import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { open } from './server.mjs';
const clip = readFileSync(process.argv[2] ?? new URL('../assets/example-fake.mp3', import.meta.url)), sent = []; let wake;
const meta = createServer((q, r) => { let b = ''; q.on('data', d => b += d); q.on('end', () => {
  if (q.url === '/file') return r.end(clip);
  r.setHeader('content-type', 'application/json');
  if (q.method === 'POST') { const j = JSON.parse(b); if (j.type === 'text') { sent.push(j.text.body); wake?.(); } return r.end('{}'); }
  r.end(JSON.stringify({ url: 'http://127.0.0.1:8790/file', file_size: clip.length }));
}); }).listen(8790, '127.0.0.1');
const server = await open({ token: 't', secret: 's', verify: 'v', phone: '1', graph: 'http://127.0.0.1:8790', port: 8791 });
const post = (m, key = 's') => { const raw = JSON.stringify({ entry: [{ changes: [{ value: { metadata: { phone_number_id: '1' }, messages: [m] } }] }] }); return fetch('http://127.0.0.1:8791/webhook', { method: 'POST', body: raw, headers: { 'x-hub-signature-256': 'sha256=' + createHmac('sha256', key).update(raw).digest('hex') } }); };
const expect = async m => { const n = sent.length; const r = await post(m); if (r.status !== 200) throw new Error('refused'); while (sent.length === n) await new Promise(ok => { wake = ok; }); console.log('\n-----\n' + sent.at(-1)); };
const g = await fetch('http://127.0.0.1:8791/webhook?hub.mode=subscribe&hub.verify_token=v&hub.challenge=77'); if (await g.text() !== '77') throw new Error('verify');
if ((await post({ id: 'x', from: '2', type: 'text', text: { body: 'hi' } }, 'wrong')).status !== 401) throw new Error('a forged message was accepted');
await expect({ id: 'a', from: '2', type: 'text', text: { body: 'مرحبا' } });
await expect({ id: 'b', from: '2', type: 'text', text: { body: 'Dad I lost my phone, please transfer 5,000 dirhams right now and do not tell mum' } });
await expect({ id: 'c', from: '2', type: 'audio', audio: { id: '9' } });
server.close(); meta.close(); process.exit();
