// The council in 3D. While a voice is checked, its own cloth is woven in the middle of a majlis and each agent wakes in turn.
// Loaded only when a check starts. Without WebGL, or with motion turned off, the page uses the flat view instead.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Loom } from './loom.js';
import { solo } from './robots.js';

const ORDER = ['breath', 'place', 'lips', 'sun', 'machine', 'twin', 'dialect', 'words'];
const TONE = { idle: 0x35507a, work: 0xfff3dc, calm: 0x2fd0c0, alert: 0xff3a55, unsure: 0xffb02e, off: 0x35507a };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const R = 5.3, ring = 2.3;

const canvas = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const INK = ['#8f1230', '#d2213c', '#ffb02e', '#fff3dc', '#0f8f8a', '#02183c'];

// Sadu bands for cushions and walls.
const band = (n, rows, k) => canvas(n * 4, rows * 4, g => { for (let i = 0; i < n; i++) for (let r = 0; r < rows; r++) { const d = Math.abs(r - (rows - 1) / 2), v = (d + Math.abs(i % k - k / 2)) % (k / 2), e = Math.min(r, rows - 1 - r); g.fillStyle = e < 1 ? INK[2] : e < 2 ? INK[0] : INK[[3, 1, 1, 5, 2, 0, 0, 4][Math.floor(v) % 8]]; g.fillRect(i * 4, r * 4, 4, 3.4); } });
const carpet = () => canvas(1024, 1024, g => {
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const dx = x - 63.5, dy = y - 63.5, r = Math.hypot(dx, dy), a = (Math.atan2(dy, dx) / Math.PI + 1) * 36; if (r > 63) { g.clearRect(x * 8, y * 8, 8, 8); continue; } const v = Math.floor(r + Math.abs(a % 6 - 3) * 1.6) % 12; g.fillStyle = r > 60 ? INK[2] : r > 57 ? INK[0] : [INK[5], INK[5], INK[5], INK[0], INK[0], INK[1], '#04204d', '#04204d', INK[0], INK[2], INK[5], INK[5]][v]; g.globalAlpha = .82; g.fillRect(x * 8, y * 8, 7.400, 7.400); g.globalAlpha = 1; }
});

export class Majlis {
  constructor(host, slow, box = null) {
    this.host = host; this.slow = slow; this.box = box; this.spin = 0; this.side = document.documentElement.dir === 'rtl' ? 1 : -1; this.small = innerWidth < 800 || (navigator.deviceMemory || 8) < 4;
    const r = this.r = new THREE.WebGLRenderer({ canvas: host, antialias: !this.small, powerPreference: 'default' });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, this.small ? 1.2 : box ? 1 : 1.1)); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    const s = this.s = new THREE.Scene(); s.background = new THREE.Color(0x010d24); s.fog = new THREE.Fog(0x010d24, 15, 34);
    const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), .04).texture; s.environmentIntensity = .42; pm.dispose();
    this.cam = new THREE.PerspectiveCamera(42, 1, .1, 80); this.eye = V(0, 9, 17); this.look = V(0, 1.4, 0); this.cam.position.copy(this.eye); this.to = { eye: V(0, 6, 13), look: V(0, 1.6, 0) };
    this.gold = new THREE.MeshStandardMaterial({ color: 0xe0a640, metalness: 1, roughness: .26 });
    this.dark = new THREE.MeshStandardMaterial({ color: 0x0a2450, metalness: .3, roughness: .6 });
    this.seats = {}; this.bits = []; this.clock = new THREE.Clock(); this.time = 0; this.p = 0; this.shown = 0;
    this.room(); this.loomRing(); ORDER.forEach((id, i) => this.seat(id, i)); this.pearl(); this.dust(); this.fit();
    this.onfit = () => this.fit(); addEventListener('resize', this.onfit);
  }
  mesh(geo, mat, x = 0, y = 0, z = 0, parent = this.s) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; }
  glow(c, k = 1) { return new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: .5 }); }

  room() {
    const s = this.s;
    s.add(new THREE.HemisphereLight(0x6c8fd0, 0x1a0710, .75)); const key = new THREE.DirectionalLight(0xffe2b0, 1.5); key.position.set(5, 9, 6); s.add(key);
    const floor = this.mesh(new THREE.CircleGeometry(20, 32), new THREE.MeshStandardMaterial({ color: 0x020f26, roughness: 1, metalness: 0, envMapIntensity: 0 })); floor.rotation.x = -Math.PI / 2;
    const rug = this.mesh(new THREE.CircleGeometry(7.6, 72), new THREE.MeshStandardMaterial({ map: carpet(), transparent: true, roughness: .95 }), 0, .012); rug.rotation.x = -Math.PI / 2;
    const wall = band(360, 17, 16); wall.wrapS = THREE.RepeatWrapping; wall.repeat.x = 3;
    this.mesh(new THREE.CylinderGeometry(13, 13, 1.7, 48, 1, true), new THREE.MeshStandardMaterial({ map: wall, side: THREE.BackSide, roughness: .9 }), 0, 4.2);
    this.mesh(new THREE.CylinderGeometry(13.2, 13.2, 9, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x04204a, side: THREE.BackSide, roughness: .95 }), 0, 4);
    this.lamps = []; const glass = this.glow(0xffb95e, 2.2);
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + .2, g = new THREE.Group(), y = 6.2 + (i % 3) * .7; g.position.set(Math.cos(a) * 8.6, y, Math.sin(a) * 8.6); this.mesh(new THREE.SphereGeometry(.2, 14, 10), glass, 0, 0, 0, g); this.mesh(new THREE.ConeGeometry(.3, .32, 8), this.gold, 0, .28, 0, g); this.mesh(new THREE.ConeGeometry(.16, .22, 8), this.gold, 0, -.28, 0, g).rotation.x = Math.PI; this.mesh(new THREE.CylinderGeometry(.012, .012, 5), this.gold, 0, 2.900, 0, g); s.add(g); this.lamps.push(g); }
  }
  loomRing() {
    const g = this.ring = new THREE.Group(); g.position.y = 2.05; this.s.add(g);
    for (const y of [1.02, -1.02]) { const t = this.mesh(new THREE.TorusGeometry(ring + .02, .05, 7, 64), this.gold, 0, y, 0, g); t.rotation.x = Math.PI / 2; }
    const pts = []; for (let i = 0; i < 150; i++) { const a = i / 150 * Math.PI * 2; pts.push(V(Math.cos(a) * ring, 1, Math.sin(a) * ring), V(Math.cos(a) * ring, -1, Math.sin(a) * ring)); }
    this.warp = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x5d7fb5, transparent: true, opacity: .55 })); g.add(this.warp);
    this.cv = document.createElement('canvas'); this.loom = new Loom(this.cv, { width: 1500, height: 270 }); this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    this.cloth = this.mesh(new THREE.CylinderGeometry(ring, ring, 1.96, 200, 1, true), new THREE.MeshStandardMaterial({ map: this.tex, emissiveMap: this.tex, emissive: 0xffffff, emissiveIntensity: .42, side: THREE.DoubleSide, roughness: .85 }), 0, 0, 0, g); this.cloth.geometry.setDrawRange(0, 0);
    this.shuttle = this.mesh(new THREE.SphereGeometry(.2, 20, 14), this.gold, 0, 0, 0, g); this.shuttle.scale.set(.5, 1.9, .5);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .5, leg = this.mesh(new THREE.CylinderGeometry(.045, .07, 1.05, 10), this.gold, Math.cos(a) * ring, -1.52, Math.sin(a) * ring, g); leg.rotation.z = 0; }
    this.lamp = new THREE.PointLight(0xfff3dc, 0, 6); this.lamp.position.set(0, 2.6, 0); this.s.add(this.lamp);
    this.core = new THREE.PointLight(0xffc27a, 14, 12); this.core.position.y = 2; this.s.add(this.core);
  }
  seat(id, i) {
    const a = i / 8 * Math.PI * 2 + Math.PI / 6, g = new THREE.Group(); g.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); g.rotation.y = -a + Math.PI / 2; this.s.add(g);
    this.cush ??= new THREE.MeshStandardMaterial({ map: band(96, 13, 16), roughness: .95 }); this.velvet ??= new THREE.MeshStandardMaterial({ color: 0x6b0d24, roughness: 1 });
    this.mesh(new THREE.CylinderGeometry(1.02, 1.1, .5, 28), [this.cush, this.velvet, this.velvet], 0, .27, 0, g);
    const mat = this.glow(TONE.idle, .6), halo = this.mesh(new THREE.TorusGeometry(1.24, .045, 6, 40), mat, 0, .05, 0, g); halo.rotation.x = Math.PI / 2;
    const body = new THREE.Group(); body.position.y = .54; g.add(body); 
    // The thread that carries the voice to this agent.
    const from = V(Math.cos(a) * ring, 2.05, Math.sin(a) * ring), to = V(Math.cos(a) * (R - .15), 1.7, Math.sin(a) * (R - .15)), mid = from.clone().lerp(to, .5); mid.y += .95;
    const dash = canvas(64, 4, c => { const q = c.createLinearGradient(0, 0, 64, 0); q.addColorStop(0, 'rgba(255,255,255,.08)'); q.addColorStop(.5, 'rgba(255,255,255,1)'); q.addColorStop(.62, 'rgba(255,255,255,.08)'); c.fillStyle = q; c.fillRect(0, 0, 64, 4); }); dash.wrapS = THREE.RepeatWrapping; dash.repeat.x = 4;
    const thread = this.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([from, mid, to]), 20, .035, 5), new THREE.MeshBasicMaterial({ map: dash, transparent: true, color: TONE.idle, depthWrite: false })); thread.material.opacity = .25;
    const o = this.seats[id] = { a, g, body, mat, thread, dash, state: 'idle', pop: 0, i }; this.bot(id, body, o);
  }
  // The agent itself: a robot drawn live, always turned to the viewer, on its own cushion.
  bot(id, body, o) {
    const n = this.small ? 256 : 384; o.cv = document.createElement('canvas'); o.cv.width = o.cv.height = n; solo(id, o.cv, 0, 'idle'); o.tex = new THREE.CanvasTexture(o.cv); o.tex.colorSpace = THREE.SRGBColorSpace; o.tex.anisotropy = 4;
    const size = 3.05; o.plane = this.mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: o.tex, transparent: true, alphaTest: .04, toneMapped: false, fog: false, side: THREE.DoubleSide }), 0, size / 2 - .06, 0, body);
  }
  pearl() {
    this.ball = this.mesh(new THREE.SphereGeometry(.72, 32, 22), new THREE.MeshPhysicalMaterial({ color: 0xfbeccb, roughness: .16, metalness: .05, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: 2.2, emissive: 0xffe3ac, emissiveIntensity: .12 }), 0, 8.6);
    this.beam = this.mesh(new THREE.CylinderGeometry(.5, 2.1, 7, 40, 1, true), new THREE.MeshBasicMaterial({ color: 0xffdf9c, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }), 0, 4.7); this.ballY = 8.6;
  }
  dust() { const n = this.small ? 160 : 420, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = 2 + Math.random() * 10; p.set([Math.cos(a) * r, Math.random() * 8, Math.sin(a) * r], i * 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); this.motes = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffd79a, size: .035, transparent: true, opacity: .7, depthWrite: false })); this.s.add(this.motes); }

  fit() { const w = this.box?.clientWidth || innerWidth, h = this.box?.clientHeight || innerHeight; this.tall = w < h; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = this.tall ? 58 : 42; this.cam.updateProjectionMatrix(); }
  // Builds every shader before the curtain rises. Drivers can take seconds over this.
  async warm() { this.cloth.geometry.setDrawRange(0, 6); await this.r.compileAsync(this.s, this.cam); this.cloth.geometry.setDrawRange(0, 0); this.r.render(this.s, this.cam); await new Promise(r => setTimeout(r, 30)); }
  // The voice itself: the same columns that the page weaves.
  voice(m, seconds) { this.m = m; this.secs = seconds; this.loom.fit(m, seconds); this.loom.draw(); this.tex.needsUpdate = true; }
  progress(p) { this.p = p; }
  overview() { this.at = null; }
  focus(id) { this.at = id; this.set(id, 'work'); }
  set(id, state) { const o = this.seats[id]; if (!o) return; o.state = state; if (state !== 'work') o.pop = 1; const c = TONE[state]; o.mat.color.setHex(c); o.mat.emissive.setHex(c); o.mat.emissiveIntensity = state === 'work' ? 1.5 : 2; if (this.at === id) this.lamp.color.setHex(c); o.thread.material.color.setHex(c); }
  judge() { this.at = 'judge'; this.fall = true; }
  // The verdict: marked moments tear out of the cloth, and the pearl takes the colour of the answer.
  verdict(tone, cuts) {
    this.end = { t: this.time, tone }; const c = { warn: 0xff3a55, wait: 0xffb02e, calm: 0x2fd0c0 }[tone]; this.ball.material.emissive.setHex(c); this.beam.material.color.setHex(c); this.core.color.setHex(c);
    if (cuts.length) { this.loom.fit(this.m, this.secs, cuts); this.loom.draw(); this.tex.needsUpdate = true; this.burst(cuts); }
  }
  burst(cuts) {
    const n = this.small ? 160 : 380, mesh = this.shards = new THREE.InstancedMesh(new THREE.BoxGeometry(.09, .05, .03), new THREE.MeshStandardMaterial({ roughness: .8, emissive: 0x331108 }), n), col = [0xd2213c, 0xffb02e, 0xfff3dc, 0x2fd0c0, 0xd2213c].map(c => new THREE.Color(c));
    this.bits = Array.from({ length: n }, (_, i) => { const c = cuts[i % cuts.length], t = (c.from + Math.random() * (c.to - c.from)) / this.secs, a = Math.PI / 2 - t * Math.PI * 2 + this.ring.rotation.y * -1, q = V(Math.cos(a), 0, Math.sin(a)); mesh.setColorAt(i, col[i % 5]); return { p: V(q.x * ring, 1.1 + Math.random() * 1.9, q.z * ring), v: V(q.x * (1.5 + Math.random() * 3.6), 1 + Math.random() * 4, q.z * (1.5 + Math.random() * 3.6)), r: V(Math.random() * 6, Math.random() * 6, 0), w: 4 + Math.random() * 9 }; });
    mesh.frustumCulled = false; this.s.add(mesh);
  }

  start() { this.run = true; this.clock.getDelta(); let n = 0;
    // A weak graphics chip gets fewer pixels first, and the flat view if that is not enough.
    const gaps = [], judge = () => { if (location.hash === '#3d' || document.hidden) return; const fps = 1000 / gaps.sort((a, b) => a - b)[gaps.length >> 1]; if (fps < 7) this.slow?.(); else if (fps < 18) { this.r.setPixelRatio(.8); this.fit(); } };
    const go = now => { if (!this.run) return; requestAnimationFrame(go);
      // Thirty frames a second leaves the graphics chip free for the model that is listening.
      if (now - (this.was || 0) < (this.gap || 30)) return; if (++n > 15 && n <= 75) gaps.push(now - this.was); this.was = now; if (n === 75) judge(); this.frame(Math.min(.05, this.clock.getDelta())); }; requestAnimationFrame(go); }
  frame(dt) {
    const t = this.time += dt, k = 1 - Math.exp(-dt * 2.7), far = this.tall ? 1.42 : 1;
    // Camera
    if (this.at && this.seats[this.at]) { const a = this.seats[this.at].a + .3 + Math.sin(t * .4) * .05, r = this.tall ? 11.8 : 11.3; this.to.eye.set(Math.cos(a) * r, 3.1, Math.sin(a) * r); const s = this.seats[this.at].a, side = this.tall ? 0 : 1.25 * this.side; this.to.look.set(Math.cos(s) * R * .9 + Math.sin(a) * side, this.tall ? .6 : 1.5, Math.sin(s) * R * .9 - Math.cos(a) * side); }
    else if (this.at === 'judge') { const a = t * .12; this.to.eye.set(Math.cos(a) * 12.2 * far, 4.4, Math.sin(a) * 12.2 * far); this.to.look.set(0, this.tall ? 1.7 : 2.45, 0); }
    else { const a = t * (this.box ? .07 : .16) + .4 - this.spin; this.to.eye.set(Math.cos(a) * (this.box ? 11.2 : 12.4) * far, this.box ? 4.6 : 5.6, Math.sin(a) * (this.box ? 11.2 : 12.4) * far); const off = this.box && !this.tall ? 2.1 * this.side : 0; this.to.look.set(Math.sin(a) * off, this.tall ? .4 : this.box ? 1.75 : 1.2, -Math.cos(a) * off); }
    this.eye.lerp(this.to.eye, k); const er = Math.hypot(this.eye.x, this.eye.z), min = 8.6; if (er < min) { this.eye.x *= min / er; this.eye.z *= min / er; }
    this.look.lerp(this.to.look, k * 1.15); this.cam.position.copy(this.eye); this.cam.lookAt(this.look);
    // Cloth
    this.shown += (this.p - this.shown) * Math.min(1, dt * 2.2); const n = Math.floor(this.shown * 200), edge = n / 200 * Math.PI * 2 + Math.PI / 2; this.cloth.geometry.setDrawRange(0, n * 6);
    this.shuttle.visible = this.shown < .99; this.shuttle.position.set(Math.sin(n / 200 * Math.PI * 2) * (ring + .1), Math.sin(t * 7) * .72, Math.cos(n / 200 * Math.PI * 2) * (ring + .1)); this.edge = edge; this.ring.rotation.y = Math.sin(t * .1) * .12;
    // Agents
    { const o = this.seats[this.at], want = o ? (o.state === 'work' ? 17 + Math.sin(t * 6) * 5 : 11) : 0; if (o) this.lamp.position.lerp(V(Math.cos(o.a) * R, 2.7, Math.sin(o.a) * R), k * 2); this.lamp.intensity += (want - this.lamp.intensity) * k; }
    for (const id in this.seats) { const o = this.seats[id], on = o.state === 'work'; o.dash.offset.x -= dt * (on ? 1.6 : .25); o.thread.material.opacity += ((on ? 1 : o.state === 'idle' ? .18 : .6) - o.thread.material.opacity) * k; o.pop *= Math.exp(-dt * 3); const lift = on ? .16 + Math.sin(t * 2.4) * .07 : 0; o.body.position.y += (.54 + lift - o.body.position.y) * k * 2; o.body.scale.setScalar(1 + o.pop * .16 * Math.sin(o.pop * 9)); const gap = Math.hypot(this.cam.position.x - o.g.position.x, this.cam.position.z - o.g.position.z); o.plane.material.opacity = this.at === id ? 1 : Math.max(0, Math.min(1, (gap - (this.at === 'judge' ? 8.2 : 4.6)) / 1.6)); o.plane.visible = o.plane.material.opacity > .02; o.plane.rotation.y = Math.atan2(this.cam.position.x - o.g.position.x, this.cam.position.z - o.g.position.z) - o.g.rotation.y;
      // The agent at work is redrawn every second frame, the others take turns.
      if ((this.at === id && this.rota % 2 === 0) || this.rota % 24 === o.i * 3 || o.drawn !== o.state) { solo(id, o.cv, t * 1000, o.state); o.tex.needsUpdate = true; o.drawn = o.state; } }
    this.rota = (this.rota || 0) + 1;
    this.lamps.forEach((l, i) => { l.rotation.z = Math.sin(t * .8 + i) * .05; }); this.motes.rotation.y = t * .02;
    // Judge
    const y = this.fall ? 4.1 : 8.6; this.ballY += (y - this.ballY) * k * .9; this.ball.position.y = this.ballY + Math.sin(t * 1.6) * .07; this.ball.rotation.y = t * .5; this.beam.material.opacity += ((this.fall ? .13 : 0) - this.beam.material.opacity) * k; this.beam.position.y = this.ball.position.y - 3.6;
    if (this.end) { const q = Math.min(1, (t - this.end.t) / 1.5); this.ball.material.emissiveIntensity = .12 + q * 2.6; this.ball.scale.setScalar(1 + Math.sin(q * Math.PI) * .22); this.core.intensity = 14 + q * 70; }
    if (this.shards) { const m = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), one = V(1, 1, 1); this.bits.forEach((b, i) => { b.v.y -= 7.5 * dt; b.p.addScaledVector(b.v, dt); if (b.p.y < .04) { b.p.y = .04; b.v.set(b.v.x * .4, 0, b.v.z * .4); b.w *= .6; } b.r.x += b.w * dt; b.r.y += b.w * .6 * dt; m.compose(b.p, q.setFromEuler(e.set(b.r.x, b.r.y, 0)), one); this.shards.setMatrixAt(i, m); }); this.shards.instanceMatrix.needsUpdate = true; }
    this.r.render(this.s, this.cam);
  }
  stop() { this.run = false; removeEventListener('resize', this.onfit); this.s.traverse(o => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) { m.map?.dispose(); m.dispose(); } }); this.s.environment?.dispose(); this.r.dispose(); }
}
