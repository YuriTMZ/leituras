function drawNow() {
  const b = S.books[ui.sel]; if (!ready) return; $('ficha').hidden = !b;
  if (!b) {
    const all = list('books'), next = all.some(x => x.status === 'quero');
    $('now').innerHTML = `<div class="empty"><h2>${all.length ? 'Nenhum livro em andamento' : 'Sua estante está vazia'}</h2><p class="soft">${next ? 'Escolha um da sua lista para começar.' : 'Busque pelo título: a capa, o autor e as páginas vêm junto.'}</p>${next ? '<button class="b p" data-a="queue">Ver o que quero ler</button>' : '<button class="b p" data-a="new">Adicionar livro</button>'}</div>`;
    return;
  }
  const ss = list('sessions').filter(s => s.book === b.id).sort((x, y) => y.at - x.at || y.date.localeCompare(x.date));
  $('now').innerHTML = `<div class="now"><h2>${esc(b.title)}</h2>${b.author ? `<p class="soft by">${esc(b.author)}</p>` : ''}
  <form id="f-log" novalidate><div class="pg"><button type="button" data-step="-1" aria-label="Uma página a menos"><svg class="i"><path d="M4 11h14"/></svg></button><div><label><span class="vh">Parei na página</span><input id="l-page" type="number" inputmode="numeric" min="0" max="${b.pages}" value="${b.page}" autocomplete="off"></label><span class="soft">de ${b.pages}</span></div><button type="button" data-step="1" aria-label="Uma página a mais"><svg class="i"><path d="M4 11h14M11 4v14"/></svg></button></div>
  <div id="rule"><input id="l-range" type="range" min="0" max="${b.pages}" value="${b.page}" aria-label="Arraste a lente até a página em que parou"></div>
  <div id="clock" hidden></div>
  <p id="pl-hint" hidden></p><div class="reg"><p id="l-d"></p><button type="button" class="b" id="t-go" data-clock="go">Começar a ler</button><button class="b p" id="l-ok">Registrar</button></div></form></div>`;
  $('ficha-in').innerHTML = `<table><caption>Ficha de leitura</caption><thead><tr><th scope="col">Data</th><th scope="col">De</th><th scope="col">Até</th><th scope="col">Lidas</th>${ss.some(s => s.secs) ? '<th scope="col">Tempo</th>' : ''}</tr></thead><tbody>${ss.slice(0, 12).map(s => `<tr><td><span class="stamp" ${s.id === fresh ? 'id="fresh"' : ''} style="rotate:${[...s.id].reduce((n, c) => n + c.charCodeAt(0), 0) % 5 - 2}deg">${seal(s.date)}</span></td><td>${s.from}</td><td>${s.to}</td><td>${s.pages}</td>${ss.some(s => s.secs) ? `<td>${s.secs ? dur(s.secs) : ''}</td>` : ''}</tr>`).join('') || '<tr><td colspan="4" class="soft">Cada leitura registrada entra aqui com a data.</td></tr>'}</tbody></table>
  <p class="soft" style="margin-top:14px">${todayLine()}</p><div class="links"><button class="t" data-a="note">Anotar trecho</button><button class="t" data-a="edit">Editar livro</button></div>`;
  rule.host(); mark(b.page);
  if (fresh && $('fresh')) { if (move()) gsap.from('#fresh', {scale:2.4, opacity:0, duration:.22, delay:.45, ease:'power4.in'}); if (peel && !calm.matches) { const p = peel; p.set(.62); setTimeout(() => peel === p && p.set(0), 520); } fresh = null; }
}
// o número, o marcador e o texto andam juntos
function mark(n, from) {
  const b = S.books[ui.sel]; if (!b || !$('l-page')) return; const r = $('l-range'), v = Math.max(0, Math.min(b.pages, Math.floor(+n) || 0)), d = v - b.page;
  if (from !== 'page') $('l-page').value = v; r.value = v; rule.set(v, b.pages, b.page);
  $('l-ok').hidden = !d; $('l-ok').textContent = v === b.pages ? 'Terminei o livro' : d < 0 ? 'Corrigir' : 'Registrar';
  $('l-d').textContent = !d ? 'Arraste a lente até onde parou.' : d > 0 ? pl(d, 'página', 'páginas') + ' desde a última vez' : `Voltar para a página ${v}`;
  $('l-d').classList.toggle('soft', !d); drawClock();
}
function drawList() {
  const all = list('books'), n = k => all.filter(b => b.status === k).length;
  $('chips').innerHTML = [['todos', 'Todos', all.length], ...Object.entries(STATUS).map(([k, v]) => [k, v, n(k)])].map(([k, v, c]) => `<button data-f="${k}" aria-pressed="${ui.filter === k}">${v} ${c}</button>`).join('');
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), q = norm(ui.q.trim());
  const by = {rec:(a, b) => (b.touched || 0) - (a.touched || 0), tit:(a, b) => a.title.localeCompare(b.title, 'pt-BR'), due:(a, b) => (a.due || '9').localeCompare(b.due || '9'), pag:(a, b) => a.pages - b.pages}[ui.sort];
  const r = all.filter(b => (ui.filter === 'todos' || b.status === ui.filter) && (!q || norm(b.title + ' ' + b.author + ' ' + b.subject).includes(q))).sort(by);
  const foot = b => b.status === 'lido' ? (b.rating ? stars(b.rating) : 'Lido') : b.status === 'quero' ? (b.due ? 'até ' + nice(b.due) : b.pages + ' p.') : pct(b) + '%', n3 = innerWidth < 600 ? 3 : innerWidth < 900 ? 5 : 7;
  const cards = r.map(b => `<button class="bk" data-open="${esc(b.id)}" aria-label="${esc(b.title)}, ${STATUS[b.status]}${b.rating ? ', nota ' + b.rating : ''}">${cover(b)}<span>${foot(b)}</span></button>`).join('');
  $('list').innerHTML = cards && `<div class="grid" style="--n:${n3}">${cards}${'<span class="fill"></span>'.repeat((n3 - r.length % n3) % n3)}</div>` || `<div class="empty wrap"><h2>${all.length ? 'Nada encontrado' : 'Nenhum livro ainda'}</h2><p class="soft">${all.length ? 'Tente outra palavra ou outra situação.' : 'Comece pelo que você está lendo agora.'}</p>${all.length ? '' : '<button class="b p" data-a="new">Adicionar livro</button>'}</div>`;
}
const options = (first, sel) => (first ? `<option value="">${first}</option>` : '') + list('books').sort((a, b) => a.title.localeCompare(b.title, 'pt-BR')).map(b => `<option value="${esc(b.id)}" ${b.id === sel ? 'selected' : ''}>${esc(b.title)}</option>`).join('');
function drawNotes() {
  $('nb').innerHTML = options('Todos', ui.nb); const q = ui.nq.trim().toLowerCase(), all = list('notes');
  const r = all.filter(n => (!ui.nb || n.book === ui.nb) && (!q || n.text.toLowerCase().includes(q))).sort((a, b) => b.at - a.at);
  $('notes').innerHTML = r.map(n => `<article class="note"><span class="soft">${n.page ? 'p. ' + n.page : ''}</span><div><blockquote>${esc(n.text)}</blockquote><p class="soft">${esc(S.books[n.book]?.title || 'Livro excluído')}</p><div class="links"><button class="t" data-copy="${esc(n.id)}">Copiar</button><button class="t" data-note="${esc(n.id)}">Editar</button></div></div></article>`).join('') || `<div class="empty"><h2>${all.length ? 'Nada encontrado' : 'Nenhuma anotação ainda'}</h2><p class="soft">${all.length ? 'Tente outra palavra ou outro livro.' : 'Guarde trechos e ideias com o número da página para achar depois.'}</p></div>`;
}
function drawGoals() {
  const y = today().slice(0, 4), done = list('books').filter(b => b.status === 'lido' && (b.finishedAt || '').startsWith(y)), g = S.goals.yearly;
  const ss = list('sessions').filter(s => s.date.startsWith(y)), tot = ss.reduce((n, s) => n + s.pages, 0), m = +today().slice(5, 7);
  const months = [...Array(m)].map((_, i) => [new Date(+y, i, 1).toLocaleDateString('pt-BR', {month:'long'}), ss.reduce((n, s) => n + (+s.date.slice(5, 7) === i + 1 ? s.pages : 0), 0)]).filter((x, i, a) => a.slice(0, i + 1).some(k => k[1]));
  const sub = {}; done.forEach(b => { const k = b.subject || 'Sem assunto'; sub[k] = (sub[k] || 0) + 1; });
  const bars = rows => { const t = Math.max(1, ...rows.map(r => r[1])); return rows.map(([k, v]) => `<div class="hb"><span>${esc(k)}</span><s style="width:${v / t * 100}%"></s><b>${v.toLocaleString('pt-BR')}</b></div>`).join(''); };
  $('metas').innerHTML = `<div class="blk" style="padding-top:4px"><p class="big">${pl(done.length, 'livro lido', 'livros lidos')}<br>em ${y}</p><p class="soft">${done.length >= g ? `A meta era ${g}.` : `Faltam ${g - done.length} para a meta de ${g}.`} ${tot ? pl(tot, 'página registrada', 'páginas registradas') + ' no ano.' : ''}${(h => h >= 60 ? ` São ${dur(h)} de leitura cronometrada.` : '')(ss.reduce((n, s) => n + (s.secs || 0), 0))}</p>${done.length ? `<div class="yr">${done.map(cover).join('')}</div>` : ''}</div>${tot ? weekHTML() : ''}${tot && months.length > 1 ? `<div class="blk"><h2>Páginas por mês</h2>${bars(months)}</div>` : ''}${Object.keys(sub).length > 1 ? `<div class="blk"><h2>Lidos por assunto</h2>${bars(Object.entries(sub).sort((a, b) => b[1] - a[1]))}</div>` : ''}`;
  for (const [i, k] of [['gd', 'daily'], ['gy', 'yearly']]) if (document.activeElement !== $(i) && !$(i).dataset.dirty) $(i).value = S.goals[k];
}
function draw() {
  const e = $('l-page'), b = S.books[ui.sel], keep = e && b && ui.shown === b.id && e.value !== '' && +e.value !== ui.at ? e.value : null, f = document.activeElement?.id;
  drawStage(); drawNow(); drawList(); drawNotes(); drawGoals(); drawCopy(); drawGame(); drawPlan(); ui.shown = ui.sel; ui.at = S.books[ui.sel]?.page;
  if (keep !== null && ui.shown === b.id) mark(keep); if (f === 'l-page') $('l-page')?.focus({preventScroll:true});
}
function tab(t) {
  const from = ui.tab; ui.tab = t; document.querySelector('nav div').style.setProperty('--i', TABS.indexOf(t)); for (const k of TABS) $('v-' + k).hidden = k !== t;
  document.querySelectorAll('nav button').forEach(b => b.dataset.t === t ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  scrollTo(0, 0); if (ready && t === 'lendo') { drawStage(); rule.first = true; rule.draw(); }
  if (ready && from !== t) enter(t, from);
}

