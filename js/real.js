/* Realistic keeper for the exercise demonstrations. GKReal(THREE) builds the figure from js/body.js and poses it with the same numbers as the block figure. */
window.GKReal = function (T) {
  const B = window.GKBody; if (!B) return null;
  const SC = .315, D = Math.PI / 180, V = (x, y, z) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), DOWN = V(0, -1, 0);
  const lin = c => new T.Color(c).convertSRGBToLinear();
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  // ---- Unpack
  const raw = atob(B.d), buf = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) buf[i] = raw.charCodeAt(i);
  const up4 = n => n + (4 - n % 4) % 4, J = {}; B.meta.b.forEach(k => J[k] = V(...B.meta.j[k]));
  function part(k) {
    let [o, n, t] = B.meta.m[k]; const q = new Uint16Array(buf.buffer, o, n * 3); o += up4(n * 6);
    const si = new Uint8Array(buf.buffer, o, n * 4); o += n * 4; const sw = new Uint8Array(buf.buffer, o, n * 4); o += n * 4; const c = new Uint8Array(buf.buffer, o, n); o += up4(n);
    const ix = new Uint16Array(buf.buffer, o, t * 3), p = new Float32Array(n * 3); for (let i = 0; i < p.length; i++) p[i] = B.lo + q[i] / 65535 * (B.hi - B.lo);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4, true)); g.setIndex(new T.BufferAttribute(ix, 1)); g.computeVertexNormals(); g.userData.c = c; return g;
  }
  // ---- Skeleton: every bone starts without rotation, so its world turn is the turn of the segment
  const PAR = { spine_01: 'pelvis', spine_02: 'spine_01', spine_03: 'spine_02', neck_01: 'spine_03', head: 'neck_01' };
  ['_l', '_r'].forEach(s => Object.assign(PAR, { ['clavicle' + s]: 'spine_03', ['upperarm' + s]: 'clavicle' + s, ['lowerarm' + s]: 'upperarm' + s, ['hand' + s]: 'lowerarm' + s, ['fingers' + s]: 'hand' + s, ['fingers2' + s]: 'fingers' + s, ['thumb' + s]: 'hand' + s, ['thigh' + s]: 'pelvis', ['calf' + s]: 'thigh' + s, ['foot' + s]: 'calf' + s, ['ball' + s]: 'foot' + s }));
  const root = new T.Group(), fig = new T.Group(), bone = {}; root.add(fig); fig.scale.setScalar(SC);
  B.meta.b.forEach(k => { bone[k] = new T.Bone(); bone[k].name = k; });
  B.meta.b.forEach(k => { const p = PAR[k]; if (p) { bone[p].add(bone[k]); bone[k].position.copy(J[k]).sub(J[p]); } else { fig.add(bone[k]); bone[k].position.set(0, 0, 0); } });
  const inv = B.meta.b.map(k => new T.Matrix4().makeTranslation(-J[k].x, -J[k].y, -J[k].z));
  const skel = new T.Skeleton(B.meta.b.map(k => bone[k]), inv), mesh = {};
  const skin = (k, g, m) => { m.skinning = true; const o = new T.SkinnedMesh(g, m); o.bind(skel, new T.Matrix4()); o.frustumCulled = false; o.castShadow = true; o.receiveShadow = true; mesh[k] = o; fig.add(o); return o; };
  const std = o => new T.MeshStandardMaterial(Object.assign({ metalness: 0 }, o));
  const paint = (g, cols) => { const n = g.userData.c.length, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const c = cols[g.userData.c[i]] || cols[0]; a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new T.BufferAttribute(a, 3)); };
  // ---- Skin: brows, lips and cheeks are painted in the shader from the resting position
  const U = { uHair: { value: lin('#5a3a22') }, uSkin: { value: lin('#e8b48a') } };
  const skinM = std({ roughness: .58, color: '#fff' });
  skinM.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vR; uniform vec3 uHair; uniform vec3 uSkin;
      float h31(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float ns(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', `
      vec3 p = vR; float ax = abs(p.x); vec3 c = uSkin * vec3(1.02, .92, .90) * (.93 + .12 * ns(p * 5.)) * (.985 + .03 * ns(p * 38.));
      if (p.y > 3.2) {
        float front = smoothstep(.7, 1.1, p.z);
        float cheek = exp(-(pow((ax - .43) / .19, 2.) + pow((p.y - 4.02) / .17, 2.))) * front, nose = exp(-(pow(ax / .11, 2.) + pow((p.y - 4.07) / .10, 2.))) * smoothstep(1.35, 1.5, p.z);
        float ear = smoothstep(.70, .80, ax) * step(3.8, p.y) * step(p.y, 4.6);
        c = mix(c, c * vec3(1.06, .72, .66), clamp(cheek * .55 + nose * .4 + ear * .5, 0., .7));
        float socket = exp(-(pow((ax - .27) / .2, 2.) + pow((p.y - 4.36) / .11, 2.))) * front; c = mix(c, c * vec3(.86, .72, .68), socket * .5);
        float lid = exp(-(pow((ax - .28) / .17, 2.) + pow((p.y - 4.415 + 1.6 * (ax - .28) * (ax - .28)) / .014, 2.))) * front; c *= 1. - .45 * lid;
        float by = 4.585 + .035 * sin((ax - .12) / .38 * 3.14) - .03 * smoothstep(.3, .55, ax), bw = mix(.036, .014, smoothstep(.16, .54, ax));
        float brow = smoothstep(bw * 1.5, bw * .35, abs(p.y - by)) * smoothstep(.08, .15, ax) * smoothstep(.57, .47, ax) * front; brow *= .55 + .45 * ns(vec3(p.x * 60. + p.y * 40., p.y * 22., 3.)); c = mix(c, uHair * .62, brow * .86);
        float my = LIPY, lx = ax / .235, up = .074 * (1. - lx * lx) * (1. - .35 * exp(-ax * ax / .0012)), lo = .082 * (1. - lx * lx);
        float dy = p.y - my - .012 * lx * lx, lip = (dy > 0. ? smoothstep(up, up * .5, dy) : smoothstep(lo, lo * .55, -dy)) * step(lx, 1.) * front;
        c = mix(c, c * vec3(.93, .55, .52), lip * .8); c *= 1. - .55 * exp(-pow(dy / .008, 2.)) * smoothstep(1.06, .8, lx) * front;
      }
      diffuseColor.rgb = c;`.replace('LIPY', '3.728'))
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vec3(.10, .035, .025);');
  };
  const headG = part('head'); skin('head', headG, skinM); skin('knees', part('knees'), skinM);
  const lashM = new T.MeshBasicMaterial({ color: lin('#1c1410'), side: T.DoubleSide, transparent: true, opacity: .5 }); skin('lash2', part('lash2'), lashM).castShadow = false;
  // ---- Eyes
  const canv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; };
  const E = B.meta.eye, eyes = [], eyeM = std({ roughness: .12, map: canv(512, 256, (c, w, h) => {
    c.fillStyle = '#ece8e3'; c.fillRect(0, 0, w, h); const cx = w * .25, cy = h / 2, r = 38, g = c.createRadialGradient(cx, cy, 4, cx, cy, r);
    g.addColorStop(0, '#0c0806'); g.addColorStop(.42, '#0c0806'); g.addColorStop(.47, '#6b4a2a'); g.addColorStop(.85, '#4b331f'); g.addColorStop(1, '#1d140d'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(cx - 10, cy - 13, 5, 0, 7); c.fill();
  }) });
  [1, -1].forEach(s => { const e = new T.Mesh(new T.SphereGeometry(E[3] * .985, 24, 16), eyeM); e.position.set(s * E[0], E[1], E[2]).sub(J.head); bone.head.add(e); eyes.push(e); });
  // ---- Clothes
  const shirtG = (() => { // separate front and back so that each side has its own half of the picture
    const g = part('shirt'), p = g.attributes.position, n = g.attributes.normal, ix = g.index.array, map = new Map(), src = [], uv = [], out = [];
    for (let t = 0; t < ix.length; t += 3) { const b = n.getZ(ix[t]) + n.getZ(ix[t + 1]) + n.getZ(ix[t + 2]) < 0 ? 1 : 0; for (let k = 0; k < 3; k++) { const v = ix[t + k], id = v * 2 + b; if (!map.has(id)) { map.set(id, src.length); src.push(v); uv.push((b ? -p.getX(v) : p.getX(v)) / 8 + .5, (p.getY(v) + 2) / 5.6 * .5 + (b ? 0 : .5)); } out.push(map.get(id)); } }
    const r = new T.BufferGeometry();['position', 'normal', 'skinIndex', 'skinWeight'].forEach(k => { const a = g.attributes[k], z = a.itemSize, d = new a.array.constructor(src.length * z); src.forEach((v, i) => { for (let j = 0; j < z; j++) d[i * z + j] = a.array[v * z + j]; }); r.setAttribute(k, new T.BufferAttribute(d, z, a.normalized)); });
    r.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); r.setIndex(out); r.userData.c = Uint8Array.from(src, v => g.userData.c[v]); return r;
  })();
  const cloth = { roughness: .86, side: T.DoubleSide };
  const shirtM = std(cloth), shortM = std(Object.assign({ vertexColors: true }, cloth)), sockM = std({ roughness: .92, vertexColors: true, side: T.DoubleSide }), bootM = std({ roughness: .38, vertexColors: true }), gloveM = std({ roughness: .78, vertexColors: true });
  skin('shirt', shirtG, shirtM); skin('shorts', part('shorts'), shortM); skin('socks', part('socks'), sockM); skin('boots', part('boots'), bootM); skin('gloves', part('gloves'), gloveM);
  // ---- Hair: thin locks that start on the scalp and follow it
  const hairM = std({ roughness: .55, vertexColors: true, side: T.DoubleSide }); let hair = null;
  const CR = V(0, 4.62, .32); // middle of the skull
  const line = (p) => { const a = Math.abs(Math.atan2(p.x, p.z - .35)) / D, K = [[0, 4.93], [32, 4.90], [52, 4.72], [66, 4.52], [80, 4.36], [96, 4.50], [118, 4.42], [140, 3.95], [180, 3.84]]; let i = 1; while (i < K.length - 1 && a > K[i][0]) i++; const t = (a - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return p.y - (K[i - 1][1] + (K[i][1] - K[i - 1][1]) * cl(t, 0, 1)); };
  // skull size in every direction, so that the locks lie on the head
  const skull = (() => { const A = 48, H = 24, t = new Float32Array(A * H), p = headG.attributes.position, v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (v.y < 3.7 || (Math.abs(v.x) > .73 && v.y < 4.66 && v.z > -.05 && v.z < .75)) continue; v.sub(CR); const r = v.length(), a = Math.floor((Math.atan2(v.x, v.z) / Math.PI + 1) / 2 * A) % A, h = Math.min(H - 1, Math.floor(Math.acos(v.y / r) / Math.PI * H)); t[h * A + a] = Math.max(t[h * A + a], r); } for (let k = 0; k < 6; k++) for (let i = 0; i < t.length; i++) if (!t[i]) { let s = 0, n = 0; const h = Math.floor(i / A), a = i % A;[[h, (a + 1) % A], [h, (a + A - 1) % A], [h - 1, a], [h + 1, a]].forEach(q => { const w = q[0] >= 0 && q[0] < H ? t[q[0] * A + q[1]] : 0; if (w) { s += w; n++; } }); if (n) t[i] = s / n; }
    return d => { const l = d.length(), a = (Math.atan2(d.x, d.z) / Math.PI + 1) / 2 * A - .5, h = cl(Math.acos(cl(d.y / l, -1, 1)) / Math.PI * H - .5, 0, H - 1.001), a0 = Math.floor(a), h0 = Math.floor(h), g = (y, x) => t[y * A + (x + A) % A], u = a - a0, w = h - h0; return (g(h0, a0) * (1 - u) + g(h0, a0 + 1) * u) * (1 - w) + (g(h0 + 1, a0) * (1 - u) + g(h0 + 1, a0 + 1) * u) * w; }; })();
  function makeHair(kind, color) {
    if (hair) { bone.head.remove(hair); hair.geometry.dispose(); hair = null; } if (kind === 'none') return;
    const p = headG.attributes.position, n = headG.attributes.normal, ix = headG.index.array; let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const tri = [], ar = []; let tot = 0; const a = V(), b = V(), c = V(), m = V(), nm = V();
    const ear = q => Math.abs(q.x) > .74 && q.y < 4.62 && q.z > -.05 && q.z < .75;
    for (let t = 0; t < ix.length; t += 3) { a.fromBufferAttribute(p, ix[t]); b.fromBufferAttribute(p, ix[t + 1]); c.fromBufferAttribute(p, ix[t + 2]); m.copy(a).add(b).add(c).divideScalar(3); if (line(m) < -.02 || ear(m)) continue; const s = b.clone().sub(a).cross(c.clone().sub(a)).length(); tot += s; tri.push(t); ar.push(tot); }
    const long = kind === 'long', spiky = kind === 'spiky', N = long ? 4000 : 4200, pos = [], nor = [], col = [], out = [], base = lin(color), P = V(), d = V(), side = V(), o = V(), q = V();
    for (let i = 0; i < N; i++) {
      const r = rnd() * tot; let lo = 0, hi = ar.length - 1; while (lo < hi) { const k = (lo + hi) >> 1; if (ar[k] < r) lo = k + 1; else hi = k; } const t = tri[lo]; let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
      a.fromBufferAttribute(p, ix[t]); b.fromBufferAttribute(p, ix[t + 1]); c.fromBufferAttribute(p, ix[t + 2]); P.copy(a).multiplyScalar(1 - u - v).addScaledVector(b, u).addScaledVector(c, v); if (line(P) < 0) continue; nm.copy(P).sub(CR).normalize();
      const top = sm(4.75, 5.15, P.y), frt = sm(.55, 1.1, P.z) * top, low = 1 - sm(4.0, 4.6, P.y);
      let L = spiky ? .30 + .20 * top : .19 + .34 * top - .14 * frt; L *= (.8 + .45 * rnd()) * (1 - .35 * low); if (long) L = .75 + .5 * rnd() + top * .35;
      // combed forward from the crown, the fringe a little to one side
      d.copy(P).sub(V(.12, 5.25, -.35)); d.y = 0; d.normalize().multiplyScalar(.8).addScaledVector(V(.16, 0, .55), top); d.y -= .9 * (1 - top); if (!long && P.z > .35) d.z -= (1 - top) * .35; d.x += (rnd() - .5) * .42; d.z += (rnd() - .5) * .42; d.y += (rnd() - .5) * .2;
      d.addScaledVector(nm, -d.dot(nm)).normalize(); const lift = spiky ? .5 + .6 * top : .05 + .17 * top; d.addScaledVector(nm, lift).normalize();
      const layer = rnd() * (.03 + .10 * top), S = long ? 6 : 4, w0 = (.042 + .032 * rnd()) * (long ? 1.15 : 1), tone = .72 + .5 * rnd(), k0 = pos.length / 3, tw = (rnd() - .5) * 1.2; o.copy(P).addScaledVector(nm, -.015);
      for (let k = 0; k <= S; k++) {
        const f = k / S; q.copy(o).sub(CR).normalize(); side.crossVectors(d, q).normalize().applyAxisAngle(d, tw * f); const w = w0 * (1 - Math.pow(f, 2.2) * .92) * .5;
        for (const g of [-1, 1]) { pos.push(o.x + side.x * w * g - J.head.x, o.y + side.y * w * g - J.head.y, o.z + side.z * w * g - J.head.z); const nn = q.clone().addScaledVector(side, g * .45).addScaledVector(d, .15).normalize(); nor.push(nn.x, nn.y, nn.z); const h = tone * (.62 + .5 * f); col.push(base.r * h, base.g * h, base.b * h); }
        if (k < S) { const z = k0 + k * 2; out.push(z, z + 1, z + 2, z + 1, z + 3, z + 2); }
        o.addScaledVector(d, L / S); if (!spiky) { d.addScaledVector(q, -.16 - .10 * f); d.y -= .10 + (long ? .12 : 0); d.normalize(); o.sub(CR); const R = o.length(), mn = skull(o) + .025 + layer; if (R < mn) o.multiplyScalar(mn / R); o.add(CR); }
      }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(out); hair = new T.Mesh(g, hairM); hair.castShadow = true; hair.frustumCulled = false; bone.head.add(hair);
  }
  const scalp = part('head'); // hair-coloured cap under the locks
  const capM = std({ roughness: 1, color: '#fff' }); capM.onBeforeCompile = s => { s.uniforms.uHair = U.uHair; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vH; attribute float hl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = hl; transformed += objectNormal * .012;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH; uniform vec3 uHair;').replace('#include <color_fragment>', 'if (vH < .02) discard; diffuseColor.rgb = uHair * .5;'); };
  { const p = scalp.attributes.position, h = new Float32Array(p.count), v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); h[i] = Math.abs(v.x) > .76 && v.y < 4.62 && v.z > -.05 && v.z < .75 ? -1 : line(v); } scalp.setAttribute('hl', new T.BufferAttribute(h, 1)); } const cap = skin('cap', scalp, capM); cap.castShadow = false;
  // ---- Ball: 12 dark pentagons and seams, computed point by point
  const phi = (1 + Math.sqrt(5)) / 2, pent = [], hex = [];
  for (const s of [-1, 1]) for (const t of [-1, 1]) { pent.push(V(0, s, t * phi), V(s, t * phi, 0), V(t * phi, 0, s)); }
  for (let i = 0; i < 12; i++)for (let j = i + 1; j < 12; j++)for (let k = j + 1; k < 12; k++) if (pent[i].distanceTo(pent[j]) < 2.1 && pent[j].distanceTo(pent[k]) < 2.1 && pent[i].distanceTo(pent[k]) < 2.1) hex.push(pent[i].clone().add(pent[j]).add(pent[k]).normalize());
  pent.forEach(p => p.normalize());
  const ballM = std({ roughness: .42 }), R = .335, ball = new T.Mesh(new T.SphereGeometry(R, 40, 28), ballM); ball.castShadow = true; ball.receiveShadow = true;
  function ballTex(c1, c2) {
    const a = lin(c1), b = lin(c2); return canv(512, 256, (c, w, h) => {
      const im = c.createImageData(w, h), A = new T.Color(c1), C = new T.Color(c2), d = V();
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const th = (y + .5) / h * Math.PI, f = (x + .5) / w * 2 * Math.PI; d.set(-Math.cos(f) * Math.sin(th), Math.cos(th), Math.sin(f) * Math.sin(th)); let m1 = -9, m2 = -9, pe = false;
        for (const q of pent) { const v = d.dot(q) - .0105; if (v > m1) { m2 = m1; m1 = v; pe = true; } else if (v > m2) m2 = v; } for (const q of hex) { const v = d.dot(q); if (v > m1) { m2 = m1; m1 = v; pe = false; } else if (v > m2) m2 = v; }
        const seam = sm(.0, .012, m1 - m2), col = pe ? C : A, k = (.55 + .45 * seam) * 255, i = (y * w + x) * 4; im.data[i] = col.r * k; im.data[i + 1] = col.g * k; im.data[i + 2] = col.b * k; im.data[i + 3] = 255;
      } c.putImageData(im, 0, 0);
    });
  }
  // ---- Look: the same skin, hair, shirt, number, gloves and ball as the block keeper
  let key = '';
  function look(L, o) {
    const k = JSON.stringify([L.skin, L.hairc, L.hair, L.num, o]); if (k === key) return; key = k;
    U.uSkin.value.copy(lin(L.skin)); U.uHair.value.copy(lin(L.hairc)); makeHair(L.hair, L.hairc); cap.visible = L.hair !== 'none';
    const mixc = (a, b, t) => '#' + new T.Color(a).lerp(new T.Color(b), t).getHexString();
    if (shirtM.map) shirtM.map.dispose();
    shirtM.map = canv(1024, 1024, (c) => {
      const px = x => (x / 8 + .5) * 1024, py = (y, b) => 1024 - ((y + 2) / 5.6 * .5 + (b ? 0 : .5)) * 1024; c.fillStyle = o.shirt; c.fillRect(0, 0, 1024, 1024);
      [0, 1].forEach(b => {
        const y0 = b * 512; c.save(); c.beginPath(); c.rect(0, y0, 1024, 512); c.clip(); const sh = mixc(o.shirt, '#000000', .16);
        [-1, 1].forEach(s => { c.fillStyle = o.sleeve === o.shirt ? mixc(o.shirt, '#000000', .07) : o.sleeve; c.beginPath(); c.moveTo(px(s * .75), py(3.4, b)); c.lineTo(px(s * 1.32), py(1.3, b)); c.lineTo(px(s * 1.9), py(-2, b)); c.lineTo(px(s * 4), py(-2, b)); c.lineTo(px(s * 4), py(3.4, b)); c.fill(); c.fillStyle = sh; c.beginPath(); c.moveTo(px(s * 1.28), py(1.5, b)); c.lineTo(px(s * .92), py(.2, b)); c.lineTo(px(s * 1.0), py(-2, b)); c.lineTo(px(s * 1.7), py(-2, b)); c.lineTo(px(s * 1.5), py(1.4, b)); c.fill(); c.strokeStyle = mixc(o.shirt, '#000000', .3); c.lineWidth = 2.5; c.beginPath(); c.moveTo(px(s * .72), py(3.25, b)); c.lineTo(px(s * 1.33), py(1.35, b)); c.stroke(); });
        c.fillStyle = o.trim; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = (b ? 178 : 70) + 'px "Russo One",Arial,sans-serif'; c.fillText(L.num, b ? 512 : px(.42), py(b ? 1.15 : 1.75, b)); c.restore();
      });
      c.globalAlpha = .05; c.fillStyle = '#000'; for (let y = 0; y < 1024; y += 4) c.fillRect(0, y, 1024, 1.6); c.globalAlpha = 1;
    });
    shirtM.needsUpdate = true;
    paint(mesh.shorts.geometry, [lin(o.pant), lin(o.trim)]); paint(mesh.socks.geometry, [lin(o.sock), lin(mixc(o.sock, '#000000', .35))]); paint(mesh.boots.geometry, [lin('#14181d'), lin('#d9dde0'), lin(o.shirt)]);
    const gc = lin(o.glove); const pc = lin('#eceae4'); paint(mesh.gloves.geometry, Array.from({ length: 256 }, (_, i) => i > 200 ? lin('#1b1f25') : gc.clone().lerp(pc, i / 200)));
    if (ballM.map) ballM.map.dispose(); ballM.map = ballTex(o.ball[0], o.ball[1]); ballM.needsUpdate = true;
  }
  // ---- Posing
  const len = (a, b) => J[a].distanceTo(J[b]) * SC, HIP = J.thigh_l.y; const side = [{ s: -1, x: '_r', n: 1 }, { s: 1, x: '_l', n: 2 }];
  const PN = V(...B.meta.palm), AL = J.fingers_l.clone().sub(J.hand_l).normalize(); PN.addScaledVector(AL, -PN.dot(AL)).normalize();
  side.forEach(o => {
    const f = v => V(v.x * (o.s > 0 ? 1 : -1), v.y, v.z); o.al = f(AL); o.pn = f(PN); o.cx = V().crossVectors(o.al, o.pn);
    o.rb = new T.Matrix4().makeBasis(o.al, o.pn, o.cx); o.ri = Q().setFromRotationMatrix(o.rb).conjugate();
    const dir = (a, b) => J[b + o.x].clone().sub(J[a + o.x]).normalize(); o.fU = Q().setFromUnitVectors(dir('upperarm', 'lowerarm'), DOWN); o.fF = Q().setFromUnitVectors(dir('lowerarm', 'hand'), DOWN); o.fT = Q().setFromUnitVectors(dir('thigh', 'calf'), DOWN); o.fC = Q().setFromUnitVectors(dir('calf', 'foot'), DOWN);
    o.lU = len('upperarm' + o.x, 'lowerarm' + o.x); o.lF = len('lowerarm' + o.x, 'hand' + o.x); o.lT = len('thigh' + o.x, 'calf' + o.x); o.lC = len('calf' + o.x, 'foot' + o.x); o.palm = len('hand' + o.x, 'fingers' + o.x) * .92;
    o.heel = V(o.s * 1.52, B.meta.sole, -.12).sub(J['foot' + o.x]).multiplyScalar(SC); o.toe = V(o.s * 1.9, B.meta.sole, 1.35).sub(J['foot' + o.x]).multiplyScalar(SC);
  });
  const eul = (x, y, z, o) => Q().setFromEuler(new T.Euler(x, y, z, o || 'XYZ')), ax = (v, a) => Q().setFromAxisAngle(v, a), rot = (v, q) => v.clone().applyQuaternion(q), mul = (...q) => q.reduce((a, b) => a.multiply(b), Q());
  const basis = (o, f, n) => { f = f.clone().normalize(); n = n.clone().addScaledVector(f, -n.dot(f)).normalize(); const m = new T.Matrix4().makeBasis(f, n, V().crossVectors(f, n)); return Q().setFromRotationMatrix(m).multiply(o.ri); };
  const st = { look: Q() };
  /* g: pose numbers, b: { hold: 0..1, one: bool, pos: Vector3|null }, returns the place of a held ball */
  function pose(g, b, tm, pre, turn) {
    const body = (pre ? pre.clone() : Q()).multiply(eul(g.p * D, g.r * D, -g.q * D, 'YXZ')), tq = eul(g.b * D, 0, -g.w * D), I = Q(), W = {}, P = {};
    const part_ = t => body.clone().multiply(I.clone().slerp(tq, t)), br = Math.sin(tm / 620) * .012;
    W.pelvis = part_(.3); W.spine_01 = part_(.52); W.spine_02 = part_(.78); W.spine_03 = part_(1).multiply(ax(X, -br));
    P.pelvis = V(0, 0, 0); const kid = (c, p) => { P[c] = P[p].clone().add(rot(J[c].clone().sub(J[p]).multiplyScalar(SC), W[p])); };
    // the figure turns round the middle of the hips, like the block figure
    const hipC = rot(V(0, HIP, J.pelvis.z).sub(J.pelvis).multiplyScalar(SC), W.pelvis); P.pelvis.sub(hipC);
    kid('spine_01', 'pelvis'); kid('spine_02', 'spine_01'); kid('spine_03', 'spine_02'); kid('neck_01', 'spine_03');
    const nx = (g.n - (g.p > 30 ? 40 : g.b * .55)) * D, hq = part_(1).multiply(ax(X, nx * .92)); W.neck_01 = part_(1).multiply(ax(X, nx * .45)); kid('head', 'neck_01'); W.head = hq;
    // legs
    side.forEach(o => {
      const n = o.n, x = o.x; kid('thigh' + x, 'pelvis'); const t = mul(body, eul(-g['t' + n] * D, 0, o.s * g['s' + n] * D), ax(Y, o.s * g['v' + n] * D)), c = t.clone().multiply(ax(X, g['k' + n] * D)); o.qT = t; o.qC = c;
      W['thigh' + x] = mul(t, o.fT); P['calf' + x] = P['thigh' + x].clone().addScaledVector(rot(DOWN, t), o.lT); W['calf' + x] = mul(c, o.fC); P['foot' + x] = P['calf' + x].clone().addScaledVector(rot(DOWN, c), o.lC);
    });
    // arms
    side.forEach(o => {
      const n = o.n, x = o.x, a = mul(part_(1), eul(-g['a' + n] * D, 0, o.s * g['o' + n] * D)), dir = rot(rot(DOWN, a), part_(1).conjugate()), el = Math.acos(cl(-dir.y, -1, 1)) / D, rise = sm(50, 165, el), W3 = W.spine_03;
      W['clavicle' + x] = mul(W3, ax(Z, o.s * rise * 26 * D), ax(Y, -o.s * cl(dir.z, -.4, 1) * 12 * D)); kid('clavicle' + x, 'spine_03'); kid('upperarm' + x, 'clavicle' + x);
      o.dU = rot(DOWN, a); o.qF = a.clone().multiply(ax(X, -g['e' + n] * D)); o.dF = rot(DOWN, o.qF); o.WU = mul(a, o.fU); o.WF = mul(o.qF, o.fF); o.el = el; arm(o, P);
    });
    // feet: flat when the leg stands, loose when it is in the air
    const low = () => { let m = 1e9; const f = (p, r) => { m = Math.min(m, p.y - r); }; side.forEach(o => { const x = o.x, F = W['foot' + x]; f(P['foot' + x].clone().add(rot(o.heel, F)), 0); f(P['foot' + x].clone().add(rot(o.toe, F)), 0); f(P['calf' + x], .17); f(P['thigh' + x].clone().addScaledVector(rot(X, W.pelvis), o.s * .06), .3); f(P['upperarm' + x], .17); f(P['lowerarm' + x], .13); f(P['hand' + x], .10); f(P['hand' + x].clone().addScaledVector(o.dF, .34), .09); }); f(P.pelvis.clone().add(rot(V(0, .1, -.12), W.pelvis)), .24); f(P.spine_03.clone().add(rot(V(0, .1, -.06), W.spine_03)), .27); f(P.head.clone().add(rot(V(0, .22, .02), W.head)), .3); return m; };
    side.forEach(o => { W['foot' + o.x] = o.qC.clone(); }); let m = low();
    side.forEach(o => {
      const c = o.qC, d = rot(DOWN, c), an = Math.acos(cl(-d.y, -1, 1)) / D, h = P['foot' + o.x].y - m - o.heel.length() + g.y, fw = rot(Z, o.qT.clone().multiply(ax(X, g['k' + o.n] * D))); fw.y = 0; if (fw.lengthSq() < .05) fw.copy(rot(Z, body)).setY(0); if (fw.lengthSq() < .05) fw.set(0, 0, 1); fw.normalize();
      const flat = Q().setFromUnitVectors(Z, fw); if (fw.z < -.999) flat.copy(ax(Y, Math.PI)); const stand = (1 - sm(38, 80, an)) * (1 - sm(.35, .95, h)), loose = c.clone().multiply(ax(X, 22 * D * sm(.2, .9, h) * (1 - sm(60, 100, an))));
      if (an > 80 && fw.length()) loose.multiply(ax(X, cl(d.y > -.2 && rot(Z, c).y < -.5 ? 48 * D * (1 - sm(40, 75, Math.abs(g.p))) : 0, 0, 1))); // kneeling: toes stretched back
      W['foot' + o.x] = loose.slerp(flat, stand); W['ball' + o.x] = W['foot' + o.x].clone();
    });
    // support on the hands: turn the whole body until the feet (or knees) and the hands both touch the ground
    if (g.h > .01 && (turn || 0) < 4) {
      let A = null, B_ = null; const tk = (o, p, r) => { const y = p.y - r; return !o || y < o.y ? { y, p } : o; };
      side.forEach(o => { const x = o.x, F = W['foot' + x], f = P['foot' + x]; A = tk(A, f.clone().add(rot(o.heel, F)), 0); A = tk(A, f.clone().add(rot(o.toe, F)), 0); A = tk(A, P['calf' + x], .17); B_ = tk(B_, P['hand' + x], .1); B_ = tk(B_, P['lowerarm' + x], .13); B_ = tk(B_, P['hand' + x].clone().addScaledVector(o.dF, .2), .09); });
      const d = B_.p.clone().sub(A.p).setY(0), L = d.length(), an = cl(Math.atan2(B_.y - A.y, L), -.35, .35); if (L > 1.05 && Math.abs(an) > .012) return pose(g, b, tm, ax(V().crossVectors(d.normalize(), DOWN).normalize(), an * g.h).multiply(pre || Q()), (turn || 0) + 1);
    }
    m = low(); const sh = V(g.x, g.y - m, g.z); Object.values(P).forEach(p => p.add(sh));
    // held ball and hands
    let held = null; const palm = o => P['hand' + o.x].clone().addScaledVector(o.dF, o.palm);
    if (b && (b.hold || b.want)) {
      const [r, l] = side, off = V(0, -.16, .3); held = b.one ? palm(l).add(rot(off.clone().multiplyScalar(1.1), l.qF)) : palm(r).add(palm(l)).multiplyScalar(.5).add(rot(off, r.qF).add(rot(off, l.qF)).multiplyScalar(.5)); const br = b.r || R; held.y -= .16 * (1 - sm(85, 125, (r.el + l.el) / 2)); if (held.y < br) held.y = br;
      const w = b.hold; if (w > 0) (b.one ? [l] : side).forEach(o => {
        const out = b.one ? rot(V(0, -.2, 1), l.qF).normalize() : held.clone().sub(palm(r).add(palm(l)).multiplyScalar(.5)).normalize(), lat = b.one ? V() : palm(l).sub(palm(r)); if (!b.one) { if (lat.length() < .12) lat.copy(rot(X, W.spine_03)); lat.addScaledVector(out, -lat.dot(out)).normalize(); }
        const dn = lat.multiplyScalar(o.s * (b.one ? 0 : .86)).addScaledVector(out, b.one ? -1 : -.52).normalize(), pc = held.clone().addScaledVector(dn, br + .055);
        for (let i = 0; i < 2; i++) { const fd = o.dF.clone(); fd.addScaledVector(dn, -fd.dot(dn)); if (fd.length() < .3) fd.addScaledVector(rot(Y, W.spine_03), 1).addScaledVector(dn, -fd.dot(dn)); fd.normalize(); o.fd = fd; reach(o, P, pc.clone().addScaledVector(fd, -o.palm), w); }
        o.hq = basis(o, o.fd, dn.clone().negate()); o.hw = w; o.cu = 16;
      });
    }
    const chestUp = rot(Z, W.spine_03).y;
    side.forEach(o => {
      const x = o.x, H = P['hand' + x]; if (o.hw) return;
      if (g.h > .3 && H.y < .95 && P['lowerarm' + x].y > .3) reach(o, P, V(H.x, .1, H.z), g.h);
      else if (chestUp > .6 && o.el < 48 && g.u < .1 && !(b && b.hold) && g.y < .1) reach(o, P, V(H.x + (H.x - P.pelvis.x) * .1, .1, H.z + (H.z - P.pelvis.z) * .1), sm(.6, .8, chestUp) * (1 - sm(30, 48, o.el)));
      if (g.u > .01) { const S = W.spine_02, fd = rot(V(-o.s, .1, .05), S).normalize(), t = P.spine_01.clone().add(rot(V(o.s * .10, .24 + o.s * .06, .56), S)); reach(o, P, t.addScaledVector(fd, -o.palm), g.u); o.hq = basis(o, fd, rot(V(0, 0, -1), S)); o.hw = g.u; o.cu = 12; }
    });
    side.forEach(o => {
      const x = o.x, k = o.n, H = P['hand' + x], upr = 1 - sm(35, 70, Math.abs(g.p)), run = sm(58, 80, g['e' + k]) * upr, pr = sm(15, 55, o.el) * (1 - run); let q = mul(o.WF), cu = (14 + 46 * run) * (1 - g.f) + 84 * g.f;
      // free hand: palms turn to the ball side and the wrist opens
      q = mul(ax(o.dF, -o.s * pr * 78 * D), q); const wr = rot(o.cx, q); q = mul(ax(wr, (o.s > 0 ? -1 : 1) * -pr * 30 * D), q);
      const gr = (1 - sm(.24, .5, H.y)) * (b && b.hold ? 0 : 1) * (g.y > .25 ? 0 : 1); if (gr > 0) { const f = rot(Z, body).setY(0), u = rot(Y, W.spine_03).setY(0); if (Math.abs(g.p) > 35 || u.length() > .55) f.copy(u); if (g.b < 0 || rot(Z, W.spine_03).y > .3) f.negate().add(V(0, 0, .001)); if (f.length() > .1) { q.slerp(basis(o, f, DOWN), gr); cu *= 1 - gr; } }
      if (o.hw) { q.slerp(o.hq, o.hw); cu += (o.cu - cu) * o.hw; } o.hw = 0;
      W['lowerarm' + x] = mul(ax(o.dF, -o.s * pr * 30 * D * (b && b.hold ? .4 : 1)), o.WF); W['hand' + x] = q; const cq = (a) => mul(q, ax(o.cx, (o.s > 0 ? 1 : -1) * a * D)); W['fingers' + x] = cq(cu); W['fingers2' + x] = cq(cu * 2.1); W['thumb' + x] = q.clone(); W['upperarm' + x] = o.WU;
    });
    // eyes on the ball
    const aim = b && (b.pos || (b.hold > .4 && held)); let lk = Q(); if (aim) { const h = P.head.clone().add(rot(V(0, .15, .2), W.head)), d = rot(aim.clone().sub(h), W.head.clone().conjugate()), yaw = cl(Math.atan2(d.x, Math.max(.01, d.z)), -.7, .7), pit = cl(-Math.atan2(d.y, Math.hypot(d.x, d.z)), -.75, .6); if (d.z > -.6 * d.length()) lk = eul(pit, yaw, 0, 'YXZ'); }
    st.look.slerp(lk, b && b.still ? 1 : .16); W.head.multiply(st.look); W.neck_01.multiply(I.clone().slerp(st.look, .4));
    // to the bones
    bone.pelvis.position.copy(P.pelvis).divideScalar(SC); B.meta.b.forEach(k => { const p = PAR[k]; if (p) bone[k].quaternion.copy(W[p]).conjugate().multiply(W[k]); else bone[k].quaternion.copy(W[k]); if (p) { bone[k].position.copy(P[k] || V()).sub(P[p] || V()); if (P[k] && P[p]) bone[k].position.applyQuaternion(W[p].clone().conjugate()).divideScalar(SC); else bone[k].position.copy(J[k]).sub(J[p]); } });
    st.P = P; return held;
  }
  function arm(o, P) { P['lowerarm' + o.x] = P['upperarm' + o.x].clone().addScaledVector(o.dU, o.lU); P['hand' + o.x] = P['lowerarm' + o.x].clone().addScaledVector(o.dF, o.lF); }
  function reach(o, P, to, w) { // two-bone reach that keeps the elbow on its side
    const S = P['upperarm' + o.x], E0 = P['lowerarm' + o.x], goal = P['hand' + o.x].clone().lerp(to, w), d = goal.clone().sub(S); let L = cl(d.length(), .25, (o.lU + o.lF) * .995); d.normalize();
    const c = cl((o.lU * o.lU + L * L - o.lF * o.lF) / (2 * o.lU * L), -1, 1), h = E0.clone().sub(S); h.addScaledVector(d, -h.dot(d)); if (h.length() < .05) h.copy(V(o.s * .5, -1, -.3)).addScaledVector(d, -d.dot(V(o.s * .5, -1, -.3))); h.normalize();
    const e = S.clone().addScaledVector(d, o.lU * c).addScaledVector(h, o.lU * Math.sqrt(1 - c * c)), hd = S.clone().addScaledVector(d, L), nu = e.clone().sub(S).normalize(), nf = hd.clone().sub(e).normalize(), a = Q().setFromUnitVectors(o.dU, nu), f = Q().setFromUnitVectors(o.dF, nf);
    o.WU = mul(a, o.WU); o.WF = mul(f, o.WF); o.dU = nu; o.dF = nf; arm(o, P);
  }
  const tennis = new T.Mesh(new T.SphereGeometry(.115, 24, 16), std({ roughness: .95, color: lin('#c9e02e') })); tennis.castShadow = true;
  return { root, ball, tennis, R, look, pose, st, mesh, bone, box: () => { const b = new T.Box3(); Object.values(st.P).forEach(p => b.expandByPoint(p)); return b.expandByScalar(.22); } };
};
