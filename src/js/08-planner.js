// ---------- planner: o plano guarda só os dias e o destino; as páginas de cada dia são contadas de novo a partir de onde você está
const WD = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'], WO = [1, 2, 3, 4, 5, 6, 0];
let pday = today(), form = null, cache = null, wasToday = today();
const weekOf = s => plus(s, -((day(s).getDay() + 6) % 7));
const planOf = id => list('plans').find(p => p.kind === 'book' && p.book === id);
const live = p => { const b = S.books[p.book]; return b && (b.status === 'lendo' || b.status === 'quero' || b.status === 'lido' && b.finishedAt === today()); };
function sched(p, b) {
  const t = today(), td = list('sessions').filter(s => s.book === b.id && s.date === t), p0 = Math.min(b.page, ...td.map(s => s.from)), days = {}, on = d => p.days.includes(day(d).getDay()); let d = p.start > t ? p.start : t, prev = p0, end = '', n = 0;
  const put = (d, to) => { if (to > prev) { days[d] = {from:prev, to}; n++; } prev = Math.max(prev, to); if (prev >= b.pages && !end) end = d; };
  if (p.mode === 'date') {
    const ds = []; for (let i = 0; d <= p.until && i < 1500; i++, d = plus(d, 1)) if (on(d)) ds.push(d);
    if (ds[0] === t) { put(t, p0 + Math.ceil((b.pages - p0) / ds.length)); ds.shift(); } prev = Math.max(prev, b.page); const a = prev; ds.forEach((d, i) => put(d, a + Math.round((b.pages - a) * (i + 1) / ds.length)));
  } else for (let i = 0; i < 4000 && prev < b.pages; i++, d = plus(d, 1)) { if (on(d)) put(d, Math.min(b.pages, prev + p.per)); if (d === t) prev = Math.max(prev, b.page); }
  const future = Object.keys(days).filter(k => k > t), x = days[future[0] || t]; return {days, end, n, late:prev < b.pages, each:x ? x.to - x.from : 0, p0};
}
const scheds = () => cache ??= list('plans').filter(p => p.kind === 'book' && live(p)).map(p => ({p, b:S.books[p.book], s:sched(p, S.books[p.book])}));
// tudo o que cabe em um dia: planejado, lido e tarefas
function dayOf(d) {
  const t = today(), read = {}; list('sessions').forEach(s => { if (s.date === d && S.books[s.book]) { const r = read[s.book] ??= {from:s.from, to:s.to, pages:0}; r.from = Math.min(r.from, s.from); r.to = Math.max(r.to, s.to); r.pages += s.pages; } }); const rows = [];
  if (d >= t) for (const {b, s} of scheds()) { const x = s.days[d]; if (!x) continue; const got = d === t ? Math.max(0, b.page - x.from) : 0; rows.push({b, ...x, need:x.to - x.from, got, state:b.page >= x.to && d === t ? 'done' : 'todo'}); if (d === t) delete read[b.id]; }
  for (const [id, r] of Object.entries(read)) rows.push({b:S.books[id], from:r.from, to:r.to, need:r.pages, got:r.pages, state:'read'});
  if (d < t) for (const {p, b} of scheds()) if (d >= p.start && p.days.includes(day(d).getDay()) && !read[b.id]) rows.push({b, need:0, got:0, state:'miss'});
  const tasks = list('plans').filter(p => p.kind === 'task' && (p.date === d || d === t && p.date < t && (!p.done || p.doneAt === t))).sort((a, b) => a.date.localeCompare(b.date) || a.at - b.at);
  return {rows, tasks, need:rows.reduce((n, r) => n + r.need, 0), got:rows.reduce((n, r) => n + Math.min(r.need, r.got), 0), done:rows.length + tasks.length > 0 && rows.every(r => r.state === 'done' || r.state === 'read') && tasks.every(k => k.done)};
}
const secsFor = (b, n) => { const v = speed(b); return v ? n / v : 0; };
const daysText = a => a.length === 7 ? 'todos os dias' : WO.filter(i => a.includes(i)).map(i => WD[i].slice(0, 3)).join(', ').replace(/, ([^,]*)$/, ' e $1');
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
function drawPlan() {
  cache = null; if (!ready) return; const t = today(); if (wasToday !== t) { if (pday === wasToday) pday = t; wasToday = t; }
  const m = weekOf(pday), ds = [...Array(7)].map((_, i) => plus(m, i)), info = ds.map(dayOf), top = Math.max(20, ...info.map(x => x.need)), e = ds[6], d1 = day(m), d2 = day(e), mon = d => d.toLocaleDateString('pt-BR', {month:'long'});
  $('wk-t').textContent = d1.getMonth() === d2.getMonth() ? `${d1.getDate()} a ${d2.getDate()} de ${mon(d2)}` : `${d1.getDate()} de ${mon(d1).slice(0, 3)} a ${d2.getDate()} de ${mon(d2).slice(0, 3)}`; $('wk-now').hidden = ds.includes(t) && pday === t;
  $('week').innerHTML = ds.map((d, i) => { const x = info[i], g = day(d), k = x.need ? Math.max(12, x.need / top * 100) : 0; return `<button data-day="${d}" aria-pressed="${d === pday}" class="${d === t ? 'now1 ' : ''}${x.done ? 'ok' : ''}" aria-label="${WD[g.getDay()]}, ${g.getDate()}: ${x.need ? pl(x.need, 'página', 'páginas') : 'sem páginas'}${x.tasks.length ? ', ' + pl(x.tasks.length, 'tarefa', 'tarefas') : ''}${x.done ? ', cumprido' : ''}"><small>${WD[g.getDay()].slice(0, 3)}</small><b>${g.getDate()}</b><span class="load"><i style="height:${k}%"><u style="height:${x.need ? x.got / x.need * 100 : 0}%"></u></i></span><em>${x.need || ''}</em>${x.tasks.length ? `<s class="${x.tasks.every(k => k.done) ? 'on' : ''}"></s>` : '<s hidden></s>'}</button>`; }).join('');
  const x = dayOf(pday), left = x.rows.filter(r => r.state === 'todo'), sec = left.reduce((n, r) => n + secsFor(r.b, r.need - r.got), 0), n = left.reduce((n, r) => n + r.need - r.got, 0), g = day(pday), diff = between(t, pday), name = diff === 0 ? 'Hoje' : diff === 1 ? 'Amanhã' : diff === -1 ? 'Ontem' : WD[g.getDay()][0].toUpperCase() + WD[g.getDay()].slice(1);
  $('pd-h').textContent = name; $('pd-s').textContent = x.done && diff === 0 ? 'Tudo cumprido.' : n ? `${diff ? pl(n, 'página', 'páginas') : `Falta${n > 1 ? 'm' : ''} ${pl(n, 'página', 'páginas')}`}${sec ? `, cerca de ${dur(sec)}` : ''}` : diff < 0 ? (x.need ? pl(x.need, 'página lida', 'páginas lidas') : 'Nada registrado') : x.rows.length ? 'Leitura cumprida.' : 'Dia livre';
  $('pd').innerHTML = x.rows.map(r => `<div class="pr ${r.state}"><button class="pc" data-open="${esc(r.b.id)}" aria-label="Ver ${esc(r.b.title)}">${cover(r.b)}</button><div><p>${esc(r.b.title)}</p><p class="soft">${r.state === 'miss' ? 'Não lido. As páginas foram para os próximos dias.' : r.state === 'read' ? `${pl(r.need, 'página lida', 'páginas lidas')}` : `Da página ${r.from} à ${r.to}`}</p>${diff === 0 && r.state === 'todo' && r.got ? `<span class="xpb"><i style="width:${r.got / r.need * 100}%"></i></span>` : ''}</div>${r.state === 'done' || r.state === 'read' ? `<span class="ck on">${TICK}</span>` : diff === 0 && r.state === 'todo' ? `<button class="b p" data-read="${esc(r.b.id)}" aria-label="Ler ${esc(r.b.title)}">Ler</button>` : ''}</div>`).join('')
    + x.tasks.map(k => `<div class="pr task${k.done ? ' done' : ''}"><button class="ck${k.done ? ' on' : ''}" data-tk="${esc(k.id)}" role="checkbox" aria-checked="${!!k.done}" aria-label="${esc(k.text)}">${TICK}</button><div><p>${esc(k.text)}</p>${k.date < pday ? `<p class="soft">Ficou de ${nice(k.date)}</p>` : ''}</div><button class="xx" data-rm="${esc(k.id)}" aria-label="Apagar ${esc(k.text)}"><svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg></button></div>`).join('') || '';
  const all = scheds().filter(x => x.b.status !== 'lido'), has = list('books').some(b => b.status !== 'lido');
  $('plans').innerHTML = (all.length ? '<h2>Seus planos</h2>' : '') + all.map(({p, b, s}) => `<button class="card pn" data-plan="${esc(b.id)}">${cover(b)}<span><b>${esc(b.title)}</b><span class="${s.late ? 'bad' : ''}">${s.late ? `O prazo ${p.until < t ? 'passou' : 'não cabe nos dias escolhidos'}. Toque para refazer.` : `Termina em ${nice(s.end || t)}`}</span><span class="soft">${s.late ? pl(b.pages - b.page, 'página restante', 'páginas restantes') : pl(s.each, 'página', 'páginas') + ' por dia'}, ${daysText(p.days)}</span><span class="xpb"><i style="width:${pct(b)}%"></i></span></span></button>`).join('')
    + (all.length ? '' : `<div class="card none"><h2>Planeje um livro</h2><p class="soft">${has ? 'Escolha os dias em que você lê e até quando quer terminar. As páginas de cada dia saem prontas e se ajustam se você atrasar.' : 'Primeiro coloque um livro na estante. Depois eu divido as páginas pelos seus dias.'}</p><button class="b p" ${has ? 'data-a="plan"' : 'data-a="new"'}>${has ? 'Criar plano' : 'Adicionar livro'}</button></div>`);
  const mine = scheds().find(x => x.b.id === ui.sel), q = mine?.s.days[t]; const h = $('pl-hint'); if (h) { h.hidden = !q; if (q) h.innerHTML = mine.b.page >= q.to ? 'Plano de hoje cumprido' : `Plano de hoje: até a página <b>${q.to}</b>`; }
}
function goDay(d) {
  const dir = Math.sign(between(pday, d)), wk = weekOf(d) !== weekOf(pday); if (!dir) return; pday = d; drawPlan(); if (!move()) return;
  if (wk) gsap.from('#week button', {x:34 * dir, opacity:0, duration:.4, stagger:.025 * dir, ease:'power3.out', clearProps:'transform,opacity'}); gsap.from('#pd-top,#pd .pr', {x:40 * dir, opacity:0, duration:.42, stagger:.05, ease:'power3.out', clearProps:'transform,opacity'});
}
// ---------- criar ou mudar um plano
function openPlan(id) {
  const bs = list('books').filter(b => b.status === 'lendo' || b.status === 'quero' || b.status === 'parei').sort((a, b) => (a.status !== 'lendo') - (b.status !== 'lendo') || a.title.localeCompare(b.title, 'pt-BR'));
  if (!bs.length) return toast('Adicione um livro antes de planejar.', 'Adicionar', () => openBook()); const pick = id || bs.find(b => b.id === ui.sel && !planOf(b.id))?.id || bs.find(b => !planOf(b.id))?.id || bs[0].id;
  $('p-book').innerHTML = bs.map(b => `<option value="${esc(b.id)}">${esc(b.title)}</option>`).join(''); $('p-book').value = pick; fillPlan(); $('d-plan').showModal();
}
function fillPlan() {
  const b = S.books[$('p-book').value], p = planOf(b.id), t = today(); form = {days:p ? [...p.days] : [1, 2, 3, 4, 5], mode:p?.mode || 'date'}; $('p-t').textContent = p ? 'Mudar plano' : 'Novo plano'; $('p-del').hidden = !p; $('p-err').hidden = true;
  $('p-start').min = $('p-until').min = t; $('p-start').value = p && p.start > t ? p.start : t; $('p-until').value = p?.until >= t ? p.until : b.due >= t ? b.due : plus(t, 29); $('p-per').value = p?.per || S.goals.daily; planForm();
}
function planForm() {
  $('p-days').innerHTML = WO.map(i => `<button type="button" data-wd="${i}" aria-pressed="${form.days.includes(i)}" aria-label="${WD[i]}">${WD[i][0].toUpperCase()}</button>`).join(''); document.querySelectorAll('[data-pm]').forEach(b => b.setAttribute('aria-pressed', b.dataset.pm === form.mode)); $('p-l1').hidden = form.mode !== 'date'; $('p-l2').hidden = form.mode === 'date'; preplan();
}
const readForm = () => ({kind:'book', book:$('p-book').value, days:[...form.days].sort(), mode:form.mode, until:$('p-until').value, per:Math.floor(+$('p-per').value) || 0, start:$('p-start').value || today()});
const badPlan = p => !p.days.length ? 'Escolha pelo menos um dia.' : p.mode === 'date' && !p.until ? 'Escolha até quando quer terminar.' : p.mode === 'date' && (p.until < today() || p.until < p.start) ? 'A data final precisa vir depois do começo.' : p.mode === 'pages' && p.per < 1 ? 'Informe quantas páginas por dia.' : '';
function preplan() {
  const p = readForm(), b = S.books[p.book], err = badPlan(p); $('p-err').hidden = true; if (err) return void ($('p-pre').innerHTML = `<p class="soft">${err}</p>`); const s = sched(p, b); if (s.late) return void ($('p-pre').innerHTML = '<p class="soft">Nenhum dos dias escolhidos cai nesse período.</p>');
  const most = Math.max(0, ...Object.values(s.days).map(x => x.to - x.from)), sec = secsFor(b, most); $('p-pre').innerHTML = `<p class="big">${pl(most, 'página', 'páginas')}</p><p>por dia de leitura${sec ? `, cerca de ${dur(sec)}` : ''}</p><p class="soft">${pl(s.n, 'dia', 'dias')} de leitura. Termina em ${nice(s.end || today()).replace(/\.$/, '')}.</p>`;
}
$('f-plan').addEventListener('input', e => e.target.id === 'p-book' ? fillPlan() : preplan());
$('f-plan').addEventListener('submit', e => {
  e.preventDefault(); const p = readForm(), old = planOf(p.book), err = badPlan(p) || (sched(p, S.books[p.book]).late ? 'Nenhum dos dias escolhidos cai nesse período.' : ''); if (err) { $('p-err').textContent = err; $('p-err').hidden = false; return; }
  const b = S.books[p.book]; if (!save('plans', old?.id || uid(), {...p, at:old?.at || Date.now()})) return; if (b.status === 'parei') save('books', b.id, {...strip(b), status:'lendo', touched:Date.now()}); $('d-plan').close(); draw(); toast(old ? 'Plano atualizado' : 'Plano criado'); if (ui.tab === 'plano') { rise('#pd .pr', {y:22}); loads(); }
});
$('p-del').addEventListener('click', () => { const p = planOf($('p-book').value); if (!p || !save('plans', p.id, null)) return; $('d-plan').close(); draw(); toast('Plano excluído', 'Desfazer', () => { save('plans', p.id, strip(p)); draw(); }); });
$('f-task').addEventListener('submit', e => { e.preventDefault(); const text = $('k-t').value.trim(); if (!text) return $('k-t').focus(); if (!save('plans', uid(), {kind:'task', date:pday, text, done:false, at:Date.now()})) return; $('k-t').value = ''; drawPlan(); const n = document.querySelector('#pd .pr:last-child'); if (n && move()) gsap.from(n, {y:24, scale:.94, opacity:0, duration:.4, ease:'back.out(1.6)', clearProps:'transform,opacity'}); });
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
  if (d.day) { goDay(d.day); document.querySelector(`#week [data-day="${d.day}"]`)?.focus({preventScroll:true}); }
  else if (d.wk) goDay(plus(pday, 7 * d.wk)); else if (t.id === 'wk-now') goDay(today());
  else if (d.a === 'plan') openPlan(); else if (d.plan) { $('d-det').close(); openPlan(d.plan); }
  else if (d.wd) { const i = +d.wd; form.days = form.days.includes(i) ? form.days.filter(x => x !== i) : [...form.days, i]; planForm(); $('p-days').querySelector(`[data-wd="${i}"]`).focus(); }
  else if (d.pm) { form.mode = d.pm; planForm(); }
  else if (d.read) { const b = S.books[d.read]; if (b.status !== 'lendo') save('books', b.id, {...strip(b), status:'lendo', startedAt:b.startedAt || today(), touched:Date.now()}); ui.sel = b.id; draw(); goTab('lendo'); }
  else if (d.tk) { const k = S.plans[d.tk]; if (!save('plans', k.id, {...strip(k), done:!k.done, doneAt:k.done ? '' : today()})) return; const on = !k.done; drawPlan(); const n = document.querySelector(`[data-tk="${d.tk}"]`); n?.focus({preventScroll:true}); if (on) play([740, 990]); if (on && n && move()) { gsap.from(n, {scale:.6, duration:.45, ease:'back.out(3)', clearProps:'transform'}); gsap.from(n.querySelector('path'), {strokeDashoffset:1, duration:.3, ease:'power2.out', clearProps:'strokeDashoffset'}); } }
  else if (d.rm) { const k = S.plans[d.rm]; if (!save('plans', k.id, null)) return; drawPlan(); toast('Tarefa apagada', 'Desfazer', () => { save('plans', k.id, strip(k)); drawPlan(); }); }
});
const loads = () => { if (move()) gsap.from('#week .load i', {scaleY:0, transformOrigin:'50% 100%', duration:.6, stagger:.04, ease:'power3.out', clearProps:'transform'}); };
// passar o dedo na semana troca de semana
{ let x = null; $('week').addEventListener('pointerdown', e => x = e.clientX); $('week').addEventListener('pointercancel', () => x = null); addEventListener('pointerup', e => { if (x === null) return; const dx = e.clientX - x; x = null; if (Math.abs(dx) > 48) { addEventListener('click', ev => { ev.stopPropagation(); ev.preventDefault(); }, {capture:true, once:true}); setTimeout(() => dispatchEvent(new Event('click')), 30); goDay(plus(pday, dx < 0 ? 7 : -7)); } }); }
document.addEventListener('visibilitychange', () => { if (!document.hidden && ready && wasToday !== today()) draw(); });

