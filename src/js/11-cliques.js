document.addEventListener('submit', e => {
  if (e.target.id !== 'f-log') return; e.preventDefault(); const b = S.books[ui.sel], raw = $('l-page').value, n = Math.floor(+raw);
  if (raw === '' || !(n >= 0)) { $('l-page').focus(); return toast('Digite a página em que você parou.'); }
  if (n > b.pages) return toast(`Esse livro tem ${b.pages} páginas.`); logTo(b, n);
});
document.addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset, b = S.books[ui.sel];
  if (d.t) goTab(d.t);
  else if (d.spine) { const s = S.books[d.spine]; if (s.status === 'lendo' && ui.sel !== s.id) { const dir = t.classList.contains('l') ? -1 : 1; ui.sel = s.id; draw(); swap(dir); } else openDet(s.id); }
  else if (d.open) openDet(d.open);
  else if (d.edit) { $('d-det').close(); openBook(d.edit); }
  else if (d.jot) { $('d-det').close(); openNote(null, d.jot); }
  else if (d.pick) pick(found[d.pick]);
  else if (d.a === 'search') search();
  else if (d.a === 'covers') covers();
  else if (d.shot) { ui.cover = shots[d.shot].big; if (shots[d.shot].pages) $('b-pages').value = shots[d.shot].pages; preview(); }
  else if (d.a === 'backup') backup();
  else if (d.a === 'manual') { const q = $('s-q').value.trim(); showFields(); if (!$('b-title').value) $('b-title').value = /^[\d-]{10,17}$/.test(q) ? '' : q; preview(); $('b-title').focus(); if ($('b-title').value) covers(); }
  else if (d.a === 'nocover') { ui.cover = ''; ui.hex = ''; drawCols(); preview(); }
  else if (d.step) { const o = $('l-page').value; mark(+o + +d.step); if (o !== $('l-page').value) roll(+d.step); }
  else if (d.start) { ui.sel = d.start; const s = S.books[d.start]; if (save('books', s.id, {...strip(s), status:'lendo', startedAt:s.startedAt || today(), touched:Date.now()})) { $('d-det').close(); draw(); tab('lendo'); } }
  else if (d.f) { ui.filter = d.f; relist(); document.querySelector(`[data-f="${d.f}"]`).focus({preventScroll:true}); }
  else if (d.note) { $('d-det').close(); openNote(d.note); }
  else if (d.copy) { const n = S.notes[d.copy], k = S.books[n.book]; try { await navigator.clipboard.writeText(`“${n.text}”\n${k ? k.title + (k.author ? ', ' + k.author : '') : ''}${n.page ? ', p. ' + n.page : ''}`); toast('Anotação copiada'); } catch { toast('O navegador não deixou copiar.'); } }
  else if (d.rate) { ui.rate = ui.rate === +d.rate ? 0 : +d.rate; drawRate(d.box); $(d.box).children[d.rate - 1].focus(); if (d.box === 'f-rate') { save('books', ui.fin, {...strip(S.books[ui.fin]), rating:ui.rate}); drawList(); } }
  else if (d.col) { ui.color = +d.col; ui.hex = ''; preview(); drawCols(); $('cols').children[d.col].focus(); }
  else if (d.a === 'new') ready ? openBook() : toast('Ainda estou abrindo seus dados.');
  else if (d.a === 'edit') openBook(ui.sel);
  else if (d.a === 'note') openNote(null, ui.tab === 'lendo' ? ui.sel : '');
  else if (d.a === 'queue') { ui.filter = 'quero'; drawList(); tab('estante'); }
  else if (d.a === 'retry') connect();
  else if (d.a === 'close') t.closest('dialog').close();
});
