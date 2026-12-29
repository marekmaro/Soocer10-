/* Sends the progress from this device to the parent's own Firebase Realtime Database.
   Nobody signs in: the private link holds the address of the database and a long random code (#d=address/code).
   The rules of the database open only the place with that code. Without such a link this file does nothing. */
(function () {
  const VIEW = window.GKVIEW === 'stats', KEY = VIEW ? 'gk-db-p' : 'gk-db';
  const Y = window.GKSync = { none: false, linked: false, at: 0 };
  const okHost = h => /^[a-z\d-]{3,80}(\.[a-z\d-]{3,40})?\.(firebasedatabase\.app|firebaseio\.com)$/.test(h), okCode = c => /^[A-Za-z\d]{20,64}$/.test(c), base = h => 'https://' + h;
  let k = null; try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && okHost(j.h) && okCode(j.c)) k = j; ['gk-key', 'gk-key-p'].forEach(x => localStorage.removeItem(x)); } catch (e) { }
  // The phone keeps the link and takes it out of the address; the parent's page leaves it there, so it can be bookmarked
  const m = /^#d=([^/]+)\/(\w+)$/.exec(location.hash);
  if (m) {
    if (okHost(m[1]) && okCode(m[2]) && !(k && k.h === m[1] && k.c === m[2])) { Y.linked = true; k = { h: m[1], c: m[2] }; try { localStorage.setItem(KEY, JSON.stringify(k)); if (VIEW) localStorage.removeItem('gkparent1'); } catch (e) { } }
    if (!VIEW) history.replaceState(null, '', location.pathname + location.search);
  }
  addEventListener('hashchange', () => { if (/^#d=/.test(location.hash)) location.reload(); });
  Y.on = () => !!k; Y.link = () => k ? new URL('./', location.href.split('#')[0]).href + '#d=' + k.h + '/' + k.c : '';

  const api = async (q, o) => { const c = new AbortController(), t = setTimeout(() => c.abort(), 20000); try { return await fetch(base(k.h) + '/bramkarz/' + k.c + '.json' + q, Object.assign({ cache: 'no-store', signal: c.signal }, o)); } finally { clearTimeout(t); } };
  // 'revoked': the rules do not let us in; it is tried again every minute, and all changes wait on this device
  const fail = r => r.status === 401 || r.status === 403 ? Object.assign(new Error('no access'), { code: 'revoked' }) : new Error('Firebase ' + r.status);
  let doc = {}, text = '', first = true, subs = [], line = Promise.resolve(), tm = 0;
  const lock = f => { const p = line.then(f, f); line = p.catch(() => { }); return p; };
  async function pull() {
    const r = await api(''); if (!r.ok) throw fail(r); const t = await r.text(); if (t === text) return false;
    const d = JSON.parse(t); text = t; Y.none = !d; doc = d || {}; Y.at = Number(doc.at) || 0; return true;
  }
  // Every change goes to its own path in one step, so two phones never write over each other
  const flat = (o, p, r) => { for (const i in o) { const v = o[i]; if (v && typeof v === 'object' && !Array.isArray(v)) flat(v, p + '/' + i, r); else if (v !== undefined) r[p + '/' + i] = v; } };
  async function push(ops) {
    const b = { at: Date.now() }; ops.forEach(([p, v]) => { if (p.startsWith('app/')) flat(v, p, b); else b[p] = v; });
    const o = { method: 'PATCH', body: JSON.stringify(b) }; if (document.hidden && o.body.length < 6e4) o.keepalive = true;
    const r = await api('?print=silent', o); if (!r.ok) { const e = fail(r); if (e.code) again(); throw e; } Y.none = false; Y.at = b.at;
  }
  const meta = { fromCache: false, hasPendingWrites: false }, app = i => (doc.app || {})[i];
  const tell = () => subs.forEach(s => { const c = doc[s.p] || {}; s.f(s.c ? { docs: Object.keys(c).map(id => ({ id, data: () => c[id] })), metadata: meta } : { exists: !!app(s.p), data: () => app(s.p), metadata: meta }); });
  const again = () => { first = true; clearTimeout(tm); tm = setTimeout(look, VIEW ? 15000 : 60000); };
  function look() {
    clearTimeout(tm); if (!k || document.hidden) return;
    lock(pull).then(n => { if (n || first) { first = false; tell(); } if (VIEW) tm = setTimeout(look, 60000); }).catch(e => { again(); if (e && e.code === 'revoked') subs.forEach(s => s.bad()); });
  }
  document.addEventListener('visibilitychange', look); addEventListener('online', look);
  const sub = (c, p) => (f, bad) => { subs.push({ c, p, f, bad }); if (subs.length === 1) setTimeout(look, 0); };
  Y.db = () => ({ batch: ops => lock(() => push(ops)), doc: p => ({ onSnapshot: sub(false, p.split('/')[1]) }), collection: p => ({ onSnapshot: sub(true, p) }) });
})();
