'use strict';
// v5: andares + escadas, portas trancadas/arrombáveis, combate por zonas, agarrão, zumbis arrombando, hordas dinâmicas, +100 itens
(function (K) {
  const G = K.G, O = K.O, T = K.T, rnd = Math.random, I = K.ITEMS;
  O.STAIR = 32; O.STAIR2 = 33; K.SOLID[32] = 0; K.SOLID[33] = 0; K.OPQ[32] = 0; K.OPQ[33] = 0;
  K.FL = { f: 0, b: 0 };

  // ---------- sprite da escada ----------
  K.drawStairs = function (ctx, sx, sy, up) {
    ctx.fillStyle = '#2a1e18'; ctx.beginPath(); ctx.moveTo(sx, sy - 6); ctx.lineTo(sx + 14, sy + 1); ctx.lineTo(sx, sy + 8); ctx.lineTo(sx - 14, sy + 1); ctx.closePath(); ctx.fill();
    for (let k = 0; k < 5; k++) {
      const o = up ? k : 4 - k; ctx.fillStyle = k % 2 ? '#a07a45' : '#8a6a3a';
      ctx.fillRect(sx - 9 + k * 3 | 0, sy - 3 - (up ? k : 4 - k) | 0, 4, 5 + (up ? 0 : 0));
    }
    ctx.fillStyle = '#e6e0d0'; ctx.fillRect(sx - 2, sy - 11, 4, 2); // seta
    if (up) { ctx.fillRect(sx - 1, sy - 13, 2, 2); } else { ctx.fillRect(sx - 1, sy - 9, 2, 2); }
  };

  // ---------- andares ----------
  const lcg = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const fp = b => { const a = []; for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) a.push(y * G.W.N + x); return a; };
  function save(b, f) {
    const W = G.W, ids = fp(b); const st = b.fl[f] = b.fl[f] || {};
    st.obj = ids.map(i => W.obj[i]); st.aux = ids.map(i => W.aux[i]);
    st.gi = G.gi.filter(g => g.x >= b.x && g.x < b.x + b.w && g.y >= b.y && g.y < b.y + b.h);
    G.gi = G.gi.filter(g => st.gi.indexOf(g) < 0);
    st.corp = G.corp.filter(c => !c.dead && c.x >= b.x && c.x < b.x + b.w && c.y >= b.y && c.y < b.y + b.h);
    G.corp = G.corp.filter(c => st.corp.indexOf(c) < 0);
  }
  function load(b, f) {
    const W = G.W, ids = fp(b), st = b.fl[f]; ids.forEach((i, k) => { W.obj[i] = st.obj[k]; W.aux[i] = st.aux[k]; });
    for (const g of st.gi || []) G.gi.push(g); for (const c of st.corp || []) G.corp.push(c);
  }
  function freeNb(b, x, y) {
    const W = G.W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1]]) { const xx = x + dx, yy = y + dy, i = yy * W.N + xx; if (xx > b.x && yy > b.y && xx < b.x + b.w - 1 && yy < b.y + b.h - 1 && !W.obj[i]) return [xx, yy]; } return [x, y];
  }
  function gen(b) {
    const W = G.W, N = W.N, r = lcg(b.id * 7919 + 13), cfg = K.BK[b.kind];
    b.nfl = b.H >= 56 ? 3 : 2; b.fl = {};
    const cand = [[b.x + 1, b.y + 1], [b.x + b.w - 3, b.y + 1], [b.x + 1, b.y + b.h - 2], [b.x + b.w - 3, b.y + b.h - 2]];
    let st = null;
    for (const [x, y] of cand) {
      if (b.door && Math.hypot(x - b.door[0], y - b.door[1]) < 3) continue;
      if (!W.obj[y * N + x] && !W.obj[y * N + x + 1] && !W.obj[(y + (y === b.y + 1 ? 1 : -1)) * N + x]) { st = [x, y]; break; }
    }
    if (!st) { b.nfl = 1; return; }
    b.st = st; const ground = [];
    // piso 0: escada para cima
    W.obj[st[1] * N + st[0]] = O.STAIR; W.aux[st[1] * N + st[0]] = 0;
    const st2 = [st[0] + 1, st[1]];
    save(b, 0); b.fl.cur = 0; const g0 = b.fl[0];
    for (let f = 1; f < b.nfl; f++) {
      // limpa pegada, copia perímetro do térreo
      let k = 0;
      for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++, k++) {
        const i = y * N + x, edge = (x === b.x || y === b.y || x === b.x + b.w - 1 || y === b.y + b.h - 1);
        let o = 0; if (edge) { o = g0.obj[k]; if (o === O.DOORC || o === O.DOORO) o = O.WALL; if (o !== O.WIN) o = O.WALL; if (o === O.WALL && r() < .3) o = O.WIN; } W.obj[i] = o; W.aux[i] = 0;
      }
      // divisória
      if (b.w >= 10) {
        const px = b.x + 3 + Math.floor(r() * (b.w - 6)); if (Math.abs(px - st[0]) > 2) { const gap = b.y + 2 + Math.floor(r() * (b.h - 4)); for (let y = b.y + 1; y < b.y + b.h - 1; y++) W.obj[y * N + px] = y === gap ? O.DOORC : O.WALL; }
      }
      W.obj[st[1] * N + st[0]] = O.STAIR2;
      if (f < b.nfl - 1) W.obj[st2[1] * N + st2[0]] = O.STAIR;
      const nc = 2 + Math.floor(b.w * b.h / 70);
      let placed = 0;
      for (let k2 = 0; k2 < nc * 6 && placed < nc; k2++) {
        const x = b.x + 1 + Math.floor(r() * (b.w - 2)), y = b.y + 1 + Math.floor(r() * (b.h - 2)), i = y * N + x;
        if (W.obj[i] || (Math.abs(x - st[0]) < 2 && Math.abs(y - st[1]) < 2)) continue;
        const type = cfg && cfg.cont ? K.wpick(r, cfg.cont) : 'crate'; const c = W.addCont(x, y, type, b.kind, b.tier, b.id); c.fl = f; placed++;
      }
      const nz = 1 + Math.floor(r() * 3);
      for (let z = 0; z < nz; z++) { const x = b.x + 2 + Math.floor(r() * (b.w - 4)), y = b.y + 2 + Math.floor(r() * (b.h - 4)); if (!W.obj[y * N + x]) W.zsp.push({ x: x + .5, y: y + .5, kind: cfg && cfg.mil ? 'mil' : 'civ', sleep: true, alive: false, cd: 0, bid: b.id, fl: f }); }
      save(b, f);
    }
    load(b, 0);
  }
  function swap(b, f, follow) {
    const P = G.P, W = G.W, cur = K.FL.b === b.id ? K.FL.f : 0; if (cur === f && K.FL.b === b.id) return;
    // zumbis perto seguem pela escada
    const keep = [];
    for (let i = G.zs.length - 1; i >= 0; i--) { const z = G.zs[i]; if (z.dead) continue; const inb = z.x >= b.x && z.x < b.x + b.w && z.y >= b.y && z.y < b.y + b.h; if (!inb) continue; if (z.state === 'chase' && Math.hypot(z.x - P.x, z.y - P.y) < 4 && keep.length < 4) { keep.push(z); continue; } z.spRef.alive = false; z.spRef.cd = 20; G.zs.splice(i, 1); }
    save(b, cur); load(b, f); K.FL.b = b.id; K.FL.f = f; P.floor = f; b.fl.cur = f;
    const n = freeNb(b, b.st[0], b.st[1]); P.x = n[0] + .5; P.y = n[1] + .5; G.noise(P.x, P.y, 6, 'step');
    keep.forEach((z, k) => { z.x = P.x + (k - 1.5) * .6; z.y = P.y + .7; z.path = null; });
    G.msg(f ? 'Você sobe ao andar ' + (f + 1) + '.' : 'Você desce ao térreo.', '#a8c8d8');
  }
  const bAt = (x, y) => { const W = G.W, i = Math.floor(y) * W.N + Math.floor(x); return W.bid[i] ? W.blds[W.bid[i]] : null; };

  // ---------- trancas ----------
  function lockDoors() {
    const W = G.W; W.lock = new Set(); W.lockhp = new Map();
    for (const b of W.blds) { if (!b || !b.door) continue; const r = lcg(b.id * 31 + 5); if (r() < .22) { const i = b.door[1] * W.N + b.door[0]; if (W.obj[i] === O.DOORC) W.lock.add(i); } }
  }

  // ---------- itens ----------
  function add(id, name, cat, o) { o = o || {}; o.id = id; o.name = name; o.cat = cat; o.sz = o.sz || [1, 1]; if (o.w == null) o.w = .2; o.stack = o.stack || 1; o.col = o.col || '#8a8680'; if (o.loot == null) o.loot = 1; o.tier = o.tier || 1; I[id] = o; return o; }
  const cl = (id, name, slot, col, ins, o) => { o = o || {}; o.slot = slot; o.ins = ins; o.col = col; o.wp = o.wp || 0; o.armor = o.armor || 0; if (o.w == null) o.w = .5; if (!o.cap) o.cap = [1, 1]; if (!o.sz) o.sz = slot === 'back' ? [3, 4] : (slot === 'jacket' || slot === 'pants' || slot === 'shirt') ? [2, 3] : [2, 2]; return add(id, name, 'cloth', o); };
  const food = (id, name, f, w, col, o) => add(id, name, 'food', Object.assign({ f, wtr: w, w: .3, shelf: 30, col }, o || {}));
  [['Jaqueta jeans', 'jacket', '#4a6a8a', 4], ['Jaqueta de couro', 'jacket', '#2a1e18', 6, { armor: .08 }], ['Casaco de lã', 'jacket', '#6a5a4a', 8], ['Capa de chuva', 'jacket', '#d9b43a', 2, { wp: 80 }], ['Parka ártica', 'jacket', '#e6e0d0', 12, { w: 1.4 }],
    ['Jaqueta de ski', 'jacket', '#c04a3a', 9], ['Colete refletivo', 'vest', '#d9722e', 1], ['Colete de pesca', 'vest', '#6a7a4a', 2], ['Colete tático', 'vest', '#3a4228', 2, { armor: .2, tier: 2 }], ['Colete balístico leve', 'vest', '#2a2e38', 2, { armor: .3, tier: 3, w: 2 }],
    ['Camisa social', 'shirt', '#cfd8e0', 2], ['Camisa xadrez', 'shirt', '#a84a3a', 3], ['Polo azul', 'shirt', '#3a5a8a', 2], ['Moletom', 'shirt', '#5a5a5e', 6], ['Camisa camuflada', 'shirt', '#4f5a3a', 3], ['Camisa de rugby', 'shirt', '#2a6a4a', 3],
    ['Calça jeans larga', 'pants', '#3f5470', 3], ['Calça cargo', 'pants', '#6a7a4a', 3, { cap: [2, 1] }], ['Calça camuflada', 'pants', '#4a5a38', 3, { cap: [2, 1] }], ['Calça de moletom', 'pants', '#5a5a5e', 3], ['Short cáqui', 'pants', '#c8b890', 0], ['Calça térmica', 'pants', '#2a2e38', 6],
    ['Botas de neve', 'feet', '#6a5a4a', 7], ['Tênis esportivo', 'feet', '#e6e0d0', 2], ['Galochas', 'feet', '#d9b43a', 3, { wp: 90 }], ['Botas de trabalho', 'feet', '#7a5a30', 4, { armor: .05 }], ['Sapato social', 'feet', '#1a1e2a', 1], ['Botas militares', 'feet', '#3a3a2a', 5, { armor: .08, tier: 2 }],
    ['Gorro de lã', 'head', '#8e3b30', 4], ['Boné de beisebol', 'head', '#3a5a8a', 1], ['Chapéu de pescador', 'head', '#8a8a60', 1], ['Chapéu de cowboy', 'head', '#7a5a30', 1], ['Ushanka', 'head', '#5a4a38', 8], ['Capacete de ciclista', 'head', '#d9722e', 1, { armor: .15, hd: 1 }],
    ['Capacete de motoqueiro', 'head', '#1a1e2a', 2, { armor: .25, hd: 1, w: 1.2 }], ['Capacete de obra', 'head', '#d9b43a', 1, { armor: .2, hd: 1 }], ['Capacete militar Ratnik', 'head', '#4f5a3a', 2, { armor: .35, hd: 1, tier: 3, w: 1.4 }],
    ['Cachecol', 'face', '#8a8a86', 3], ['Balaclava', 'face', '#1a1e2a', 4], ['Óculos de proteção', 'face', '#a8d0d6', 0], ['Máscara cirúrgica', 'face', '#cfe8ea', 0],
    ['Mochila escolar rosa', 'back', '#d890a0', 0, { cap: [4, 4], w: .6 }], ['Mochila de trilha 60L', 'back', '#4a6a3a', 0, { cap: [6, 6], w: 1.2, tier: 2 }], ['Mochila tática 45L', 'back', '#3a4228', 0, { cap: [6, 5], w: 1.2, tier: 2 }], ['Bolsa carteiro', 'back', '#6a5a4a', 0, { cap: [5, 3], w: .5 }]
  ].forEach((c, k) => { const o = c[4] || {}; cl('c6_' + k, c[0], c[1], c[2], c[3], Object.assign({ loot: .6 }, o)); });
  const FD = [['Barra de cereal', 12, 0, '#c8a868'], ['Chocolate', 14, 0, '#4a2e22'], ['Biscoito recheado', 10, 0, '#6a4a30'], ['Macarrão instantâneo', 16, 0, '#d8c070'], ['Sopa em lata', 22, 4, '#a02a24'], ['Atum em lata', 20, 0, '#8a8a8a'], ['Feijão em lata', 22, 0, '#7a4a22'], ['Milho em lata', 16, 2, '#d9b43a'], ['Pêssego em calda', 12, 5, '#e0a870'], ['Pão de forma', 14, 0, '#d8c8a0'],
    ['Queijo', 14, 0, '#e0c060'], ['Salame', 18, 0, '#8a3a30'], ['Manteiga de amendoim', 20, 0, '#a07a45'], ['Castanhas', 14, 0, '#8a6a3a'], ['Maçã', 8, 3, '#a02a24'], ['Banana', 9, 2, '#d9c040'], ['Laranja', 7, 5, '#d9722e'], ['Cenoura', 6, 1, '#d9722e'], ['Batata assada', 18, 0, '#a8884a'], ['Arroz cozido', 20, 0, '#e6e0d0'],
    ['Café solúvel', 0, 6, '#2a1e18'], ['Chá preto', 0, 8, '#6a4a30'], ['Cerveja', 3, 8, '#d9b43a'], ['Energético', 2, 10, '#3a8a5a'], ['Água mineral', 0, 22, '#a8d0d6'], ['Leite condensado', 22, 0, '#e8e4d8'], ['Ração militar MRE', 40, 6, '#6a5a38'], ['Barra proteica', 20, 0, '#8a6a4a']];
  FD.forEach((f, k) => food('f6_' + k, f[0], f[1], f[2], f[3], { loot: .8, shelf: 90, can: /lata/.test(f[0]) ? 1 : 0 }));
  const TL = [['Lanterna de mão (Maglite)', '#2a2e38'], ['Binóculo', '#2a2e38'], ['Saco de dormir', '#4a6a3a'], ['Panela de campanha', '#8a8a8a'], ['Frigideira', '#2a2e38'], ['Faca de cozinha', '#b8bcc0'], ['Serra manual', '#a8a8a0'], ['Chave inglesa', '#8a8a8a'], ['Chave de fenda', '#c04a3a'], ['Alicate', '#c04a3a'],
    ['Fita isolante', '#1a1e2a'], ['Cola epóxi', '#c8b890'], ['Barbante', '#c8b890'], ['Isqueiro Zippo', '#a8a8a0'], ['Caixa de fósforos', '#a02a24'], ['Rádio de manivela', '#d9722e'], ['Pilhas AA', '#d9b43a'], ['Bússola', '#6a7a4a'], ['Mapa rodoviário', '#d8c898'], ['Relógio de pulso', '#8a8a8a'],
    ['Corda de escalada', '#d9722e'], ['Cadeado', '#8a8a8a'], ['Tesoura', '#a8a8a0'], ['Fio de cobre', '#c07a3a'], ['Lona impermeável', '#4a6a3a'], ['Barraca pequena (kit)', '#6a7a4a'], ['Fogareiro a gás', '#8a8a8a'], ['Cantil de alumínio', '#a8a8a0']];
  TL.forEach((t, k) => add('t6_' + k, t[0], k < 28 && [3, 14, 15].indexOf(k) >= 0 ? 'tool' : 'mat', { col: t[1], w: .4, loot: .7, sz: [1, k % 3 ? 1 : 2] }));
  const MD = [['Analgésico (Ibuprofeno)', '#e6e0d0'], ['Antibiótico (Amoxicilina)', '#c8a24a'], ['Antisséptico (Iodo)', '#a0522d'], ['Gaze estéril', '#e6e0d0'], ['Esparadrapo', '#d8c898'], ['Termômetro', '#cfe8ea'], ['Kit de sutura', '#c04a3a'], ['Carvão ativado', '#2a2e38']];
  MD.forEach((m, k) => add('m6_' + k, m[0], 'med', { col: m[1], w: .1, loot: .6, stack: 4 }));
  const MT = [['Parafusos', '#8a8a8a'], ['Arame farpado', '#6a6a6e'], ['Placa de madeira', '#a07a45'], ['Barra de ferro', '#6a6a6e'], ['Pneu', '#1a1e2a'], ['Peça de motor', '#6a6a6e'], ['Sucata de metal', '#6a6a6e'], ['Tecido (retalho)', '#c8b890'], ['Couro curtido', '#7a4a22'], ['Borracha']];
  MT.forEach((m, k) => add('x6_' + k, m[0], 'mat', { col: m[1] || '#1a1e2a', w: m[0] === 'Pneu' ? 8 : .5, loot: .6, stack: 4, sz: m[0] === 'Pneu' ? [3, 3] : [1, 1] }));
  // peças de carro
  const VP = [['Bateria de carro', 'battery_c', '#2a2e38', 7], ['Vela de ignição', 'plug', '#c8c8c8', .2], ['Kit de reparo de lataria', 'bodykit', '#8a8a8a', 3], ['Radiador', 'radiator', '#6a6a6e', 4], ['Roda sobressalente', 'wheel', '#1a1e2a', 9], ['Óleo de motor', 'oil', '#2a1e18', 2], ['Líquido de arrefecimento', 'coolant', '#4aa0b0', 2]];
  VP.forEach(v => add(v[1], v[0], 'mat', { col: v[2], w: v[3], loot: .5, stack: 1, sz: [2, 2], vp: 1 }));
  add('gascan6', 'Galão de gasolina (cheio)', 'mat', { col: '#a02a24', w: 6, sz: [2, 2], loot: .5, fuel: 1 });
  add('lockpick', 'Kit de gazuas', 'tool', { col: '#c8c8c8', w: .1, loot: .6, tier: 2 });
  add('flaregun6', 'Sinalizador de mão', 'throw', { col: '#d9402a', w: .3, loot: .5 });
  K.RECIPES.unshift({ a: 'x6_6', b: 'x6_4', na: 2, nb: 1, out: [['x6_3', 1]], msg: 'Barra reforçada.' }, { a: 'x6_7', b: '#cut', na: 2, out: [['rag', 4]], keepB: 1, msg: 'Retalhos cortados em trapos.' }, { a: 't6_12', b: 'stick', na: 1, nb: 3, out: [['fencekit', 1]], msg: 'Kit de cerca amarrado.' }, { a: 'x6_2', b: 'nails', na: 2, nb: 4, out: [['wallkit', 1]], msg: 'Kit de parede montado.' }, { a: 't6_11', b: 'x6_8', na: 1, nb: 1, out: [['bpschool', 1]], msg: 'Mochila remendada.' });
  K.buildPools();
  // quebrar-cabeça: pool de pegar peças de carro
  // ---------- ações de item ----------
  const baseActs = G.itemActions;
  G.itemActions = function (it, loc) {
    const A = baseActs(it, loc), d = I[it.id], P = G.P;
    if (d.vp || d.fuel) A.unshift({ l: d.fuel ? 'Abastecer carro próximo' : 'Reparar carro próximo', fn: () => repairCar(it, d) });
    return A;
  };
  function repairCar(it, d) {
    const P = G.P, V = G.veh.filter(v => Math.hypot(v.x - P.x, v.y - P.y) < 3.2)[0]; if (!V) { G.msg('Nenhum carro por perto.', '#a89968'); return; }
    G.act('Trabalhando no carro...', 5, () => {
      const c = V.c;
      if (d.fuel) { c.fuel = Math.min(100, (c.fuel || 0) + 40); it.q = 0; G.msg('Tanque abastecido.', '#d8c898'); }
      else if (it.id === 'battery_c') { c.batt = true; G.msg('Bateria instalada.', '#d8c898'); it.q = 0; }
      else if (it.id === 'bodykit' || it.id === 'radiator' || it.id === 'plug' || it.id === 'oil' || it.id === 'coolant' || it.id === 'wheel') { V.hp = Math.min(100, V.hp + (it.id === 'bodykit' ? 40 : 18)); c.hp = V.hp; G.msg('Carro reparado.', '#d8c898'); it.q = 0; }
      K.UI.refresh();
    });
  }
  const baseBuildK = G.itemActions;

  // ---------- interação ----------
  const baseFind = G.findInteract, baseInter = G.interact, baseStart = G.start, baseUpdate = G.update, baseKey = G.key, baseNoise = G.noise, baseHurt = G.hurtP, baseHit = G.hitTarget;
  G.findInteract = function () {
    const P = G.P, W = G.W; if (!G.running || !P.alive || P.act || P.drive) return baseFind();
    const h = baseFind();
    if (!h || h.type !== 'item') {
      const cx = Math.floor(P.x), cy = Math.floor(P.y);
      for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) {
        const o = W.obj[y * W.N + x]; if ((o === O.STAIR || o === O.STAIR2) && Math.hypot(x + .5 - P.x, y + .5 - P.y) < 1.5) return { type: 'stair', ref: [x, y, o], text: o === O.STAIR ? 'Subir a escada' : 'Descer a escada' };
      }
    }
    if (h && h.type === 'door') { const i = h.ref[1] * W.N + h.ref[0]; if (W.lock && W.lock.has(i)) return { type: 'lockdoor', ref: h.ref, text: 'Porta trancada — arrombar' }; }
    return h;
  };
  G.interact = function () {
    const P = G.P, W = G.W; if (P.grab) return;
    const h = G.findInteract(); if (!h) return;
    if (h.type === 'stair') { const b = bAt(h.ref[0], h.ref[1]); if (!b || !b.fl) return; const cur = K.FL.b === b.id ? K.FL.f : 0; swap(b, h.ref[2] === O.STAIR ? cur + 1 : cur - 1); return; }
    if (h.type === 'lockdoor') {
      const i = h.ref[1] * W.N + h.ref[0];
      const lp = K.findItem(P, q => q.id === 'lockpick'), cb = K.findItem(P, q => q.id === 'crowbar') || (P.eq.mel && P.eq.mel.id === 'crowbar' ? { it: P.eq.mel } : null), ax = P.eq.mel && I[P.eq.mel.id].axe || K.findItem(P, q => I[q.id].axe);
      const ok = () => { W.lock.delete(i); W.obj[i] = O.DOORO; G.msg('Porta destrancada.', '#d8c898'); if (K.Audio) K.Audio.door(0); };
      if (lp) G.act('Usando gazua...', 6, () => { if (rnd() < .8) ok(); else G.msg('A gazua quebrou. Tente de novo.', '#a89968'); }, false);
      else if (cb || ax) G.act('Arrombando...', 4, () => { G.noise(h.ref[0], h.ref[1], 28, 'bash'); ok(); }, false);
      else G.act('Chutando a porta...', 9, () => { G.noise(h.ref[0], h.ref[1], 38, 'bash'); if (rnd() < .6) ok(); else G.msg('A porta aguenta. Chute de novo.', '#a89968'); P.pain = Math.min(10, P.pain + .5); }, false);
      return;
    }
    baseInter();
  };

  // ---------- combate: zonas ----------
  G.hurtP = function (dmg, cause, o) {
    const P = G.P; o = Object.assign({}, o || {}); const r = rnd();
    let z = r < .12 ? 'head' : r < .55 ? 'torso' : r < .77 ? 'arm' : 'leg';
    if (/Queda|Acidente|Explos|Fogo|Gás|Radia|Fome|Sede|Hipo/i.test(cause || '')) z = 'torso';
    if (z === 'head') { dmg *= 1.45; const h = P.eq.head && I[P.eq.head.id]; if (h && h.armor) dmg *= (1 - h.armor); o.bleedCh = (o.bleedCh != null ? o.bleedCh : .28) * 1.2; }
    else if (z === 'arm') { dmg *= .8; P.pain = Math.min(10, P.pain + .4); }
    else if (z === 'leg') { dmg *= .85; o.fract = Math.max(o.fract || 0, dmg > 25 ? .14 : .05); }
    G.lastZone = z; baseHurt(dmg, cause, o);
  };
  G.hitTarget = function (e, dm, head, ang) {
    if (e.type && !head && dm >= 10 && rnd() < .22) { e.limp = (e.limp || 0) + 1; if (e.limp === 2) { e.stagger = Math.max(e.stagger || 0, .6); G.fxBlood(e.x, e.y, ang, 3); } if (e.limp >= 3 && e.type !== 'crawl' && G.ZT.crawl) { e.type = 'crawl'; e.hp = Math.min(e.hp, G.ZT.crawl.hp); } }
    baseHit(e, dm, head, ang);
    if (P0().grab && P0().grab.z === e && e.dead) P0().grab = null;
  };
  const P0 = () => G.P;

  // ---------- agarrão ----------
  G.key = function (code) {
    const P = G.P;
    if (G.running && P && P.grab && (code === 'KeyE' || code === 'Space')) { P.grab.p += 1; G.fxSpark(P.x, P.y, '#e6e0d0', 2); if (P.grab.p >= P.grab.str) { const z = P.grab.z; z.stagger = 1.2; z.x -= Math.cos(P.aim) * .8; z.y -= Math.sin(P.aim) * .8; P.grab = null; G.grabCd = 6; G.msg('Você se solta do zumbi!', '#a8c8d8'); } return; }
    return baseKey(code);
  };
  let tickT = 0, hordeCd = 60;
  G.update = function (dt) {
    const P = G.P, W = G.W; if (!G.running || !P || !P.alive) { baseUpdate(dt); return; }
    G.grabCd = Math.max(0, (G.grabCd || 0) - dt);
    if (P.grab) {
      const g = P.grab, k = K.inp.keys; if (g.z.dead || Math.hypot(g.z.x - P.x, g.z.y - P.y) > 2) { P.grab = null; }
      else { k.KeyW = k.KeyA = k.KeyS = k.KeyD = false; g.z.x = P.x + Math.cos(g.z.face) * .0; g.t += dt; g.p = Math.max(0, g.p - dt * .35); if (g.t > 1.1) { g.t = 0; G.hurtP(7 + rnd() * 5, 'Zumbi (agarrado)', { infect: .3, bleedCh: .45 }); } }
    } else if (!P.drive && G.grabCd <= 0) {
      for (const z of G.zs) { if (z.dead || z.state !== 'chase' || z.type === 'crawl' || z.stagger > 0) continue; if (Math.hypot(z.x - P.x, z.y - P.y) < .85 && rnd() < dt * .22) { P.grab = { z, t: 0, p: 0, str: 5 + Math.floor(rnd() * 4) }; G.msg('UM ZUMBI TE AGARROU! Aperte E/Espaço rápido, ou mate-o!', '#c04a3a'); if (K.Audio) K.Audio.zgroan(1, true); break; } }
    }
    // zumbis arrombando portas/barricadas
    tickT -= dt; hordeCd -= dt;
    if (tickT <= 0) {
      tickT = .5;
      for (const z of G.zs) {
        if (z.dead || z.state !== 'chase') continue; const d = Math.hypot(z.x - P.x, z.y - P.y); if (d > 28 || d < 1.2) continue;
        const fx = Math.floor(z.x + Math.cos(z.face) * .9), fy = Math.floor(z.y + Math.sin(z.face) * .9), i = fy * W.N + fx, o = W.obj[i];
        const lk = o === O.DOORC && W.lock && W.lock.has(i);
        if (lk || o === O.BARR) {
          const hp = (W.lockhp.get(i) || 0) + .5; W.lockhp.set(i, hp); G.noise(fx, fy, 22, 'bash'); if (K.Audio && d < 30) K.Audio.door(d);
          if (hp > (lk ? 5 : 9)) { W.lockhp.delete(i); if (lk) { W.lock.delete(i); W.obj[i] = O.DOORO; } else W.obj[i] = 0; if (d < 14) G.msg('Um zumbi arrombou ' + (lk ? 'a porta!' : 'a barricada!'), '#c04a3a'); }
        }
      }
    }
    baseUpdate(dt);
  };

  // ---------- hordas dinâmicas ----------
  G.noise = function (x, y, r, src) {
    baseNoise(x, y, r, src);
    if (!G.running || hordeCd > 0 || r < 60 || (src !== 'scream' && src !== 'alarm' && src !== 'crash' && src !== 'boom')) return;
    const P = G.P, W = G.W; if (Math.hypot(x - P.x, y - P.y) > 95 || G.zs.length > 200) return;
    hordeCd = 110 + rnd() * 60; const n = Math.max(3, Math.round((10 + Math.floor(rnd() * 24)) * Math.min(1, G.dens))); let made = 0;
    const base = rnd() * 6.28;
    for (let k = 0; k < n * 3 && made < n; k++) {
      const a = base + (rnd() - .5) * 1.8, d = 36 + rnd() * 30, zx = x + Math.cos(a) * d, zy = y + Math.sin(a) * d, ix = Math.floor(zx), iy = Math.floor(zy);
      if (!W.inb(ix, iy) || W.solid(ix, iy) || W.ter[iy * W.N + ix] <= 1) continue;
      const sp = { x: zx, y: zy, kind: 'civ', sleep: false, alive: true, cd: 90, bid: 0, dyn: true }; W.zsp.push(sp);
      const z = G.makeZ(sp); z.sleep = false; z.state = 'alert'; z.tx = x + (rnd() - .5) * 4; z.ty = y + (rnd() - .5) * 4; z.path = null; G.zs.push(z); made++;
    }
    if (made > 4) G.msg('Barulho alto! Você ouve uma horda se aproximando...', '#c04a3a');
  };

  // ---------- início / salvar ----------
  G.start = function () {
    K.FL = { f: 0, b: 0 }; hordeCd = 90; tickT = 0;
    baseStart.apply(G, arguments);
    const W = G.W, P = G.P; P.floor = 0; P.grab = null; G.grabCd = 0; W.lockhp = new Map();
    for (const b of W.blds) if (b && b.w >= 8 && b.h >= 8 && b.H >= 40 && b.door) { try { gen(b); } catch (e) { b.nfl = 1; console.error('floor gen', b.id, e); } }
    lockDoors();
  };
  if (K.Save) {
    const bs = K.Save.save;
    K.Save.save = function () {
      const P = G.P, W = G.W;
      if (K.FL.f && K.FL.b) { const b = W.blds[K.FL.b]; swap(b, 0); }
      return bs.apply(K.Save, arguments);
    };
  }
})(window.KZ);
