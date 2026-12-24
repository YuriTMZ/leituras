
// Guarda os dados no próprio navegador, com a mesma interface que o app usa
{
  const KEY = 'minhas-leituras', read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, subs = new Set();
  const fire = k => { const d = read()[k] || {}; subs.forEach(s => s.k === k && s.f({docs:Object.entries(d).map(([id, v]) => ({id, data:() => v}))})); };
  const put = (k, id, v) => { const d = read(); d[k] ??= {}; if (v) d[k][id] = v; else delete d[k][id]; localStorage.setItem(KEY, JSON.stringify(d)); fire(k); };
  const db = {collection:p => ({onSnapshot:f => { const s = {k:p.split('/').pop(), f}; subs.add(s); queueMicrotask(() => fire(s.k)); return () => subs.delete(s); }}), doc:p => { const [k, id] = p.split('/').slice(-2); return {set:async v => put(k, id, v), delete:async () => put(k, id)}; }};
  const works = () => { try { localStorage.setItem(KEY + '-t', '1'); localStorage.removeItem(KEY + '-t'); return true; } catch { return false; } };
  const assets = {upload:b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok({id:r.result}); r.onerror = no; r.readAsDataURL(b); }), delete:async () => {}};
  window.claude = {use:async n => works() ? {db, assets, user:{id:async () => 'eu'}}[n] || null : null};
  addEventListener('storage', e => e.key === KEY && ['books', 'sessions', 'notes', 'plans', 'goals'].forEach(fire)); navigator.storage?.persist?.().catch(() => {});
}
