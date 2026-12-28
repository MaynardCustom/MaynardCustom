/* Build 4 as a live 3D model, made from code. window.MCRig(canvas, { board, calm }) -> { want, look, power, burst, points }
   board: true stands the PC on a giant circuit board whose traces carry signals into it. */
import * as T from "./three.module.min.js";
import { RoundedBoxGeometry } from "./RoundedBoxGeometry.js";
import { RoomEnvironment } from "./RoomEnvironment.js";

window.MCRig = function (canvas, opt) {
  opt = opt || {};
  const small = Math.min(screen.width, screen.height) < 700, sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h || w; return c; };
  const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(27, 1, 0.1, 60), pm = new T.PMREMGenerator(R);
  S.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; S.environmentIntensity = 0.62;
  const key = new T.DirectionalLight(opt.board ? 0xfbfff6 : 0xfff1e2, opt.board ? 2.8 : 2.6); key.position.set(-4, 6, 6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.bias = -0.0008;
  Object.assign(key.shadow.camera, { left: -4.4, right: 4.4, top: 4.4, bottom: -4.4, near: 1, far: 20 }); S.add(key);
  const rim = new T.DirectionalLight(opt.board ? 0xd8ffe9 : 0xffc48a, opt.board ? 2.4 : 1.6); rim.position.set(5, 2.5, -4); S.add(rim); if (opt.board) S.add(new T.HemisphereLight(0xffffff, 0x1f8a62, 0.35));

  /* materials */
  const M = (c, r, m, x) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, x));
  const shell = M(0x131516, 0.5, 0.6), dark = M(0x0d0f10, 0.6, 0.35), pcb = M(0x14171a, 0.7, 0.15), steel = M(0x8d8a86, 0.32, 0.95), gun = M(0x57524d, 0.36, 0.9), rubber = M(0x0b0c0d, 0.85, 0), gold = M(0xc79a4b, 0.35, 0.9), silver = M(0xb9bcc0, 0.3, 0.95);
  const walnut = [];
  for (let i = 0; i < 4; i++) { // painted wood grain
    const c = document.createElement("canvas"); c.width = 64; c.height = 1024; const g = c.getContext("2d"), b = ["#4b2a1b", "#573222", "#412417", "#50301f"][i]; g.fillStyle = b; g.fillRect(0, 0, 64, 1024);
    for (let k = 0; k < 90; k++) { const x = Math.random() * 64, d = (Math.random() - 0.5) * 14; g.strokeStyle = Math.random() < 0.6 ? "rgba(38,18,10,.22)" : "rgba(190,120,80,.16)"; g.lineWidth = 0.5 + Math.random() * 1.8; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + d, 340, x - d, 680, x + d * 0.6, 1024); g.stroke(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; walnut.push(new T.MeshStandardMaterial({ map: t, roughness: 0.58, metalness: 0 }));
  }
  const holes = (nx, ny) => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#000"; [[16, 16], [48, 48]].forEach((p) => { g.beginPath(); g.arc(p[0], p[1], 11, 0, 7); g.fill(); }); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(nx, ny); return t; };
  const mesh = (nx, ny) => { const m = shell.clone(); m.alphaMap = holes(nx, ny); m.alphaTest = 0.5; m.side = T.DoubleSide; shells.push(m); return m; };
  const shells = [shell], leds = [], fans = [];
  const HUE = { off: null, aurora: [0.37, 0.64], violet: [0.74, 0.92], sunset: [0.94, 1.08], white: "w" }, F = { t: { value: 0 }, a: { value: 0.37 }, b: { value: 0.64 }, w: { value: 0 } };
  const LED = "uniform float t,a,b,w,off,on;varying vec2 vU;vec3 led(float x){float h=mix(a,b,.5+.5*sin(6.2832*(x*.34+off)-t*.8));return mix(clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.),vec3(1.,.95,.88),w);}";
  const led = (off, at, glow) => {
    const m = new T.ShaderMaterial({ uniforms: { t: F.t, a: F.a, b: F.b, w: F.w, off: { value: off }, on: { value: 0 } }, vertexShader: "varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: LED + (glow ? "void main(){vec2 p=(vU-.5)*2.;float f=max(0.,1.-length(p));gl_FragColor=vec4(led(vU.x)*f*f*on*.5,0.);}" : "void main(){vec3 c=led(vU.x);gl_FragColor=vec4(mix(c*.05+.02,mix(c,vec3(1.),.22),on),1.);}") });
    if (glow) Object.assign(m, { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor });
    m.userData.at = at || 0; leds.push(m); return m;
  };
  const ringG = (w, h, t, r) => { // a rounded rectangle outline, like the lit edge of a mirror
    const o = (p, x, y, q) => { p.moveTo(-x + q, -y); p.lineTo(x - q, -y); p.quadraticCurveTo(x, -y, x, -y + q); p.lineTo(x, y - q); p.quadraticCurveTo(x, y, x - q, y); p.lineTo(-x + q, y); p.quadraticCurveTo(-x, y, -x, y - q); p.lineTo(-x, -y + q); p.quadraticCurveTo(-x, -y, -x + q, -y); };
    const s = new T.Shape(), i = new T.Path(); o(s, w / 2, h / 2, r); o(i, w / 2 - t, h / 2 - t, Math.max(0.002, r - t * 0.6)); s.holes.push(i); const g = new T.ShapeGeometry(s, 6), u = g.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, u.getX(k) / w + 0.5, u.getY(k) / h + 0.5); return g;
  };
  const plate = (g, geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
  const mirror = M(0x24272b, 0.12, 1);

  /* helpers */
  const world = new T.Group(), rig = new T.Group(); S.add(world); world.add(rig); const parts = {};
  const part = (n, dx, dy, dz, t0, ax, ay, az) => { const g = new T.Group(); g.userData = { d: new T.Vector3(dx, dy, dz), t: t0, a: new T.Vector3(ax || 0, ay || 0, az || 0) }; rig.add(g); return (parts[n] = g); };
  const box = (g, w, h, d, x, y, z, m, r) => { const o = new T.Mesh(r === 0 ? new T.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 3, r || 0.012), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const cyl = (g, r1, r2, h, x, y, z, m, ax, n) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, n || 40), m); o.position.set(x, y, z); if (ax === "z") o.rotation.x = Math.PI / 2; if (ax === "x") o.rotation.z = Math.PI / 2; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const bladeShape = new T.Shape(); bladeShape.moveTo(0.07, 0); bladeShape.bezierCurveTo(0.16, 0.05, 0.22, 0.05, 0.255, 0.0); bladeShape.lineTo(0.262, 0.12); bladeShape.bezierCurveTo(0.2, 0.15, 0.13, 0.13, 0.066, 0.055); const bladeG = new T.ExtrudeGeometry(bladeShape, { depth: 0.012, bevelEnabled: false });
  function fan(g, x, y, z, s, face, lit) { // face: rotation of the whole fan
    const f = new T.Group(); f.position.set(x, y, z); f.scale.setScalar(s); f.rotation.set(face[0], face[1], face[2]); g.add(f);
    const ring = new T.Shape(); const q = 0.3; ring.moveTo(-q, -q); ring.lineTo(q, -q); ring.lineTo(q, q); ring.lineTo(-q, q); ring.closePath(); const h = new T.Path(); h.absarc(0, 0, 0.272, 0, Math.PI * 2, true); ring.holes.push(h);
    const fr = new T.Mesh(new T.ExtrudeGeometry(ring, { depth: 0.1, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 40 }), dark); fr.position.z = -0.05; fr.castShadow = true; f.add(fr);
    if (lit !== undefined) { const L = new T.Mesh(new T.TorusGeometry(0.279, 0.009, 8, 64), led(lit, 0.3)); L.position.z = 0.06; f.add(L); }
    const sp = new T.Group(); f.add(sp); const hub = new T.Mesh(new T.CylinderGeometry(0.078, 0.078, 0.07, 32), rubber); hub.rotation.x = Math.PI / 2; sp.add(hub);
    for (let i = 0; i < 9; i++) { const b = new T.Mesh(bladeG, dark); b.rotation.z = (i / 9) * Math.PI * 2; b.rotation.x = 0.0; b.position.z = -0.01; sp.add(b); } fans.push(sp); return f;
  }

  const tex = (c) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const print = (g, text, w, h, x, y, z, font, color, turn) => { const c = sheet(1024, Math.round((1024 * h) / w)), q = c.getContext("2d"); q.fillStyle = color || "#fff"; q.font = font; q.textBaseline = "middle"; q.textAlign = "center"; q.fillText(text, 512, c.height / 2); const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false })); o.position.set(x, y, z); if (turn) o.rotation.x = turn; g.add(o); return o; };
  const punched = (nx, ny, base) => { const c = sheet(64), q = c.getContext("2d"); q.fillStyle = "#fff"; q.fillRect(0, 0, 64, 64); q.fillStyle = "#0a0a0a"; [[16, 16], [48, 48]].forEach((k) => { q.beginPath(); q.arc(k[0], k[1], 10, 0, 7); q.fill(); }); const t = tex(c), m = base.clone(); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(nx, ny); m.map = t; m.polygonOffset = true; m.polygonOffsetFactor = -2; shells.push(m); return m; };
  const loom = (g, pts, n, gap, r, m, dir) => { for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * gap, c = new T.CatmullRomCurve3(pts.map((v) => new T.Vector3(v[0] + (dir === "x" ? o : 0), v[1] + (dir === "y" ? o : 0), v[2] + (dir === "z" ? o : 0)))), t = new T.Mesh(new T.TubeGeometry(c, 34, r, 7), m); t.castShadow = true; g.add(t); } };
  const sleeve = M(0x141618, 0.8, 0.05);

  /* The case. x: back(-) to front(+), y: up, z: open side(+). Real 4000D proportions, 1 unit = 20 cm */
  const W = 2.33, H = 2.33, D = 1.15, x0 = -W / 2, x1 = W / 2, y0 = -H / 2, y1 = H / 2, zb = -D / 2, zf = D / 2;
  const frame = part("frame", 0, 0, 0, 0); box(frame, W, 0.05, D, 0, y0 + 0.06, 0, shell); box(frame, 0.045, H, D, x0, 0, 0, shell); box(frame, W, 0.05, 0.05, 0, y1 - 0.025, zf - 0.025, shell); box(frame, 0.05, H, 0.06, x1 - 0.03, 0, zf - 0.03, shell); box(frame, 0.05, H, 0.06, x1 - 0.03, 0, zb + 0.03, shell); box(frame, 0.05, H, 0.05, x0 + 0.02, 0, zf - 0.025, shell);
  for (const [a, b] of [[x0 + 0.14, zf - 0.12], [x0 + 0.14, zb + 0.12], [x1 - 0.14, zf - 0.12], [x1 - 0.14, zb + 0.12]]) box(frame, 0.22, 0.09, 0.14, a, y0 - 0.02, b, dark); // feet
  for (let i = 0; i < 6; i++) box(frame, 0.02, 0.055, 0.5, x0 + 0.045, -0.5 + i * 0.105, -0.06, steel, 0.004);
  { const m = new T.Mesh(new T.PlaneGeometry(0.86, D - 0.24), punched(20, 20, shell)); m.rotation.x = -Math.PI / 2; m.position.set(0.62, y0 + 0.087, 0); m.receiveShadow = true; frame.add(m); }
  print(frame, "CORSAIR", 0.3, 0.05, 0.05, y1 - 0.026, zf + 0.004, "700 120px Arial, sans-serif", "#cfd3d4");
  const tray = part("back panel", 0, 0, -1.25, 0.05); box(tray, W - 0.08, H - 0.08, 0.03, 0, 0, zb + 0.02, shell); box(tray, 0.42, 1.55, 0.03, 0.55, 0.2, zb + 0.05, dark); for (let i = 0; i < 9; i++) box(tray, 0.03, 0.03, 0.02, 0.62, -0.5 + i * 0.03, zb + 0.07, rubber);
  const top = part("top", 0, 1.02, 0, 0.0); { const m = new T.Mesh(new T.PlaneGeometry(W - 0.22, D - 0.16), punched(52, 25, dark)); m.rotation.x = -Math.PI / 2; m.position.y = y1 + 0.012; m.material.side = T.DoubleSide; m.castShadow = true; top.add(m); box(top, W, 0.045, 0.09, 0, y1, zf - 0.045, shell); box(top, W, 0.045, 0.09, 0, y1, zb + 0.045, shell); box(top, 0.12, 0.045, D, x0 + 0.06, y1, 0, shell); box(top, 0.12, 0.045, D, x1 - 0.06, y1, 0, shell); }

  /* walnut front (0) and mesh front (1) */
  const front = part("front", 1.12, 0, 0.0, 0.0, 0, 0, 0), wood = new T.Group(), meshF = new T.Group(); front.add(wood, meshF); front.userData.at = new T.Vector3(x1 + 0.1, 0.35, 0.2);
  box(front, 0.09, H + 0.02, 0.055, x1 + 0.06, 0, zf - 0.028, shell); box(front, 0.09, H + 0.02, 0.055, x1 + 0.06, 0, zb + 0.028, shell); box(front, 0.09, 0.07, D, x1 + 0.06, y1 - 0.035, 0, shell); box(front, 0.1, 0.2, D - 0.1, x1 + 0.055, y0 + 0.13, 0, shell); box(front, 0.02, H - 0.1, D - 0.1, x1 + 0.01, 0, 0, M(0x050505, 1, 0));
  cyl(front, 0.042, 0.042, 0.02, x1 + 0.108, y0 + 0.13, 0.3, silver, "x"); cyl(front, 0.031, 0.031, 0.022, x1 + 0.109, y0 + 0.13, 0.3, rubber, "x"); [0.14, 0.0].forEach((z) => box(front, 0.01, 0.034, 0.085, x1 + 0.106, y0 + 0.13, z, rubber, 0)); box(front, 0.01, 0.022, 0.05, x1 + 0.106, y0 + 0.13, -0.12, rubber, 0);
  for (let i = 0; i < 11; i++) box(wood, 0.05, H - 0.36, 0.05, x1 + 0.088, 0.085, -0.445 + i * 0.089, walnut[i % 4], 0.008);
  { const m = new T.Mesh(new T.PlaneGeometry(D - 0.12, H - 0.36), mesh(20, 40)); m.rotation.y = Math.PI / 2; m.position.set(x1 + 0.09, 0.085, 0); meshF.add(m); meshF.visible = false; }

  /* power supply under its cover */
  const psu = part("psu", -0.35, -1.12, 0.95, 0.35); psu.userData.at = new T.Vector3(-0.62, y0 + 0.5, 0.3); box(psu, 0.86, 0.42, 0.75, -0.62, y0 + 0.31, -0.02, dark, 0.02); box(psu, 0.6, 0.2, 0.006, -0.62, y0 + 0.31, 0.358, gun, 0); for (let i = 0; i < 6; i++) box(psu, 0.02, 0.05, 0.07, -0.18, y0 + 0.22 + (i % 3) * 0.08, -0.15 + Math.floor(i / 3) * 0.2, rubber);
  const shroud = part("shroud", 0, -0.62, 0.55, 0.25); box(shroud, 1.28, 0.03, D - 0.12, -0.5, y0 + 0.56, 0, shell); box(shroud, 1.28, 0.5, 0.03, -0.5, y0 + 0.32, zf - 0.08, shell); { const m = new T.Mesh(new T.PlaneGeometry(1.24, D - 0.2), punched(30, 23, shell)); m.rotation.x = -Math.PI / 2; m.position.set(-0.5, y0 + 0.577, 0); m.receiveShadow = true; shroud.add(m); }

  /* motherboard */
  const mb = part("board", 0, 0, -0.35, 0.18), bx = -0.52, by = 0.2, bz = zb + 0.11; mb.userData.at = new T.Vector3(bx + 0.42, by - 0.5, bz); box(mb, 1.12, 1.26, 0.022, bx, by, bz, pcb, 0.006);
  box(mb, 0.17, 0.5, 0.17, bx - 0.45, by + 0.33, bz + 0.09, gun, 0.02); box(mb, 0.4, 0.1, 0.12, bx - 0.1, by + 0.55, bz + 0.07, gun, 0.02); box(mb, 0.24, 0.24, 0.04, bx + 0.28, by - 0.42, bz + 0.03, gun, 0.015); box(mb, 0.62, 0.075, 0.045, bx - 0.14, by - 0.06, bz + 0.03, steel, 0.01); box(mb, 0.66, 0.035, 0.05, bx - 0.16, by - 0.2, bz + 0.03, rubber, 0.006); box(mb, 0.66, 0.035, 0.04, bx - 0.16, by - 0.5, bz + 0.03, rubber, 0.006); box(mb, 0.05, 0.42, 0.06, bx + 0.53, by + 0.2, bz + 0.04, rubber, 0.006);
  for (let i = 0; i < 4; i++) box(mb, 0.028, 0.72, 0.035, bx + 0.26 + i * 0.055, by + 0.25, bz + 0.025, rubber, 0.004); for (let i = 0; i < 14; i++) cyl(mb, 0.011, 0.011, 0.035, bx - 0.33 + (i % 7) * 0.05, by + (i < 7 ? 0.44 : -0.57), bz + 0.03, gun, "z", 14); { const tl = new T.Mesh(new T.BoxGeometry(0.9, 0.006, 0.004), gold); tl.position.set(bx - 0.05, by - 0.33, bz + 0.013); mb.add(tl); }
  { const c = sheet(1024, 1152), q = c.getContext("2d"); q.fillStyle = "#101316"; q.fillRect(0, 0, 1024, 1152); q.lineWidth = 3; q.strokeStyle = "#242a2e";
    for (let i = 0; i < 46; i++) { const x = 40 + ((i * 197) % 940), y = 60 + ((i * 331) % 1030), l = 60 + ((i * 71) % 190), v = i % 2 ? 1 : -1; for (let j = 0; j < 4; j++) { q.beginPath(); q.moveTo(x + j * 9, y); q.lineTo(x + j * 9, y + l); q.lineTo(x + j * 9 + v * 60, y + l + 60); q.stroke(); } }
    q.fillStyle = "#c9ced0"; q.font = "700 44px Arial, sans-serif"; q.fillText("B550M PRO-VDH WIFI", 60, 1010); q.fillStyle = "#c79a4b"; for (let i = 0; i < 90; i++) q.fillRect(30 + ((i * 389) % 960), 30 + ((i * 577) % 1090), 9, 9);
    const o = new T.Mesh(new T.PlaneGeometry(1.1, 1.24), new T.MeshStandardMaterial({ map: tex(c), roughness: 0.6, metalness: 0.2 })); o.position.set(bx, by, bz + 0.0125); o.receiveShadow = true; mb.add(o); }
  for (let i = 0; i < 9; i++) box(mb, 0.006, 0.5, 0.012, bx - 0.52 + i * 0.018, by + 0.33, bz + 0.18, steel, 0); for (let i = 0; i < 12; i++) box(mb, 0.004, 0.1, 0.012, bx - 0.28 + i * 0.032, by + 0.55, bz + 0.134, steel, 0);
  loom(mb, [[bx + 0.55, by + 0.2, bz + 0.06], [bx + 0.68, by + 0.19, bz + 0.13], [bx + 0.84, by + 0.15, bz + 0.1], [bx + 0.9, by + 0.12, bz - 0.06]], 14, 0.025, 0.0095, sleeve, "y");
  const cpu = part("cpu", 0, 0, 0.42, 0.52); cpu.userData.at = new T.Vector3(bx - 0.06, by + 0.25, bz + 0.05); box(cpu, 0.29, 0.29, 0.035, bx - 0.06, by + 0.25, bz + 0.03, rubber, 0.006); box(cpu, 0.21, 0.21, 0.03, bx - 0.06, by + 0.25, bz + 0.055, silver, 0.02);
  const ram = part("ram", 0.5, 0.42, 1.0, 0.45); ram.userData.at = new T.Vector3(bx + 0.34, by + 0.45, bz + 0.2); [1, 3].forEach((i) => { box(ram, 0.03, 0.7, 0.21, bx + 0.26 + i * 0.055, by + 0.25, bz + 0.145, gun, 0.008); box(ram, 0.012, 0.62, 0.012, bx + 0.26 + i * 0.055, by + 0.25, bz + 0.252, silver, 0.003); });
  const ssd = part("ssd", 1.16, -0.7, 1.0, 0.5); ssd.userData.at = new T.Vector3(bx - 0.0, by - 0.06, bz + 0.07); box(ssd, 0.44, 0.12, 0.012, bx - 0.14, by - 0.06, bz + 0.062, pcb, 0.003); box(ssd, 0.12, 0.09, 0.014, bx - 0.24, by - 0.06, bz + 0.072, rubber, 0.003); box(ssd, 0.12, 0.09, 0.014, bx - 0.08, by - 0.06, bz + 0.072, rubber, 0.003); box(ssd, 0.012, 0.1, 0.013, bx + 0.08, by - 0.06, bz + 0.062, gold, 0.002);

  /* graphics card, Founders style */
  const gpu = part("gpu", 0.1, -0.15, 1.75, 0.38), gy = by - 0.2, gz = bz + 0.36; gpu.userData.at = new T.Vector3(0.0, gy, gz + 0.26); box(gpu, 1.4, 0.19, 0.56, -0.33, gy, gz, gun, 0.045); box(gpu, 0.5, 0.175, 0.565, -0.28, gy, gz, rubber, 0.01); for (let i = 0; i < 15; i++) box(gpu, 0.008, 0.18, 0.57, -0.5 + i * 0.031, gy, gz, dark, 0.002); box(gpu, 1.38, 0.018, 0.03, -0.33, gy + 0.1, gz + 0.27, steel, 0.004); box(gpu, 0.02, 0.24, 0.52, -1.05, gy - 0.02, gz - 0.03, steel, 0.004);
  fan(gpu, 0.12, gy + 0.085, gz, 0.82, [-Math.PI / 2, 0, 0]); print(gpu, "RTX 3080", 0.36, 0.06, -0.79, gy, gz + 0.2845, "600 150px Arial, sans-serif", "#f4f6f6");

  loom(gpu, [[0.0, gy + 0.03, gz + 0.27], [0.05, gy + 0.01, gz + 0.34], [0.2, gy - 0.03, gz + 0.36], [0.44, gy - 0.02, gz + 0.3], [0.58, gy + 0.06, gz + 0.1], [0.56, gy + 0.12, gz - 0.18]], 8, 0.0165, 0.0072, sleeve, "y");

  /* cooling: liquid (0) or air (1) */
  const aio = part("cooler", -0.25, 0.86, 0.6, 0.3), rad = new T.Group(), ry = y1 - 0.13; aio.userData.at = new T.Vector3(0.2, ry - 0.05, 0.3); aio.add(rad); box(rad, 1.9, 0.12, 0.6, 0.06, ry, 0.02, dark, 0.012); for (let i = 0; i < 40; i++) box(rad, 0.012, 0.125, 0.5, -0.78 + i * 0.043, ry, 0.02, rubber, 0);
  [-0.56, 0.05, 0.66].forEach((x, i) => { fan(rad, x, ry - 0.13, 0.02, 0.98, [Math.PI / 2, 0, 0], i * 0.34); box(rad, 0.6, 0.15, 0.02, x, ry - 0.125, 0.318, rubber, 0.006); plate(rad, new T.PlaneGeometry(0.555, 0.108), mirror, x, ry - 0.125, 0.3295); plate(rad, ringG(0.585, 0.134, 0.013, 0.012), led(i * 0.34, 0.26 + i * 0.13), x, ry - 0.125, 0.3315); plate(rad, new T.PlaneGeometry(1.25, 0.72), led(i * 0.34, 0.26 + i * 0.13, true), x, ry - 0.125, 0.345); });
  const pump = part("pump", 0, 0.1, 1.0, 0.42); pump.userData.at = new T.Vector3(bx - 0.06, by + 0.25, bz + 0.3); box(pump, 0.33, 0.33, 0.2, bx - 0.06, by + 0.25, bz + 0.19, dark, 0.025); [[-0.02, 0.07, 0.24, 0.13, 0], [-0.08, -0.075, 0.12, 0.13, 0.2], [0.075, -0.075, 0.12, 0.13, 0.34]].forEach((q) => { plate(pump, new T.PlaneGeometry(q[2], q[3]), mirror, bx - 0.06 + q[0], by + 0.25 + q[1], bz + 0.292); plate(pump, ringG(q[2], q[3], 0.012, 0.014), led(q[4], 0.68), bx - 0.06 + q[0], by + 0.25 + q[1], bz + 0.2945); }); plate(pump, new T.PlaneGeometry(0.85, 0.85), led(0.15, 0.68, true), bx - 0.06, by + 0.25, bz + 0.3);
  const tubes = part("tubes", 0.05, 0.5, 0.8, 0.36); [0, 1].forEach((i) => { const c = new T.CatmullRomCurve3([new T.Vector3(bx + 0.1, by + 0.2 + i * 0.09, bz + 0.2), new T.Vector3(bx + 0.42, by + 0.05 + i * 0.09, bz + 0.42), new T.Vector3(0.45, by + 0.08 + i * 0.09, bz + 0.6), new T.Vector3(0.88 - i * 0.05, by + 0.3 + i * 0.05, 0.12 + i * 0.09), new T.Vector3(0.93 - i * 0.03, ry - 0.06, 0.0 + i * 0.14)]); const o = new T.Mesh(new T.TubeGeometry(c, 60, 0.034, 14), rubber); o.castShadow = true; tubes.add(o); });
  const tower = part("tower", 0, 0.1, 1.0, 0.42); tower.visible = false; tower.userData.at = pump.userData.at; for (let i = 0; i < 22; i++) box(tower, 0.62, 0.012, 0.42, bx - 0.02, by - 0.06 + i * 0.032, bz + 0.36, silver, 0.002); for (let i = 0; i < 4; i++) cyl(tower, 0.014, 0.014, 0.78, bx - 0.2 + i * 0.12, by + 0.28, bz + 0.36, gold, "y", 12); fan(tower, bx + 0.33, by + 0.27, bz + 0.36, 0.98, [0, Math.PI / 2, 0], 0.5); box(tower, 0.24, 0.24, 0.05, bx - 0.06, by + 0.25, bz + 0.09, gold, 0.01);

  const intake = part("fans", 0.6, 0, 0.0, 0.12); intake.userData.at = new T.Vector3(x1 - 0.1, -0.55, 0.3); [0.66, 0.05, -0.56].forEach((y) => fan(intake, x1 - 0.12, y, 0, 0.98, [0, -Math.PI / 2, 0]));
  const rear = part("rear fan", -0.95, 0.1, 0, 0.2); fan(rear, x0 + 0.1, 0.62, 0.05, 0.95, [0, Math.PI / 2, 0]);
  const glow = [new T.PointLight(0x33ccff, 2.4, 3.2, 1.6), new T.PointLight(0x7744ff, 1.6, 2.6, 1.6)]; glow[0].position.set(-0.3, 0.65, 0.35); glow[1].position.set(0.5, 0.2, 0.4); rig.add(...glow);
  const fy = y0 - 0.075, V = { p: { value: 0 }, k: { value: 9 }, t: F.t };
  if (opt.board) board(); else { const ground = new T.Mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({ opacity: 0.42 })); ground.rotation.x = -Math.PI / 2; ground.position.y = fy; ground.receiveShadow = true; S.add(ground); }

  /* The giant board. One sheet is the artwork. The other stores, for every trace, how far each point is from the PC,
     so a tiny shader can run light along all of them at once. */
  function board() {
    const N = small ? 1024 : 2048, U = 15, k = N / U, q = (v) => (v + U / 2) * k, art = sheet(N), sig = sheet(N), A = art.getContext("2d"), G = sig.getContext("2d");
    const runs = [ // centre line from the PC outwards (x, z), number of traces
      [[[-0.62, 0.84], [-0.62, 1.75], [-2.1, 3.23], [-2.1, 7.5]], 11], [[[0.62, 0.84], [0.62, 2.5], [-0.75, 3.87], [-0.75, 7.5]], 11], [[[-1.5, 0], [-2.5, 0], [-3.9, 1.4], [-7.5, 1.4]], 9], [[[1.5, 0], [2.3, 0], [3.9, 1.6], [3.9, 7.5]], 9],
      [[[0.3, -0.84], [0.3, -2.2], [-1.2, -3.7], [-7.5, -3.7]], 10], [[[4.6, -1.3], [7.5, -1.3]], 8], [[[-3.3, 7.5], [-3.3, 4.3], [-4.4, 3.2], [-7.5, 3.2]], 8], [[[2.1, 7.5], [2.1, 5.2], [1.1, 4.2], [1.1, 7.5]], 0], [[[-4.6, -1.5], [-7.5, -1.5]], 8], [[[5.4, 1.2], [6.2, 2], [6.2, 7.5]], 7]];
    const lines = [];
    runs.forEach(([c, n], r) => { for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 0.1, out = [];
      c.forEach((v, j) => { const d = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); return [-y / l, x / l]; }, a = j ? d(c[j - 1], v) : d(v, c[1]), b = j < c.length - 1 ? d(v, c[j + 1]) : a, f = 1 + a[0] * b[0] + a[1] * b[1]; out.push([v[0] + ((a[0] + b[0]) / f) * o, v[1] + ((a[1] + b[1]) / f) * o]); });
      lines.push({ p: out, r, seed: ((i * 37 + r * 13) % 23) / 23 }); } });
    const path = (g, p) => { g.beginPath(); p.forEach((v, i) => g[i ? "lineTo" : "moveTo"](q(v[0]), q(v[1]))); };
    A.fillStyle = "#0a4030"; A.fillRect(0, 0, N, N); A.fillStyle = "rgba(255,255,255,.012)"; for (let i = 0; i < N; i += 14) { A.fillRect(i, 0, 5, N); A.fillRect(0, i, N, 5); }
    A.lineJoin = "miter"; A.lineCap = "round"; lines.forEach((l) => { path(A, l.p); A.lineWidth = 0.042 * k; A.strokeStyle = "#1f7f5d"; A.stroke(); });
    const via = (x, z, r) => { A.fillStyle = "#b98d3c"; A.beginPath(); A.arc(q(x), q(z), r * k, 0, 7); A.fill(); A.fillStyle = "#07261c"; A.beginPath(); A.arc(q(x), q(z), r * k * 0.5, 0, 7); A.fill(); };
    for (let i = 0; i < 150; i++) { const x = ((i * 2.399) % 13) - 6.5, z = ((i * 1.873) % 13) - 6.5; if (Math.abs(x) < 1.7 && Math.abs(z) < 1.1) continue; if (lines.every((l) => l.p.every((v, j) => { if (!j) return true; const a = l.p[j - 1], dx = v[0] - a[0], dz = v[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z) > 0.13; }))) via(x, z, 0.045); }
    A.fillStyle = "#d9a441"; const pad = (x, z, w, h) => A.fillRect(q(x - w / 2), q(z - h / 2), w * k, h * k); for (let i = 0; i < 24; i++) { const x = -1.15 + i * 0.1; pad(x, 0.84, 0.056, 0.17); pad(x, -0.84, 0.056, 0.17); } for (let i = 0; i < 11; i++) { pad(-1.5, -0.5 + i * 0.1, 0.17, 0.056); pad(1.5, -0.5 + i * 0.1, 0.17, 0.056); }
    A.strokeStyle = "rgba(240,248,240,.85)"; A.lineWidth = 0.028 * k; A.strokeRect(q(-1.36), q(-0.71), 2.72 * k, 1.42 * k); A.fillStyle = "rgba(240,248,240,.9)"; A.beginPath(); A.arc(q(-1.58), q(0.86), 0.055 * k, 0, 7); A.fill();
    /* signal sheet: red = distance to the PC, green = a different start for each trace, blue = the trace itself */
    G.lineCap = "butt"; lines.forEach((l) => { let d = 0; for (let j = 1; j < l.p.length; j++) { const a = l.p[j - 1], b = l.p[j], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(len / 0.07); for (let i = 0; i < n; i++) { const t0 = i / n, t1 = Math.min(1, (i + 1.25) / n), m = (d + (len * (i + 0.5)) / n) / 9; G.strokeStyle = `rgb(${Math.min(255, Math.round(m * 255))},${Math.round(l.seed * 255)},0)`; G.lineWidth = 0.105 * k; G.beginPath(); G.moveTo(q(a[0] + (b[0] - a[0]) * t0), q(a[1] + (b[1] - a[1]) * t0)); G.lineTo(q(a[0] + (b[0] - a[0]) * t1), q(a[1] + (b[1] - a[1]) * t1)); G.stroke(); } d += len; } });
    G.globalCompositeOperation = "lighter"; G.lineJoin = "miter"; lines.forEach((l) => { path(G, l.p); G.lineWidth = 0.042 * k; G.strokeStyle = "rgb(0,0,255)"; G.stroke(); }); G.fillStyle = "rgb(0,0,150)"; for (let i = 0; i < 24; i++) G.fillRect(q(-1.178 + i * 0.1), q(0.755), 0.056 * k, 0.17 * k);

    const ft = tex(art), edge = sheet(256), eg = edge.getContext("2d"), gr = eg.createRadialGradient(128, 128, 20, 128, 128, 128); gr.addColorStop(0, "#fff"); gr.addColorStop(0.45, "#fff"); gr.addColorStop(1, "#000"); eg.fillStyle = gr; eg.fillRect(0, 0, 256, 256);
    const floor = new T.Mesh(new T.PlaneGeometry(U, U), new T.MeshStandardMaterial({ map: ft, alphaMap: new T.CanvasTexture(edge), transparent: true, color: 0x549f82, roughness: 0.62, metalness: 0.1, envMapIntensity: 0.32 })); floor.rotation.x = -Math.PI / 2; floor.position.y = fy; floor.receiveShadow = true; floor.renderOrder = -2; world.add(floor);
    const st = new T.CanvasTexture(sig); st.anisotropy = 8; const flow = new T.Mesh(floor.geometry, new T.ShaderMaterial({ uniforms: { s: { value: st }, t: V.t, p: V.p, k: V.k }, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
      vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: "uniform sampler2D s;uniform float t,p,k;varying vec2 u;void main(){vec4 m=texture2D(s,u);if(m.b<.03)discard;float d=m.r*9.,on=smoothstep(0.,.7,d-(1.-p)*9.4),q=fract(d*.17+t*(.2+.13*m.g)+m.g*7.),h=exp(-q*11.)+.35*exp(-q*3.),b=exp(-abs(d-k)*2.2),f=smoothstep(7.4,2.6,length((u-.5)*15.));gl_FragColor=vec4(vec3(.36,1.,.72)*m.b*f*(on*(.1+h*.95)+b*1.3),0.);}" })); flow.rotation.x = -Math.PI / 2; flow.position.y = fy + 0.004; flow.renderOrder = -1; world.add(flow);
    /* parts standing around it */
    const can = (x, z, r, h) => { cyl(world, r, r, h, x, fy + h / 2, z, dark, "y", 28); cyl(world, r * 0.93, r * 0.93, 0.012, x, fy + h + 0.004, z, silver, "y", 28); const c = new T.Mesh(new T.CylinderGeometry(r * 1.004, r * 1.004, h * 0.96, 10, 1, true, 0, 1), silver); c.position.set(x, fy + h / 2, z); world.add(c); };
    [[-2.15, -1.35], [-2.65, -1.35], [-3.15, -1.35], [-3.65, -1.35]].forEach((v) => can(v[0], v[1], 0.17, 0.46)); [[2.25, -1.3], [2.75, -1.3], [3.25, -1.3], [3.75, -1.3]].forEach((v) => { box(world, 0.4, 0.3, 0.4, v[0], fy + 0.15, v[1], gun, 0.05); box(world, 0.2, 0.012, 0.2, v[0], fy + 0.303, v[1], steel, 0); });
    const chip = (x, z, w, d, label) => { box(world, w, 0.12, d, x, fy + 0.08, z, dark, 0.012); for (let i = 0; i < Math.floor(w / 0.11); i++) for (const e of [-1, 1]) box(world, 0.05, 0.03, 0.12, x - w / 2 + 0.08 + i * 0.11, fy + 0.02, z + e * (d / 2 + 0.05), silver, 0); if (label) print(world, label, w * 0.8, w * 0.16, x, fy + 0.143, z, "600 150px Arial, sans-serif", "#8d9698", -Math.PI / 2); };
    chip(2.75, 0.95, 0.95, 0.7); chip(2.6, 3.1, 0.8, 0.8); const smd = (x, z, turn) => { const a = turn ? [0.09, 0.2] : [0.2, 0.09]; box(world, a[0], 0.07, a[1], x, fy + 0.035, z, dark, 0.004); [-1, 1].forEach((e) => box(world, turn ? 0.092 : 0.045, 0.074, turn ? 0.045 : 0.092, x + (turn ? 0 : e * 0.09), fy + 0.036, z + (turn ? e * 0.09 : 0), silver, 0)); };
    for (let i = 0; i < 5; i++) { smd(-1.95 - i * 0.3, -0.72); smd(1.95 + i * 0.3, -0.72); smd(1.55, 1.35 + i * 0.26, true); }
  }

  /* state */
  const st = { ex: 0, yaw: -0.62, pitch: 0.12, zoom: 1, sx: 0, sy: 0, lift: 0 }, want = Object.assign({ pull: {} }, st), pull = {}; let hue = HUE.aurora, live = 1, spin = 1, dim = 1, vis = true, t0 = 0, dirty = 30, flowT = 0, hot = 9;
  const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x)), api = { parts, want, fps: 0 };
  function lightUp() { if (hue && hue !== "w") { F.a.value = hue[0]; F.b.value = hue[1]; } F.w.value = hue === "w" ? 1 : 0; glow.forEach((g, i) => { if (hue === "w") g.color.set(0xfff0dd); else if (hue) g.color.setHSL(hue[i] % 1, 0.95, 0.55); }); dirty = 30; }
  api.look = function (o) {
    if (o.shell) { const w = o.shell === "white"; shells.forEach((m) => { m.color.set(w ? 0xe9ebec : 0x131516); m.metalness = w ? 0.05 : 0.6; m.roughness = w ? 0.45 : 0.5; }); dark.color.set(w ? 0xd4d7d9 : 0x0d0f10); }
    if (o.front) { wood.visible = o.front === "wood"; meshF.visible = !wood.visible; }
    if (o.light) { hue = HUE[o.light]; lightUp(); }
    if (o.cooler) { const air = o.cooler === "air"; tower.visible = air; aio.visible = pump.visible = tubes.visible = !air; } dirty = 30; loop();
  };
  /* switch-on: signals reach the PC first, then its parts wake up one after another */
  api.power = function (on, now) { live = on ? 1 : 0; if (now) { dim = live; V.p.value = live; } dirty = 60; loop(); };
  if (opt.off) { live = dim = 0; V.p.value = 0; } else V.p.value = 1;
  api.burst = function () { if (opt.calm) return; hot = 9; dirty = 90; loop(); }; hot = -1;
  api.spin = function (n) { spin = n; };
  const v = new T.Vector3();
  api.points = function (names) { const r = canvas.getBoundingClientRect(); return names.map((n) => { const p = parts[n]; v.copy(p.userData.at || new T.Vector3()); p.localToWorld(v); v.project(cam); return [((v.x + 1) / 2) * r.width, ((1 - v.y) / 2) * r.height]; }); };
  function size() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; R.setPixelRatio(Math.min(devicePixelRatio || 1, opt.dpr || 1.75)); R.setSize(w, h, false); cam.aspect = w / h; dirty = 30; loop(); }
  let busy = false; new ResizeObserver(size).observe(canvas); size(); lightUp();
  new IntersectionObserver((e) => { vis = e[0].isIntersecting; if (vis) loop(); }).observe(canvas);
  /* slow device? drop sharpness, then shadows, then idle motion */
  let ema = 16, seen = 0, level = 0;
  function pace(ms) {
    if (ms > 1500) return; ema += (Math.min(ms, 400) - ema) * 0.15; if (++seen < 14 || ema < 45 || level > 2) return; level++; seen = 0; ema = 20;
    if (level === 1) { opt.dpr = 1; size(); } if (level === 2) { key.castShadow = false; opt.dpr = 0.75; size(); } if (level === 3) opt.calm = true;
  }
  function frameStep(t) {
    busy = false; if (!vis || document.hidden) return; if (t0) pace(t - t0); const dt = Math.min(0.05, (t - t0) / 1000 || 0.016); t0 = t; let mv = 0; const near = opt.calm ? 1 : 1 - Math.exp(-dt * 7);
    for (const k in st) { const d = want[k] - st[k]; st[k] += d * near; mv += Math.abs(d); }
    /* power: traces first (V.p), then the PC (dim) */
    if (opt.calm) { V.p.value = dim = live; } else { V.p.value += Math.max(-dt * 1.5, Math.min(dt * 0.85, live - V.p.value)); if (live < dim || V.p.value > 0.86) dim += Math.max(-dt * 2, Math.min(dt * 0.62, live - dim)); if (hot > -2) hot -= dt * 9; V.k.value = hot; flowT += dt * Math.max(0.25, dim); }
    F.t.value = flowT; mv += Math.abs(live - dim) + Math.abs(live - V.p.value);
    leds.forEach((m) => { const u = m.userData.at, on = ease((dim - u) / 0.14), blink = dim < u + 0.1 && dim > u ? (Math.sin(dim * 260) > -0.2 ? 1 : 0.25) : 1; m.uniforms.on.value = hue ? on * blink : 0; }); glow.forEach((g, i) => { g.intensity = hue ? (1.5 - i * 0.3) * ease((dim - 0.3) / 0.5) : 0; });
    for (const n in parts) { const u = parts[n].userData, w = want.pull[n] || 0; pull[n] = (pull[n] || 0) + (w - (pull[n] || 0)) * near; mv += Math.abs(w - pull[n]); parts[n].position.copy(u.d).multiplyScalar(Math.max(pull[n], ease((st.ex - u.t * 0.55) / (1 - u.t * 0.55)))); }
    if (!opt.calm) fans.forEach((f, i) => (f.rotation.z += dt * (i % 2 ? 5 : 6) * spin * ease((dim - 0.1) / 0.6))); world.rotation.y = st.yaw; rig.position.y = st.lift;
    const a = cam.aspect, base = (a < 0.9 ? 6.2 / Math.max(a, 0.55) : 6.6) * (1 + st.ex * 0.62) * st.zoom, up = st.lift + st.ex * 0.03; cam.position.set(0, Math.sin(st.pitch) * base + 0.05 + st.lift * 0.8, Math.cos(st.pitch) * base); cam.lookAt(0, up * 0.92, 0); cam.setViewOffset(canvas.clientWidth, canvas.clientHeight, -st.sx * canvas.clientWidth, st.sy * canvas.clientHeight, canvas.clientWidth, canvas.clientHeight);
    R.render(S, cam); if (api.onframe) api.onframe(st); if (dirty > 0) dirty--; if (!opt.calm || mv > 0.0005 || dirty > 0) loop();
  }
  function loop() { if (!busy) { busy = true; requestAnimationFrame(frameStep); } } api.wake = loop; document.addEventListener("visibilitychange", loop); loop(); return api;
};
