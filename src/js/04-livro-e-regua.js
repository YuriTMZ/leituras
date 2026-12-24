// ---------- o livro que abre: Peel, da Canvas UI, com a capa como textura
const lamp = {}; let peel = null, stageKey = '', turn = 0, hinted = false;
const pick3 = d => {
  const m = {}; for (let i = 0; i < d.length; i += 16) { const r = d[i], g = d[i + 1], b = d[i + 2], s = Math.max(r, g, b) - Math.min(r, g, b), k = (r >> 5) * 64 + (g >> 5) * 8 + (b >> 5), o = m[k] ??= [0, 0, 0, 0, 0]; o[0] += r; o[1] += g; o[2] += b; o[3]++; o[4] += 8 + s; }
  const t = Object.values(m).sort((p, q) => q[4] - p[4])[0]; return t.slice(0, 3).map(v => v / t[3]);
};
const lum = c => c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((n, v, i) => n + v * [.2126, .7152, .0722][i], 0);
const fit = (c, l) => { for (let i = 0; i < 90 && lum(c) > l; i++) c = c.map(v => v * .95); for (let i = 0; i < 90 && lum(c) < l * .8; i++) c = c.map(v => v + (255 - v) * .03); return '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''); };
function light(c) {
  tint = c; const lz = chosen('luz')[3];
  const g = (c[0] + c[1] + c[2]) / 3, calm = c.map(v => v * .78 + g * .22), root = document.documentElement.style, t = night ? '#0b0c0d' : fit(lz ? calm.map((v, i) => v * .62 + lz[i] * .2) : calm, .026);
  queueMicrotask(() => rule.paint(t)); root.setProperty('--tone', t); root.setProperty('--glow', lz ? fit(lz, night ? .055 : .15) : fit(calm, night ? .03 : .1)); document.querySelector('meta[name=theme-color]').content = t; try { localStorage.setItem('minhas-leituras-cor', JSON.stringify(c)); } catch {}
}
try { const c = JSON.parse(localStorage.getItem('minhas-leituras-cor')); if (Array.isArray(c)) light(c); } catch {}
// devolve a capa num canvas; sem imagem legível, uma capa lisa com o título
function face(b) {
  const blank = () => {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 600; c.height = 900; x.fillStyle = '#e4e5e0'; x.fillRect(0, 0, 600, 900); x.fillStyle = '#161816'; x.font = '500 58px Literata, Georgia, serif'; let y = 130, l = '';
    for (const w of b.title.split(' ')) { if (x.measureText(l + w).width > 500 && l) { x.fillText(l, 50, y); y += 68; l = ''; } l += w + ' '; if (y > 700) break; } x.fillText(l, 50, y); x.font = '34px Archivo, Arial, sans-serif'; x.fillText(b.author || '', 50, 830); return {c, rgb:[70, 78, 88]};
  };
  if (!okImg(b.cover)) return Promise.resolve(blank());
  return lamp[b.cover] ??= new Promise(ok => {
    const i = new Image(); i.crossOrigin = 'anonymous'; i.onerror = () => { delete lamp[b.cover]; ok({...blank(), src:b.cover}); };
    i.onload = () => { const c = document.createElement('canvas'), x = c.getContext('2d', {willReadFrequently:true}); c.width = i.naturalWidth; c.height = i.naturalHeight; x.drawImage(i, 0, 0); try { ok({c, rgb:pick3(x.getImageData(0, 0, c.width, c.height).data)}); } catch { ok({...blank(), src:b.cover}); } }; i.src = b.cover;
  });
}
function unmount() { peel?.gl?.destroy(); peel?.cv?.remove(); peel = null; stageKey = ''; turn++; }
async function mount(host, b, from = 0) {
  const me = ++turn, f = await face(b); if (me !== turn) return; peel?.gl?.destroy(); peel?.cv?.remove(); light(f.rgb);
  const max = Math.min(318, innerHeight * .37), k = Math.min(216 / f.c.width, max / f.c.height), w = Math.round(f.c.width * k), h = Math.round(f.c.height * k), W = host.clientWidth, H = h + 44, m = (W - w) / 2;
  document.documentElement.style.setProperty('--bw', w + 'px'); document.documentElement.style.setProperty('--bh', h + 'px');
  const el = host.querySelector('.book'), img = el.querySelector('.face'), cv = document.createElement('canvas'), tex = document.createElement('canvas'), dpr = Math.min(3, devicePixelRatio || 1); img.src = f.src || f.c.toDataURL('image/jpeg', .9); el.classList.remove('flat'); img.classList.remove('off');
  tex.width = W * dpr; tex.height = H * dpr; const x = tex.getContext('2d'); x.imageSmoothingQuality = 'high'; { const X = m * dpr, Y = 14 * dpr, R = X + w * dpr, B = Y + h * dpr, a = 4 * dpr, z = 9 * dpr; x.beginPath(); x.moveTo(X + a, Y); x.arcTo(R, Y, R, B, z); x.arcTo(R, B, X, B, z); x.arcTo(X, B, X, Y, a); x.arcTo(X, Y, R, Y, a); x.closePath(); x.clip(); } x.drawImage(f.c, m * dpr, 14 * dpr, w * dpr, h * dpr);
  // vinco junto à lombada, para ler como capa e não como figura
  const g = x.createLinearGradient(m * dpr, 0, (m + 14) * dpr, 0); g.addColorStop(0, '#0004'); g.addColorStop(.3, '#fff3'); g.addColorStop(.62, '#0003'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.fillRect(m * dpr, 14 * dpr, 14 * dpr, h * dpr);
  host.append(cv); const reveal = m + w * .72, curl = 44, gl = f.src ? null : window.CanvasUI?.createPeel({source:document.createElement('canvas'), content:cv, output:cv, image:tex}, {side:'right', mode:'manual', reveal, curl, bow:16, bulge:12, shade:.55, shine:.35, shineColor:[1, 1, 1], perspective:1500, smoothing:.17, shineDistance:W}) || null;
  if (gl) img.classList.add('off'); else { cv.remove(); el.classList.add('flat'); }
  const rest = (m + 13) / (reveal + curl); peel = {gl, cv, el, t:0, set(t, y) { this.t = t; el.setAttribute('aria-expanded', t > .5); gl?.to(t < 0 ? 0 : rest + (1 - rest) * t, y ?? H * .72); }}; peel.set(from);
}
const bookHTML = b => `<div class="book" role="button" tabindex="0" aria-expanded="false" aria-label="Abrir a capa de ${esc(b.title)}"><div class="under"></div><img class="face" alt=""></div>`;
function inside(b) {
  const n = list('notes').filter(n => n.book === b.id).sort((x, y) => y.at - x.at)[0];
  return `${n ? `<q>${esc(n.text)}</q>` : `<q>${b.page ? 'Suas anotações deste livro aparecem aqui.' : 'Primeira página. Boa leitura.'}</q>`}<p>${esc(outlook(b))}</p>`;
}
function drawStage() {
  const now = reading().sort((a, b) => (a.startedAt || '').localeCompare(b.startedAt || '') || a.id.localeCompare(b.id));
  if (!now.some(b => b.id === ui.sel)) ui.sel = reading()[0]?.id || null;
  const b = S.books[ui.sel], st = $('stage'), i = now.indexOf(b), n = now.length; st.hidden = !b; if (!b) return unmount();
  const l = n > 2 ? now[(i + n - 1) % n] : n === 2 && i === 1 ? now[0] : null, r = n > 2 ? now[(i + 1) % n] : n === 2 && i === 0 ? now[1] : null, key = [b, l, r].map(k => k ? k.id + k.cover + k.title : '').join('|') + st.clientWidth;
  if (key !== stageKey && ui.tab === 'lendo' && !$('fin').open) {
    unmount(); st.innerHTML = [[l, 'l'], [r, 'r']].map(([k, c]) => k ? `<button class="peek ${c}" data-spine="${esc(k.id)}" aria-label="Mudar para ${esc(k.title)}">${cover(k)}</button>` : '').join('') + bookHTML(b); mount(st, b).then(() => { if (hinted || calm.matches || !peel?.gl) return; hinted = true; const p = peel; setTimeout(() => peel === p && !drag && p.set(.3), 500); setTimeout(() => peel === p && !drag && p.t === .3 && p.set(0), 1150); }); stageKey = key;
  }
  const u = st.querySelector('.under'); if (u) u.innerHTML = inside(b);
}
// ---------- a régua de páginas sob a lente: Glass, da Canvas UI
const rule = {
  vis:document.createElement('canvas'), tex:document.createElement('canvas'), cv:document.createElement('canvas'), gl:undefined, v:0, n:1, was:0, tone:'#22272d', zoom:1.5, first:true,
  paint(t) { this.tone = t; this.draw(); },
  host() {
    const h = $('rule'); h.prepend(this.vis, this.cv); this.first = true;
    if (this.gl === undefined) { this.size(); this.gl = window.CanvasUI?.createGlass({source:document.createElement('canvas'), content:this.cv, output:this.cv, image:this.tex}, {shape:'rectangle', size:35, aspect:1.45, corner:35, ior:1.5, edge:.58, bevel:3, depth:46, aberration:.9, reflection:.9, shine:.75, follow:.8}) || null; this.gl?.setOptions(chosen('lente')[3]); }
  },
  size() { const w = this.vis.clientWidth, h = this.vis.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w) return false; for (const c of [this.vis, this.tex]) { const W = Math.round(w * d), H = Math.round(h * d); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } } this.w = w; this.h = h; this.d = d; return true; },
  set(v, n, was) { this.v = v; this.n = n; this.was = was; this.draw(); if (this.w) gel.push(this.x(v)); },
  x(v) { return 66 + v / this.n * (this.w - 132); },
  draw() {
    if (!this.vis.isConnected || !this.size()) return; const {n, v, w, h, d} = this, step = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500].find(s => s / n * (w - 132) >= 3.6) || 1000, name = [5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000].find(s => s / n * (w - 132) >= 46 && s % step === 0) || 5000;
    for (const c of [this.vis, this.tex]) {
      const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); if (c === this.tex) { g.fillStyle = this.tone; g.fillRect(0, 0, w, h); }
      g.font = '500 12px Archivo, Arial, sans-serif'; g.textAlign = 'center';
      for (let p = 0; p <= n; p += step) { const big = p % name === 0; g.fillStyle = p <= v ? '#fff' : 'rgba(255,255,255,.4)'; g.fillRect(this.x(p) - .6, big ? 26 : 32, 1.2, big ? 28 : 18); if (big) g.fillText(p, this.x(p), 72); }
      if (this.was !== v) { g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(this.x(this.was), 19, 2.5, 0, 7); g.fill(); }
      const x = this.x(v); g.fillStyle = this.ribbon || '#d8342b'; g.beginPath(); g.moveTo(x - 2, 20); g.lineTo(x + 2, 20); g.lineTo(x + 2, 58); g.lineTo(x, 55); g.lineTo(x - 2, 58); g.fill();
    }
    this.gl?.texture(); this.gl?.to(this.x(v), 44, this.zoom, this.first); this.first = false;
  },
  press(on) { this.zoom = on ? 1.95 : 1.5; this.draw(); }
};
document.addEventListener('pointerdown', e => e.target.id === 'l-range' && rule.press(true)); for (const k of ['pointerup', 'pointercancel']) document.addEventListener(k, () => rule.zoom > 1.5 && rule.press(false));
document.fonts?.ready.then(() => rule.draw());
let drag = null;
$('stage').addEventListener('pointerdown', e => { if (e.target.closest('.book') && peel) { drag = {x:e.clientX, t:peel.t, moved:false}; try { e.target.setPointerCapture(e.pointerId); } catch {} } });
$('stage').addEventListener('pointermove', e => { if (!drag || !peel) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 5) drag.moved = true; if (drag.moved) peel.set(Math.max(0, Math.min(1, drag.t - dx / 170)), e.clientY - $('stage').getBoundingClientRect().top); });
const drop = ok => { if (drag && peel) peel.set(drag.moved || !ok ? +(peel.t > .4) : +(drag.t < .5)); drag = null; };
$('stage').addEventListener('pointerup', () => drop(true)); $('stage').addEventListener('pointercancel', () => drop(false));
$('stage').addEventListener('dragstart', e => e.preventDefault());
$('stage').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('book')) { e.preventDefault(); peel?.set(+(peel.t < .5)); } });
function weekHTML() {
  const g = S.goals.daily, ds = [...Array(7)].map((_, i) => plus(today(), i - 6)), v = ds.map(pagesOn), top = Math.max(g, ...v) * 1.25;
  return `<div class="blk"><h2>Últimos sete dias</h2><p class="soft">A linha tracejada é a meta de ${pl(g, 'página', 'páginas')} por dia.</p><div class="bars" role="img" aria-label="Páginas por dia: ${v.join(', ')}"><u style="bottom:${g / top * 100}%"></u>${v.map(k => `<div class="${k >= g ? 'hit' : ''}">${k || ''}<s style="height:${k / top * 122}px"></s></div>`).join('')}</div>
  <div class="days">${ds.map((d, i) => i === 6 ? '<b>hoje</b>' : `<span>${day(d).toLocaleDateString('pt-BR', {weekday:'short'}).replace('.', '')}</span>`).join('')}</div></div>`;
}
function todayLine() {
  const n = pagesOn(today()), g = S.goals.daily, st = streak();
  return `${n >= g ? `Meta de hoje cumprida, com ${pl(n, 'página', 'páginas')}.` : n ? `Hoje você leu ${n} das ${g} páginas da meta.` : `Hoje ainda faltam as ${pl(g, 'página', 'páginas')} da meta.`}${st > 1 ? ` São ${st} dias seguidos.` : ''}`;
}
let fresh = null;
