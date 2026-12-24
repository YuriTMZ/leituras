
{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const COLORS = ['#2438d6', '#6b1f5c', '#0d5c4b', '#97231c', '#1c1230', '#7a4a00'];
const STATUS = {quero:'Quero ler', lendo:'Lendo', lido:'Lido', parei:'Parei'};
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const move = () => window.gsap && !calm.matches;

// ---------- datas (sempre no fuso do aparelho)
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => iso(new Date());
const plus = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d); };
const between = (a, b) => Math.round((day(b) - day(a)) / 864e5);
const seal = s => { const d = day(s); return `${String(d.getDate()).padStart(2, '0')} ${d.toLocaleDateString('pt-BR', {month:'short'}).replace('.', '')} ${d.getFullYear()}`; };
const nice = s => day(s).toLocaleDateString('pt-BR', {day:'numeric', month:'short', ...(s.slice(0, 4) !== today().slice(0, 4) && {year:'numeric'})});
const pl = (n, a, b) => n.toLocaleString('pt-BR') + ' ' + (n === 1 ? a : b);

// ---------- estado
const S = {books:{}, sessions:{}, notes:{}, plans:{}, goals:{daily:20, yearly:12}};
const ui = {seg:'main', tab:'lendo', sel:null, filter:'todos', q:'', sort:'rec', nq:'', nb:'', edit:null, color:0, rate:0, cover:'', hex:'', fin:null};
let base = null, dbRef = null, ready = false;
const list = k => Object.values(S[k]);
const pct = b => b.status === 'lido' ? 100 : Math.min(100, Math.round(b.page / b.pages * 100));
const color = b => /^#[0-9a-f]{6}$/.test(b.hex) ? b.hex : COLORS[b.color % COLORS.length] || COLORS[0];
const okImg = u => /^(https:\/\/|data:image\/jpeg;base64,)/.test(u || '');
const none = b => `<span class="cv no">${esc(b.title || 'Sem capa')}${b.author ? `<small>${esc(b.author)}</small>` : ''}</span>`;
const cover = b => okImg(b.cover) ? `<span class="cv"><img crossorigin="anonymous" src="${esc(b.cover)}" alt="" data-img="${esc(b.id)}"></span>` : none(b);
document.addEventListener('error', e => { const i = e.target; if (i.crossOrigin && i.dataset?.img != null && i.src.startsWith('http')) { const u = i.src; i.removeAttribute('crossorigin'); i.src = u; return; } if (i.dataset?.th != null) { const b = i.closest('.strip button'); b ? b.remove() : i.parentElement.outerHTML = none({title:''}); } else if (i.dataset?.img != null) i.parentElement.outerHTML = none(S.books[i.dataset.img] || {title:''}); }, true);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// ---------- gravação: uma por vez, na ordem
let queue = Promise.resolve();
function save(kind, id, val) {
  if (!base) { toast('Seus dados ainda não abriram. Nada foi salvo.'); return false; }
  changed(); if (kind === 'goals') S.goals = val; else if (val) S[kind][id] = {...val, id}; else delete S[kind][id];
  const ref = dbRef.doc(base + '/lists/' + kind + '/' + id);
  const run = () => val ? ref.set(val) : ref.delete();
  queue = queue.then(run).catch(() => toast('Não consegui salvar. O espaço do navegador pode estar cheio.', 'Tentar de novo', () => { queue = queue.then(run).then(() => toast('Salvo')).catch(() => toast('Ainda não deu. Sua mudança não foi salva.')); }));
  return true;
}
const strip = o => { const {id, ...r} = o; return r; };

// ---------- aviso com desfazer
let tt;
function toast(msg, act, fn) {
  const t = $('toast'), host = document.querySelector('dialog[open]') || document.body;
  host.append(t); t.firstElementChild.textContent = msg;
  const b = t.lastElementChild; b.hidden = !act; b.textContent = act || ''; b.onclick = () => { t.hidden = true; fn(); };
  t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, act ? 8000 : 4000);
  if (move()) gsap.fromTo(t, {y:16, opacity:0}, {y:0, opacity:1, duration:.3, ease:'power3.out'});
}

// ---------- contas
const pagesOn = d => list('sessions').reduce((n, s) => n + (s.date === d ? s.pages : 0), 0);
const streak = () => game().streak;
function pace(b) {
  const from = plus(today(), -13), ss = list('sessions').filter(s => s.book === b.id && s.date >= from);
  if (!ss.length) return 0;
  const first = ss.map(s => s.date).sort()[0];
  return ss.reduce((n, s) => n + s.pages, 0) / (between(first, today()) + 1);
}
function outlook(b) {
  const left = b.pages - b.page, out = [], r = pace(b), mine = planOf(b.id), sc = mine && sched(mine, b);
  if (sc?.end) return [`Pelo planner, termina em ${nice(sc.end)}, com ${pl(sc.each, 'página', 'páginas')} por dia de leitura.`, timeLeft(b)].filter(Boolean).join(' ');
  if (b.due) {
    const d = between(today(), b.due);
    out.push(d < 0 ? `O prazo era ${nice(b.due)}. Faltam ${pl(left, 'página', 'páginas')}.` : `Para terminar até ${nice(b.due)}: ${pl(Math.ceil(left / (d + 1)), 'página', 'páginas')} por dia.`);
  }
  if (r > 0) { const n = Math.ceil(left / r); out.push(n > 730 ? 'No ritmo atual, leva mais de dois anos.' : `No seu ritmo, termina em ${nice(plus(today(), n))}.`); }
  else if (!b.due) out.push(`Faltam ${pl(left, 'página', 'páginas')}.`);
  const h = timeLeft(b); if (h) { const i = out.findIndex(x => x.startsWith('Faltam ')); if (i >= 0) out[i] = h; else out.push(h); }
  return out.join(' ');
}

// ---------- desenho
const star = '<svg viewBox="0 0 24 24" class="@"><path d="M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.900l-5.600 3.100 1.300-6.200L3 9.500l6.300-.7z"/></svg>';
const stars = n => n ? `<span class="stars" role="img" aria-label="Nota ${n} de 5">${[1,2,3,4,5].map(i => star.replace('@', i <= n ? 'y' : '')).join('')}</span>` : '';
const reading = () => list('books').filter(b => b.status === 'lendo').sort((a, b) => (b.touched || 0) - (a.touched || 0) || a.id.localeCompare(b.id));

