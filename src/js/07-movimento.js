// ---------- movimento: sempre em resposta a um gesto; nada disso roda com "reduzir movimento"
const TABS = ['lendo', 'plano', 'estante', 'notas', 'metas'];
const rise = (els, o = {}) => { const a = [...(typeof els === 'string' ? document.querySelectorAll(els) : els)].slice(0, 15); if (move() && a.length) gsap.from(a, {y:26, opacity:0, duration:.55, stagger:{amount:Math.min(.32, a.length * .05)}, ease:'power3.out', clearProps:'transform,opacity', overwrite:'auto', ...o}); };
function enter(t, from) {
  if (!move()) return; const dir = Math.sign(TABS.indexOf(t) - TABS.indexOf(from)) || 1, v = $('v-' + t);
  if (!document.documentElement.dataset.vt) gsap.fromTo(v, {x:36 * dir, opacity:0}, {x:0, opacity:1, duration:.42, ease:'power3.out', clearProps:'transform,opacity', overwrite:true});
  if (t === 'plano') { rise('#week button', {y:22}); rise('#pd .pr,#plans .card', {y:30}); loads(); }
  if (t === 'estante') rise('#list .bk', {y:46, scale:.94});
  if (t === 'notas') rise('#notes .note');
  if (t === 'metas') seg();
  if (t === 'metas' && ui.seg === 'num') {
    rise('#metas .yr .cv', {y:0, x:-46, rotationY:88, duration:.8});
    gsap.from('#metas .bars s', {scaleY:0, transformOrigin:'50% 100%', duration:.7, stagger:.05, delay:.12, ease:'power3.out', clearProps:'transform'});
    gsap.from('#metas .hb s', {scaleX:0, transformOrigin:'0 50%', duration:.7, stagger:.06, delay:.12, ease:'power3.out', clearProps:'transform'});
    const b = document.querySelector('#metas .big'), n = parseInt(b?.textContent), s = b?.firstChild; if (n > 1 && s?.nodeType === 3) { const full = s.data, o = {v:0}; gsap.to(o, {v:n, duration:.8, ease:'power2.out', onUpdate:() => s.data = full.replace(/^\d+/, Math.round(o.v)), onComplete:() => s.data = full}); }
  }
}
// troca do livro em destaque: o novo chega do lado em que estava
function swap(dir) {
  if (!move()) return;
  gsap.fromTo('#stage', {x:120 * dir, scale:.82, opacity:0}, {x:0, scale:1, opacity:1, duration:.65, ease:'power3.out', clearProps:'transform,opacity', overwrite:true});
  gsap.from('.now h2,.now .by,.now .pg', {x:44 * dir, opacity:0, duration:.5, stagger:.06, ease:'power3.out', clearProps:'transform,opacity'});
}
const roll = d => move() && gsap.fromTo('#l-page', {y:12 * d, opacity:.25}, {y:0, opacity:1, duration:.28, ease:'power3.out', clearProps:'transform,opacity', overwrite:true});
function intro() { if (!move() || ui.tab !== 'lendo') return; gsap.from('#stage', {y:54, scale:.93, opacity:0, duration:.9, ease:'power3.out', clearProps:'transform,opacity'}); rise('.now > *, .now .pg, #rule, #ficha, .empty > *', {delay:.15}); }
// folhas sobem e descem
document.querySelectorAll('dialog').forEach(d => {
  const show = d.showModal.bind(d), shut = d.close.bind(d); let tw = null; const wide = () => innerWidth >= 700;
  d.showModal = () => { if (tw) { tw.kill(); tw = null; } if (d.open) shut(); d.classList.remove('bye'); gsap?.set?.(d, {clearProps:'all'}); show(); d.scrollTop = 0; if (move() && d.id !== 'd-det') d.id === 'fin' ? gsap.from(d, {opacity:0, duration:.35, clearProps:'opacity'}) : gsap.from(d, {y:wide() ? 40 : d.offsetHeight, opacity:wide() ? 0 : 1, duration:.55, ease:'power4.out', clearProps:'transform,opacity'}); };
  d.close = () => { if (!d.open || tw) return; if (d.id === 'd-det') flyBack(); if (!move()) return shut(); d.classList.add('bye'); gsap.killTweensOf(d); tw = gsap.to(d, {...(d.id === 'fin' ? {opacity:0} : {y:wide() ? 30 : d.offsetHeight, opacity:wide() ? 0 : 1}), duration:.3, ease:'power2.in', onComplete:() => { tw = null; shut(); d.classList.remove('bye'); gsap.set(d, {clearProps:'all'}); }}); };
  d.addEventListener('cancel', e => { if (e.target !== d) return; e.preventDefault(); d.close(); });
});
// a capa voa da estante para a folha de detalhes
function fly(id) {
  ui.det = id;
  const d = $('d-det'); if (!move()) return; const from = document.querySelector(`#list [data-open="${CSS.escape(id)}"] .cv img`), to = d.querySelector('.hero .cv'), img = to?.querySelector('img'), low = innerWidth < 700;
  const end = (img || to)?.getBoundingClientRect(), a = from?.getBoundingClientRect(), h = d.offsetHeight;
  gsap.from(d, low ? {marginBottom:-h, duration:.55, ease:'power4.out', clearProps:'marginBottom'} : {opacity:0, duration:.3, clearProps:'opacity'}); rise(d.querySelectorAll('.hero > div > *, .det > *:not(header):not(.hero)'), {delay:.12});
  if (!img || !a?.width || ui.tab !== 'estante' || !end.width) return;
  const c = img.cloneNode(); c.removeAttribute('data-img'); c.className = 'fly'; Object.assign(c.style, {left:end.left + 'px', top:end.top + 'px', width:end.width + 'px', height:end.height + 'px'}); d.append(c); to.style.visibility = from.style.visibility = 'hidden';
  const done = () => { c.remove(); to.style.visibility = from.style.visibility = ''; };
  gsap.fromTo(c, {x:a.left - end.left, y:a.top - end.top, scaleX:a.width / end.width, scaleY:a.height / end.height, transformOrigin:'0 0'}, {x:0, y:0, scaleX:1, scaleY:1, duration:.6, ease:'power3.inOut', onComplete:done}); d.addEventListener('close', done, {once:true});
}

