// ---------- cópia de segurança
async function backup() {
  const txt = localStorage.getItem('minhas-leituras') || '{}', name = `minhas-leituras-${today()}.json`, f = new File([txt], name, {type:'application/json'});
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({files:[f]})) { try { await navigator.share({files:[f], title:'Minhas leituras'}); copied(); toast('Cópia salva'); } catch (e) { if (e.name !== 'AbortError') download(txt, name); } } else download(txt, name);
}
function download(txt, name) { const u = URL.createObjectURL(new Blob([txt], {type:'application/json'})), l = document.createElement('a'); l.href = u; l.download = name; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); copied(); toast('Cópia salva nos downloads'); }
$('imp').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const d = JSON.parse(await f.text()), int = v => Math.max(0, Math.floor(+v) || 0), str = v => String(v ?? ''), date = v => /^\d{4}-\d\d-\d\d$/.test(v) ? v : ''; if (!d.books || typeof d.books !== 'object') throw 0;
    const map = (o, fn) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, fn(v)]).filter(x => x[1]));
    const c = {books:map(d.books, b => b.title && {title:str(b.title), author:str(b.author), pages:int(b.pages) || 1, page:int(b.page), status:STATUS[b.status] ? b.status : 'quero', due:date(b.due), subject:str(b.subject), color:int(b.color), hex:'', rating:Math.min(5, int(b.rating)), cover:okImg(b.cover) ? b.cover : '', createdAt:date(b.createdAt), startedAt:date(b.startedAt), finishedAt:date(b.finishedAt), touched:int(b.touched)}), sessions:map(d.sessions, s => date(s.date) && {book:str(s.book), date:s.date, from:int(s.from), to:int(s.to), pages:int(s.pages), ...(int(s.secs) && {secs:Math.min(86400, int(s.secs))}), at:int(s.at)}), notes:map(d.notes, n => n.text && {book:str(n.book), page:int(n.page), text:str(n.text), at:int(n.at)}), plans:map(d.plans, p => { const days = Array.isArray(p.days) ? [...new Set(p.days.map(int))].filter(i => i < 7) : []; return p.kind === 'task' ? p.text && date(p.date) && {kind:'task', date:p.date, text:str(p.text), done:!!p.done, doneAt:date(p.doneAt), at:int(p.at)} : p.kind === 'book' && days.length && (p.mode === 'date' ? date(p.until) : int(p.per)) && {kind:'book', book:str(p.book), days, mode:p.mode === 'date' ? 'date' : 'pages', until:date(p.until), per:int(p.per), start:date(p.start) || today(), at:int(p.at)}; }), goals:d.goals?.main ? {main:{daily:int(d.goals.main.daily) || 20, yearly:int(d.goals.main.yearly) || 12, ...Object.fromEntries(Object.keys(PRIZES).filter(k => PRIZES[k].o.some(o => o[0] === d.goals.main[k])).map(k => [k, d.goals.main[k]]))}} : {}};
    const old = localStorage.getItem('minhas-leituras'), put = v => { v ? localStorage.setItem('minhas-leituras', v) : localStorage.removeItem('minhas-leituras'); connect(); };
    put(JSON.stringify(c)); toast(`${pl(Object.keys(c.books).length, 'livro restaurado', 'livros restaurados')}`, 'Desfazer', () => put(old));
  } catch { toast('Esse arquivo não é uma cópia do Minhas leituras.'); }
});

// ---------- dados do dono desta tela, privados
let subs = [];
async function connect() {
  subs.forEach(f => f?.()); subs = []; const got = new Set();
  const trouble = () => { if (!ready) $('now').innerHTML = '<div class="empty"><h2>Não consegui abrir seus dados</h2><p class="soft">Este navegador não está guardando dados. Abra o app em uma aba normal do Chrome, fora do modo anônimo.</p><button class="b p" data-a="retry">Tentar de novo</button></div>'; };
  const timer = setTimeout(trouble, 12000);
  try {
    window.claude?.use('assets').then(x => { assets = x; $('b-acts').hidden = !x; }).catch(() => {});
    const [db, user] = await Promise.all([window.claude?.use('db'), window.claude?.use('user')]); const me = db && user && await user.id();
    if (!me) { clearTimeout(timer); return trouble(); }
    dbRef = db; base = 'data/users/' + me;
    for (const k of ['books', 'sessions', 'notes', 'plans', 'goals']) subs.push(db.collection(base + '/lists/' + k).onSnapshot(s => {
      if (k === 'goals') { const g = s.docs.find(d => d.id === 'main'); if (g) S.goals = {...S.goals, ...g.data()}; } else S[k] = Object.fromEntries(s.docs.map(d => [d.id, {...d.data(), id:d.id}]));
      got.add(k); if (got.size < 5) return; clearTimeout(timer); const first = !ready; ready = true; if (first && T) { if (S.books[T.book]?.status === 'lendo') ui.sel = T.book; else { T = null; writeKey(TKEY, null); } } draw(); if (first) { later?.(); intro(); }
    }, () => { clearTimeout(timer); trouble(); }));
  } catch { clearTimeout(timer); trouble(); }
}

// ---------- atualização da página sem perder o que estava sendo digitado
const FIELDS = ['s-q', 'b-title', 'b-author', 'b-pages', 'b-page', 'b-status', 'b-due', 'b-subject', 'n-book', 'n-page', 'n-text', 'l-page'];
let later = null;
window.claude?.hot?.snapshot(() => ({ui:{...ui, fin:null}, full:!$('b-fields').hidden, open:['d-book', 'd-note'].find(i => $(i).open) || null, f:Object.fromEntries(FIELDS.map(i => [i, $(i)?.value ?? '']))}));
function start(d) {
  if (d?.ui) { Object.assign(ui, d.ui); $('q').value = ui.q; $('nq').value = ui.nq; $('sort').value = ui.sort;
    later = () => { if (d.open === 'd-book') openBook(d.ui.edit); if (d.open === 'd-note') openNote(d.ui.edit); if (d.open === 'd-book') { ui.color = d.ui.color; ui.rate = d.ui.rate; ui.cover = d.ui.cover; ui.hex = d.ui.hex; if (d.full) showFields(); drawCols(); drawRate('b-rate'); } for (const i of FIELDS) if ($(i) && (i === 'l-page' || d.open?.[2] === i[0] || (i === 's-q' && d.open === 'd-book')) && d.f[i] !== '') $(i).value = d.f[i]; rateBox(); preview(); later = null; }; }
  tab(ui.tab); connect();
}
const hot = window.claude?.hot; hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
}

