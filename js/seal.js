// Each checked file gets its own Sadu seal, drawn from its SHA-256 fingerprint. The same file always gives the same seal; one changed byte gives another.
const C = ['#02183c', '#b81433', '#ffb02e', '#fff3dc', '#0f8f8a', '#e0304c'];
export function seal(cv, hash) {
  const n = 23, px = 12, b = hash.match(/../g).map(h => parseInt(h, 16)), g = cv.getContext('2d'), m = n >> 1; cv.width = cv.height = n * px;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = Math.abs(x - m), dy = Math.abs(y - m), d = dx + dy; if (d > m + 4 || Math.max(dx, dy) > m) { g.clearRect(x * px, y * px, px, px); continue; }
    // One cell of a quarter decides its three mirrors, so every seal is symmetric like a woven motif.
    const a = Math.min(dx, dy), k = Math.max(dx, dy), v = b[(k * (k + 1) / 2 + a) % 32] >> (k + a) % 5;
    g.fillStyle = d > m + 2 ? C[2] : d > m + 1 ? C[0] : d === 0 ? C[3] : C[v % 6]; g.fillRect(x * px, y * px, px - 1, px - 1);
  }
}
export const code = hash => hash.slice(0, 12).toUpperCase().match(/.{4}/g).join('-');
