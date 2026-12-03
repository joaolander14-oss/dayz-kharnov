'use strict';
// v6: qualquer item como arma branca, mais armas de fogo, bots sobreviventes, arte/UI (minimapa, silhueta de ferimentos)
(function (K) {
  const G = K.G, O = K.O, rnd = Math.random, I = K.ITEMS;

  // ---------- 1. qualquer coisa como arma branca ----------
  const IMP = { tool: 1, mat: 1, misc: 1, kit: 1, att: 1 };
  for (const id in I) {
    const d = I[id]; if (!IMP[d.cat] || d.dmg != null) continue; const w = d.w || .3, big = Math.max(d.sz[0], d.sz[1]);
    d.dmg = Math.max(6, Math.min(30, 5 + w * 4.5 + (d.cut ? 9 : 0) + (d.axe ? 10 : 0) + (big >= 3 ? 4 : 0)));
    d.cd = Math.min(1.15, .45 + w * .09); d.reach = 1.15 + big * .13; d.improv = 1;
  }
  const bCan = K.canEquip;
  K.canEquip = function (slot, it) { if (slot === 'mel') { const d = I[it.id]; if (IMP[d.cat] || d.cat === 'throw') return true; } return bCan(slot, it); };
  const bMelee = G.melee;
  G.melee = function (heavy) {
    const w = G.weapon(); if (!w) return bMelee(heavy); const d = I[w.id];
    if (d.cat === 'melee' || !(IMP[d.cat] || d.cat === 'throw')) return bMelee(heavy);
    if (d.dmg == null) { d.dmg = 8; d.cd = .6; d.reach = 1.3; }
    const oc = d.cat; d.cat = 'melee'; if (w.cond == null) w.cond = 1;
    try { bMelee(heavy); } finally { d.cat = oc; }
  };
  const bActs = G.itemActions;
  G.itemActions = function (it, loc) {
    const A = bActs(it, loc), d = I[it.id], P = G.P;
    if ((IMP[d.cat] || d.cat === 'throw') && P.eq.mel !== it && loc !== 'mel') A.push({ l: 'Empunhar como arma branca', fn: () => { G.detach(it); const old = P.eq.mel; P.eq.mel = it; if (old && !K.addToInv(P, old)) G.dropItem(old); if (it.cond == null) it.cond = 1; P.hand = 'mel'; G.msg('Você empunha: ' + d.name + '.', '#d8c898'); K.UI.refresh(); } });
    return A;
  };

  // ---------- 2. mais armas de fogo ----------
  for (const id in I) { const d = I[id]; if (d.cat === 'gun') d.loot = (d.loot == null ? 1 : d.loot) * 1.8; else if (d.cat === 'ammo') d.loot = (d.loot == null ? 1 : d.loot) * 1.5; }
  const bGen = K.genLoot;
  K.genLoot = function (c, map, nowT, nowTot) {
    const grid = bGen.apply(K, arguments), cfg = K.BK[c.kind];
    let p = .06 + .05 * (c.tier || 1) + (cfg && cfg.mil ? .25 : 0) + (c.type === 'locker' || c.type === 'milcrate' ? .12 : 0) + (c.type === 'car' ? .02 : 0);
    if (c.type === 'bin' || c.type === 'fridge') p *= .2;
    if (rnd() < p) {
      const lim = (c.tier || 1) + 1, wl = (K.POOL.gun || []).filter(d => d.tier <= lim).map(d => [d, d.loot]);
      if (wl.length) { const d = K.wpick(rnd, wl), it = K.item(d.id, 1); it.cond = .35 + rnd() * .6; it.ammo = Math.floor(rnd() * d.mag * .6); grid.autoPlace(it); if (rnd() < .7) grid.autoPlace(K.item(K.calId(d.cal), Math.max(1, Math.round(K.CAL[d.cal].st * (.2 + rnd() * .5))))); }
    }
    return grid;
  };

  // ---------- 3. bots sobreviventes ----------
  G.AT.bot = { hp: 100, sp: 3, aggro: -1, name: 'Sobrevivente', meat: 0, pelt: 0, col: '#888', sz: 1 };
  const NAMES = ['Dmitri', 'Lucas', 'Anya', 'Igor', 'Marcos', 'Sasha', 'Tiago', 'Olga', 'Viktor', 'Rafa', 'Katya', 'Bruno', 'Jake', 'Mila', 'Pavel', 'Nico', 'Duda', 'Yuri', 'Sam', 'Lena'];
  const RATE = { pis: .45, smg: .13, ar: .17, rif: .95, shg: 1.15, spec: .9, mg: .1 }, RANGE = { pis: 13, smg: 15, ar: 22, rif: 28, shg: 9, spec: 26, mg: 22 };
  const SK = ['#f0c8a0', '#d9a577', '#b07a52', '#7d5236', '#4f321f'], HR = ['#2a1e18', '#4a3a28', '#8a6a48', '#c8a868', '#6e1414', '#9a9a94'];
  const SH = ['#3a5a8a', '#8e3b30', '#4f5a3a', '#a89968', '#e6e0d0', '#5a5a5e', '#d9722e'], PN = ['#3f5470', '#2a1e18', '#4a5a38', '#5a5a5e', '#6a5a4a'];
  const bots = () => G.an.filter(a => a.sp === 'bot' && !a.dead && !a.remote);
  function mkBot(x, y) {
    const r = rnd(), dis = r < .35 ? 'bandit' : r < .75 ? 'neutral' : 'friendly';
    const gd = null, mel = null;
    const sp = { x, y, sp: 'bot', alive: true, cd: 0 };
    const a = { x, y, sp: 'bot', hp: 100, max: 100, state: 'bot', st: 0, tx: x, ty: y, face: rnd() * 6.28, frame: 0, dead: false, spRef: sp, cd: 0, moving: false, hurt: false, name: K.pick(rnd, NAMES), dis, gd, melee: null, bag: [], ammo: 0, res: 0, sc: 0, fc: 0, rl: 0, wp: null, stuck: 0, tgt: null, tt: 0, hostile: dis === 'bandit' };
    a.look = { skin: K.pick(rnd, SK), hair: K.pick(rnd, HR), shirt: K.pick(rnd, SH), pants: K.pick(rnd, PN), boots: '#2a1e18', jacket: null, pack: null, hat: null };
    return a;
  }
  G.spawnBot = function (x, y) { const a = mkBot(x, y); G.an.push(a); return a; };
  const dirOf = a => { const sa = Math.atan2((Math.cos(a.face) + Math.sin(a.face)) / 2, Math.cos(a.face) - Math.sin(a.face)); return ((Math.round(sa / (Math.PI / 4)) % 8) + 8) % 8; };
  K.drawBot = function (ctx, sx, sy, a) {
    K.S.person(ctx, sx, sy, Object.assign({ dir: dirOf(a), frame: Math.floor(a.frame), moving: a.moving }, a.look));
    if (a.fc > .4) { ctx.fillStyle = '#ffe9a0'; ctx.fillRect(sx + Math.cos(a.face) * 8 - 1, sy - 14 + Math.sin(a.face) * 4, 3, 3); }
    const P = G.P, d = Math.hypot(a.x - P.x, a.y - P.y);
    if (d < 16) { ctx.font = '7px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillText(a.name, sx + 1, sy - 35); ctx.fillStyle = '#d8d0b0'; ctx.fillText(a.name, sx, sy - 36); ctx.textAlign = 'left'; }
  };
  const bKill = G.killA;
  G.killA = function (a) {
    if (a.sp !== 'bot') return bKill(a);
    if (a.dead) return; a.dead = true; a.spRef.alive = false; const i = G.an.indexOf(a); if (i >= 0) G.an.splice(i, 1);
    K.CT.body = ['Corpo', 6, 5];
    const body = { id: -1, x: a.x, y: a.y, type: 'body', kind: 'body', tier: 1, bid: 0, keep: true, t: G.t, name: a.name, grid: new K.Grid(6, 5), dir: 0 };
    G.corp.push({ x: a.x, y: a.y, t: 1500, look: a.look, dead: true, face: a.face, body, name: a.name });
    const drop = it => { if (!body.grid.autoPlace(it)) G.gi.push({ x: a.x + (rnd() - .5) * 1.2, y: a.y + (rnd() - .5) * 1.2, it, t: G.t }); };
    if (a.gd) { const g = K.item(a.gd.id, 1); g.cond = .4 + rnd() * .5; g.ammo = a.ammo; drop(g); if (a.res > 0) drop(K.item(K.calId(a.gd.cal), Math.max(1, Math.min(K.CAL[a.gd.cal].st, a.res)))); }
    else if (a.melee && I[a.melee]) { const m = K.item(a.melee, 1); m.cond = .5 + rnd() * .5; drop(m); }
    if (a.gd && false) return;
    if (a.melee && a.gd) { const m = K.item(a.melee, 1); m.cond = .7; drop(m); }
    for (const it of a.bag || []) drop(it);
    for (const cat of []) { if (rnd() < .45 && K.POOL[cat] && K.POOL[cat].length) { const d = K.wpick(rnd, K.POOL[cat].filter(d => d.tier <= 2).map(d => [d, d.loot])); if (d) drop(K.item(d.id, d.stack > 1 ? 1 + Math.floor(rnd() * 3) : 1)); } }
    if (K.Audio) K.Audio.zdie(false); G.stats.pk = (G.stats.pk || 0) + (a.killedByP ? 1 : 0);
  };
  const bHit = G.hitTarget;
  G.hitTarget = function (e, dm, head, ang) {
    if (e.sp === 'bot' && !e.dead && !e.botHit) { e.hostile = true; e.tgt = 'P'; }
    bHit(e, dm, head, ang);
    if (e.sp === 'bot' && e.hp <= 0) e.killedByP = true;
  };
  function shootAt(a, tx, ty, tgt, isP, dist) {
    const ang = Math.atan2(ty - a.y, tx - a.x); a.face = ang;
    if (a.gd) {
      if (a.rl > 0) return; if (a.ammo <= 0) { if (a.res > 0) { a.rl = 2.2; return; } a.gd = null; return; }
      if (a.cdw > 0) return; a.ammo--; a.cdw = (RATE[a.gd.type] || .5) * (rnd() < .2 ? 3 : 1); a.fc = .5; if (a.ammo <= 0 && a.res > 0) a.rl = 2.2;
      G.noise(a.x, a.y, 58, 'shot'); if (K.Audio && dist < 40) K.Audio.shot(a.gd.type, a.gd.cal, false);
      G.fxSpark(a.x + Math.cos(ang) * .6, a.y + Math.sin(ang) * .6, '#f0c060', 2);
      if (rnd() < Math.max(.08, .42 - dist * .02)) { const dm = (K.CAL[a.gd.cal].dmg || 30) * (a.gd.type === 'shg' ? 1.2 : 1); if (isP) G.hurtP(dm * .38, 'Baleado por ' + a.name, { bullet: true, bleedCh: .5 }); else { tgt.botHit = 1; G.hitTarget(tgt, dm * .8, rnd() < .12, ang); tgt.botHit = 0; } }
      else if (K.Audio && dist < 12 && isP) K.Audio.ric();
    } else if (dist < 1.4 && !(a.cdw > 0)) {
      a.cdw = .9; a.fc = 0; const dm = (a.melee && I[a.melee] ? I[a.melee].dmg : 7) * (.8 + rnd() * .4); if (isP) G.hurtP(dm * .8, 'Golpeado por ' + a.name, { bleedCh: .3 }); else { tgt.botHit = 1; G.hitTarget(tgt, dm, false, ang); tgt.botHit = 0; } G.noise(a.x, a.y, 12, 'melee');
    }
  }
  function walk(a, dt, tx, ty, spd) {
    const dx = tx - a.x, dy = ty - a.y, dl = Math.hypot(dx, dy) || 1; a.face = Math.atan2(dy, dx);
    const mv = G.moveEnt(a, dx / dl * spd * dt, dy / dl * spd * dt, .3, true); a.moving = mv > 0; a.frame += dt * spd * 2.4;
    if (mv < spd * dt * .3) a.stuck += dt; else a.stuck = Math.max(0, a.stuck - dt);
  }
  function take(a, it) {
    const d = I[it.id];
    if (d.cat === 'gun' && !a.gd && RATE[d.type]) { a.gd = d; a.ammo = it.ammo || 0; a.res = a.res || 0; if (a.ammo <= 0 && a.res > 0) a.rl = 2; }
    else if (d.cat === 'ammo' && a.gd && it.id === K.calId(a.gd.cal)) { a.res += it.q || 1; if (a.ammo <= 0) a.rl = 2; }
    else if (d.cat === 'melee' && !a.melee) a.melee = it.id;
    else a.bag.push(it);
  }
  function pickWp(a) {
    const W = G.W; for (let k = 0; k < 12; k++) { const ang = rnd() * 6.28, d = 12 + rnd() * 30, x = a.x + Math.cos(ang) * d, y = a.y + Math.sin(ang) * d, ix = Math.floor(x), iy = Math.floor(y); if (W.inb(ix, iy) && !W.solid(ix, iy) && W.ter[iy * W.N + ix] > 1) { a.wp = { x, y }; a.stuck = 0; return; } } a.wp = null;
  }
  let botT = 3, tick = 0;
  function think(a, dt) {
    const P = G.P, W = G.W; a.cdw = Math.max(0, (a.cdw || 0) - dt); a.fc = Math.max(0, a.fc - dt); a.tt -= dt;
    if (a.rl > 0) { a.rl -= dt; if (a.rl <= 0 && a.gd) { const n = Math.min(a.gd.mag, a.res); a.ammo = n; a.res -= n; } }
    const dP = Math.hypot(P.x - a.x, P.y - a.y), range = a.gd ? RANGE[a.gd.type] : 1.4;
    // retarget
    if (a.tt <= 0) {
      a.tt = .35 + rnd() * .2; let best = null, bd = 99, isP = false;
      for (const z of G.zs) { if (z.dead) continue; const d = Math.hypot(z.x - a.x, z.y - a.y); if (d < Math.min(16, range + 4) && d < bd && G.los(a.x, a.y, z.x, z.y)) { best = z; bd = d; } }
      const wp = G.weapon();
      if (!a.hostile && a.dis === 'neutral' && P.alive && dP < 12 && wp && I[wp.id].cat === 'gun' && P.ads) { const df = Math.abs(((Math.atan2(a.y - P.y, a.x - P.x) - P.aim + Math.PI * 3) % (Math.PI * 2)) - Math.PI); if (df < .3) { a.hostile = true; } }
      if (a.hostile && P.alive && !P.drive && dP < range + 6 && G.los(a.x, a.y, P.x, P.y) && (dP < bd * 1.2 || !best)) { best = P; bd = dP; isP = true; }
      if (!isP && a.dis === 'bandit') for (const o of G.an) { if (o === a || o.sp !== 'bot' || o.dead || o.dis === 'bandit') continue; const d = Math.hypot(o.x - a.x, o.y - a.y); if (d < range + 2 && d < bd && G.los(a.x, a.y, o.x, o.y)) { best = o; bd = d; o.hostile = o.dis !== 'friendly' ? true : o.hostile; } }
      a.tgt = best; a.tIsP = isP;
    }
    const T = a.tgt;
    if (T && !T.dead && (a.tIsP ? P.alive : true)) {
      const d = Math.hypot(T.x - a.x, T.y - a.y), z = !!T.type;
      if (a.hp < 35) { walk(a, dt, a.x - (T.x - a.x), a.y - (T.y - a.y), 3.8); }
      else if (a.gd) {
        if (d < 4 && z) walk(a, dt, a.x - (T.x - a.x), a.y - (T.y - a.y), 3.4);
        else if (d > range * .8) walk(a, dt, T.x, T.y, 2.6);
        if (d <= range) shootAt(a, T.x, T.y, T, a.tIsP, d);
      } else { if (d > 1.2) walk(a, dt, T.x, T.y, 3.2); shootAt(a, T.x, T.y, T, a.tIsP, d); }
      return;
    }
    // saquear: bots começam sem nada e procuram armas/itens
    a.sc -= dt;
    if (a.sc <= 0) {
      a.sc = 2.5; a.lt = null; let bd = 30;
      const wantGun = !a.gd;
      for (const g of G.gi) { const d = I[g.it.id]; const ok = (wantGun && d.cat === 'gun') || (!a.melee && !a.gd && d.cat === 'melee') || (a.gd && d.cat === 'ammo' && g.it.id === K.calId(a.gd.cal)) || d.cat === 'food' || d.cat === 'med'; const dd = Math.hypot(g.x - a.x, g.y - a.y); if (ok && dd < bd) { bd = dd; a.lt = { g, x: g.x, y: g.y }; } }
      if (!a.lt) for (const c of W.conts) { if (c.botL || c.type === 'car' && rnd() < .5) continue; const dd = Math.hypot(c.x + .5 - a.x, c.y + .5 - a.y); if (dd < bd && dd < 28) { bd = dd; a.lt = { c, x: c.x + .5, y: c.y + .5 }; } }
    }
    if (a.lt) {
      const L = a.lt, dd = Math.hypot(L.x - a.x, L.y - a.y);
      if (dd < 1.5) {
        if (L.g) { const i = G.gi.indexOf(L.g); if (i >= 0) { G.gi.splice(i, 1); take(a, L.g.it); } }
        else { const c = L.c; c.botL = 1; if (!c.grid) K.genLoot(c, G.map, G.t, G.T.tot); for (const it of c.grid.items.slice()) { const d = I[it.id]; if (d.cat === 'gun' || d.cat === 'melee' || d.cat === 'ammo' || d.cat === 'food' || d.cat === 'med') { if (d.cat === 'ammo' && !(a.gd && it.id === K.calId(a.gd.cal)) && rnd() < .7) continue; c.grid.remove(it); take(a, it); } } }
        a.lt = null; a.sc = .5;
      } else { walk(a, dt, L.x, L.y, 2.2); if (a.stuck > 1.5) { if (L.c) L.c.botL = 1; a.lt = null; a.stuck = 0; } return; }
    }
    // vagar
    if (!a.wp || Math.hypot(a.wp.x - a.x, a.wp.y - a.y) < 1.2 || a.stuck > 1.2) { a.st -= dt; if (a.st <= 0 || a.stuck > 1.2) { a.st = 1 + rnd() * 4; pickWp(a); } a.moving = false; }
    if (a.wp) walk(a, dt, a.wp.x, a.wp.y, 1.9);
  }
  const bUpdate = G.update;
  G.update = function (dt) {
    bUpdate(dt);
    const P = G.P, W = G.W; if (!G.running || !P) return;
    botT -= dt; tick -= dt;
    const want = G.online ? 0 : Math.round(10 * Math.min(1.2, G.dens + .2));
    if (botT <= 0) { botT = 3; const n = bots().length; if (n < want) { const s = G.randomSpot(n < 3 ? 25 : 55, 105); if (s) G.spawnBot(s.x + .5, s.y + .5); } }
    const B = bots(); if (!B.length) return;
    for (const a of B) {
      const d = Math.hypot(a.x - P.x, a.y - P.y); if (d > 100) { a.spRef.alive = false; const i = G.an.indexOf(a); if (i >= 0) G.an.splice(i, 1); continue; }
      a.state = 'bot'; think(a, dt);
    }
    // zumbis atacam bots
    if (tick <= 0) {
      tick = .25;
      for (const z of G.zs) {
        if (z.dead) continue; z.bcd = (z.bcd || 0) - .25;
        for (const a of B) {
          if (a.dead) continue; const d = Math.hypot(z.x - a.x, z.y - a.y); if (d > 9) continue;
          if (z.state !== 'chase') { z.state = 'alert'; z.tx = a.x; z.ty = a.y; z.sleep = false; }
          if (d < .95 && z.bcd <= 0) { z.bcd = 1.1; z.atk = .4; a.botHit = 1; G.hitTarget(a, 9 + rnd() * 7, false, Math.atan2(a.y - z.y, a.x - z.x)); a.botHit = 0; }
          break;
        }
      }
    }
  };
  const bStart = G.start;
  G.start = function () {
    bStart.apply(G, arguments); botT = 3; tick = 0; G.zoneDmg = { head: 0, torso: 0, arm: 0, leg: 0 };
    for (let k = 0; k < (G.online ? 0 : 4); k++) { const s = G.randomSpot(30, 90); if (s) G.spawnBot(s.x + .5, s.y + .5); }
  };

  // ---------- 4. arte & UI ----------
  const bHurt = G.hurtP;
  G.hurtP = function (dmg, cause, o) { const hp = G.P.hp; bHurt(dmg, cause, o); const zd = G.zoneDmg; if (zd && G.lastZone) zd[G.lastZone] = Math.min(100, zd[G.lastZone] + Math.max(0, hp - G.P.hp) * 1.3 + 8); G.hitDir = Math.atan2(0, 0); };
  let hud = null, mm = null, mmx = null, sil = null, showMM = true;
  const bKey = G.key;
  G.key = function (code) { if (code === 'KeyN' && G.running) { showMM = !showMM; if (hud) hud.style.display = showMM ? '' : 'none'; return; } return bKey(code); };
  function ensureHud() {
    if (hud) return; const ui = document.getElementById('ui'); if (!ui) return;
    hud = document.createElement('div'); hud.className = 'hud2';
    hud.innerHTML = '<canvas class="mm" width="132" height="132"></canvas><div class="mmcap"><span class="cl"></span> <i>[N] minimapa</i></div><svg class="sil" viewBox="0 0 40 80" width="46" height="92"><circle class="sh" cx="20" cy="8" r="7"/><rect class="st" x="11" y="17" width="18" height="26" rx="3"/><rect class="sa a1" x="3" y="18" width="7" height="24" rx="3"/><rect class="sa a2" x="30" y="18" width="7" height="24" rx="3"/><rect class="sl l1" x="11" y="44" width="8" height="32" rx="3"/><rect class="sl l2" x="21" y="44" width="8" height="32" rx="3"/><path class="sx" d="M12 50l6 12m0-12l-6 12" /></svg>';
    ui.appendChild(hud); mm = hud.querySelector('.mm'); mmx = mm.getContext('2d'); sil = hud.querySelector('.sil');
  }
  const col = v => v < 10 ? '#4a7a3a' : v < 35 ? '#a8a030' : v < 65 ? '#c87a28' : '#a02a20';
  setInterval(() => {
    if (!G.running || !G.P || !G.W) { if (hud) hud.style.display = 'none'; return; }
    ensureHud(); if (!hud) return; if (K.UI && K.UI.blocking && K.UI.blocking()) { hud.style.display = 'none'; return; } hud.style.display = showMM ? '' : 'none';
    const P = G.P, W = G.W, zd = G.zoneDmg || {}; for (const k in zd) zd[k] = Math.max(0, zd[k] - .4);
    const set = (c, v) => { const e = sil.querySelector(c); e.style.fill = col(v); };
    set('.sh', zd.head || 0); set('.st', Math.max(zd.torso || 0, P.hp < 50 ? 50 - P.hp : 0) + (P.bleed ? 25 : 0)); set('.a1', zd.arm || 0); set('.a2', zd.arm || 0); set('.l1', Math.max(zd.leg || 0, P.fract ? 90 : 0)); set('.l2', Math.max(zd.leg || 0, P.fract ? 90 : 0));
    sil.querySelector('.sx').style.display = P.fract ? 'block' : 'none';
    if (!W.mini) return; const S = 40, px = P.x, py = P.y; mmx.imageSmoothingEnabled = false; mmx.fillStyle = '#0c0a06'; mmx.fillRect(0, 0, 132, 132);
    const sx0 = Math.max(0, Math.min(W.N - S, px - S / 2)), sy0 = Math.max(0, Math.min(W.N - S, py - S / 2)), k = 132 / S;
    mmx.drawImage(W.mini, sx0 * (W.mini.width / W.N), sy0 * (W.mini.height / W.N), S * (W.mini.width / W.N), S * (W.mini.height / W.N), 0, 0, 132, 132);
    const mx = (px - sx0) * k, my = (py - sy0) * k; mmx.fillStyle = '#ffe9a0'; mmx.fillRect(mx - 2, my - 2, 5, 5);
    mmx.strokeStyle = '#ffe9a0'; mmx.beginPath(); mmx.moveTo(mx, my); mmx.lineTo(mx + Math.cos(P.aim) * 9, my + Math.sin(P.aim) * 9); mmx.stroke();
    for (const z of G.zs) { if (z.dead || z.state !== 'chase') continue; const zx = (z.x - sx0) * k, zy = (z.y - sy0) * k; if (zx > 0 && zy > 0 && zx < 132 && zy < 132) { mmx.fillStyle = '#c04a3a'; mmx.fillRect(zx - 1, zy - 1, 2, 2); } }
    mmx.strokeStyle = '#4a3e28'; mmx.strokeRect(.5, .5, 131, 131);
    const h = G.hour ? G.hour() : 12; hud.querySelector('.cl').textContent = (P.floor ? 'Andar ' + (P.floor + 1) + ' · ' : '') + String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.floor((h % 1) * 60)).padStart(2, '0');
  }, 120);
  const css = document.createElement('style');
  css.textContent = '.hud2{position:absolute;right:14px;top:12px;width:132px;font-size:11px;color:#d8d0b0;text-shadow:1px 1px 0 #000}.hud2 .mm{display:block;border:1px solid #4a3e28;opacity:.92;image-rendering:pixelated}.hud2 .mmcap{margin-top:2px;display:flex;justify-content:space-between}.hud2 i{opacity:.6;font-style:normal}.hud2 .sil{display:block;margin:6px 0 0 auto}.sil *{fill:#4a7a3a;stroke:#000;stroke-width:1;transition:fill .3s}.sil .sx{fill:none;stroke:#e6e0d0;stroke-width:2;display:none}';
  document.head.appendChild(css);
})(window.KZ);
