// ---------- catálogos públicos: Apple Books Brasil, Open Library e BrasilAPI
let assets = null, canSearch = true, found = [], shots = [], stop = null, busy = false, wait;
const plain = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const tx = (v, n) => String(v ?? '').trim().slice(0, n);
async function get(u, signal) { const r = await fetch(u, {signal:AbortSignal.any ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : signal}); if (!r.ok) throw Error(r.status); return r.json(); }
const olImg = (id, s) => `https://covers.openlibrary.org/b/id/${+id}-${s}.jpg?default=false`;
async function apple(q, sig) {
  const r = await get(`https://itunes.apple.com/search?country=br&media=ebook&limit=12&term=${encodeURIComponent(q)}`, sig);
  return (r.results || []).filter(b => b.trackName && b.artworkUrl100).map(b => ({title:tx(b.trackName, 200), author:tx(b.artistName, 120), pages:0, year:tx(b.releaseDate, 4), subject:tx((b.genres || []).find(g => g !== 'Livros'), 60), small:b.artworkUrl100.replace(/\d+x\d+bb/, '200x200bb'), big:b.artworkUrl100.replace(/\d+x\d+bb/, '600x600bb')}));
}
async function library(q, sig) {
  const r = await get(`https://openlibrary.org/search.json?limit=8&lang=pt&fields=key,title,author_name,cover_i,number_of_pages_median,editions,editions.title,editions.cover_i&q=${encodeURIComponent(q)}`, sig);
  return (r.docs || []).map(d => { const e = d.editions?.docs?.[0] || {}, c = e.cover_i || d.cover_i; return {work:d.key, title:tx(e.title || d.title, 200), author:tx(d.author_name?.[0], 120), pages:d.number_of_pages_median || 0, year:'', subject:'', small:c > 0 ? olImg(c, 'M') : '', big:c > 0 ? olImg(c, 'L') : ''}; });
}
const same = (a, b) => { const x = plain(a.title), y = plain(b.title), u = plain(a.author).split(' ').pop(), v = plain(b.author); return (x === y || x.startsWith(y + ' ') || y.startsWith(x + ' ')) && (!u || !v || v.includes(u)); };
async function look(q, sig) {
  const isbn = q.replace(/[\s-]/g, ''), code = /^(\d{9}[\dXx]|\d{13})$/.test(isbn) ? isbn : '';
  if (!code) {
    const [p, l] = await Promise.allSettled([apple(q, sig), library(q, sig)]); if (p.status === 'rejected' && l.status === 'rejected') throw p.reason;
    const A = p.value || [], L = l.value || [], out = [];
    for (const b of [...A, ...L]) { if (out.some(o => plain(o.title) === plain(b.title) && same(o, b))) continue; const m = L.find(x => same(x, b)); out.push({...b, pages:b.pages || m?.pages || 0, work:b.work || m?.work}); }
    const w = plain(q).split(' '), score = b => w.filter(k => (plain(b.title) + ' ' + plain(b.author)).includes(k)).length / w.length + (b.big ? .3 : 0) + (plain(b.title) === plain(q) ? .5 : 0);
    return out.map(b => [score(b), b]).sort((a, b) => b[0] - a[0]).map(x => x[1]).slice(0, 8);
  }
  const [l, r] = await Promise.allSettled([library(code, sig), get('https://brasilapi.com.br/api/isbn/v1/' + code, sig)]), L = l.value || [], b = r.value;
  if (l.status === 'rejected' && r.status === 'rejected' && !/^4/.test(r.reason?.message)) throw l.reason;
  const base = b?.title ? {title:tx(b.title === b.title.toUpperCase() ? b.title[0] + b.title.slice(1).toLowerCase() : b.title, 200), author:tx(b.authors?.[0], 120) || L[0]?.author || '', pages:b.page_count || L[0]?.pages || 0, year:tx(b.year, 4), subject:tx(b.subjects?.[0], 60), work:L[0]?.work, small:okImg(b.cover_url) ? b.cover_url : L[0]?.small || '', big:okImg(b.cover_url) ? b.cover_url : L[0]?.big || ''} : L[0];
  if (!base) return [];
  if (!base.big) { const m = (await apple(base.title + ' ' + base.author, sig).catch(() => [])).find(x => same(x, base)); if (m) { base.small = m.small; base.big = m.big; } }
  return [base];
}
async function search() {
  clearTimeout(wait); const q = $('s-q').value.trim(); if (!q) return $('s-q').focus();
  stop?.abort(); const me = stop = new AbortController(), out = $('s-out'); out.innerHTML = '<p class="soft">Procurando…</p><div class="wait"><i></i></div>';
  try {
    found = await look(q, me.signal); if (stop !== me) return;
    out.innerHTML = found.length ? found.map((b, i) => `<button type="button" data-pick="${i}">${thumb(b)}<span><b>${esc(b.title)}</b><span>${esc(b.author)}</span><small>${[b.year, b.pages ? 'cerca de ' + pl(b.pages, 'página', 'páginas') : ''].filter(Boolean).map(esc).join(' · ')}</small></span></button>`).join('') : '<p>Não achei esse livro nos catálogos. Tente só o título ou o ISBN, ou preencha à mão.</p>'; rise('#s-out button', {y:18});
  } catch { if (stop === me && !me.signal.aborted) out.innerHTML = '<p class="err">Não consegui falar com os catálogos. Confira a internet e abra o app no navegador, fora da prévia do Claude.</p>'; }
}
const thumb = b => b.small ? `<span class="cv"><img src="${esc(b.small)}" alt="" data-th></span>` : none({title:''});
$('s-q').addEventListener('input', e => { clearTimeout(wait); if (e.target.value.trim().length > 2) wait = setTimeout(search, 700); });
function pick(b) {
  showFields(); $('b-title').value = b.title; $('b-author').value = b.author; $('b-pages').value = b.pages || ''; $('b-subject').value = b.subject; ui.cover = b.big; preview();
  $('b-cmsg').textContent = 'Confira o total de páginas da sua edição.'; $('d-book').scrollTop = 0; covers(b);
}
// todas as capas do mesmo livro, para escolher a edição certa
async function covers(b) {
  const box = $('b-strip'), t = $('b-title').value.trim(), au = $('b-author').value.trim(), msg = $('b-cmsg'); if (!t) { msg.textContent = 'Escreva o título para buscar a capa.'; return $('b-title').focus(); }
  stop?.abort(); const me = stop = new AbortController(), ref = {title:t, author:au}, asked = !b; if (asked) msg.textContent = 'Procurando capas…';
  const [p, l] = await Promise.allSettled([apple(t + ' ' + au, me.signal), library(t + ' ' + au, me.signal)]), L = (l.value || []).filter(x => same(x, ref)), work = b?.work || L[0]?.work;
  const ed = /^\/works\/OL\d+W$/.test(work || '') ? (await get(`https://openlibrary.org${work}/editions.json?limit=200`, me.signal).catch(() => ({}))).entries || [] : [];
  if (stop !== me || !$('d-book').open) return;
  const pt = e => e.languages?.some(x => x.key === '/languages/por') ? 0 : 1, all = [...(b?.big ? [b] : ui.cover ? [{small:ui.cover, big:ui.cover}] : []), ...(p.value || []).filter(x => same(x, ref)), ...L.filter(x => x.big), ...ed.filter(e => e.covers?.[0] > 0).sort((x, y) => pt(x) - pt(y)).map(e => ({small:olImg(e.covers[0], 'M'), big:olImg(e.covers[0], 'L'), pages:e.number_of_pages}))];
  shots = all.filter((x, i) => all.findIndex(y => y.big === x.big) === i).slice(0, 30); box.hidden = shots.length < 1 || (!asked && shots.length < 2);
  box.innerHTML = shots.map((x, i) => `<button type="button" data-shot="${i}" aria-label="Capa ${i + 1}">${thumb(x)}</button>`).join(''); rise('#b-strip button', {y:0, x:30});
  const n = b?.pages || L.find(x => x.pages)?.pages; if (!$('b-pages').value && n) $('b-pages').value = n;
  if (asked && !ui.cover && shots[0]) ui.cover = shots[0].big; preview();
  msg.textContent = shots.length > 1 ? 'Escolha a capa da sua edição e confira o total de páginas.' : shots.length ? 'Confira o total de páginas da sua edição.' : p.status === 'rejected' && l.status === 'rejected' ? 'Não consegui falar com os catálogos. Confira a internet.' : 'Nenhum catálogo tem essa capa. Você pode usar uma foto do livro.';
}

// ---------- capa: reduz a imagem, guarda e usa a cor dela na lombada
async function setCover(file) {
  if (!assets || busy || !file) return; const msg = $('b-cmsg'), owner = ui.edit; busy = true; msg.textContent = 'Carregando a capa…';
  try {
    const url = URL.createObjectURL(file), im = new Image(); im.src = url; await im.decode().finally(() => URL.revokeObjectURL(url));
    const k = Math.min(1, 360 / im.naturalWidth, 560 / im.naturalHeight), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
    const x = c.getContext('2d', {willReadFrequently:true}); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .85)), up = await assets.upload(blob);
    if (!$('d-book').open || ui.edit !== owner) return; stop?.abort();
    ui.cover = up.id; ui.hex = ''; preview(); msg.textContent = 'Capa pronta. Toque em Salvar livro.';
  } catch (e) { msg.textContent = e?.code === 'unsupported_type' ? e.message : 'Não consegui usar essa imagem. Tente uma foto ou um arquivo JPG ou PNG.'; }
  finally { busy = false; $('b-file').value = ''; }
}
$('b-file').addEventListener('change', e => setCover(e.target.files[0]));
$('d-book').addEventListener('paste', e => { const f = [...e.clipboardData.files].find(f => f.type.startsWith('image/')); if (f && !$('b-fields').hidden) { e.preventDefault(); setCover(f); } });
$('d-book').addEventListener('close', () => stop?.abort());

function openDet(id) {
  const b = S.books[id], ns = list('notes').filter(n => n.book === id).sort((a, c) => (a.page || 0) - (c.page || 0)), ss = list('sessions').filter(s => s.book === id), days = new Set(ss.map(s => s.date)).size;
  $('det').innerHTML = `<header><h2 id="dt">${STATUS[b.status]}</h2><button type="button" class="t" data-a="close">Fechar</button></header>
  <div class="hero">${cover(b)}<div><h2>${esc(b.title)}</h2><p>${esc(b.author)}</p><p class="soft">${[b.subject && esc(b.subject), b.status === 'quero' ? pl(b.pages, 'página', 'páginas') : `página ${b.page} de ${b.pages}`].filter(Boolean).join(', ')}</p>${b.rating ? `<p class="bad">${stars(b.rating)}</p>` : ''}</div></div>
  ${b.status === 'lido' && b.finishedAt ? `<p><span class="stamp" style="font-size:22px;rotate:-2deg">Lido ${seal(b.finishedAt)}</span></p>` : ''}${b.status === 'lendo' ? `<p>${esc(outlook(b))}</p>` : ''}${days ? `<p class="soft">${pl(ss.reduce((n, s) => n + s.pages, 0), 'página registrada', 'páginas registradas')} em ${pl(days, 'dia', 'dias')} de leitura.</p>` : ''}
  <div class="foot">${b.status === 'lido' ? '' : `<button class="b p" data-start="${esc(id)}">${{quero:'Começar a ler', parei:'Retomar leitura', lendo:'Registrar páginas'}[b.status]}</button>`}<button class="t" data-jot="${esc(id)}">Anotar</button>${b.status === 'lido' ? '' : `<button class="t" data-plan="${esc(id)}">Planejar</button>`}<button class="t" data-edit="${esc(id)}">Editar</button></div>
  ${ns.length ? '<div class="ns">' + ns.map(n => `<article class="note"><span class="soft">${n.page ? 'p. ' + n.page : ''}</span><div><blockquote>${esc(n.text)}</blockquote><div class="links"><button class="t" data-note="${esc(n.id)}">Editar</button></div></div></article>`).join('') + '</div>' : ''}`;
  $('d-det').showModal(); fly(id);
}
function openNote(id, book) {
  if (!list('books').length) return toast('Adicione um livro antes de anotar.', 'Adicionar', () => openBook());
  const n = S.notes[id]; ui.edit = n ? id : null; $('nt').textContent = n ? 'Editar anotação' : 'Nova anotação'; $('n-del').hidden = !n; $('n-err').hidden = true;
  $('n-book').innerHTML = options('', n?.book || book || ui.nb || ui.sel); $('n-page').value = n ? n.page || '' : ''; $('n-text').value = n?.text || ''; $('d-note').showModal(); $('n-text').focus();
}
const fail = (id, msg, f) => { $(id).textContent = msg; $(id).hidden = false; $(f).focus(); };
$('f-book').addEventListener('submit', e => {
  e.preventDefault(); if ($('b-fields').hidden) return search(); const old = S.books[ui.edit], v = k => $('b-' + k).value.trim(), pages = Math.floor(+v('pages')); let page = Math.floor(+v('page') || 0), status = v('status');
  if (!v('title')) return fail('b-err', 'Escreva o título do livro.', 'b-title');
  if (!(pages >= 1)) return fail('b-err', 'Informe o total de páginas.', 'b-pages');
  if (page < 0 || page > pages) return fail('b-err', `A página precisa ficar entre 0 e ${pages}.`, 'b-page');
  if (status === 'lido') page = pages; else if (page === pages) return fail('b-err', 'Você chegou à última página: mude a situação para Lido ou corrija a página.', 'b-status');
  const b = {title:v('title'), author:v('author'), pages, page, status, due:v('due'), subject:v('subject'), color:ui.color, rating:status === 'lido' ? ui.rate : 0, cover:ui.cover, hex:ui.hex, createdAt:old?.createdAt || today(), startedAt:old?.startedAt || (status === 'quero' ? '' : today()), finishedAt:status === 'lido' ? old?.finishedAt || today() : '', touched:Date.now()};
  if (busy) return fail('b-err', 'Espere a capa terminar de carregar.', 'b-title');
  const id = ui.edit || uid(); if (!save('books', id, b)) return; if (old?.cover && old.cover !== b.cover) queue.then(() => assets?.delete(old.cover)).catch(() => {}); if (status === 'lendo') ui.sel = id;
  $('d-book').close(); draw(); toast(old ? 'Livro atualizado' : 'Livro na estante');
});
$('b-status').addEventListener('change', rateBox);
$('b-del').addEventListener('click', () => {
  const id = ui.edit, b = S.books[id], ns = list('notes').filter(n => n.book === id);
  if ($('b-del').textContent === 'Excluir' ) return void ($('b-del').textContent = ns.length ? `Excluir com ${pl(ns.length, 'anotação', 'anotações')}?` : 'Confirmar exclusão');
  if (!save('books', id, null)) return; ns.forEach(n => save('notes', n.id, null)); const ps = list('plans').filter(p => p.book === id); ps.forEach(p => save('plans', p.id, null)); $('d-book').close(); draw();
  toast('Livro excluído', 'Desfazer', () => { save('books', id, strip(b)); ns.forEach(n => save('notes', n.id, strip(n))); ps.forEach(p => save('plans', p.id, strip(p))); draw(); });
});
$('f-note').addEventListener('submit', e => {
  e.preventDefault(); const text = $('n-text').value.trim(), page = Math.floor(+$('n-page').value || 0), b = S.books[$('n-book').value];
  if (!text) return fail('n-err', 'Escreva o trecho ou a ideia.', 'n-text');
  if (page < 0 || page > b.pages) return fail('n-err', `Esse livro tem ${b.pages} páginas.`, 'n-page');
  if (!save('notes', ui.edit || uid(), {book:b.id, page, text, at:S.notes[ui.edit]?.at || Date.now()})) return; $('d-note').close(); draw(); toast('Anotação salva');
});
$('n-del').addEventListener('click', () => { const n = S.notes[ui.edit]; if (!save('notes', n.id, null)) return; $('d-note').close(); draw(); toast('Anotação excluída', 'Desfazer', () => { save('notes', n.id, strip(n)); draw(); }); });
$('goals').addEventListener('submit', e => { e.preventDefault(); if (save('goals', 'main', {...S.goals, daily:Math.max(1, Math.floor(+$('gd').value)), yearly:Math.max(1, Math.floor(+$('gy').value))})) { delete $('gd').dataset.dirty; delete $('gy').dataset.dirty; draw(); toast('Metas salvas'); } });
$('goals').addEventListener('input', e => e.target.dataset.dirty = 1);

