'use strict';
(function (K) {
  const T = K.T, O = K.O, G = K.G = {};
  const rnd = Math.random, def = id => K.ITEMS[id];
  const D2R = Math.PI / 180;
  K.inp = { keys: {}, mx: 0, my: 0, down: [false, false, false], click: [false, false, false], up: [false, false, false], held: 0 };
  G.running = false; G.t = 0; K.FL = { f: 0, b: 0 };

  G.msg = function (text, col) { G.msgs.push({ t: G.t, text, col: col || '#e6e0d0' }); if (G.msgs.length > 8) G.msgs.shift(); };
  G.hour = () => (G.T.tot / 60) % 24;
  G.daylight = function () {
    const h = G.hour();
    if (h >= 8 && h <= 17) return 1; if (h > 17 && h < 20.5) return 1 - (h - 17) / 3.5; if (h >= 5 && h < 8) return (h - 5) / 3; return 0;
  };
  G.mouseWorld = () => K.R.toWorld(K.inp.mx, K.inp.my);

  // ---------------- início ----------------
  G.start = function (mapId, opt, saved) {
    const map = K.MAPS[mapId]; G.map = map; G.opt = opt || {};
    K.S.build(map);
    const W = G.W = new K.World(map);
    W.zmul = 1;
    G.struct = []; G.zs = []; G.an = []; G.gi = []; G.fires = []; G.fx = []; G.parts = []; G.decals = []; G.corp = []; G.projs = []; G.msgs = []; G.events = [];
    G.T = { tot: map.start * 60 };
    G.t = 0; G.stats = { kills: 0, dist: 0, t: 0, start: Date.now(), cause: '' };
    G.wx = { type: 'clear', rain: 0, fog: 0, snow: 0, sand: 0, storm: 0, timer: 100, flash: 0 };
    G.nz = 0; G.spawnT = 0; G.saveT = 0; G.evT = 300; G.alarm = null; G.lastLoc = null; G.shake = 0; G.muzzle = 0; G.hitFlash = 0;
    G.dens = { low: .2, normal: .8, high: 1.3 }[G.opt.dens || 'normal'];
    const sp = K.pick(rnd, W.starts);
    G.P = newPlayer(sp, G.opt);
    G.running = true;
    if (saved && K.Save) K.Save.apply(saved);
    G.msg('Você acorda em ' + sp.name + '. ' + map.name + ', 1987.', '#d8c898');
    G.msg('WASD mover · mouse mirar · E interagir · Tab inventário · M mapa · F lanterna', '#a89968');
  };

  function newPlayer(sp, opt) {
    const P = {
      x: sp.x, y: sp.y, face: 0, aim: 0, stance: 0, hp: 100, blood: 5000, water: 82, food: 78, sta: 100, temp: 36.6, wet: 0, dirt: 8, rad: 0,
      bleed: 0, bleedT: 0, fract: 0, pain: 0, cold: 0, infect: 0, cholera: 0, salm: 0, poison: 0, faint: 0, alive: true, eq: {}, hand: null, last: 'prim',
      bt: K.pick(rnd, ['O-', 'O+', 'A+', 'B+']), act: null, reload: null, cd: 0, recoil: 0, step: 0, frame: 0, moving: false, running: false, inside: 0,
      flash: false, jamT: 0, swing: 0, swingT: 0, ads: false, exhaust: false, throwing: null, placing: null, splintT: 0, skin: K.pick(rnd, K.C.skin), hair: K.pick(rnd, ['#2a1e18', '#4a3a28', '#8a6a48', '#c8a868', '#6e1414', '#9a9a94']),
      holdT: 0, sick: 0, vomitT: 0, painT: 0, regen: 0
    };
    const kit = opt.kit || 'normal', cold = G.map.temp[1] < 5;
    const eq = P.eq;
    eq.shirt = K.item(cold ? 'flannel' : 'tshirt'); eq.pants = K.item('jeans'); eq.feet = K.item(cold ? 'lboots' : 'sneaker');
    if (cold && kit !== 'minimo') eq.jacket = K.item(G.map.temp[1] < -10 ? 'parka' : 'jjeans');
    const pk = eq.pants.grid;
    pk.autoPlace(K.item('flash')); pk.autoPlace(K.item('bandage', 1));
    if (kit !== 'minimo') { eq.shirt.grid.autoPlace(K.item('map')); pk.autoPlace(K.item('beans')); pk.autoPlace(K.item('soda')); }
    if (kit === 'generoso') {
      eq.back = K.item('bpschool'); const b = eq.back.grid;
      const w = K.item('bottle'); w.ml = 1000; b.autoPlace(w);
      b.autoPlace(K.item('kabar')); b.autoPlace(K.item('lighter')); b.autoPlace(K.item('pain', 2)); b.autoPlace(K.item('tuna')); b.autoPlace(K.item('battery', 2)); b.autoPlace(K.item('rag'));
      eq.mel = K.item('kabar'); b.items = b.items.filter(i => i.id !== 'kabar');
      eq.gloves = K.item('gleather'); eq.head = K.item('beanie');
    }
    if (!eq.back) eq.back = K.item('bpschool');
    if (G.starter) G.starter(P, kit);
    return P;
  }

  // ---------------- laço principal ----------------
  G.update = function (dt) {
    if (!G.running) return;
    G.t += dt; G.stats.t += dt;
    G.T.tot += dt * 1; // 1 min de jogo por segundo
    updateWeather(dt);
    const P = G.P;
    if (P.alive) { updatePlayer(dt); survival(dt); }
    updateZombies(dt); updateAnimals(dt); updateFires(dt); updateProjs(dt); updateFx(dt); G.updateEvents(dt); spawnMgr(dt);
    for (let i = G.corp.length - 1; i >= 0; i--) { G.corp[i].t -= dt; if (G.corp[i].t <= 0) G.corp.splice(i, 1); }
    G.shake = Math.max(0, G.shake - dt * 14); G.muzzle = Math.max(0, G.muzzle - dt); G.hitFlash = Math.max(0, G.hitFlash - dt * 2.2);
    if (P.alive) { G.saveT += dt; if (G.saveT > 20) { G.saveT = 0; if (K.Save) K.Save.save(); } }
    for (const k in K.inp.click) K.inp.click[k] = false;
    for (const k in K.inp.up) K.inp.up[k] = false;
  };

  // ---------------- clima ----------------
  const WXP = { clear: [0, 0, 0, 0, 0], cloud: [0, 0, 0, 0, 0], rain: [.7, .1, 0, 0, 0], storm: [1, .2, 0, 0, 1], fog: [0, .8, 0, 0, 0], snow: [0, .15, .8, 0, 0], sand: [0, .35, 0, .8, 0] };
  function updateWeather(dt) {
    const w = G.wx; w.timer -= dt;
    if (w.timer <= 0) {
      w.type = K.wpick(rnd, Object.keys(G.map.wx).map(k => [k, G.map.wx[k]])); w.timer = 180 + rnd() * 240;
      if (w.type === 'storm') G.msg('Uma tempestade se aproxima...', '#8ab0c0'); else if (w.type === 'sand') G.msg('Tempestade de areia!', '#c9a24a'); else if (w.type === 'snow') G.msg('Começou a nevar.', '#dfe3dc');
    }
    const tg = WXP[w.type] || WXP.clear;
    const ks = ['rain', 'fog', 'snow', 'sand', 'storm'];
    for (let i = 0; i < 5; i++) { const k = ks[i]; w[k] += (tg[i] - w[k]) * Math.min(1, dt * .25); }
    if (w.storm > .5 && rnd() < dt * .15) { w.flash = 1; G.thunderT = 1 + rnd() * 2; }
    w.flash = Math.max(0, w.flash - dt * 3);
    if (G.thunderT > 0) { G.thunderT -= dt; if (G.thunderT <= 0 && K.Audio) K.Audio.thunder(); }
  }
  G.envTemp = function () {
    const m = G.map, h = G.hour(), c = (Math.cos((h - 15) / 24 * 2 * Math.PI) + 1) / 2;
    let t = m.temp[0] + (m.temp[1] - m.temp[0]) * c; const w = G.wx;
    t -= w.rain * 3 + w.snow * 3 + w.storm * 2; if (w.sand > .3) t += 2;
    return t;
  };

  // ---------------- colisão ----------------
  function solidZ(x, y) { const W = G.W; if (x < 3 || y < 3 || x >= W.N - 3 || y >= W.N - 3) return true; const i = y * W.N + x; return W.ter[i] === 0 || (K.SOLID[W.obj[i]] === 1 && W.obj[i] !== O.DOORC) || (W.obj[i] === O.DOORC && !!W.lock && W.lock.has(i)); }
  function blockedE(x, y, r, z) {
    const W = G.W, x0 = Math.floor(x - r), x1 = Math.floor(x + r), y0 = Math.floor(y - r), y1 = Math.floor(y + r);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      if (z) { if (solidZ(tx, ty)) return true; if (W.obj[ty * W.N + tx] === O.DOORC) { W.obj[ty * W.N + tx] = O.DOORO; if (K.Audio) K.Audio.door(Math.hypot(tx - G.P.x, ty - G.P.y)); } }
      else if (W.solid(tx, ty)) return true;
    }
    return false;
  }
  function moveEnt(e, dx, dy, r, z) {
    let moved = 0;
    if (!blockedE(e.x + dx, e.y, r, z)) { e.x += dx; moved += Math.abs(dx); }
    if (!blockedE(e.x, e.y + dy, r, z)) { e.y += dy; moved += Math.abs(dy); }
    return moved;
  }
  G.moveEnt = moveEnt;
  G.los = function (x0, y0, x1, y1) {
    const W = G.W, d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / .5);
    for (let i = 1; i < n; i++) { const t = i / n; if (W.opaque(Math.floor(x0 + (x1 - x0) * t), Math.floor(y0 + (y1 - y0) * t))) return false; }
    return true;
  };
  // BFS limitado
  function findPath(sx, sy, tx, ty) {
    const x0 = Math.floor(sx), y0 = Math.floor(sy), x1 = Math.floor(tx), y1 = Math.floor(ty);
    const R = 26, ox = Math.floor((x0 + x1) / 2) - R, oy = Math.floor((y0 + y1) / 2) - R, S = R * 2 + 1;
    if (Math.abs(x0 - ox) >= S || Math.abs(y0 - oy) >= S || Math.abs(x1 - ox) >= S || Math.abs(y1 - oy) >= S) return null;
    const prev = new Int16Array(S * S).fill(-2), q = [(y0 - oy) * S + (x0 - ox)]; prev[q[0]] = -1;
    const goal = (y1 - oy) * S + (x1 - ox); let found = false;
    for (let h = 0; h < q.length && h < 1800; h++) {
      const c = q[h]; if (c === goal) { found = true; break; }
      const cx = c % S, cy = (c / S) | 0;
      for (let k = 0; k < 8; k++) {
        const dx = [1, -1, 0, 0, 1, 1, -1, -1][k], dy = [0, 0, 1, -1, 1, -1, 1, -1][k], nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= S || ny >= S) continue; const ni = ny * S + nx; if (prev[ni] !== -2) continue;
        if (solidZ(ox + nx, oy + ny)) continue;
        if (dx && dy && (solidZ(ox + cx + dx, oy + cy) || solidZ(ox + cx, oy + cy + dy))) continue;
        prev[ni] = c; q.push(ni);
      }
    }
    if (!found) return null;
    const path = []; let c = goal; while (c !== -1 && c !== undefined) { path.push([ox + (c % S) + .5, oy + ((c / S) | 0) + .5]); c = prev[c]; }
    path.reverse(); return path;
  }

  // ---------------- jogador ----------------
  G.weapon = function () { const P = G.P; return P.hand ? P.eq[P.hand] : null; };
  function magSize(w) { const d = def(w.id); return d.mag + (w.att && w.att.mag ? 10 : 0); }
  G.magSize = magSize;
  G.sightRange = function () {
    const P = G.P, day = G.daylight();
    let r = 4 + 5 * day; if (G.lightOn()) r = Math.max(r, 9); r *= P.running ? 1.5 : P.moving ? 1 : .65;
    r *= (P.stance === 1 ? .6 : P.stance === 2 ? .35 : 1); r *= (1 - G.wx.fog * .45);
    return r;
  };
  G.lightOn = function () {
    const P = G.P; if (!P.flash) return false;
    const w = G.weapon(); if (w && w.att && w.att.light) return true;
    const f = K.findItem(P, i => i.id === 'flash' && i.batt > 0); return !!f;
  };
  G.hasMap = function () { return !!K.findItem(G.P, i => i.id === 'map'); };

  function updatePlayer(dt) {
    const P = G.P, inp = K.inp, k = inp.keys, W = G.W;
    // posição de dentro de prédio
    const ti = Math.floor(P.y) * W.N + Math.floor(P.x);
    P.inside = (W.bid[ti] && W.ter[ti] >= T.FLOOR && (W.ter[ti] === T.FLOOR || W.ter[ti] === T.TILE) && W.obj[ti] !== O.WALL) ? W.bid[ti] : 0;
    if (P.faint > 0) { P.faint -= dt; P.moving = false; P.running = false; return; }
    const m = G.mouseWorld(); P.aim = Math.atan2(m.y - P.y, m.x - P.x);
    P.ads = inp.down[2] && !!G.weapon() && def(G.weapon().id).cat === 'gun' && P.stance !== 3;
    let ix = 0, iy = 0;
    if (k.KeyW) { ix -= 1; iy -= 1; } if (k.KeyS) { ix += 1; iy += 1; } if (k.KeyA) { ix -= 1; iy += 1; } if (k.KeyD) { ix += 1; iy -= 1; }
    const il = Math.hypot(ix, iy); P.moving = il > 0;
    const wantRun = (k.ShiftLeft || k.ShiftRight) && P.stance === 0 && P.moving && !P.ads;
    if (P.sta <= 0) P.exhaust = true; if (P.sta > 25) P.exhaust = false;
    P.running = wantRun && !P.exhaust && !P.swim;
    const wt = K.invWeight(P); P.carry = wt;
    let sp = P.stance === 2 ? .7 : P.stance === 1 ? 1.5 : (P.running ? 4.4 : 2.5);
    if (P.ads) sp *= .6;
    sp *= Math.max(.55, 1 - Math.max(0, wt - 18) * .012);
    if (P.fract) sp *= P.pain > 5 ? .65 : .45;
    if (P.temp < 33) sp *= .8;
    const ti2 = W.ter[ti]; if (P.swim) sp *= .5 + (K.lv ? K.lv('swim') * .03 : 0); else if (ti2 === T.SHAL) sp *= .65; else if (ti2 === T.MUD || ti2 === T.SNOW) sp *= .92;
    if (P.act && P.moving && !P.act.moveOk) { G.msg('Ação cancelada.', '#a89968'); P.act = null; }
    if (P.moving) {
      const dx = ix / il * sp * dt, dy = iy / il * sp * dt;
      const mv = moveEnt(P, dx, dy, .28, false);
      G.stats.dist += mv;
      P.frame += dt * (P.running ? 11 : 7.5) * (P.stance === 1 ? .6 : 1); P.step += mv;
      const stepLen = P.running ? .55 : .75;
      if (P.step > stepLen && P.stance !== 2) {
        P.step = 0; const rr = P.stance === 1 ? 2 : P.running ? 14 : 6; G.noise(P.x, P.y, rr, 'step');
        if (K.Audio) K.Audio.step(W.ter[ti], P.running, P.stance === 1);
      }
    }
    // corpo olha pro mouse se armado ou mirando; senão pra onde anda
    const w = G.weapon();
    if (w || P.ads || inp.down[0]) P.face = P.aim; else if (P.moving) P.face = moveAngle(ix, iy);
    // estamina
    if (P.running) P.sta -= dt * (11 + Math.max(0, wt - 15) * .3); else P.sta += dt * ((P.moving ? 8 : 15) * (P.temp < 35 ? .6 : 1) * (P.cold > 20 ? .8 : 1));
    P.sta = K.clamp(P.sta, 0, 100);
    P.cd -= dt; P.recoil = Math.max(0, P.recoil - dt * 2.4); P.pain = Math.max(0, P.pain - dt * .35); P.swing = Math.max(0, P.swing - dt);
    // ação cronometrada
    if (P.act) { P.act.t += dt; if (P.act.t >= P.act.dur) { const a = P.act; P.act = null; a.fn(); } }
    // recarga
    if (P.reload) updateReload(dt);
    // ataque / tiro
    if (!K.UI || !K.UI.blocking()) {
      if (inp.down[0]) P.holdT += dt;
      if (P.throwing) { if (inp.click[0]) G.doThrow(); }
      else if (P.placing) { if (inp.click[0]) G.doPlace(); }
      else if (w && def(w.id).cat === 'gun') {
        const d = def(w.id);
        if (inp.down[0] && P.cd <= 0 && !P.reload) { if (d.mode === 'A' || inp.click[0]) shoot(w); }
      } else if (P.swingT <= 0) { if (inp.down[0] || inp.click[0]) G.melee(false); else if (inp.down[2] || inp.click[2]) G.melee(true); }
      if (!inp.down[0] && !inp.up[0]) P.holdT = 0; if (inp.up[0]) P.holdT = 0;
    }
    P.swingT -= dt;
    if (P.jamT > 0) { P.jamT -= dt; if (P.jamT <= 0) { const ww = G.weapon(); if (ww) { ww.jam = false; G.msg('Arma destravada.'); } } }
    // lugar novo
    const loc = W.locAt(P.x, P.y);
    if (loc !== G.lastLoc) { G.lastLoc = loc; if (loc && K.UI) K.UI.banner(loc.name); }
    // dano de afogamento: água funda é parede, então não há
  }
  function moveAngle(ix, iy) {
    // direção de movimento no mundo: tela(ix,iy)->mundo; ix=-1,iy=-1 (W) => mundo (-1,-1)... usa soma direta
    return Math.atan2(iy, ix);
  }

  // ---------------- sobrevivência ----------------
  G.insulation = function () {
    const P = G.P; let s = 0, wp = 0, n = 0;
    for (const sl of ['head', 'face', 'shirt', 'jacket', 'vest', 'gloves', 'pants', 'feet']) { const it = P.eq[sl]; if (!it) continue; const d = def(it.id); s += d.ins * (.6 + .4 * it.cond); if (d.wp) wp = Math.max(wp, d.wp); }
    return { ins: s, wp };
  };
  G.armor = function (head) {
    const P = G.P; let a = 0;
    for (const sl of ['jacket', 'vest', 'pants', 'feet', 'gloves', 'shirt']) { const it = P.eq[sl]; if (it) a += def(it.id).armor || 0; }
    if (head && P.eq.head) a += (def(P.eq.head.id).armor || 0);
    return Math.min(.75, a);
  };
  function nearFire(P) { let best = 99; for (const f of G.fires) { if (f.fuel <= 0 || f.flare) continue; const d = Math.hypot(f.x - P.x, f.y - P.y); if (d < best) best = d; } return best; }
  function survival(dt) {
    const P = G.P, W = G.W, wx = G.wx, ti = Math.floor(P.y) * W.N + Math.floor(P.x);
    const act = 1 + (P.moving ? (P.running ? 1.6 : .5) : 0);
    const hot = Math.max(0, P.temp - 37.3);
    P.food = Math.max(0, P.food - dt * act * (100 / (115 * 60)) * (P.rad > 40 ? 2 : 1));
    P.water = Math.max(0, P.water - dt * act * (100 / (78 * 60)) * (1 + hot * 1.4));
    // temperatura
    const env = G.envTemp(), I = G.insulation(), ind = P.inside ? 9 : 0, fd = nearFire(P), fire = fd < 4.5 ? 18 * (1 - fd / 4.5) : 0;
    let eff;
    if (env > 25) eff = env + I.ins * .45 - (P.inside ? 6 : 0) - (P.wet > 20 ? 4 : 0); else eff = env + I.ins * (1 - P.wet / 220) + ind + fire - P.wet * .06;
    let tg = 36.6; if (eff < 12) tg = 36.6 - (12 - eff) * .12; else if (eff > 30) tg = 36.6 + (eff - 30) * .15;
    tg = K.clamp(tg, 28, 42);
    P.temp += (tg - P.temp) * dt * (tg < P.temp ? .02 : .03);
    if (P.temp < 35 && P.temp >= 33) { P.sta -= 0; } if (P.temp < 33) damage(dt * .15, 'Hipotermia', true); if (P.temp < 31) damage(dt * .55, 'Hipotermia', true);
    if (P.temp > 40) damage(dt * .3, 'Insolação', true); if (P.temp > 41.5) damage(dt * .9, 'Insolação', true);
    if (P.temp > 39.5 && rnd() < dt * .03 && !P.faint) { P.faint = 5; G.msg('Você desmaiou de calor!', '#d9722e'); }
    // umidade
    const swim = W.ter[ti] === T.SHAL;
    const rainOut = (!P.inside) ? (wx.rain + wx.snow * .5) : 0;
    P.wet += dt * (rainOut * 1.9 * (1 - I.wp) + (swim ? 14 : 0));
    P.wet -= dt * (.12 + (P.inside ? .35 : 0) + (fd < 4 ? .9 : 0) + Math.max(0, env - 20) * .03);
    P.wet = K.clamp(P.wet, 0, 100);
    if (swim) P.dirt = Math.max(0, P.dirt - dt * 5); else P.dirt = Math.min(100, P.dirt + dt * .015 + (P.bleed ? dt * .08 : 0));
    // sangramento
    if (P.bleed > 0) {
      P.blood -= dt * [0, 5, 25, 80][P.bleed];
      if (P.bleed === 1) { P.bleedT -= dt; if (P.bleedT <= 0) { P.bleed = 0; G.msg('O sangramento parou.', '#a89968'); } }
      if (rnd() < dt * .8 && K.Audio) { G.decals.push({ x: P.x + (rnd() - .5) * .3, y: P.y + (rnd() - .5) * .3, r: 1 + (rnd() * 2 | 0), t: 60 }); if (G.decals.length > 220) G.decals.shift(); }
    } else if (P.food > 25 && P.water > 25) P.blood = Math.min(5000, P.blood + dt * 1.2);
    if (P.blood < 3300 && !P.faint && rnd() < dt * (P.blood < 2700 ? .25 : .03)) { P.faint = 6; G.msg('Você desmaiou por perda de sangue!', '#a02020'); }
    if (P.blood < 2000) G.die('Perda de sangue');
    // vida
    if (P.food <= 0) damage(dt * .2, 'Fome', true); if (P.water <= 0) damage(dt * .35, 'Sede', true);
    if (P.bleed === 0 && P.food > 40 && P.water > 40 && P.temp > 35.5 && P.temp < 38.5 && P.infect < 30 && P.hp < 100 && P.cholera < 20 && P.poison < 5 && P.rad < 60) P.hp = Math.min(100, P.hp + dt * .12 * (1 + (P.inside ? .3 : 0)));
    // doenças
    if (P.wet > 45 && env < 8 && P.cold < 100 && rnd() < dt * .004 * (1 + P.wet / 60)) { P.cold = 60; G.msg('Você pegou um resfriado.', '#8ab0c0'); }
    if (P.cold > 0) { P.cold -= dt * .35; if (rnd() < dt * .02 && K.Audio) K.Audio.cough(); }
    if (P.infect > 0) { P.infect = Math.min(100, P.infect + dt * .35); if (P.infect > 50) damage(dt * (P.infect > 85 ? .5 : .12), 'Infecção', true); if (P.infect > 50) P.temp = Math.max(P.temp, 38.4); }
    if (P.cholera > 0) { P.cholera -= dt * .25; damage(dt * .1, 'Cólera', true); P.vomitT -= dt; if (P.vomitT <= 0) { P.vomitT = 14 + rnd() * 8; P.food = Math.max(0, P.food - 8); P.water = Math.max(0, P.water - 10); G.msg('Você vomitou.', '#8a9a50'); if (K.Audio) K.Audio.cough(); } }
    if (P.salm > 0) { P.salm -= dt * .4; damage(dt * .05, 'Salmonela', true); }
    if (P.poison > 0) { P.poison -= dt * .6; damage(dt * .22, 'Envenenamento', true); }
    // radiação
    const rl = W.radAt(P.x, P.y);
    if (rl > 0) {
      let prot = 0; if (P.eq.face) prot = Math.max(prot, def(P.eq.face.id).rad || 0); if (P.eq.jacket) prot = Math.max(prot, def(P.eq.jacket.id).rad || 0);
      P.rad += dt * [0, .03, .1, .35][rl] * (1 - prot * .92);
    } else P.rad = Math.max(0, P.rad - dt * .006);
    P.rad = Math.min(130, P.rad); if (P.rad > 70) damage(dt * .22, 'Radiação', true); if (P.rad >= 110) G.die('Radiação');
    G.geigerT = (G.geigerT || 0) - dt;
    if (G.geigerT <= 0) { const g = K.findItem(P, i => i.id === 'geiger' && i.batt > 0); const lv = rl + (P.rad > 50 ? 1 : 0); if (g && lv > 0) { if (K.Audio) K.Audio.click(); G.geigerT = (.7 - lv * .15) * (.4 + rnd() * .8); } else G.geigerT = .3; }
    // baterias
    for (const s of ['flash']) { }
    if (P.flash) { const f = K.findItem(P, i => i.id === 'flash' && i.batt > 0); if (f) { f.it.batt = Math.max(0, f.it.batt - dt * .06); } else { const w = G.weapon(); if (!(w && w.att && w.att.light)) P.flash = false; } }
    const rd = K.findItem(P, i => i.id === 'radio' && i.batt > 0 && i.on); if (rd) rd.it.batt = Math.max(0, rd.it.batt - dt * .05); else if (K.Audio) K.Audio.radio(false);
    // sujeira → infecção por ferida
    if (P.bleed > 0 && P.dirt > 40 && rnd() < dt * .01) P.infect = Math.max(P.infect, 8);
    if (P.splintT > 0) { P.splintT -= dt; if (P.splintT <= 0) { P.fract = 0; G.msg('Sua perna está curada.', '#8a9a50'); } }
    // avisos
    G.warnT = (G.warnT || 0) - dt;
    if (G.warnT <= 0) { G.warnT = 25; if (P.water < 20) G.msg('Você está com muita sede.', '#6fa4ae'); else if (P.food < 20) G.msg('Você está faminto.', '#c9a24a'); else if (P.temp < 35.2) G.msg('Você está com frio.', '#8ab0c0'); else if (P.temp > 38.2) G.msg('Você está com calor.', '#d9722e'); }
    if (P.hp <= 0) G.die(G.stats.cause || 'Ferimentos');
  }
  function damage(n, cause, silent) { const P = G.P; P.hp -= n; if (cause) G.stats.cause = cause; if (!silent) G.hitFlash = 1; }
  G.damageP = damage;

  G.hurtP = function (dmg, cause, o) {
    const P = G.P; if (!P.alive) return; o = o || {};
    const arm = o.bullet ? Math.min(.7, G.armor(false) * 1.2) : G.armor(false) * .7;
    dmg *= (1 - arm); P.hp -= dmg; G.stats.cause = cause; G.hitFlash = 1; G.shake = Math.max(G.shake, 4 + dmg * .15);
    P.pain = Math.min(10, P.pain + dmg * .12); if (K.Audio) K.Audio.hurt();
    if (rnd() < (o.bleedCh != null ? o.bleedCh : .28) * (1 - arm)) { P.bleed = Math.max(P.bleed, dmg > 28 ? 2 : 1); P.bleedT = 50 + rnd() * 70; if (o.artery && rnd() < .12) P.bleed = 3; }
    if (o.fract && rnd() < o.fract && !P.fract) { P.fract = 1; G.msg('Você quebrou a perna!', '#a02020'); }
    if (o.infect && rnd() < o.infect) { P.infect = Math.max(P.infect, 10 + rnd() * 15); }
    if (P.hp <= 0) G.die(cause);
  };
  G.die = function (cause) {
    const P = G.P; if (!P.alive) return; P.alive = false; G.stats.cause = cause || G.stats.cause;
    if (K.Save) K.Save.clear(); if (K.Audio) { K.Audio.radio(false); K.Audio.die(); }
    G.corp.push({ x: P.x, y: P.y, t: 600, look: G.look(P, true), dead: true });
    if (K.UI) K.UI.showDeath({ cause: G.stats.cause, t: G.stats.t, kills: G.stats.kills, dist: Math.round(G.stats.dist), days: Math.floor(G.T.tot / 1440) });
  };

  // aparência para o desenho
  G.look = function (P, dead) {
    const e = P.eq, g = id => e[id] ? def(e[id].id).col : null;
    return { skin: P.skin, hair: P.hair, shirt: g('shirt') || '#e6e0d0', pants: g('pants') || '#3f5470', boots: g('feet') || '#2a1e18', jacket: g('jacket'), vest: g('vest'), pack: g('back'), hat: g('head'), hatH: e.head && def(e.head.id).hd, mask: g('face'), dead };
  };

  // ---------------- ruído ----------------
  G.noise = function (x, y, r, src) {
    for (const z of G.zs) {
      if (z.dead) continue; const d = Math.hypot(z.x - x, z.y - y);
      if (d > r) continue;
      if (d > r * .55 && rnd() > (1 - d / r) * 1.8) continue;
      if (z.state === 'chase' && z.seen) continue;
      z.state = src === 'scream' ? 'chase' : 'alert'; z.sleep = false; z.tx = x + (rnd() - .5) * 2; z.ty = y + (rnd() - .5) * 2; z.st = 0; z.path = null;
      if (src === 'scream') { z.tx = G.P.x; z.ty = G.P.y; }
    }
    for (const a of G.an) { if (a.dead) continue; const d = Math.hypot(a.x - x, a.y - y); if (d < r * .6 && a.sp !== 'wolf' && a.sp !== 'bear') { a.state = 'flee'; a.st = 4; } }
  };

  // ---------------- zumbis ----------------
  const ZT = {
    walk: { hp: 60, sp: .6, cs: 1.6, dmg: [8, 14], arm: 0, name: 'Andarilho' }, run: { hp: 80, sp: .9, cs: 3.5, dmg: [8, 12], arm: 0, name: 'Corredor' },
    mil: { hp: 140, sp: .6, cs: 1.9, dmg: [12, 18], arm: .45, name: 'Militar' }, fat: { hp: 300, sp: .4, cs: 1.2, dmg: [20, 30], arm: .1, fract: .14, name: 'Brutamontes' },
    scream: { hp: 70, sp: .5, cs: 1.5, dmg: [8, 12], arm: 0, scream: 1, name: 'Gritador' }, crawl: { hp: 40, sp: .35, cs: .9, dmg: [6, 10], arm: 0, name: 'Rastejante' }
  };
  G.ZT = ZT;
  const ZCOL = ['#8e3b30', '#3f5470', '#4f5a3a', '#a89968', '#6a5a4a', '#e6e0d0', '#2a1e18', '#8a8a86', '#a8302a', '#3a5a8a'];
  function makeZ(sp) {
    let t;
    const r = rnd();
    if (sp.kind === 'mil') t = r < .6 ? 'mil' : r < .8 ? 'walk' : r < .9 ? 'run' : r < .95 ? 'fat' : 'scream';
    else if (sp.kind === 'hv') t = r < .5 ? 'walk' : r < .7 ? 'mil' : r < .85 ? 'run' : r < .92 ? 'fat' : 'scream';
    else t = r < .7 ? 'walk' : r < .82 ? 'run' : r < .86 ? 'fat' : r < .9 ? 'scream' : 'crawl';
    const d = ZT[t], zv = G.map.zvar;
    const z = {
      x: sp.x, y: sp.y, type: t, hp: d.hp, max: d.hp, state: sp.sleep ? 'idle' : 'idle', sleep: sp.sleep && rnd() < .8, tx: sp.x, ty: sp.y, st: rnd() * 4, face: rnd() * 6.28, frame: rnd() * 10, atk: 0, cd: 0, spRef: sp, home: { x: sp.x, y: sp.y }, path: null, pt: 0, stuck: 0, seen: false, dead: false, moving: false, bid: sp.bid, hit: 0, ck: rnd()
    };
    const shirt = ZCOL[(rnd() * ZCOL.length) | 0];
    z.look = { skin: t === 'mil' ? '#7a8a68' : K.pick(rnd, ['#8a9a78', '#7a8a68', '#9aa08a', '#8a8a78']), hair: K.pick(rnd, ['#2a1e18', '#4a3a28', '#6a6a6a', '#1a1e2a']), shirt, pants: K.pick(rnd, ['#3f5470', '#2a1e18', '#4a5a38', '#5a5a5e', '#6a5a4a']), boots: '#2a1e18', zombie: true, blood: (rnd() * 4) | 0 };
    if (t === 'mil') { z.look.shirt = '#4f5a3a'; z.look.pants = '#4a5a38'; z.look.hat = '#4f5a3a'; z.look.hatH = true; z.look.vest = '#3a4228'; }
    if (t === 'fat') { z.look.big = true; }
    if (zv === 'Congelado') { z.look.hair = '#dfe3dc'; z.look.skin = '#9ab0b0'; }
    else if (zv === 'Turista') { z.look.shirt = K.pick(rnd, ['#e0705a', '#e0c060', '#4aa0b0', '#d890a0']); z.look.pants = '#e8dcc0'; }
    else if (zv === 'Caçador') { z.look.vest = '#d9722e'; z.look.hat = '#8a2a20'; }
    else if (zv === 'Mumificado') { z.look.shirt = '#d8cfb8'; z.look.pants = '#c8bca0'; z.look.skin = '#a89968'; }
    else if (zv === 'Liquidador') { z.look.shirt = '#4a5a38'; z.look.pants = '#4a5a38'; z.look.mask = '#2a3a2a'; z.look.hat = '#4a5a38'; z.look.hatH = false; }
    return z;
  }
  G.makeZ = makeZ;
  function spawnMgr(dt) {
    G.spawnT -= dt; if (G.spawnT > 0) return; G.spawnT = .6;
    const P = G.P, W = G.W; if (!P.alive) return;
    const cap = Math.round(130 * G.dens);
    // despawn
    for (let i = G.zs.length - 1; i >= 0; i--) {
      const z = G.zs[i]; const d = Math.hypot(z.x - P.x, z.y - P.y);
      if (!z.dead && d > 90) { z.spRef.alive = false; z.spRef.cd = 45; G.zs.splice(i, 1); }
    }
    for (let i = G.an.length - 1; i >= 0; i--) { const a = G.an[i]; if (!a.dead && Math.hypot(a.x - P.x, a.y - P.y) > 100) { a.spRef.alive = false; a.spRef.cd = 60; G.an.splice(i, 1); } }
    let n = 0;
    for (const z of G.zs) if (!z.dead) n++;
    G.nz = n;
    const sps = W.zsp;
    for (let k = 0; k < 90 && n < cap; k++) {
      const sp = sps[(Math.random() * sps.length) | 0]; if (sp.alive) continue;
      if (sp.bid && (sp.fl || 0) !== (sp.bid === K.FL.b ? K.FL.f : 0)) continue;
      if (sp.cd > 0) { sp.cd -= .6 * 1; continue; }
      const d = Math.hypot(sp.x - P.x, sp.y - P.y);
      if (d > 62 || d < (sp.sleep ? 8 : 26)) continue;
      if (rnd() > G.dens * (sp.sleep ? .9 : .5)) continue;
      sp.alive = true; const z = makeZ(sp); G.zs.push(z); n++;
    }
    let na = 0; for (const a of G.an) if (!a.dead) na++;
    for (let k = 0; k < 30 && na < 22; k++) {
      const sp = W.asp[(Math.random() * W.asp.length) | 0]; if (sp.alive) continue; if (sp.cd > 0) { sp.cd -= .6; continue; }
      const d = Math.hypot(sp.x - P.x, sp.y - P.y); if (d > 70 || d < 22) continue;
      sp.alive = true; G.an.push(makeAnimal(sp)); na++;
    }
  }
  function updateZombies(dt) {
    const P = G.P, W = G.W;
    for (let zi = G.zs.length - 1; zi >= 0; zi--) {
      const z = G.zs[zi];
      if (z.dead) { z.dt = (z.dt || 0) + dt; if (z.dt > 90) G.zs.splice(zi, 1); continue; }
      const d = Math.hypot(P.x - z.x, P.y - z.y), def2 = ZT[z.type];
      z.cd -= dt; z.hit = Math.max(0, z.hit - dt); z.st += dt; z.ck -= dt; z.moving = false;
      if (z.stagger > 0) { z.stagger -= dt; continue; }
      if (d > 70) continue;
      // sentidos
      if (P.alive && z.ck <= 0) {
        z.ck = .22 + rnd() * .1;
        const range = G.sightRange(), ang = Math.atan2(P.y - z.y, P.x - z.x);
        let diff = Math.abs(((ang - z.face + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
        const cone = z.state === 'chase' ? 3.2 : .75;
        const sees = d < range * (z.state === 'chase' ? 1.5 : 1) && (diff < cone || d < 1.8) && G.los(z.x, z.y, P.x, P.y);
        if (sees && (!P.inside || z.bid === P.inside || d < 7)) { if (!z.seen) { z.seen = true; if (K.Audio && d < 25) K.Audio.zgroan(d, z.type === 'scream'); if (def2.scream && rnd() < .8) { G.noise(z.x, z.y, 85, 'scream'); G.msg('Um gritador!', '#a02a24'); if (K.Audio) K.Audio.scream(d); } } z.state = 'chase'; z.sleep = false; z.tx = P.x; z.ty = P.y; z.st = 0; }
        else if (z.state === 'chase') { z.seen = false; if (z.st > 7) { z.state = 'search'; z.st = 0; } }
        if (z.state === 'chase' && sees) { z.tx = P.x; z.ty = P.y; z.st = 0; }
      }
      if (z.sleep && z.state === 'idle') continue;
      let spd = 0, tx = z.tx, ty = z.ty;
      if (z.state === 'idle') {
        if (z.st > 3 + rnd() * 5) { z.st = 0; const a = rnd() * 6.28, r = rnd() * 5; z.tx = z.home.x + Math.cos(a) * r; z.ty = z.home.y + Math.sin(a) * r; z.wander = true; }
        if (z.wander && Math.hypot(z.tx - z.x, z.ty - z.y) > .5) spd = def2.sp * .55; else z.wander = false;
        if (rnd() < dt * .004 && d < 20 && K.Audio) K.Audio.zgroan(d, false);
      } else if (z.state === 'alert') {
        spd = def2.sp * 1.5; if (Math.hypot(z.tx - z.x, z.ty - z.y) < .8 || z.st > 12) { z.state = 'search'; z.st = 0; }
      } else if (z.state === 'search') {
        spd = def2.sp * .7; if (z.st > 2.5) { z.st = 0; z.tx = z.x + (rnd() - .5) * 8; z.ty = z.y + (rnd() - .5) * 8; z.sc = (z.sc || 0) + 1; if (z.sc > 3) { z.sc = 0; z.state = 'idle'; z.home = { x: z.x, y: z.y }; } }
      } else if (z.state === 'chase') {
        spd = def2.cs * (z.type === 'run' ? 1 : (G.hour() < 6 || G.hour() > 19 ? 1.05 : 1));
        if (d < .95 && P.alive) {
          z.atk += dt; spd = 0;
          if (z.atk > .55 && z.cd <= 0) {
            z.atk = 0; z.cd = 1.15; if (d < 1.25 && G.los(z.x, z.y, P.x, P.y)) {
              const dm = def2.dmg[0] + rnd() * (def2.dmg[1] - def2.dmg[0]);
              G.hurtP(dm, def2.name, { bleedCh: .3, infect: .3, fract: def2.fract });
              if (K.Audio) K.Audio.zhit();
            }
          }
        } else z.atk = 0;
      }
      if (spd > 0) {
        if (z.limp) spd *= .55;
        const dx = tx - z.x, dy = ty - z.y, dl = Math.hypot(dx, dy) || 1;
        let vx = dx / dl, vy = dy / dl;
        if (z.path && z.path.length) { const w = z.path[0]; const pdx = w[0] - z.x, pdy = w[1] - z.y, pl = Math.hypot(pdx, pdy); if (pl < .45) z.path.shift(); else { vx = pdx / pl; vy = pdy / pl; } }
        const mv = moveEnt(z, vx * spd * dt, vy * spd * dt, .3, true);
        z.moving = mv > 0; z.frame += dt * spd * 2.4; z.face = Math.atan2(vy, vx);
        if (mv < spd * dt * .25) { z.stuck += dt; if (z.stuck > .5 && (z.state === 'chase' || z.state === 'alert')) { z.stuck = 0; z.path = findPath(z.x, z.y, tx, ty); if (z.path && z.path.length > 1) z.path.shift(); } }
        else z.stuck = Math.max(0, z.stuck - dt);
        if (z.path && z.state !== 'chase' && z.state !== 'alert') z.path = null;
      }
    }
  }
  G.killZ = function (z) {
    if (z.dead) return; z.dead = true; z.hp = 0; G.stats.kills++; z.spRef.alive = false; z.spRef.cd = 300;
    z.state = 'dead';
    // loot
    if (rnd() < (z.type === 'mil' ? .6 : .3)) {
      const cats = z.type === 'mil' ? ['ammo', 'cloth', 'med', 'food', 'throw'] : ['food', 'drink', 'cloth', 'tool', 'med', 'mat'];
      const pool = K.POOL[K.pick(rnd, cats)]; const d = pool && pool.filter(x => x.tier <= (z.type === 'mil' ? 3 : 1));
      if (d && d.length) { const dd = K.pick(rnd, d); const it = K.item(dd.id, dd.stack > 1 ? Math.max(1, Math.ceil(dd.stack * rnd() * .4)) : 1); if (dd.cat === 'gun') it.ammo = 0; G.gi.push({ x: z.x + (rnd() - .5) * .6, y: z.y + (rnd() - .5) * .6, it, t: G.t }); }
    }
  };

  // ---------------- animais ----------------
  const AT = {
    deer: { hp: 70, sp: 3.8, aggro: 0, name: 'Cervo', meat: 5, pelt: 1, col: '#8a6a48', sz: 1 }, boar: { hp: 110, sp: 3.2, aggro: 1, dmg: [14, 22], name: 'Javali', meat: 4, pelt: 1, col: '#4a3a28', sz: 1 },
    rabbit: { hp: 12, sp: 4.2, aggro: 0, name: 'Coelho', meat: 1, pelt: 0, col: '#a8a090', sz: .5 }, wolf: { hp: 90, sp: 3.9, aggro: 2, dmg: [12, 20], name: 'Lobo', meat: 2, pelt: 1, col: '#7a7a78', sz: 1 },
    bear: { hp: 420, sp: 3.4, aggro: 2, dmg: [35, 55], name: 'Urso', meat: 8, pelt: 2, col: '#3a2a1c', sz: 1.6 }
  };
  G.AT = AT;
  function makeAnimal(sp) { const t = AT[sp.sp]; return { x: sp.x, y: sp.y, sp: sp.sp, hp: t.hp, max: t.hp, state: 'idle', st: rnd() * 4, tx: sp.x, ty: sp.y, face: rnd() * 6.28, frame: 0, dead: false, spRef: sp, cd: 0, moving: false, hurt: false }; }
  function updateAnimals(dt) {
    const P = G.P;
    for (let i = G.an.length - 1; i >= 0; i--) {
      const a = G.an[i]; if (a.dead) continue; const t = AT[a.sp], d = Math.hypot(P.x - a.x, P.y - a.y);
      a.st -= dt; a.cd -= dt; a.moving = false; if (d > 60) continue;
      let spd = 0, tx = a.tx, ty = a.ty;
      const flees = t.aggro === 0 || (t.aggro === 1 && !a.hurt);
      if (t.aggro === 2 || (t.aggro === 1 && a.hurt)) {
        const hunt = d < (a.sp === 'bear' ? 10 : 13) && P.alive && G.los(a.x, a.y, P.x, P.y) && (a.sp !== 'wolf' || G.hour() < 7 || G.hour() > 17 || a.hurt || d < 7);
        if (hunt || a.hurt) { a.state = 'chase'; a.st = 3; }
        if (a.state === 'chase') {
          tx = P.x; ty = P.y; spd = t.sp * .9; if (d < 1.1 && a.cd <= 0) { a.cd = 1.3; G.hurtP(t.dmg[0] + rnd() * (t.dmg[1] - t.dmg[0]), t.name, { bleedCh: .5, infect: .3 }); if (K.Audio) K.Audio.zhit(); }
          if (d > 16 && a.st <= 0) a.state = 'idle'; if (d < 1.1) spd = 0;
        }
      } else if (flees) {
        if (d < (a.sp === 'rabbit' ? 7 : 11) && P.stance < 2 && (P.running || d < 5 || a.state === 'flee')) { a.state = 'flee'; a.st = 3; }
        if (a.state === 'flee') { const ang = Math.atan2(a.y - P.y, a.x - P.x); tx = a.x + Math.cos(ang) * 8; ty = a.y + Math.sin(ang) * 8; spd = t.sp; if (a.st <= 0 && d > 14) a.state = 'idle'; }
      }
      if (a.state === 'idle') { if (a.st <= 0) { a.st = 3 + rnd() * 6; const ang = rnd() * 6.28; a.tx = a.x + Math.cos(ang) * 4; a.ty = a.y + Math.sin(ang) * 4; a.w = rnd() < .6; } if (a.w && Math.hypot(a.tx - a.x, a.ty - a.y) > .5) { spd = t.sp * .25; tx = a.tx; ty = a.ty; } }
      if (spd > 0) { const dx = tx - a.x, dy = ty - a.y, dl = Math.hypot(dx, dy) || 1; const mv = moveEnt(a, dx / dl * spd * dt, dy / dl * spd * dt, .3, true); a.moving = mv > 0; a.face = Math.atan2(dy, dx); a.frame += dt * spd * 2.4; }
    }
  }
  G.killA = function (a) {
    if (a.dead) return; a.dead = true; a.spRef.alive = false; a.spRef.cd = 400;
    G.corp.push({ x: a.x, y: a.y, t: 400, animal: a.sp, skinned: false, face: a.face });
    const i = G.an.indexOf(a); if (i >= 0) G.an.splice(i, 1);
  };

  // ---------------- combate: tiro ----------------
  const BLK = new Uint8Array(40); [1, 2, 5, 6, 8, 10, 12, 23, 25, 29, 30, 14].forEach(i => BLK[i] = 1); BLK[14] = 0;
  function spreadOf(w) {
    const d = def(w.id), P = G.P;
    let s = { pis: .035, smg: .045, shg: .1, ar: .03, rif: .012, mg: .05, spec: .02 }[d.type] || .03;
    s *= 1 + d.rec * .04; s += P.recoil * .02;
    if (P.moving) s *= P.running ? 2.3 : 1.5; if (P.stance === 1) s *= .7; if (P.stance === 2) s *= .5;
    if (P.ads) { const op = w.att && w.att.optic ? def(w.att.optic).ads : .6; s *= op; if (w.att && w.att.bipod && P.stance === 2) s *= .6; }
    s *= 1 + P.pain * .06; if (K.skAim) s *= K.skAim(); s *= 1 + (1 - w.cond) * .5; if (P.temp < 34) s *= 1.4;
    return s;
  }
  G.spread = function () { const w = G.weapon(); if (!w || def(w.id).cat !== 'gun') return .02; return spreadOf(w); };
  function targetsNear(x, y, r) { const out = []; for (const z of G.zs) if (!z.dead && Math.abs(z.x - x) < r && Math.abs(z.y - y) < r) out.push(z); for (const a of G.an) if (!a.dead && Math.abs(a.x - x) < r && Math.abs(a.y - y) < r) out.push(a); return out; }
  function castRay(x, y, ang, range, arrow) {
    const W = G.W, dx = Math.cos(ang), dy = Math.sin(ang), cand = targetsNear(x, y, range + 2);
    let d = 0.5; const step = .3;
    while (d < range) {
      d += step; const px = x + dx * d, py = y + dy * d, tx = Math.floor(px), ty = Math.floor(py);
      if (!W.inb(tx, ty)) return { px, py, d, wall: true };
      const o = W.obj[ty * W.N + tx];
      if (o === O.WIN) { W.obj[ty * W.N + tx] = O.LOW; if (K.Audio) K.Audio.glass(); G.fxSpark(px, py, '#cfe8ea', 5); }
      else if (BLK[o]) return { px, py, d, wall: true, tile: [tx, ty], o };
      for (const e of cand) { if (e.dead) continue; const ex = e.x - px, ey = e.y - py, rr = e.type ? (e.look && e.look.big ? .55 : .42) : (AT[e.sp].sz * .45); if (ex * ex + ey * ey < rr * rr) return { e, px, py, d }; }
    }
    return { px: x + dx * range, py: y + dy * range, d: range };
  }
  function shoot(w) {
    const P = G.P, d = def(w.id), cal = K.CAL[d.cal], W = G.W;
    if (w.jam) { G.msg('Arma travada! Pressione T.', '#a02a24'); P.cd = .4; if (K.Audio) K.Audio.click(); return; }
    if (w.ammo <= 0) { P.cd = .3; if (K.Audio) K.Audio.click(); G.msg('Sem munição. (R recarregar)', '#a89968'); return; }
    if ((1 - w.cond) > .35 && rnd() < (1 - w.cond) * .07) { w.jam = true; G.msg('A arma travou!', '#a02a24'); P.cd = .5; return; }
    w.ammo--; P.cd = d.mode === 'B' || d.mode === 'D' || d.mode === 'L' || d.mode === 'F' || d.mode === 'X' ? 60 / d.rpm : 60 / d.rpm;
    w.cond = Math.max(.02, w.cond - .0007 - (G.wx.rain > .3 && !P.inside ? .0004 : 0));
    const supp = (w.att && w.att.supp) || d.sup, sk = supp ? .3 : 1;
    G.noise(P.x, P.y, cal.noise * sk, 'shot');
    const ox = P.x + Math.cos(P.aim) * .5, oy = P.y + Math.sin(P.aim) * .5;
    const sp = spreadOf(w), pel = cal.pellets || 1;
    P.recoil += d.rec * (P.ads ? .6 : 1) * (P.stance === 2 ? .7 : 1); G.shake = Math.max(G.shake, Math.min(7, d.rec * .5 + 1)); if (!supp) G.muzzle = .07;
    if (K.Audio) K.Audio.shot(d.type, d.cal, supp, d.mode);
    G.parts.push({ x: P.x, y: P.y, z: 10, vx: Math.cos(P.aim + 1.57) * 1.5, vy: Math.sin(P.aim + 1.57) * 1.5, vz: 2.5, life: .8, col: '#c9a24a', s: 1, g: 9, brass: 1 });
    if (cal.expl) { const r = castRay(ox, oy, P.aim + (rnd() - .5) * sp, d.rng); G.explode(r.px, r.py, cal.expl, cal.edmg, 'Explosão'); return; }
    if (cal.flare) { const r = castRay(ox, oy, P.aim, d.rng); G.fires.push({ x: r.px, y: r.py, fuel: 70, flare: 1 }); G.noise(r.px, r.py, 50, 'flare'); return; }
    for (let k = 0; k < pel; k++) {
      const ang = P.aim + (rnd() - .5) * 2 * sp * (pel > 1 ? 1.4 : 1) + (P.pain > 4 ? (rnd() - .5) * .04 : 0);
      const r = castRay(ox, oy, ang, d.rng, cal.arrow);
      G.projs.push({ x0: ox, y0: oy, x1: r.px, y1: r.py, t: .09, col: cal.arrow ? '#a89968' : '#ffe9a0' });
      if (r.e) {
        const e = r.e; let dm = (cal.dmg || 20); const fall = r.d > d.rng * .6 ? 1 - (r.d - d.rng * .6) / (d.rng * .8) : 1; dm *= Math.max(.3, fall);
        const head = rnd() < (.1 + (P.ads ? .1 : 0) + (d.type === 'rif' ? .1 : 0)) * (pel > 1 ? .3 : 1);
        G.hitTarget(e, dm, head, ang);
      } else if (r.wall) { G.fxSpark(r.px, r.py, '#e8d8a0', 4); if (r.o === O.WALL && K.Audio && rnd() < .5) K.Audio.ric(); }
    }
  }
  G.hitTarget = function (e, dm, head, ang) {
    const isZ = !!e.type; let arm = 0;
    if (isZ) { const zt = ZT[e.type]; arm = head ? (e.type === 'mil' ? .4 : 0) : zt.arm; }
    let tot = dm * (head ? 3.6 : 1) * (1 - arm);
    e.hp -= tot; e.hit = .15; e.hurt = true;
    G.fxBlood(e.x, e.y, ang, head ? 8 : 4);
    if (isZ) { if (e.state !== 'chase') { e.state = 'chase'; e.tx = G.P.x; e.ty = G.P.y; e.sleep = false; } e.stagger = Math.max(e.stagger || 0, tot > 30 ? .5 : .12); if (K.Audio) K.Audio.zdie(false); }
    if (e.hp <= 0) { if (isZ) G.killZ(e); else G.killA(e); if (K.Audio && isZ) K.Audio.zdie(true); }
    else if (!isZ) { e.state = AT[e.sp].aggro ? 'chase' : 'flee'; e.st = 4; }
  };
  G.fxBlood = function (x, y, ang, n) {
    for (let i = 0; i < n; i++) { const a = (ang || 0) + (rnd() - .5) * 1.2; G.parts.push({ x, y, z: 8, vx: Math.cos(a) * (1 + rnd() * 2), vy: Math.sin(a) * (1 + rnd() * 2), vz: 1 + rnd() * 2, life: .5 + rnd() * .4, col: rnd() < .5 ? '#a02020' : '#6e1414', s: 1, g: 9 }); }
    if (rnd() < .6) { G.decals.push({ x: x + (rnd() - .5) * .5, y: y + (rnd() - .5) * .5, r: 1 + (rnd() * 3 | 0), t: 90 }); if (G.decals.length > 220) G.decals.shift(); }
  };
  G.fxSpark = function (x, y, col, n) { for (let i = 0; i < n; i++) G.parts.push({ x, y, z: 6, vx: (rnd() - .5) * 3, vy: (rnd() - .5) * 3, vz: 1 + rnd() * 2, life: .25 + rnd() * .2, col, s: 1, g: 8 }); };
  G.explode = function (x, y, r, dmg, cause) {
    G.noise(x, y, 130, 'boom'); G.shake = 12; if (K.Audio) K.Audio.boom(Math.hypot(x - G.P.x, y - G.P.y));
    for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, s = 1 + rnd() * 4; G.parts.push({ x, y, z: 4, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: 2 + rnd() * 4, life: .5 + rnd() * .6, col: ['#f0a030', '#d06020', '#6a6a6a', '#fff0b0'][i % 4], s: 2, g: 6 }); }
    G.fx.push({ x, y, t: .35, boom: r });
    const hit = [];
    for (const z of G.zs) if (!z.dead) hit.push(z); for (const a of G.an) if (!a.dead) hit.push(a);
    for (const e of hit) { const d = Math.hypot(e.x - x, e.y - y); if (d < r) G.hitTarget(e, dmg * (1 - d / r * .7), false, Math.atan2(e.y - y, e.x - x)); }
    const P = G.P, dp = Math.hypot(P.x - x, P.y - y); if (dp < r) G.hurtP(dmg * (1 - dp / r) * .7, cause || 'Explosão', { bleedCh: .6, fract: .3 });
    const W = G.W; for (let yy = Math.floor(y - r); yy <= y + r; yy++) for (let xx = Math.floor(x - r); xx <= x + r; xx++) { if (!W.inb(xx, yy)) continue; const i = yy * W.N + xx; if ((W.obj[i] === O.WIN || W.obj[i] === O.DOORC || W.obj[i] === O.BARR) && Math.hypot(xx - x, yy - y) < r) W.obj[i] = O.NONE; }
  };

  // ---------------- recarga ----------------
  G.startReload = function () {
    const P = G.P, w = G.weapon(); if (!w || def(w.id).cat !== 'gun' || P.reload) return;
    const d = def(w.id), ms = magSize(w); if (w.ammo >= ms) { G.msg('Carregador cheio.', '#a89968'); return; }
    const aid = K.calId(d.cal); if (K.countItem(P, i => i.id === aid) <= 0) { G.msg('Sem munição ' + d.cal + ' no inventário.', '#a02a24'); return; }
    const per = (d.type === 'shg' && d.mode !== 'S') || d.mode === 'B' && ['Marlin 336', 'Winchester 1873', 'Winchester 1894'].indexOf(d.name) >= 0 || d.mode === 'D';
    const tm = d.type === 'pis' ? 1.3 : d.type === 'mg' ? 4.2 : d.type === 'smg' ? 1.7 : d.type === 'spec' ? 2 : 2.1;
    P.reload = { w, t: 0, dur: per ? .55 : tm, per, aid };
    if (K.Audio) K.Audio.reload();
  };
  function updateReload(dt) {
    const P = G.P, r = P.reload; if (G.weapon() !== r.w) { P.reload = null; return; }
    r.t += dt; if (r.t < r.dur) return;
    const d = def(r.w.id), ms = magSize(r.w);
    if (r.per) {
      if (K.takeItem(P, i => i.id === r.aid, 1)) { r.w.ammo++; if (K.Audio) K.Audio.reload(true); }
      if (r.w.ammo >= ms || K.countItem(P, i => i.id === r.aid) <= 0 || K.inp.down[0]) { P.reload = null; return; }
      r.t = 0;
    } else {
      const need = ms - r.w.ammo, have = K.countItem(P, i => i.id === r.aid), mv = Math.min(need, have);
      K.takeItem(P, i => i.id === r.aid, mv); r.w.ammo += mv; P.reload = null; if (K.Audio) K.Audio.reload(true);
    }
  }

  // ---------------- corpo a corpo ----------------
  G.melee = function (heavy) {
    const P = G.P, w = G.weapon(), md = w && def(w.id).cat === 'melee' ? def(w.id) : null;
    const dm0 = md ? md.dmg : 5, cd = md ? md.cd : .5, reach = md ? (md.reach || 1.55) : 1.15;
    const stam = heavy ? 18 : 8; if (P.sta < stam * .5) { G.msg('Sem fôlego!', '#a89968'); return; }
    P.sta -= stam; P.swingMax = heavy ? .3 : .22; P.swing = P.swingMax; P.swingHeavy = heavy; P.swingT = cd * (heavy ? 1.5 : 1); P.swingDir = P.aim;
    G.noise(P.x, P.y, 12, 'melee'); if (K.Audio) K.Audio.swish();
    let hit = false;
    for (const e of targetsNear(P.x, P.y, reach + 1)) {
      if (e.dead) continue; const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy); if (d > reach) continue;
      let df = Math.abs(((Math.atan2(dy, dx) - P.aim + Math.PI * 3) % (Math.PI * 2)) - Math.PI); if (df > 1.0) continue;
      let dm = dm0 * (heavy ? 1.8 : 1) * (.8 + rnd() * .4);
      const back = e.type && Math.abs(((e.face - P.aim + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 1.0; if (back) dm *= 1.7;
      G.hitTarget(e, dm, heavy && rnd() < .2, P.aim); hit = true;
      if (e.type) { const kb = heavy ? .8 : .3; moveEnt(e, Math.cos(P.aim) * kb, Math.sin(P.aim) * kb, .3, true); if (heavy) e.stagger = .8; }
      if (K.Audio) K.Audio.thump();
    }
    if (hit && w && md) { w.cond = Math.max(.02, w.cond - .004); }
    // quebrar janela / tábua
    const W = G.W, tx = Math.floor(P.x + Math.cos(P.aim) * 1.1), ty = Math.floor(P.y + Math.sin(P.aim) * 1.1);
    if (W.inb(tx, ty)) { const o = W.obj[ty * W.N + tx]; if (o === O.WIN && md) { W.obj[ty * W.N + tx] = O.LOW; G.noise(tx, ty, 30, 'glass'); if (K.Audio) K.Audio.glass(); } else if (o === O.BARR && md) { if (rnd() < (heavy ? .5 : .2)) { W.obj[ty * W.N + tx] = O.NONE; G.msg('Barricada destruída.'); } G.noise(tx, ty, 18, 'bash'); } }
  };

  // ---------------- arremessáveis / fogo ----------------
  function updateProjs(dt) {
    for (let i = G.projs.length - 1; i >= 0; i--) {
      const p = G.projs[i];
      if (p.gren) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .97; p.vy *= .97; p.z = Math.max(0, p.z + p.vz * dt); p.vz -= 18 * dt; if (p.z <= 0) { p.z = 0; p.vz = Math.abs(p.vz) * .3; p.vx *= .8; p.vy *= .8; } p.timer -= dt; if (G.W.solid(Math.floor(p.x + p.vx * dt), Math.floor(p.y + p.vy * dt))) { p.vx *= -.4; p.vy *= -.4; }
        if (p.timer <= 0) { G.projs.splice(i, 1); if (p.kind === 'frag') G.explode(p.x, p.y, 5, 150, 'Granada'); else if (p.kind === 'smoke') { G.fx.push({ x: p.x, y: p.y, t: 20, smoke: 1 }); } else if (p.kind === 'flare') { G.fires.push({ x: p.x, y: p.y, fuel: 80, flare: 1 }); } } }
      else { p.t -= dt; if (p.t <= 0) G.projs.splice(i, 1); }
    }
  }
  function updateFires(dt) {
    const P = G.P;
    for (let i = G.fires.length - 1; i >= 0; i--) {
      const f = G.fires[i]; const rain = (G.wx.rain > .5 && !f.flare) ? 3 : 1; f.fuel -= dt * rain;
      if (f.molo) { for (const z of G.zs) if (!z.dead && Math.hypot(z.x - f.x, z.y - f.y) < 2.2) { z.hp -= dt * 22; z.hit = .1; if (z.hp <= 0) G.killZ(z); } if (Math.hypot(P.x - f.x, P.y - f.y) < 1.8) G.hurtP(dt * 14, 'Queimadura', { bleedCh: 0 }); }
      if (f.fuel <= 0) { if (f.obj) { const W = G.W; const ii = Math.floor(f.y) * W.N + Math.floor(f.x); if (W.obj[ii] === O.FIRE) W.obj[ii] = 0; } G.fires.splice(i, 1); continue; }
      if (!f.flare && !f.molo && rnd() < dt * .05 && G.hour() > 19 || G.hour() < 6) { }
      if (rnd() < dt * 2) G.parts.push({ x: f.x + (rnd() - .5) * .3, y: f.y + (rnd() - .5) * .3, z: 6, vx: (rnd() - .5) * .3, vy: (rnd() - .5) * .3, vz: 6 + rnd() * 4, life: .6, col: ['#d06020', '#f0a030', '#f0d060', '#6a6a6a'][(rnd() * 4) | 0], s: 1, g: -2 });
    }
  }
  function updateFx(dt) {
    for (let i = G.parts.length - 1; i >= 0; i--) { const p = G.parts[i]; p.life -= dt; if (p.life <= 0) { G.parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= p.g * dt; if (p.z < 0) { p.z = 0; p.vz = 0; p.vx *= .5; p.vy *= .5; } }
    for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t -= dt; if (f.smoke && rnd() < dt * 8) G.parts.push({ x: f.x + (rnd() - .5), y: f.y + (rnd() - .5), z: 4, vx: (rnd() - .5) * .8, vy: (rnd() - .5) * .8, vz: 5, life: 2.5, col: '#9a9a9a', s: 3, g: -1 }); if (f.t <= 0) G.fx.splice(i, 1); }
    for (const d of G.decals) d.t -= dt * .1;
  }

  // ---------------- salto de hora para testes ----------------
  G.dev = {
    tp(x, y) { G.P.x = x; G.P.y = y; }, hour(h) { G.T.tot = Math.floor(G.T.tot / 1440) * 1440 + h * 60; },
    give(id, q) { const it = K.item(id, q || 1); if (def(id).cat === 'gun') { it.ammo = def(id).mag; } return K.addToInv(G.P, it) || (G.gi.push({ x: G.P.x, y: G.P.y, it, t: G.t }), false); },
    step(n, dt) { for (let i = 0; i < n; i++) G.update(dt || 1 / 30); },
    spawnZ(type, n, dist) { for (let i = 0; i < (n || 1); i++) { const a = rnd() * 6.28; const sp = { x: G.P.x + Math.cos(a) * (dist || 6), y: G.P.y + Math.sin(a) * (dist || 6), kind: 'civ', alive: true, cd: 0, bid: 0 }; const z = makeZ(sp); if (type) { z.type = type; z.hp = z.max = ZT[type].hp; } z.state = 'chase'; z.sleep = false; G.zs.push(z); } }
  };
})(window.KZ);
