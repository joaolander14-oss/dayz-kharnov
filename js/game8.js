'use strict';
// v7: corpos revistáveis, transfusão (tipo sanguíneo), mina terrestre, kit de limpeza, comboio militar
(function (K) {
  const G = K.G, O = K.O, rnd = Math.random, I = K.ITEMS;
  function add(id, name, cat, o) { o = o || {}; o.id = id; o.name = name; o.cat = cat; o.sz = o.sz || [1, 1]; if (o.w == null) o.w = .2; o.stack = o.stack || 1; o.col = o.col || '#8a8680'; if (o.loot == null) o.loot = 1; o.tier = o.tier || 1; I[id] = o; return o; }
  const BT = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  for (const t of BT) add('blood_' + t, 'Bolsa de sangue ' + t, 'med', { col: '#8a1a14', w: .5, loot: .35, tier: 2, bt: t });
  add('landmine', 'Mina terrestre', 'kit', { col: '#4a5230', w: 2, sz: [2, 2], loot: .25, tier: 3 });
  add('cleankit', 'Kit de limpeza de arma', 'tool', { col: '#6a5a38', w: .4, loot: .8, tier: 1 });
  add('whetstone', 'Pedra de afiar', 'tool', { col: '#8a8a86', w: .3, loot: .6 });
  K.buildPools();
  const compat = (d, r) => { const dr = d.slice(-1), rr = r.slice(-1), da = d.slice(0, -1), ra = r.slice(0, -1); if (dr === '+' && rr === '-') return false; if (da === 'O') return true; if (ra === 'AB') return true; return da === ra; };

  const bActs = G.itemActions;
  G.itemActions = function (it, loc) {
    const A = bActs(it, loc), d = I[it.id], P = G.P;
    if (d.bt) A.unshift({ l: 'Transfundir (seu tipo: ' + P.bt + ')', fn: () => G.act('Transfundindo...', 6, () => {
      if (compat(d.bt, P.bt)) { P.blood = Math.min(5000, P.blood + 1500); G.msg('Transfusão compatível: +1500 ml de sangue.', '#8a9a50'); }
      else { P.hp = Math.max(1, P.hp - 28); P.fever = Math.max(P.fever || 0, 60); P.blood = Math.max(1500, P.blood - 400); G.msg('REAÇÃO TRANSFUSIONAL! Tipo incompatível (' + d.bt + ' em ' + P.bt + ').', '#c04a3a'); }
      it.q = 0; G.detach(it); K.UI.refresh();
    }) });
    if (it.id === 'landmine') A.unshift({ l: 'Armar mina aqui', fn: () => { G.detach(it); G.gi.push({ x: P.x, y: P.y, it: K.item('landmine', 1), t: G.t, mine: true, arm: 3 }); G.msg('Mina armada em 3s. Afaste-se!', '#d9722e'); K.UI.refresh(); } });
    if (it.id === 'cleankit') { const w = G.weapon(); if (w && I[w.id].cat === 'gun') A.unshift({ l: 'Limpar arma empunhada', fn: () => G.act('Limpando...', 5, () => { w.cond = Math.min(1, (w.cond || .5) + .25); G.msg('Arma limpa e lubrificada.', '#d8c898'); K.UI.refresh(); }) }); }
    if (it.id === 'whetstone') { const w = P.eq.mel; if (w && I[w.id].cat === 'melee') A.unshift({ l: 'Afiar arma branca', fn: () => G.act('Afiando...', 5, () => { w.cond = Math.min(1, (w.cond || .5) + .25); G.msg('Lâmina afiada.', '#d8c898'); }) }); }
    return A;
  };

  // corpos revistáveis
  const bFind = G.findInteract, bInter = G.interact;
  G.findInteract = function () {
    const h = bFind(), P = G.P; if (!P || !P.alive || (h && (h.type === 'item' || h.type === 'cont'))) return h;
    for (const c of G.corp) if (c.body && Math.hypot(c.x - P.x, c.y - P.y) < 1.7) return { type: 'corpse', ref: c.body, text: 'Revistar corpo de ' + (c.name || 'sobrevivente') };
    return h;
  };
  G.interact = function () { const h = G.findInteract(); if (h && h.type === 'corpse') { G.openContainer(h.ref); return; } bInter(); };

  // minas
  const bUpdate = G.update; let cvT = 900 + rnd() * 600;
  G.update = function (dt) {
    bUpdate(dt); if (!G.running || !G.P || !G.P.alive) return; const P = G.P;
    for (let i = G.gi.length - 1; i >= 0; i--) {
      const g = G.gi[i]; if (!g.mine) continue; if (g.arm > 0) { g.arm -= dt; continue; }
      let hit = Math.hypot(P.x - g.x, P.y - g.y) < .8;
      if (!hit) for (const z of G.zs) if (!z.dead && Math.hypot(z.x - g.x, z.y - g.y) < .8) { hit = true; break; }
      if (!hit) for (const a of G.an) if (!a.dead && Math.hypot(a.x - g.x, a.y - g.y) < .8) { hit = true; break; }
      if (hit) { G.gi.splice(i, 1); G.explode(g.x, g.y, 3.5, 110, 'Mina terrestre'); }
    }
    cvT -= dt; if (cvT <= 0) { cvT = 1500 + rnd() * 1500; convoy(); }
  };
  function convoy() {
    const W = G.W, s = G.randomSpot(60, 150); if (!s) return; const along = rnd() < .5;
    for (let k = 0; k < 4; k++) { const x = s.x + (along ? k * 4 : 0), y = s.y + (along ? 0 : k * 4); if (W.inb(x, y) && !W.solid(x, y) && !W.obj[y * W.N + x] && W.ter[y * W.N + x] > 1) { const c = W.addCont(x, y, 'car', 'barracks', 3, 0, O.CAR); c.dir = along ? 0 : 1; c.col = 4; c.t = -999; } }
    for (let k = 0; k < 2; k++) { const x = s.x + 1 + k * 3, y = s.y + (along ? 2 : 1); if (W.inb(x, y) && !W.solid(x, y) && !W.obj[y * W.N + x]) { const c = W.addCont(x, y, 'milcrate', 'barracks', 3, 0); c.t = -999; } }
    for (let k = 0; k < 9; k++) W.zsp.push({ x: s.x + (rnd() - .5) * 14, y: s.y + (rnd() - .5) * 8, kind: 'mil', sleep: false, alive: false, cd: 0, bid: 0 });
    const a = Math.atan2(s.y - G.P.y, s.x - G.P.x) * 180 / Math.PI, dirs = ['leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste', 'norte', 'nordeste'];
    G.msg('[RÁDIO] "...comboio militar abandonado a ' + dirs[Math.round((a + 360) % 360 / 45) % 8] + '... sem resposta da escolta..."', '#a8c8e0');
  }
  G.convoy = convoy;
})(window.KZ);
