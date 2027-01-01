// The Sun agent. Where was the sun at the place and time a video claims, and could it have cast the shadow in the picture?
// Sun position: NOAA's low-accuracy method, good to well under one degree.
export const PLACES = { dubai: [25.2, 55.27, 'Asia/Dubai'], abudhabi: [24.45, 54.38, 'Asia/Dubai'], sharjah: [25.35, 55.39, 'Asia/Dubai'], ajman: [25.41, 55.44, 'Asia/Dubai'], uaq: [25.56, 55.55, 'Asia/Dubai'], rak: [25.79, 55.94, 'Asia/Dubai'], fujairah: [25.13, 56.33, 'Asia/Dubai'], alain: [24.21, 55.75, 'Asia/Dubai'], riyadh: [24.71, 46.68, 'Asia/Riyadh'], jeddah: [21.49, 39.19, 'Asia/Riyadh'], kuwait: [29.38, 47.98, 'Asia/Kuwait'], doha: [25.29, 51.53, 'Asia/Qatar'], manama: [26.23, 50.58, 'Asia/Bahrain'], muscat: [23.59, 58.41, 'Asia/Muscat'], cairo: [30.04, 31.24, 'Africa/Cairo'], amman: [31.95, 35.93, 'Asia/Amman'], london: [51.51, -.13, 'Europe/London'], newyork: [40.71, -74.01, 'America/New_York'] };
const rad = Math.PI / 180;

// Turns a wall-clock time such as 2026-07-01T13:00 in a time zone into a moment.
export function moment(local, zone) {
  const want = Date.parse(local + ':00Z'); let t = want;
  for (let i = 0; i < 2; i++) { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(t).map(q => [q.type, q.value])); t += want - Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00Z`); }
  return new Date(t);
}
// Height of the sun above the horizon, in degrees.
export function height(date, lat, lon) {
  const d = date.getTime() / 864e5 + 2440587.5 - 2451545, g = (357.529 + .98560028 * d) * rad, q = 280.459 + .98564736 * d, l = (q + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * rad, e = (23.439 - 3.6e-7 * d) * rad;
  const ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), dec = Math.asin(Math.sin(e) * Math.sin(l)), hour = ((18.697374558 + 24.06570982441908 * d) * 15 + lon) * rad - ra, f = lat * rad;
  return Math.asin(Math.sin(f) * Math.sin(dec) + Math.cos(f) * Math.cos(dec) * Math.cos(hour)) / rad;
}
// Three marks on the picture: the top of something upright, its foot, and the tip of its shadow.
// A shadow can look shorter than it is because of the camera angle, so its sideways length gives only the highest the sun can have been.
export function highest([top, foot, tip]) { const up = Math.abs(foot.y - top.y), side = Math.abs(tip.x - foot.x); return up < 4 ? null : Math.atan2(up, side) / rad; }
const MARGIN = 12;
export function sun({ place, local, marks }) {
  const [lat, lon, zone] = PLACES[place], up = height(moment(local, zone), lat, lon), top = highest(marks), base = { lean: 0, points: [], up, top };
  if (up < -1) return { ...base, state: 'alert', line: ['sunNight', Math.round(-up)] };
  if (top != null && up > top + MARGIN) return { ...base, state: 'alert', line: ['sunHigh', Math.round(up), Math.round(top)] };
  return { ...base, state: 'calm', line: ['sunFits', Math.round(up)] };
}
