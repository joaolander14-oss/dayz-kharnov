'use strict';
// v11: nado, habilidades (estilo Project Zomboid), profissões/traços, sono e pânico,
//      livro de receitas (L), noite de horda, sinal SOS, overdose, ghillie, modo fraco
(function (K) {
  const G = K.G, I = K.ITEMS, rnd = Math.random, def = id => I[id];
  K.opt = K.opt || {};
  const ST = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } }, LD = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };

  // ---------- itens novos ----------
  I.ghillie = { id: 'ghillie', name: 'Ghillie suit', cat: 'cloth', slot: 'jacket', col: '#4a5a38', ins: 3, wp: .2, armor: 0, w: 2, sz: [2, 3], cap: [3, 3], stack: 1, loot: 0, tier: 3, ghillie: 1 };
  I.mknife = { id: 'mknife', name: 'Faca improvisada', cat: 'melee', dmg: 13, cd: .4, w: .3, sz: [1, 2], cut: true, axe: false, col: '#8a8e94', tier: 1, loot: 0, stack: 1 };
  I.handaxe = { id: 'handaxe', name: 'Machadinha improvisada', cat: 'melee', dmg: 26, cd: .6, w: 1, sz: [1, 3], cut: true, axe: true, col: '#7a5a30', tier: 1, loot: 0, stack: 1 };
  if (K.buildPools) K.buildPools();

  // ---------- habilidades ----------
  K.SK = [['sprint', 'Corrida'], ['sneak', 'Furtividade'], ['fit', 'Condição física'], ['str', 'Força'], ['swim', 'Natação'], ['carp', 'Carpintaria'], ['cook', 'Culinária'], ['farm', 'Agricultura'], ['fish', 'Pesca'], ['first', 'Primeiros socorros'], ['aim', 'Pontaria'], ['melee', 'Combate corpo a corpo'], ['mech', 'Mecânica'], ['surv', 'Sobrevivência']];
  const SKD = { sprint: 'Gasta menos fôlego ao correr', sneak: 'Faz menos barulho agachado', fit: 'Recupera fôlego mais rápido', str: 'Mais dano corpo a corpo', swim: 'Nada mais rápido e cansa menos', carp: 'Constrói mais rápido e peças mais fortes', cook: 'Cozinha mais rápido', farm: 'Planta e colhe mais rápido', fish: 'Pesca mais rápido', first: 'Cura mais rápido e mais vida', aim: 'Mira mais firme', melee: 'Mais dano com armas brancas', mech: 'Conserta carros mais rápido', surv: 'Fogo, esfola e coleta mais rápidos' };
  const need = lv => 45 + lv * lv * 20 + lv * 35;
  const lvOf = id => { const P = G.P; return P && P.sk && P.sk[id] ? P.sk[id].lv : 0; };
  K.lv = lvOf;
  G.xp = function (id, n) {
    const P = G.P; if (!P || !P.alive) return; P.sk = P.sk || {}; const s = P.sk[id] || (P.sk[id] = { lv: 0, xp: 0 }); if (s.lv >= 10) return;
    s.xp += n;
    while (s.lv < 10 && s.xp >= need(s.lv)) { s.xp -= need(s.lv); s.lv++; const nm = K.SK.find(q => q[0] === id)[1]; G.msg('★ ' + nm + ' subiu para o nível ' + s.lv + '!', '#e8d060'); if (K.Audio) K.Audio.click(); }
    skDirty = true;
  };
  let skDirty = true;
  // dificuldade de mira + pânico
  K.skAim = () => (1 - lvOf('aim') * .04) * (1 + (G.P.pan || 0) * .004) * (1 + (G.P.fat || 0) * .002);

  // rótulos de ação -> habilidade (tempo menor com nível; XP ao terminar)
  const RULES = [[/Construindo|Montando/, 'carp', 7, 1], [/Desmontando/, 'carp', 2, 1], [/Cozinhando|Fervendo/, 'cook', 6, 1], [/Pescando/, 'fish', 8, 1], [/Plantando|Regando|Colhendo|Tirando pragas|Arrancando/, 'farm', 5, 1], [/Trabalhando no carro/, 'mech', 9, 1], [/Usando (?!gazua)|Enfaixando|Transfundindo/, 'first', 6, 1], [/Esfolando|Acendendo|Serrando|Cortando|Procurando/, 'surv', 5, 1], [/Fabricando/, null, 0, 0]];
  const bAct = G.act;
  G.act = function (label, dur, fn, moveOk) {
    const P = G.P; if (P.act) return;
    const r = RULES.find(q => q[0].test(label));
    if (r && r[1]) {
      const lv = lvOf(r[1]); dur = Math.max(.4, dur * (1 - lv * .05));
      const f0 = fn; fn = function () { f0.apply(this, arguments); G.xp(r[1], r[2]); if (r[1] === 'first' && /Usando/.test(label)) P.hp = Math.min(100, P.hp + lvOf('first') * .6); };
    }
    return bAct.call(G, label, dur, fn, moveOk);
  };
  const bHit = G.hitTarget;
  G.hitTarget = function (e, dm, head, ang) {
    const P = G.P; if (P && !e.botHit && P.alive) {
      const w = G.weapon(), c = w ? def(w.id).cat : null;
      if (c === 'melee') { dm *= 1 + lvOf('melee') * .05 + lvOf('str') * .03; G.xp('melee', 1.4); G.xp('str', .5); }
      else if (c === 'gun') G.xp('aim', 1.1);
      else if (P.swing > 0) { G.xp('str', .3); }
    }
    return bHit.call(G, e, dm, head, ang);
  };
  const bAddPiece = G.addPiece;
  if (bAddPiece) G.addPiece = function () { const p = bAddPiece.apply(G, arguments); if (p && p.hp) p.hp = Math.round(p.hp * (1 + lvOf('carp') * .08)); return p; };

  // ---------- profissões e traços ----------
  const give = (id, n) => { const d = def(id); if (!d) return; const it = K.item(id, n || 1); if (d.cat === 'gun') { it.ammo = 0; } if (!K.addToInv(G.P, it)) G.gi.push({ x: G.P.x, y: G.P.y, it, t: G.t }); };
  K.PROFS = {
    none: ['Desempregado', {}, []],
    police: ['Policial', { aim: 2, melee: 1, fit: 1 }, [['pr24'], ['bandage']]],
    doctor: ['Médico', { first: 4 }, [['firstaid'], ['bandage', 2], ['suture'], ['pain']]],
    chef: ['Cozinheiro', { cook: 3, farm: 1 }, [['t6_5'], ['pot'], ['carrot', 2]]],
    mech: ['Mecânico', { mech: 4, str: 1 }, [['t6_7'], ['t6_9'], ['oil']]],
    lumber: ['Lenhador', { carp: 3, str: 2, fit: 1 }, [['hammer'], ['nails', 20]]],
    farmer: ['Fazendeiro', { farm: 4, surv: 1 }, [['hoe'], ['sTomato', 3], ['sPotato', 3]]],
    soldier: ['Soldado', { aim: 3, fit: 2, sprint: 1, melee: 1 }, [['mre'], ['bandage']]],
    fisher: ['Pescador', { fish: 4, swim: 2, surv: 1 }, [['rodb'], ['hook', 3]]],
    athlete: ['Atleta', { sprint: 3, fit: 3, swim: 2 }, [['cereal']]]
  };
  K.TRAITS = { none: ['Nenhum', ''], brave: ['Corajoso', 'Entra menos em pânico'], coward: ['Medroso', 'Entra mais em pânico, mas ouve melhor'], athletic: ['Atlético', 'Recupera fôlego mais rápido'], insomniac: ['Insone', 'Cansa mais devagar'], glutton: ['Comilão', 'Fome mais rápida, cura melhor'] };
  const trait = t => G.P && G.P.trait === t;
  const bStart = G.start;
  G.start = function (mapId, opt, saved) {
    bStart.apply(G, arguments); const P = G.P; if (!P) return;
    P.sk = {}; P.fat = 0; P.pan = 0; P.sleep = false; P.od = 0; P.trait = 'none'; P.hordeDay = -1; P.sosT = 1500 + rnd() * 2500;
    if (saved) { try { const x = JSON.parse(LD('kz_x_' + mapId) || '{}'); P.sk = x.sk || {}; P.fat = x.fat || 0; P.trait = x.trait || 'none'; P.hordeDay = x.hd != null ? x.hd : -1; } catch (e) { } }
    else {
      const pr = K.PROFS[K.opt.prof || 'none'] || K.PROFS.none; P.trait = K.opt.trait || 'none';
      for (const k in pr[1]) P.sk[k] = { lv: pr[1][k], xp: 0 };
      for (const g of pr[2]) give(g[0], g[1]);
      if (K.opt.prof && K.opt.prof !== 'none') G.msg('Profissão: ' + pr[0] + (P.trait !== 'none' ? ' · ' + K.TRAITS[P.trait][0] : '') + '. [K] habilidades · [L] receitas · [Y] dormir', '#e8d060');
    }
    skDirty = true;
  };
  if (K.Save) {
    const bs = K.Save.save; K.Save.save = function () { bs.apply(K.Save, arguments); if (G.sandbox || !G.running || !G.P.alive) return; const P = G.P; ST('kz_x_' + G.map.id, JSON.stringify({ sk: P.sk, fat: P.fat, trait: P.trait, hd: P.hordeDay })); };
  }

  // ---------- nado ----------
  function patchWorld() {
    const W = G.W; if (!W || W.__swim) return; W.__swim = 1; const orig = W.solid.bind(W);
    W.solid = function (x, y) {
      if (this.swimOn && this.inb(x, y)) { const i = y * this.N + x; if (this.ter[i] === 0 && x >= 3 && y >= 3 && x < this.N - 3 && y < this.N - 3 && !this.obj[i]) return false; }
      return orig(x, y);
    };
  }
  const bLook = G.look;
  G.look = function (P, dead) { const l = bLook.apply(G, arguments); if (P === G.P && P.swim) l.swim = 1; return l; };

  // ---------- ghillie / stealth ----------
  const bSight = G.sightRange;
  G.sightRange = function () { let r = bSight.apply(G, arguments); const P = G.P; if (P.eq.jacket && def(P.eq.jacket.id).ghillie) r *= (P.stance >= 1 ? .45 : .7); if (P.swim) r *= .6; return r; };
  const bNoise = G.noise;
  G.noise = function (x, y, r, src) {
    const P = G.P;
    if (src === 'step' && P) { if (P.stance === 1) r *= (1 - lvOf('sneak') * .06); if (P.eq.jacket && def(P.eq.jacket.id).ghillie) r *= .6; if (P.swim) r = Math.max(r, 7); if (trait('coward')) { } }
    return bNoise.call(G, x, y, r, src);
  };

  // ---------- overdose ----------
  const bMed = G.med;
  G.med = function (it) {
    const id = it.id, P = G.P;
    if (['pain', 'morph', 'm6_0', 'epi'].indexOf(id) >= 0) {
      P.od = (P.od || 0) + (id === 'morph' ? 1.4 : 1); P.odT = 160;
      if (P.od >= 4) { G.act('Usando ' + def(id).name + '...', 1, () => { G.detachN(it, 1); P.faint = 10; P.hp = Math.max(1, P.hp - 25); P.poison = Math.max(P.poison, 60); P.od = 0; G.msg('OVERDOSE! Você apaga...', '#a02a24'); if (K.UI) K.UI.refresh(); }); return; }
      if (P.od >= 3) G.msg('Cuidado: você já tomou remédio demais.', '#d9722e');
    }
    return bMed.call(G, it);
  };

  // ---------- atualização ----------
  let tickS = 0, lastHr = -1;
  const bUpd = G.update;
  const sleepOv = document.createElement('div'); sleepOv.className = 'sleepov'; sleepOv.style.display = 'none'; sleepOv.innerHTML = 'Zzz...<br><small>[Y] acordar</small>';
  G.update = function (dt) {
    const P = G.P, W = G.W; if (!G.running || !P) return bUpd(dt);
    patchWorld(); const inb = x => W.inb(Math.floor(P.x), Math.floor(P.y)); const ti = Math.floor(P.y) * W.N + Math.floor(P.x);
    W.swimOn = !P.drive; P.swim = !P.drive && W.inb(Math.floor(P.x), Math.floor(P.y)) && W.ter[ti] === 0;
    if (P.sleep) return sleeping(dt);
    // controles de nado: sem correr
    if (P.swim) { K.inp.keys.ShiftLeft = K.inp.keys.ShiftRight = false; }
    bUpd(dt); if (!P.alive) return;
    const mv = P.moving && !P.act;
    // zumbis e animais não nadam: afundam em água funda
    for (const z of G.zs) if (!z.dead && W.ter[Math.floor(z.y) * W.N + Math.floor(z.x)] === 0) { z.hp = 0; z.dead = true; }
    for (const a of G.an) if (!a.dead && !a.remote && a.sp !== 'bot' && W.ter[Math.floor(a.y) * W.N + Math.floor(a.x)] === 0) a.dead = true;
    if (P.swim) {
      const wt = K.invWeight(P), lv = lvOf('swim');
      P.wet = 100; P.sta -= dt * ((P.moving ? 8 : 15) * (P.temp < 35 ? .6 : 1) + Math.max(1, (3.2 + Math.max(0, wt - 8) * .25) * (1 - lv * .06)) * (mv ? 1 : .35));
      P.temp -= dt * .02 * (G.wx && G.wx.snow ? 2 : 1) * Math.max(.2, 1 - (G.insulation().ins) * .03);
      if (mv) { P.x += Math.cos(P.face) * 0; G.xp('swim', dt * .9); G.xp('fit', dt * .2); }
      if (P.sta <= 0) { P.sta = 0; G.hurtP(dt * 7, 'Afogamento', {}); if (!P.drowned) { P.drowned = 1; G.msg('Você está se afogando! Volte para a margem!', '#a02a24'); } } else P.drowned = 0;
      if (!P.swimMsg) { P.swimMsg = 1; G.msg('Você está nadando. Pesos grandes cansam rápido.', '#6fa4ae'); }
    } else P.swimMsg = 0;
    // habilidades por uso
    if (P.running && mv) { G.xp('sprint', dt * .55); P.sta += dt * 11 * lvOf('sprint') * .035; }
    if (P.stance === 1 && mv) G.xp('sneak', dt * .5);
    if (mv) G.xp('fit', dt * .12);
    if (!P.running && !P.swim) P.sta += dt * (lvOf('fit') * .6 + (trait('athletic') ? 3 : 0));
    P.sta = Math.min(100, P.sta);
    // cansaço
    P.fat = Math.min(100, (P.fat || 0) + dt * (100 / (95 * 60)) * (P.running ? 1.4 : 1) * (trait('insomniac') ? .6 : 1));
    if (P.fat > 85) { P.sta = Math.min(P.sta, 100 - (P.fat - 85) * 2); }
    if (P.fat >= 100 && rnd() < dt * .08 && !P.faint) { P.faint = 4; G.msg('Você cochilou em pé!', '#d9722e'); P.fat = 88; }
    // pânico
    let near = 0; for (const z of G.zs) { if (z.dead || z.state !== 'chase') continue; if (Math.abs(z.x - P.x) < 9 && Math.abs(z.y - P.y) < 9 && Math.hypot(z.x - P.x, z.y - P.y) < 9) near++; }
    const pm = trait('brave') ? .5 : trait('coward') ? 1.7 : 1;
    P.pan = Math.max(0, Math.min(100, (P.pan || 0) + dt * (near ? 5 + near * 3 : -4) * (near ? pm : 1) + (P.bleed ? dt * .5 : 0)));
    if (P.pan > 55) P.sta = Math.max(0, P.sta - dt * (P.pan - 55) * .06);
    // overdose decai
    if (P.odT > 0) { P.odT -= dt; if (P.odT <= 0) P.od = Math.max(0, (P.od || 0) - 1), P.odT = P.od > 0 ? 160 : 0; }
    // tick de 1 s
    tickS -= dt; if (tickS > 0) return; tickS = 1;
    if (trait('glutton')) { P.food = Math.max(0, P.food - .012); if (P.food > 50 && P.hp < 100 && !P.bleed) P.hp = Math.min(100, P.hp + .03); }
    const hr = (G.T.tot % 1440) / 60, day = Math.floor(G.T.tot / 1440);
    if (G.sandbox !== true || K.opt.hordeInSbx) if (day >= 6 && day % 7 === 6 && hr >= 21 && P.hordeDay !== day) { P.hordeDay = day; K.hordeNight(); }
    P.sosT -= 1; if (P.sosT <= 0 && !G.sandbox) { P.sosT = 3000 + rnd() * 4000; K.sosSignal(); }
    if (K.opt.low) { if (G.parts && G.parts.length > 60) G.parts.length = 60; }
  };

  // ---------- dormir ----------
  function sleeping(dt) {
    const P = G.P; const k = K.inp.keys; k.KeyW = k.KeyA = k.KeyS = k.KeyD = false; K.inp.down[0] = K.inp.click[0] = false;
    const hp0 = P.hp;
    for (let n = 0; n < 5; n++) { P.moving = false; P.running = false; if (P.act) P.act = null; P.hp0 = hp0; bUpd(dt); }
    P.fat = Math.max(0, P.fat - dt * 5 * 1.5); P.pan = Math.max(0, P.pan - dt * 10);
    P.sta = Math.min(100, P.sta + dt * 10);
    let alert = false; for (const z of G.zs) if (!z.dead && (z.state === 'chase' || z.state === 'alert') && Math.hypot(z.x - P.x, z.y - P.y) < 16) { alert = true; break; }
    if (alert || P.hp < hp0 - .5 || P.fat <= 0 || P.bleed > 0 || !P.alive) wake(alert ? 'Algo se aproxima! Você acorda.' : P.fat <= 0 ? 'Você acorda descansado.' : 'Você acorda de sobressalto.');
  }
  function wake(msg) { const P = G.P; P.sleep = false; sleepOv.style.display = 'none'; if (msg) G.msg(msg, '#d8c898'); }
  function trySleep() {
    const P = G.P; if (P.sleep) { wake('Você acorda.'); return; }
    if (P.drive || P.swim) return;
    if (P.fat < 25) { G.msg('Você não está com sono.', '#a89968'); return; }
    for (const z of G.zs) if (!z.dead && !z.sleep && Math.hypot(z.x - P.x, z.y - P.y) < 28) { G.msg('Há zumbis por perto demais para dormir.', '#c04a3a'); return; }
    if (P.temp < 34.5 || P.bleed > 0) { G.msg('Você não consegue dormir assim (frio/sangrando).', '#c04a3a'); return; }
    if (G.online) { G.msg('Não dá para dormir no modo online.', '#a89968'); return; }
    P.sleep = true; sleepOv.style.display = 'flex'; if (K.UI && K.UI.close) K.UI.close();
  }

  // ---------- eventos ----------
  K.hordeNight = function () {
    const P = G.P, W = G.W; let made = 0; const n = 40 + Math.floor(rnd() * 20);
    for (let k = 0; k < n * 4 && made < n; k++) {
      const a = rnd() * 6.28, d = 30 + rnd() * 24, zx = P.x + Math.cos(a) * d, zy = P.y + Math.sin(a) * d, ix = Math.floor(zx), iy = Math.floor(zy);
      if (!W.inb(ix, iy) || W.solid(ix, iy) || W.ter[iy * W.N + ix] <= 1) continue;
      const sp = { x: zx, y: zy, kind: 'civ', sleep: false, alive: true, cd: 90, bid: 0, dyn: true }; W.zsp.push(sp);
      const z = G.makeZ(sp); z.sleep = false; z.state = 'alert'; z.tx = P.x + (rnd() - .5) * 6; z.ty = P.y + (rnd() - .5) * 6; z.path = null; G.zs.push(z); made++;
    }
    G.msg('☠ NOITE DE HORDA! Uma multidão vem em sua direção. Esconda-se ou fuja!', '#c04a3a'); if (K.Audio && K.Audio.alarm) K.Audio.alarm(0);
    return made;
  };
  K.sosSignal = function () {
    const P = G.P, W = G.W; const radio = K.findItem(P, i => (i.id === 'radio' || i.id === 'walkie' || i.id === 't6_15') && (i.on || i.id === 't6_15'));
    if (!radio) return false;
    for (let k = 0; k < 60; k++) {
      const a = rnd() * 6.28, d = 55 + rnd() * 70, x = Math.floor(P.x + Math.cos(a) * d), y = Math.floor(P.y + Math.sin(a) * d);
      if (!W.inb(x, y) || W.solid(x, y) || W.obj[y * W.N + x] || W.ter[y * W.N + x] <= 1 || W.bid[y * W.N + x]) continue;
      const c = W.addCont(x, y, 'crate', 'sos', 3, 0); c.grid = new K.Grid(8, 6); c.t = -1;
      const pool = [].concat(K.POOL.med, K.POOL.food, K.POOL.tool, K.POOL.ammo, K.POOL.cloth).filter(d => d.tier <= 3);
      for (let q = 0; q < 9; q++) { const d = K.wpick(rnd, pool.map(d => [d, d.loot || .3])); if (d) { const it = K.item(d.id, d.stack > 1 ? 1 + Math.floor(rnd() * 3) : 1); c.grid.autoPlace(it); } }
      const gp = K.POOL.gun.filter(d => d.tier <= 3); if (gp.length) { const d = gp[Math.floor(rnd() * gp.length)], it = K.item(d.id, 1); it.ammo = Math.floor(d.mag * .5); it.cond = .6; c.grid.autoPlace(it); }
      for (let q = 0; q < 6; q++) { const zx = x + (rnd() - .5) * 6, zy = y + (rnd() - .5) * 6; if (W.solid(Math.floor(zx), Math.floor(zy))) continue; const sp = { x: zx, y: zy, kind: 'civ', sleep: true, alive: true, cd: 90, bid: 0, dyn: true }; W.zsp.push(sp); const z = G.makeZ(sp); z.sleep = true; G.zs.push(z); }
      W.locs.push({ x, y, name: 'Sinal SOS', type: 'landmark', r: 14, tier: 3 });
      const dirs = ['leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste', 'norte', 'nordeste'];
      G.msg('📻 Rádio: "SOS... suprimentos... a ' + Math.round(d) + ' passos para o ' + dirs[Math.round(((Math.atan2(y - P.y, x - P.x) * 180 / Math.PI + 360) % 360) / 45) % 8] + '..." (marcado no mapa)', '#8ac0e0');
      return true;
    }
    return false;
  };

  // ---------- LIVRO DE RECEITAS (L) ----------
  const T = (id, n) => [id, n || 1];
  K.RB = [
    // categoria, nome, ingredientes, ferramentas (mantidas), saída, [habilidade, nível], tempo, [xp skill, qtd]
    ['Básico', 'Tiras de pano', [T('rag')], ['#cut'], [T('rags', 4)], null, 2],
    ['Básico', 'Corda', [T('rags', 5)], [], [T('rope')], null, 4],
    ['Básico', 'Gravetos', [T('log')], ['#cut'], [T('stick', 4)], null, 3],
    ['Básico', 'Tábuas', [T('log')], ['#axe'], [T('plank', 4)], ['carp', 0], 5, ['carp', 3]],
    ['Básico', 'Pregos', [T('scrap')], ['hammer'], [T('nails', 6)], ['carp', 1], 4, ['carp', 3]],
    ['Básico', 'Chapa de metal', [T('scrap', 3)], ['hammer'], [T('sheet')], ['carp', 1], 6, ['carp', 4]],
    ['Básico', 'Anzol', [T('wire')], ['t6_9'], [T('hook', 2)], null, 3],
    ['Básico', 'Kit de costura', [T('t6_12'), T('hook')], [], [T('sewkit')], null, 3],
    ['Básico', 'Fogueira (kit)', [T('stick', 2)], ['lighter'], [T('campkit')], ['surv', 0], 3, ['surv', 2]],
    ['Medicina', 'Bandagem improvisada', [T('rags', 2)], [], [T('bandimp')], null, 2],
    ['Medicina', 'Torniquete improvisado', [T('rags', 2), T('stick')], [], [T('tourn')], ['first', 1], 3, ['first', 2]],
    ['Medicina', 'Tala improvisada', [T('stick', 2), T('rags', 2)], [], [T('splinti')], null, 3],
    ['Medicina', 'Kit de primeiros socorros', [T('bandage', 2), T('alcohol'), T('gauze')], [], [T('firstaid')], ['first', 2], 6, ['first', 6]],
    ['Medicina', 'Sutura caseira', [T('sewkit'), T('alcohol')], [], [T('suture')], ['first', 1], 4, ['first', 3]],
    ['Armas', 'Lança', [T('stick', 2)], ['#cut'], [T('spear')], null, 3],
    ['Armas', 'Faca improvisada', [T('stick'), T('scrap')], [], [T('mknife')], null, 4],
    ['Armas', 'Machadinha improvisada', [T('stick'), T('stone'), T('rope')], [], [T('handaxe')], ['carp', 1], 6, ['carp', 3]],
    ['Armas', 'Taco com pregos', [T('bat'), T('nails', 6)], ['hammer'], [T('nailbat')], ['carp', 1], 5, ['carp', 3]],
    ['Armas', 'Coquetel molotov', [T('alcohol'), T('rags', 2)], [], [T('molotov')], null, 3],
    ['Armas', 'Limpar arma (kit)', [T('rags', 2), T('oil')], [], [T('cleankit')], null, 3],
    ['Roupas', 'Balaclava', [T('rags', 4)], ['sewkit'], [T('balacl')], null, 5],
    ['Roupas', 'Luvas de couro', [T('leather', 2)], ['sewkit'], [T('gleather')], null, 6],
    ['Roupas', 'Botas de couro', [T('leather', 3), T('rope')], ['sewkit'], [T('lboots')], null, 8],
    ['Roupas', 'Jaqueta de couro', [T('leather', 5)], ['sewkit'], [T('jleather')], null, 9],
    ['Roupas', 'Mochila de couro', [T('leather', 4), T('rope', 2)], ['sewkit'], [T('bpleather')], null, 10],
    ['Roupas', 'Casaco de pele', [T('pelt', 4), T('rope')], ['sewkit'], [T('fur')], null, 12],
    ['Roupas', 'Ushanka', [T('pelt', 2)], ['sewkit'], [T('ushanka')], null, 8],
    ['Roupas', 'Ghillie suit', [T('rags', 12), T('rope', 2)], ['sewkit'], [T('ghillie')], ['surv', 2], 14, ['surv', 12]],
    ['Roupas', 'Curtir couro', [T('pelt')], ['#cut'], [T('leather', 2)], null, 4],
    ['Abrigo', 'Barraca (kit)', [T('t6_24'), T('stick', 4), T('rope')], [], [T('tentkit')], ['surv', 1], 8, ['surv', 5]],
    ['Abrigo', 'Caixote (kit)', [T('plank', 3), T('nails', 6)], ['hammer'], [T('cratekit')], ['carp', 0], 5, ['carp', 3]],
    ['Abrigo', 'Barricada (kit)', [T('plank', 2), T('nails', 4)], ['hammer'], [T('barrkit')], ['carp', 0], 4, ['carp', 3]],
    ['Abrigo', 'Muro de madeira (kit)', [T('plank', 3), T('rope')], [], [T('wallkit')], ['carp', 1], 5, ['carp', 3]],
    ['Abrigo', 'Cerca (kits)', [T('stick', 4), T('rope')], [], [T('fencekit', 2)], null, 4],
    ['Abrigo', 'Portão (kit)', [T('wallkit'), T('nails', 6)], ['hammer'], [T('gatekit')], ['carp', 2], 6, ['carp', 4]],
    ['Pesca', 'Vara improvisada', [T('stick'), T('wire')], [], [T('rodh')], null, 3],
    ['Pesca', 'Vara de pesca pronta', [T('rodh'), T('hook')], [], [T('rodb')], ['fish', 0], 3, ['fish', 3]]
  ];
  // receitas antigas (arrastar um item sobre outro) também aparecem, só informativas
  function oldRows() {
    const rows = []; for (const r of K.RECIPES) {
      const nm = t => !t ? '' : t[0] === '#' ? ({ '#cut': 'qualquer faca', '#axe': 'um machado' }[t] || t) : (def(t) ? def(t).name : t);
      if (!r.out.every(o => def(o[0])) || (r.a[0] !== '#' && !def(r.a)) || (r.b && r.b[0] !== '#' && !def(r.b))) continue;
      rows.push({ info: true, cat: 'Arrastar', name: r.out.map(o => def(o[0]).name + (o[1] > 1 ? ' ×' + o[1] : '')).join(', '), txt: 'Arraste ' + nm(r.a) + (r.na > 1 ? ' ×' + r.na : '') + ' sobre ' + nm(r.b) + (r.nb > 1 ? ' ×' + r.nb : '') + (r.msg ? ' — ' + r.msg : '') });
    } return rows;
  }
  const flagOK = (it, t) => t[0] === '#' ? !!def(it.id)[t.slice(1)] : it.id === t;
  const have = (t) => { let n = 0; for (const g of K.gridsOf(G.P)) for (const it of g.grid.items) if (flagOK(it, t)) n += it.q; return n; };
  const hasTool = (t) => !!K.findItem(G.P, it => flagOK(it, t)) || (G.P.eq.hands && flagOK(G.P.eq.hands, t));
  const tname = t => t[0] === '#' ? ({ '#cut': 'faca', '#axe': 'machado' }[t] || t) : (def(t) ? def(t).name : '?');
  function craft(r) {
    const P = G.P; const [cat, name, ins, tools, outs, sk, time, xp] = r;
    if (sk && lvOf(sk[0]) < sk[1]) { G.msg('Precisa de ' + K.SK.find(q => q[0] === sk[0])[1] + ' nível ' + sk[1] + '.', '#c04a3a'); return; }
    if (!ins.every(([id, n]) => have(id) >= n) || !tools.every(hasTool)) { G.msg('Faltam materiais ou ferramentas.', '#c04a3a'); return; }
    if (P.act) return; book(false);
    const lvl = sk ? lvOf(sk[0]) : 0;
    G.act('Fabricando ' + name + '...', Math.max(1, time * (1 - lvl * .04)), () => {
      if (!ins.every(([id, n]) => have(id) >= n)) { G.msg('Faltam materiais.', '#c04a3a'); return; }
      for (const [id, n] of ins) K.takeItem(P, it => flagOK(it, id), n);
      for (const [id, n] of outs) { const it = K.item(id, n); if (!K.addToInv(P, it)) G.gi.push({ x: P.x, y: P.y, it, t: G.t }); }
      if (xp) G.xp(xp[0], xp[1]); G.msg(name + ' pronto.', '#8a9a50'); if (K.Audio) K.Audio.click(); if (K.UI) K.UI.refresh();
    }, false);
  }
  let bookEl = null, bookOn = false, bookCat = 'Todas', onlyCan = false, bookQ = '';
  const valid = () => K.RB.filter(r => r[2].every(([id]) => id[0] === '#' || def(id)) && r[3].every(t => t[0] === '#' || def(t)) && r[4].every(([id]) => def(id)));
  function book(on) {
    bookOn = on; if (!bookEl) { bookEl = document.createElement('div'); bookEl.className = 'recbook'; document.getElementById('ui').appendChild(bookEl); }
    bookEl.style.display = on ? 'block' : 'none'; if (on) renderBook();
  }
  function renderBook() {
    const rs = valid(), cats = ['Todas'].concat(Array.from(new Set(rs.map(r => r[0])))).concat(['Arrastar']);
    const can = r => (!r[5] || lvOf(r[5][0]) >= r[5][1]) && r[2].every(([id, n]) => have(id) >= n) && r[3].every(hasTool);
    let h = '<div class="rb-h">LIVRO DE RECEITAS <i>[L] fecha · ✔ = você tem tudo</i> <label><input type="checkbox" id="rb-can" ' + (onlyCan ? 'checked' : '') + '> só as que posso fazer</label> <input id="rb-q" placeholder="buscar..." value="' + bookQ + '"></div><div class="rb-t">' + cats.map(c => '<button data-c="' + c + '" class="' + (c === bookCat ? 'on' : '') + '">' + c + '</button>').join('') + '</div><div class="rb-l">';
    if (bookCat === 'Arrastar') h += oldRows().filter(r => !bookQ || r.name.toLowerCase().includes(bookQ.toLowerCase())).map(r => '<div class="rb-i"><b>' + r.name + '</b><br><small>' + r.txt + '</small></div>').join('');
    else for (const r of rs) {
      if (bookCat !== 'Todas' && r[0] !== bookCat) continue; if (bookQ && !r[1].toLowerCase().includes(bookQ.toLowerCase())) continue; const ok = can(r); if (onlyCan && !ok) continue;
      const ing = r[2].map(([id, n]) => { const g = have(id) >= n; return '<span style="color:' + (g ? '#a8c890' : '#c06a5a') + '">' + tname(id) + ' ×' + n + ' (' + have(id) + ')</span>'; }).join(' · ');
      const tl = r[3].length ? ' · Ferramenta: ' + r[3].map(t => '<span style="color:' + (hasTool(t) ? '#a8c890' : '#c06a5a') + '">' + tname(t) + '</span>').join(', ') : '';
      const sk = r[5] && r[5][1] > 0 ? ' · <span style="color:' + (lvOf(r[5][0]) >= r[5][1] ? '#a8c890' : '#c06a5a') + '">' + K.SK.find(q => q[0] === r[5][0])[1] + ' ' + r[5][1] + '</span>' : '';
      h += '<div class="rb-i' + (ok ? ' ok' : '') + '"><b>' + (ok ? '✔ ' : '') + r[1] + '</b> → ' + r[4].map(([id, n]) => tname(id) + (n > 1 ? ' ×' + n : '')).join(', ') + '<br><small>' + ing + tl + sk + '</small>' + '<button class="rb-b" data-n="' + r[1] + '"' + (ok ? '' : ' disabled') + '>Fabricar</button></div>';
    }
    bookEl.innerHTML = h + '</div>';
    bookEl.querySelectorAll('.rb-t button').forEach(b => b.onclick = () => { bookCat = b.dataset.c; renderBook(); });
    bookEl.querySelector('#rb-can').onchange = e => { onlyCan = e.target.checked; renderBook(); };
    const q = bookEl.querySelector('#rb-q'); q.oninput = e => { bookQ = e.target.value; renderBook(); const q2 = bookEl.querySelector('#rb-q'); q2.focus(); q2.setSelectionRange(bookQ.length, bookQ.length); };
    bookEl.querySelectorAll('.rb-b').forEach(b => b.onclick = () => { const r = rs.find(q => q[1] === b.dataset.n); if (r) craft(r); });
  }

  // ---------- painel de habilidades (K) ----------
  let skEl = null, skOn = false;
  function skPanel(on) {
    skOn = on; if (!skEl) { skEl = document.createElement('div'); skEl.className = 'skpanel'; document.getElementById('ui').appendChild(skEl); }
    skEl.style.display = on ? 'block' : 'none'; if (!on) return; const P = G.P, pr = K.PROFS[K.opt.prof || 'none'];
    skEl.innerHTML = '<div class="rb-h">HABILIDADES <i>[K] fecha</i></div><div class="sk-i">Traço: <b>' + K.TRAITS[P.trait || 'none'][0] + '</b> ' + (K.TRAITS[P.trait || 'none'][1] ? '— ' + K.TRAITS[P.trait][1] : '') + '</div>' +
      K.SK.map(([id, nm]) => { const s = (P.sk && P.sk[id]) || { lv: 0, xp: 0 }; return '<div class="sk-i"><b>' + nm + '</b> <span>' + s.lv + '/10</span><div class="sk-bar"><i style="width:' + (s.lv >= 10 ? 100 : Math.round(s.xp / need(s.lv) * 100)) + '%"></i></div><small>' + SKD[id] + '</small></div>'; }).join('') +
      '<div class="sk-i">Cansaço: ' + Math.round(P.fat || 0) + '% · Pânico: ' + Math.round(P.pan || 0) + '%</div>';
  }

  // ---------- teclas ----------
  const bKey = G.key;
  G.key = function (code) {
    if (G.running && G.P && G.P.alive) {
      if (code === 'KeyL' && !(K.UI.blocking() && !bookOn)) { skPanel(false); book(!bookOn); return; }
      if (code === 'KeyK' && !(K.UI.blocking() && !skOn)) { book(false); skPanel(!skOn); return; }
      if (code === 'Escape' && (bookOn || skOn)) { book(false); skPanel(false); return; }
      if (code === 'KeyY' && !K.UI.blocking()) { trySleep(); return; }
      if (G.P.sleep) { if (code === 'Escape') wake('Você acorda.'); return; }
    }
    return bKey(code);
  };
  window.addEventListener('load', () => {
    if (K.UI && K.UI.blocking) { const bb = K.UI.blocking; K.UI.blocking = () => bb() || bookOn || skOn || (G.P && G.P.sleep); }
    document.getElementById('ui').appendChild(sleepOv);
    // menu: profissão, traço, modo fraco
    const bm = K.UI.menu;
    K.UI.menu = function () {
      bm.apply(K.UI, arguments); const m = document.querySelector('#ui .menu') || document.getElementById('menu'); if (!m) return;
      const box = document.createElement('div'); box.className = 'opts';
      box.innerHTML = 'Profissão: <select id="opt-prof">' + Object.keys(K.PROFS).map(k => '<option value="' + k + '"' + (K.opt.prof === k ? ' selected' : '') + '>' + K.PROFS[k][0] + '</option>').join('') + '</select> Traço: <select id="opt-trait">' + Object.keys(K.TRAITS).map(k => '<option value="' + k + '"' + (K.opt.trait === k ? ' selected' : '') + '>' + K.TRAITS[k][0] + '</option>').join('') + '</select> <label><input type="checkbox" id="opt-low" ' + (K.opt.low ? 'checked' : '') + '> Modo fraco (PC modesto)</label>';
      m.insertBefore(box, m.querySelector('.help2') || null);
      box.querySelector('#opt-prof').onchange = e => { K.opt.prof = e.target.value; };
      box.querySelector('#opt-trait').onchange = e => { K.opt.trait = e.target.value; };
      box.querySelector('#opt-low').onchange = e => { K.opt.low = e.target.checked; const v = document.querySelector('#vhs, input[id*=vhs]'); if (e.target.checked && v && v.checked) v.click(); ST('kz_low', e.target.checked ? '1' : '0'); };
    };
  });
  K.opt.low = LD('kz_low') === '1';
  const css = document.createElement('style');
  css.textContent = '.recbook,.skpanel{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:640px;max-width:94vw;max-height:80vh;overflow:auto;background:rgba(20,16,10,.96);border:2px solid #d8c898;color:#e6dcc0;padding:10px 12px;font:12px monospace;z-index:20;display:none}.rb-h{font-size:14px;color:#e8d060;margin-bottom:6px}.rb-h i{font-size:10px;opacity:.7;margin-left:6px}.rb-h input{background:#1a1408;color:#e6dcc0;border:1px solid #4a3e28;margin-left:8px;width:110px}.rb-t button{background:#2a2010;color:#d8c898;border:1px solid #4a3e28;margin:0 3px 4px 0;padding:2px 8px;cursor:pointer}.rb-t button.on{background:#5a4420}.rb-i{border-bottom:1px solid #3a2e18;padding:5px 0;position:relative;opacity:.72}.rb-i.ok{opacity:1}.rb-b{position:absolute;right:0;top:8px;background:#3a5a2a;color:#e6f0d0;border:1px solid #6a8a4a;padding:2px 10px;cursor:pointer}.rb-b:disabled{background:#2a2a2a;color:#777;border-color:#444;cursor:default}.sk-i{padding:4px 0;border-bottom:1px solid #2a2010}.sk-i span{color:#e8d060;float:right}.sk-bar{height:5px;background:#2a2010;margin:3px 0}.sk-bar i{display:block;height:100%;background:#c8a040}.sk-i small{opacity:.6}.sleepov{position:absolute;inset:0;background:rgba(0,0,10,.82);color:#9ab0d8;font:28px monospace;align-items:center;justify-content:center;text-align:center;z-index:30;pointer-events:none}.sleepov small{font-size:13px}';
  document.head.appendChild(css);
})(window.KZ);
