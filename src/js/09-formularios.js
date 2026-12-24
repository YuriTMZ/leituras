// ---------- formulários
function drawRate(id) { $(id).innerHTML = [1,2,3,4,5].map(i => `<button type="button" data-rate="${i}" data-box="${id}" class="${i <= ui.rate ? 'y' : ''}" aria-pressed="${i === ui.rate}" aria-label="Nota ${i}">${star.replace('class="@"', '')}</button>`).join(''); }
function drawCols() { $('cols').innerHTML = COLORS.map((c, i) => `<button type="button" data-col="${i}" style="--c:${c}" aria-pressed="${!ui.hex && i === ui.color}" aria-label="${['Azul', 'Ameixa', 'Verde', 'Tijolo', 'Nanquim', 'Couro'][i]}"></button>`).join('') + (ui.hex ? `<button type="button" data-a="hex" style="--c:${ui.hex}" aria-pressed="true" aria-label="Cor da capa"></button>` : ''); }
const rateBox = () => $('b-ratebox').hidden = $('b-status').value !== 'lido';
function openBook(id) {
  const b = S.books[id]; ui.edit = b ? id : null; ui.color = b ? b.color : list('books').length % COLORS.length; ui.rate = b?.rating || 0;
  $('bt').textContent = b ? 'Editar livro' : 'Novo livro'; $('b-del').hidden = !b; $('b-del').textContent = 'Excluir'; $('b-err').hidden = true;
  for (const k of ['title', 'author', 'pages', 'due', 'subject']) $('b-' + k).value = b?.[k] ?? '';
  $('b-page').value = b ? b.page : ''; $('b-status').value = b?.status || (reading().length ? 'quero' : 'lendo');
  $('subs').innerHTML = [...new Set(list('books').map(x => x.subject).filter(Boolean))].map(s => `<option value="${esc(s)}">`).join('');
  ui.cover = b?.cover || ''; ui.hex = b?.hex || ''; $('s-q').value = ''; $('s-out').innerHTML = ''; $('b-cmsg').textContent = ''; $('b-strip').hidden = true; shots = []; $('b-acts').hidden = !assets; stop?.abort();
  $('srch').hidden = !!b || !canSearch; $('b-fields').hidden = !$('srch').hidden;
  drawCols(); drawRate('b-rate'); rateBox(); preview(); $('d-book').showModal(); if (!b) $($('srch').hidden ? 'b-title' : 's-q').focus();
}
const showFields = () => { $('srch').hidden = true; $('b-fields').hidden = false; };
function preview() {
  const t = $('b-title').value.trim(), au = $('b-author').value.trim();
  $('b-cover').innerHTML = cover({id:ui.edit || '', title:t, author:au, color:ui.color, hex:ui.hex, cover:ui.cover}); $('b-nocover').hidden = !ui.cover;
  document.querySelectorAll('#b-strip button').forEach(b => b.setAttribute('aria-pressed', String(shots[b.dataset.shot]?.big === ui.cover)));
}
for (const i of ['b-title', 'b-author']) $(i).addEventListener('input', preview);

