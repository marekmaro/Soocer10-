/* Data, dates, saving and the rules that build a session. No drawing here. */
(function () {
  const G = GK, C = window.GKCore = {};
  // ---- Dates (always local)
  const iso = C.iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const pd = C.pd = s => { const a = s.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2], 12); };
  const addD = C.addD = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return iso(d); };
  const dow = C.dow = s => (pd(s).getDay() + 6) % 7;
  const mon = C.mon = s => addD(s, -dow(s));
  const diff = C.diff = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);
  const today = C.today = () => iso(new Date());

  // ---- Stored state
  const DEF = { name: '', age: 10, num: 1, lvl: 2, mins: 30, test: 5, wall: true, mat: true, smart: true, sound: true, more: {}, sh: true, shield: 1, grow: false, warn: {}, cycle: 1, start: null, vid: {}, count: true, clubMin: 75, set: false, days: { d0: { k: 'rest', t: '17:00' }, d1: { k: 'gk', t: '17:00' }, d2: { k: 'rest', t: '17:00' }, d3: { k: 'gk', t: '17:00' }, d4: { k: 'rest', t: '17:00' }, d5: { k: 'gk', t: '10:00' }, d6: { k: 'rest', t: '10:00' } } };
  const AV = { skin: '#e8b48a', hairc: '#6b4426', hair: 'short', face: 'smile', shirt: 'orange', glove: 'white', hat: 'none', ball: 'classic', pet: 'none', own: {} };
  const S = C.S = { set: DEF, av: AV, ses: {}, tst: {}, ball: {}, use: {}, mode: 'local' };
  const isD = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s), num = (v, a, b, d) => { v = Number(v); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };
  // Warning signs a parent can tick: 2 = stop and rest, 1 = light training only
  C.WARN = { night: 2, limp: 2, swell: 2, after: 1, avoid: 1, slow: 1, mood: 1 };
  C.url = u => typeof u === 'string' && u.length < 400 && /^https:\/\/[^\s"'<>]+\.[^\s"'<>]+$/i.test(u.trim()) ? u.trim() : '';
  const KIND = ['gk', 'club', 'free'];
  const clean = {
    set(o) {
      const r = Object.assign({}, DEF, o); r.name = String(r.name || '').slice(0, 24); r.age = num(r.age, 7, 15, 10); r.num = num(r.num, 1, 99, 1); r.lvl = num(r.lvl, 1, 3, 2); r.mins = num(r.mins, 15, 75, 30); r.shield = Math.round(num(r.shield, 1, 5, 1)); r.sh = !!r.sh; r.grow = !!r.grow; r.count = r.count !== false; r.warn = Object.fromEntries(Object.keys(C.WARN).map(k => [k, !!(o.warn || {})[k]])); r.test = num(r.test, 0, 6, 5); r.cycle = num(r.cycle, 1, 99, 1); r.clubMin = num(r.clubMin, 30, 180, 75); if (!isD(r.start)) r.start = null; r.days = {};
      for (let i = 0; i < 7; i++) { const d = Object.assign({}, DEF.days['d' + i], (o.days || {})['d' + i]); r.days['d' + i] = { k: ['gk', 'club', 'rest'].includes(d.k) ? d.k : 'rest', t: /^\d\d:\d\d$/.test(d.t) ? d.t : '17:00' }; }
      r.vid = Object.fromEntries(Object.entries(o.vid || {}).filter(([k, u]) => G.ex(k) && C.url(u)));
      r.more = Object.fromEntries(Object.keys(G.SK).map(k => [k, !!(o.more || {})[k]])); return r;
    },
    av(o) {
      const r = Object.assign({}, AV, o), hex = k => { if (!/^#[0-9a-f]{6}$/i.test(r[k])) r[k] = AV[k]; }; hex('skin'); hex('hairc'); if (!G.FREE.hair.includes(r.hair)) r.hair = AV.hair; if (!G.FREE.face.includes(r.face)) r.face = AV.face; r.own = Object.assign({}, o.own);
      G.SHOP.forEach(([c, , l]) => { const it = l.find(i => i[0] === r[c]); if (!it || (it[1] && !r.own[c + '_' + it[0]])) r[c] = AV[c]; }); return r;
    },
    ses(o) { return isD(o.d) ? { d: o.d, k: KIND.includes(o.k) ? o.k : 'gk', m: num(o.m, 0, 300, 0), at: num(o.at, 0, 9e15, 0), rpe: num(o.rpe, 0, 5, 0), pain: !!o.pain, th: G.SK[o.th] ? o.th : '', ty: G.TYPES.some(t => t.id === o.ty) ? o.ty : '', good: G.TH[o.good] ? o.good : '', work: G.TH[o.work] ? o.work : '', ex: (Array.isArray(o.ex) ? o.ex : []).filter(i => G.ex(i)) } : null; },
    tst(o) { if (!isD(o.d)) return null; const r = {}; G.TESTS.forEach(t => { const v = (o.r || {})[t.id]; if (v != null && Number.isFinite(Number(v))) r[t.id] = num(v, 0, t.max, 0); }); return { d: o.d, w: num(o.w, 0, 12, 0), c: num(o.c, 1, 99, 1), r }; },
    // one visit to the app: day, start, end, active seconds, seconds per screen, cards and films opened, device
    use(o) { if (!isD(o.d) || !(Number(o.at) > 0)) return null; const t = {}; Object.keys(o.t || {}).slice(0, 20).forEach(k => { if (/^[a-z]{2,8}$/.test(k)) t[k] = Math.round(num(o.t[k], 0, 86400, 0)); }); return { d: o.d, at: num(o.at, 0, 9e15, 0), end: num(o.end, 0, 9e15, 0), s: Math.round(num(o.s, 0, 86400, 0)), t, ex: num(o.ex, 0, 9999, 0), fi: num(o.fi, 0, 9999, 0), dv: ['p', 't', 'c'].includes(o.dv) ? o.dv : 'p' }; },
    ball(o) { return isD(o.d) ? { d: o.d, v: o.v == null ? null : num(o.v, 0, 200, null), n: o.n == null ? null : num(o.n, 0, 99999, null), at: num(o.at, 0, 9e15, 0) } : null; }
  };
  // Server copy, local copy and a queue of changes that still have to be sent
  const VIEW = window.GKVIEW === 'stats', LS = VIEW ? 'gkparent1' : 'gkblocks1'; let raw = { set: null, av: null, ses: {}, tst: {}, ball: {}, use: {} }, out = {}, db = null, ready = {}, busy = false, subs = [], was = 0;
  C.on = f => subs.push(f);
  const merge = (a, b) => { const r = Object.assign({}, a); for (const k in b) r[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? merge(r[k] || {}, b[k]) : b[k]; return r; };
  function build() {
    const v = JSON.parse(JSON.stringify(raw));
    for (const p in out) { const [a, id] = p.split('/'); if (a === 'app') v[id] = merge(v[id] || {}, out[p]); else if (out[p] === null) delete v[a][id]; else v[a][id] = out[p]; }
    S.set = clean.set(v.set || {}); S.av = clean.av(v.av || {}); S.fresh = !v.set || !v.set.set;
    ['ses', 'tst', 'ball', 'use'].forEach(c => { S[c] = {}; for (const id in v[c]) { const d = clean[c](v[c][id] || {}); if (d) S[c][id] = d; } });
  }
  const keep = () => { try { localStorage.setItem(LS, JSON.stringify({ raw, out, was })); } catch (e) { } };
  try { const j = JSON.parse(localStorage.getItem(LS)); if (j && j.raw) { raw = Object.assign(raw, j.raw); out = j.out || {}; was = j.was || 0; } } catch (e) { }
  build();
  function settle(p, v) { const [a, id] = p.split('/'); if (a === 'app') raw[id] = merge(raw[id] || {}, v); else if (v === null) delete raw[a][id]; else (raw[a] = raw[a] || {})[id] = v; }
  // app/set and app/av take only the changed fields; other paths take a whole document, or null to delete it
  C.write = (p, v, why) => { out[p] = p.startsWith('app/') && out[p] ? merge(out[p], v) : v; build(); keep(); subs.forEach(f => f(why)); flush(); };
  const COL = ['ses', 'tst', 'ball', 'use'], DATA = ['ses', 'tst', 'ball'];
  // with a private link from the parent (sync.js) all waiting changes go out together; the visit counter alone waits up to 5 minutes, or until the app is left
  let sent = 0, tm = 0; const quiet = () => Object.keys(out).every(p => p.startsWith('use/') && out[p] !== null);
  document.addEventListener('visibilitychange', () => { if (document.hidden && db && db.batch) setTimeout(flush, 0); });
  // a visit counter that is saved in the background tells listeners 'use', so the screen is not drawn again for it
  async function flush() {
    if (!db || busy || S.mode === 'device') return; if (db.batch && quiet() && !document.hidden && Date.now() - sent < 3e5) { clearTimeout(tm); tm = setTimeout(flush, 3e5 - (Date.now() - sent)); return; } busy = true; const m0 = S.mode, say = Object.keys(out).every(p => p.startsWith('use/')) ? 'use' : undefined;
    try {
      if (db.batch) {
        await 0; const l = Object.keys(out).filter(p => ready[p.startsWith('app/') ? p.slice(4) : p.split('/')[0]]).map(p => [p, out[p]]);
        if (l.length) { await db.batch(l); sent = Date.now(); l.forEach(([p, v]) => { settle(p, v); if (out[p] === v) delete out[p]; }); build(); keep(); }
      } else for (const p of Object.keys(out)) {
        const [a, id] = p.split('/'); if (!ready[a === 'app' ? id : a]) continue; const v = out[p], ref = db.doc(p);
        if (v === null) await ref.delete(); else if (a === 'app') { if (raw[id]) await ref.update(v); else await ref.set(v); } else await ref.set(v);
        settle(p, v); if (out[p] === v) delete out[p]; build(); keep();
      }
      S.mode = 'cloud';
    } catch (e) { if (e && ['invalid_argument', 'revoked', 'not_granted', 'capability_disabled'].includes(e.code)) S.mode = 'device'; else setTimeout(flush, (db.batch ? 30000 : 5000) + Math.random() * 3000); }
    busy = false; subs.forEach(f => f(S.mode === m0 ? say : undefined)); if (S.mode === 'cloud' && Object.keys(out).some(p => ready[p.startsWith('app/') ? p.slice(4) : p.split('/')[0]])) setTimeout(flush, 50);
  }
  C.connect = async () => {
    const Y = window.GKSync && GKSync.on() ? GKSync : null; if (Y && Y.linked) { was = 0; keep(); }
    try { db = Y ? Y.db() : window.claude && claude.use ? await claude.use('db') : null; } catch (e) { db = null; }
    if (!db) return; const bad = () => { S.mode = 'device'; subs.forEach(f => f()); };
    const got = (k, snap, val) => { if (snap.metadata.fromCache) return; const had = raw[k] && Object.keys(raw[k]).length; if (Y) { if (Y.none) was = 0; if (S.mode === 'device') S.mode = 'local'; } const first = !ready[k] || (Y && Y.none); /* a missing file never empties this device */ if (Y && !VIEW && had && first && !was && val && COL.includes(k)) for (const id in raw[k]) if (!(id in val) && !((k + '/' + id) in out)) out[k + '/' + id] = raw[k][id]; if (val == null || (COL.includes(k) && !Object.keys(val).length)) { if (had && first && !was && !VIEW) { /* data made on this device before it was connected: send it */ if (COL.includes(k)) for (const id in raw[k]) { if (!((k + '/' + id) in out)) out[k + '/' + id] = raw[k][id]; } else out['app/' + k] = merge(raw[k], out['app/' + k] || {}); } raw[k] = COL.includes(k) ? {} : null; } else raw[k] = val; ready[k] = 1; if (Object.keys(ready).length === 6) was = 1; build(); keep(); subs.forEach(f => f(k === 'use' ? 'use' : undefined)); flush(); };
    ['set', 'av'].forEach(k => db.doc('app/' + k).onSnapshot(s => { if (!s.metadata.hasPendingWrites) got(k, s, s.exists ? JSON.parse(JSON.stringify(s.data())) : null); }, bad));
    COL.forEach(k => db.collection(k).onSnapshot(s => { if (!s.metadata.hasPendingWrites) got(k, s, Object.fromEntries(s.docs.map(d => [d.id, JSON.parse(JSON.stringify(d.data()))]))); }, bad));
  };
  C.id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  C.dump = () => ({ set: S.set, av: S.av, ses: S.ses, tst: S.tst, ball: S.ball });
  C.load = j => { if (!j || typeof j !== 'object' || !j.set) throw 0; C.write('app/set', clean.set(j.set)); C.write('app/av', clean.av(j.av || {})); COL.forEach(k => { for (const id in j[k] || {}) { const d = clean[k](j[k][id] || {}); if (d && /^[\w-]{1,60}$/.test(id)) C.write(k + '/' + id, d); } }); };
  C.wipe = () => { DATA.forEach(k => Object.keys(S[k]).forEach(id => C.write(k + '/' + id, null))); C.write('app/set', { cycle: 1, start: null, shield: 1 }); };

  // ---- Where we are in the plan
  C.week = (d) => { const s = S.set.start; if (!s) return 0; return Math.max(1, Math.floor(diff(s, d || today()) / 7) + 1); };
  C.tid = w => 'c' + S.set.cycle + '-w' + w;
  C.round = w => S.tst[C.tid(w)];
  C.sessions = () => Object.entries(S.ses).map(([id, s]) => Object.assign({ id }, s)).sort((a, b) => a.d === b.d ? a.at - b.at : a.d < b.d ? -1 : 1);
  C.done = d => C.sessions().filter(s => s.d === d);
  C.planned = () => Object.values(S.set.days).filter(d => d.k === 'gk').length;
  C.day = d => S.set.days['d' + dow(d)];
  C.rounds = () => { const c = S.set.cycle, r = []; for (let w = 0; w <= 12; w++) { const t = S.tst['c' + c + '-w' + w]; if (t) r.push(Object.assign({}, t, { w })); } return r; };
  C.better = (t, a, b) => t.low ? a < b : a > b;

  // ---- Shield warm-up, health signs and the shape of a week
  C.isShield = s => s.k === 'gk' && s.ex.filter(i => G.ex(i).c === 's').length >= 5;
  C.week7 = d => { const a = mon(d), b = addD(a, 6), l = C.sessions().filter(s => s.d >= a && s.d <= b), days = f => new Set(l.filter(f).map(s => s.d)).size; return { sh: days(C.isShield), gk: days(s => s.k === 'gk' && s.m >= 5), other: days(s => s.k !== 'gk'), all: days(() => true) }; };
  C.warn = () => Math.max(0, ...Object.keys(C.WARN).filter(k => S.set.warn[k]).map(k => C.WARN[k]));
  C.pains = () => { const a = addD(today(), -13); return C.sessions().filter(s => s.pain && s.d >= a).length; };

  // ---- Coins and level: always counted from what was really done, never stored
  C.coins = () => {
    let e = 0; const L = C.sessions(), seen = {}, wk = {};
    L.forEach(s => { const k = s.d + s.k; if (s.k === 'gk') { if (s.m >= 5) e += seen[k] ? 0 : 20 + Math.min(45, Math.round(s.m)); } else e += seen[k] ? 0 : 15; if (s.m >= 5 || s.k !== 'gk') seen[k] = 1; const m = mon(s.d); (wk[m] = wk[m] || { gk: new Set(), all: new Set(), sh: new Set() }).all.add(s.d); if (C.isShield(s)) wk[m].sh.add(s.d); if (s.k === 'gk' && s.m >= 5) wk[m].gk.add(s.d); });
    const plan = Math.max(1, C.planned()), now = mon(today());
    for (const m in wk) { if (wk[m].gk.size >= plan) e += 50; if (wk[m].sh.size >= 2) e += 25; if (m < now && wk[m].all.size <= 6 && wk[m].gk.size) e += 30; }
    const best = {}; Object.values(S.tst).sort((a, b) => a.d < b.d ? -1 : 1).forEach(t => { const n = Object.keys(t.r).length; e += n >= 4 ? (t.w % 4 === 0 ? 80 : 40) : n * 8; G.TESTS.forEach(T => { const v = t.r[T.id]; if (v == null) return; if (best[T.id] != null && C.better(T, v, best[T.id])) e += 10; if (best[T.id] == null || C.better(T, v, best[T.id])) best[T.id] = v; }); });
    e += new Set(Object.values(S.ball).map(b => b.d)).size * 5;
    let spent = 0; G.SHOP.forEach(([c, , l]) => l.forEach(i => { if (S.av.own[c + '_' + i[0]]) spent += i[1]; }));
    let lv = 1, need = 60, base = 0; while (e >= base + need) { base += need; lv++; need = 60 * lv; }
    return { earned: e, have: Math.max(0, e - spent), lv, at: e - base, need };
  };
  // consecutive calendar weeks with training: rest days never break it
  C.streak = () => { const w = new Set(C.sessions().filter(s => s.k === 'gk').map(s => mon(s.d))); let m = mon(today()), n = 0; if (!w.has(m)) m = addD(m, -7); while (w.has(m)) { n++; m = addD(m, -7); } return n; };
  // how the app itself is used in the last n days, 0 = from the beginning
  C.usage = n => {
    // a reload or a second window soon after is the same visit
    const all = []; Object.values(S.use).filter(v => v.s > 0).sort((a, b) => a.at - b.at).forEach(v => { const p = all[0]; if (p && p.dv === v.dv && p.d === v.d && v.at - p.end < 9e5) { p.end = Math.max(p.end, v.end); p.s += v.s; p.ex += v.ex; p.fi += v.fi; for (const k in v.t) p.t[k] = (p.t[k] || 0) + v.t[k]; } else all.unshift(Object.assign({}, v, { t: Object.assign({}, v.t) })); });
    if (!all.length) return null;
    const t = today(), first = all.reduce((q, v) => v.d < q ? v.d : q, t), a0 = n ? addD(t, 1 - n) : first, from = a0 > first ? a0 : first, len = diff(from, t) + 1, L = all.filter(v => v.d >= from), sum = l => l.reduce((q, v) => q + v.s, 0);
    const pa = addD(from, -len), before = n && len === n && pa >= first ? sum(all.filter(v => v.d >= pa && v.d < from)) : null, day = {}, scr = {}, dv = {}, hr = [0, 0, 0, 0];
    all.forEach(v => { const o = day[v.d] = day[v.d] || { s: 0, n: 0 }; o.s += v.s; o.n++; }); L.forEach(v => { for (const k in v.t) scr[k] = (scr[k] || 0) + v.t[k]; dv[v.dv] = (dv[v.dv] || 0) + v.s; const h = new Date(v.at).getHours(); hr[h < 6 || h >= 21 ? 3 : h < 12 ? 0 : h < 17 ? 1 : 2] += v.s; });
    return { L, all, first, from, len, s: sum(L), n: L.length, days: new Set(L.map(v => v.d)).size, max: L.reduce((q, v) => v.s > q.s ? v : q, L[0] || { s: 0 }), last: all[0], before, day, scr, dv, hr, ex: L.reduce((q, v) => q + v.ex, 0), fi: L.reduce((q, v) => q + v.fi, 0), tr: C.sessions().filter(x => x.k === 'gk' && x.d >= from).length };
  };
  // trainings and progress in the last w days, 0 = from the beginning
  C.stats = w => {
    const L = C.sessions(), t = today(), first = [S.set.start, L[0] && L[0].d].filter(Boolean).sort()[0]; if (!L.length) return null;
    const from = w ? [addD(t, 1 - w), first].sort()[1] : first, len = diff(from, t) + 1, wks = Math.max(1, len / 7), calc = (a, b) => {
      const l = L.filter(s => s.d >= a && s.d <= b), gk = l.filter(s => s.k === 'gk'), gd = new Set(gk.filter(s => s.m >= 5).map(s => s.d)), sum = x => Math.round(x.reduce((q, s) => q + s.m, 0)), rate = gk.filter(s => s.rpe); let plan = 0, on = 0;
      for (let d = a; d <= b; d = addD(d, 1)) if (C.day(d).k === 'gk' && (d < t || gd.has(d))) plan++; gd.forEach(() => on++);
      return { l, gk, n: gk.length, days: on, plan, min: sum(l), own: sum(gk), club: sum(l.filter(s => s.k === 'club')), free: sum(l.filter(s => s.k === 'free')), move: new Set(l.map(s => s.d)).size, pain: l.filter(s => s.pain).length, rpe: rate.length ? rate.reduce((q, s) => q + s.rpe, 0) / rate.length : 0, sh: gk.filter(C.isShield).length };
    };
    const now = calc(from, t), pb = addD(from, -1), pa = addD(from, -len), before = w && len === w && pa >= first ? calc(pa, pb) : null, th = {}, ex = {}, wd = Array(7).fill(0), hr = {};
    now.gk.forEach(s => { s.ex.forEach(i => { ex[i] = (ex[i] || 0) + 1; G.ex(i).th.forEach(k => { if (G.TH[k]) th[k] = (th[k] || 0) + 1; }); }); wd[dow(s.d)]++; if (s.at && C.iso(new Date(s.at)) === s.d) { const h = new Date(s.at).getHours(); hr[h] = (hr[h] || 0) + 1; } });
    const day = {}; L.forEach(s => { const o = day[s.d] = day[s.d] || { m: 0, k: {} }; o.m += Math.round(s.m); o.k[s.k] = 1; });
    return Object.assign(now, { from, len, wks, before, th, ex, wd, hr, day, first, exN: now.gk.reduce((q, s) => q + s.ex.length, 0) });
  };
  // the test that has improved least since the start gets extra work
  C.weak = () => { const r = C.rounds(); if (r.length < 2) return null; let worst = null, wv = 1e9; G.TESTS.forEach(t => { if (!G.SK[t.th]) return; const v = r.filter(x => x.r[t.id] != null).map(x => x.r[t.id]); if (v.length < 2 || !v[0]) return; const g = (t.low ? -1 : 1) * (v[v.length - 1] - v[0]) / v[0]; if (g < wv) { wv = g; worst = t; } }); return worst; };

  // ---- Building one session
  const rnd = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  // long sessions only together with somebody
  C.capMin = duo => { const a = S.set.age; return a <= 8 ? 30 : a <= 9 ? 45 : duo ? 75 : a <= 11 ? 45 : 60; };
  C.make = q => { // q: date, place h/o/g, wx, gr, duo, mins, feel, type, map
    const set = S.set, wk = Math.min(12, Math.max(1, C.week(q.date))), P = G.PLAN[wk - 1], why = [];
    const storm = q.place !== 'h' && q.wx === 'storm', place = storm ? 'h' : q.place, out = place !== 'h', wx = out ? q.wx : 'in', soft = out ? q.gr !== 'hard' : set.mat;
    let lv = set.lvl; const last = C.sessions().filter(s => s.k === 'gk' && s.d < q.date).pop();
    if (q.feel < 0) { lv--; why.push('tired'); } if (q.feel > 0) lv++;
    const TY = G.TYPES.find(t => t.id === q.type) || null, W = C.warn(), hurt = !!(last && last.pain && diff(last.d, q.date) <= 3); if (W) { lv = 1; why.push('warn'); } else if (set.grow) { lv = Math.min(lv, 2); why.push('grow'); }
    if (P.boss) { lv--; why.push('deload'); } if (wx === 'hot') { lv--; why.push('hot'); }
    if (last && diff(last.d, q.date) <= 3) { if (last.pain) { lv--; why.push('pain'); } else if (last.rpe >= 5) { lv--; why.push('hard'); } }
    lv = Math.min(3, Math.max(1, lv));
    const a = set.age, r5 = v => Math.max(15, Math.round(v / 5) * 5);
    const work = r5((a <= 8 ? 25 : a <= 10 ? 30 : a <= 12 ? 35 : 40) * [.8, 1, 1.2][lv - 1]), rest = r5((a <= 8 ? 30 : a <= 12 ? 25 : 20) * [1.3, 1, .8][lv - 1] * (wx === 'hot' ? 1.4 : wx === 'cold' ? .8 : 1));
    const only = !!TY && TY.id === 'shield', mins = only ? 17 : Math.min(wx === 'hot' ? 30 : 99, C.capMin(q.duo), q.mins), tot = mins * 60, PREP = 20;
    const idx = Object.keys(set.days).filter(k => set.days[k].k === 'gk').indexOf('d' + dow(q.date)), fo = TY ? (TY.g === 'f' ? 'fit' : 'gk') : idx % 2 === 1 ? 'fit' : 'gk';
    const shW = C.week7(q.date).sh, sh = only || (set.sh && a >= 7 && !W && !hurt && mins >= 30 && !['rain', 'hot'].includes(wx) && shW < 2), long = mins >= 45;
    const B = only ? { c: 1 } : sh ? (TY && TY.B ? { k: .15, f: long ? .12 : 0, g: .6, c: .1 } : fo === 'gk' ? { k: .62, f: long ? .2 : 0, g: .12, c: .07 } : { k: .28, f: .5, g: .12, c: .08 }) : TY && TY.B ? Object.assign({}, TY.B) : { gk: { w: .18, k: .48, f: .16, g: .1, c: .08 }, fit: { w: .18, k: .24, f: .4, g: .1, c: .08 } }[fo]; if (!sh) { if (wx === 'cold') { B.w += .08; B.c -= .02; B.k -= .06; } } if (!sh && mins <= 15 && !(TY && TY.B)) { B.k += fo === 'gk' ? B.g : 0; B.f += fo === 'fit' ? B.g : 0; B.g = 0; }
    const weak = C.weak(), R = rnd(q.date + place + wx + fo + (q.duo ? 'd' : '')), noise = {}; G.X.forEach(e => noise[e.id] = R() * 2);
    const ok = e => e.at.includes(place) && e.age <= a && !(e.fl.includes('p') && !q.duo) && !(e.fl.includes('w') && !set.wall) && !(e.fl.includes('d') && !soft) && !(e.fl.includes('S') && !set.smart) && e.load <= (lv === 1 || a < 9 ? 2 : 3) && !(wx === 'rain' && /[js]/.test(e.fl)) && !(wx === 'wind' && e.fl.includes('h')) && !(q.gr === 'hard' && out && e.load > 2) && !((W || hurt) && (/[jsd]/.test(e.fl) || e.load > 1 || (e.dose && e.c !== 's'))) && !(set.grow && e.load > 2) && !(e.secs && mins < 30);
    const score = e => noise[e.id] + (TY ? (e.th.some(t => TY.th.includes(t)) ? 5 : 0) + (e.th.includes(P.th) ? 1 : 0) : (e.th.includes(P.th) ? 4 : 0) + (P.th2 && e.th.includes(P.th2) ? 2 : 0)) + (last && last.work && e.th.includes(last.work) ? 1.5 : 0) + (e.th.some(t => set.more[t]) ? 2 : 0) + (weak && e.th.includes(weak.th) ? 1.5 : 0) + (q.duo && e.fl.includes('p') ? 2 : 0) + (place === 'g' && e.at === 'g' ? 2 : 0) + (last && last.ex.includes(e.id) && !e.th.includes(P.th) ? -1.5 : 0) + (wx === 'rain' && e.th.includes('low') ? 1.5 : 0) + (wx === 'wind' && e.th.includes('low') ? 1.5 : 0);
    const rank = {}, used = new Set(), res = []; 'wkfgc'.split('').forEach(c => rank[c] = G.X.filter(e => e.c === c && ok(e)).sort((x, y) => score(y) - score(x)));
    const more = mins >= 60 ? 2 : mins >= 45 ? 1 : 0; // longer training: fewer changes, more sets of each exercise
    let heavy = 0, jumps = 0; const maxH = lv === 3 ? 2 : 1, isJ = e => e.fl.includes('j');
    const slot = c => ({ c, sets: c === 'k' || c === 'f' ? (lv === 1 ? 2 : 3) + more : 1, work: c === 'w' ? r5(work * 1.3) : c === 'c' ? 40 : c === 'g' ? 100 : work, rest });
    const own = e => e.dose ? { sets: e.dose[0], work: e.dose[1], rest: e.dose[2] } : e.secs ? { work: e.secs } : {};
    const time = s => s.drink ? 40 : PREP + s.sets * s.work + (s.sets - 1) * s.rest;
    const take = c => { const e = rank[c].find(e => !used.has(e.id) && !(e.load > 2 && heavy >= maxH) && !(set.grow && isJ(e) && jumps)); if (!e) return false; used.add(e.id); if (e.load > 2) heavy++; if (isJ(e)) jumps++; res.push(Object.assign(slot(c), own(e), { id: e.id, from: e.id })); return true; };
    if (sh) G.X.filter(e => e.c === 's' && ok(e)).forEach(e => res.push(Object.assign({ c: 's', id: e.id, from: e.id }, own(e))));
    const rem = only ? 60 : tot - res.reduce((s, x) => s + time(x), 0);
    'wkfgc'.split('').forEach(c => { if (!B[c]) return; const n = Math.min(c === 'c' ? 3 : 99, Math.max(1, Math.round(B[c] * rem / time(slot(c))))); for (let i = 0; i < n; i++)if (!take(c)) break; });
    const drinks = Math.max(1, Math.round(mins / (wx === 'hot' ? 10 : 15))), sum = () => res.reduce((s, x) => s + time(x), 0) + drinks * 40;
    const main = fo === 'fit' ? 'f' : 'k', second = main === 'k' ? 'f' : 'k'; let guard = 30;
    while (!only && sum() < tot * .92 && guard--) { if (!((TY && TY.B && take('g')) || take(main) || take(second))) { const x = res.find(s => (s.c === 'k' || s.c === 'f') && s.sets < 4 + more); if (!x) break; x.sets++; } }
    guard = 30; while (!only && sum() > tot * 1.05 && guard--) { const cut = c => { const l = res.filter(s => s.c === c); if (l.length < 2) return false; res.splice(res.indexOf(l[l.length - 1]), 1); return true; }; const big = res.filter(s => (s.c === 'k' || s.c === 'f') && s.sets > 2).pop(); if (sum() - tot < 90 && big) big.sets--; else if (!(cut(main) || cut(second) || cut('w') || cut('g'))) { if (big) big.sets--; else break; } }
    // swapped exercises stay in their place
    res.forEach(s => { if (s.c === 's') return; let n = 0; const was = s.id; while (q.map && q.map[s.id] && rank[s.c].some(e => e.id === q.map[s.id]) && n++ < 40) s.id = q.map[s.id]; const A = G.ex(was), Z = G.ex(s.id); if (A !== Z && (A.dose || A.secs || Z.dose || Z.secs)) Object.assign(s, slot(s.c), own(Z)); });
    const ids = () => new Set(res.map(s => s.id));
    const order = { s: 0, w: 0, k: 1, f: 2, g: 3, c: 4 }; res.sort((x, y) => order[x.c] - order[y.c] || (x.c === 'k' ? G.ex(x.id).load - G.ex(y.id).load : 0));
    // water breaks, spread evenly between the exercises
    const list = [], gap = res.reduce((s, x) => s + time(x), 0) / (drinks + 1); let acc = 0, dn = 0;
    res.forEach((s, i) => { if (i && dn < drinks && acc >= gap * (dn + 1) - 45) { list.push({ drink: 1, work: 40, sets: 1, rest: 0 }); dn++; } list.push(s); acc += time(s); });
    return { list, res, lv, fo, type: TY, sh, shW, warn: W, place, wx, why, storm, soft, weak, wk, plan: P, mins: Math.round(list.reduce((s, x) => s + time(x), 0) / 60), cut: q.mins > mins, alt: s => { const h = ids(), t = q.map || {}; return rank[s.c].find(e => !h.has(e.id) && !(e.id in t) && !Object.values(t).includes(e.id)) || rank[s.c].find(e => !h.has(e.id)); } };
  };
  // ---- Calendar
  C.calendar = (txt) => {
    const by = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'], g = {}, days = S.set.days, now = new Date();
    for (let i = 0; i < 7; i++) { const d = days['d' + i]; if (d.k !== 'gk') continue; const t = i === S.set.test, k = d.t + (t ? 'T' : ''); (g[k] = g[k] || { t: d.t, test: t, d: [] }).d.push(i); }
    return Object.values(g).map(e => { let s = today(), n = 0; while (n++ < 14 && !(e.d.includes(dow(s)) && (s > today() || now.toTimeString().slice(0, 5) < e.t))) s = addD(s, 1); const [h, m] = e.t.split(':').map(Number), a = pd(s); a.setHours(h, m, 0); const b = new Date(+a + (S.set.mins + (e.test ? 15 : 0)) * 6e4), f = d => iso(d).replace(/-/g, '') + 'T' + d.toTimeString().slice(0, 8).replace(/:/g, ''), rule = 'FREQ=WEEKLY;BYDAY=' + e.d.map(i => by[i]).join(',') + ';COUNT=' + 12 * e.d.length; return Object.assign(e, { from: f(a), to: f(b), rule, title: txt.title + (e.test ? txt.test : ''), url: 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: txt.title + (e.test ? txt.test : ''), details: txt.body, dates: f(a) + '/' + f(b), recur: 'RRULE:' + rule, ctz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Amsterdam' }).toString().replace(/\+/g, '%20') }); });
  };
  C.ics = (ev, txt) => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Keeper blocks//PL-NL', ...ev.flatMap((e, i) => ['BEGIN:VEVENT', 'UID:keeper-' + e.from + '-' + i + '@blocks', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART:' + e.from, 'DTEND:' + e.to, 'RRULE:' + e.rule, 'SUMMARY:' + e.title, 'DESCRIPTION:' + txt.body.replace(/,/g, '\\,'), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + e.title, 'TRIGGER:-PT30M', 'END:VALARM', 'END:VEVENT']), 'END:VCALENDAR'].join('\r\n');
})();
