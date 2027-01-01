// The council in 3D. While a voice is checked, its own cloth is woven in the middle of a majlis and each agent wakes in turn.
// Loaded only when a check starts. Without WebGL, or with motion turned off, the page uses the flat view instead.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Loom } from './loom.js';

const ORDER = ['breath', 'place', 'machine', 'twin', 'dialect', 'words'];
const TONE = { idle: 0x35507a, work: 0xfff3dc, calm: 0x2fd0c0, alert: 0xff3a55, unsure: 0xffb02e, off: 0x35507a };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const R = 5.3, ring = 2.3;

const canvas = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const INK = ['#8f1230', '#d2213c', '#ffb02e', '#fff3dc', '#0f8f8a', '#02183c'];

// Sadu bands for cushions and walls.
const band = (n, rows, k) => canvas(n * 4, rows * 4, g => { for (let i = 0; i < n; i++) for (let r = 0; r < rows; r++) { const d = Math.abs(r - (rows - 1) / 2), v = (d + Math.abs(i % k - k / 2)) % (k / 2), e = Math.min(r, rows - 1 - r); g.fillStyle = e < 1 ? INK[2] : e < 2 ? INK[0] : INK[[3, 1, 1, 5, 2, 0, 0, 4][Math.floor(v) % 8]]; g.fillRect(i * 4, r * 4, 4, 3.4); } });
const carpet = () => canvas(1024, 1024, (g, W) => {
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const dx = x - 63.5, dy = y - 63.5, r = Math.hypot(dx, dy), a = (Math.atan2(dy, dx) / Math.PI + 1) * 36; if (r > 63) { g.clearRect(x * 8, y * 8, 8, 8); continue; } const v = Math.floor(r + Math.abs(a % 6 - 3) * 1.6) % 12; g.fillStyle = r > 60 ? INK[2] : r > 57 ? INK[0] : [INK[5], INK[5], INK[5], INK[0], INK[0], INK[1], '#04204d', '#04204d', INK[0], INK[2], INK[5], INK[5]][v]; g.globalAlpha = .82; g.fillRect(x * 8, y * 8, 7.400, 7.400); g.globalAlpha = 1; }
});

export class Majlis {
  constructor(host, slow) {
    this.host = host; this.slow = slow; this.side = document.documentElement.dir === 'rtl' ? 1 : -1; this.small = innerWidth < 800;
    const r = this.r = new THREE.WebGLRenderer({ canvas: host, antialias: !this.small, powerPreference: 'default' });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, this.small ? 1.3 : 1.15)); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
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
    const floor = this.mesh(new THREE.CircleGeometry(20, 64), new THREE.MeshStandardMaterial({ color: 0x020f26, roughness: 1, metalness: 0, envMapIntensity: 0 })); floor.rotation.x = -Math.PI / 2;
    const rug = this.mesh(new THREE.CircleGeometry(7.6, 72), new THREE.MeshStandardMaterial({ map: carpet(), transparent: true, roughness: .95 }), 0, .012); rug.rotation.x = -Math.PI / 2;
    const wall = band(360, 17, 16); wall.wrapS = THREE.RepeatWrapping; wall.repeat.x = 3;
    this.mesh(new THREE.CylinderGeometry(13, 13, 1.7, 96, 1, true), new THREE.MeshStandardMaterial({ map: wall, side: THREE.BackSide, roughness: .9 }), 0, 4.2);
    this.mesh(new THREE.CylinderGeometry(13.2, 13.2, 9, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0x04204a, side: THREE.BackSide, roughness: .95 }), 0, 4);
    this.lamps = []; const glass = this.glow(0xffb95e, 2.2);
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + .2, g = new THREE.Group(), y = 6.2 + (i % 3) * .7; g.position.set(Math.cos(a) * 8.6, y, Math.sin(a) * 8.6); this.mesh(new THREE.SphereGeometry(.2, 14, 10), glass, 0, 0, 0, g); this.mesh(new THREE.ConeGeometry(.3, .32, 8), this.gold, 0, .28, 0, g); this.mesh(new THREE.ConeGeometry(.16, .22, 8), this.gold, 0, -.28, 0, g).rotation.x = Math.PI; this.mesh(new THREE.CylinderGeometry(.012, .012, 5), this.gold, 0, 2.900, 0, g); s.add(g); this.lamps.push(g); }
  }
  loomRing() {
    const g = this.ring = new THREE.Group(); g.position.y = 2.05; this.s.add(g);
    for (const y of [1.02, -1.02]) { const t = this.mesh(new THREE.TorusGeometry(ring + .02, .05, 10, 120), this.gold, 0, y, 0, g); t.rotation.x = Math.PI / 2; }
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
    const a = i / 6 * Math.PI * 2 + Math.PI / 6, g = new THREE.Group(); g.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); g.rotation.y = -a + Math.PI / 2; this.s.add(g);
    this.cush ??= new THREE.MeshStandardMaterial({ map: band(96, 13, 16), roughness: .95 }); this.velvet ??= new THREE.MeshStandardMaterial({ color: 0x6b0d24, roughness: 1 });
    this.mesh(new THREE.CylinderGeometry(1.02, 1.1, .5, 48), [this.cush, this.velvet, this.velvet], 0, .27, 0, g);
    const mat = this.glow(TONE.idle, .6), halo = this.mesh(new THREE.TorusGeometry(1.24, .045, 10, 72), mat, 0, .05, 0, g); halo.rotation.x = Math.PI / 2;
    const body = new THREE.Group(); body.position.y = .54; g.add(body); 
    // The thread that carries the voice to this agent.
    const from = V(Math.cos(a) * ring, 2.05, Math.sin(a) * ring), to = V(Math.cos(a) * (R - .15), 1.7, Math.sin(a) * (R - .15)), mid = from.clone().lerp(to, .5); mid.y += .95;
    const dash = canvas(64, 4, c => { const q = c.createLinearGradient(0, 0, 64, 0); q.addColorStop(0, 'rgba(255,255,255,.08)'); q.addColorStop(.5, 'rgba(255,255,255,1)'); q.addColorStop(.62, 'rgba(255,255,255,.08)'); c.fillStyle = q; c.fillRect(0, 0, 64, 4); }); dash.wrapS = THREE.RepeatWrapping; dash.repeat.x = 4;
    const thread = this.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([from, mid, to]), 40, .035, 8), new THREE.MeshBasicMaterial({ map: dash, transparent: true, color: TONE.idle, depthWrite: false })); thread.material.opacity = .25;
    const o = this.seats[id] = { a, g, body, mat, thread, dash, state: 'idle', pop: 0, spin: [] }; this[id + 'Shape'](body, o);
  }
  lathe(p, mat, parent, seg = 40) { return this.mesh(new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), seg), mat, 0, 0, 0, parent); }
  tube(p, r, mat, parent) { return this.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q => V(...q))), 30, r, 10), mat, 0, 0, 0, parent); }
  // Dialect: the coffee pot of every conversation.
  dialectShape(b) { const g = this.gold; this.lathe([[0, 0], [.46, 0], [.5, .06], [.56, .3], [.48, .58], [.27, .86], [.25, 1.02], [.34, 1.12], [.34, 1.18], [.2, 1.34], [.06, 1.46], [.05, 1.56], [.09, 1.62], [0, 1.74]], g, b); this.tube([[.42, .5, 0], [.72, .74, 0], [.84, 1.1, 0], [1.12, 1.16, 0]], .075, g, b); this.tube([[-.3, 1.08, 0], [-.74, 1.06, 0], [-.8, .62, 0], [-.48, .34, 0]], .045, g, b); const m = this.mesh(new THREE.TorusGeometry(.555, .03, 8, 48), this.glow(0xd2213c, .5), 0, .3, 0, b); m.rotation.x = Math.PI / 2; }
  // Breath: an incense burner, with smoke that rises and falls.
  breathShape(b, o) {
    this.lathe([[0, 0], [.44, 0], [.4, .1], [.16, .3], [.16, .46], [.5, .74], [.56, 1], [.5, 1.02], [.42, .8], [0, .74]], this.gold, b, 4); this.mesh(new THREE.SphereGeometry(.2, 16, 10), this.glow(0xff6a2a, 2.4), 0, .86, 0, b).scale.y = .5;
    const puff = canvas(64, 64, c => { const q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(220,240,255,.55)'); q.addColorStop(1, 'rgba(220,240,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); });
    o.smoke = Array.from({ length: this.small ? 10 : 18 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, color: 0xbfe9ff })); s.userData.k = i / (this.small ? 10 : 18); b.add(s); return s; });
  }
  // Machine: an astrolabe of turning rings around a lit core.
  machineShape(b, o) { const g = new THREE.Group(); g.position.y = 1; b.add(g); for (const [r, t] of [[.82, .045], [.64, .04], [.47, .035]]) { const q = new THREE.Group(); this.mesh(new THREE.TorusGeometry(r, t, 10, 64), this.gold, 0, 0, 0, q); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; this.mesh(new THREE.BoxGeometry(.035, .1, .035), this.gold, Math.cos(a) * r, Math.sin(a) * r, 0, q).rotation.z = a; } g.add(q); o.spin.push(q); } o.coreMesh = this.mesh(new THREE.IcosahedronGeometry(.24, 0), this.glow(0x2fd0c0, 1.4), 0, 0, 0, g); this.mesh(new THREE.CylinderGeometry(.05, .3, .22, 20), this.gold, 0, .1, 0, b); }
  // Place: a lantern that lights its surroundings.
  placeShape(b) { this.mesh(new THREE.CylinderGeometry(.5, .56, .12, 6), this.gold, 0, .08, 0, b); this.mesh(new THREE.CylinderGeometry(.36, .36, .86, 6), new THREE.MeshStandardMaterial({ color: 0xffa94a, emissive: 0xff8a1e, emissiveIntensity: 1.1, transparent: true, opacity: .72, roughness: .2 }), 0, .58, 0, b); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .5236; this.mesh(new THREE.CylinderGeometry(.03, .03, .92, 6), this.gold, Math.cos(a) * .4, .58, Math.sin(a) * .4, b); } this.mesh(new THREE.ConeGeometry(.54, .5, 6), this.gold, 0, 1.28, 0, b); this.mesh(new THREE.TorusGeometry(.13, .028, 8, 24), this.gold, 0, 1.64, 0, b); }
  // Words: an open book whose lines light up.
  wordsShape(b, o) {
    const page = canvas(256, 320, (c, w, h) => { c.fillStyle = '#fff3dc'; c.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { c.fillStyle = i % 4 === 2 ? '#d2213c' : '#4a5c7c'; c.fillRect(26 + (i * 37) % 60, 30 + i * 30, w - 60 - (i * 37) % 60, 10); } });
    const mat = new THREE.MeshStandardMaterial({ map: page, emissiveMap: page, emissive: 0xffffff, emissiveIntensity: .25, side: THREE.DoubleSide, roughness: .9 }), cover = new THREE.MeshStandardMaterial({ color: 0x8f1230, side: THREE.DoubleSide, roughness: .7 }), g = new THREE.Group(); g.position.set(0, .72, 0); g.rotation.x = -.75; b.add(g); o.page = mat;
    for (const d of [-1, 1]) { const geo = new THREE.PlaneGeometry(.95, 1.25, 14, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = (p.getX(i) + .475) / .95; p.setZ(i, Math.sin(x * Math.PI * .9) * .16 + x * .05); } geo.computeVertexNormals(); const m = this.mesh(geo, mat, d * .475, 0, 0, g); if (d < 0) m.scale.x = -1; const k = this.mesh(new THREE.BoxGeometry(1, 1.34, .05), cover, d * .5, 0, -.05, g); k.rotation.y = -d * .04; }
    for (const d of [-1, 1]) this.tube([[d * .7, 0, .35], [0, .5, 0], [-d * .7, .95, -.4]], .05, this.gold, b);
  }
  // Twin: two matching spindles, one wound with the voice and one with its copy.
  twinShape(b, o) { for (const d of [-1, 1]) { const g = new THREE.Group(); g.position.x = d * .44; this.lathe([[0, 0], [.07, .05], [.07, .3], [.3, .36], [.3, .42], [.06, .46], [.05, 1.7], [.1, 1.74], [0, 1.86]], this.gold, g, 24); for (let i = 0; i < 9; i++) { const t = this.mesh(new THREE.TorusGeometry(.07 + .2 * Math.sin((i + .8) / 10 * Math.PI), .062, 8, 28), new THREE.MeshStandardMaterial({ color: d < 0 ? [0xd2213c, 0xffb02e, 0xfff3dc][i % 3] : [0x2fd0c0, 0x0f8f8a, 0xfff3dc][i % 3], roughness: .9 }), 0, .56 + i * .11, 0, g); t.rotation.x = Math.PI / 2; } b.add(g); o.spin.push(g); } }
  pearl() {
    this.ball = this.mesh(new THREE.SphereGeometry(.72, 64, 40), new THREE.MeshPhysicalMaterial({ color: 0xfbeccb, roughness: .16, metalness: .05, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: 2.2, emissive: 0xffe3ac, emissiveIntensity: .12 }), 0, 8.6);
    this.beam = this.mesh(new THREE.CylinderGeometry(.5, 2.1, 7, 40, 1, true), new THREE.MeshBasicMaterial({ color: 0xffdf9c, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }), 0, 4.7); this.ballY = 8.6;
  }
  dust() { const n = this.small ? 160 : 420, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = 2 + Math.random() * 10; p.set([Math.cos(a) * r, Math.random() * 8, Math.sin(a) * r], i * 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); this.motes = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffd79a, size: .035, transparent: true, opacity: .7, depthWrite: false })); this.s.add(this.motes); }

  fit() { const w = innerWidth, h = innerHeight; this.tall = w < h; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = this.tall ? 58 : 42; this.cam.updateProjectionMatrix(); }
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
    const n = this.small ? 240 : 620, mesh = this.shards = new THREE.InstancedMesh(new THREE.BoxGeometry(.09, .05, .03), new THREE.MeshStandardMaterial({ roughness: .8, emissive: 0x331108 }), n), col = [0xd2213c, 0xffb02e, 0xfff3dc, 0x2fd0c0, 0xd2213c].map(c => new THREE.Color(c));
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
    if (this.at && this.seats[this.at]) { const a = this.seats[this.at].a + .3 + Math.sin(t * .4) * .05, r = this.tall ? 11.4 : 10.1; this.to.eye.set(Math.cos(a) * r, 2.9, Math.sin(a) * r); const s = this.seats[this.at].a, side = this.tall ? 0 : 1.25 * this.side; this.to.look.set(Math.cos(s) * R * .9 + Math.sin(a) * side, this.tall ? .35 : 1.05, Math.sin(s) * R * .9 - Math.cos(a) * side); }
    else if (this.at === 'judge') { const a = t * .12; this.to.eye.set(Math.cos(a) * 10 * far, 3.6, Math.sin(a) * 10 * far); this.to.look.set(0, this.tall ? 1.7 : 2.45, 0); }
    else { const a = t * .16 + .4; this.to.eye.set(Math.cos(a) * 12.4 * far, 5.6, Math.sin(a) * 12.4 * far); this.to.look.set(0, this.tall ? .4 : 1.2, 0); }
    this.eye.lerp(this.to.eye, k); const er = Math.hypot(this.eye.x, this.eye.z), min = 7.8; if (er < min) { this.eye.x *= min / er; this.eye.z *= min / er; }
    this.look.lerp(this.to.look, k * 1.15); this.cam.position.copy(this.eye); this.cam.lookAt(this.look);
    // Cloth
    this.shown += (this.p - this.shown) * Math.min(1, dt * 2.2); const n = Math.floor(this.shown * 200), edge = n / 200 * Math.PI * 2 + Math.PI / 2; this.cloth.geometry.setDrawRange(0, n * 6);
    this.shuttle.visible = this.shown < .99; this.shuttle.position.set(Math.sin(n / 200 * Math.PI * 2) * (ring + .1), Math.sin(t * 7) * .72, Math.cos(n / 200 * Math.PI * 2) * (ring + .1)); this.edge = edge; this.ring.rotation.y = Math.sin(t * .1) * .12;
    // Agents
    { const o = this.seats[this.at], want = o ? (o.state === 'work' ? 17 + Math.sin(t * 6) * 5 : 11) : 0; if (o) this.lamp.position.lerp(V(Math.cos(o.a) * R, 2.7, Math.sin(o.a) * R), k * 2); this.lamp.intensity += (want - this.lamp.intensity) * k; }
    for (const id in this.seats) { const o = this.seats[id], on = o.state === 'work'; o.dash.offset.x -= dt * (on ? 1.6 : .25); o.thread.material.opacity += ((on ? 1 : o.state === 'idle' ? .18 : .6) - o.thread.material.opacity) * k; o.pop *= Math.exp(-dt * 3); const lift = on ? .16 + Math.sin(t * 2.4) * .07 : 0; o.body.position.y += (.54 + lift - o.body.position.y) * k * 2; o.body.scale.setScalar(1 + o.pop * .16 * Math.sin(o.pop * 9)); const turn = on ? 2.6 : .25; o.spin.forEach((q, i) => { if (id === 'machine') { q.rotation.x += dt * turn * (i + 1) * .5; q.rotation.y += dt * turn * (3 - i) * .4; } else q.rotation.y += dt * turn * (i ? -1.4 : 1.4); }); if (id === 'dialect') o.body.rotation.z = on ? Math.sin(t * 2.2) * .13 : o.body.rotation.z * .95; if (o.page) o.page.emissiveIntensity = on ? .55 + Math.sin(t * 7) * .3 : .25;
      if (o.smoke) for (const s of o.smoke) { const q = (s.userData.k + t * (on ? .3 : .12)) % 1, w = Math.sin(t * 1.6) * .5 + .5; s.position.set(Math.sin(q * 7 + t) * .22 * q, .95 + q * (1.6 + w * .9), Math.cos(q * 5 + t) * .16 * q); s.scale.setScalar(.25 + q * .95); s.material.opacity = Math.sin(q * Math.PI) * (on ? .85 : .4); } }
    this.lamps.forEach((l, i) => { l.rotation.z = Math.sin(t * .8 + i) * .05; }); this.motes.rotation.y = t * .02;
    // Judge
    const y = this.fall ? 4.1 : 8.6; this.ballY += (y - this.ballY) * k * .9; this.ball.position.y = this.ballY + Math.sin(t * 1.6) * .07; this.ball.rotation.y = t * .5; this.beam.material.opacity += ((this.fall ? .13 : 0) - this.beam.material.opacity) * k; this.beam.position.y = this.ball.position.y - 3.6;
    if (this.end) { const q = Math.min(1, (t - this.end.t) / 1.5); this.ball.material.emissiveIntensity = .12 + q * 2.6; this.ball.scale.setScalar(1 + Math.sin(q * Math.PI) * .22); this.core.intensity = 14 + q * 70; }
    if (this.shards) { const m = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), one = V(1, 1, 1); this.bits.forEach((b, i) => { b.v.y -= 7.5 * dt; b.p.addScaledVector(b.v, dt); if (b.p.y < .04) { b.p.y = .04; b.v.set(b.v.x * .4, 0, b.v.z * .4); b.w *= .6; } b.r.x += b.w * dt; b.r.y += b.w * .6 * dt; m.compose(b.p, q.setFromEuler(e.set(b.r.x, b.r.y, 0)), one); this.shards.setMatrixAt(i, m); }); this.shards.instanceMatrix.needsUpdate = true; }
    this.r.render(this.s, this.cam);
  }
  stop() { this.run = false; removeEventListener('resize', this.onfit); this.s.traverse(o => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) { m.map?.dispose(); m.dispose(); } }); this.s.environment?.dispose(); this.r.dispose(); }
}
