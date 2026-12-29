/* Sends the progress from this device to one file in a private GitHub repository of the parent.
   The child's phone needs no account: it gets a key from the parent's page (statystyki.html) as a QR code.
   Without a key this file does nothing. The key is kept only in this browser. */
(function () {
  const VIEW = window.GKVIEW === 'stats', KEY = VIEW ? 'gk-key-p' : 'gk-key', FILE = 'postepy.json', API = 'https://api.github.com';
  const Y = window.GKSync = { repo: 'bramkarz-dane', none: false, linked: false, at: 0 };
  const okKey = t => /^github_pat_\w{20,250}$/.test(t), okOwner = o => /^[a-z\d-]{1,39}$/i.test(o);
  let k = null; try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && okKey(j.t) && okOwner(j.o)) k = j; } catch (e) { }
  const save = v => { k = v; try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch (e) { } };
  // The QR code opens the app with #k=owner.key: keep the key and take it out of the address at once
  const m = VIEW ? null : /^#k=([^.]+)\.(\w+)$/.exec(location.hash);
  if (m) { if (okOwner(m[1]) && okKey(m[2])) { Y.linked = true; save({ o: m[1], t: m[2] }); } history.replaceState(null, '', location.pathname + location.search); }
  if (!VIEW) addEventListener('hashchange', () => { if (/^#k=/.test(location.hash)) location.reload(); });
  Y.on = () => !!k; Y.link = () => k ? new URL('index.html', location.href.split('#')[0]).href + '#k=' + k.o + '.' + k.t : ''; Y.forget = () => save(null);

  const api = async (path, o, key) => {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 20000), h = { Authorization: 'Bearer ' + (key || k).t, Accept: 'application/vnd.github+json' }; if (o && o.body) h['Content-Type'] = 'application/json';
    try { return await fetch(API + path, Object.assign({ cache: 'no-store', signal: c.signal, headers: h }, o)); } finally { clearTimeout(t); }
  };
  const enc = s => { const b = new TextEncoder().encode(s); let r = ''; for (let i = 0; i < b.length; i += 8192) r += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(r); };
  const dec = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
  // 'revoked' stops sending until there is a new key; any other error is tried again later
  const no = () => Object.assign(new Error('no access'), { code: 'revoked' });
  const fail = r => r.status === 401 || r.status === 404 || (r.status === 403 && r.headers.get('x-ratelimit-remaining') !== '0' && !r.headers.get('retry-after')) ? no() : new Error('GitHub ' + r.status);
  const home = () => `/repos/${k.o}/${Y.repo}`, empty = () => ({ app: {}, ses: {}, tst: {}, ball: {}, use: {} }), copy = o => JSON.parse(JSON.stringify(o));
  let doc = empty(), sha = null, known = false, subs = [], line = Promise.resolve();
  const lock = f => { const p = line.then(f, f); line = p.catch(() => { }); return p; };

  async function pull() {
    const r = await api(home() + '/contents/' + FILE);
    if (r.status === 404) { const q = await api(home()); if (!q.ok) throw fail(q); const was = known && !sha; doc = empty(); sha = null; known = Y.none = true; return !was; }
    if (!r.ok) throw fail(r);
    const j = await r.json(); if (known && j.sha === sha) return false;
    if (j.encoding !== 'base64') throw no(); // a file that cannot be read is never written over
    let d; try { d = JSON.parse(dec(j.content)); } catch (e) { throw no(); }
    doc = Object.assign(empty(), d); sha = j.sha; known = true; Y.none = false; Y.at = d.at || 0; return true;
  }
  const deep = (a, b) => { const r = Object.assign({}, a); for (const i in b) r[i] = b[i] && typeof b[i] === 'object' && !Array.isArray(b[i]) ? deep(r[i] || {}, b[i]) : b[i]; return r; };
  async function push(ops) {
    let news = false;
    for (let i = 0; i < 4; i++) {
      if (!known) news = await pull() || news;
      const n = copy(doc); n.at = Date.now();
      ops.forEach(([p, v]) => { const [a, id] = p.split('/'); if (a === 'app') n.app[id] = deep(n.app[id] || {}, v); else if (v === null) delete n[a][id]; else n[a][id] = v; });
      const o = { method: 'PUT', body: JSON.stringify({ message: 'Dane z aplikacji', content: enc(JSON.stringify(n)), sha: sha || undefined }) }; if (document.hidden && o.body.length < 6e4) o.keepalive = true;
      const r = await api(home() + '/contents/' + FILE, o);
      if (r.ok) { sha = (await r.json()).content.sha; doc = n; Y.none = false; Y.at = n.at; if (news) setTimeout(tell, 0); return; }
      if (r.status === 409 || r.status === 422) { known = false; continue; } // another device was first: take its data and add ours again
      throw fail(r);
    }
    throw new Error('busy');
  }
  const meta = { fromCache: false, hasPendingWrites: false };
  const tell = () => subs.forEach(s => s.f(s.c ? { docs: Object.keys(doc[s.p]).map(id => ({ id, data: () => doc[s.p][id] })), metadata: meta } : { exists: !!doc.app[s.p], data: () => doc.app[s.p], metadata: meta }));
  let first = true, tm = 0;
  const look = () => { clearTimeout(tm); if (!k || document.hidden) return; lock(pull).then(n => { if (n || first) { first = false; tell(); } if (VIEW) tm = setTimeout(look, 60000); }).catch(e => { if (e && e.code === 'revoked') subs.forEach(s => s.bad()); else tm = setTimeout(look, 20000); }); };
  document.addEventListener('visibilitychange', look); addEventListener('online', look);
  const sub = (c, p) => (f, bad) => { subs.push({ c, p, f, bad }); if (subs.length === 1) setTimeout(look, 0); };
  Y.db = () => ({ batch: ops => lock(() => push(ops)), doc: p => ({ onSnapshot: sub(false, p.split('/')[1]) }), collection: p => ({ onSnapshot: sub(true, p) }) });

  // Used by the parent's page: checks a new key and keeps it only when it opens the right private repository and nothing else private
  Y.join = async t => {
    if (!okKey(t)) return 'form'; const key = { o: '', t }; let r = await api('/user', null, key); if (r.status === 401) return 'dead'; if (!r.ok) throw fail(r);
    key.o = (await r.json()).login; const base = `/repos/${key.o}/${Y.repo}`;
    r = await api(base, null, key); if (r.status === 404 || r.status === 403) return 'repo'; if (!r.ok) throw fail(r); if (!(await r.json()).private) return 'public';
    r = await api('/user/repos?visibility=private&per_page=100', null, key); if (r.ok && (await r.json()).some(x => x.private && x.name !== Y.repo)) return 'wide';
    r = await api(base + '/contents/README.md', { method: 'PUT', body: JSON.stringify({ message: 'Start', content: enc('# Dane z aplikacji Klockowy bramkarz\n\nPlik `postepy.json` zapisuje aplikacja dziecka. Czyta go strona rodzica. Nie zmieniaj go.\n') }) }, key);
    if (r.status === 409) return 'empty'; if (!r.ok && r.status !== 422) { if (r.status === 403 || r.status === 404) return 'write'; throw fail(r); }
    save(key); return '';
  };
})();
