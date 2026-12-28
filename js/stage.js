/* 3D block keeper. GKStage.mount(element, options) shows it; one renderer is shared by all screens. */
(function () {
  const S = { ok: false }; window.GKStage = S;
  if (!window.THREE) return;
  const T = THREE, D = Math.PI / 180;
  let ren;
  try { ren = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch (e) { return; }
  S.ok = true;
  ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
  const cv = ren.domElement; cv.className = 'stage'; cv.setAttribute('aria-hidden', 'true');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 200);
  scene.add(new T.HemisphereLight(0xffffff, 0x8fae8a, .72));
  const sun = new T.DirectionalLight(0xffffff, .62); sun.position.set(-7, 14, 9); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 }); sun.shadow.bias = -.002; scene.add(sun);

  const mat = c => new T.MeshLambertMaterial({ color: c });
  const box = (w, h, d, m, x, y, z, par, cast) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x || 0, y || 0, z || 0); if (par) par.add(o); o.castShadow = cast !== false; return o; };
  const tex = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.magFilter = T.NearestFilter; return t; };

  // ---- Figure
  const M = { skin: mat('#e8b48a'), hair: mat('#6b4426'), shirt: mat('#ff7a1a'), sleeve: mat('#ff7a1a'), cuff: mat('#fff'), pant: mat('#1c2b3a'), sock: mat('#fff'), shoe: mat('#1c2b3a'), glove: mat('#f4f6f8'), hat: mat('#1f7ae0'), pet: mat('#b9783f'), dark: mat('#20262e'), beak: mat('#ff8a1a') };
  const body = new T.Group(); body.rotation.order = 'YXZ'; scene.add(body);
  const torso = new T.Group(); body.add(torso);
  const shirtF = mat('#fff'), shirtB = mat('#fff');
  const chest = box(1.36, 1.5, .74, [M.shirt, M.shirt, M.shirt, M.pant, shirtF, shirtB], 0, .75, 0, torso);
  const neck = new T.Group(); neck.position.y = 1.5; torso.add(neck);
  const face = mat('#fff');
  box(.98, .98, .98, [M.skin, M.skin, M.skin, M.skin, face, M.skin], 0, .52, 0, neck);
  const hairG = new T.Group(), hatG = new T.Group(); neck.add(hairG, hatG);
  const arm = [], leg = [], gloves = [];
  [-1, 1].forEach((s, i) => {
    const a = new T.Group(); a.position.set(s * .97, 1.34, 0); torso.add(a);
    box(.52, .96, .56, M.sleeve, 0, -.36, 0, a);
    const f = new T.Group(); f.position.y = -.84; a.add(f);
    box(.47, .66, .5, M.sleeve, 0, -.26, 0, f); box(.5, .14, .53, M.cuff, 0, -.56, 0, f);
    const g = box(.64, .56, .6, M.glove, 0, -.86, 0, f); box(.2, .34, .24, M.glove, -s * .36, -.76, .1, f); gloves.push(g);
    arm.push([a, f]);
    const l = new T.Group(); l.position.set(s * .35, 0, 0); body.add(l);
    box(.64, .78, .7, M.pant, 0, -.36, 0, l); box(.56, .3, .6, M.skin, 0, -.86, 0, l);
    const k = new T.Group(); k.position.y = -1; l.add(k);
    box(.54, .82, .58, M.sock, 0, -.4, 0, k); box(.62, .26, .98, M.shoe, 0, -.87, .14, k);
    leg.push([l, k]);
  });
  const clear = g => { while (g.children.length) g.remove(g.children[0]); };
  function faceTex(kind, skin) {
    return tex(32, 32, (c) => {
      c.fillStyle = skin; c.fillRect(0, 0, 32, 32); c.fillStyle = '#1b1f27';
      c.fillRect(8, 12, 4, 6); c.fillRect(20, 12, 4, 6); c.fillStyle = '#fff'; c.fillRect(8, 12, 2, 2); c.fillRect(20, 12, 2, 2); c.fillStyle = '#1b1f27';
      if (kind === 'focus') { c.fillRect(6, 9, 7, 2); c.fillRect(19, 9, 7, 2); c.fillRect(12, 23, 8, 2); }
      else if (kind === 'wow') { c.fillRect(13, 21, 6, 6); c.fillStyle = '#e5564d'; c.fillRect(14, 24, 4, 2); }
      else { c.fillRect(9, 21, 2, 2); c.fillRect(21, 21, 2, 2); c.fillRect(11, 23, 10, 2); }
    });
  }
  function shirtTex(sh, num, front) {
    return tex(68, 75, (c, w, h) => {
      c.fillStyle = sh.c; c.fillRect(0, 0, w, h); c.fillStyle = sh.d;
      if (sh.k) { for (let i = 0; i < 26; i++) { const x = (i * 29) % 64, y = 40 + (i * 17) % 32; c.fillRect(x, y, 6, 4); } } else c.fillRect(0, 60, w, 6);
      if (front) { c.fillRect(24, 0, 20, 5); c.font = '700 20px "Russo One",Arial,sans-serif'; c.textAlign = 'center'; c.fillText(num, 34, 36); }
      else { c.font = '700 38px "Russo One",Arial,sans-serif'; c.textAlign = 'center'; c.fillText(num, 34, 48); }
    });
  }
  // ---- Ball and pet
  const ballG = new T.Group(); scene.add(ballG);
  let ballMesh, look = {};
  const petG = new T.Group(); scene.add(petG);
  S.look = function (L) {
    look = L; const pick = (cat, id) => { const l = GK.SHOP.find(s => s[0] === cat)[2]; return (l.find(i => i[0] === id) || l[0])[2]; };
    const sh = pick('shirt', L.shirt), gl = pick('glove', L.glove), ha = pick('hat', L.hat), ba = pick('ball', L.ball), pe = pick('pet', L.pet);
    M.skin.color.set(L.skin); M.hair.color.set(L.hairc); M.shirt.color.set(sh.c); M.sleeve.color.set(sh.k ? sh.c : (L.shirt === 'redwhite' ? sh.d : sh.c)); M.cuff.color.set(sh.d); M.glove.color.set(gl.c);
    M.sock.color.set(sh.d); M.pant.color.set(L.shirt === 'redwhite' ? '#dc143c' : '#1c2b3a');
    face.map = faceTex(L.face, L.skin); shirtF.map = shirtTex(sh, L.num, 1); shirtB.map = shirtTex(sh, L.num, 0);[face, shirtF, shirtB].forEach(m => m.needsUpdate = true);
    clear(hairG); clear(hatG);
    const covered = ['cap', 'beanie'].includes(L.hat);
    if (L.hair !== 'none') {
      if (!covered) box(1.08, .26, 1.08, M.hair, 0, 1.03, 0, hairG); box(1.08, .5, .2, M.hair, 0, .7, -.48, hairG);
      if (L.hair === 'long') { box(1.1, 1, .26, M.hair, 0, .4, -.5, hairG);[-1, 1].forEach(s => box(.16, .8, .7, M.hair, s * .54, .5, -.2, hairG)); }
      if (L.hair === 'spiky' && !covered) [-.36, 0, .36].forEach((x, i) => box(.24, .34 + (i % 2) * .14, .7, M.hair, x, 1.3, 0, hairG));
      if (!covered) box(1.08, .16, .14, M.hair, 0, .92, .5, hairG);
    }
    if (ha.c) M.hat.color.set(ha.c);
    if (L.hat === 'cap') { box(1.12, .34, 1.12, M.hat, 0, 1.06, 0, hatG); box(.96, .1, .5, M.hat, 0, .93, .74, hatG); }
    if (L.hat === 'band') box(1.12, .18, 1.12, M.hat, 0, .84, 0, hatG);
    if (L.hat === 'beanie') { box(1.14, .44, 1.14, M.hat, 0, 1.02, 0, hatG); box(1.2, .18, 1.2, M.cuff, 0, .84, 0, hatG); box(.3, .3, .3, M.cuff, 0, 1.38, 0, hatG); }
    if (L.hat === 'cat') [-1, 1].forEach(s => { box(.3, .3, .2, M.hat, s * .33, 1.28, 0, hatG); box(.16, .16, .2, M.hat, s * .36, 1.5, 0, hatG); });
    if (L.hat === 'robot') { box(.1, .5, .1, M.hat, 0, 1.4, 0, hatG); box(.26, .26, .26, mat('#e5322d'), 0, 1.72, 0, hatG);[-1, 1].forEach(s => box(.14, .36, .36, M.hat, s * .56, .55, 0, hatG)); }
    if (L.hat === 'crown') { box(1.1, .24, 1.1, M.hat, 0, 1.22, 0, hatG);[-.42, 0, .42].forEach(x => [-.45, .45].forEach(z => box(.2, .26, .16, M.hat, x, 1.44, z, hatG))); }
    clear(ballG);
    const g = ba.cube ? new T.BoxGeometry(.74, .74, .74) : new T.IcosahedronGeometry(.44, 1);
    g.computeVertexNormals(); ballMesh = new T.Mesh(g, mat(ba.c)); ballMesh.castShadow = true; ballG.add(ballMesh);
    const dm = mat(ba.d);
    if (ba.cube) [[0, 0, .37], [0, 0, -.37], [.37, 0, 0], [-.37, 0, 0], [0, .37, 0]].forEach(p => box(p[0] ? .04 : .3, p[1] ? .04 : .3, p[2] ? .04 : .3, dm, ...p, ballMesh));
    else new T.IcosahedronGeometry(1, 0).attributes.position.array.reduce((s, v, i, a) => { if (i % 3 === 0) { const k = [a[i], a[i + 1], a[i + 2]].map(n => n.toFixed(2)).join(); if (!s.has(k)) { s.add(k); const o = new T.Mesh(new T.CylinderGeometry(.14, .14, .03, 5), dm); o.position.set(a[i], a[i + 1], a[i + 2]).multiplyScalar(.415); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), o.position.clone().normalize()); ballMesh.add(o); } } return s; }, new Set());
    clear(petG);
    if (pe.c) {
      M.pet.color.set(pe.c); const p = L.pet;
      if (p === 'duck') { box(.6, .5, .8, M.pet, 0, .45, 0, petG); box(.44, .44, .44, M.pet, 0, .9, .32, petG); box(.3, .12, .26, M.beak, 0, .84, .64, petG);[-1, 1].forEach(s => { box(.07, .07, .04, M.dark, s * .12, .98, .55, petG); box(.12, .2, .2, M.beak, s * .16, .1, .06, petG); }); }
      else { box(.62, .56, 1.1, M.pet, 0, .66, 0, petG); box(.62, .6, .56, M.pet, 0, 1.16, .62, petG); box(.34, .24, .24, p === 'dog' ? M.cuff : M.pet, 0, 1.04, .98, petG); box(.14, .1, .06, M.dark, 0, 1.12, 1.12, petG);[-1, 1].forEach(s => { box(.08, .1, .04, M.dark, s * .16, 1.26, .91, petG); box(.18, .4, .18, M.pet, s * .2, .2, .38, petG); box(.18, .4, .18, M.pet, s * .2, .2, -.38, petG); box(.14, .28, .2, p === 'dog' ? M.dark : M.beak, s * .26, 1.54, .5, petG); if (p === 'dragon') { const w = box(.8, .08, .6, M.beak, s * .66, 1.05, -.1, petG); w.rotation.z = s * .5; } }); box(.16, .16, .5, M.pet, 0, .84, -.74, petG); }
    }
    thumbs = {};
  };

  // ---- Places
  const flat = new T.Group(), yard = new T.Group(), prop = new T.Group(); scene.add(flat, yard, prop);
  const g1 = mat('#5cc04f'), g2 = mat('#4fb244'), dirt = mat('#9a6a3f'), white = mat('#ffffff');
  const tiles = (par, nx, nz, s, ox, oz) => { for (let i = 0; i < nx; i++)for (let j = 0; j < nz; j++) { const b = box(s, .5, s, (i + j) % 2 ? g1 : g2, (i - (nx - 1) / 2) * s + ox, -.25, (j - (nz - 1) / 2) * s + oz, par, false); b.receiveShadow = true; } };
  tiles(flat, 5, 4, 2, 0, .6);
  [[10, 1, 8, 0, -1], [8, .8, 6, 0, -1.9], [5, .8, 4, .4, -2.7]].forEach(d => box(d[0], d[1], d[2], dirt, d[3], d[4], .6, flat, false));
  function goal(par, w, h, z) {
    [-1, 1].forEach(s => box(.28, h, .28, white, s * w / 2, h / 2, z, par)); box(w + .28, .28, .28, white, 0, h, z, par);
    const pts = []; const d = 1.6; const V = (x, y, k) => pts.push(new T.Vector3(x, y, z - k));
    for (let x = -w / 2; x <= w / 2 + .01; x += w / 14) { V(x, h, 0); V(x, h, d * .6); V(x, h, d * .6); V(x, 0, d); }
    for (let y = 0; y <= h; y += h / 7) { const k = d - (d * .4) * y / h; V(-w / 2, y, k); V(w / 2, y, k);[-1, 1].forEach(s => { V(s * w / 2, y, k); V(s * w / 2, y, 0); }); }
    par.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .75 })));
  }
  // stadium for the home screen
  tiles(yard, 16, 8, 2.4, 0, 3);
  goal(yard, 10.5, 5.2, -1.6);
  box(11, .03, .18, white, 0, .01, -1.5, yard, false); box(18, .03, .18, white, 0, .01, 5.4, yard, false);
  const seat = [mat('#1e6fd0'), mat('#f4c430'), mat('#e5533d')];
  for (let r = 0; r < 3; r++)box(60, 1, 1.6, seat[0], 0, .2 + r * .85, -7 - r * 1.6, yard, false);
  const crowd = new T.InstancedMesh(new T.BoxGeometry(.8, 1, .7), new T.MeshLambertMaterial(), 120), cc = ['#ff7a1a', '#ffffff', '#dc143c', '#ffd91a', '#2fd3a0', '#8a4bff', '#1c2b3a'], mx = new T.Matrix4(), seats = [];
  for (let i = 0; i < 120; i++) { const r = i % 3, x = -24 + Math.floor(i / 3) * 1.24 + (r % 2) * .5; seats.push([x, 1.2 + r * .85, -7 - r * 1.6]); crowd.setColorAt(i, new T.Color(cc[(i * 5 + r * 3) % 7])); }
  yard.add(crowd);
  const cheer = t => { seats.forEach((s, i) => { mx.setPosition(s[0], s[1] + (t ? Math.max(0, Math.sin(t / 260 + i * 1.7)) * .28 : 0), s[2]); crowd.setMatrixAt(i, mx); }); crowd.instanceMatrix.needsUpdate = true; }; cheer(0);
  const N = 90, fall = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: '#fff' }), N); scene.add(fall);
  const drops = Array.from({ length: N }, (_, i) => [((i * 37) % 100) / 100 * 20 - 10, ((i * 61) % 100) / 100 * 10, ((i * 83) % 100) / 100 * 10 - 3]);
  let wx = 'ok';
  function weather(t) {
    const on = wx === 'rain' || wx === 'cold' || wx === 'storm'; fall.visible = on; if (!on) return; const snow = wx === 'cold';
    fall.material.color.set(snow ? '#ffffff' : '#cfe9ff');
    drops.forEach((d, i) => { const v = snow ? .0011 : .011, y = 10 - ((t * v + d[1]) % 10); mx.makeScale(snow ? .13 : .04, snow ? .13 : .5, snow ? .13 : .04); mx.setPosition(d[0] + (snow ? Math.sin(t / 900 + i) * .4 : 0), y, d[2]); fall.setMatrixAt(i, mx); }); fall.instanceMatrix.needsUpdate = true; mx.identity();
  }
  function props(kind) {
    clear(prop); const cone = mat('#ff8a1a');
    if (kind === 'cones') [-2.9, 2.9].forEach(x => { box(.9, .1, .9, cone, x, .05, .2, prop); box(.5, .4, .5, cone, x, .3, .2, prop); box(.28, .36, .28, white, x, .66, .2, prop); });
    if (kind === 'wall') for (let i = 0; i < 5; i++)for (let j = 0; j < 5; j++)box(.6, .92, 1.1, mat((i + j) % 2 ? '#d56b4a' : '#c45c3d'), 4.2, .46 + i * .94, -1.6 + j * 1.14, prop);
    if (kind === 'mat') box(6.4, .16, 3, mat('#3b7fe0'), 0, -.02, .2, prop).receiveShadow = true;
    if (kind === 'goal') goal(prop, 8, 5, -1.7);
    if (kind === 'gate') [[1.9, 3.9], [3.4, 3.2]].forEach(p => { box(.4, .3, .8, mat('#e5322d'), p[0], .15, p[1], prop); box(.4, .24, .3, white, p[0], .38, p[1] - .22, prop); });
    if (kind === 'ladder') { [-1, 1].forEach(x => box(.1, .04, 5.4, white, x, .02, .4, prop, false)); for (let i = 0; i < 6; i++) box(2, .04, .1, white, 0, .02, -2.2 + i * 1.05, prop, false); }
    if (kind === 'line') box(.16, .04, 5, white, 0, .02, .4, prop, false);
  }

  // ---- Posing
  const K = ['x', 'y', 'z', 'r', 'p', 'q', 'b', 'w', 'n', 'a1', 'a2', 'o1', 'o2', 'e1', 'e2', 't1', 't2', 's1', 's2', 'k1', 'k2'];
  const vec = p => K.map(k => { const v = p[k]; if (v != null) return v; if (k.length === 2) { const s = p[k[0]]; if (s != null) return s; } return k[0] === 'o' ? 7 : k === 'e1' || k === 'e2' ? 6 : 0; });
  const bb = new T.Box3(), v1 = new T.Vector3(), v2 = new T.Vector3();
  function pose(v) {
    const g = {}; K.forEach((k, i) => g[k] = v[i]);
    body.rotation.set(g.p * D, g.r * D, -g.q * D); torso.rotation.set(g.b * D, 0, -g.w * D); neck.rotation.x = (g.n - (g.p > 30 ? 40 : g.b * .55)) * D;
    [0, 1].forEach(i => {
      const s = i ? 1 : -1, n = i + 1;
      arm[i][0].rotation.set(-g['a' + n] * D, 0, s * g['o' + n] * D); arm[i][1].rotation.x = -g['e' + n] * D;
      leg[i][0].rotation.set(-g['t' + n] * D, 0, s * g['s' + n] * D); leg[i][1].rotation.x = g['k' + n] * D;
    });
    body.position.set(g.x, 0, g.z); body.updateMatrixWorld(true); bb.setFromObject(body); body.position.y = g.y - bb.min.y; body.updateMatrixWorld(true);
  }
  function hands(two) {
    gloves[1].getWorldPosition(v2); if (two) { v1.copy(v2); } else { gloves[0].getWorldPosition(v1); v1.add(v2).multiplyScalar(.5); }
    const f = v2.set(0, -.25, .3).applyQuaternion(gloves[two ? 1 : 0].getWorldQuaternion(new T.Quaternion())); if (two) f.multiplyScalar(1.5); return v1.add(f);
  }
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const at = b => b == null ? null : b === 'h' ? hands(0).clone() : b === 'g2' ? hands(1).clone() : new T.Vector3(b[0], b[1], b[2]);
  function frame(A, t, still) {
    const n = A.fr.length, ms = A.ms || 560, i = Math.floor(t / ms) % n, j = (i + 1) % n, u = still || (A.cut && j === 0) ? 0 : ease(Math.min(1, (t % ms) / ms));
    const a = A.v[i], b = A.v[j]; pose(a.map((x, k) => x + (b[k] - x) * u));
    const p = at(A.fr[i][1]), q = at(A.fr[j][1]); ballG.visible = !!(p || q);
    if (p || q) { const s = p || q, e = q || p, thrown = j === 0 && n > 1 && Array.isArray(A.fr[0][1]) && n > 2; ballG.position.copy(s).lerp(e, thrown ? (u > .5 ? 1 : 0) : (Array.isArray(A.fr[i][1]) !== Array.isArray(A.fr[j][1]) ? Math.min(1, (t % ms) / ms) : u)); if (ballG.position.y < .4) ballG.position.y = .4; ballMesh.rotation.x = t / 300; ballG.scale.setScalar(A.small ? .45 : 1); if (still && p) ballG.position.copy(p); }
  }
  const prep = e => ({ fr: e.fr, ms: e.ms, small: e.small, cut: e.cut, v: e.fr.map(f => vec(f[0])) });
  const P = GK.P, mm = (p, o) => Object.assign({}, P[p], o);
  const HERO = prep({ ms: 620, fr: [[mm('rdy', { y: .1 }), [-2, .5, 9]], [P.rdy, [-1, .8, 6.4]], [mm('dvR', { x: .5, y: 1.5 }), 'h'], [mm('ldR', { x: .7 }), 'h'], [mm('cst', { x: .6 }), 'h'], [mm('up', { x: 0 }), 'h'], [mm('up', { x: 0, y: .5 }), 'h'], [P.cst, 'h'], [mm('rdy', { y: .1 }), null], [P.rdy, null], [mm('dvL', { x: -.5, y: .8 }), null], [mm('ldL', { x: -.7 }), null], [P.rdy, null], [P.rdy, null]] });
  HERO.fr[8][1] = [6, 2, 9]; HERO.fr[9][1] = [2, 1, 7]; HERO.fr[10][1] = 'h'; HERO.fr[11][1] = 'h'; HERO.fr[12][1] = 'h'; HERO.fr[13][1] = [-3, .6, 9];
  const IDLE = prep({ ms: 900, fr: [[{ o: 9, a: 4 }, null], [{ o: 13, a: 12, y: .05, e: 14 }, null], [{ o: 9, a: 4 }, null], [{ o1: 9, a2: 160, o2: 16, e2: 30 }, null], [{ o1: 9, a2: 160, o2: 34, e2: 10 }, null], [{ o1: 9, a2: 160, o2: 10, e2: 40 }, null]] });
  const WIN = prep({ ms: 380, fr: [[{ a: 150, o: 24, e: 20, t: 20, k: 30 }, null], [{ a: 176, o: 20, e: 0, y: 1.2, t: 30, k: 60 }, null]] });

  // ---- View
  let host = null, opt = {}, act = IDLE, t0 = performance.now(), raf = 0, spin = 0, run = true, thumbs = {};
  const petV = { x: 0 };
  function setup(o) {
    const hero = o.mode === 'hero'; yard.visible = hero; flat.visible = !hero; props(o.ex && o.ex.prop); prop.visible = !hero;
    g1.color.set(o.wx === 'cold' ? '#eef6fb' : '#5cc04f'); g2.color.set(o.wx === 'cold' ? '#dcebf4' : '#4fb244'); wx = hero ? o.wx : 'ok'; fall.visible = false;
    act = hero ? HERO : o.ex ? prep(o.ex) : o.mode === 'win' ? WIN : IDLE;
    petG.visible = !o.ex; petG.position.set(hero ? -3.4 : -2.3, 0, hero ? 1 : .8); petG.rotation.y = .4;
  }
  function camera(o, w, h) {
    if (o.fit) { const f = o.fit, d = f.h / Math.tan(15 * D); cam.aspect = 1; cam.position.set(f.x + Math.sin(.16) * d, f.y + d * .17, f.z + Math.cos(.16) * d); cam.lookAt(f.x, f.y, f.z); cam.updateProjectionMatrix(); return; }
    const hero = o.mode === 'hero', wide = w / h > 1.25; cam.aspect = w / h;
    const W = hero ? (wide ? 9 : w / h > .85 ? 7 : 4.8) : o.ex ? 4.7 : 2.9, H = hero ? 4.6 : o.ex ? 4 : o.mode === 'win' ? 4.3 : 3.4, y = hero ? (wide ? 2.9 : 2.5) : o.ex ? 2.7 : o.mode === 'win' ? 3.3 : 2.6, k = Math.tan(15 * D), d = Math.max(H / k, W / (k * cam.aspect));
    const a = (hero ? Math.sin(performance.now() / 5000) * (calm.matches ? 0 : .06) : .16) + spin;
    const sx = hero && wide ? -W * .36 : 0; cam.position.set(sx + Math.sin(a) * d, y + d * (hero ? .1 : .17), Math.cos(a) * d); cam.lookAt(sx, y, 0); cam.updateProjectionMatrix();
  }
  let lw = 0, lh = 0;
  function draw(now) {
    raf = 0; if (!host || !host.isConnected) { host = null; return; }
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return loop();
    const pr = Math.min(2, devicePixelRatio || 1); if (w !== lw || h !== lh) { ren.setPixelRatio(pr); ren.setSize(w, h, false); lw = w; lh = h; }
    const t = run ? Math.max(0, now - t0) : 0; if (calm.matches) frame(act, Math.floor(t / 1500) * (act.ms || 560), true); else frame(act, t);
    if (opt.mode === 'hero') cheer(calm.matches ? 0 : now); weather(calm.matches ? 0 : now);
    petG.position.y = calm.matches ? 0 : Math.abs(Math.sin(now / 420)) * .16;
    camera(opt, w, h); ren.render(scene, cam); loop();
  }
  const loop = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(draw); };
  document.addEventListener('visibilitychange', loop);
  S.mount = (el, o) => { if (!el) return; const same = host === el && opt.ex === o.ex && opt.mode === o.mode && opt.wx === o.wx; if (cv.parentNode !== el) el.prepend(cv); host = el; opt = o; if (!same) { spin = 0; t0 = performance.now(); setup(o); } lw = 0; loop(); };
  S.off = () => { host = null; };
  let px = null; cv.addEventListener('pointerdown', e => { if (opt.mode === 'hero') return; px = e.clientX; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (px != null) { spin -= (e.clientX - px) / 90; px = e.clientX; } }); ['pointerup', 'pointercancel'].forEach(k => cv.addEventListener(k, () => px = null));
  // still picture of an exercise, for lists
  const fit = ex => { bb.setFromObject(body); if (ex && ballG.visible && ballG.position.distanceTo(body.position) < 5) bb.expandByObject(ballG); const c = bb.getCenter(new T.Vector3()), s = bb.getSize(new T.Vector3()); return { x: c.x, y: c.y, z: c.z, h: Math.max(s.x, s.y) / 2 + .55 }; };
  // small portrait with other clothes, for the shop
  const faces = {};
  S.portrait = function (L, cat) {
    const key = JSON.stringify([L, cat]); if (faces[key]) return faces[key]; const now = look, th = thumbs, keep = [act, opt, spin]; S.look(L); spin = 0; setup({ mode: 'show' }); if (cat === 'ball') act = prep({ fr: [[P.cst, 'h']] }); flat.visible = false;
    ren.setPixelRatio(1); ren.setSize(144, 144, false); frame(act, 0, true); const f = { hat: { x: 0, y: 4.35, z: 0, h: 1.35 }, glove: { x: 1.3, y: 2.1, z: .1, h: .95 }, shirt: { x: 0, y: 3, z: 0, h: 1.75 }, ball: { x: 0, y: 2.9, z: .5, h: 1.3 }, pet: { x: -2.3, y: .85, z: .8, h: 1.3 } }[cat]; petG.position.y = 0; if (cat === 'pet') body.visible = false; camera({ fit: f }, 144, 144); ren.render(scene, cam); faces[key] = cv.toDataURL('image/png');
    body.visible = true; S.look(now); thumbs = th; act = keep[0]; opt = keep[1]; spin = keep[2]; if (host) setup(opt); return faces[key];
  };
  S.redraw = () => { if (host) { lw = 0; cancelAnimationFrame(raf); draw(performance.now()); } };
  S.thumb = function (ex) {
    if (thumbs[ex.id]) return thumbs[ex.id]; const o = { ex }, keep = [act, opt, spin];
    spin = 0; setup(o); ren.setPixelRatio(1); ren.setSize(176, 176, false); frame(act, (ex.key || 0) * (ex.ms || 560), true); camera({ fit: fit(ex) }, 176, 176); ren.render(scene, cam); thumbs[ex.id] = cv.toDataURL('image/png');
    act = keep[0]; opt = keep[1]; spin = keep[2]; if (host) setup(opt); return thumbs[ex.id];
  };
})();
