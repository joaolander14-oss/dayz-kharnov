'use strict';
(function (K) {
  const G = K.G, S = K.S, def = id => K.ITEMS[id];
  const UI = K.UI = { cont: null, inv: false, map: false, menuOpen: true, dead: false, drag: null };
  const CELL = 30;
  const $ = (t, c, p, h) => { const e = document.createElement(t); if (c) e.className = c; if (p) p.appendChild(e); if (h != null) e.innerHTML = h; return e; };
  let root, hud, invEl, mapEl, menuEl, deathEl, tip, ctxEl, loadEl, bannerEl, promptEl, progEl, msgEl, stEl, hotEl, tagEl;
  let reg = [], lastMsgKey = '', bannerT = 0, invT = 0;
  const ico = {};

  UI.init = function () {
    root = document.getElementById('ui');
    hud = $('div', 'hud', root);
    msgEl = $('div', 'msgs', hud); promptEl = $('div', 'prompt', hud); progEl = $('div', 'prog', hud, '<div></div><span></span>');
    bannerEl = $('div', 'banner', hud); stEl = $('div', 'stats', hud); tagEl = $('div', 'tags', hud); hotEl = $('div', 'hotbar', hud);
    for (const n of ['heart', 'blood', 'food', 'water', 'temp', 'stam', 'rad']) {
      const col = { heart: '#c04a3a', blood: '#a02a24', food: '#c9a24a', water: '#6fa4ae', temp: '#d9722e', stam: '#8a9a50', rad: '#c8d040' }[n];
      const d = $('div', 'st st-' + n, stEl); const im = $('img', '', d); im.src = ico[n] || (ico[n] = S.hudIcon(n, col)); $('div', 'bar', d, '<i style="background:' + col + '"></i>');
    }
    invEl = $('div', 'inv hidden', root); mapEl = $('div', 'mapov hidden', root); menuEl = $('div', 'menu', root); deathEl = $('div', 'death hidden', root);
    tip = $('div', 'tip hidden', root); ctxEl = $('div', 'ctx hidden', root); loadEl = $('div', 'loading hidden', root, 'Gerando mundo...');
    document.addEventListener('mousedown', e => { if (!ctxEl.contains(e.target)) ctxEl.classList.add('hidden'); });
    document.addEventListener('mousemove', e => { if (UI.drag) { UI.drag.el.style.left = e.clientX - UI.drag.ox + 'px'; UI.drag.el.style.top = e.clientY - UI.drag.oy + 'px'; } if (!tip.classList.contains('hidden')) { tip.style.left = Math.min(innerWidth - 230, e.clientX + 14) + 'px'; tip.style.top = Math.min(innerHeight - 160, e.clientY + 12) + 'px'; } });
    document.addEventListener('mouseup', e => { if (UI.drag) dropDrag(e); });
    UI.menu();
  };
  UI.blocking = () => UI.inv || UI.map || UI.menuOpen || UI.dead || UI.trading;
  UI.banner = name => { bannerEl.textContent = name; bannerEl.style.opacity = 1; bannerT = 4; };
  UI.keydown = function (code) {
    if (UI.drag && code === 'KeyR') { UI.drag.rot ^= 1; UI.drag.el.src = S.icon(def(UI.drag.it.id), UI.drag.rot); const d = def(UI.drag.it.id); UI.drag.el.style.width = (UI.drag.rot ? d.sz[1] : d.sz[0]) * CELL + 'px'; UI.drag.el.style.height = (UI.drag.rot ? d.sz[0] : d.sz[1]) * CELL + 'px'; return true; }
    return false;
  };
  UI.escape = function () {
    if (!ctxEl.classList.contains('hidden')) { ctxEl.classList.add('hidden'); return; }
    if (UI.trading) { G.tradeClose(); return; }
    if (UI.inv) { UI.close(); return; } if (UI.map) { UI.toggleMap(); return; }
    if (UI.dead || UI.menuOpen) return;
    K.Save.save(); UI.menu(true);
  };
  UI.toggleInv = function () { if (UI.dead || UI.menuOpen) return; if (UI.inv) UI.close(); else { UI.inv = true; UI.cont = null; invEl.classList.remove('hidden'); UI.refresh(); } };
  UI.open = function (c) { UI.cont = c; UI.inv = true; invEl.classList.remove('hidden'); UI.refresh(); };
  UI.close = function () { UI.inv = false; UI.cont = null; invEl.classList.add('hidden'); tip.classList.add('hidden'); ctxEl.classList.add('hidden'); if (UI.drag) { UI.drag.el.remove(); UI.drag = null; } };
  UI.toggleMap = function () {
    if (UI.dead || UI.menuOpen) return;
    if (UI.map) { UI.map = false; mapEl.classList.add('hidden'); return; }
    if (!G.hasMap()) { G.msg('Você precisa de um mapa.', '#a89968'); return; }
    UI.map = true; mapEl.classList.remove('hidden'); drawMap();
  };
  function drawMap() {
    const W = G.W, P = G.P, sz = Math.floor(Math.min(innerWidth * .94, innerHeight * .9)); mapEl.innerHTML = '';
    const c = $('canvas', '', mapEl); c.width = c.height = sz; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    x.drawImage(W.mini, 0, 0, sz, sz); const k = sz / W.N;
    x.fillStyle = 'rgba(40,30,10,.18)'; x.fillRect(0, 0, sz, sz);
    x.strokeStyle = 'rgba(30,24,10,.35)'; x.lineWidth = 1; for (let i = 1; i < 10; i++) { x.beginPath(); x.moveTo(i * sz / 10, 0); x.lineTo(i * sz / 10, sz); x.moveTo(0, i * sz / 10); x.lineTo(sz, i * sz / 10); x.stroke(); }
    x.font = 'bold 11px "Courier New", monospace'; x.textAlign = 'center';
    for (const l of W.locs) { if (l.type === 'water' || l.type === 'nature') continue; const big = ['city', 'airport', 'town', 'fortress', 'military', 'reactor', 'landmark'].indexOf(l.type) >= 0; if (!big && l.r < 14) continue; x.fillStyle = '#1a1208'; x.fillRect(l.x * k - 2, l.y * k - 2, 4, 4); x.fillStyle = 'rgba(240,226,180,.9)'; const tw = x.measureText(l.name).width; x.fillRect(l.x * k - tw / 2 - 2, l.y * k - 17, tw + 4, 12); x.fillStyle = '#2a1c08'; x.fillText(l.name, l.x * k, l.y * k - 7); }
    x.fillStyle = '#d02020'; x.beginPath(); x.arc(P.x * k, P.y * k, 5, 0, 6.3); x.fill(); x.strokeStyle = '#fff'; x.stroke();
    const t = $('div', 'maptitle', mapEl, G.map.name + ' — ' + G.map.country + ' &nbsp;(M para fechar)');
  }

  // ---------- inventário ----------
  function ic(it, rot) { return S.icon(def(it.id), rot != null ? rot : it.rot); }
  function describe(it) {
    const d = def(it.id); let s = '<b>' + d.name + '</b>';
    if (d.cat === 'gun') { s += '<br>' + (d.cal || '') + ' · ' + (d.mag ? 'carregador ' + d.mag : ''); s += '<br>Munição: ' + (it.ammo || 0) + '/' + G.magSize(it); const at = Object.keys(it.att || {}).filter(k => it.att[k]).map(k => def(it.att[k]).name); if (at.length) s += '<br>Acessórios: ' + at.join(', '); if (it.jam) s += '<br><span style="color:#d9722e">TRAVADA (T)</span>'; }
    if (d.cat === 'ammo') s += '<br>' + (d.cal || '') + ' × ' + it.q;
    else if (d.stack > 1) s += ' × ' + it.q;
    if (d.liq != null) s += '<br>' + (it.ml || 0) + '/' + d.liq + ' ml' + (it.ml && it.dirty ? ' (suja)' : '');
    if (it.batt != null && d.batt) s += '<br>Pilhas: ' + Math.round(it.batt) + '%';
    if (d.cat === 'food' && d.shelf < 900) { const ag = (G.T.tot - it.born) / 1440 / d.shelf; s += '<br>' + (ag > 1.7 ? '<span style="color:#6a7a30">Podre e mofado</span>' : ag > 1 ? '<span style="color:#8a9a50">Estragado</span>' : ag > .6 ? '<span style="color:#c8b060">Passando do ponto</span>' : 'Fresco'); }
    if (d.cat === 'cloth') s += '<br>Isolamento ' + (d.ins || 0) + (d.armor ? ' · Armadura ' + Math.round(d.armor * 100) : '');
    if (it.cond < .98) s += '<br>Condição ' + Math.round(it.cond * 100) + '%';
    s += '<br><span style="opacity:.6">' + K.weightOf(it).toFixed(2) + ' kg</span>';
    return s;
  }
  function badge(it) { const d = def(it.id); if (d.cat === 'gun') return (it.ammo || 0) + ''; if (d.stack > 1) return it.q > 1 ? '' + it.q : ''; if (d.liq != null && it.ml != null) return Math.round(it.ml / d.liq * 100) + '%'; return ''; }
  function hook(el, it, loc) {
    el.addEventListener('mouseenter', e => { if (UI.drag) return; tip.innerHTML = describe(it); tip.classList.remove('hidden'); });
    el.addEventListener('mouseleave', () => tip.classList.add('hidden'));
    el.addEventListener('mousedown', e => { if (e.button !== 0) return; e.preventDefault(); tip.classList.add('hidden'); startDrag(e, it); });
    el.addEventListener('contextmenu', e => { e.preventDefault(); showCtx(e, it, loc); });
    el.addEventListener('dblclick', e => { const a = G.itemActions(it, loc); if (a.length) { a[0].fn(); UI.refresh(); } });
  }
  function showCtx(e, it, loc) {
    ctxEl.innerHTML = ''; tip.classList.add('hidden');
    for (const a of G.itemActions(it, loc)) { const b = $('button', '', ctxEl, a.l); b.onclick = () => { ctxEl.classList.add('hidden'); a.fn(); UI.refresh(); }; }
    ctxEl.style.left = Math.min(innerWidth - 190, e.clientX) + 'px'; ctxEl.style.top = Math.min(innerHeight - 30 - ctxEl.children.length * 26, e.clientY) + 'px'; ctxEl.classList.remove('hidden');
  }
  function gridEl(g, title, owner, loc, parent) {
    const box = $('div', 'gbox', parent); if (title) $('div', 'gt', box, title);
    const el = $('div', 'grid', box); el.style.width = g.w * CELL + 'px'; el.style.height = g.h * CELL + 'px';
    el.style.backgroundSize = CELL + 'px ' + CELL + 'px'; el.dataset.g = reg.length; reg.push({ grid: g, owner });
    for (const it of g.items) {
      const d = def(it.id), w = it.rot ? d.sz[1] : d.sz[0], h = it.rot ? d.sz[0] : d.sz[1];
      const c = $('div', 'it', el); c.style.cssText = 'left:' + it.x * CELL + 'px;top:' + it.y * CELL + 'px;width:' + w * CELL + 'px;height:' + h * CELL + 'px';
      const im = $('img', '', c); im.src = ic(it); im.draggable = false; const b = badge(it); if (b) $('span', 'q', c, b);
      hook(c, it, loc);
    }
    return box;
  }
  function startDrag(e, it) {
    const d = def(it.id), el = document.createElement('img'); el.className = 'dragimg'; el.src = ic(it); el.draggable = false;
    const rot = it.rot || 0, w = (rot ? d.sz[1] : d.sz[0]) * CELL, h = (rot ? d.sz[0] : d.sz[1]) * CELL; el.style.width = w + 'px'; el.style.height = h + 'px';
    document.body.appendChild(el); UI.drag = { it, el, rot, ox: w / 2, oy: h / 2 }; el.style.left = e.clientX - w / 2 + 'px'; el.style.top = e.clientY - h / 2 + 'px';
  }
  function equipTo(it, slot) {
    const P = G.P, old = P.eq[slot]; G.detach(it); P.eq[slot] = it;
    if (old) { if (!K.addToInv(P, old)) G.dropItem(old); }
    if ((slot === 'prim' || slot === 'sec' || slot === 'mel') && !P.hand) P.hand = slot;
  }
  function dropDrag(e) {
    const D = UI.drag; UI.drag = null; D.el.remove(); const it = D.it, P = G.P, d = def(it.id);
    const t = document.elementFromPoint(e.clientX, e.clientY); if (!t) return;
    const gEl = t.closest('.grid'), sEl = t.closest('.slot'), gr = t.closest('.ground');
    if (gEl) {
      const r = reg[+gEl.dataset.g], rc = gEl.getBoundingClientRect(), rot = D.rot;
      const w = rot ? d.sz[1] : d.sz[0], h = rot ? d.sz[0] : d.sz[1];
      let x = Math.round((e.clientX - rc.left - w * CELL / 2) / CELL), y = Math.round((e.clientY - rc.top - h * CELL / 2) / CELL);
      x = Math.max(0, Math.min(r.grid.w - w, x)); y = Math.max(0, Math.min(r.grid.h - h, y));
      if (r.owner === it) { UI.refresh(); return; }
      const cx = Math.floor((e.clientX - rc.left) / CELL), cy = Math.floor((e.clientY - rc.top) / CELL);
      const tgt = r.grid.items.find(o => { if (o === it) return false; const od = def(o.id), ow = o.rot ? od.sz[1] : od.sz[0], oh = o.rot ? od.sz[0] : od.sz[1]; return cx >= o.x && cx < o.x + ow && cy >= o.y && cy < o.y + oh; });
      if (tgt) { G.combine(it, tgt); UI.refresh(); return; }
      if (r.grid.fits(it, x, y, rot, it)) { G.detach(it); it.rot = rot; r.grid.add(it, x, y); }
      else if (r.grid.fits(it, x, y, 1 - rot, it)) { G.detach(it); it.rot = 1 - rot; r.grid.add(it, x, y); }
      else G.msg('Não cabe aí.', '#a89968');
    } else if (sEl) {
      const slot = sEl.dataset.slot, cur = P.eq[slot];
      if (cur && (d.cat === 'att' || d.cat === 'ammo' || it.id === 'battery' || it.id === 'sewkit' || it.id === 'cleankit') && G.combine(it, cur)) { }
      else if (K.canEquip(slot, it)) { equipTo(it, slot); }
      else G.msg('Não vai nesse espaço.', '#a89968');
    } else if (gr || !t.closest('.inv')) { if (!t.closest('.inv') || gr) G.dropItem(it); }
    UI.refresh();
  }
  UI.refresh = function () {
    if (!UI.inv) return; const P = G.P; reg = []; invEl.innerHTML = ''; tip.classList.add('hidden');
    const left = $('div', 'col', invEl), mid = $('div', 'col mid', invEl), right = $('div', 'col', invEl);
    // esquerda: contêiner + chão
    if (UI.cont) {
      const c = UI.cont, h = $('div', 'panel', left); $('h3', '', h, K.CT[c.type][0]);
      const tk = $('button', 'btn', h, 'Pegar tudo'); tk.onclick = () => { for (const it of c.grid.items.slice()) { c.grid.remove(it); if (!K.addToInv(P, it)) { c.grid.items.push(it); break; } } UI.refresh(); };
      gridEl(c.grid, '', null, 'cont', h);
    }
    const gp = $('div', 'panel ground', left); $('h3', '', gp, 'Chão');
    const gl = $('div', 'glist', gp); let n = 0;
    for (const g of G.gi) { if (Math.hypot(g.x - P.x, g.y - P.y) > 1.6) continue; n++; const r = $('div', 'grow', gl); const im = $('img', '', r); im.src = ic(g.it, 0); const nm = $('span', '', r, def(g.it.id).name + (g.it.q > 1 && def(g.it.id).stack > 1 ? ' ×' + g.it.q : '')); hook(r, g.it, 'ground'); }
    if (!n) $('div', 'empty', gl, 'Nada aqui. Solte itens aqui para largá-los.');
    // meio: boneco
    const eq = $('div', 'panel doll', mid); $('h3', '', eq, 'Equipamento');
    const sg = $('div', 'slots', eq);
    for (const s of K.SLOTS) {
      const el = $('div', 'slot s-' + s, sg); el.dataset.slot = s; $('label', '', el, K.SLOTN[s]);
      const it = P.eq[s]; if (it) { const im = $('img', '', el); im.src = ic(it, 0); im.draggable = false; const b = badge(it); if (b && def(it.id).cat === 'gun') $('span', 'q', el, b); hook(el, it, 'slot'); if (P.hand === s) el.classList.add('hand'); }
    }
    const info = $('div', 'pinfo', eq, 'Peso: ' + K.invWeight(P).toFixed(1) + ' kg<br>Sangue: ' + Math.round(P.blood) + ' ml · Tipo ' + P.bt + '<br>Temp: ' + P.temp.toFixed(1) + '°C<br>Sujeira: ' + Math.round(P.dirt) + '%');
    // direita: grades das roupas
    for (const g of K.gridsOf(P)) { const p = $('div', 'panel', right); gridEl(g.grid, g.label, g.owner, 'grid', p); }
    if (!K.gridsOf(P).length) $('div', 'empty', right, 'Sem bolsos. Vista roupas com bolsos ou uma mochila.');
    $('div', 'help', invEl, 'Arraste · R gira · Botão direito: ações · Duplo clique: usar/equipar · Tab fecha');
  };

  // ---------- HUD ----------
  UI.update = function (dt) {
    if (UI.menuOpen) return; const P = G.P;
    bannerT -= dt; if (bannerT < 0) bannerEl.style.opacity = Math.max(0, 1 + bannerT * .8);
    // mensagens
    const ms = G.msgs.filter(m => G.t - m.t < 9), key = ms.map(m => m.t + m.text).join('|');
    if (key !== lastMsgKey) { lastMsgKey = key; msgEl.innerHTML = ''; for (const m of ms) { const d = $('div', '', msgEl); d.textContent = m.text; d.style.color = m.col; } }
    // barras
    const set = (n, v, warn) => { const el = stEl.querySelector('.st-' + n); el.querySelector('i').style.width = Math.max(0, Math.min(100, v)) + '%'; el.classList.toggle('low', !!warn); };
    set('heart', P.hp, P.hp < 35); set('blood', (P.blood - 2000) / 30, P.blood < 3500); set('food', P.food, P.food < 20); set('water', P.water, P.water < 20);
    set('temp', (P.temp - 32) / 8 * 100, P.temp < 35.2 || P.temp > 38.2); set('stam', P.sta, P.exhaust);
    const rd = stEl.querySelector('.st-rad'); rd.style.display = P.rad > 2 ? '' : 'none'; if (P.rad > 2) set('rad', P.rad / 1.1, P.rad > 50);
    // tags
    const tg = []; const A = (c, t) => tg.push('<span style="background:' + c + '">' + t + '</span>');
    if (P.grab) A('#6a1a1a', 'Agarrado! (E/Espaço)'); if (P.floor) A('#3a3a5a', 'Andar ' + (P.floor + 1)); if (P.bleed) A('#8a1a14', 'Sangrando' + (P.bleed > 1 ? ' ×' + P.bleed : '')); if (P.fract) A('#7a5a2a', 'Perna quebrada'); if (P.pain > 4) A('#7a3a2a', 'Dor'); if (P.cold > 5) A('#3a5a7a', 'Resfriado');
    if (P.infect > 5) A('#5a6a2a', 'Infecção'); if (P.cholera > 5) A('#4a6a30', 'Cólera'); if (P.salm > 5) A('#5a6a30', 'Salmonela'); if (P.poison > 5) A('#4a5a20', 'Veneno');
    if (P.swim) A('#2a6a9a', 'Nadando'); if (P.fat > 70) A('#4a4a6a', P.fat > 90 ? 'Exausto' : 'Cansado'); if (P.pan > 45) A('#7a2a4a', P.pan > 80 ? 'PÂNICO' : 'Nervoso'); if (P.od > 2) A('#6a2a6a', 'Dopado'); if (P.wet > 40) A('#3a6a7a', 'Molhado'); if (P.faint > 0) A('#222', 'Desmaiado'); if (P.rad > 10) A('#8a8a10', 'Radiação'); if (P.temp < 35) A('#2a5a8a', 'Hipotermia'); if (P.temp > 38.5) A('#aa4a1a', 'Febre');
    const th = tg.join(''); if (th !== tagEl._h) { tagEl.innerHTML = th; tagEl._h = th; }
    // barra de ação
    if (P.act) { progEl.style.display = 'block'; progEl.firstChild.style.width = P.act.t / P.act.dur * 100 + '%'; progEl.lastChild.textContent = P.act.label; } else progEl.style.display = 'none';
    // prompt
    let pt = ''; if (P.drive) { const dv = P.drive; promptEl.textContent = 'Vel ' + Math.round(Math.abs(dv.v) * 12) + ' km/h · Comb. ' + Math.round(dv.c.fuel) + '% · Lataria ' + Math.round(dv.hp) + '%  [G] sair'; } else if (P.alive && !UI.blocking() && !P.act && !P.placing) { const h = G.findInteract(); if (h) pt = (h.type === 'none' ? '' : '[E] ') + h.text; }
    if (!P.drive) promptEl.textContent = pt;
    // hotbar
    let hh = ''; for (const [s, k] of [['prim', 1], ['sec', 2], ['mel', 3]]) {
      const it = P.eq[s]; hh += '<div class="hb' + (P.hand === s ? ' sel' : '') + '"><b>' + k + '</b>';
      if (it) { hh += '<img src="' + ic(it, 0) + '">'; if (def(it.id).cat === 'gun') { const res = K.countItem(P, i => i.id === K.calId(def(it.id).cal)); hh += '<span>' + (P.reload && P.hand === s ? '...' : it.ammo + '/' + res) + (it.jam ? ' !' : '') + '</span>'; } }
      hh += '</div>';
    }
    if (hh !== hotEl._h) { hotEl.innerHTML = hh; hotEl._h = hh; }
    // refresh periódico do inventário
    if (UI.inv && !UI.drag) { invT -= dt; if (invT <= 0) { invT = .6; UI.refresh(); } if (UI.cont && Math.hypot(UI.cont.x + .5 - P.x, UI.cont.y + .5 - P.y) > 3.2) UI.close(); }
  };

  // ---------- morte ----------
  UI.showDeath = function (i) {
    UI.dead = true; UI.close(); if (UI.map) UI.toggleMap();
    const m = Math.floor(i.t / 60), s = Math.floor(i.t % 60);
    deathEl.innerHTML = '<h1>VOCÊ MORREU</h1><p class="cause">' + i.cause + '</p><div class="sum">Sobreviveu ' + i.days + ' dia(s) · ' + m + 'm' + String(s).padStart(2, '0') + 's<br>Zumbis abatidos: ' + i.kills + '<br>Distância: ' + i.dist + ' m</div>';
    const b = $('button', 'btn big', deathEl, 'Voltar ao menu'); b.onclick = () => { deathEl.classList.add('hidden'); UI.dead = false; UI.menu(); };
    setTimeout(() => deathEl.classList.remove('hidden'), 1800);
  };

  // ---------- menu ----------
  UI.loading = on => loadEl.classList.toggle('hidden', !on);
  UI.menu = function (paused) {
    UI.menuOpen = true; menuEl.classList.remove('hidden'); menuEl.innerHTML = ''; K.Audio.radio(false);
    const cfg = K.cfg; if (!cfg.opt) cfg.opt = { kit: 'normal', dens: 'normal' };
    $('h1', '', menuEl, 'KHARNOV'); $('div', 'sub', menuEl, 'Sobrevivência · 1987 · Zumbis · Sem fim');
    if (paused) { const r = $('button', 'btn big', menuEl, 'Retomar jogo'); r.onclick = () => { UI.menuOpen = false; menuEl.classList.add('hidden'); }; }
    const cards = $('div', 'cards', menuEl);
    for (const id in K.MAPS) {
      const m = K.MAPS[id], c = $('div', 'card', cards); $('h2', '', c, m.name); $('div', 'ct', c, m.country + ' · ' + m.diff); $('p', '', c, m.desc);
      const b = $('button', 'btn', c, 'Novo jogo'); b.onclick = () => { if (K.Save.has(id) && !confirm('Isso apaga o progresso salvo neste mapa. Continuar?')) return; try { localStorage.removeItem('kz_save_' + id); } catch (e) { } K.startGame(id, false); };
      const inf = K.Save.info(id); if (inf) { const cb = $('button', 'btn alt', c, 'Continuar (dia ' + inf.day + ')'); cb.onclick = () => K.startGame(id, true); }
    }
    const o = $('div', 'opts', menuEl);
    const sel = (lbl, key, opts, tgt) => { const l = $('label', '', o, lbl + ' '); const s = $('select', '', l); for (const [v, t] of opts) { const op = $('option', '', s, t); op.value = v; if (tgt[key] === v) op.selected = true; } s.onchange = () => { tgt[key] = s.value; }; };
    sel('Equipamento inicial', 'kit', [['minimo', 'Mínimo'], ['normal', 'Normal'], ['generoso', 'Generoso']], cfg.opt);
    sel('Zumbis', 'dens', [['low', 'Poucos'], ['normal', 'Normal'], ['high', 'Muitos']], cfg.opt);
    sel('Pele', 'skin', [['random', 'Aleatória']].concat(K.C.skin.map((c, i) => [c, 'Tom ' + (i + 1)])), cfg.opt);
    sel('Cabelo', 'hair', [['random', 'Aleatório'], ['#2a1e18', 'Preto'], ['#4a3a28', 'Castanho'], ['#8a6a48', 'Ruivo-escuro'], ['#c8a868', 'Loiro'], ['#6e1414', 'Vermelho'], ['#9a9a94', 'Grisalho']], cfg.opt);
    const zl = $('label', '', o, 'Zoom '); const zs = $('select', '', zl); for (const z of [2, 3, 4]) { const op = $('option', '', zs, z + 'x'); op.value = z; if (cfg.zoom === z) op.selected = true; } zs.onchange = () => { cfg.zoom = +zs.value; K.R.resize(); };
    const vl = $('label', '', o, '<input type="checkbox"' + (cfg.vhs ? ' checked' : '') + '> Efeito VHS'); vl.firstChild.onchange = e => { cfg.vhs = e.target.checked; };
    const vo = $('label', '', o, 'Volume <input type="range" min="0" max="1" step=".05" value="' + cfg.vol + '">'); vo.lastChild.oninput = e => { cfg.vol = +e.target.value; K.Audio.vol(cfg.vol); };
    $('div', 'help2', menuEl, 'WASD mover · Espaço pula cerca · G dirigir carro · Shift correr · C agachar · Z deitar · Mouse mirar · Clique atirar · Botão direito mirar · E interagir · Tab inventário · M mapa · F lanterna · R recarregar · 1/2/3 armas · Q alternar · T destravar');
  };
  UI.hideMenu = () => { UI.menuOpen = false; menuEl.classList.add('hidden'); };
})(window.KZ);
