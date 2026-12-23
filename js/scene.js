/* 3D gallery and AR view (three.js r160). Exposes window.Scene3D.
   Works with no WebGL: init() returns false and the app shows text only. */
const Scene3D = (() => {
  const T = window.THREE, R = 4.2, EYE = 1.5, rad = d => d * Math.PI / 180;
  let ren, scene, cam, room, objs = {}, canvas, w = 1, h = 1, onFrame = () => {}, calm = false, cameraMode = false;
  const labels = []; let mode = 'idle', focusId = null, t0 = performance.now(), tilt = null, tilt0 = null;
  const cur = { x: 0, y: EYE, z: -.9, yaw: .1, pitch: -.02, off: .1 }, tgt = { ...cur };
  const pos = e => [Math.sin(rad(e.angle)) * R, 1.32, -Math.cos(rad(e.angle)) * R];

  const cv = (W, H, f) => { const c = document.createElement('canvas'); c.width = W; c.height = H; f(c.getContext('2d'), W, H); return c; };
  const tex = (c, srgb = true) => { const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const std = o => new T.MeshStandardMaterial(o);
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); return o; };

  /* ---------- seal ---------- */
  function sealArt(g, S, fg) {
    g.strokeStyle = g.fillStyle = fg; g.lineCap = g.lineJoin = 'round';
    const k = S / 256; g.save(); g.scale(k, k);
    // body of the one-horned animal, facing left
    g.beginPath(); g.moveTo(84, 128);
    g.bezierCurveTo(100, 112, 130, 122, 160, 120); g.bezierCurveTo(196, 114, 214, 126, 213, 152);
    g.lineTo(209, 226); g.lineTo(197, 226); g.lineTo(194, 178); g.lineTo(186, 178); g.lineTo(183, 226); g.lineTo(171, 226);
    g.lineTo(168, 176); g.bezierCurveTo(150, 184, 134, 182, 122, 176);
    g.lineTo(119, 226); g.lineTo(107, 226); g.lineTo(105, 178); g.lineTo(98, 176); g.lineTo(95, 226); g.lineTo(83, 226);
    g.lineTo(82, 168); g.bezierCurveTo(74, 156, 72, 146, 70, 134);
    g.lineTo(46, 142); g.bezierCurveTo(36, 142, 34, 132, 42, 126); g.lineTo(62, 104); g.bezierCurveTo(74, 98, 84, 108, 84, 128); g.fill();
    g.lineWidth = 6; g.beginPath(); g.moveTo(66, 104); g.bezierCurveTo(48, 92, 50, 78, 70, 66); g.stroke();       // horn
    g.lineWidth = 7; g.beginPath(); g.moveTo(80, 106); g.lineTo(98, 96); g.stroke();                              // ear
    g.lineWidth = 5; g.beginPath(); g.moveTo(212, 134); g.bezierCurveTo(230, 150, 220, 186, 226, 208); g.stroke(); // tail
    g.lineWidth = 5; g.beginPath(); g.moveTo(44, 228); g.lineTo(44, 178); g.stroke();                             // stand
    g.beginPath(); g.ellipse(44, 190, 15, 8, 0, 0, 7); g.fill(); g.strokeRect(33, 160, 22, 15);
    // simplified signs
    g.lineWidth = 6; const l = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
    g.beginPath(); g.ellipse(112, 48, 9, 18, 0, 0, 7); g.stroke(); l(106, 64, 98, 76); l(118, 64, 126, 76);
    l(146, 30, 146, 72); l(158, 30, 158, 72); l(170, 30, 170, 72);
    l(192, 30, 196, 70, 216, 70, 220, 30); l(192, 44, 184, 38); l(220, 44, 228, 38);
    g.restore();
    }
  function makeSeal() {
    const g = new T.Group(), S = 512;
    const face = inv => {
      const col = cv(S, S, c => {
        c.fillStyle = inv ? '#a9653f' : '#e2d8c3'; c.fillRect(0, 0, S, S);
        for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(${inv ? '70,30,12' : '120,98,66'},${Math.random() * .08})`; c.fillRect(Math.random() * S, Math.random() * S, 4, 4); }
        if (inv) { c.translate(S, 0); c.scale(-1, 1); }
        c.save(); c.translate(3, 4); sealArt(c, S, inv ? '#6f3a1f' : '#fff8e6'); c.restore();
        sealArt(c, S, inv ? '#c98459' : '#84715044'); if (!inv) sealArt(c, S, '#8f7c5b');
      });
      const bump = cv(S, S, c => { c.fillStyle = inv ? '#000' : '#fff'; c.fillRect(0, 0, S, S); if (inv) { c.translate(S, 0); c.scale(-1, 1); } c.filter = 'blur(3px)'; sealArt(c, S, inv ? '#fff' : '#000'); });
      const fade = inv && tex(cv(128, 128, c => { c.fillStyle = '#000'; c.fillRect(0, 0, 128, 128); c.filter = 'blur(5px)'; c.fillStyle = '#fff'; c.fillRect(10, 10, 108, 108); }), false);
      return std({ ...(inv ? { alphaMap: fade, transparent: true } : {}), map: tex(col), bumpMap: tex(bump, false), bumpScale: 5, roughness: .7 });
    };
    const side = std({ color: '#d5c9b0', roughness: .7 });
    const seal = new T.Group();
    seal.add(new T.Mesh(new T.BoxGeometry(.5, .5, .13), [side, side, side, side, face(false), side]));
    const boss = mesh(new T.SphereGeometry(.1, 24, 14, 0, 6.29, 0, 1.6), side, 0, 0, -.06); boss.rotation.x = -Math.PI / 2; seal.add(boss);
    const cord = mesh(new T.TorusGeometry(.09, .012, 8, 30), std({ color: '#7c2438' }), 0, 0, -.13); cord.rotation.y = Math.PI / 2; seal.add(cord);
    const cs = std({ color: '#a9653f', roughness: .95 });
    const clay = new T.Group(), blob = mesh(new T.SphereGeometry(.4, 32, 20), cs, 0, 0, -.07); blob.scale.set(1, .95, .2); clay.add(blob);
    clay.add(mesh(new T.PlaneGeometry(.5, .5), face(true), 0, 0, .016)); clay.visible = false;
    g.add(seal, clay);
    g.userData.reveal = t => {               // seal pushes in, then lifts away from the print
      clay.visible = t > .02;
      const press = Math.min(1, t / .45), lift = Math.max(0, (t - .45) / .55);
      seal.position.set(0, lift * .5, .28 * (1 - press) * (t > .02 ? 1 : 0) + .1 * press + lift * .16);
      seal.rotation.y = t > .02 ? Math.PI * press : 0; seal.scale.setScalar(1 - lift * .3); seal.visible = lift < .9;
      clay.position.set(0, -.1 * lift, t > .02 ? -.12 : 0);
    };
    return g;
  }

  /* ---------- Bidri vase ---------- */
  function makeVase() {
    const W = 1024, H = 1024, vine = (g, col) => {
      g.strokeStyle = g.fillStyle = col; g.lineCap = 'round';
      const petal = (x, y, r, n) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; g.beginPath(); g.ellipse(x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .42, r * .2, a, 0, 7); g.fill(); } g.beginPath(); g.arc(x, y, r * .16, 0, 7); g.fill(); };
      const leaf = (x, y, a, r) => { g.beginPath(); g.ellipse(x, y, r, r * .36, a, 0, 7); g.fill(); };
      for (const y of [70, 100, 330, 350, 730, 752, 930]) { g.lineWidth = y % 100 === 30 ? 9 : 6; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      for (let i = 0; i < 8; i++) {          // belly: flowering stems
        const x = 64 + i * 128;
        g.lineWidth = 6; g.beginPath(); g.moveTo(x, 720); g.bezierCurveTo(x - 34, 640, x + 34, 560, x, 470); g.stroke();
        petal(x, 440, 46, 8); petal(x - 38, 590, 22, 6); petal(x + 38, 530, 22, 6);
        leaf(x + 26, 660, -.7, 22); leaf(x - 26, 680, .7 + 3.14, 22); leaf(x - 30, 520, .6, 16);
      }
      for (let i = 0; i < 16; i++) { petal(32 + i * 64, 215, 24, 6); leaf(i * 64, 280, 1.57, 18); leaf(i * 64, 150, 1.57, 18); }
      for (let i = 0; i < 32; i++) { leaf(i * 32, 840, 1.57 + (i % 2 ? .5 : -.5), 26); }
      for (let i = 0; i < 24; i++) { leaf(i * 42.7, 34, 1.57, 14); }
    };
    const rgb = (bg, a) => { const c = cv(W, H, g => { g.fillStyle = bg; g.fillRect(0, 0, W, H); vine(g, a); }), t = tex(c, false); t.wrapS = T.RepeatWrapping; return t; };
    const col = (bg, a) => { const t = rgb(bg, a); t.colorSpace = T.SRGBColorSpace; return t; };
    const pts = [[0, -.6], [.2, -.6], [.24, -.57], [.2, -.53], [.13, -.49], [.16, -.44], [.3, -.32], [.39, -.17], [.41, -.03], [.37, .12], [.26, .24], [.14, .32], [.095, .4], [.085, .52], [.1, .62], [.15, .68], [.19, .7], [.17, .7], [.1, .63]];
    const curve = new T.SplineCurve(pts.map(p => new T.Vector2(...p)));
    const geo = new T.LatheGeometry(curve.getPoints(90).map(p => { p.x = Math.max(0, p.x); return p; }), 72);
    // map texture by height, so bands sit where the form changes
    const uv = geo.attributes.uv, ps = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setY(i, (ps.getY(i) + .6) / 1.3);
    const g = new T.Group(), mr = rgb('#00b010', '#0048e0');
    g.add(new T.Mesh(geo, std({ map: col('#a7a9a8', '#bcbebc'), metalness: .55, roughness: .5, side: T.DoubleSide })));
    const black = std({ map: col('#0d0e12', '#f4f5f6'), metalnessMap: mr, roughnessMap: mr, metalness: 1, roughness: 1, transparent: true, side: T.DoubleSide });
    const top = new T.Mesh(geo, black); top.scale.setScalar(1.002); g.add(top);
    g.userData.reveal = t => { black.opacity = t; top.visible = t > .01; };
    g.userData.start = 1;
    return g;
  }

  /* ---------- Barapasaurus ---------- */
  function makeDino() {
    const g = new T.Group(), bone = std({ color: '#d9c39a', roughness: .8 }), V = (x, y, z = 0) => new T.Vector3(x, y, z);
    const spine = new T.CatmullRomCurve3([V(-1.35, -.2), V(-1.05, -.08), V(-.7, .06), V(-.35, .17), V(0, .21), V(.35, .17), V(.6, .24), V(.82, .4), V(1.0, .54), V(1.12, .56)]);
    const N = 58, dir = V(0, 0), up = V(0, 1), box = new T.BoxGeometry(1, 1, 1), ball = new T.SphereGeometry(1, 10, 8);
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1), p = spine.getPoint(t); spine.getTangent(t, dir); const a = Math.atan2(dir.y, dir.x);
      const s = .012 + .034 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.08)), 1.3);
      const v = mesh(ball, bone, p.x, p.y, 0); v.scale.set(.018, s, s); v.rotation.z = a; g.add(v);
      const n = mesh(box, bone, p.x - Math.sin(a) * s * 1.5, p.y + Math.cos(a) * s * 1.5, 0); n.scale.set(.013, s * 2.1, .012); n.rotation.z = a - .15; g.add(n);
    }
    const rib = (x, y, r) => { for (const s of [1, -1]) {
      const c = new T.CatmullRomCurve3([V(x, y, 0), V(x - .01, y - r * .18, s * r * .62), V(x - .03, y - r * .8, s * r * .74), V(x - .05, y - r * 1.4, s * r * .3)]);
      g.add(new T.Mesh(new T.TubeGeometry(c, 14, .0095, 6), bone)); } };
    for (let i = 0; i < 11; i++) { const u = i / 10; rib(-.1 + u * .5, spine.getPoint(.47 + u * .16).y - .02, .17 + .09 * Math.sin(Math.PI * u)); }
    const limb = (a, b, r, m = bone) => { const d = b.clone().sub(a), L = d.length(), o = mesh(new T.CylinderGeometry(r * .8, r, L, 10), m); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(up, d.normalize()); g.add(o);
      for (const q of [a, b]) { const k = mesh(ball, m, q.x, q.y, q.z); k.scale.setScalar(r * 1.35); g.add(k); } };
    const legs = [[-.16, .1, 1, -.1], [-.16, .1, -1, .08], [.42, .06, 1, .07], [.42, .06, -1, -.08]];
    for (const [x, y, s, st] of legs) { const z = s * .15, knee = V(x + .05 + st * .5, -.24, z), foot = V(x + st, -.53, z);
      limb(V(x, y, z), knee, .034); limb(knee, foot, .024); limb(foot, V(x + st + .05, -.57, z), .026); }
    const pel = mesh(ball, bone, -.17, .14, 0); pel.scale.set(.1, .05, .17); g.add(pel);
    for (const s of [1, -1]) { const sc = mesh(ball, bone, .42, .1, s * .15); sc.scale.set(.05, .13, .012); sc.rotation.z = .4; g.add(sc); }
    // skull was never found: drawn as an open wire guess
    const guess = new T.Mesh(new T.SphereGeometry(1, 9, 6), new T.MeshBasicMaterial({ color: '#ff9eb0', wireframe: true })); guess.position.set(1.18, .53, 0); guess.scale.set(.1, .05, .05); guess.rotation.z = -.3; g.add(guess);
    // living body: one lofted skin
    const skin = std({ color: '#7d8f7a', roughness: .85, transparent: true, opacity: 0, side: T.FrontSide }), seg = 70, ring = 20, vtx = [], idx = [];
    const radius = t => t < .44 ? .012 + .17 * Math.pow(t / .44, 1.7) : t < .64 ? .182 + .055 * Math.sin((t - .44) / .2 * Math.PI) : .046 + .136 * Math.pow(Math.max(0, 1 - (t - .64) / .36), 2);
    for (let i = 0; i <= seg; i++) { const t = i / seg, p = spine.getPoint(t), r = radius(t); spine.getTangent(t, dir); const a = Math.atan2(dir.y, dir.x), dy = t > .3 && t < .75 ? r * .62 : r * .25;
      for (let j = 0; j < ring; j++) { const q = j / ring * 6.2832, u = Math.cos(q) * r * 1.12; vtx.push(p.x - Math.sin(a) * (u - dy), p.y + Math.cos(a) * (u - dy), Math.sin(q) * r * .95); } }
    for (let i = 0; i < seg; i++) for (let j = 0; j < ring; j++) { const a = i * ring + j, b = i * ring + (j + 1) % ring, c = a + ring, d = b + ring; idx.push(a, b, c, b, d, c); }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(vtx, 3)); sg.setIndex(idx); sg.computeVertexNormals();
    const body = new T.Group(); body.add(new T.Mesh(sg, skin));
    const hd = mesh(new T.SphereGeometry(1, 20, 14), skin, 1.18, .53, 0); hd.scale.set(.11, .055, .05); hd.rotation.z = -.3; body.add(hd);
    for (const s of [1, -1]) { const e = mesh(ball, std({ color: '#111', roughness: .2, transparent: true, opacity: 0 }), 1.2, .55, s * .044); e.scale.setScalar(.011); e.userData.eye = 1; body.add(e); }
    for (const [x, y, s, st] of legs) { const z = s * .15, pts = [V(x, y - .02, z), V(x + .05 + st * .5, -.24, z), V(x + st, -.56, z)]; const r = [.1, .062, .072];
      for (let i = 0; i < 2; i++) { const d = pts[i + 1].clone().sub(pts[i]), L = d.length(), o = mesh(new T.CylinderGeometry(r[i], r[i + 1], L, 16), skin); o.position.copy(pts[i]).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(up, d.normalize().negate()); body.add(o); }
      const k = mesh(ball, skin, pts[1].x, pts[1].y, z); k.scale.setScalar(.062); body.add(k);
      const th = mesh(new T.SphereGeometry(1, 18, 14), skin, x + .01, y - .03, s * .14); th.scale.set(.13, .17, .085); body.add(th); }
    g.add(body); body.visible = false;
    g.userData.reveal = t => { body.visible = t > .02; for (const c of g.children) if (c !== body && c !== guess) c.visible = t < .85; skin.opacity = t; skin.depthWrite = t > .9; body.children.forEach(c => { if (c.userData.eye) c.material.opacity = t; }); guess.visible = t < .6; };
    g.scale.setScalar(.82);
    return g;
  }

  /* ---------- room ---------- */
  function build() {
    scene = new T.Scene(); cam = new T.PerspectiveCamera(60, 1, .05, 40); cam.rotation.order = 'YXZ';
    // small light studio for metal reflections
    const env = new T.Scene(); env.add(mesh(new T.BoxGeometry(12, 8, 12), new T.MeshBasicMaterial({ color: '#28464c', side: T.BackSide })));
    for (const [x, y, z, a, b, c] of [[0, 3.8, 0, 5, .1, 1.2], [-5, 1, 2, .1, 4, 1.4], [5, 1, -1, .1, 4, 1], [0, 1, 5.5, 2, 4, .1], [2, -3.5, 0, 8, .1, 8]]) env.add(mesh(new T.BoxGeometry(a, b, c), new T.MeshBasicMaterial({ color: y < 0 ? '#8a5c37' : '#fff' }), x, y, z));
    const pm = new T.PMREMGenerator(ren); scene.environment = pm.fromScene(env, .03).texture; pm.dispose();
    scene.add(new T.HemisphereLight('#fff4e0', '#6b4a30', 1.1)); const key = new T.DirectionalLight('#fff1d6', 2.1); key.position.set(-3, 6, 5); scene.add(key);
    room = new T.Group(); scene.add(room);
    const floor = tex(cv(512, 512, g => { for (let i = 0; i < 8; i++) for (let j = -1; j < 5; j++) { g.fillStyle = `hsl(${26 + Math.random() * 4},${34 + Math.random() * 6}%,${33 + Math.random() * 7}%)`; g.fillRect(i * 64, j * 128 + (i % 2) * 64, 63, 127); } }));
    floor.wrapS = floor.wrapT = T.RepeatWrapping; floor.repeat.set(5, 5);
    const fl = mesh(new T.CircleGeometry(7, 48), std({ map: floor, roughness: .6, envMapIntensity: .4 })); fl.rotation.x = -Math.PI / 2; room.add(fl);
    const wall = mesh(new T.CylinderGeometry(6.4, 6.4, 4.4, 64, 1, true), std({ color: '#0f6470', roughness: 1, side: T.BackSide, envMapIntensity: .5 }), 0, 2.2, 0); room.add(wall);
    const trim = (y, H, c) => room.add(mesh(new T.CylinderGeometry(6.36, 6.36, H, 64, 1, true), std({ color: c, side: T.BackSide, roughness: .8 }), 0, y, 0));
    trim(.14, .28, '#f3efe6'); trim(4.1, .1, '#f3efe6'); trim(4.32, .34, '#0b4a54');
    const ceil = mesh(new T.CircleGeometry(6.4, 48), std({ color: '#0b3f48', roughness: 1 }), 0, 4.45, 0); ceil.rotation.x = Math.PI / 2; room.add(ceil);
    const shade = tex(cv(128, 128, g => { const q = g.createRadialGradient(64, 64, 8, 64, 64, 62); q.addColorStop(0, 'rgba(20,8,0,.6)'); q.addColorStop(1, 'rgba(20,8,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }));
    const glow = tex(cv(256, 256, g => { const q = g.createRadialGradient(128, 110, 6, 128, 128, 126); q.addColorStop(0, 'rgba(255,240,205,.55)'); q.addColorStop(1, 'rgba(255,240,205,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); }));
    const flat = (t, W, H) => new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
    const label = (a, W, H, ww, y, f, side = 0, r = 6.2) => { const p = flat(tex(cv(W, H, f)), ww, ww * H / W), q = rad(a) + side; p.position.set(Math.sin(q) * r, y, -Math.cos(q) * r); p.rotation.y = -q; room.add(p); labels.push(p); };
    for (const e of EXHIBITS) {
      const [x, , z] = pos(e), a = rad(e.angle), hold = new T.Group(); hold.position.set(x, 0, z); hold.rotation.y = -a; room.add(hold);
      const wide = e.id === 'dino' ? 2.5 : .9, top = e.id === 'dino' ? .8 : e.id === 'seal' ? .98 : .78, dp = e.id === 'dino' ? .95 : .8;
      hold.add(mesh(new T.BoxGeometry(wide, top, dp), std({ color: '#f3efe6', roughness: .8, envMapIntensity: .6 }), 0, top / 2, 0)); hold.add(mesh(new T.BoxGeometry(wide - .08, .08, dp - .08), std({ color: '#0b3f48' }), 0, .04, 0));
      const sh = flat(shade, wide * 1.7, dp * 2.2); sh.rotation.x = -Math.PI / 2; sh.position.y = .01; hold.add(sh);
      const s2 = flat(shade, wide * .85, dp * .8); s2.rotation.x = -Math.PI / 2; s2.position.y = top + .004; hold.add(s2);
      const gl = flat(glow, 3.6, 3.6); gl.position.set(Math.sin(a) * 5.95, 1.75, -Math.cos(a) * 5.95); gl.rotation.y = -a; room.add(gl);
      label(e.angle, 640, 200, 1.7, 2.95, g => { g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '84px "Rozha One", serif'; g.fillText(e.name, 320, 90); g.font = '34px "Atkinson Hyperlegible", sans-serif'; g.fillText(e.sub.split(',')[0], 320, 150); });
      const no = flat(tex(cv(128, 128, g => { g.fillStyle = '#ff9eb0'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = '#10272c'; g.textAlign = 'center'; g.font = '84px "Rozha One", serif'; g.fillText(e.no, 64, 93); })), .24, .24); no.position.set(0, top * .62, dp / 2 + .005); hold.add(no);
      const o = { seal: makeSeal, bidri: makeVase, dino: makeDino }[e.id](), grp = new T.Group(); grp.position.set(x, 1.32, z); grp.rotation.y = -a;
      if (e.id === 'seal') { room.add(((m) => { m.position.set(x, 1.02, z); return m; })(mesh(new T.CylinderGeometry(.012, .1, .12, 16), std({ color: '#2c3b3e', metalness: .6, roughness: .4 })))); }
      grp.add(o); scene.add(grp); objs[e.id] = { e, grp, o, ry: 0, rx: 0, tr: 0, rev: o.userData.start || 0, trev: o.userData.start || 0 }; o.userData.reveal(objs[e.id].rev);
    }
    // benches between the exhibits
    for (const b of [-31, 33]) { const q = rad(b), s = new T.Group(); s.position.set(Math.sin(q) * 5.1, 0, -Math.cos(q) * 5.1); s.rotation.y = -q;
      s.add(mesh(new T.BoxGeometry(1.3, .09, .42), std({ color: '#a86b3c', roughness: .6 }), 0, .46, 0)); for (const x of [-.5, .5]) s.add(mesh(new T.BoxGeometry(.07, .42, .36), std({ color: '#20363a' }), x, .21, 0)); room.add(s); }
  }

  /* ---------- loop ---------- */
  function size() { w = canvas.clientWidth || 1; h = canvas.clientHeight || 1; ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); ren.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h > 1 ? 45 : 60; cam.updateProjectionMatrix(); }
  function step(dt) {
    const k = calm ? 1 : 1 - Math.exp(-dt * 5);
    if (mode === 'idle' && !calm) tgt.yaw = -.02 + Math.sin((performance.now() - t0) / 7000) * .2;
    for (const p in cur) cur[p] += (tgt[p] - cur[p]) * k;
    for (const id in objs) { const o = objs[id]; o.ry += (o.tr - o.ry) * k; o.o.rotation.set(o.rx, o.ry, 0); if (Math.abs(o.trev - o.rev) > .001) { o.rev += (o.trev - o.rev) * Math.min(1, k * 2); o.o.userData.reveal(o.rev); }
      o.grp.visible = !cameraMode || id === focusId; }
    cam.position.set(cur.x, cur.y, cur.z); let y = cur.yaw, p = cur.pitch;
    if (cameraMode && tilt && tilt0) { let d = tilt.a - tilt0.a; d = ((d + 540) % 360) - 180; y += rad(d); p += rad(tilt.b - tilt0.b); }
    cam.rotation.set(p, y, 0); cam.setViewOffset(w, h, 0, cur.off * h, w, h); room.visible = !cameraMode; for (const l of labels) l.visible = mode !== 'idle';
  }
  let last = 0;
  function loop(t) { requestAnimationFrame(loop); if (document.hidden || api.paused) return; const dt = Math.min(.1, (t - last) / 1000); last = t; api.tick(dt); }

  const api = {
    paused: false,
    init(c, cb) { canvas = c; onFrame = cb; if (!T) return false;
      try { ren = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true }); ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.05; build(); size(); } catch (e) { console.warn('3D view unavailable', e); return false; }
      const ro = new ResizeObserver(size); ro.observe(c); requestAnimationFrame(loop); return true; },
    tick(dt) { step(dt); cam.updateMatrixWorld(); ren.render(scene, cam); onFrame(dt); },
    idle() { mode = 'idle'; focusId = null; Object.assign(tgt, { x: 0, y: EYE, z: -.9, yaw: 0, pitch: -.02, off: .1 }); },
    scan(yaw) { mode = 'scan'; focusId = null; Object.assign(tgt, { x: 0, y: EYE, z: 0, pitch: -.05, off: .13 }); if (yaw != null) tgt.yaw = rad(yaw); },
    focus(id) { mode = 'focus'; focusId = id; const o = objs[id], [x, y, z] = pos(o.e), a = rad(o.e.angle), d = o.e.dist; Object.assign(tgt, { x: x - Math.sin(a) * d, z: z + Math.cos(a) * d, y: y + .12 * d, yaw: -a, pitch: -Math.atan(.12), off: .285 }); o.tr = 0; o.rx = 0; tilt0 = tilt && { ...tilt }; },
    look(dx, dy) { if (mode === 'scan') { tgt.yaw = Math.max(-1.5, Math.min(1.5, tgt.yaw + dx * .0045)); tgt.pitch = Math.max(-.6, Math.min(.4, tgt.pitch + dy * .003)); }
      else if (focusId) { const o = objs[focusId]; o.tr += dx * .009; o.rx = Math.max(-.5, Math.min(.6, o.rx + dy * .005)); } },
    turnStep(dir) { const at = -tgt.yaw * 180 / Math.PI, next = EXHIBITS.map(e => e.angle).sort((a, b) => a - b).filter(a => (a - at) * dir > 4); if (next.length) tgt.yaw = -rad(dir > 0 ? next[0] : next[next.length - 1]); tgt.pitch = -.05; },
    turnTo(id, p) { const o = objs[id]; o.tr = Math.abs(p[2]) < .02 ? 0 : -Math.atan2(p[0], p[2]) * (id === 'dino' ? .25 : .8); },
    reveal(id, t) { if (objs[id]) objs[id].trev = t; },
    revealAt(id) { return objs[id] ? objs[id].trev : 0; },
    aim() { let best = null; for (const id in objs) { const d = -rad(objs[id].e.angle) - cur.yaw; if (!best || Math.abs(d) < Math.abs(best.d)) best = { id, d }; } return best; },
    offset(id) { return -rad(objs[id].e.angle) - cur.yaw; },
    project(id, p) { const o = objs[id], v = new T.Vector3(...p); o.grp.updateMatrixWorld(true); const c = o.grp.getWorldPosition(new T.Vector3()).distanceTo(cam.position); o.o.localToWorld(v); const far = v.distanceTo(cam.position) > c + .06; v.project(cam); return { x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h, far }; },
    setCalm(v) { calm = v; }, setCamera(v) { cameraMode = v; },
    tilt(a, b) { tilt = { a, b }; if (!tilt0) tilt0 = { a, b }; }, recenter() { tilt0 = tilt && { ...tilt }; }
  };
  return api;
})();
