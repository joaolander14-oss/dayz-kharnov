'use strict';
// v8: construção de bases — catálogo de 130 peças, menu [B], ghost verde/vermelho, cadeados (chave/código),
// bandeira de base (limite 2) + decaimento, raid (golpe forte, serra, explosivos), torres, armadilhas
(function (K) {
  const G = K.G, O = K.O, rnd = Math.random, I = K.ITEMS;
  O.BUILD = 34; O.BUILDF = 35; K.SOLID[34] = 1; K.SOLID[35] = 0; K.OPQ[34] = 0; K.OPQ[35] = 0;

  // ---------- materiais novos ----------
  function add(id, name, cat, o) { o = o || {}; o.id = id; o.name = name; o.cat = cat; o.sz = o.sz || [1, 1]; if (o.w == null) o.w = .3; o.stack = o.stack || 1; o.col = o.col || '#8a8680'; if (o.loot == null) o.loot = 1; o.tier = o.tier || 1; I[id] = o; return o; }
  add('sheet', 'Chapa de metal', 'mat', { col: '#8a9298', w: 2, sz: [2, 2], stack: 2, loot: .7 });
  add('brick', 'Tijolo', 'mat', { col: '#8a4a32', w: 1.5, stack: 8, loot: .7 });
  add('cement', 'Saco de cimento', 'mat', { col: '#9a9890', w: 4, sz: [2, 2], stack: 3, loot: .5 });
  add('stone', 'Pedra', 'mat', { col: '#7a7a78', w: 1.5, stack: 6, loot: .2 });
  add('glass', 'Vidro', 'mat', { col: '#a8d0d6', w: .8, stack: 4, loot: .6 });
  add('sandb', 'Saco de areia', 'mat', { col: '#a89968', w: 2, stack: 6, loot: .4, tier: 2 });
  add('barbed', 'Rolo de arame farpado', 'mat', { col: '#6a6a6e', w: 1.5, stack: 3, loot: .4, tier: 2 });
  add('plk', 'Cadeado com chave', 'tool', { col: '#c8a24a', w: .3, loot: .5 });
  add('plc', 'Cadeado de código', 'tool', { col: '#c8c8c8', w: .3, loot: .3, tier: 2 });
  add('pkey', 'Chave de cadeado', 'tool', { col: '#c8a24a', w: .05, loot: 0 });
  K.RECIPES.unshift({ a: 'scrap', b: 'hammer', na: 3, out: [['sheet', 1]], keepB: 1, msg: 'Você bateu a sucata em uma chapa.' },
    { a: 'scrap', b: 'wire', na: 2, nb: 1, out: [['plk', 1]], msg: 'Cadeado improvisado.' },
    { a: 'plk', b: 'tape', na: 1, nb: 1, out: [['plc', 1]], msg: 'Cadeado de código montado.' },
    { a: 'rags', b: 'stone', na: 2, nb: 1, out: [['sandb', 1]], msg: 'Saco de areia improvisado.' },
    { a: 'wire', b: 'scrap', na: 3, nb: 1, out: [['barbed', 1]], msg: 'Arame farpado improvisado.' });
  K.buildPools();

  // ---------- catálogo ----------
  const PC = K.PIECES = [], PD = K.PDEF = {};
  const parse = s => (s || '').split(' ').filter(Boolean).map(t => { const m = /^([a-z]+)(\d+)$/.exec(t); return [m[1], +m[2]]; });
  function def(o) { o.cost = parse(o.cost); o.hp = o.hp || 80; PC.push(o); PD[o.id] = o; return o; }
  // paredes: material × variante
  const MATS = [
    ['wood', 'madeira', '#8a6a40', 'wood', 90, 'plank3 nails4'], ['plank', 'tábuas reforçadas', '#a07a45', 'wood', 120, 'plank5 nails8'], ['log', 'toras', '#5a4028', 'wood', 200, 'log2 rope1'],
    ['sheet', 'chapa de metal', '#8a9298', 'tin', 260, 'sheet2 nails3'], ['corr', 'chapa ondulada', '#a08a70', 'tin', 160, 'sheet1 scrap2'], ['brick', 'tijolo', '#8a4a32', 'brick', 320, 'brick6 cement1'],
    ['conc', 'concreto', '#9a9890', 'panel', 480, 'cement3 stone2'], ['stone', 'pedra', '#7a7a78', 'stone', 380, 'stone6'], ['sand', 'sacos de areia', '#a89968', 'plain', 140, 'sandb4']];
  const half = c => c.map(([i, n]) => i + Math.max(1, Math.ceil(n / 2))).join(' ');
  const full = c => c;
  for (const [k, n, c, pat, hp, cost] of MATS) {
    const mat = { c, pat }, cc = parse(cost), cs = cc.map(([i, q]) => i + q).join(' ');
    def({ id: 'w_' + k, n: 'Parede de ' + n, cat: 'Paredes', kind: 'wall', mat, H: 34, hp, cost: cs, dur: 5 });
    def({ id: 'l_' + k, n: 'Muro baixo de ' + n, cat: 'Paredes', kind: 'wall', mat, H: 14, hp: hp * .6, cost: half(cc), dur: 3 });
    def({ id: 'n_' + k, n: 'Janela / seteira de ' + n, cat: 'Paredes', kind: 'win', mat, H: 34, hp: hp * .6, cost: half(cc) + (k === 'sand' || k === 'stone' ? '' : ' glass1'), dur: 4 });
    def({ id: 'd_' + k, n: 'Porta de ' + n, cat: 'Paredes', kind: 'door', mat, H: 34, hp: hp * .7, cost: half(cc) + ' nails2', lockable: 1, dur: 4 });
  }
  // [id, nome, cat, custo, forma, cor, altura, extra]
  const L = (id, n, cat, cost, sh, c, H, x) => def(Object.assign({ id, n, cat, cost, sh, c, H, kind: 'obj' }, x || {}));
  // pisos
  const FL = 'Pisos';
  L('fl_wood', 'Piso de madeira', FL, 'plank2 nails2', 'flat', '#8a6a40', 0, { pass: 1, hp: 40 }); L('fl_plank', 'Piso de tábuas largas', FL, 'plank3 nails4', 'flat', '#a07a45', 0, { pass: 1, hp: 50 });
  L('fl_conc', 'Piso de concreto', FL, 'cement1', 'flat', '#8a8a86', 0, { pass: 1, hp: 120 }); L('fl_tile', 'Piso de azulejo', FL, 'brick1 cement1', 'flat', '#cfd8d8', 0, { pass: 1, hp: 80 });
  L('fl_carpr', 'Tapete vermelho', FL, 'rags4', 'flat', '#8e3b30', 0, { pass: 1, hp: 20 }); L('fl_carpb', 'Tapete azul', FL, 'rags4', 'flat', '#3a5a8a', 0, { pass: 1, hp: 20 });
  L('fl_grate', 'Grade metálica', FL, 'sheet1', 'flat', '#5a6168', 0, { pass: 1, hp: 90 }); L('fl_gravel', 'Cascalho', FL, 'stone1', 'flat', '#8a8680', 0, { pass: 1, hp: 30 });
  L('fl_path', 'Caminho de pedra', FL, 'stone2', 'flat', '#7a7a78', 0, { pass: 1, hp: 60 }); L('fl_dirt', 'Caminho de terra batida', FL, 'stick1', 'flat', '#6a5a40', 0, { pass: 1, hp: 20 });
  L('fl_brick', 'Pavimento de tijolo', FL, 'brick2', 'flat', '#8a4a32', 0, { pass: 1, hp: 90 }); L('fl_hay', 'Palha', FL, 'stick2 rags1', 'flat', '#c9a24a', 0, { pass: 1, hp: 15 });
  L('fl_pelt', 'Tapete de pele', FL, 'pelt1', 'flat', '#8a6a48', 0, { pass: 1, hp: 20 });
  // mobília
  const FU = 'Mobília';
  L('wbench', 'Bancada de trabalho', FU, 'plank4 nails6', 'box', '#8a6a40', 14, { a: .42, hp: 100 }); L('wbench2', 'Bancada de metal', FU, 'sheet2 plank2 nails6', 'box', '#8a9298', 14, { a: .42, hp: 180 });
  L('table', 'Mesa', FU, 'plank3 nails4', 'box', '#a07a45', 10, { a: .4, hp: 70 }); L('ltable', 'Mesa longa', FU, 'plank5 nails8', 'box', '#a07a45', 10, { a: .48, hp: 90 });
  L('bench', 'Banco', FU, 'plank2 nails2', 'box', '#8a6a40', 6, { a: .38, hp: 50 }); L('chair', 'Cadeira', FU, 'plank1 nails2', 'box', '#8a6a40', 8, { a: .26, hp: 40 });
  L('stool', 'Banquinho', FU, 'stick3 rope1', 'box', '#7a5a30', 6, { a: .2, hp: 30 }); L('shelf2', 'Estante', FU, 'plank4 nails6', 'box', '#8a6a40', 26, { a: .4, hp: 90 });
  L('bookc', 'Estante de livros', FU, 'plank5 nails8', 'box', '#6a4a30', 30, { a: .42, hp: 100 }); L('couch', 'Sofá', FU, 'plank3 rags6 nails4', 'box', '#6a4a40', 10, { a: .46, hp: 70 });
  L('armch', 'Poltrona', FU, 'plank2 rags4', 'box', '#8a4a40', 10, { a: .34, hp: 60 }); L('bed', 'Cama', FU, 'plank4 rags6 nails4', 'bed', '#d8d0b8', 8, { a: .42, fn: 'bed', hp: 80 });
  L('bed2', 'Cama de casal', FU, 'plank6 rags10 nails6', 'bed', '#c8c0e0', 8, { a: .48, fn: 'bed', hp: 100 }); L('cot', 'Catre', FU, 'stick6 rope2 rags2', 'bed', '#a89968', 6, { a: .36, fn: 'bed', hp: 40 });
  L('hammock', 'Rede', FU, 'rope4 rags4', 'bed', '#c04a3a', 5, { a: .4, fn: 'bed', hp: 30 }); L('desk2', 'Escrivaninha', FU, 'plank4 nails6', 'box', '#7a5a30', 14, { a: .42, hp: 80 });
  L('sink', 'Pia', FU, 'sheet1 scrap2', 'box', '#cfd8d8', 14, { a: .3, hp: 80 }); L('tub', 'Banheira', FU, 'sheet4 scrap2', 'box', '#e6e0d0', 10, { a: .46, hp: 120 });
  L('toilet', 'Vaso sanitário', FU, 'stone2 cement1', 'box', '#e6e0d0', 10, { a: .24, hp: 70 }); L('stove', 'Fogão a lenha', FU, 'sheet2 brick2', 'box', '#3a3a3e', 18, { a: .34, fn: 'fire', hp: 160 });
  L('mirror', 'Espelho de pé', FU, 'glass2 plank1', 'post', '#a8d0d6', 24, { hp: 30 }); L('tv', 'Televisão velha', FU, 'scrap3 glass1', 'box', '#2a2e38', 16, { a: .26, hp: 40 });
  L('dummy', 'Manequim', FU, 'stick4 rags3', 'post', '#c8bca0', 26, { hp: 30 }); L('forge', 'Forja', FU, 'brick6 sheet1 stone2', 'box', '#5a3a30', 18, { a: .4, fn: 'fire', hp: 250 });
  L('anvil', 'Bigorna', FU, 'scrap6', 'box', '#4a4e54', 10, { a: .26, hp: 200 }); L('loom', 'Tear', FU, 'plank4 rope2 stick4', 'box', '#8a6a40', 20, { a: .36, hp: 60 });
  // armazenamento
  const ST = 'Armazém';
  const S = (id, n, cost, c, H, cap, x) => L(id, n, ST, cost, 'box', c, H, Object.assign({ a: .38, fn: 'storage', cap, hp: 110 }, x || {}));
  S('crate_s', 'Caixote', 'plank3 nails6', '#a07a45', 16, [7, 5]); S('chest', 'Baú', 'plank4 nails6 scrap1', '#7a5a30', 14, [8, 5]); S('locker_s', 'Armário de aço', 'sheet3 nails4', '#7a8a70', 28, [5, 6], { hp: 220 });
  S('safe', 'Cofre', 'sheet4 cement2 plk1', '#4a4e54', 18, [4, 4], { hp: 600 }); S('barrel_s', 'Barril de armazenamento', 'plank4 wire1', '#6a4a30', 18, [4, 5], { sh: 'round' });
  S('shed', 'Depósito', 'plank8 nails12 sheet2', '#8a7a5a', 30, [10, 6], { a: .48, hp: 200 }); S('ward_s', 'Guarda-roupa', 'plank6 nails8', '#6a4a30', 32, [6, 6]);
  S('pantry', 'Despensa', 'plank5 nails6', '#8a6a40', 28, [6, 5]); S('rack', 'Arsenal', 'plank4 sheet1 nails6', '#4a5a38', 28, [8, 4], { hp: 160 });
  S('cooler', 'Caixa térmica', 'sheet1 rags2', '#3a6a9a', 10, [5, 3], { a: .3 }); S('toolbox', 'Caixa de ferramentas', 'sheet1 nails2', '#c04a3a', 8, [5, 3], { a: .26 });
  S('ammobox', 'Caixa de munição', 'sheet2 nails2', '#4a5a38', 8, [6, 3], { a: .26 }); S('bigtent', 'Barraca grande', 'rags10 stick8 rope4', '#6a7a4a', 24, [10, 7], { sh: 'tent', a: .5, hp: 70 });
  // utilidades
  const UT = 'Utilidades';
  L('campf', 'Fogueira', UT, 'stick6', 'fire', '#3a3a3e', 3, { fn: 'fire', free: 1, pass: 1, hp: 30 }); L('firepit', 'Fogueira de pedras', UT, 'stone6 stick4', 'fire', '#6a6a68', 5, { fn: 'fire', free: 1, pass: 1, hp: 60 });
  L('brazier', 'Braseiro', UT, 'sheet1 scrap2', 'fire', '#5a3a30', 12, { fn: 'fire', hp: 80 }); L('firebarrel', 'Barril de fogo', UT, 'scrap4 stick3', 'round', '#4a3a30', 18, { fn: 'fire', hp: 90 });
  L('torch', 'Tocha de chão', UT, 'stick2 rags1', 'post', '#7a5a30', 24, { fn: 'fire', small: 1, free: 1, hp: 20 }); L('lantp', 'Poste de lampião', UT, 'scrap3 wire1', 'post', '#3a3a3e', 34, { head: '#f0d880', hp: 50 });
  L('lamppost', 'Poste de luz', UT, 'scrap5 wire2', 'post', '#4a4e54', 44, { head: '#f0e8b0', hp: 60 }); L('flood', 'Holofote', UT, 'scrap4 glass1', 'post', '#5a6168', 38, { head: '#ffffe0', hp: 50 });
  L('rainc', 'Coletor de chuva', UT, 'sheet1 wire1', 'round', '#6a8aa0', 14, { fn: 'water', hp: 60 }); L('wbarrel', 'Barril de água', UT, 'plank4 wire2', 'round', '#4a6a8a', 20, { fn: 'water', hp: 80 });
  L('smoker', 'Defumador', UT, 'plank4 sheet1', 'box', '#5a4030', 30, { a: .32, hp: 80 }); L('drying', 'Secador de carne', UT, 'stick6 rope3', 'post', '#7a5a30', 28, { hp: 40 });
  L('compost', 'Composteira', UT, 'plank4 nails4', 'box', '#5a4a2a', 12, { a: .38, hp: 60 }); L('hive', 'Colmeia', UT, 'plank3 nails3', 'box', '#d9b43a', 16, { a: .24, hp: 40 });
  L('coop', 'Galinheiro', UT, 'plank5 nails8 wire2', 'box', '#a07a45', 22, { a: .42, hp: 90 }); L('scare', 'Espantalho', UT, 'stick4 rags4', 'post', '#a89968', 34, { free: 1, hp: 25 });
  L('sign', 'Placa', UT, 'plank1 nails1', 'post', '#a07a45', 22, { free: 1, head: '#d8c898', hp: 25 }); L('flag', 'Bandeira de base', UT, 'rags2 stick1', 'post', '#7a5a30', 44, { fn: 'flag', head: '#c04a3a', free: 1, hp: 80 });
  L('mailbox', 'Caixa de correio', UT, 'sheet1', 'post', '#3a5a8a', 18, { head: '#3a5a8a', hp: 30 }); L('radiot', 'Mesa de rádio', UT, 'plank3 scrap3 wire2', 'box', '#4a5a38', 14, { a: .4, hp: 70 });
  L('gen', 'Gerador (decorativo)', UT, 'scrap8 sheet2', 'box', '#d9722e', 16, { a: .36, hp: 120 }); L('solar', 'Painel solar', UT, 'glass2 scrap4 wire2', 'box', '#2a3a6a', 8, { a: .44, hp: 60 });
  L('antenna', 'Antena', UT, 'scrap6 wire3', 'post', '#8a8e94', 56, { hp: 60 });
  // defesa
  const DF = 'Defesa';
  L('barbc', 'Rolo de arame farpado', DF, 'barbed2', 'coil', '#8a8e94', 4, { trap: 'barb', pass: 1, hp: 80 }); L('spikes', 'Armadilha de estacas', DF, 'stick6 rope1', 'spike', '#7a5a30', 6, { trap: 'spike', pass: 1, hp: 60 });
  L('pitt', 'Fosso armadilha', DF, 'stick4 rags2', 'flat', '#2a1e18', 0, { trap: 'pit', pass: 1, hp: 30 }); L('tripw', 'Alarme de fio', DF, 'wire2 scrap1', 'coil', '#c8c8c8', 3, { trap: 'alarm', pass: 1, free: 1, hp: 15 });
  L('tankt', 'Ouriço anti-tanque', DF, 'scrap8 sheet2', 'hedge', '#4a4e54', 16, { hp: 400 }); L('sandw', 'Pilha de sacos de areia', DF, 'sandb3', 'box', '#a89968', 12, { a: .42, hp: 140 });
  L('frise', 'Cavalo de frisa', DF, 'stick8 barbed2', 'hedge', '#7a5a30', 14, { hp: 100 }); L('snipern', 'Ninho de atirador', DF, 'plank6 sandb4 nails8', 'box', '#8a7a5a', 20, { a: .46, hp: 220 });
  L('mgnest', 'Posto de metralhadora', DF, 'sandb6 sheet2', 'box', '#7a7a60', 16, { a: .46, hp: 300 }); L('bell', 'Sino de alarme', DF, 'scrap3 rope1', 'post', '#c8a24a', 30, { fn: 'bell', head: '#c8a24a', hp: 40 });
  L('shield', 'Barreira de chapa', DF, 'sheet2 stick2', 'box', '#8a9298', 24, { a: .46, hp: 200 }); L('stakes', 'Estacas de madeira', DF, 'stick10', 'spike', '#7a5a30', 18, { hp: 70, solid: 1 });
  // elevados
  const EV = 'Elevados';
  L('tower', 'Torre de vigia', EV, 'log6 plank8 nails14 rope2', 'tower', '#6a4a30', 56, { fn: 'tower', hp: 350, dur: 9 }); L('treeh', 'Casa na árvore', EV, 'plank10 nails16 rope3', 'tower', '#8a6a40', 44, { fn: 'tower', needTree: 1, hp: 250, dur: 9 });
  L('plat', 'Plataforma elevada', EV, 'plank6 nails8', 'tower', '#a07a45', 30, { fn: 'tower', hp: 180, dur: 6 }); L('mirante', 'Mirante de toras', EV, 'log4 plank4 nails10', 'tower', '#5a4028', 44, { fn: 'tower', hp: 280, dur: 8 });
  // cercas e portões
  const CE = 'Cercas';
  L('f_wire', 'Cerca de arame', CE, 'wire2 stick2', 'fence', '#8a8e94', 0, { obj: O.FENCE, hp: 50 }); L('f_wood', 'Cerca de madeira', CE, 'plank2 nails2', 'fence', '#a07a45', 0, { obj: O.FENCE, hp: 70 });
  L('f_pick', 'Cerca de estacas', CE, 'stick4 rope1', 'fence', '#7a5a30', 0, { obj: O.FENCE, hp: 45 }); L('f_chain', 'Alambrado', CE, 'wire4 scrap2', 'fence', '#8a8e94', 0, { obj: O.FENCE, hp: 90 });
  L('f_barb', 'Cerca de arame farpado', CE, 'barbed2 stick2', 'fence', '#6a6a6e', 0, { obj: O.FENCE, hp: 80 });
  def({ id: 'g_wood', n: 'Portão de madeira', cat: CE, kind: 'door', mat: { c: '#7a5a30', pat: 'wood' }, H: 24, hp: 120, cost: 'plank4 nails6', lockable: 1 });
  def({ id: 'g_metal', n: 'Portão de metal', cat: CE, kind: 'door', mat: { c: '#8a9298', pat: 'tin' }, H: 24, hp: 300, cost: 'sheet3 nails4', lockable: 1 });
  def({ id: 'g_chain', n: 'Portão de alambrado', cat: CE, kind: 'door', mat: { c: '#a3adb3', pat: 'tin' }, H: 22, hp: 150, cost: 'wire4 scrap3', lockable: 1 });
  K.CATS = ['Paredes', 'Pisos', 'Mobília', 'Armazém', 'Utilidades', 'Defesa', 'Elevados', 'Cercas'];
  for (const p of PC) if (p.fn === 'storage') K.CT['pc_' + p.id] = [p.n, p.cap[0], p.cap[1]];

  // ---------- estado ----------
  G.bp = new Map(); G.bases = []; let bpid = 1;
  const idx = (x, y) => y * G.W.N + x;
  const have = (def) => def.cost.every(([id, n]) => K.countItem(G.P, it => it.id === id) >= n);
  const baseAt = (x, y) => G.bases.find(b => Math.hypot(b.x - x, b.y - y) <= b.r);
  const TREES = [1, 2, 3, 8, 6];
  function why(d, x, y) {
    const P = G.P, W = G.W; if (!W.inb(x, y)) return 'Fora do mapa';
    const i = idx(x, y); if (W.ter[i] <= 1) return 'Não dá para construir na água';
    if (W.obj[i]) return 'Ocupado'; if (Math.hypot(x + .5 - P.x, y + .5 - P.y) > 5.5) return 'Muito longe';
    if (!d.pass && d.kind !== 'door' && Math.hypot(x + .5 - P.x, y + .5 - P.y) < .8) return 'Você está no caminho';
    if (!d.pass) for (const z of G.zs) if (!z.dead && Math.floor(z.x) === x && Math.floor(z.y) === y) return 'Zumbi no local';
    if (d.id === 'flag') { if (G.bases.length >= 2) return 'Limite de 2 bases atingido'; if (G.bases.some(b => Math.hypot(b.x - x, b.y - y) < 22)) return 'Perto demais de outra base'; }
    else if (!d.free && !baseAt(x, y)) return 'Fora de uma base (use a Bandeira de base)';
    if (d.needTree) { let ok = false; for (let yy = y - 2; yy <= y + 2 && !ok; yy++) for (let xx = x - 2; xx <= x + 2; xx++) if (W.inb(xx, yy) && TREES.indexOf(W.obj[idx(xx, yy)]) >= 0) { ok = true; break; } if (!ok) return 'Precisa estar perto de uma árvore'; }
    if (!have(d)) return 'Faltam materiais';
    return null;
  }
  K.canPlace = (d, x, y) => why(d, x, y);

  // ---------- criação / remoção ----------
  function lightFire(p) { p.fire = { x: p.x + .5, y: p.y + .5, fuel: PD[p.d].small ? 500 : 1200, obj: false, piece: p }; G.fires.push(p.fire); }
  G.addPiece = function (did, x, y, o) {
    const d = PD[did], W = G.W, i = idx(x, y); if (!d) return null; o = o || {};
    const p = { id: bpid++, d: did, x, y, hp: o.hp != null ? o.hp : d.hp, base: 0, lock: o.lock || null };
    const b = baseAt(x, y); if (!d.free && b) p.base = b.id;
    if (d.kind === 'wall' || d.kind === 'win' || d.kind === 'door') {
      W.wallBlock(x, y, 1, 1, d.mat, d.H); W.obj[i] = d.kind === 'win' ? O.WIN : d.kind === 'door' ? O.DOORC : O.WALL;
      if (d.kind === 'door' && p.lock) W.lock.add(i);
    } else if (d.obj) W.obj[i] = d.obj;
    else W.obj[i] = (d.pass && !d.solid) ? O.BUILDF : O.BUILD;
    G.bp.set(i, p);
    if (d.fn === 'storage') { p.cont = { id: -1, x, y, type: 'pc_' + d.id, kind: 'player', tier: 1, bid: 0, keep: true, t: G.t, grid: new K.Grid(d.cap[0], d.cap[1]), dir: 0 }; if (o.grid) { p.cont.grid.items = o.grid; } }
    if (d.fn === 'fire' && !o.noFire) lightFire(p);
    if (d.fn === 'flag' && !o.restore) { G.bases.push({ id: o.baseId || p.id, x: x + .5, y: y + .5, r: 14, vT: o.vT != null ? o.vT : G.T.tot, limit: o.limit || (7 + rnd() * 7) * 1440, pid: p.id }); p.base = o.baseId || p.id; }
    return p;
  };
  function removePiece(p, refund, why2) {
    const W = G.W, i = idx(p.x, p.y), d = PD[p.d]; if (G.bp.get(i) !== p) return;
    W.obj[i] = 0; W.wm[i] = 0; W.wh[i] = 0; G.bp.delete(i); W.lock.delete(i);
    if (p.fire) { const k = G.fires.indexOf(p.fire); if (k >= 0) G.fires.splice(k, 1); }
    if (p.cont) for (const it of p.cont.grid.items) G.gi.push({ x: p.x + .5 + (rnd() - .5), y: p.y + .5 + (rnd() - .5), it, t: G.t });
    if (refund) for (const [id, n] of d.cost) { const q = Math.floor(n * refund); if (q > 0) G.gi.push({ x: p.x + .5 + (rnd() - .5) * .6, y: p.y + .5 + (rnd() - .5) * .6, it: K.item(id, I[id].stack > 1 ? Math.min(q, I[id].stack) : 1), t: G.t }); }
    if (d.fn === 'flag') { const b = G.bases.findIndex(b => b.pid === p.id); if (b >= 0) { const bid = G.bases[b].id; G.bases.splice(b, 1); for (const q of [...G.bp.values()]) if (q.base === bid && q !== p) removePiece(q, .3); } }
  }
  G.bpHit = function (p, dmg, src) {
    if (!p) return; p.hp -= dmg; G.fxSpark(p.x + .5, p.y + .5, '#c8b890', 3); if (K.Audio) K.Audio.door(Math.hypot(p.x - G.P.x, p.y - G.P.y));
    if (p.hp <= 0) { if (Math.hypot(p.x - G.P.x, p.y - G.P.y) < 30) G.msg(PD[p.d].n + ' destruída' + (src ? ' (' + src + ')' : '') + '.', '#c04a3a'); G.noise(p.x, p.y, 25, 'crash'); removePiece(p, 0); }
  };

  // ---------- construir ----------
  function place(d, x, y) {
    const P = G.P, e = why(d, x, y); if (e) { G.msg(e + '.', '#c04a3a'); return; }
    const dur = d.dur || Math.min(8, 2 + d.cost.reduce((s, c) => s + c[1], 0) * .25);
    P.placing = null;
    G.act('Construindo ' + d.n + '...', dur, () => {
      const e2 = why(d, x, y); if (e2) { G.msg(e2 + '.', '#c04a3a'); return; }
      for (const [id, n] of d.cost) K.takeItem(P, it => it.id === id, n);
      const p = G.addPiece(d.id, x, y); G.noise(x, y, 18, 'melee'); if (K.Audio) K.Audio.thump();
      if (d.fn === 'flag') G.msg('Base ' + G.bases.length + '/2 reivindicada. Construa dentro de 14 tiles. Sem visitar por 7–14 dias, ela desmorona.', '#d8c898');
      K.UI.refresh(); if (K.build) K.build.again = d;
      P.placing = { bp: true, d };
    }, false);
  }
  const bDoPlace = G.doPlace;
  G.doPlace = function () {
    const P = G.P; if (!P.placing || !P.placing.bp) return bDoPlace.apply(G, arguments); if (P.act) return;
    const m = G.mouseWorld(), tx = Math.floor(m.x), ty = Math.floor(m.y), d = P.placing.d, k = K.inp.keys;
    if (k.ShiftLeft || k.ShiftRight) { // Shift+clique: marca um canto; Shift+clique no outro canto preenche o retângulo/linha
      if (!mb.anchor) { mb.anchor = [tx, ty]; G.msg('Canto marcado. Shift+clique no canto oposto para preencher (linha ou área).', '#d8c898'); return; }
      const [ax, ay] = mb.anchor; mb.anchor = null; const x0 = Math.min(ax, tx), x1 = Math.max(ax, tx), y0 = Math.min(ay, ty), y1 = Math.max(ay, ty);
      if ((x1 - x0 + 1) * (y1 - y0 + 1) > 400) { G.msg('Área grande demais (máx. 400 peças).', '#c04a3a'); return; }
      mb.q.length = 0; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) mb.q.push([x, y]); mb.d = d; mb.t = 0; mb.n = mb.q.length;
      G.msg('Construindo ' + mb.q.length + ' peças em sequência (ESC cancela). Chegue perto para continuar.', '#d8c898'); return;
    }
    mb.d = d; mb.last = tx + ',' + ty; place(d, tx, ty);
  };
  // construção em série: arrastar o mouse pinta peças; fila processa uma por vez
  const mb = { q: [], d: null, last: null, anchor: null, t: 0, n: 0, paint: false };
  K.mbuild = mb;
  function pump(dt) {
    const P = G.P; if (!P || !P.alive) return;
    if (!P.placing && !mb.q.length) { mb.anchor = null; }
    if (P.placing && P.placing.bp && K.inp.down[0]) { mb.paint = true; mb.d = P.placing.d; } if (!K.inp.down[0]) mb.paint = false;
    if (mb.paint && K.inp.down[0] && !(K.inp.keys.ShiftLeft || K.inp.keys.ShiftRight)) {
      const m = G.mouseWorld(), key = Math.floor(m.x) + ',' + Math.floor(m.y);
      if (key !== mb.last) { mb.last = key;  if (!mb.q.some(q => q[0] === Math.floor(m.x) && q[1] === Math.floor(m.y))) mb.q.push([Math.floor(m.x), Math.floor(m.y)]); }
    } else if (!K.inp.down[0]) mb.last = null;
    if (!mb.q.length || P.act || !mb.d) { if (!mb.q.length) mb.t = 0; return; }
    mb.t += dt; if (mb.t > 40) { mb.q.length = 0; mb.t = 0; G.msg('Fila de construção cancelada (inatividade).', '#a89968'); return; }
    for (let tries = mb.q.length; tries > 0; tries--) {
      const [x, y] = mb.q.shift(), e = why(mb.d, x, y);
      if (!e) { P.placing = { bp: true, d: mb.d }; mb.t = 0; place(mb.d, x, y); return; }
      if (e === 'Muito longe') { mb.q.push([x, y]); continue; }
      if (e === 'Faltam materiais') { mb.q.length = 0; G.msg('Faltam materiais — fila encerrada.', '#c04a3a'); return; }
      // ocupado / no caminho / fora de base: pula a peça
    }
  }

  // ---------- desenho ----------
  const cache = {};
  function isoBox(ctx, sx, sy, a, z0, z1, c) {
    const A = [0, -16 * a], B = [32 * a, 0], C = [0, 16 * a], D = [-32 * a, 0], P2 = (p, z) => [sx + p[0], sy + p[1] - z];
    const poly = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); };
    poly([P2(D, z0), P2(C, z0), P2(C, z1), P2(D, z1)], K.shade(c, .72)); poly([P2(C, z0), P2(B, z0), P2(B, z1), P2(C, z1)], K.shade(c, .55)); poly([P2(A, z1), P2(B, z1), P2(C, z1), P2(D, z1)], K.shade(c, 1.1));
    ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1; ctx.beginPath(); [D, C, B].forEach((p, k) => { const q = P2(p, z1); k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke();
  }
  K.drawPiece = function (ctx, sx, sy, p, t, ghost) {
    const d = PD[typeof p === 'string' ? p : p.d]; if (!d) return; t = t || 0; const c = d.c || '#8a6a40', H = d.H || 10, a = d.a || .4, sh = d.sh;
    if (sh === 'flat') { const w = 16, h = 8; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(sx, sy - h); ctx.lineTo(sx + w, sy); ctx.lineTo(sx, sy + h); ctx.lineTo(sx - w, sy); ctx.closePath(); ctx.fill(); ctx.strokeStyle = K.shade(c, .7); ctx.stroke(); ctx.strokeStyle = K.shade(c, .85); ctx.beginPath(); ctx.moveTo(sx - 8, sy - 4); ctx.lineTo(sx + 8, sy + 4); ctx.moveTo(sx + 8, sy - 4); ctx.lineTo(sx - 8, sy + 4); ctx.stroke(); }
    else if (sh === 'box') isoBox(ctx, sx, sy, a, 0, H, c);
    else if (sh === 'bed') { isoBox(ctx, sx, sy, a, 0, H * .6, '#6a4a30'); isoBox(ctx, sx, sy, a * .9, H * .6, H, c); ctx.fillStyle = '#f0ece0'; ctx.fillRect(sx - 6, sy - H - 4, 7, 3); }
    else if (sh === 'round') { ctx.fillStyle = K.shade(c, .7); ctx.fillRect(sx - 7, sy - H, 14, H); ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(sx, sy - H, 7, 3.5, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.strokeRect(sx - 7.5, sy - H, 15, H); if (d.fn === 'water') { ctx.fillStyle = '#6fa4ae'; ctx.beginPath(); ctx.ellipse(sx, sy - H, 5, 2.4, 0, 0, 6.3); ctx.fill(); } }
    else if (sh === 'post') { ctx.fillStyle = c; ctx.fillRect(sx - 1, sy - H, 3, H); ctx.fillStyle = d.head || K.shade(c, 1.2); ctx.fillRect(sx - 4, sy - H - 3, 8, 6); if (d.id === 'flag') { ctx.fillStyle = d.head; ctx.fillRect(sx + 1, sy - H, 12, 8); } ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(sx - 3, sy - 1, 6, 2); }
    else if (sh === 'coil') { ctx.strokeStyle = c; ctx.lineWidth = 1; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(sx - 12, sy - 3 + k * 2); for (let q = 0; q < 6; q++) ctx.lineTo(sx - 12 + q * 5 + 2.5, sy - 3 + k * 2 + (q % 2 ? 3 : -3)); ctx.stroke(); } }
    else if (sh === 'spike') { ctx.fillStyle = c; for (let k = 0; k < 6; k++) { const bx = sx - 10 + (k % 3) * 9 + (k > 2 ? 4 : 0), by = sy - 3 + (k > 2 ? 4 : 0); ctx.beginPath(); ctx.moveTo(bx - 2, by); ctx.lineTo(bx, by - Math.max(6, H)); ctx.lineTo(bx + 2, by); ctx.fill(); } }
    else if (sh === 'hedge') { ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx - 9, sy + 2); ctx.lineTo(sx + 9, sy - H + 2); ctx.moveTo(sx + 9, sy + 2); ctx.lineTo(sx - 9, sy - H + 2); ctx.moveTo(sx, sy + 4); ctx.lineTo(sx, sy - H); ctx.stroke(); ctx.lineWidth = 1; }
    else if (sh === 'fire') { ctx.fillStyle = '#2a2420'; ctx.beginPath(); ctx.ellipse(sx, sy, 10, 5, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = c; for (let k = 0; k < 7; k++) { const an = k * .9; ctx.fillRect(sx + Math.cos(an) * 9 - 2, sy + Math.sin(an) * 4.5 - 2, 4, 3); } const lit = !p.fire || G.fires.indexOf(p.fire) >= 0; if (!lit && p.fire !== undefined) { ctx.fillStyle = '#1a1612'; ctx.fillRect(sx - 4, sy - 2, 8, 3); } }
    else if (sh === 'tent') { ctx.fillStyle = K.shade(c, .8); ctx.beginPath(); ctx.moveTo(sx - 18, sy + 4); ctx.lineTo(sx, sy - H); ctx.lineTo(sx + 18, sy + 4); ctx.closePath(); ctx.fill(); ctx.fillStyle = K.shade(c, 1.1); ctx.beginPath(); ctx.moveTo(sx, sy - H); ctx.lineTo(sx + 18, sy + 4); ctx.lineTo(sx + 4, sy + 8); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#1a1612'; ctx.fillRect(sx - 3, sy - 4, 6, 8); }
    else if (sh === 'tower') {
      ctx.fillStyle = K.shade(c, .6); for (const [dx, dy] of [[-12, 0], [12, 0], [0, 6], [0, -6]]) ctx.fillRect(sx + dx - 1, sy + dy - H, 3, H);
      isoBox(ctx, sx, sy, .62, H - 4, H, c); ctx.strokeStyle = K.shade(c, .5); ctx.beginPath(); ctx.moveTo(sx - 14, sy - H - 8); ctx.lineTo(sx + 14, sy - H - 8); ctx.stroke(); ctx.fillStyle = K.shade(c, .7); ctx.fillRect(sx - 14, sy - H - 8, 2, 8); ctx.fillRect(sx + 12, sy - H - 8, 2, 8);
    }
    else if (sh === 'fence') { ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(sx - 14, sy - 4); ctx.lineTo(sx + 14, sy + 4); ctx.moveTo(sx - 14, sy - 12); ctx.lineTo(sx + 14, sy - 4); ctx.stroke(); ctx.fillStyle = K.shade(c, .7); ctx.fillRect(sx - 1, sy - 12, 2, 12); }
    if (d.fn === 'fire' && ghost) { }
  };
  const ghostBox = (ctx, sx, sy, ok) => { ctx.fillStyle = ok ? 'rgba(90,200,70,.28)' : 'rgba(210,60,50,.32)'; ctx.beginPath(); ctx.moveTo(sx, sy - 8); ctx.lineTo(sx + 16, sy); ctx.lineTo(sx, sy + 8); ctx.lineTo(sx - 16, sy); ctx.closePath(); ctx.fill(); };
  K.drawGhost = function (ctx, sx, sy, tx, ty) {
    const P = G.P; if (!P.placing || !P.placing.bp) return; const d = P.placing.d, e = why(d, tx, ty), ok = !e;
    ghostBox(ctx, sx, sy, ok); ctx.save(); ctx.globalAlpha = ok ? .62 : .45;
    if (d.kind === 'wall' || d.kind === 'win' || d.kind === 'door') { const sp = K.S.block(d.mat, K.shade(d.mat.c, 1.1), d.kind === 'win' ? 'win' : d.kind === 'door' ? 'door' : null, d.H, false); ctx.drawImage(sp, sx - sp.ax, sy - sp.ay); }
    else K.drawPiece(ctx, sx, sy, d.id, 0, true);
    ctx.restore(); ctx.font = '7px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = ok ? '#a8e090' : '#e07a6a'; ctx.fillText(ok ? d.n : (e || ''), sx, sy - (d.H || 10) - 14); ctx.textAlign = 'left';
  };

  // ---------- interação ----------
  const bFind = G.findInteract, bInter = G.interact, bKey = G.key, bUpdate = G.update, bMelee = G.melee, bExplode = G.explode, bStart = G.start;
  const near = (r) => { const P = G.P, out = []; const cx = Math.floor(P.x), cy = Math.floor(P.y); for (let y = cy - 2; y <= cy + 2; y++) for (let x = cx - 2; x <= cx + 2; x++) { const p = G.bp.get(idx(x, y)); if (p && Math.hypot(x + .5 - P.x, y + .5 - P.y) < r) out.push(p); } return out; };
  const axeOf = P => (P.eq.mel && I[P.eq.mel.id].axe) || K.findItem(P, q => I[q.id].axe);
  G.findInteract = function () {
    const P = G.P, W = G.W; if (!G.running || !P.alive) return bFind();
    if (P.elev) return { type: 'descend', text: 'Descer' };
    if (P.act) return bFind();
    const h = bFind();
    if (h && h.type === 'item') return h;
    for (const p of near(1.9)) {
      const d = PD[p.d];
      if (d.kind === 'door' && p.lock && W.obj[idx(p.x, p.y)] === O.DOORC) return { type: 'plock', ref: p, text: p.lock.kind === 'key' ? 'Trancado — usar chave' : 'Trancado — digitar código' };
      if (d.fn === 'storage') return { type: 'pstore', ref: p, text: 'Abrir ' + d.n };
      if (d.fn === 'bed') return { type: 'pbed', ref: p, text: 'Dormir (' + d.n + ')' };
      if (d.fn === 'fire') return { type: 'pfire', ref: p, text: p.fire && G.fires.indexOf(p.fire) >= 0 ? 'Alimentar o fogo' : 'Acender' };
      if (d.fn === 'water') return { type: 'pwater', ref: p, text: 'Beber água (' + Math.floor(p.w || 0) + ')' };
      if (d.fn === 'tower') return { type: 'pclimb', ref: p, text: 'Subir na ' + d.n.toLowerCase() };
      if (d.fn === 'flag') { const b = G.bases.find(b => b.pid === p.id); return { type: 'pflag', ref: b, text: 'Base: ver estado' }; }
      if (d.fn === 'bell') return { type: 'pbell', ref: p, text: 'Tocar o sino' };
    }
    if (h) return h;
    const cx = Math.floor(P.x), cy = Math.floor(P.y);
    for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) {
      const o = W.obj[idx(x, y)]; if (Math.hypot(x + .5 - P.x, y + .5 - P.y) > 1.7) continue;
      if (TREES.indexOf(o) >= 0 && axeOf(P)) return { type: 'chop', ref: [x, y], text: 'Cortar árvore (tora)' };
      if (o === O.ROCK) return { type: 'rock', ref: [x, y], text: 'Coletar pedras' };
    }
    return h;
  };
  const give = (id, q) => { const it = K.item(id, q); if (!K.addToInv(G.P, it)) G.gi.push({ x: G.P.x, y: G.P.y, it, t: G.t }); };
  G.interact = function () {
    const P = G.P, W = G.W, h = G.findInteract(); if (!h) return bInter();
    const t = h.type;
    if (t === 'descend') { const p = P.elev; P.elev = null; let best = null; for (let r = 1; r <= 3 && !best; r++) for (let dy = -r; dy <= r && !best; dy++) for (let dx = -r; dx <= r; dx++) { const x = p.x + dx, y = p.y + dy; if (W.inb(x, y) && !W.solid(x, y) && W.ter[idx(x, y)] > 1) { best = [x, y]; break; } } if (best) { P.x = best[0] + .5; P.y = best[1] + .5; } G.msg('Você desce.', '#a8c8d8'); return; }
    if (t === 'pstore') { G.openContainer(h.ref.cont); return; }
    if (t === 'pbed') { G.act('Dormindo...', 12, () => { P.sta = 100; P.hp = Math.min(100, P.hp + 8); P.pain = Math.max(0, P.pain - 2); G.msg('Você descansou.', '#8a9a50'); }, false); return; }
    if (t === 'pfire') { const p = h.ref, f = K.findItem(P, q => q.id === 'stick' || q.id === 'log'); if (p.fire && G.fires.indexOf(p.fire) >= 0) { if (f) { K.takeItem(P, q => q.id === f.it.id, 1); p.fire.fuel += f.it.id === 'log' ? 500 : 200; G.msg('Você alimenta o fogo.', '#d8c898'); K.UI.refresh(); } else G.msg('Sem lenha na mochila.', '#a89968'); } else { const l = K.findItem(P, q => q.id === 'lighter' || q.id === 'matches'); if (l && f) { K.takeItem(P, q => q.id === f.it.id, 1); lightFire(p); G.msg('Fogo aceso.', '#d9722e'); } else G.msg('Precisa de lenha e isqueiro/fósforos.', '#a89968'); } return; }
    if (t === 'pwater') { const p = h.ref; if ((p.w || 0) < 2) { G.msg('Vazio. Espere a chuva.', '#a89968'); return; } G.act('Bebendo...', 2, () => { P.water = Math.min(100, P.water + p.w * 2); p.w = 0; G.msg('Água da chuva (limpa).', '#6fa4ae'); }, false); return; }
    if (t === 'pclimb') { const p = h.ref; P.elev = p; P.x = p.x + .5; P.y = p.y + .5; G.msg('Você sobe. Zumbis distantes perdem você de vista. [E] desce.', '#a8c8d8'); return; }
    if (t === 'pbell') { G.noise(h.ref.x, h.ref.y, 70, 'bell'); if (K.Audio) K.Audio.horn(); G.msg('DING! Zumbis ouvem o sino...', '#c8a24a'); return; }
    if (t === 'pflag') { const b = h.ref; b.vT = G.T.tot; const n = [...G.bp.values()].filter(q => q.base === b.id).length; G.msg('Base: ' + n + ' peças · visitada agora · desmorona em ' + (b.limit / 1440).toFixed(1) + ' dias sem visita. [X] desmonta peça.', '#d8c898'); return; }
    if (t === 'plock') {
      const p = h.ref, i = idx(p.x, p.y);
      if (p.lock.kind === 'key') { if (K.findItem(P, q => q.id === 'pkey' && q.kid === p.id)) { p.legit = true; W.lock.delete(i); W.obj[i] = O.DOORO; if (K.Audio) K.Audio.door(0); G.msg('Destrancado com a chave.', '#d8c898'); } else G.msg('Você não tem a chave. Arrombe com golpe forte (serra/machado/pé de cabra) ou exploda.', '#a89968'); }
      else { const c = window.prompt('Código de 4 dígitos:'); if (c === p.lock.code) { p.legit = true; W.lock.delete(i); W.obj[i] = O.DOORO; G.msg('Código correto.', '#d8c898'); } else { G.msg('Código errado.', '#c04a3a'); G.noise(p.x, p.y, 20, 'door'); } }
      return;
    }
    if (t === 'chop') { const [x, y] = h.ref; G.act('Cortando árvore...', 9, () => { W.obj[idx(x, y)] = 0; G.noise(x, y, 25, 'melee'); for (let k = 0; k < 2 + (rnd() < .5 ? 1 : 0); k++) give('log', 1); G.msg('A árvore cai.', '#d8c898'); K.UI.refresh(); }, false); return; }
    if (t === 'rock') { G.act('Quebrando pedras...', 5, () => { give('stone', 2); G.noise(P.x, P.y, 15, 'melee'); K.UI.refresh(); }, false); return; }
    bInter();
  };

  // cadeado: aplicar em porta/portão próximo
  const bActs = G.itemActions;
  G.itemActions = function (it, loc) {
    const A = bActs(it, loc), P = G.P;
    if (it.id === 'plk' || it.id === 'plc') A.unshift({ l: 'Trancar porta/portão próximo', fn: () => {
      const p = near(3).find(q => PD[q.d].lockable && !q.lock); if (!p) { G.msg('Nenhuma porta/portão seu por perto sem cadeado.', '#a89968'); return; }
      const W = G.W, i = idx(p.x, p.y);
      if (it.id === 'plk') { p.lock = { kind: 'key' }; const k = K.item('pkey', 1); k.kid = p.id; if (!K.addToInv(P, k)) G.gi.push({ x: P.x, y: P.y, it: k, t: G.t }); G.msg('Trancado. Guarde a chave!', '#d8c898'); }
      else { const c = window.prompt('Defina um código de 4 dígitos:'); if (!/^\d{4}$/.test(c || '')) { G.msg('Código inválido.', '#a89968'); return; } p.lock = { kind: 'code', code: c }; G.msg('Código definido.', '#d8c898'); }
      G.detach(it); if (W.obj[i] === O.DOORC) W.lock.add(i); p.legit = false; K.UI.refresh();
    } });
    return A;
  };

  // ---------- teclas, menu ----------
  let menuOpen = false, menu = null, curCat = 'Paredes';
  const fmt = d => d.cost.map(([id, n]) => { const ok = K.countItem(G.P, it => it.id === id) >= n; return '<span style="color:' + (ok ? '#a8c890' : '#c06a5a') + '">' + I[id].name + ' ×' + n + '</span>'; }).join(' · ');
  function renderMenu() {
    if (!menu) return; const list = PC.filter(p => p.cat === curCat);
    menu.innerHTML = (G.bases.length ? '' : '<div class="bm-warn">PASSO 1: coloque a <b>Bandeira de base</b> (aba Utilidades) — ela cria sua base. Só depois dá para construir paredes, portões etc. perto dela.</div>') + '<div class="bm-h">CONSTRUIR <i>(' + PC.length + ' peças · bases ' + G.bases.length + '/2 · [B] fecha)</i></div><div class="bm-t">' + K.CATS.map(c => '<button data-c="' + c + '" class="' + (c === curCat ? 'on' : '') + '">' + c + ' (' + PC.filter(p => p.cat === c).length + ')</button>').join('') + '</div><div class="bm-l">' +
      list.map(p => '<div class="bm-i" data-i="' + p.id + '"><b>' + p.n + '</b><br><small>' + fmt(p) + '</small></div>').join('') + '</div><div class="bm-f">Clique numa peça, depois no chão (verde = pode). [X] desmonta peça próxima. <b>Arraste</b> o mouse para pintar várias peças · <b>Shift+clique</b> em dois cantos preenche uma linha/área. Golpe forte (botão direito) com serra/machado/pé de cabra destrói peças.</div>';
    menu.querySelectorAll('.bm-t button').forEach(b => b.onclick = () => { curCat = b.dataset.c; renderMenu(); });
    menu.querySelectorAll('.bm-i').forEach(b => b.onclick = () => { let d = PD[b.dataset.i]; if (!G.bases.length && !d.free) { d = PD.flag; G.msg('Sem base ainda: comece pela Bandeira de base.', '#d9722e'); } toggleMenu(false); G.P.hand = G.P.hand; G.P.placing = { bp: true, d }; G.msg('Posicionando ' + d.n + '. Clique no chão (ESC cancela).', '#d8c898'); });
  }
  function toggleMenu(on) {
    menuOpen = on; if (on && !G.bases.length) curCat = 'Utilidades'; if (!menu) { menu = document.createElement('div'); menu.className = 'bmenu'; document.getElementById('ui').appendChild(menu); }
    menu.style.display = on ? 'block' : 'none'; if (on) renderMenu();
  }
  (function () { const css = document.createElement('style'); css.textContent = '.buildbtn{position:absolute;left:14px;bottom:14px;background:rgba(18,14,8,.85);border:1px solid #d8c898;color:#d8c898;padding:6px 12px;font:13px monospace;cursor:pointer;z-index:5}.buildbtn:hover{background:#3a2e18}.bm-warn{background:#5a3a14;color:#f0e2b4;padding:6px 8px;margin-bottom:6px;font-size:12px}'; document.head.appendChild(css);
    const b = document.createElement('button'); b.className = 'buildbtn'; b.textContent = '🔨 Construir (B)'; b.onclick = () => { if (G.running && G.P && G.P.alive && !G.P.drive && !(K.UI.blocking() && !menuOpen)) toggleMenu(!menuOpen); b.blur(); };
    window.addEventListener('load', () => { document.getElementById('ui').appendChild(b); setInterval(() => { b.style.display = G.running && G.P && G.P.alive ? 'block' : 'none'; }, 500); }); })();
  window.addEventListener('load', () => { if (K.UI && K.UI.blocking) { const bb = K.UI.blocking; K.UI.blocking = () => bb() || menuOpen; } });
  G.key = function (code) {
    const P = G.P;
    if (G.running && P && P.alive) {
      if (code === 'Escape' && (mb.q.length || mb.anchor)) { mb.q.length = 0; mb.anchor = null; G.msg('Fila de construção cancelada.', '#a89968'); }
      if (code === 'Escape' && menuOpen) { toggleMenu(false); return; }
      if (code === 'KeyB' && !(K.UI.blocking() && !menuOpen)) { if (P.drive) return; toggleMenu(!menuOpen); return; }
      if (code === 'KeyX' && !K.UI.blocking()) {
        const p = near(2.2).sort((a, b) => Math.hypot(a.x + .5 - P.x, a.y + .5 - P.y) - Math.hypot(b.x + .5 - P.x, b.y + .5 - P.y))[0];
        if (p) { const d = PD[p.d]; G.act('Desmontando ' + d.n + '...', 3, () => { removePiece(p, .5); G.msg('Peça desmontada (50% dos materiais).', '#d8c898'); K.UI.refresh(); }, false); } else G.msg('Nenhuma peça por perto.', '#a89968'); return;
      }
      if (P.elev && (code === 'KeyW' || code === 'KeyA' || code === 'KeyS' || code === 'KeyD')) { }
    }
    return bKey(code);
  };

  // ---------- atualização: armadilhas, decaimento, zumbis atacando peças, torre ----------
  let tick = 0, slow = 0;
  G.update = function (dt) {
    const P = G.P, W = G.W; if (!G.running || !P) return bUpdate(dt);
    if (P.elev) { const k = K.inp.keys; k.KeyW = k.KeyA = k.KeyS = k.KeyD = false; P.x = P.elev.x + .5; P.y = P.elev.y + .5; if (!G.bp.has(idx(P.elev.x, P.elev.y))) P.elev = null; }
    bUpdate(dt); if (!P.alive) return; pump(dt);
    tick -= dt; slow -= dt;
    if (tick <= 0) {
      tick = .4;
      for (const p of G.bp.values()) {
        const d = PD[p.d];
        if (d.fn === 'water' && G.wx && G.wx.rain > 0) p.w = Math.min(20, (p.w || 0) + G.wx.rain * .4);
        if (d.trap) {
          const hit = [];
          for (const z of G.zs) if (!z.dead && Math.abs(z.x - p.x - .5) < .7 && Math.abs(z.y - p.y - .5) < .7) hit.push(z);
          for (const a of G.an) if (!a.dead && Math.abs(a.x - p.x - .5) < .7 && Math.abs(a.y - p.y - .5) < .7) hit.push(a);
          const pl = Math.abs(P.x - p.x - .5) < .7 && Math.abs(P.y - p.y - .5) < .7 && !P.elev;
          if (d.trap === 'alarm') { if ((hit.length || pl) && !(p.cd > G.t)) { p.cd = G.t + 20; G.noise(p.x, p.y, 45, 'tripwire'); if (K.Audio) K.Audio.alarm(Math.hypot(p.x - P.x, p.y - P.y)); G.msg('O alarme de fio disparou!', '#d9722e'); } continue; }
          for (const e of hit) { const dm = d.trap === 'spike' ? 30 : d.trap === 'pit' ? 15 : 6; e.botHit = 1; G.hitTarget(e, dm, false, 0); e.botHit = 0; if (e.type) { e.stagger = Math.max(e.stagger || 0, d.trap === 'pit' ? 3 : .5); } p.hp -= d.trap === 'pit' ? 10 : 2; }
          if (pl && d.trap !== 'pit') { G.hurtP(d.trap === 'spike' ? 22 : 4, d.trap === 'spike' ? 'Armadilha de estacas' : 'Arame farpado', { bleedCh: .6, infect: .15 }); p.hp -= 2; }
          if (p.hp <= 0) removePiece(p, 0);
        }
        if (d.kind === 'door') {
          const i = idx(p.x, p.y), o = W.obj[i];
          if (p.lock) { if (o === O.DOORC && p.legit && !W.lock.has(i)) { W.lock.add(i); p.legit = false; } else if (o === O.DOORO && !p.legit) p.lock = null; else if (o === O.DOORC && !W.lock.has(i) && !p.legit) W.lock.add(i); }
        }
      }
      // zumbis atacam peças
      for (const z of G.zs) {
        if (z.dead || z.state !== 'chase') continue; const dd = Math.hypot(z.x - P.x, z.y - P.y); if (dd > 24) continue;
        if (P.elev && dd > 4) { z.state = 'idle'; z.seen = false; z.path = null; continue; }
        const fx = Math.floor(z.x + Math.cos(z.face) * .9), fy = Math.floor(z.y + Math.sin(z.face) * .9), p = G.bp.get(idx(fx, fy));
        if (p && !PD[p.d].pass && z.stuck >= 0 && dd > 1.3) G.bpHit(p, 5, null);
      }
    }
    if (slow <= 0) {
      slow = 2;
      for (const b of G.bases) {
        const dd = Math.hypot(b.x - P.x, b.y - P.y);
        if (dd < b.r + 10) { if (b.warned && G.T.tot - b.vT > b.limit * .6) G.msg('Você voltou à sua base a tempo. Prazo renovado.', '#8a9a50'); b.vT = G.T.tot; b.warned = false; }
        else {
          const el = G.T.tot - b.vT;
          if (el > b.limit * .7 && !b.warned) { b.warned = true; G.msg('Sua base está abandonada e vai desmoronar em breve!', '#d9722e'); }
          if (el > b.limit) { const ps = [...G.bp.values()].filter(q => q.base === b.id); for (const q of ps) if (G.bp.get(idx(q.x, q.y)) === q && PD[q.d].fn !== 'flag') removePiece(q, 0); const fp = G.bp.get(idx(Math.floor(b.x), Math.floor(b.y))); if (fp) removePiece(fp, 0); G.msg('Uma base abandonada desmoronou.', '#a89968'); }
        }
      }
    }
  };

  // raid: golpe forte com ferramenta
  G.melee = function (heavy) {
    const P = G.P, W = G.W; bMelee(heavy); if (!heavy) return;
    const tx = Math.floor(P.x + Math.cos(P.aim) * 1.1), ty = Math.floor(P.y + Math.sin(P.aim) * 1.1), p = G.bp.get(idx(tx, ty)); if (!p) return;
    for (const z of G.zs) if (!z.dead && Math.hypot(z.x - P.x, z.y - P.y) < 1.7) return;
    const w = G.weapon(), md = w && I[w.id], base = md && md.dmg ? md.dmg : 5; let mult = 1; const name = (md && md.name || '').toLowerCase();
    if (md && md.axe) mult = 2.2; else if (/serra/.test(name)) mult = 3; else if (/p. de cabra|crowbar/.test(name) || (w && w.id === 'crowbar')) mult = 1.7; else if (/martelo|marreta/.test(name)) mult = 1.3;
    const wood = /wood|plain/.test(PD[p.d].mat ? PD[p.d].mat.pat : 'wood'); if (/serra/.test(name) && wood) mult *= 1.6;
    G.bpHit(p, base * mult * 1.8, 'golpe'); G.noise(P.x, P.y, 28, 'bash');
  };
  // raid: explosivos
  G.explode = function (x, y, r, dmg, cause) {
    bExplode.apply(G, arguments);
    for (const p of [...G.bp.values()]) { const d = Math.hypot(p.x + .5 - x, p.y + .5 - y); if (d < r * 1.7) G.bpHit(p, dmg * 2.2 * (1 - d / (r * 1.7)), 'explosão'); }
  };

  // ---------- salvar/carregar ----------
  G.start = function () { G.bp = new Map(); G.bases = []; bpid = 1; tick = 0; slow = 0; return bStart.apply(G, arguments); };
  if (K.Save) {
    const bs = K.Save.save, ba = K.Save.apply;
    K.Save.save = function () {
      bs.apply(K.Save, arguments);
      try { const k = K.Save.key(), s = JSON.parse(localStorage.getItem(k)); if (s) { s.bp = [...G.bp.values()].map(p => ({ d: p.d, x: p.x, y: p.y, hp: p.hp, lock: p.lock, base: p.base, grid: p.cont ? p.cont.grid.items : null, w: p.w })); s.bases = G.bases.map(b => Object.assign({}, b)); localStorage.setItem(k, JSON.stringify(s)); } } catch (e) { }
    };
    K.Save.apply = function (s) {
      ba.apply(K.Save, arguments);
      G.bases = (s.bases || []).map(b => Object.assign({}, b)); const maxId = G.bases.reduce((m, b) => Math.max(m, b.pid || 0), 0); bpid = Math.max(bpid, maxId + 1);
      for (const q of (s.bp || [])) { if (!PD[q.d]) continue; const baseB = G.bases; const p = G.addPiece(q.d, q.x, q.y, { hp: q.hp, lock: q.lock, grid: q.grid, noFire: false, baseId: q.base, restore: true }); if (p) { p.base = q.base; p.w = q.w; if (PD[q.d].fn === 'flag') { const bb = G.bases.find(b => b.id === q.base); if (bb) bb.pid = p.id; } } }
    };
  }
  const css = document.createElement('style');
  css.textContent = '.bmenu{display:none;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:720px;max-width:94vw;max-height:84vh;overflow:auto;background:rgba(22,17,10,.96);border:2px solid #6a5a38;padding:10px 14px;color:#d8d0b0;font-size:13px;z-index:30;box-shadow:0 0 0 3px #000}.bm-h{font-size:18px;letter-spacing:2px;margin-bottom:6px}.bm-h i{font-size:12px;opacity:.7;letter-spacing:0}.bm-t{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px}.bm-t button{background:#2a2216;color:#d8d0b0;border:1px solid #4a3e28;padding:3px 8px;cursor:pointer;font:inherit}.bm-t button.on{background:#6a5a38;color:#fff}.bm-l{display:grid;grid-template-columns:repeat(2,1fr);gap:5px}.bm-i{background:#2a2216;border:1px solid #4a3e28;padding:5px 7px;cursor:pointer}.bm-i:hover{background:#3a301e;border-color:#c8a24a}.bm-i small{opacity:.9}.bm-f{margin-top:8px;font-size:11px;opacity:.7}';
  document.head.appendChild(css);
})(window.KZ);
