'use strict';
// v3: plantio, mochila inicial, zumbis novos, eventos, pulo de cerca, muro de madeira, contorno nos sprites
(function (K) {
  const G = K.G, O = K.O, T = K.T, rnd = Math.random, I = K.ITEMS;
  O.PLOT = 31;
  // ---------- itens novos ----------
  function add(id, name, cat, o) { o = o || {}; o.id = id; o.name = name; o.cat = cat; o.sz = o.sz || [1, 1]; if (o.w == null) o.w = .1; o.stack = o.stack || 1; o.col = o.col || '#8a8680'; if (o.loot == null) o.loot = 1; o.tier = o.tier || 1; I[id] = o; return o; }
  K.CROPS = {
    tomato: { name: 'Tomate', food: 'tomato', t: 900, y: [2, 4], col: '#c03a2a', seed: 'sTomato' },
    potato: { name: 'Batata', food: 'potato', t: 1200, y: [2, 5], col: '#a89968', seed: 'sPotato' },
    cabbage: { name: 'Repolho', food: 'cabbage', t: 1100, y: [1, 3], col: '#8aa86a', seed: 'sCabbage' },
    carrot: { name: 'Cenoura', food: 'carrot', t: 800, y: [2, 4], col: '#d9722e', seed: 'sCarrot' },
    pumpkin: { name: 'Abóbora', food: 'pumpkin', t: 1500, y: [1, 2], col: '#e08a20', seed: 'sPumpkin' },
    garlic: { name: 'Alho', food: 'garlic', t: 1000, y: [2, 4], col: '#e6e0d0', seed: 'sGarlic' }
  };
  for (const k in K.CROPS) { const c = K.CROPS[k]; add(c.seed, 'Sementes de ' + c.name.toLowerCase(), 'mat', { col: c.col, w: .01, stack: 20, seed: k }); }
  add('pumpkin', 'Abóbora', 'food', { f: 18, wtr: 0, shelf: 20, col: '#e08a20', w: .8 });
  add('garlic', 'Alho', 'food', { f: 3, wtr: 0, shelf: 30, col: '#e6e0d0' });
  add('hoe', 'Enxada', 'tool', { col: '#8a6a40', sz: [1, 3], w: 1.2, dig: 1 });
  add('wallkit', 'Kit de muro de madeira', 'kit', { col: '#8a6a40', sz: [2, 2], w: 3, kit: 'woodwall', loot: 0 });
  K.RECIPES.unshift({ a: 'plank', b: 'rope', na: 3, nb: 1, out: [['wallkit', 1]], msg: 'Muro de madeira pronto para montar.' });
  K.buildPools();
  const DIG = ['hoe', 'mpl50', 'pickaxe'];

  // ---------- início: mochila + sementes ----------
  G.starter = function (P, kit) {
    const eq = P.eq; if (!eq.back) eq.back = K.item('bpschool');
    const b = eq.back.grid; if (kit !== 'minimo') { b.autoPlace(K.item('sTomato', 3)); b.autoPlace(K.item('sCarrot', 3)); }
    if (kit === 'generoso') { b.autoPlace(K.item('hoe')); b.autoPlace(K.item('sPotato', 4)); }
  };

  // ---------- plantio ----------
  const baseStart = G.start, baseUpdate = G.update, baseKey = G.key, baseFind = G.findInteract, baseInter = G.interact, baseActs = G.itemActions, baseBuild = G.build;
  G.plots = []; G.gas = [];
  G.plotAt = (x, y) => G.plots.find(p => p.x === x && p.y === y);
  const stageOf = p => { const f = p.g / K.CROPS[p.crop].t; return f < .25 ? 0 : f < .55 ? 1 : f < 1 ? 2 : 3; };
  G.start = function (a, b, c) { G.plots = []; G.gas = []; G.hordeDone = -1; G.evT2 = 600; G.evR = 200; G.blackout = false; baseStart.apply(G, arguments); };
  function updPlots(dt) {
    const env = G.envTemp(), wx = G.wx, W = G.W;
    for (let i = G.plots.length - 1; i >= 0; i--) {
      const p = G.plots[i]; if (p.dead) continue;
      p.water = Math.max(0, p.water - dt * .05); if (wx.rain > .2) p.water = Math.min(100, p.water + dt * 3 * wx.rain);
      const st = stageOf(p);
      if (st < 3) {
        if (p.water > 0 && env > 3) p.g += dt * (env > 10 ? 1 : .5) * (p.pest ? .4 : 1);
        if (env < -2 && rnd() < dt * .02) { p.dead = true; p.why = 'geada'; }
        if (p.water <= 0 && env > 30) { p.dry = (p.dry || 0) + dt; if (p.dry > 120) { p.dead = true; p.why = 'seca'; } } else p.dry = 0;
      } else { p.ripe = (p.ripe || 0) + dt; if (p.ripe > 1500) { p.dead = true; p.why = 'apodreceu'; } }
      if (!p.pest && rnd() < dt * .0006) { p.pest = true; p.pt = 0; } if (p.pest) { p.pt += dt; if (p.pt > 240) { p.dead = true; p.why = 'pragas'; } }
    }
  }
  G.plant = function (it) {
    const P = G.P, W = G.W, d = I[it.id], tx = Math.floor(P.x + Math.cos(P.aim) * 1.4), ty = Math.floor(P.y + Math.sin(P.aim) * 1.4), i = ty * W.N + tx;
    if (!K.findItem(P, q => DIG.indexOf(q.id) >= 0)) { G.msg('Você precisa de uma enxada, pá ou picareta.', '#a89968'); return; }
    const ok = [T.GRASS, T.DRY, T.DIRT, T.MUD, T.RED, T.JUNG, T.TUND].indexOf(W.ter[i]) >= 0;
    if (!W.inb(tx, ty) || !ok || W.obj[i] || W.bid[i]) { G.msg('Não dá para plantar aqui (precisa de terra livre, na sua frente).', '#a89968'); return; }
    G.act('Plantando...', 3, () => { if (W.obj[i]) return; if (!G.detachN(it, 1)) return; W.obj[i] = O.PLOT; G.plots.push({ x: tx, y: ty, crop: d.seed, g: 0, water: 50, pest: false, dead: false }); G.msg('Semente plantada. Regue com água e proteja da geada.', '#8ac060'); K.UI.refresh(); });
  };
  G.water = function (it) {
    const P = G.P; let best = null, bd = 2.6; for (const p of G.plots) { const dd = Math.hypot(p.x + .5 - P.x, p.y + .5 - P.y); if (dd < bd) { bd = dd; best = p; } }
    if (!best) { G.msg('Nenhuma plantação por perto.', '#a89968'); return; } if (!it.ml) { G.msg('Recipiente vazio.'); return; }
    G.act('Regando...', 2, () => { const ml = Math.min(it.ml, 400); it.ml -= ml; best.water = Math.min(100, best.water + ml / 4); G.msg('Plantas regadas.', '#6fa4ae'); K.UI.refresh(); });
  };
  G.itemActions = function (it, loc) {
    const A = baseActs(it, loc), d = I[it.id];
    if (d.seed) A.unshift({ l: 'Plantar', fn: () => { K.UI.close(); G.plant(it); } });
    if (d.liq != null && it.ml > 0 && G.plots.some(p => Math.hypot(p.x + .5 - G.P.x, p.y + .5 - G.P.y) < 2.6)) A.unshift({ l: 'Regar plantas', fn: () => G.water(it) });
    return A;
  };
  G.findInteract = function () {
    const h = baseFind(); if (!G.running || !G.P.alive || G.P.drive) return h; const P = G.P;
    if (h && h.type === 'item') return h;
    for (const p of G.plots) if (Math.hypot(p.x + .5 - P.x, p.y + .5 - P.y) < 2.3) {
      const c = K.CROPS[p.crop], st = stageOf(p);
      if (p.dead) return { type: 'plot', ref: p, text: 'Arrancar ' + c.name.toLowerCase() + ' (' + p.why + ')' };
      if (st === 3) return { type: 'plot', ref: p, text: 'Colher ' + c.name.toLowerCase() };
      if (p.pest) return { type: 'plot', ref: p, text: 'Remover pragas' };
      return { type: 'none', text: c.name + ' · ' + ['semente', 'broto', 'crescendo', 'madura'][st] + ' ' + Math.round(p.g / c.t * 100) + '% · água ' + Math.round(p.water) + '%' };
    }
    return h;
  };
  G.interact = function () {
    const h = G.findInteract(); if (!h || h.type !== 'plot') return baseInter();
    const p = h.ref, c = K.CROPS[p.crop], P = G.P, W = G.W;
    const rm = () => { W.obj[p.y * W.N + p.x] = 0; const i = G.plots.indexOf(p); if (i >= 0) G.plots.splice(i, 1); };
    if (p.dead) { G.act('Arrancando...', 1.5, rm); return; }
    if (stageOf(p) === 3) G.act('Colhendo...', 2.5, () => { const n = c.y[0] + ((rnd() * (c.y[1] - c.y[0] + 1)) | 0); for (let k = 0; k < n; k++) G.gi.push({ x: p.x + .5 + (rnd() - .5) * .8, y: p.y + .5 + (rnd() - .5) * .8, it: K.item(c.food, 1, { born: G.T.tot }), t: G.t }); G.gi.push({ x: p.x + .5, y: p.y + .5, it: K.item(c.seed, 1 + ((rnd() * 3) | 0)), t: G.t }); G.msg('Colheita: ' + n + ' ' + c.name.toLowerCase() + '.', '#8ac060'); rm(); });
    else if (p.pest) G.act('Tirando pragas...', 2, () => { p.pest = false; G.msg('Pragas removidas.', '#8ac060'); });
  };
  // sprite do canteiro
  K.drawPlot = function (x, sx, sy, p) {
    x.fillStyle = p.water > 20 ? '#3a2a1a' : '#5a4630'; x.beginPath(); x.moveTo(sx, sy - 7); x.lineTo(sx + 14, sy); x.lineTo(sx, sy + 7); x.lineTo(sx - 14, sy); x.closePath(); x.fill();
    x.fillStyle = p.water > 20 ? '#2a1c10' : '#46341f'; for (let k = -2; k <= 2; k++) x.fillRect(sx + k * 5 - 4, sy + Math.abs(k) * 0 - 1 + k, 8, 1);
    const c = K.CROPS[p.crop], st = p.dead ? -1 : stageOf(p), pts = [[-6, 1], [6, 1], [0, -3], [0, 4]];
    for (const [dx, dy] of pts) {
      const px = sx + dx, py = sy + dy;
      if (st === -1) { x.fillStyle = '#6a5a3a'; x.fillRect(px, py - 4, 1, 4); x.fillRect(px - 1, py - 3, 3, 1); }
      else if (st === 0) { x.fillStyle = '#6a5030'; x.fillRect(px, py - 1, 2, 1); }
      else if (st === 1) { x.fillStyle = '#4a8a3a'; x.fillRect(px, py - 4, 1, 4); x.fillStyle = '#6aaa4a'; x.fillRect(px - 1, py - 4, 3, 1); }
      else { x.fillStyle = '#2f6a2a'; x.fillRect(px - 2, py - 6, 5, 6); x.fillStyle = '#4a9a3a'; x.fillRect(px - 2, py - 6, 5, 2); x.fillRect(px - 1, py - 7, 3, 1); if (st === 3) { x.fillStyle = c.col; x.fillRect(px - 1, py - 4, 2, 2); x.fillRect(px + 1, py - 2, 2, 2); } }
    }
    if (p.pest && !p.dead) { x.fillStyle = '#c04030'; x.fillRect(sx - 3, sy - 6, 2, 2); x.fillRect(sx + 4, sy - 4, 2, 2); x.fillStyle = '#111'; x.fillRect(sx + 1, sy - 8, 1, 1); }
  };

  // ---------- muro de madeira ----------
  G.build = function (kit, x, y, silent) {
    if (kit !== 'woodwall') return baseBuild.apply(G, arguments);
    G.W.wallBlock(x, y, 1, 1, { c: '#8a6a40', pat: 'wood' }, 28); if (!silent) { G.struct = G.struct || []; G.struct.push({ kit, x, y }); }
  };

  // ---------- zumbis: tipos novos e profissões ----------
  const ZT = G.ZT;
  ZT.spit = { hp: 70, sp: .7, cs: 2, dmg: [6, 10], arm: 0, name: 'Cuspidor' };
  ZT.frozen = { hp: 120, sp: .5, cs: 1.5, dmg: [10, 16], arm: .1, name: 'Congelado' };
  ZT.chem = { hp: 90, sp: .8, cs: 2.2, dmg: [8, 12], arm: .05, name: 'Químico' };
  const PROF = {
    police: { shirt: '#2a3e5e', pants: '#1a2438', hat: '#1a2438', hatH: true, cats: ['ammo', 'melee', 'throw'] },
    hospital: { shirt: '#e6e0d0', pants: '#6a9a9a', cats: ['med', 'med', 'tool'] }, pharmacy: { shirt: '#e6e0d0', pants: '#6a9a9a', cats: ['med', 'med'] },
    fire: { shirt: '#a8302a', pants: '#2a2a32', hat: '#d8b43a', hatH: true, cats: ['tool', 'melee'] },
    factory: { shirt: '#d9722e', pants: '#3a3a42', hat: '#d8b43a', hatH: true, cats: ['tool', 'mat'] }, warehouse: { shirt: '#d9722e', pants: '#3a3a42', hat: '#d8b43a', hatH: true, cats: ['tool', 'mat'] }
  };
  function variant(z) {
    const W = G.W, m = G.map, b = z.bid && W.blds[z.bid], pf = b && PROF[b.kind];
    if (pf) { Object.assign(z.look, { shirt: pf.shirt, pants: pf.pants, hat: pf.hat || z.look.hat, hatH: pf.hatH }); z.prof = pf; }
    if (z.spRef && z.spRef.kind === 'chem') { z.type = 'chem'; z.hp = z.max = ZT.chem.hp; Object.assign(z.look, { skin: '#8aa040', shirt: '#6a7a30', mask: '#4a4a30' }); }
    else if (z.type === 'walk' || z.type === 'run') {
      const snow = m.biome === 'taiga' || m.biome === 'arctic', r = rnd();
      let t = null; if (m.rad && m.rad.length && r < .16) t = 'chem'; else if (snow && r < .14) t = 'frozen'; else if (r < .07) t = 'spit';
      if (t) { z.type = t; z.hp = z.max = ZT[t].hp; if (t === 'frozen') { z.look.skin = '#a8c8d0'; z.look.hair = '#dfe3dc'; } else if (t === 'chem') { z.look.skin = '#8aa040'; z.look.shirt = '#6a7a30'; z.look.mask = '#4a4a30'; } else { z.look.skin = '#9aa84a'; z.look.blood = 1; } }
    }
  }
  function updZ(dt) {
    const P = G.P;
    for (const z of G.zs) {
      if (!z.v3) { z.v3 = 1; variant(z); }
      if (z.dead) {
        if (!z.v3d) { z.v3d = 1;
          if (z.type === 'chem') { G.gas.push({ x: z.x, y: z.y, t: 18 }); G.msg('O zumbi químico liberou uma nuvem tóxica!', '#a8c040'); }
          if (z.prof && rnd() < .5) { const cat = K.pick(rnd, z.prof.cats), pool = K.POOL[cat], ok = pool && pool.filter(q => q.tier <= 2); if (ok && ok.length) { const q = K.pick(rnd, ok); G.gi.push({ x: z.x, y: z.y, it: K.item(q.id, q.stack > 1 ? 1 + ((rnd() * 8) | 0) : 1), t: G.t }); } }
        }
        continue;
      }
      if (z.type === 'spit' && z.state === 'chase' && P.alive) {
        z.sc = (z.sc || 0) - dt; const d = Math.hypot(P.x - z.x, P.y - z.y);
        if (z.sc <= 0 && d > 2.5 && d < 9 && G.los(z.x, z.y, P.x, P.y)) {
          z.sc = 2.4 + rnd();
          for (let k = 0; k < 6; k++) G.parts.push({ x: z.x + (P.x - z.x) * k / 6, y: z.y + (P.y - z.y) * k / 6, z: 10, vx: 0, vy: 0, vz: 0, life: .3, col: '#a8c040', s: 2, g: 0 });
          if (rnd() < .7) { G.hurtP(7, 'Ácido de cuspidor', { bleedCh: .05 }); for (const s of ['jacket', 'shirt', 'pants']) if (P.eq[s]) P.eq[s].cond = Math.max(.1, P.eq[s].cond - .08); G.msg('O ácido corrói suas roupas!', '#a8c040'); }
        }
      }
    }
    for (let i = G.gas.length - 1; i >= 0; i--) {
      const g = G.gas[i]; g.t -= dt; if (rnd() < dt * 14) G.parts.push({ x: g.x + (rnd() - .5) * 5, y: g.y + (rnd() - .5) * 5, z: 4, vx: (rnd() - .5) * .5, vy: (rnd() - .5) * .5, vz: 3, life: 1.6, col: '#8aa030', s: 3, g: -1 });
      if (P.alive && Math.hypot(P.x - g.x, P.y - g.y) < 3.2) { const mask = P.eq.face && I[P.eq.face.id].rad; if (!mask) { P.poison = Math.max(P.poison, 25); P.rad += dt * .15; } }
      if (g.t <= 0) G.gas.splice(i, 1);
    }
  }
  // ---------- eventos extras ----------
  const dirName = (dx, dy) => ['sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste', 'norte', 'nordeste', 'leste'][Math.round(((Math.atan2(dy, dx) * 180 / Math.PI) + 360) % 360 / 45) % 8];
  function events(dt) {
    const P = G.P, W = G.W; if (!P.alive) return;
    G.blackout = G.wx.storm > .5;
    const day = Math.floor(G.T.tot / 1440), h = G.hour();
    if (day % 7 === 6 && h >= 22 && G.hordeDone !== day) {
      G.hordeDone = day; G.msg('A noite de horda começou! Você ouve gritos por toda parte...', '#c04a3a');
      for (let k = 0; k < 24; k++) { const s = G.randomSpot(28, 46); if (!s) continue; G.dev.spawnZ(k % 6 === 0 ? 'run' : 'walk', 1, 5); const z = G.zs[G.zs.length - 1]; z.x = s.x + .5; z.y = s.y + .5; z.tx = P.x; z.ty = P.y; }
      K.Audio.scream(0);
    }
    G.evT2 -= dt; if (G.evT2 <= 0) {
      G.evT2 = 900 + rnd() * 900; const s = G.randomSpot(60, 150);
      if (s) { for (let k = 0; k < 3; k++) { const x = s.x + k * 2, y = s.y; if (!W.solid(x, y) && !W.obj[y * W.N + x]) { const c = W.addCont(x, y, 'crate', 'shop', 2, 0); c.t = -999; } } const c = W.addCont(s.x - 2, s.y, 'car', 'car', 2, 0, O.CAR); c.dir = 0; c.col = 2; G.msg('Um caminhão de carga abandonado foi avistado ao ' + dirName(s.x - P.x, s.y - P.y) + '.', '#d8c898'); }
    }
    const rd = K.findItem(P, q => q.id === 'radio' && q.on && q.batt > 0);
    if (rd) { G.evR -= dt; if (G.evR <= 0) { G.evR = 300 + rnd() * 300; const s = G.randomSpot(45, 110); if (s) { const amb = rnd() < .5; G.msg('[RÁDIO] "...SOS... estamos ao ' + dirName(s.x - P.x, s.y - P.y) + '... alguém ouve?..."', '#a8c8e0'); if (amb) { for (let k = 0; k < 6; k++) W.zsp.push({ x: s.x + (rnd() - .5) * 6, y: s.y + (rnd() - .5) * 6, kind: 'civ', sleep: false, alive: false, cd: 0, bid: 0 }); } else { const c = W.addCont(s.x, s.y, 'milcrate', 'barracks', 3, 0); c.t = -999; } } } }
  }
  // ---------- pulo de cerca ----------
  G.key = function (code) {
    const P = G.P;
    if (code === 'Space' && G.running && P.alive && !P.drive && !K.UI.blocking()) {
      const W = G.W, a = P.moving ? P.face : P.aim, c = Math.cos(a), s = Math.sin(a), fx = Math.floor(P.x + c * .9), fy = Math.floor(P.y + s * .9), o = W.obj[fy * W.N + fx], lx = Math.floor(P.x + c * 2), ly = Math.floor(P.y + s * 2);
      if ([O.FENCE, O.LOW, O.SAND, 36, 37].indexOf(o) >= 0 && !W.solid(lx, ly) && P.sta > 15) { P.x = lx + .5; P.y = ly + .5; P.sta -= 15; G.noise(P.x, P.y, 10, 'vault'); K.Audio.swish(); } return;
    }
    baseKey(code);
  };
  G.update = function (dt) {
    if (G.running && G.W) { updPlots(dt); updZ(dt); if (G.P) events(dt); }
    baseUpdate(dt);
  };
  // ---------- salvar plantas ----------
  const bs = K.Save.save, ba = K.Save.apply;
  K.Save.save = function () {
    bs.apply(K.Save, arguments); try { const k = K.Save.key(), s = JSON.parse(localStorage.getItem(k)); if (s) { s.plots = G.plots.map(p => Object.assign({}, p)); localStorage.setItem(k, JSON.stringify(s)); } } catch (e) { }
  };
  K.Save.apply = function (s) { ba.apply(K.Save, arguments); for (const p of (s.plots || [])) { G.plots.push(p); G.W.obj[p.y * G.W.N + p.x] = O.PLOT; } };

  // ---------- contorno estilo 2D "PZ" nos sprites de objetos ----------
  function outl(c) {
    const t = document.createElement('canvas'); t.width = c.width; t.height = c.height; const x = t.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#120e0a'; x.fillRect(0, 0, c.width, c.height);
    const cx = c.getContext('2d'); cx.globalCompositeOperation = 'destination-over'; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) cx.drawImage(t, dx, dy); cx.globalCompositeOperation = 'source-over';
  }
  const bb = K.S.build;
  K.S.build = function (map) {
    bb.apply(K.S, arguments); const o = K.S.o;
    for (const k of ['pine', 'birch', 'jtree', 'palm', 'dead', 'cact', 'bush', 'rock', 'grave', 'barrel']) o[k].forEach(outl);
    for (const k of ['lamp', 'sandbag', 'crate', 'tent', 'barr']) outl(o[k]);
    for (const k in o.cont) outl(o.cont[k]); for (const k in o.cars) o.cars[k].forEach(outl);
  };
})(window.KZ);
