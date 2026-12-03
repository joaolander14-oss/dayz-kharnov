'use strict';
(function (K) {
  const G = K.G, T = K.T, O = K.O, rnd = Math.random, def = id => K.ITEMS[id];

  // ---------- remoção de itens ----------
  G.detach = function (it) {
    const P = G.P;
    for (const s of K.SLOTS) if (P.eq[s] === it) { P.eq[s] = null; if (P.hand === s) { P.hand = null; P.reload = null; } return true; }
    for (const g of K.gridsOf(P)) { const i = g.grid.items.indexOf(it); if (i >= 0) { g.grid.items.splice(i, 1); return true; } }
    const c = K.UI && K.UI.cont; if (c && c.grid) { const i = c.grid.items.indexOf(it); if (i >= 0) { c.grid.items.splice(i, 1); return true; } }
    for (let i = 0; i < G.gi.length; i++) if (G.gi[i].it === it) { G.gi.splice(i, 1); return true; }
    return false;
  };
  G.detachN = function (it, n) {
    n = n || 1; const d = def(it.id);
    if (d.stack > 1 && it.q > n) { it.q -= n; return true; }
    return G.detach(it);
  };
  G.dropItem = function (it, x, y) {
    const P = G.P; G.detach(it);
    G.gi.push({ x: (x != null ? x : P.x) + (rnd() - .5) * .8, y: (y != null ? y : P.y) + (rnd() - .5) * .8, it, t: G.t });
    if (K.UI) K.UI.refresh();
  };
  G.pickup = function (g) {
    const i = G.gi.indexOf(g); if (i < 0) return;
    G.gi.splice(i, 1);
    if (!K.addToInv(G.P, g.it)) { G.gi.push(g); G.msg('Sem espaço no inventário.', '#a02a24'); return; }
    if (K.Audio) K.Audio.pick(); if (K.UI) K.UI.refresh();
  };
  G.equip = function (it) {
    const P = G.P, slot = K.slotFor(it); if (!slot) return false;
    G.detach(it); const old = P.eq[slot]; P.eq[slot] = it;
    if (old) { if (!K.addToInv(P, old)) G.dropItem(old); }
    if ((slot === 'prim' || slot === 'sec' || slot === 'mel') && !P.hand) P.hand = slot;
    if (K.UI) K.UI.refresh(); return true;
  };
  G.unequip = function (slot) {
    const P = G.P, it = P.eq[slot]; if (!it) return;
    P.eq[slot] = null; if (P.hand === slot) { P.hand = null; P.reload = null; }
    if (!K.addToInv(P, it)) G.dropItem(it); if (K.UI) K.UI.refresh();
  };
  G.selectHand = function (slot) {
    const P = G.P; if (slot && !P.eq[slot]) { G.msg('Nada nesse espaço.', '#a89968'); return; }
    if (P.hand) P.last = P.hand; P.hand = slot; P.reload = null; P.throwing = null; P.placing = null;
    if (K.Audio) K.Audio.click();
  };
  G.nearWater = function () {
    const P = G.P, W = G.W;
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const x = Math.floor(P.x) + a, y = Math.floor(P.y) + b; if (W.inb(x, y) && W.ter[y * W.N + x] <= 1) return true; }
    return false;
  };
  G.nearFireD = function () { let b = 99; for (const f of G.fires) { if (f.flare || f.molo || f.fuel <= 0) continue; const d = Math.hypot(f.x - G.P.x, f.y - G.P.y); if (d < b) b = d; } return b; };
  G.act = function (label, dur, fn, moveOk) { const P = G.P; if (P.act) return; P.act = { label, dur, t: 0, fn, moveOk }; };

  // ---------- consumo ----------
  const spoiled = it => { const d = def(it.id); return d.shelf < 900 && (G.T.tot - it.born) / 1440 > d.shelf; };
  G.isSpoiled = spoiled;
  G.eat = function (it) {
    const d = def(it.id), P = G.P;
    G.act(d.wtr && !d.f ? 'Bebendo...' : 'Comendo...', d.can ? 2.2 : 1.6, () => {
      if (!G.detachN(it, 1)) return;
      const sp = spoiled(it);
      P.food = Math.min(100, P.food + (d.f || 0) * (sp ? .4 : 1)); P.water = Math.min(100, Math.max(0, P.water + (d.wtr || 0)));
      if (d.alc) { P.pain = 0; P.numb = 200; P.temp += .15; }
      if (sp) { const rot = (G.T.tot - it.born) / 1440 / (d.shelf || 1) > 1.7; P.poison = Math.max(P.poison, rot ? 75 : 40); if (rot) P.salm = Math.max(P.salm, 40); G.msg('Estava estragado! Você passa mal.', '#8a9a50'); }
      else if (d.raw && rnd() < (d.salm || .55)) { P.salm = Math.max(P.salm, 70); G.msg('Comer isso cru foi má ideia...', '#8a9a50'); }
      else if (d.poison && rnd() < d.poison) { P.poison = 60; G.msg('O cogumelo era venenoso!', '#a02a24'); }
      else G.msg(d.name + ' consumido.', '#a89968');
      if (K.Audio) K.Audio.eat(d.wtr && !d.f); if (K.UI) K.UI.refresh();
    });
  };
  G.drink = function (it) {
    const P = G.P; if (!it.ml) { G.msg('Está vazio.', '#a89968'); return; }
    G.act('Bebendo...', 1.8, () => {
      const ml = Math.min(it.ml, 300); it.ml -= ml; P.water = Math.min(100, P.water + ml / 300 * 9);
      if (it.dirty && rnd() < .6) { P.cholera = Math.max(P.cholera, 90); G.msg('Água suja! Você sente o estômago revirar.', '#8a9a50'); } else G.msg('Você bebe água.', '#6fa4ae');
      if (K.Audio) K.Audio.eat(true); if (K.UI) K.UI.refresh();
    });
  };
  G.fill = function (it) {
    if (!G.nearWater()) { G.msg('Chegue perto da água.', '#a89968'); return; }
    G.act('Enchendo...', 2.5, () => { it.ml = def(it.id).liq; it.dirty = true; G.msg('Recipiente cheio de água suja. Use cloro ou ferva.', '#6fa4ae'); if (K.UI) K.UI.refresh(); });
  };
  const compat = { 'O-': ['O-'], 'O+': ['O-', 'O+'], 'A+': ['O-', 'O+', 'A+'], 'B+': ['O-', 'O+', 'B+'], 'AB+': ['O-', 'O+', 'A+', 'B+', 'AB+'] };
  G.med = function (it) {
    const P = G.P, d = def(it.id), id = it.id;
    const dur = { firstaid: 4, suture: 5, splint: 4, splinti: 4, tourn: 2, morph: 1.2, epi: 1.2 }[id] || 2.4;
    G.act('Usando ' + d.name + '...', dur, () => {
      let used = true; const eatOne = () => { if (d.uses) { it.uses--; if (it.uses <= 0) G.detach(it); } else G.detachN(it, 1); };
      switch (id) {
        case 'bandage': case 'gauze': if (P.bleed > 0) { P.bleed = P.bleed >= 3 ? 2 : 0; G.msg('Sangramento estancado.', '#8a9a50'); } else { G.msg('Você não está sangrando.'); used = false; } break;
        case 'bandimp': if (P.bleed > 0) { P.bleed = P.bleed >= 3 ? 2 : 0; P.infect = Math.max(P.infect, 6); G.msg('Sangramento estancado (bandagem suja).', '#8a9a50'); } else { used = false; G.msg('Você não está sangrando.'); } break;
        case 'tourn': if (P.bleed > 0) { P.bleed = 1; P.bleedT = 200; G.msg('Torniquete aplicado.', '#8a9a50'); } else used = false; break;
        case 'iodine': case 'alcohol': P.infect = Math.max(0, P.infect - 45); P.pain = Math.min(10, P.pain + 1); G.msg('Ferida desinfetada.', '#8a9a50'); break;
        case 'antib': P.infect = Math.max(0, P.infect - 75); P.cholera = Math.max(0, P.cholera - 60); P.salm = Math.max(0, P.salm - 60); G.msg('Antibiótico tomado.', '#8a9a50'); break;
        case 'pain': P.pain = 0; P.numb = 300; G.msg('A dor passou.', '#8a9a50'); break;
        case 'morph': P.pain = 0; P.numb = 700; G.msg('Morfina aplicada.', '#8a9a50'); break;
        case 'epi': P.faint = 0; P.sta = 100; P.hp = Math.min(100, P.hp + 6); G.msg('Epinefrina! Você acorda.', '#d9722e'); break;
        case 'suture': if (P.bleed > 0) { P.bleed = 0; G.msg('Ferida suturada.', '#8a9a50'); } else used = false; break;
        case 'splint': case 'splinti': if (P.fract) { P.splintT = id === 'splint' ? 25 : 45; G.msg('Tala aplicada. Aguarde...', '#8a9a50'); } else { used = false; G.msg('Nada quebrado.'); } break;
        case 'saline': P.blood = Math.min(5000, P.blood + 700); P.water = Math.min(100, P.water + 10); G.msg('Soro aplicado.', '#8a9a50'); break;
        case 'charcoal': P.poison = 0; P.salm = 0; P.cholera = Math.max(0, P.cholera - 40); G.msg('Carvão ativado ajuda.', '#8a9a50'); break;
        case 'vitamin': P.cold = 0; P.hp = Math.min(100, P.hp + 3); G.msg('Vitaminas.', '#8a9a50'); break;
        case 'ki': P.rad = Math.max(0, P.rad - 45); G.msg('Iodeto de potássio tomado.', '#8a9a50'); break;
        case 'firstaid': P.bleed = 0; P.infect = Math.max(0, P.infect - 30); P.hp = Math.min(100, P.hp + 12); G.msg('Kit de primeiros socorros usado.', '#8a9a50'); break;
        default:
          if (d.bt) { if ((compat[P.bt] || ['O-']).indexOf(d.bt) >= 0) { P.blood = Math.min(5000, P.blood + 1800); G.msg('Transfusão compatível.', '#8a9a50'); } else { P.hp -= 30; P.faint = 6; G.msg('Sangue incompatível! Reação grave.', '#a02a24'); } }
          else used = false;
      }
      if (used) eatOne(); if (K.Audio) K.Audio.click(); if (K.UI) K.UI.refresh();
    });
  };

  // ---------- usar item (menu) ----------
  G.useItem = function (it) {
    const d = def(it.id), P = G.P;
    switch (d.cat) {
      case 'food': G.eat(it); break;
      case 'med': G.med(it); break;
      case 'cloth': case 'melee': case 'gun': G.equip(it); break;
      case 'kit': P.placing = { it, kit: d.kit }; P.throwing = null; if (K.UI) K.UI.close(); G.msg('Clique no chão para posicionar (ESC cancela).', '#d8c898'); break;
      case 'throw': P.throwing = { it, kind: d.th }; P.placing = null; if (K.UI) K.UI.close(); G.msg('Clique para arremessar (ESC cancela).', '#d8c898'); break;
      case 'tool':
        if (d.liq != null) { if (it.ml) G.drink(it); else G.msg('Vazio.'); }
        else if (it.id === 'flash') { P.flash = !P.flash; if (K.Audio) K.Audio.click(); G.msg(P.flash ? (it.batt > 0 ? 'Lanterna ligada.' : 'Sem pilhas na lanterna.') : 'Lanterna desligada.'); }
        else if (it.id === 'map') { if (K.UI) K.UI.toggleMap(); }
        else if (it.id === 'radio') { it.on = !it.on; if (it.on && it.batt > 0) { K.Audio.radio(true); G.msg('Rádio ligado.'); } else { K.Audio.radio(false); G.msg(it.on ? 'Sem pilhas.' : 'Rádio desligado.'); } }
        else if (it.id === 'compass') G.msg('Bússola: você olha para ' + G.compass() + '.');
        else if (it.id === 'geiger') G.msg('O contador Geiger ' + (it.batt > 0 ? 'está ligado (' + Math.round(it.batt) + '%).' : 'está sem pilhas.'));
        else G.msg(d.name + '.');
        break;
      default: G.msg(d.name);
    }
    if (K.UI) K.UI.refresh();
  };
  G.compass = function () { const a = (G.P.aim * 180 / Math.PI + 360) % 360; /* eixo x do mundo aponta para sudeste na tela */ const dirs = ['Sudeste', 'Sul', 'Sudoeste', 'Oeste', 'Noroeste', 'Norte', 'Nordeste', 'Leste']; return dirs[Math.round(a / 45) % 8]; };
  G.itemActions = function (it, loc) {
    const d = def(it.id), A = [], P = G.P; const add = (l, fn) => A.push({ l, fn });
    const eq = loc === 'slot';
    if (d.cat === 'food') { add(d.wtr && !d.f ? 'Beber' : 'Comer', () => G.eat(it)); if (d.cook && G.nearFireD() < 3) add('Cozinhar na fogueira', () => G.cook(it)); }
    else if (d.cat === 'med') add('Usar', () => G.med(it));
    else if (K.slotFor(it)) { add(eq ? 'Desequipar' : 'Equipar', () => eq ? G.unequip(loc2slot(it)) : G.equip(it)); }
    else if (d.cat === 'kit') add('Posicionar', () => G.useItem(it));
    else if (d.cat === 'throw') add('Arremessar', () => G.useItem(it));
    else if (d.cat === 'tool' && d.liq == null && ['flash', 'map', 'radio', 'compass', 'geiger'].indexOf(it.id) >= 0) add(it.id === 'map' ? 'Abrir mapa' : (it.id === 'compass' ? 'Olhar' : 'Ligar/Desligar'), () => G.useItem(it));
    if (d.liq != null) { if (it.ml) add('Beber', () => G.drink(it)); add('Encher (água suja)', () => G.fill(it)); if (it.ml) add('Despejar', () => { it.ml = 0; it.dirty = false; if (K.UI) K.UI.refresh(); }); }
    if (d.cat === 'gun') { add('Recarregar (R)', () => { G.equipHand(it); G.startReload(); }); if (it.ammo > 0) add('Descarregar', () => G.unload(it)); if (it.att) for (const k in it.att) if (it.att[k]) add('Remover ' + def(it.att[k]).name, () => { const a = K.item(it.att[k]); it.att[k] = null; if (!K.addToInv(P, a)) G.dropItem(a); if (K.UI) K.UI.refresh(); }); }
    if (d.cat === 'ammo' && P.hand && G.weapon() && def(G.weapon().id).cal === d.cal) add('Carregar na arma', () => G.combine(it, G.weapon()));
    if (d.stack > 1 && it.q > 1) add('Dividir', () => { const n = Math.floor(it.q / 2); it.q -= n; const c = K.item(it.id, n); Object.assign(c, { cal: it.cal }); if (!K.addToInv(P, c)) G.gi.push({ x: P.x, y: P.y, it: c, t: G.t }); if (K.UI) K.UI.refresh(); });
    if (loc !== 'ground') add('Soltar', () => G.dropItem(it));
    else add('Pegar', () => { const g = G.gi.find(q => q.it === it); if (g) G.pickup(g); });
    return A;
  };
  function loc2slot(it) { const P = G.P; for (const s of K.SLOTS) if (P.eq[s] === it) return s; return null; }
  G.equipHand = function (w) { const P = G.P; for (const s of ['prim', 'sec']) if (P.eq[s] === w) P.hand = s; };
  G.unload = function (w) {
    const d = def(w.id), n = w.ammo; if (!n) return; w.ammo = 0; const a = K.item(K.calId(d.cal), n);
    if (!K.addToInv(G.P, a)) G.dropItem(a); G.msg('Descarregou ' + n + ' munições.'); if (K.UI) K.UI.refresh();
  };
  G.cook = function (it) {
    const d = def(it.id); if (G.nearFireD() > 3) { G.msg('Precisa estar perto de uma fogueira.', '#a89968'); return; }
    G.act('Cozinhando...', 5, () => { it.id = d.cook; it.born = G.T.tot; G.msg('Cozido: ' + def(it.id).name + '.', '#d9722e'); if (K.Audio) K.Audio.eat(false); if (K.UI) K.UI.refresh(); });
  };

  // ---------- combinar ----------
  const mt = (it, tag) => tag.charAt(0) === '#' ? !!def(it.id)[tag.slice(1)] : it.id === tag;
  G.combine = function (a, b) {
    const P = G.P, da = def(a.id), db = def(b.id);
    if (a === b) return false;
    // empilhar
    if (a.id === b.id && da.stack > 1 && da.cat !== 'gun') { const mv = Math.min(da.stack - b.q, a.q); if (mv > 0) { b.q += mv; a.q -= mv; if (a.q <= 0) G.detach(a); if (K.UI) K.UI.refresh(); return true; } return false; }
    // acessório em arma
    if (da.cat === 'att' && db.cat === 'gun') {
      const k = da.kind;
      if (db.type === 'spec' || (k === 'supp' && db.type === 'shg' && false)) { G.msg('Não encaixa nessa arma.', '#a89968'); return true; }
      if (k === 'mag' && db.type === 'spec') { G.msg('Não encaixa.'); return true; }
      if (da.reg && da.reg.indexOf(G.map.reg) < 0 && false) return true;
      const old = b.att[k]; G.detach(a); b.att[k] = a.id; if (old) { const o = K.item(old); if (!K.addToInv(P, o)) G.dropItem(o); }
      G.msg(da.name + ' instalado em ' + db.name + '.', '#8a9a50'); if (K.Audio) K.Audio.click(); if (K.UI) K.UI.refresh(); return true;
    }
    // munição em arma
    if (da.cat === 'ammo' && db.cat === 'gun') {
      if (da.cal !== db.cal) { G.msg('Calibre incompatível.', '#a02a24'); return true; }
      const ms = G.magSize(b), need = ms - b.ammo; if (need <= 0) { G.msg('Já está cheia.'); return true; }
      const mv = Math.min(need, a.q); b.ammo += mv; a.q -= mv; if (a.q <= 0) G.detach(a); if (K.Audio) K.Audio.reload(true); if (K.UI) K.UI.refresh(); return true;
    }
    // pilha em aparelhos
    if (a.id === 'battery' && db.batt != null) { b.batt = 100; G.detachN(a, 1); G.msg('Pilhas trocadas.', '#8a9a50'); if (K.Audio) K.Audio.click(); if (K.UI) K.UI.refresh(); return true; }
    // cloro em líquido
    if (a.id === 'chlor' && db.liq != null) { if (b.ml > 0 && b.dirty) { b.dirty = false; G.detachN(a, 1); G.msg('Água purificada.', '#6fa4ae'); } else G.msg('Não precisa.'); if (K.UI) K.UI.refresh(); return true; }
    // costura / limpeza
    if (a.id === 'sewkit' && db.cat === 'cloth') { b.cond = Math.min(1, b.cond + .4); G.msg('Roupa remendada.', '#8a9a50'); if (K.UI) K.UI.refresh(); return true; }
    if (a.id === 'cleankit' && (db.cat === 'gun' || db.cat === 'melee')) { b.cond = Math.min(1, b.cond + .35); if (b.jam) b.jam = false; G.msg(db.name + ' limpa.', '#8a9a50'); if (K.UI) K.UI.refresh(); return true; }
    // transferência de líquidos
    if (da.liq != null && db.liq != null) {
      const room = db.liq - (b.ml || 0), mv = Math.min(a.ml || 0, room); if (mv <= 0) return true;
      if (b.ml > 0) b.dirty = b.dirty || a.dirty; else b.dirty = a.dirty; b.ml += mv; a.ml -= mv; if (a.ml <= 0) a.dirty = false; if (K.UI) K.UI.refresh(); return true;
    }
    // receitas
    for (const r of K.RECIPES) {
      for (const sw of [0, 1]) {
        const A = sw ? b : a, B = sw ? a : b;
        if (!mt(A, r.a) || !mt(B, r.b)) continue;
        const na = r.na || 1, nb = r.nb || 1; if (A.q < na || B.q < nb) continue;
        if (!r.keepA) G.detachN(A, na); if (!r.keepB) G.detachN(B, nb);
        for (const o of r.out) { const it = K.item(o[0], o[1]); if (!K.addToInv(P, it)) G.gi.push({ x: P.x, y: P.y, it, t: G.t }); }
        G.msg(r.msg || 'Criado.', '#8a9a50'); if (K.Audio) K.Audio.click(); if (K.UI) K.UI.refresh(); return true;
      }
    }
    G.msg('Esses itens não combinam.', '#a89968'); return false;
  };

  // ---------- estruturas ----------
  G.doPlace = function () {
    const P = G.P, W = G.W, m = G.mouseWorld(), x = Math.floor(m.x), y = Math.floor(m.y), pl = P.placing;
    if (!pl) return;
    if (Math.hypot(m.x - P.x, m.y - P.y) > 4.5) { G.msg('Muito longe.', '#a89968'); return; }
    const i = y * W.N + x;
    if (!W.inb(x, y) || W.ter[i] <= 1 || W.obj[i] || (pl.kit !== 'barr' && W.ter[i] === T.ROAD && false)) { G.msg('Não dá para colocar aqui.', '#a89968'); return; }
    const it = pl.it, kit = pl.kit; P.placing = null;
    G.act('Montando...', 3, () => { if (!G.detach(it)) return; G.build(kit, x, y); G.msg('Pronto.', '#8a9a50'); if (K.UI) K.UI.refresh(); }, false);
  };
  G.build = function (kit, x, y, silent) {
    const W = G.W, i = y * W.N + x;
    if (kit === 'fire') { W.obj[i] = O.FIRE; G.fires.push({ x: x + .5, y: y + .5, fuel: 600, obj: true }); }
    else if (kit === 'crate') { const c = W.addCont(x, y, 'playercrate', 'player', 1, 0, O.CRATE); c.grid = new K.Grid(7, 5); c.keep = true; c.t = G.t; }
    else if (kit === 'tent') { const c = W.addCont(x, y, 'tent', 'player', 1, 0, O.TENT); c.grid = new K.Grid(8, 6); c.keep = true; c.t = G.t; }
    else if (kit === 'barr') { W.obj[i] = O.BARR; }
    if (!silent) { G.struct = G.struct || []; G.struct.push({ kit, x, y }); }
    if (!G.struct) G.struct = [];
  };
  G.doThrow = function () {
    const P = G.P, th = P.throwing; if (!th) return;
    const m = G.mouseWorld(), d = Math.min(13, Math.hypot(m.x - P.x, m.y - P.y)), a = Math.atan2(m.y - P.y, m.x - P.x), sp = Math.max(3, d * 1.7);
    G.detachN(th.it, 1); P.throwing = null;
    G.projs.push({ gren: true, x: P.x, y: P.y, z: 10, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: 6, timer: th.kind === 'frag' ? 2.8 : th.kind === 'molo' ? 1.1 : 1.5, kind: th.kind === 'molo' ? 'molo' : th.kind });
    if (K.Audio) K.Audio.swish(); if (K.UI) K.UI.refresh();
  };
  // molotov: ao expirar vira fogo
  const oldUpd = G.update;

  // ---------- interação (tecla E) ----------
  G.findInteract = function () {
    const P = G.P, W = G.W; if (!P.alive || P.act) return null;
    let best = null, bd = 99;
    for (const g of G.gi) { const d = Math.hypot(g.x - P.x, g.y - P.y); if (d < 1.5 && d < bd) { bd = d; best = { type: 'item', ref: g, text: 'Pegar ' + def(g.it.id).name + (g.it.q > 1 ? ' x' + g.it.q : '') }; } }
    const cx = Math.floor(P.x), cy = Math.floor(P.y);
    for (let y = cy - 2; y <= cy + 2; y++) for (let x = cx - 2; x <= cx + 2; x++) {
      if (!W.inb(x, y)) continue; const i = y * W.N + x, o = W.obj[i]; let cand = null;
      if (o === O.CONT || o === O.CAR || o === O.CRATE || o === O.TENT) { const c = W.conts[W.aux[i] - 1]; if (c) cand = { type: 'cont', ref: c, text: 'Abrir ' + K.CT[c.type][0] }; }
      else if (o === O.DOORC || o === O.DOORO) cand = { type: 'door', ref: [x, y], text: (o === O.DOORC ? 'Abrir' : 'Fechar') + ' porta' };
      if (!cand) continue; const d = Math.hypot(x + .5 - P.x, y + .5 - P.y) + (cand.type === 'door' ? .15 : 0);
      if (d < 2.0 && d < bd + .1) { bd = d; best = cand; }
    }
    for (const c of G.corp) if (c.animal && !c.skinned && Math.hypot(c.x - P.x, c.y - P.y) < 1.6) { const kn = K.findItem(P, i => def(i.id).cut) || (P.eq.mel && def(P.eq.mel.id).cut); if (kn) { best = { type: 'skin', ref: c, text: 'Esfolar ' + G.AT[c.animal].name }; } else if (!best) best = { type: 'none', text: 'Você precisa de uma faca para esfolar.' }; }
    if (!best) {
      const fx = P.x + Math.cos(P.aim) * 1.6, fy = P.y + Math.sin(P.aim) * 1.6, tx = Math.floor(fx), ty = Math.floor(fy);
      if (W.inb(tx, ty) && W.ter[ty * W.N + tx] <= 1 && !K.UI.blocking()) {
        const rod = K.findItem(P, i => i.id === 'rodb');
        best = rod ? { type: 'fish', text: 'Pescar' } : { type: 'water', text: 'Beber água (suja)' };
      }
    }
    return best;
  };
  G.interact = function () {
    const P = G.P, W = G.W, h = G.findInteract(); if (!h) return;
    if (h.type === 'item') G.pickup(h.ref);
    else if (h.type === 'cont') G.openContainer(h.ref);
    else if (h.type === 'door') { const r = W.toggleDoor(h.ref[0], h.ref[1]); if (K.Audio) K.Audio.door(0); G.noise(h.ref[0], h.ref[1], 7, 'door'); }
    else if (h.type === 'skin') { const c = h.ref; G.act('Esfolando...', 6, () => { const t = G.AT[c.animal]; c.skinned = true; for (let i = 0; i < t.meat; i++) G.gi.push({ x: c.x + (rnd() - .5), y: c.y + (rnd() - .5), it: K.item('rawmeat', 1, { born: G.T.tot }), t: G.t }); for (let i = 0; i < t.pelt; i++) G.gi.push({ x: c.x, y: c.y, it: K.item('pelt'), t: G.t }); G.gi.push({ x: c.x, y: c.y, it: K.item('bone'), t: G.t }); G.msg('Você obteve carne e pele.', '#8a9a50'); G.fxBlood(c.x, c.y, 0, 6); }); }
    else if (h.type === 'water') { G.act('Bebendo...', 2.2, () => { P.water = Math.min(100, P.water + 14); if (rnd() < .45) { P.cholera = Math.max(P.cholera, 80); G.msg('Água suja! Você sente o estômago revirar.', '#8a9a50'); } else G.msg('Você bebe água do rio.', '#6fa4ae'); if (K.Audio) K.Audio.eat(true); }); }
    else if (h.type === 'fish') {
      G.act('Pescando...', 8 + rnd() * 6, () => { if (rnd() < .6) { G.gi.push({ x: P.x, y: P.y, it: K.item('rawfish', 1, { born: G.T.tot }), t: G.t }); G.msg('Você pescou um peixe!', '#6fa4ae'); } else G.msg('Nada mordeu a isca.', '#a89968'); }, false);
    } else if (h.type === 'none') G.msg(h.text, '#a89968');
  };
  G.openContainer = function (c) {
    if (!c.grid || (!c.keep && G.t - c.t > 1500 && Math.hypot(c.x - G.P.x, c.y - G.P.y) < 3)) K.genLoot(c, G.map, G.t, G.T.tot);
    c.t = G.t; if (K.Audio) K.Audio.click(); K.UI.open(c);
  };

  // ---------- eventos dinâmicos ----------
  G.updateEvents = function (dt) {
    const P = G.P, W = G.W; if (!P.alive) return;
    // molotov
    for (let i = 0; i < G.projs.length; i++) { const p = G.projs[i]; if (p.gren && p.kind === 'molo' && p.timer <= dt) { G.fires.push({ x: p.x, y: p.y, fuel: 14, molo: true }); G.noise(p.x, p.y, 40, 'glass'); if (K.Audio) K.Audio.glass(); p.kind = 'none'; } }
    G.evT -= dt;
    if (G.evT <= 0) {
      G.evT = 420 + rnd() * 400;
      if (rnd() < .5) G.heliCrash(); else G.carAlarm();
    }
    if (G.alarm) { G.alarm.t -= dt; G.alarm.n -= dt; if (G.alarm.n <= 0) { G.alarm.n = 2; G.noise(G.alarm.x, G.alarm.y, 75, 'alarm'); if (K.Audio) K.Audio.alarm(Math.hypot(G.alarm.x - P.x, G.alarm.y - P.y)); } if (G.alarm.t <= 0) G.alarm = null; }
  };
  G.randomSpot = function (min, max) {
    const P = G.P, W = G.W;
    for (let k = 0; k < 60; k++) { const a = rnd() * 6.28, d = min + rnd() * (max - min), x = Math.floor(P.x + Math.cos(a) * d), y = Math.floor(P.y + Math.sin(a) * d); if (!W.inb(x, y) || W.solid(x, y) || W.ter[y * W.N + x] <= 1 || W.bid[y * W.N + x]) continue; return { x, y }; }
    return null;
  };
  G.heliCrash = function () {
    const s = G.randomSpot(70, 170), W = G.W; if (!s) return;
    for (let k = 0; k < 3; k++) { const x = s.x + k * 2, y = s.y + (k % 2); if (!W.solid(x, y) && !W.obj[y * W.N + x]) { const c = W.addCont(x, y, 'milcrate', 'barracks', 4, 0); c.t = -999; } }
    G.fires.push({ x: s.x + 1, y: s.y + 1, fuel: 900, obj: false, crash: true });
    for (let k = 0; k < 8; k++) W.zsp.push({ x: s.x + (rnd() - .5) * 8, y: s.y + (rnd() - .5) * 8, kind: 'mil', sleep: false, alive: false, cd: 0, bid: 0 });
    G.fx.push({ x: s.x + 1, y: s.y + 1, t: 900, smoke: 1 });
    const dx = s.x - G.P.x, dy = s.y - G.P.y, a = Math.atan2(dy, dx) * 180 / Math.PI, dirs = ['sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste', 'norte', 'nordeste', 'leste'];
    G.msg('Você ouve um helicóptero cair ao ' + dirs[Math.round((a + 360) % 360 / 45) % 8] + '! Fumaça no horizonte.', '#d9722e');
    if (K.Audio) K.Audio.boom(60);
    G.crash = { x: s.x, y: s.y };
  };
  G.carAlarm = function () {
    const s = G.randomSpot(40, 90); if (!s) return; G.alarm = { x: s.x, y: s.y, t: 25, n: 0 };
    G.msg('Um alarme de carro dispara ao longe...', '#a89968');
  };

  // ---------- teclas ----------
  G.key = function (code) {
    const P = G.P; if (!G.running) return;
    const UI = K.UI;
    if (code === 'Escape') { if (P.placing || P.throwing) { P.placing = P.throwing = null; return; } UI.escape(); return; }
    if (code === 'Tab' || code === 'KeyI') { UI.toggleInv(); return; }
    if (code === 'KeyM') { UI.toggleMap(); return; }
    if (!P.alive || UI.blocking()) return;
    switch (code) {
      case 'KeyE': G.interact(); break;
      case 'KeyF': { const f = K.findItem(P, i => i.id === 'flash'); const w = G.weapon(); if (f || (w && w.att && w.att.light)) { P.flash = !P.flash; K.Audio.click(); G.msg(P.flash ? 'Lanterna ligada.' : 'Lanterna desligada.'); } else G.msg('Você não tem lanterna.'); break; }
      case 'KeyR': G.startReload(); break;
      case 'KeyT': { const w = G.weapon(); if (w && w.jam && !P.jamT) { P.jamT = 2.2; G.msg('Destravando...'); } break; }
      case 'Digit1': G.selectHand(P.hand === 'prim' ? null : 'prim'); break;
      case 'Digit2': G.selectHand(P.hand === 'sec' ? null : 'sec'); break;
      case 'Digit3': G.selectHand(P.hand === 'mel' ? null : 'mel'); break;
      case 'Digit4': G.selectHand(null); break;
      case 'KeyQ': if (P.last && P.eq[P.last]) G.selectHand(P.hand === P.last ? null : P.last); break;
      case 'KeyC': P.stance = P.stance === 1 ? 0 : 1; break;
      case 'KeyZ': P.stance = P.stance === 2 ? 0 : 2; break;
      case 'KeyH': { const w = G.weapon(); if (w && K.ITEMS[w.id].cat === 'gun') { w.mode2 = !w.mode2; G.msg('Modo de tiro: ' + (w.mode2 ? 'semi' : 'padrão')); } break; }
    }
  };

  // ---------- salvar / carregar ----------
  const KEEP = ['x', 'y', 'face', 'aim', 'stance', 'hp', 'blood', 'water', 'food', 'sta', 'temp', 'wet', 'dirt', 'rad', 'bleed', 'bleedT', 'fract', 'pain', 'cold', 'infect', 'cholera', 'salm', 'poison', 'hand', 'last', 'bt', 'skin', 'hair', 'flash', 'splintT'];
  const Save = K.Save = {
    key: () => 'kz_save_' + G.map.id,
    has: id => !!localStorage.getItem('kz_save_' + id),
    info(id) { try { const s = JSON.parse(localStorage.getItem('kz_save_' + id)); return s ? { day: Math.floor(s.T / 1440) + 1, hp: Math.round(s.P.hp) } : null; } catch (e) { return null; } },
    save() {
      if (!G.running || !G.P.alive) return;
      const P = G.P, o = { v: 1, T: G.T.tot, P: {}, eq: {}, conts: [], gi: [], struct: G.struct || [], stats: { kills: G.stats.kills, dist: G.stats.dist, t: G.stats.t } };
      for (const k of KEEP) o.P[k] = P[k];
      for (const s of K.SLOTS) if (P.eq[s]) o.eq[s] = K.dump(P.eq[s]);
      for (const c of G.W.conts) if (c.grid && (c.keep || c.t >= 0)) o.conts.push([c.id, c.t > -1 ? 1 : 0, c.keep ? 1 : 0, { w: c.grid.w, h: c.grid.h, items: c.grid.items.map(K.dump) }]);
      for (const g of G.gi) if (Math.hypot(g.x - P.x, g.y - P.y) < 80) o.gi.push({ x: g.x, y: g.y, it: K.dump(g.it) });
      try { localStorage.setItem(Save.key(), JSON.stringify(o)); } catch (e) { }
    },
    load(id) { try { return JSON.parse(localStorage.getItem('kz_save_' + id)); } catch (e) { return null; } },
    clear() { try { localStorage.removeItem(Save.key()); } catch (e) { } },
    apply(s) {
      const P = G.P, W = G.W; G.T.tot = s.T; Object.assign(P, s.P); P.eq = {};
      for (const k in s.eq) { const it = K.revive(s.eq[k]); if (it) P.eq[k] = it; }
      Object.assign(G.stats, s.stats); G.stats.start = Date.now();
      G.struct = (s.struct || []).slice(); for (const st of G.struct) G.build(st.kit, st.x, st.y, true);
      for (const c of s.conts) { const co = W.conts[c[0]]; if (!co) continue; const g = new K.Grid(c[3].w, c[3].h); for (const q of c[3].items) { const r = K.revive(q); if (r) g.items.push(r); } co.grid = g; co.t = G.t; if (c[2]) co.keep = true; }
      for (const g of s.gi) { const it = K.revive(g.it); if (it) G.gi.push({ x: g.x, y: g.y, it, t: G.t }); }
      G.msg('Jogo carregado. Dia ' + (Math.floor(s.T / 1440) + 1) + '.', '#d8c898');
    }
  };
})(window.KZ);
