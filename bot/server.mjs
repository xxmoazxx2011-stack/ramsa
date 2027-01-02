// Receives messages from WhatsApp, checks that Meta really sent them, and answers one at a time.
import { createServer } from 'node:http';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { check, readText } from './check.mjs';
import { forVoice, forText, say } from './reply.mjs';

const LIMIT = 16 * 1024 * 1024;

export function open({ token, secret, verify, phone, graph = 'https://graph.facebook.com/v25.0', port = 8787, log = console.log }) {
  const auth = { authorization: `Bearer ${token}` }, seen = new Set(); let line = Promise.resolve();
  const call = async (path, body, method = 'POST') => {
    const r = await fetch(`${graph}/${path}`, { method, headers: { ...auth, 'content-type': 'application/json' }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(20000) });
    if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error(`Meta ${r.status}: ${e.error?.message ?? ''}`); } return r.json();
  };
  const send = (to, body) => call(`${phone}/messages`, { messaging_product: 'whatsapp', to, type: 'text', text: { body, preview_url: false } });
  const typing = id => call(`${phone}/messages`, { messaging_product: 'whatsapp', status: 'read', message_id: id, typing_indicator: { type: 'text' } }).catch(() => {});

  async function fetchMedia(id) {
    const m = await call(id, null, 'GET'); if (m.file_size > LIMIT) throw new Error('unreadable');
    const r = await fetch(m.url, { headers: auth, signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error(`media ${r.status}`);
    const b = Buffer.from(await r.arrayBuffer()); if (b.length > LIMIT) throw new Error('unreadable');
    call(id, null, 'DELETE').catch(() => {}); // remove Meta's copy too
    return b;
  }

  async function answer(m) {
    await typing(m.id);
    const media = m.audio ?? m.video ?? (/^(audio|video)\//.test(m.document?.mime_type ?? '') ? m.document : null);
    if (media) {
      const t = Date.now(); let out;
      try { const r = await check(await fetchMedia(media.id)); out = forVoice(r); log(`  voice note checked in ${((Date.now() - t) / 1000).toFixed(1)} s`); }
      catch (e) { log('  ' + e.message); out = say(e.message === 'unreadable' ? 'bad' : 'busy'); }
      return send(m.from, out);
    }
    const text = m.text?.body?.trim() ?? ''; if (text.split(/\s+/).length >= 5) return send(m.from, forText(readText(text)));
    return send(m.from, say('hello', text && !/[\u0621-\u064A]/.test(text) ? 'en' : 'ar'));
  }

  const genuine = (raw, sign = '') => { const a = Buffer.from('sha256=' + createHmac('sha256', secret).update(raw).digest('hex')), b = Buffer.from(sign); return a.length === b.length && timingSafeEqual(a, b); };

  const server = createServer((req, res) => {
    const url = new URL(req.url, 'http://x'), end = (code, text = '') => res.writeHead(code, { 'content-type': 'text/plain' }).end(text);
    if (url.pathname !== '/webhook') return end(404);
    if (req.method === 'GET') return url.searchParams.get('hub.verify_token') === verify ? end(200, url.searchParams.get('hub.challenge') ?? '') : end(403);
    if (req.method !== 'POST') return end(405);
    const parts = []; let size = 0;
    req.on('data', d => { size += d.length; if (size > 1e6) req.destroy(); else parts.push(d); });
    req.on('end', () => {
      const raw = Buffer.concat(parts); if (!genuine(raw, req.headers['x-hub-signature-256'])) return end(401);
      end(200); // answer Meta at once, then work
      let body; try { body = JSON.parse(raw); } catch { return; }
      for (const e of body.entry ?? []) for (const c of e.changes ?? []) {
        if (c.value?.metadata?.phone_number_id !== phone) continue;
        for (const m of c.value.messages ?? []) {
          if (seen.has(m.id) || m.type === 'reaction') continue; seen.add(m.id); if (seen.size > 2000) seen.delete(seen.values().next().value);
          log(`message received: ${m.type}`); line = line.then(() => answer(m)).catch(x => log('  ' + x.message));
        }
      }
    });
  });
  return new Promise((ok, no) => { server.on('error', no); server.listen(port, '127.0.0.1', () => ok(server)); });
}
