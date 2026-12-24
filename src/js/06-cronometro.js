// ---------- registrar leitura
// ---------- cronômetro: guarda horários, não segundos, então continua certo com o app fechado
const TKEY = 'minhas-leituras-tempo', CKEY = 'minhas-leituras-copia';
const readKey = k => { try { return JSON.parse(localStorage.getItem(k)) || null; } catch { return null; } };
const writeKey = (k, v) => { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch {} };
let T = readKey(TKEY); if (T && !(typeof T.book === 'string' && +T.acc >= 0)) T = null; // {book, acc: segundos já somados, since: início do trecho atual ou 0, done}
const setT = v => { T = v; writeKey(TKEY, v); drawClock(); if (v) document.getElementById('f-log')?.scrollIntoView({block:'nearest', behavior:calm.matches ? 'auto' : 'smooth'}); };
const spent = t => t ? Math.max(0, Math.round(t.acc + (t.since ? (Date.now() - t.since) / 1000 : 0))) : 0;
const dur = s => { const m = Math.max(1, Math.round(s / 60)), h = Math.floor(m / 60); return h ? `${h}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}` : `${m} min`; };
const face2 = s => { const h = Math.floor(s / 3600), p = v => String(v).padStart(2, '0'); return (h ? h + ':' : '') + p(Math.floor(s / 60) % 60) + ':' + p(s % 60); };
// velocidade em páginas por segundo: primeiro a deste livro, senão a média de todos
function speed(b) {
  const sum = ss => { const o = ss.filter(s => s.secs >= 60 && s.pages > 0).reduce((o, s) => [o[0] + s.pages, o[1] + s.secs], [0, 0]); return o[1] >= 300 ? o[0] / o[1] : 0; };
  return sum(list('sessions').filter(s => s.book === b.id)) || sum(list('sessions'));
}
const timeLeft = b => { const v = speed(b), left = b.pages - b.page; return v && left > 0 ? `Faltam cerca de ${dur(left / v)} de leitura.` : ''; };
function drawClock() {
  const c = $('clock'), go = $('t-go'), b = S.books[ui.sel]; if (!c || !b) return; const mine = T?.book === b.id;
  if (go) go.hidden = mine || +$('l-page').value !== b.page; c.hidden = !mine; if (!mine) { c.innerHTML = ''; c.dataset.k = ''; const r = document.querySelector('.reg'); if (r) r.hidden = false; return; }
  document.querySelector('.reg').hidden = !T.done && +$('l-page').value === b.page;
  const k = T.done ? 'fim' : T.since ? 'corre' : 'pausa';
  if (c.dataset.k !== k) {
    c.dataset.k = k;
    c.innerHTML = T.done ? `<div><label class="mins">Você leu <input id="t-min" type="number" inputmode="numeric" min="1" max="1440" value="${Math.max(1, Math.round(spent(T) / 60))}"> min</label></div><button type="button" class="t" data-clock="drop">Descartar</button>`
      : `<div><p class="tick" id="tick" role="timer"></p><p class="soft">${T.since ? 'Lendo agora' : 'Em pausa'}</p></div><div class="links"><button type="button" class="t" data-clock="${T.since ? 'pause' : 'play'}">${T.since ? 'Pausar' : 'Continuar'}</button><button type="button" class="b p" data-clock="stop">Parei</button></div>`;
    if (move()) gsap.from(c, {y:14, opacity:0, duration:.4, ease:'power3.out', clearProps:'transform,opacity'});
  }
  if ($('tick')) $('tick').textContent = face2(spent(T));
}
setInterval(() => { if (T?.since && ui.tab === 'lendo' && document.visibilityState === 'visible') drawClock(); }, 1000);
document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && drawClock());
document.addEventListener('input', e => { if (e.target.id === 't-min' && T && +e.target.value >= 1) { T = {...T, acc:Math.min(1440, Math.floor(+e.target.value)) * 60}; writeKey(TKEY, T); } });
document.addEventListener('click', e => {
  const a = e.target.closest('[data-clock]')?.dataset.clock; if (!a) return;
  if (a === 'go') {
    const o = T && S.books[T.book]; if (o) return toast(`O tempo está correndo em ${o.title}.`, 'Ir para ele', () => { ui.sel = T.book; draw(); });
    setT({book:ui.sel, acc:0, since:Date.now()});
  } else if (!T) return;
  else if (a === 'pause') setT({...T, acc:spent(T), since:0});
  else if (a === 'play') setT({...T, since:Date.now()});
  else if (a === 'stop') { setT({...T, acc:spent(T), since:0, done:true}); mark($('l-page').value); }
  else if (a === 'drop') { const old = T; setT(null); mark($('l-page').value); toast('Tempo descartado', 'Desfazer', () => { setT(old); mark($('l-page').value); }); }
});

// ---------- lembrete de cópia: só quando há o que perder
const copyState = () => readKey(CKEY) || {at:0, n:0, later:0};
const changed = () => { const c = copyState(); writeKey(CKEY, {...c, n:c.n + 1}); };
function copied() { writeKey(CKEY, {at:Date.now(), n:0, later:0}); drawCopy(); }
function drawCopy() {
  const c = copyState(), days = c.at ? between(iso(new Date(c.at)), today()) : null, size = list('books').length + list('sessions').length + list('notes').length;
  const due = Date.now() > (c.later || 0) && size >= 5 && (c.at ? days >= 14 && c.n >= 5 : true), el = $('copy');
  if ($('copy-at')) $('copy-at').textContent = !c.at ? 'Você ainda não salvou nenhuma cópia.' : days <= 0 ? 'Última cópia salva hoje.' : `Última cópia: ${nice(iso(new Date(c.at)))}${c.n ? `, com ${pl(c.n, 'mudança', 'mudanças')} desde então` : ''}.`;
  if (!el) return; el.hidden = !due;
  if (due) el.querySelector('p').textContent = c.at ? `Faz ${days} dias que você não salva uma cópia da estante.` : 'Sua estante só existe neste celular. Salve uma cópia para não perder nada.';
}
document.addEventListener('click', e => { if (e.target.closest('[data-later]')) { writeKey(CKEY, {...copyState(), later:Date.now() + 3 * 864e5}); drawCopy(); } });

function logTo(b, to) {
  const before = {...b}, from = b.page, x0 = game().xp, spot = $('l-ok')?.getBoundingClientRect();
  if (to === from) return toast('Você já está nessa página.'); const t0 = T?.book === b.id ? T : null, secs = to > from ? Math.min(86400, spent(t0)) : 0;
  const nb = {...b, page:to, touched:Date.now()}; let sid = null;
  if (to >= b.pages) { nb.status = 'lido'; nb.finishedAt = today(); }
  if (!save('books', b.id, strip(nb))) return;
  if (to > from) { sid = uid(); save('sessions', sid, {book:b.id, date:today(), from, to, pages:to - from, ...(secs >= 30 && {secs}), at:Date.now()}); if (t0) { T = null; writeKey(TKEY, null); } }
  if ($('l-page')) { $('l-page').value = from; $('l-page').blur(); } fresh = sid;
  if (nb.status === 'lido') { celebrate(nb); draw(); return; }
  cache = null; const pq = scheds().find(x => x.b.id === b.id)?.s.days[today()], hit = pq && from < pq.to && to >= pq.to; draw(); if (to > from) coins(game().xp - x0, spot);
  toast(to > from ? `${pl(to - from, 'página', 'páginas')}${secs >= 30 ? ' em ' + dur(secs) : ' registrada' + (to - from > 1 ? 's' : '')}, +${game().xp - x0} pontos${hit ? '. Plano de hoje cumprido!' : ''}` : `Página corrigida para ${to}`, 'Desfazer', () => { save('books', b.id, strip(before)); if (sid) save('sessions', sid, null); if (t0 && !T) { T = t0; writeKey(TKEY, T); } draw(); });
}

// ---------- fim do livro: a capa na prateleira e o carimbo na ficha
let tl = null;
function celebrate(b) {
  ui.fin = b.id; ui.rate = b.rating || 0; $('ft').textContent = b.title; $('fsub').textContent = `${b.author ? b.author + ', ' : ''}${pl(b.pages, 'página', 'páginas')}`; $('fst').lastElementChild.textContent = seal(today());
  drawRate('f-rate'); unmount(); $('fbook').innerHTML = bookHTML(b); $('fbook').querySelector('.book').tabIndex = -1; $('fin').showModal(); mount($('fbook'), b, calm.matches ? -1 : 1).then(() => setTimeout(() => peel?.set(-1), 350));
  if (move()) tl = gsap.timeline({delay:1.15}).from('#fst', {scale:3, opacity:0, duration:.24, ease:'power4.in'}).fromTo('#fcard', {y:5}, {y:0, duration:.35, ease:'power3.out'});
}
$('fin').addEventListener('close', () => { tl?.progress(1).kill(); ui.fin = null; unmount(); drawStage(); });

