// ---------- movimento 2: continuidade. As coisas vão de um lugar a outro, em vez de sumir e reaparecer
function goTab(t) {
  if (t === ui.tab) return scrollTo({top:0, behavior:calm.matches ? 'auto' : 'smooth'}); if (!move() || !document.startViewTransition) return tab(t);
  const r = document.documentElement; r.dataset.vt = TABS.indexOf(t) > TABS.indexOf(ui.tab) ? 'ida' : 'volta'; const v = document.startViewTransition(() => tab(t)); v.finished.finally(() => { if (r.dataset.vt !== 'tema') delete r.dataset.vt; });
}
// filtro, ordem e busca: cada livro desliza até a posição nova
function relist() {
  const old = {}; if (move()) document.querySelectorAll('#list [data-open]').forEach(e => old[e.dataset.open] = e.getBoundingClientRect()); drawList(); if (!move()) return;
  const now = [...document.querySelectorAll('#list [data-open]')].slice(0, 40), rs = now.map(e => e.getBoundingClientRect()), fresh = []; now.forEach((e, i) => { const o = old[e.dataset.open], r = rs[i]; if (!o) return fresh.push(e); const x = o.left - r.left, y = o.top - r.top; if (x || y) gsap.fromTo(e, {x, y}, {x:0, y:0, duration:.55, delay:Math.min(.16, i * .012), ease:'power3.inOut', clearProps:'transform'}); });
  if (fresh.length) gsap.from(fresh, {scale:.6, opacity:0, duration:.45, delay:.18, stagger:{amount:Math.min(.25, fresh.length * .04)}, ease:'back.out(1.5)', clearProps:'transform,opacity'});
}
// a capa volta para o lugar dela na estante
function flyBack() {
  const id = ui.det; ui.det = null; if (!id || !move() || ui.tab !== 'estante') return; const a = document.querySelector('#det .hero .cv img'), b = document.querySelector(`#list [data-open="${CSS.escape(id)}"] .cv img`); if (!a || !b) return; const r = a.getBoundingClientRect(), z = b.getBoundingClientRect(); if (z.bottom < 0 || z.top > innerHeight || !r.width) return;
  const c = b.cloneNode(); c.removeAttribute('data-img'); c.className = 'fly'; Object.assign(c.style, {left:z.left + 'px', top:z.top + 'px', width:z.width + 'px', height:z.height + 'px'}); document.body.append(c); if (c.showPopover) { c.popover = 'manual'; Object.assign(c.style, {margin:0, padding:0, border:0, right:'auto', bottom:'auto', overflow:'hidden'}); c.showPopover(); } b.style.visibility = a.style.visibility = 'hidden';
  gsap.fromTo(c, {x:r.left - z.left, y:r.top - z.top, scaleX:r.width / z.width, scaleY:r.height / z.height, transformOrigin:'0 0'}, {x:0, y:0, scaleX:1, scaleY:1, duration:.5, ease:'power3.inOut', onComplete:() => { c.remove(); b.style.visibility = ''; gsap.fromTo(b, {y:0}, {keyframes:[{y:3, duration:.08}, {y:0, duration:.25}], clearProps:'transform'}); }});
}
// arrastar a folha para baixo fecha, acompanhando o dedo
document.querySelectorAll('dialog:not(#fin)').forEach(d => {
  let g = null; const end = () => { if (!g) return; const {y, v} = g; g = null; if (y > 120 || v > .55 && y > 24) return d.close(); if (window.gsap) gsap.to(d, {y:0, duration:.5, ease:'back.out(1.4)', clearProps:'transform'}); };
  d.addEventListener('pointerdown', e => { if (innerWidth >= 700 || !window.gsap || e.target.closest('button,input,select,textarea,label,a') || !e.target.closest('header,.win,.grab')) return; g = {y0:e.clientY, y:0, v:0, t:e.timeStamp, id:e.pointerId}; gsap.killTweensOf(d); gsap.set(d, {marginBottom:0}); try { d.setPointerCapture(e.pointerId); } catch {} });
  d.addEventListener('pointermove', e => { if (!g || e.pointerId !== g.id) return; const dy = e.clientY - g.y0, y = dy > 0 ? dy : dy / 7; g.v = .6 * (y - g.y) / Math.max(1, e.timeStamp - g.t) + .4 * g.v; g.y = y; g.t = e.timeStamp; gsap.set(d, {y}); });
  d.addEventListener('pointerup', end); d.addEventListener('pointercancel', () => { if (g) g.y = g.v = 0; end(); });
});
// cartões aparecem conforme a rolagem
const seen = window.IntersectionObserver && new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; seen.unobserve(e.target); if (!move()) return; gsap.from(e.target, {y:44, scale:.96, opacity:0, duration:.65, ease:'power3.out', clearProps:'transform,opacity'}); const b = e.target.querySelectorAll('.xpb i,.pbar i'); if (b.length) gsap.from(b, {scaleX:0, transformOrigin:'0 50%', duration:.9, delay:.2, stagger:.09, ease:'power3.out', clearProps:'transform'}); const w = e.target.querySelector('.way.done'); if (w) { const L = w.getTotalLength(); gsap.fromTo(w, {strokeDasharray:L, strokeDashoffset:L}, {strokeDashoffset:0, duration:1.1, delay:.2, ease:'power2.inOut', clearProps:'strokeDasharray,strokeDashoffset'}); gsap.from(e.target.querySelectorAll('.nd'), {scale:0, duration:.45, delay:.25, stagger:.045, ease:'back.out(2)', clearProps:'transform'}); } }), {rootMargin:'0px 0px -70px'});
const watch = () => { if (!seen || !move()) return; seen.disconnect(); document.querySelectorAll(`#j-${ui.seg} .card, #j-${ui.seg} .blk`).forEach(e => seen.observe(e)); };
// a lente estica com a velocidade, como uma gota
const gel = {s:0, x:null, on:false, push(x) { if (this.x !== null && move()) this.s = Math.min(.75, this.s + Math.abs(x - this.x) * .014); this.x = x; if (!this.on && this.s > .02) { this.on = true; requestAnimationFrame(() => this.tick()); } }, tick() { this.s *= .87; const o = chosen('lente')[3], off = this.s < .012; if (off) this.s = 0; rule.gl?.setOptions({...(o.shape === 'rectangle' && {aspect:o.aspect * (1 + this.s)}), size:o.size * (1 - this.s * .2)}); if (off) this.on = false; else requestAnimationFrame(() => this.tick()); }};
// tema: a cor da capa ou escuro
function setTheme(dark, from) {
  const go = () => { night = dark; try { localStorage.setItem('minhas-leituras-tema', dark ? 'escuro' : 'capa'); } catch {} document.documentElement.classList.toggle('noite', dark); light(tint || [70, 78, 88]); themeBtn(); };
  const r = document.documentElement; if (!move() || !document.startViewTransition || !from) return go(); const b = from.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  r.dataset.vt = 'tema'; const v = document.startViewTransition(go); v.ready.then(() => r.animate({clipPath:[`circle(0 at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`]}, {duration:620, easing:'cubic-bezier(.4,0,.1,1)', pseudoElement:'::view-transition-new(root)'})).catch(() => {}); v.finished.finally(() => delete r.dataset.vt);
}
const themeBtn = () => { $('tema').setAttribute('aria-pressed', night); $('tema').setAttribute('aria-label', night ? 'Tema escuro ligado' : 'Tema escuro desligado'); }; themeBtn(); $('tema').addEventListener('click', e => { const n = !night; setTheme(n, e.currentTarget); setTimeout(() => toast(n ? 'Tema escuro ligado' : 'Tema da cor da capa'), 700); });
document.querySelectorAll('dialog').forEach(d => { d.addEventListener('close', () => document.body.append($('toast'))); if (d.id !== 'fin') d.addEventListener('pointerdown', e => d._out = e.target === d); });
document.addEventListener('input', e => { if (e.target.id === 'l-range') mark(e.target.value); else if (e.target.id === 'l-page') mark(e.target.value, 'page'); });
let cw = innerWidth; addEventListener('resize', () => { if (innerWidth !== cw) { cw = innerWidth; drawList(); drawStage(); rule.draw(); } });
$('q').addEventListener('input', e => { ui.q = e.target.value; relist(); }); $('sort').addEventListener('change', e => { ui.sort = e.target.value; relist(); });
$('nq').addEventListener('input', e => { ui.nq = e.target.value; drawNotes(); }); $('nb').addEventListener('change', e => { ui.nb = e.target.value; drawNotes(); });

