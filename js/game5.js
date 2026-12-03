'use strict';
// v4: corpo a corpo útil, faca com mais usos, comerciante, pesca com minijogo, animais de fazenda, bases, eventos, dicas
(function (K) {
  const G = K.G, O = K.O, T = K.T, rnd = Math.random, I = K.ITEMS;
  function add(id, name, cat, o) { o = o || {}; o.id = id; o.name = name; o.cat = cat; o.sz = o.sz || [1, 1]; if (o.w == null) o.w = .1; o.stack = o.stack || 1; o.col = o.col || '#8a8680'; if (o.loot == null) o.loot = 1; o.tier = o.tier || 1; I[id] = o; return o; }
  // ---------- itens ----------
  add('spear', 'Lança improvisada', 'melee', { dmg: 30, cd: .7, w: .8, sz: [1, 3], cut: false, axe: false, col: '#a3adb3', reach: 2.1, loot: 0 });
  add('cigs', 'Maço de cigarros', 'mat', { col: '#d8d4c8', stack: 20, w: .02, loot: .5 });
  add('fencekit', 'Kit de cerca', 'kit', { col: '#a07a45', sz: [2, 2], w: 2, kit: 'fencekit', loot: 0 });
  add('gatekit', 'Kit de portão', 'kit', { col: '#7a5a30', sz: [2, 2], w: 3, kit: 'gatekit', loot: 0 });
  const FISH = { carp: ['Carpa crua', '#8a8a60'], pike: ['Lúcio cru', '#6a8a5a'], trout: ['Truta crua', '#a8a8a0'], salmon: ['Salmão cru', '#d9805a'] };
  for (const k in FISH) add(k, FISH[k][0], 'food', { f: 14, wtr: 0, w: .5, shelf: 1, col: FISH[k][1], raw: 1, cook: 'cookfish', loot: 0 });
  K.RECIPES.unshift({ a: 'stick', b: '#cut', na: 2, out: [['spear', 1]], keepB: 1, msg: 'Você afiou uma lança.' },
    { a: 'stick', b: 'rope', na: 4, out: [['fencekit', 2]], msg: 'Kits de cerca prontos.' },
    { a: 'wallkit', b: 'nails', nb: 6, out: [['gatekit', 1]], msg: 'Portão de madeira pronto.' });
  K.buildPools();
  const baseStart = G.start, baseUpdate = G.update, baseKey = G.key, baseFind = G.findInteract, baseInter = G.interact, baseActs = G.itemActions, baseBuild = G.build;
  const dirName = (dx, dy) => ['sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste', 'norte', 'nordeste', 'leste'][Math.round(((Math.atan2(dy, dx) * 180 / Math.PI) + 360) % 360 / 45) % 8];

  // ---------- animais de fazenda ----------
  Object.assign(G.AT, {
    chicken: { hp: 8, sp: 3, aggro: 0, name: 'Galinha', meat: 1, pelt: 0, col: '#e6e0d0', sz: .5 },
    sheep: { hp: 50, sp: 2.6, aggro: 0, name: 'Ovelha', meat: 3, pelt: 1, col: '#d8d4c8', sz: .9 },
    cow: { hp: 120, sp: 2.4, aggro: 0, name: 'Vaca', meat: 6, pelt: 2, col: '#6a4a38', sz: 1.4 }
  });

  // ---------- início ----------
  G.start = function () {
    G.fishing = null; G.trader = null; G.evT3 = 700; G.hintQ = [];
    baseStart.apply(G, arguments);
    const P = G.P, W = G.W;
    if (P.eq.mel && !P.hand) P.hand = 'mel';
    for (const b of W.blds) if (b && (b.kind === 'barn')) { for (const sp of ['cow', 'cow', 'sheep', 'sheep', 'chicken', 'chicken', 'chicken']) W.asp.push({ x: b.x + b.w / 2 + (rnd() - .5) * (b.w + 8), y: b.y + b.h + 2 + rnd() * 5, sp, alive: false, cd: 0 }); }
    const s = G.randomSpot(10, 17);
    if (s) { G.trader = { x: s.x + .5, y: s.y + .5, look: { skin: '#d9a577', hair: '#4a3a28', shirt: '#7a6a3a', pants: '#3a3a42', boots: '#2a1e18', jacket: '#5a4a2a', hat: '#7a6a3a', pack: '#4f5a3a' } }; G.fires.push({ x: s.x + 1.6, y: s.y + .5, fuel: 1e9 }); }
    G.hintQ = [[4, 'Clique esquerdo ataca · botão direito = golpe forte. Tecla 3 empunha a arma branca.'], [10, 'Dica: botão direito em um item do inventário mostra as ações (cortar, plantar, ferver...).'], [16, G.trader ? 'Há um comerciante acampado perto daqui. Troque itens por maços de cigarro.' : 'Procure abrigo e comida.']];
  };

  // ---------- facas e ferramentas ----------
  G.itemActions = function (it, loc) {
    const A = baseActs(it, loc), d = I[it.id], P = G.P;
    if (d.cut) {
      for (const o of [['rag', 'Cortar pano em trapos'], ['log', 'Cortar tronco em gravetos'], ['pelt', 'Curtir pele (couro)'], ['stick', 'Afiar graveto (lança)']]) {
        const f = K.findItem(P, q => q.id === o[0]); if (f && (o[0] !== 'stick' || f.it.q >= 2)) A.unshift({ l: o[1], fn: () => G.combine(f.it, it) });
      }
    }
    if (d.cat === 'cloth' && loc !== 'slot' && K.findItem(P, q => I[q.id].cut)) A.push({ l: 'Rasgar em trapos', fn: () => G.act('Rasgando...', 3, () => { if (!G.detach(it)) return; const n = 2 + Math.floor((d.ins || 0) / 3); const r = K.item('rags', n); if (!K.addToInv(P, r)) G.gi.push({ x: P.x, y: P.y, it: r, t: G.t }); G.msg('Você obteve ' + n + ' trapos.', '#8ac060'); K.UI.refresh(); }) });
    if (d.liq != null && it.ml > 0 && it.dirty && G.nearFireD() < 3) A.unshift({ l: 'Ferver (fogueira)', fn: () => G.act('Fervendo...', 6, () => { it.dirty = false; G.msg('Água fervida e segura para beber.', '#6fa4ae'); K.UI.refresh(); }) });
    return A;
  };

  // ---------- construção ----------
  G.build = function (kit, x, y, silent) {
    if (kit !== 'fencekit' && kit !== 'gatekit') return baseBuild.apply(G, arguments);
    const W = G.W, i = y * W.N + x;
    if (kit === 'fencekit') W.obj[i] = O.FENCE; else { W.wallBlock(x, y, 1, 1, { c: '#7a5a30', pat: 'wood' }, 26); W.obj[i] = O.DOORC; }
    if (!silent) { G.struct = G.struct || []; G.struct.push({ kit, x, y }); }
  };

  // ---------- pesca com minijogo ----------
  const FISHMAP = { moscow: ['carp', 'pike', 'trout'], rio: ['carp', 'pike'], alaska: ['salmon', 'trout', 'trout'], cairo: ['carp'], pripyat: ['carp', 'pike'] };
  G.interact = function () {
    const f = G.fishing;
    if (f) { if (f.bit) { const sp = K.pick(rnd, FISHMAP[G.map.id] || ['carp']); const it = K.item(sp, 1, { born: G.T.tot }); if (!K.addToInv(G.P, it)) G.gi.push({ x: G.P.x, y: G.P.y, it, t: G.t }); G.msg('Você fisgou ' + I[sp].name.toLowerCase() + '!', '#6fa4ae'); G.P.act = null; G.fishing = null; K.UI.refresh(); } else { G.msg('Calma, espere o peixe morder...', '#a89968'); } return; }
    const h = G.findInteract();
    if (h && h.type === 'fish') { G.fishing = { t: 0, bite: 3 + rnd() * 7, bit: false }; G.act('Pescando... (aperte E quando morder)', 40, () => { G.fishing = null; }, false); return; }
    if (h && h.type === 'trade') { G.tradeUI(); return; }
    baseInter();
  };
  G.findInteract = function () {
    const h = baseFind(), t = G.trader, P = G.P; if (G.running && t && P.alive && !P.drive && (!h || h.type !== 'item') && Math.hypot(t.x - P.x, t.y - P.y) < 2.8) return { type: 'trade', text: 'Negociar com o comerciante (maços de cigarro)' };
    return h;
  };

  // ---------- comerciante ----------
  const STOCK = ['beans', 'tuna', 'soda', 'bottle', 'bandage', 'pain', 'antib', 'battery', 'lighter', 'map', 'compass', 'rope', 'nails', 'hoe', 'kabar', 'sTomato', 'sPotato', 'sCarrot', 'sCabbage', 'sPumpkin', 'sGarlic', 'flash', 'bpschool'];
  function val(d) { return Math.max(1, Math.round((d.tier || 1) * 2 + (d.f || 0) / 10 + (d.dmg || 0) / 20 + (d.cat === 'gun' ? 10 : 0) + (d.cat === 'med' ? 3 : 0) + (d.cat === 'ammo' ? .3 : 0) + (d.cat === 'cloth' ? (d.ins || 0) / 2 : 0))); }
  G.tradeClose = function () { K.UI.trading = false; const el = document.getElementById('trade'); if (el) el.classList.add('hidden'); };
  G.tradeUI = function () {
    const UI = K.UI, P = G.P; UI.trading = true; UI.close();
    let el = document.getElementById('trade'); if (!el) { el = document.createElement('div'); el.id = 'trade'; el.className = 'trade'; document.getElementById('ui').appendChild(el); } el.classList.remove('hidden');
    const draw = () => {
      el.innerHTML = ''; const mk = (t, c, p, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; if (p) p.appendChild(e); return e; };
      const packs = K.countItem(P, q => q.id === 'cigs'); mk('h2', '', el, 'Posto de Troca — você tem ' + packs + ' maço(s) de cigarro'); const x = mk('button', 'btn', el, 'Fechar'); x.onclick = G.tradeClose;
      const cols = mk('div', 'tcols', el), L = mk('div', 'tcol', cols, '<h3>Comprar</h3>'), R = mk('div', 'tcol', cols, '<h3>Vender (1 unidade)</h3>');
      for (const id of STOCK) { const d = I[id]; if (!d) continue; const pr = Math.max(1, Math.ceil(val(d) * 1.5)); const b = mk('button', 'trow', L, d.name + ' <b>' + pr + '</b>'); b.onclick = () => { if (K.countItem(P, q => q.id === 'cigs') < pr) { G.msg('Cigarros insuficientes.', '#a89968'); return; } const it = K.item(id, 1); if (d.cat === 'gun') it.ammo = 0; if (!K.addToInv(P, it)) { G.msg('Sem espaço no inventário.', '#a02a24'); return; } K.takeItem(P, q => q.id === 'cigs', pr); draw(); }; }
      const seen = [];
      for (const g of K.gridsOf(P)) for (const it of g.grid.items) { if (it.id === 'cigs') continue; const d = I[it.id], pr = Math.max(1, Math.floor(val(d) * .6)); const b = mk('button', 'trow', R, d.name + (it.q > 1 && d.stack > 1 ? ' ×' + it.q : '') + ' <b>+' + pr + '</b>'); b.onclick = () => { if (!G.detachN(it, 1)) return; const c = K.item('cigs', pr); if (!K.addToInv(P, c)) G.gi.push({ x: P.x, y: P.y, it: c, t: G.t }); draw(); }; }
    };
    draw();
  };

  // ---------- eventos extras + dicas + tiros de visão ----------
  function events(dt) {
    const P = G.P, W = G.W; if (!P.alive) return;
    G.evT3 -= dt;
    if (G.evT3 <= 0) {
      G.evT3 = 1000 + rnd() * 900; const s = G.randomSpot(60, 140);
      if (s) {
        if (rnd() < .5) { for (let k = 0; k < 2; k++) { const x = s.x + k * 2, y = s.y; if (!W.solid(x, y) && !W.obj[y * W.N + x]) { const c = W.addCont(x, y, 'milcrate', 'barracks', 4, 0); c.t = -999; } } G.fires.push({ x: s.x + 1, y: s.y + 1, fuel: 400, flare: 1 }); G.fx.push({ x: s.x + 1, y: s.y + 1, t: 400, smoke: 1 }); G.msg('Um avião passou jogando suprimentos ao ' + dirName(s.x - P.x, s.y - P.y) + '. Há fumaça colorida no local!', '#d8c898'); K.Audio.boom(60); }
        else { for (let k = 0; k < 4; k++) G.gas.push({ x: s.x + (rnd() - .5) * 8, y: s.y + (rnd() - .5) * 8, t: 260 }); for (let k = 0; k < 7; k++) W.zsp.push({ x: s.x + (rnd() - .5) * 10, y: s.y + (rnd() - .5) * 10, kind: 'chem', sleep: false, alive: false, cd: 0, bid: 0 }); G.msg('ALERTA: nuvem tóxica detectada ao ' + dirName(s.x - P.x, s.y - P.y) + '. Use máscara de gás!', '#a8c040'); }
      }
    }
  }
  G.update = function (dt) {
    if (G.running && G.W && G.P) {
      const P = G.P;
      events(dt);
      for (let i = G.hintQ.length - 1; i >= 0; i--) if (G.t >= G.hintQ[i][0]) { G.msg(G.hintQ[i][1], '#d8c898'); G.hintQ.splice(i, 1); }
      const f = G.fishing;
      if (f) {
        if (!P.act) G.fishing = null;
        else { f.t += dt; if (!f.bit && f.t > f.bite) { f.bit = true; f.bt = 0; G.msg('PEIXE MORDEU! Aperte E!', '#6fa4ae'); K.Audio.click(); } else if (f.bit) { f.bt += dt; if (f.bt > 1.4) { G.msg('O peixe escapou.', '#a89968'); P.act = null; G.fishing = null; } } }
      }
    }
    baseUpdate(dt);
  };
  G.key = function (code) {
    const P = G.P;
    if (code === 'KeyH' && P && P.drive) { G.noise(P.drive.x, P.drive.y, 70, 'horn'); K.Audio.horn(); return; }
    baseKey(code);
  };
})(window.KZ);
