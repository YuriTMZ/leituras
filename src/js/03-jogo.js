// ---------- jogo: tudo sai das leituras registradas, nada é digitado; desfazer uma leitura desfaz os pontos
const GKEY = 'minhas-leituras-jogo';
const PLACES = [[1, 'Primeira página'], [2, 'Mesa de cabeceira'], [3, 'Prateleira'], [5, 'Estante cheia'], [7, 'Sala de leitura'], [9, 'Sebo de esquina'], [12, 'Biblioteca de bairro'], [15, 'Biblioteca municipal'], [19, 'Acervo raro'], [24, 'Biblioteca nacional'], [30, 'Biblioteca de Alexandria']];
const need = n => 25 * n * n + 25 * n - 50, place = n => PLACES.filter(p => p[0] <= n).pop()[1];
const monday = s => plus(s, -((day(s).getDay() + 6) % 7));
const MISSIONS = [
  ['dias4', 'Ler em 4 dias diferentes', 4, w => new Set(w.ss.map(s => s.date)).size, 'dias'], ['pag80', 'Ler 80 páginas', 80, w => w.ss.reduce((n, s) => n + s.pages, 0), 'páginas'],
  ['dia25', 'Ler 25 páginas em um só dia', 25, w => Math.max(0, ...Object.values(w.ss.reduce((o, s) => (o[s.date] = (o[s.date] || 0) + s.pages, o), {}))), 'páginas'], ['tempo60', 'Cronometrar 60 minutos de leitura', 60, w => Math.floor(w.ss.reduce((n, s) => n + (s.secs || 0), 0) / 60), 'min'],
  ['notas3', 'Guardar 3 trechos ou ideias', 3, w => w.ns.length, 'anotações'], ['relogio3', 'Fazer 3 leituras com o cronômetro', 3, w => w.ss.filter(s => s.secs).length, 'leituras'], ['fds', 'Ler no sábado ou no domingo', 1, w => +w.ss.some(s => day(s.date).getDay() % 6 === 0), 'dia']];
const weekly = m => { const k = Math.round((day(m) - new Date(2024, 0, 1)) / 6048e5), n = MISSIONS.length; return [0, 2, 4].map(i => MISSIONS[((k * 3 + i) % n + n) % n]); };
// [id, nome, descrição, alvo, valor atual, pétalas do selo, metal, o que vai no centro]
const ACH = [
  ['p1', 'Abrir o livro', 'Registre sua primeira leitura', 1, g => g.reads, 8, 0, 'livro'], ['p100', 'Cem páginas', 'Leia 100 páginas', 100, g => g.pages, 12, 0, '100'], ['p500', 'Quinhentas', 'Leia 500 páginas', 500, g => g.pages, 12, 1, '500'], ['p1000', 'Mil páginas', 'Leia 1.000 páginas', 1000, g => g.pages, 12, 2, '1k'], ['p5000', 'Cinco mil', 'Leia 5.000 páginas', 5000, g => g.pages, 12, 2, '5k'],
  ['l1', 'Ponto final', 'Termine um livro lido aqui no app', 1, g => g.books, 6, 0, '1'], ['l5', 'Cinco na estante', 'Termine 5 livros', 5, g => g.books, 6, 1, '5'], ['l12', 'Um por mês', 'Termine 12 livros', 12, g => g.books, 6, 2, '12'], ['l30', 'Estante inteira', 'Termine 30 livros', 30, g => g.books, 6, 2, '30'], ['tijolo', 'Tijolo', 'Termine um livro de 500 páginas ou mais', 500, g => g.thick, 6, 2, 'tijolo'],
  ['s3', 'Pegando o ritmo', 'Leia 3 dias seguidos', 3, g => g.best, 9, 0, '3'], ['s7', 'Semana cheia', 'Leia 7 dias seguidos', 7, g => g.best, 9, 1, '7'], ['s30', 'Virou hábito', 'Leia 30 dias seguidos', 30, g => g.best, 9, 2, '30'], ['s100', 'Cem dias', 'Leia 100 dias seguidos', 100, g => g.best, 9, 2, '100'],
  ['d50', 'Fôlego', 'Leia 50 páginas em um dia', 50, g => g.bestDay, 10, 1, 'folego'], ['h1', 'Uma hora inteira', 'Cronometre 60 minutos em uma leitura', 60, g => g.longest, 10, 1, 'relogio'], ['h10', 'Dez horas', 'Cronometre 10 horas no total', 10, g => g.hours, 10, 2, '10h'], ['manha', 'Primeira luz', 'Registre 5 leituras antes das 9 da manhã', 5, g => g.early, 10, 0, 'sol'],
  ['n1', 'Sublinhado', 'Guarde sua primeira anotação', 1, g => g.notes, 7, 0, 'aspas'], ['n25', 'Caderno cheio', 'Guarde 25 anotações', 25, g => g.notes, 7, 1, '25'], ['prazo', 'Na data', 'Termine um livro dentro do prazo', 1, g => g.onTime, 7, 1, 'check'], ['temas', 'Curiosidade', 'Termine livros de 3 assuntos diferentes', 3, g => g.subjects, 7, 1, 'temas'],
  ['m1', 'Missão cumprida', 'Complete as 3 missões de uma semana', 1, g => g.fullWeeks, 14, 1, 'estrela'], ['m8', 'Dois meses de missões', 'Complete as 3 missões em 8 semanas', 8, g => g.fullWeeks, 14, 2, '8']];
const PRIZES = {
  fita:{t:'Fita do marcador', o:[['vermelha', 'Vermelha', 1, '#d8342b'], ['cobre', 'Cobre', 2, '#e08a4f'], ['musgo', 'Musgo', 4, '#7fb069'], ['ceu', 'Céu', 6, '#6db7ff'], ['lavanda', 'Lavanda', 9, '#c3a3ff'], ['ouro', 'Ouro', 13, '#ffcf5c']]},
  lente:{t:'Lente', o:[['capsula', 'Cápsula', 1, {shape:'rectangle', size:35, aspect:1.45, corner:35, aberration:.9, ior:1.5}], ['gota', 'Gota', 3, {shape:'circle', size:38, aberration:.7, ior:1.5}], ['prisma', 'Prisma', 8, {shape:'rectangle', size:35, aspect:1.45, corner:35, aberration:3, ior:1.6}], ['lupa', 'Lupa larga', 11, {shape:'rectangle', size:35, aspect:2.1, corner:35, aberration:.8, ior:1.5}]]},
  luz:{t:'Luz da sala', o:[['capa', 'Da capa', 1, null], ['vela', 'Vela', 5, [255, 170, 84]], ['luar', 'Luar', 7, [140, 176, 255]], ['aurora', 'Aurora', 10, [92, 224, 178]]]}};
const chosen = k => { const o = PRIZES[k].o, c = o.find(x => x[0] === S.goals[k]); return c && c[2] <= (G?.level || 1) ? c : o[0]; };
let G = null, tint = null, night = false; try { night = localStorage.getItem('minhas-leituras-tema') === 'escuro'; document.documentElement.classList.toggle('noite', night); } catch {}
function game() {
  const ss = list('sessions').filter(s => s.pages > 0), ns = list('notes'), byDay = {}, g = {reads:ss.length, pages:0, notes:ns.length, longest:0, early:0};
  for (const s of ss) { byDay[s.date] = (byDay[s.date] || 0) + s.pages; g.pages += s.pages; g.longest = Math.max(g.longest, Math.floor((s.secs || 0) / 60)); if (new Date(s.at).getHours() < 9 && new Date(s.at).getHours() >= 4) g.early++; }
  g.hours = Math.floor(ss.reduce((n, s) => n + (s.secs || 0), 0) / 3600); g.bestDay = Math.max(0, ...Object.values(byDay));
  // sequência com folga: a cada 7 dias lidos ganha-se 1 folga (no máximo 2), que cobre um dia sem ler
  const days = Object.keys(byDay).sort(); let run = 0, best = 0, rest = 0, got = 0;
  if (days.length) for (let d = days[0], t = today(), i = 0; d <= t && i < 8000; d = plus(d, 1), i++) { if (byDay[d]) { run++; got++; if (got % 7 === 0) rest = Math.min(2, rest + 1); best = Math.max(best, run); } else if (d !== t) { if (rest && run) rest--; else { run = 0; got = 0; rest = 0; } } }
  Object.assign(g, {streak:run, best, rest});
  const read = new Set(ss.map(s => s.book)), done = list('books').filter(b => b.status === 'lido' && read.has(b.id)); g.books = done.length; g.thick = Math.max(0, ...done.map(b => b.pages)); g.onTime = done.filter(b => b.due && b.finishedAt && b.finishedAt <= b.due).length; g.subjects = new Set(done.map(b => plain(b.subject)).filter(Boolean)).size;
  const weeks = {}, wk = d => weeks[monday(d)] ??= {ss:[], ns:[]}; ss.forEach(s => wk(s.date).ss.push(s)); ns.forEach(n => wk(iso(new Date(n.at))).ns.push(n)); let mdone = 0; g.fullWeeks = 0;
  for (const [m, w] of Object.entries(weeks)) { const c = weekly(m).filter(x => x[3](w) >= x[2]).length; mdone += c; if (c === 3) g.fullWeeks++; }
  const now = monday(today()); g.missions = weekly(now).map(x => ({id:x[0], t:x[1], goal:x[2], unit:x[4], v:Math.min(x[2], x[3](weeks[now] || {ss:[], ns:[]}))}));
  g.xp = Object.values(byDay).reduce((n, p) => n + Math.min(300, p) + 10, 0) + g.books * 60 + Math.min(g.notes, 200) * 5 + mdone * 40 + g.fullWeeks * 60;
  g.level = 1; while (need(g.level + 1) <= g.xp) g.level++; g.from = g.level === 1 ? 0 : need(g.level); g.to = need(g.level + 1); g.part = (g.xp - g.from) / (g.to - g.from);
  g.ach = ACH.map(a => ({id:a[0], name:a[1], text:a[2], goal:a[3], v:Math.min(a[3], a[4](g)), n:a[5], tier:a[6], mid:a[7]})); g.won = g.ach.filter(a => a.v >= a.goal).map(a => a.id); return g;
}
// selos
const GLYPH = {livro:'M50 37c-6-5-15-5-21-3v29c6-2 15-2 21 3 6-5 15-5 21-3V34c-6-2-15-2-21 3zM50 37v29', tijolo:'M30 40h40v9H30zM30 52h40v9H30zM43 40v9M57 52v9', folego:'M28 44h30a7 7 0 1 0-7-7M28 52h40a7 7 0 1 1-7 7M28 60h18', relogio:'M50 32a18 18 0 1 0 .01 0zM50 40v11l7 5', sol:'M50 41a9 9 0 1 0 .01 0zM50 29v5M50 66v5M29 50h5M66 50h5M35 35l4 4M61 61l4 4M65 35l-4 4M39 61l-4 4', aspas:'M34 58c0-10 3-16 10-19M34 58h10V48H34M54 58c0-10 3-16 10-19M54 58h10V48H54', check:'M34 51l11 11 21-23', temas:'M38 36a8 8 0 1 0 .01 0zM62 36a8 8 0 1 0 .01 0zM50 54a8 8 0 1 0 .01 0z', estrela:'M50 31l5.600 12.400 13.400 1.500-10 9.200 2.800 13.300L50 60.700l-11.800 6.700L41 54.100l-10-9.200 13.400-1.500z'};
const METAL = [['#f3c6a0', '#a8643a', '#4a2410'], ['#f5f8fb', '#93a0b0', '#2b3440'], ['#fff0b8', '#cf9a2b', '#4d3300']];
const petal = (n, r, a) => { let d = ''; for (let i = 0; i <= 180; i++) { const t = i / 180 * 2 * Math.PI, q = r * (1 + a * Math.cos(n * t)); d += (i ? 'L' : 'M') + (50 + q * Math.sin(t)).toFixed(1) + ' ' + (50 - q * Math.cos(t)).toFixed(1); } return d + 'z'; };
function seal2(a, big) {
  const on = a.v >= a.goal, [l, m, k] = METAL[a.tier], id = 'g' + a.id + (big ? 'b' : ''), num = !GLYPH[a.mid], fs = a.mid.length > 2 ? 24 : 31;
  return `<svg viewBox="0 0 100 100" class="seal ${on ? 'on' : ''}" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${l}"/><stop offset=".55" stop-color="${m}"/><stop offset="1" stop-color="${l}"/></linearGradient></defs><path d="${petal(a.n, 43, .055)}" fill="${on ? `url(#${id})` : 'rgba(255,255,255,.07)'}"/><circle cx="50" cy="50" r="33" fill="none" stroke="${on ? k : '#fff'}" stroke-opacity="${on ? .35 : .16}" stroke-width="1.2"/>${num ? `<text x="50" y="${50 + fs * .35}" text-anchor="middle" font-size="${fs}" font-weight="500" font-family="Literata,Georgia,serif" fill="${on ? k : '#fff'}" fill-opacity="${on ? 1 : .42}">${a.mid}</text>` : `<path d="${GLYPH[a.mid]}" fill="none" stroke="${on ? k : '#fff'}" stroke-opacity="${on ? 1 : .42}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`}</svg>`;
}
const barra = (v, g) => `<span class="pbar"><i style="width:${Math.round(Math.min(1, v / g) * 100)}%"></i></span>`;
function drawGame() {
  if (!ready) return; const g = G = game();
  const lv = $('lv'), dn = g.missions.filter(m => m.v >= m.goal).length, nx = ITEMS.find(i => i[0] > g.level); lv.style.setProperty('--q', g.part * 100 + '%'); lv.innerHTML = lv.innerHTML || '<span class="lvn"></span><span class="xp"><b></b><i class="xpb"><i></i></i></span><span class="fg"></span>';
  lv.children[0].textContent = g.level; lv.querySelector('.xp b').textContent = place(g.level); lv.querySelector('.fg').innerHTML = FLAME + g.streak; lv.querySelector('.fg').classList.toggle('off', !pagesOn(today())); lv.setAttribute('aria-label', `Nível ${g.level}, ${place(g.level)}, ${g.streak} dias seguidos. Abrir jornada`);
  const keep = $('trail')?.scrollLeft;
  $('j-main').innerHTML = `<div class="scene"><button id="sala" aria-label="Mexer na biblioteca">${room(g)}</button><div class="plate"><span class="lvn">${g.level}</span><div><p class="nm">${place(g.level)}</p><span class="xpb big2"><i style="width:${(g.part * 100).toFixed(1)}%"></i><em>${(g.xp - g.from).toLocaleString('pt-BR')} / ${(g.to - g.from).toLocaleString('pt-BR')}</em></span></div></div></div>
  <div class="stats"><div>${COIN}<b>${g.xp.toLocaleString('pt-BR')}</b><small>pontos</small></div><div class="${pagesOn(today()) ? '' : 'off'}">${FLAME}<b>${g.streak}</b><small>${g.streak === 1 ? 'dia' : 'dias'}</small></div><div><svg viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5z" fill="#5fa8ff"/><path d="M12 5v14c-3-1.700-5-4.600-5-8V7z" fill="#a9d2ff"/></svg><b>${g.rest}</b><small>${g.rest === 1 ? 'folga' : 'folgas'}</small></div><div><svg viewBox="0 0 24 24"><path d="M8 13l-2 9 6-3 6 3-2-9z" fill="#e8604c"/><circle cx="12" cy="9" r="7.500" fill="#ffcf5c"/><circle cx="12" cy="9" r="4.500" fill="#e0a22e"/></svg><b>${g.won.length}</b><small>selos</small></div></div>
  <p class="soft hint">${pagesOn(today()) ? 'A leitura de hoje já conta para a sequência.' : g.streak ? 'Leia hoje para manter a sequência.' : 'Registre uma leitura para acender a chama.'} ${g.rest ? 'Uma folga cobre um dia sem ler.' : 'A cada 7 dias lidos você ganha uma folga.'}</p>
  <div class="card tr2"><h2>Trilha</h2>${trail(g)}${nx ? `<p class="soft">Próximo item da biblioteca: ${nx[1].toLowerCase()}, no nível ${nx[0]}.</p>` : ''}</div>
  <div class="card"><div class="mh"><div><h2>Missões da semana</h2><p class="soft">Mudam toda segunda.</p></div><div class="ch" aria-label="${dn === 3 ? 'Baú aberto' : `Baú: ${dn} de 3 missões`}">${chest(dn === 3)}<small>${dn === 3 ? 'Aberto' : dn + ' de 3'}</small></div></div>${g.missions.map(m => { const ok = m.v >= m.goal; return `<div class="mis ${ok ? 'ok' : ''}"><div><p>${m.t}</p><span class="xpb"><i style="width:${m.v / m.goal * 100}%"></i><em>${ok ? 'Cumprida' : `${m.v} de ${m.goal}`}</em></span></div><span class="gain">${COIN}40</span></div>`; }).join('')}<p class="soft" style="margin-top:14px">As três juntas abrem o baú, com mais 60 pontos.</p></div>
  <details class="card"><summary>Como ganho pontos</summary><p class="soft">1 por página registrada, até 300 por dia. Mais 10 por dia em que você lê, 5 por anotação, 40 por missão, 60 pelo baú e 60 por livro terminado aqui.</p></details>`;
  const tl2 = $('trail'); if (tl2) tl2.scrollLeft = keep || Math.max(0, 62 + (g.level - 1) * 78 - tl2.clientWidth / 2);
  const near = g.ach.filter(a => a.v < a.goal && a.v > 0).sort((a, b) => b.v / b.goal - a.v / a.goal)[0];
  $('j-ach').innerHTML = `<p class="big" style="margin-top:6px">${g.won.length} de ${ACH.length}</p><p class="soft">${near ? `Mais perto: ${near.name}, ${near.v.toLocaleString('pt-BR')} de ${near.goal.toLocaleString('pt-BR')}.` : 'Toque em um selo para ver como conseguir.'}</p><div class="seals">${g.ach.map(a => `<button data-seal="${a.id}" aria-label="${a.name}${a.v >= a.goal ? ', conquistado' : ', bloqueado'}">${seal2(a)}<span>${a.name}</span>${a.v < a.goal && a.v ? barra(a.v, a.goal) : ''}</button>`).join('')}</div>`;
  $('j-pri').innerHTML = Object.entries(PRIZES).map(([k, p]) => `<div class="card"><h2>${p.t}</h2><div class="opts">${p.o.map(o => { const open = o[2] <= g.level, on = chosen(k)[0] === o[0]; return `<button data-prize="${k}:${o[0]}" aria-pressed="${on}" class="${open ? '' : 'lock'}"><span class="sw ${k} ${o[0]}" style="${k === 'fita' ? `--s:${o[3]}` : k === 'luz' ? `--s:${o[3] ? `rgb(${o[3]})` : 'var(--glow)'}` : ''}"></span><b>${o[1]}</b><small>${open ? (on ? 'Em uso' : 'Usar') : 'Nível ' + o[2]}</small></button>`; }).join('')}</div></div>`).join('');
  for (const s of ['main', 'ach', 'pri', 'num']) $('j-' + s).hidden = s !== ui.seg; document.querySelectorAll('#jseg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.seg === ui.seg));
  prizes(); news();
}
let worn = '';
function prizes() { const k = ['fita', 'lente', 'luz'].map(k => chosen(k)[0]).join(); if (k === worn) return; worn = k; rule.ribbon = chosen('fita')[3]; rule.gl?.setOptions(chosen('lente')[3]); rule.draw(); if (tint) light(tint); }
// comemorações: uma por vez, nunca por cima de outra janela
const wins = [];
function news() {
  const old = readKey(GKEY); if (!old || !Array.isArray(old.seen)) { writeKey(GKEY, {seen:G.won, level:G.level}); if (G.won.length) wins.push({k:'start'}); }
  else { const fresh = G.ach.filter(a => a.v >= a.goal && !old.seen.includes(a.id)), up = G.level > (old.level || 1); if (fresh.length || up) { writeKey(GKEY, {seen:[...new Set([...old.seen, ...G.won])], level:Math.max(old.level || 1, G.level)}); fresh.forEach(a => wins.push({k:'ach', a})); if (up) wins.push({k:'level', from:old.level || 1}); } }
  if (wins.length) setTimeout(party, 1500);
}
function party() {
  if (!wins.length || document.querySelector('dialog[open]')) return; const w = wins.shift();
  const free = w.k === 'level' ? Object.entries(PRIZES).flatMap(([k, p]) => p.o.filter(o => o[2] > w.from && o[2] <= G.level).map(o => `${k} ${o[1]}`)).concat(ITEMS.filter(i => i[0] > w.from && i[0] <= G.level).map(i => i[1].toLowerCase())) : [];
  show2(w.k === 'ach' ? {art:seal2(w.a, 1), t:w.a.name, p:w.a.text + '.', s:'Conquista nova'} : w.k === 'level' ? {art:`<div class="orb"><b>${G.level}</b></div>`, t:place(G.level), p:place(G.level) !== place(w.from) ? 'Sua biblioteca cresceu.' : 'Sua biblioteca subiu de nível.', s:free.length ? 'Você ganhou: ' + free.join(', ') : `Nível ${G.level}`, go:true} : {art:`<div class="orb"><b>${G.level}</b></div>`, t:place(G.level), p:`Suas leituras até aqui já valem ${G.xp.toLocaleString('pt-BR')} pontos e ${pl(G.won.length, 'conquista', 'conquistas')}.`, s:'Sua leitura agora constrói uma biblioteca', start:1}, true);
}
function show2(o, fest) {
  $('w-art').innerHTML = o.art; $('w-t').textContent = o.t; $('w-p').textContent = o.p; $('w-s').textContent = o.s; $('w-go').hidden = !(o.go || o.start); $('w-go').textContent = 'Ver biblioteca'; $('w-go').dataset.go = 'main'; $('d-win').showModal();
  $('d-win').classList.toggle('fest', !!fest); if (fest) play([523, 659, 784, 1047], .1); if (!fest || !move()) return; const art = $('w-art').firstElementChild, bits = $('w-bits');
  gsap.fromTo(art, {rotationY:-540, scale:.3, opacity:0, transformPerspective:700}, {rotationY:0, scale:1, opacity:1, duration:1.25, ease:'power3.out', clearProps:'transform,opacity'}); gsap.from('#w-t,#w-p,#w-s', {y:18, opacity:0, stagger:.08, delay:.45, duration:.5, ease:'power3.out', clearProps:'transform,opacity'});
  bits.innerHTML = '<i></i>'.repeat(18); [...bits.children].forEach((b, i) => { const a = i / 18 * 6.283, r = 90 + (i * 37 % 70); gsap.fromTo(b, {x:0, y:0, scale:.4, opacity:1, rotation:0}, {x:Math.cos(a) * r, y:Math.sin(a) * r + 26, rotation:(i % 2 ? 1 : -1) * 220, scale:1, opacity:0, delay:.35, duration:1.3, ease:'power2.out'}); }); setTimeout(() => bits.innerHTML = '', 2200);
}
document.querySelectorAll('dialog').forEach(d => d.addEventListener('close', () => setTimeout(party, 350)));
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
  if (t.id === 'sala') { play([660]); if (move()) gsap.fromTo('.room .it', {y:0}, {keyframes:[{y:-7, duration:.16}, {y:0, duration:.4, ease:'bounce.out'}], stagger:.04, clearProps:'transform'}); }
  else if (t.id === 'som') { snd = !snd; try { localStorage.setItem('minhas-leituras-som', snd ? '1' : '0'); } catch {} sndBtn(); play([660, 880]); toast(snd ? 'Som ligado' : 'Som desligado'); }
  else if (d.seg) { ui.seg = d.seg; drawGame(); seg(); }
  else if (d.seal) { const a = G.ach.find(a => a.id === d.seal), on = a.v >= a.goal; show2({art:seal2(a, 1), t:a.name, p:a.text + '.', s:on ? 'Conquistado' : `${a.v.toLocaleString('pt-BR')} de ${a.goal.toLocaleString('pt-BR')}`}); }
  else if (d.prize) { const [k, v] = d.prize.split(':'), o = PRIZES[k].o.find(o => o[0] === v); if (o[2] > G.level) return toast(`${o[1]} libera no nível ${o[2]}. Você está no ${G.level}.`); if (save('goals', 'main', {...S.goals, [k]:v})) { drawGame(); document.querySelector(`[data-prize="${d.prize}"]`)?.focus({preventScroll:true}); toast(k === 'luz' ? 'Luz trocada' : 'Trocado. Veja na aba Lendo.'); } }
  else if (d.go) { $('d-win').close(); ui.seg = d.go; tab('metas'); drawGame(); }
});
const sndBtn = () => { $('som').setAttribute('aria-pressed', snd); $('som').setAttribute('aria-label', snd ? 'Som ligado' : 'Som desligado'); }; sndBtn();
function seg() { const tt = $('trail'); if (tt && ui.seg === 'main') tt.scrollLeft = Math.max(0, 62 + (G.level - 1) * 78 - tt.clientWidth / 2); if (!move()) return; if (ui.seg === 'main') gsap.from('.room .it', {scale:0, transformOrigin:'50% 100%', opacity:0, duration:.55, stagger:.06, delay:.1, ease:'back.out(1.7)', clearProps:'transform,opacity'}); if (ui.seg === 'ach') gsap.from('.seals button', {scale:.5, opacity:0, duration:.5, stagger:{amount:.4}, ease:'back.out(1.6)', clearProps:'transform,opacity'}); else rise(`#j-${ui.seg} .stats > div`, {y:20, scale:.8, ease:'back.out(1.7)'}); watch(); gsap.from('.plate .xpb i', {scaleX:0, transformOrigin:'0 50%', duration:1, delay:.35, ease:'power3.out', clearProps:'transform'}); }

