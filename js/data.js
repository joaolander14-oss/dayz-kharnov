'use strict';
(function (K) {
  const I = K.ITEMS = {};
  function D(id, name, cat, o) {
    o = o || {}; o.id = id; o.name = name; o.cat = cat;
    o.sz = o.sz || [1, 1]; if (o.w == null) o.w = .2; o.stack = o.stack || 1;
    o.col = o.col || '#8a8680'; if (o.loot == null) o.loot = 1; o.tier = o.tier || 1;
    I[id] = o; return o;
  }
  // ---------- COMIDA ----------
  function F(id, name, f, wt, o) { o = o || {}; o.f = f; o.wtr = wt || 0; if (!o.shelf) o.shelf = 6; return D(id, name, 'food', o); }
  F('beans', 'Feijão enlatado', 20, 0, { w: .4, shelf: 999, col: '#8a4a22', can: 1 });
  F('tuna', 'Atum em lata', 16, 0, { w: .2, shelf: 999, col: '#a8a8a0', can: 1 });
  F('sardine', 'Sardinha em lata', 14, 0, { w: .2, shelf: 999, col: '#c9a24a', can: 1 });
  F('peach', 'Pêssego em calda', 12, 6, { w: .4, shelf: 999, col: '#e0a060', can: 1 });
  F('corn', 'Milho enlatado', 14, 2, { w: .4, shelf: 999, col: '#d8b43a', can: 1 });
  F('tushonka', 'Tushonka (carne enlatada)', 26, 0, { w: .4, shelf: 999, col: '#8a2a20', can: 1, reg: 'R' });
  F('feijoada', 'Feijoada enlatada', 28, 3, { w: .5, shelf: 999, col: '#4a2c18', can: 1, reg: 'B' });
  F('ful', 'Ful medames em lata', 22, 2, { w: .4, shelf: 999, col: '#7a5a30', can: 1, reg: 'E' });
  F('crackers', 'Biscoitos', 10, 0, { shelf: 60, col: '#c8b890' });
  F('cereal', 'Barra de cereal', 8, 0, { shelf: 60, col: '#a07a45' });
  F('choco', 'Chocolate', 9, 0, { shelf: 90, col: '#5a3a28' });
  F('bread', 'Pão', 12, 0, { shelf: 4, col: '#c4a468' });
  F('blackbread', 'Pão preto', 14, 0, { shelf: 7, col: '#4a3a28', reg: 'R' });
  F('pita', 'Pão pita', 11, 0, { shelf: 4, col: '#d9be85', reg: 'E' });
  F('paoqueijo', 'Pão de queijo', 12, 0, { shelf: 3, col: '#e0c060', reg: 'B' });
  F('cheese', 'Queijo', 12, 0, { shelf: 10, col: '#e8c840' });
  F('sausage', 'Salsicha defumada', 14, 0, { shelf: 14, col: '#a02020' });
  F('mre', 'Ração militar', 34, 3, { w: .6, shelf: 999, col: '#4f5a3a', tier: 3 });
  F('apple', 'Maçã', 6, 3, { shelf: 8, col: '#a02020' });
  F('pear', 'Pêra', 7, 3, { shelf: 8, col: '#a8b040' });
  F('plum', 'Ameixa', 5, 3, { shelf: 6, col: '#5a3a5a' });
  F('dates', 'Tâmaras', 9, 0, { shelf: 30, col: '#5a3a28', reg: 'E' });
  F('potato', 'Batata', 7, 0, { shelf: 12, col: '#a89968', cook: 'potatoc' });
  F('potatoc', 'Batata assada', 16, 0, { shelf: 3, col: '#c8a868' });
  F('onion', 'Cebola', 4, 0, { shelf: 12, col: '#c89a8a' });
  F('tomato', 'Tomate', 5, 3, { shelf: 6, col: '#c03a2a' });
  F('carrot', 'Cenoura', 5, 0, { shelf: 10, col: '#d9722e' });
  F('cabbage', 'Repolho', 6, 2, { shelf: 12, col: '#8aa86a' });
  F('mushroom', 'Cogumelo comestível', 6, 0, { shelf: 3, col: '#c8b890', cook: 'mushroomc' });
  F('mushroomc', 'Cogumelo assado', 10, 0, { shelf: 3, col: '#a89968' });
  F('mushroomx', 'Cogumelo desconhecido', 6, 0, { shelf: 3, col: '#a85c3a', poison: .5 });
  F('rawmeat', 'Carne crua', 14, 0, { w: .5, shelf: 1, col: '#a02a24', raw: 1, cook: 'cookmeat', sz: [1, 1] });
  F('cookmeat', 'Carne cozida', 30, 0, { w: .4, shelf: 3, col: '#8a4a22' });
  F('rawfish', 'Peixe cru', 12, 0, { w: .4, shelf: 1, col: '#7d868c', raw: 1, cook: 'cookfish' });
  F('cookfish', 'Peixe cozido', 24, 0, { w: .3, shelf: 3, col: '#c8a868' });
  F('jerky', 'Carne seca (jerky)', 18, 0, { shelf: 90, col: '#6a3a22', reg: 'U' });
  F('smoked', 'Salmão defumado', 20, 0, { shelf: 30, col: '#d9722e', reg: 'U' });
  F('pelmeni', 'Pelmeni', 22, 0, { shelf: 6, col: '#e0d8c0', reg: 'R' });
  F('egg', 'Ovos', 7, 0, { shelf: 8, col: '#e6e0d0', raw: 1, cook: 'eggc', salm: .15 });
  F('eggc', 'Ovo cozido', 12, 0, { shelf: 4, col: '#e6e0d0' });
  F('honey', 'Mel', 10, 0, { shelf: 999, col: '#c9a24a', w: .4 });
  // ---------- BEBIDAS ----------
  function B(id, name, wt, f, o) { o = o || {}; o.wtr = wt; o.f = f || 0; o.shelf = o.shelf || 999; return D(id, name, 'food', o); }
  B('soda', 'Refrigerante (lata)', 12, 2, { col: '#a02a24', w: .4, can: 1 });
  B('juice', 'Suco de caixa', 14, 3, { col: '#d9722e', w: .5 });
  B('guarana', 'Guaraná (lata)', 12, 2, { col: '#2e7a3a', w: .4, can: 1, reg: 'B' });
  B('coco', 'Água de coco', 16, 2, { col: '#e8e0c8', w: .6, reg: 'B' });
  B('kvass', 'Kvass', 13, 2, { col: '#6a3a22', w: .5, reg: 'R' });
  B('milk', 'Leite', 12, 3, { col: '#e8e4d8', w: .5, shelf: 5 });
  B('vodka', 'Vodka', -4, 0, { col: '#cfe8ea', w: .7, alc: 1 });
  // ---------- LÍQUIDOS (recipientes) ----------
  D('bottle', 'Garrafa plástica (1 L)', 'tool', { liq: 1000, w: .1, col: '#a8d0d6', sz: [1, 2] });
  D('canteen', 'Cantil militar (1 L)', 'tool', { liq: 1000, w: .3, col: '#4f5a3a', sz: [1, 2], tier: 2 });
  D('jerry', 'Galão (5 L)', 'tool', { liq: 5000, w: .4, col: '#d8b43a', sz: [2, 3] });
  // ---------- MEDICINA ----------
  function M(id, name, o) { o = o || {}; o.w = o.w == null ? .1 : o.w; return D(id, name, 'med', o); }
  M('bandage', 'Curativo estéril', { col: '#e6e0d0', stack: 4 });
  M('bandimp', 'Bandagem improvisada', { col: '#c8bca0', stack: 4, loot: 0 });
  M('gauze', 'Gaze', { col: '#e6e0d0', stack: 4 });
  M('tourn', 'Torniquete', { col: '#2a3a2a', tier: 2 });
  M('iodine', 'Iodo (tintura)', { col: '#8a4a22' });
  M('alcohol', 'Álcool 70%', { col: '#cfe8ea', w: .4 });
  M('antib', 'Antibiótico (tetraciclina)', { col: '#d8b43a', tier: 2 });
  M('pain', 'Analgésico', { col: '#e6e0d0', stack: 6 });
  M('morph', 'Morfina (autoinjetor)', { col: '#c8a24a', tier: 3 });
  M('epi', 'Epinefrina (autoinjetor)', { col: '#d9722e', tier: 3 });
  M('suture', 'Kit de sutura', { col: '#b8bfc4', tier: 2 });
  M('splint', 'Tala', { col: '#7a5a30', sz: [1, 2], tier: 2 });
  M('splinti', 'Tala improvisada', { col: '#7a5a30', sz: [1, 2], loot: 0 });
  M('saline', 'Soro fisiológico', { col: '#cfe8ea', w: .5, tier: 2 });
  M('charcoal', 'Carvão ativado', { col: '#2a2a2c', stack: 4 });
  M('chlor', 'Comprimidos de cloro', { col: '#e6e0d0', stack: 10 });
  M('vitamin', 'Vitaminas', { col: '#e0c060', stack: 6 });
  M('ki', 'Iodeto de potássio (antirradiação)', { col: '#c9a24a', stack: 4, tier: 3 });
  M('firstaid', 'Kit de primeiros socorros', { col: '#a02a24', sz: [2, 1], w: .6, uses: 3, tier: 2 });
  M('bloodO', 'Bolsa de sangue O-', { col: '#a02020', w: .5, tier: 3, bt: 'O-' });
  M('bloodOp', 'Bolsa de sangue O+', { col: '#a02020', w: .5, tier: 3, bt: 'O+' });
  M('bloodA', 'Bolsa de sangue A+', { col: '#a02020', w: .5, tier: 3, bt: 'A+' });
  M('bloodB', 'Bolsa de sangue B+', { col: '#a02020', w: .5, tier: 3, bt: 'B+' });
  // ---------- MATERIAIS ----------
  function Mt(id, name, o) { o = o || {}; return D(id, name, 'mat', o); }
  Mt('rag', 'Pano', { col: '#c8bca0', w: .2 });
  Mt('rags', 'Tiras de pano', { col: '#c8bca0', w: .05, stack: 8, loot: .5 });
  Mt('stick', 'Graveto', { col: '#7a5a30', w: .2, sz: [1, 2], stack: 4, loot: .3 });
  Mt('log', 'Tora de madeira', { col: '#4d3820', w: 2, sz: [2, 2], loot: .1 });
  Mt('plank', 'Tábua', { col: '#a07a45', w: 1, sz: [1, 3], stack: 4 });
  Mt('nails', 'Pregos', { col: '#7d868c', w: .02, stack: 30 });
  Mt('wire', 'Arame', { col: '#a3adb3', w: .1 });
  Mt('tape', 'Fita adesiva', { col: '#a3adb3', w: .1 });
  Mt('rope', 'Corda', { col: '#a89968', w: .5, sz: [1, 2] });
  Mt('pelt', 'Pele de animal', { col: '#8a6a48', w: .8, sz: [2, 2], loot: 0 });
  Mt('leather', 'Couro', { col: '#6a4228', w: .5, sz: [2, 1], loot: 0 });
  Mt('bone', 'Ossos', { col: '#d8cfb8', w: .3, loot: 0 });
  Mt('scrap', 'Sucata', { col: '#5a6168', w: .8 });
  Mt('hook', 'Anzol', { col: '#a3adb3', w: .01, stack: 6 });
  Mt('battery', 'Pilha AA', { col: '#4a8a4a', w: .05, stack: 4 });
  Mt('gascan', 'Galão de gasolina', { col: '#a02a24', w: 4, sz: [2, 2], loot: .3 });
  // ---------- FERRAMENTAS ----------
  function T(id, name, o) { o = o || {}; return D(id, name, 'tool', o); }
  T('flash', 'Lanterna', { col: '#d8b43a', sz: [1, 2], batt: 1, loot: 1.4 });
  T('radio', 'Rádio AM/FM', { col: '#3a3f44', sz: [2, 2], batt: 1, w: .8 });
  T('walkie', 'Walkie-talkie', { col: '#2a3a2a', sz: [1, 2], batt: 1 });
  T('geiger', 'Contador Geiger', { col: '#d8b43a', sz: [1, 2], batt: 1, tier: 2, w: .5 });
  T('compass', 'Bússola', { col: '#8a6c26' });
  T('map', 'Mapa de papel', { col: '#d8c898', sz: [2, 1], w: .1, loot: .6 });
  T('binoc', 'Binóculos', { col: '#2a2a2c', sz: [2, 1], tier: 2, w: .6 });
  T('lighter', 'Isqueiro', { col: '#c9a24a', w: .05, loot: 1.5 });
  T('matches', 'Fósforos', { col: '#c8b890', w: .05 });
  T('rod', 'Vara de pesca', { col: '#4d3820', sz: [1, 4], w: 1, loot: .2 });
  T('rodb', 'Vara com linha', { col: '#4d3820', sz: [1, 3], w: .5, loot: 0 });
  T('pot', 'Panela', { col: '#7d868c', sz: [2, 2], w: 1 });
  T('sewkit', 'Kit de costura', { col: '#8a2a20', w: .2 });
  T('cleankit', 'Kit de limpeza de armas', { col: '#2a3a2a', sz: [2, 1], w: .5, tier: 2 });
  T('rodh', 'Vara improvisada', { col: '#7a5a30', sz: [1, 3], loot: 0 });
  // ---------- KITS DE ESTRUTURA ----------
  D('campkit', 'Kit de fogueira', 'kit', { col: '#d06020', w: 1, sz: [2, 1], kit: 'fire', loot: 0 });
  D('cratekit', 'Caixote (kit)', 'kit', { col: '#a07a45', w: 3, sz: [2, 2], kit: 'crate', loot: 0 });
  D('tentkit', 'Barraca (kit)', 'kit', { col: '#4f5a3a', w: 5, sz: [3, 2], kit: 'tent', loot: .3, tier: 2 });
  D('barrkit', 'Barricada (kit)', 'kit', { col: '#7a5a30', w: 3, sz: [2, 2], kit: 'barr', loot: 0 });
  // ---------- ARREMESSÁVEIS ----------
  D('m67', 'Granada M67', 'throw', { col: '#4f5a3a', w: .4, tier: 3, th: 'frag' });
  D('rgd5', 'Granada RGD-5', 'throw', { col: '#4f5a3a', w: .3, tier: 3, th: 'frag', reg: 'R' });
  D('smoke', 'Granada de fumaça M18', 'throw', { col: '#8a8680', w: .5, tier: 3, th: 'smoke' });
  D('molotov', 'Coquetel molotov', 'throw', { col: '#a02a24', w: .6, th: 'molo', loot: 0, sz: [1, 2] });
  D('flare', 'Sinalizador', 'throw', { col: '#c03a2a', w: .3, th: 'flare', tier: 2, sz: [1, 2] });
  D('dynamite', 'Dinamite', 'throw', { col: '#a02a24', w: .5, th: 'frag', tier: 3, sz: [1, 2], reg: 'U' });
  // ---------- ACESSÓRIOS DE ARMA ----------
  function A(id, name, kind, o) { o = o || {}; o.kind = kind; o.w = o.w || .4; o.tier = o.tier || 3; return D(id, name, 'att', o); }
  A('acog', 'ACOG TA31', 'optic', { zoom: 4, ads: .55, sz: [2, 1], col: '#2a2a2c' });
  A('aimpoint', 'Aimpoint CompM2', 'optic', { zoom: 1, ads: .7, sz: [1, 1], col: '#2a2a2c' });
  A('eotech', 'EOTech 553', 'optic', { zoom: 1, ads: .7, sz: [1, 1], col: '#2a2a2c' });
  A('pso1', 'PSO-1', 'optic', { zoom: 4, ads: .55, sz: [2, 1], col: '#2a3a2a', reg: 'R' });
  A('leupold', 'Leupold Mark 4', 'optic', { zoom: 8, ads: .45, sz: [2, 1], col: '#2a2a2c', tier: 4 });
  A('rmr', 'Trijicon RMR', 'optic', { zoom: 1, ads: .75, sz: [1, 1], col: '#2a2a2c', tier: 2 });
  A('pbs1', 'Supressor PBS-1', 'supp', { sz: [2, 1], col: '#23272b', reg: 'R' });
  A('socom', 'Supressor SureFire SOCOM', 'supp', { sz: [2, 1], col: '#23272b', tier: 4 });
  A('x300', 'Lanterna SureFire X300', 'light', { sz: [1, 1], col: '#23272b', tier: 2 });
  A('pmag', 'Carregador Magpul PMAG', 'mag', { sz: [1, 2], col: '#23272b', tier: 2 });
  A('bipod', 'Bipé Harris', 'bipod', { sz: [1, 2], col: '#23272b', tier: 3 });

  // ---------- ROUPAS ----------
  function CL(id, name, slot, col, ins, o) {
    o = o || {}; o.slot = slot; o.col = col; o.ins = ins; o.wp = o.wp || 0; o.armor = o.armor || 0;
    if (o.w == null) o.w = .5;
    if (!o.sz) o.sz = slot === 'back' ? [3, 4] : (slot === 'jacket' || slot === 'pants' || slot === 'shirt' ? [2, 3] : [2, 2]);
    return D(id, name, 'cloth', o);
  }
  CL('tshirt', 'Camiseta branca', 'shirt', '#e6e0d0', 1, { cap: [2, 1], w: .2 });
  CL('flannel', 'Camisa de flanela', 'shirt', '#8e3b30', 3, { cap: [2, 1] });
  CL('sweater', 'Suéter de lã', 'shirt', '#8a8a86', 5, { cap: [2, 1], w: .6 });
  CL('thermal', 'Camiseta térmica', 'shirt', '#3f5470', 4, { cap: [1, 1], tier: 2, w: .3 });
  CL('jjeans', 'Jaqueta jeans', 'jacket', '#6a86a8', 3, { cap: [3, 3] });
  CL('jleather', 'Jaqueta de couro', 'jacket', '#2a1e18', 5, { cap: [4, 3], armor: .1, w: 1.2 });
  CL('parka', 'Parka', 'jacket', '#5a6040', 10, { cap: [4, 4], wp: .5, w: 1.5, tier: 2 });
  CL('m65', 'Casaco militar M65', 'jacket', '#4f5a3a', 7, { cap: [4, 4], wp: .3, armor: .1, w: 1.2, tier: 3 });
  CL('rain', 'Capa impermeável', 'jacket', '#d8b430', 2, { cap: [2, 2], wp: 1, w: .4 });
  CL('fur', 'Casaco de pele', 'jacket', '#6a5a4a', 12, { cap: [4, 3], wp: .3, w: 2, tier: 2 });
  CL('nbc', 'Traje NBC', 'jacket', '#4a5a38', 4, { cap: [3, 3], wp: .8, rad: .85, w: 2.5, tier: 4 });
  CL('vtac', 'Colete tático', 'vest', '#4f5a3a', 1, { cap: [4, 2], armor: .15, w: 1, tier: 3 });
  CL('vbal', 'Colete à prova de balas', 'vest', '#3a3f44', 2, { cap: [3, 2], armor: .6, w: 5, tier: 4 });
  CL('vfish', 'Colete de pesca', 'vest', '#a89968', 1, { cap: [3, 3], w: .5 });
  CL('vrefl', 'Colete refletivo', 'vest', '#d9722e', 0, { cap: [1, 1], w: .2 });
  CL('jeans', 'Calça jeans', 'pants', '#3f5470', 2, { cap: [3, 2], w: .7 });
  CL('cargo', 'Calça cargo', 'pants', '#a89968', 3, { cap: [4, 3], w: .8 });
  CL('milpants', 'Calça militar', 'pants', '#4f5a3a', 3, { cap: [4, 3], armor: .05, w: .9, tier: 3 });
  CL('workp', 'Calça de trabalho', 'pants', '#3a5a8a', 2, { cap: [3, 2], w: .8 });
  CL('thermp', 'Calça térmica', 'pants', '#3a3f44', 6, { cap: [2, 2], tier: 2, w: .5 });
  CL('shorts', 'Shorts', 'pants', '#a89968', 0, { cap: [2, 1], w: .3 });
  CL('sneaker', 'Tênis', 'feet', '#e6e0d0', 1, { w: .6, sz: [2, 2] });
  CL('lboots', 'Botas de couro', 'feet', '#4a2c18', 3, { w: 1, wp: .4, sz: [2, 2] });
  CL('mboots', 'Botas militares', 'feet', '#2a1e18', 3, { w: 1.2, wp: .5, armor: .1, sz: [2, 2], tier: 3 });
  CL('rboots', 'Galochas', 'feet', '#2e4a2e', 1, { w: .8, wp: 1, sz: [2, 2] });
  CL('sboots', 'Botas de neve', 'feet', '#6a5a4a', 7, { w: 1.4, wp: .8, sz: [2, 2], tier: 2 });
  CL('gleather', 'Luvas de couro', 'gloves', '#4a2c18', 1, { w: .2, sz: [2, 2] });
  CL('gwool', 'Luvas de lã', 'gloves', '#8a8a86', 3, { w: .2, sz: [2, 2] });
  CL('gtac', 'Luvas táticas', 'gloves', '#2a2a2c', 1.5, { w: .2, armor: .05, sz: [2, 2], tier: 3 });
  CL('cap', 'Boné', 'head', '#3f5470', 0, { w: .1, sz: [2, 1] });
  CL('beanie', 'Gorro de lã', 'head', '#8e3b30', 3, { w: .1, sz: [2, 1] });
  CL('ushanka', 'Ushanka', 'head', '#6a5a4a', 6, { w: .4, sz: [2, 2], tier: 2, reg: 'R' });
  CL('helmet', 'Capacete militar', 'head', '#4f5a3a', 1, { w: 1.2, armor: .5, sz: [2, 2], tier: 3, hd: 1 });
  CL('moto', 'Capacete de moto', 'head', '#2a2a2c', 1, { w: 1.2, armor: .4, sz: [2, 2], hd: 1 });
  CL('cowboy', 'Chapéu de caubói', 'head', '#8a5a34', 1, { w: .3, sz: [2, 2], reg: 'U' });
  CL('gasmask', 'Máscara de gás', 'face', '#2a3a2a', 0, { w: .8, rad: .6, sz: [2, 2], tier: 3 });
  CL('surgmask', 'Máscara cirúrgica', 'face', '#8ab0c0', 0, { w: .02, sz: [1, 1], rad: .1 });
  CL('balacl', 'Balaclava', 'face', '#222222', 2, { w: .1, sz: [1, 1] });
  CL('sunglass', 'Óculos de sol', 'eyes', '#222222', 0, { w: .05, sz: [2, 1] });
  CL('goggles', 'Óculos de proteção', 'eyes', '#8ab0c0', 0, { w: .1, sz: [2, 1] });
  CL('bpschool', 'Mochila escolar', 'back', '#3f5470', 0, { cap: [5, 4], w: .6, tier: 1 });
  CL('bphike', 'Mochila de caminhada', 'back', '#8a2a20', 0, { cap: [7, 6], w: 1.2, tier: 2 });
  CL('bpalice', 'Mochila militar ALICE', 'back', '#4f5a3a', 0, { cap: [8, 7], w: 2, tier: 3 });
  CL('bpleather', 'Mochila de couro', 'back', '#6a4228', 0, { cap: [6, 5], w: 1.5, loot: 0 });
  CL('waist', 'Bolsa de cintura', 'belt', '#3a3f44', 0, { cap: [3, 2], w: .3, sz: [2, 1] });
  CL('belt', 'Cinto de utilidades', 'belt', '#4a2c18', 0, { cap: [4, 1], w: .5, sz: [2, 1], tier: 2 });

  // ---------- ARMAS BRANCAS ----------
  // id, nome, dano, cooldown, peso, tamanho, flags
  const MEL = [
    ['kabar', 'Faca KA-BAR USMC', 24, .4, .4, [1, 2], 'cut'], ['m9bay', 'Baioneta M9', 20, .4, .5, [1, 2], 'cut'],
    ['akbay', 'Baioneta AKM', 20, .4, .4, [1, 2], 'cut'], ['mosbay', 'Baioneta Mosin', 22, .45, .5, [1, 2], 'cut'],
    ['nr2', 'Faca NR-2 (Spetsnaz)', 22, .4, .4, [1, 2], 'cut'], ['finka', 'Faca Finka NKVD', 20, .4, .3, [1, 2], 'cut'],
    ['victor', 'Victorinox Swiss Army', 9, .35, .1, [1, 1], 'cut'], ['opinel', 'Opinel nº 8', 11, .35, .1, [1, 1], 'cut'],
    ['bowie', 'Faca Bowie', 26, .45, .5, [1, 2], 'cut'], ['buck', 'Buck 119', 24, .4, .4, [1, 2], 'cut'],
    ['leather', null], ['tomahawk', 'Tomahawk CRKT', 32, .55, .7, [1, 3], 'axe'],
    ['machete', 'Machete Tramontina', 36, .55, .6, [1, 3], 'cut'], ['estwingh', 'Machado Estwing', 34, .6, 1, [1, 3], 'axe'],
    ['fiskars', 'Machado Fiskars X7', 32, .6, 1, [1, 3], 'axe'], ['fireaxe', 'Machado de bombeiro (Halligan)', 58, .9, 3, [2, 4], 'axe'],
    ['hammer', 'Martelo Estwing', 28, .55, .8, [1, 2], ''], ['crowbar', 'Pé de cabra', 40, .7, 2, [1, 4], ''],
    ['bat', 'Taco Louisville Slugger', 38, .7, 1, [1, 4], ''], ['sledge', 'Marreta', 62, 1.1, 4, [2, 4], ''],
    ['mpl50', 'Pá militar MPL-50', 42, .7, 1, [1, 3], ''], ['pickaxe', 'Picareta', 54, 1, 3, [2, 4], ''],
    ['sickle', 'Foice', 26, .5, .6, [1, 3], 'cut'], ['saw', 'Serra', 22, .5, .6, [1, 3], 'cut'],
    ['pr24', 'Cassetete PR-24', 30, .5, .6, [1, 3], ''], ['katana', 'Katana', 56, .55, 1.2, [1, 4], 'cut'],
    ['pipe', 'Cano de aço', 34, .65, 2, [1, 3], ''], ['nailbat', 'Taco com pregos', 46, .75, 1.3, [1, 4], '']
  ];
  for (const m of MEL) {
    if (!m[1]) continue;
    D(m[0], m[1], 'melee', { dmg: m[2], cd: m[3], w: m[4], sz: m[5], cut: /cut/.test(m[6]), axe: /axe/.test(m[6]), col: '#a3adb3', tier: m[2] > 45 ? 3 : 1, loot: m[0] === 'victor' || m[0] === 'opinel' ? 1.5 : .8 });
  }

  // ---------- CALIBRES / MUNIÇÃO REAIS ----------
  // dmg por projétil, noise (raio em tiles), extras
  K.CAL = {
    '.22 LR': { dmg: 12, noise: 40, st: 60 }, '.32 ACP': { dmg: 16, noise: 45, st: 30 }, '.380 ACP': { dmg: 18, noise: 48, st: 30 },
    '9×18': { dmg: 19, noise: 50, st: 40 }, '9×19': { dmg: 22, noise: 55, st: 40 }, '9×39': { dmg: 30, noise: 30, st: 20 },
    '7.62×25': { dmg: 24, noise: 60, st: 40 }, '.38 Special': { dmg: 22, noise: 55, st: 30 }, '.357 Magnum': { dmg: 36, noise: 75, st: 30 },
    '.44 Magnum': { dmg: 46, noise: 85, st: 20 }, '.45 ACP': { dmg: 26, noise: 58, st: 30 }, '.45 Colt': { dmg: 30, noise: 70, st: 30 },
    '.40 S&W': { dmg: 25, noise: 58, st: 30 }, '.50 AE': { dmg: 55, noise: 95, st: 14 }, '5.7×28': { dmg: 20, noise: 60, st: 50 },
    '4.6×30': { dmg: 20, noise: 60, st: 40 }, '7.62×38R': { dmg: 22, noise: 55, st: 28 },
    '12 ga': { dmg: 11, noise: 100, st: 16, pellets: 8 }, '23×75mmR': { dmg: 95, noise: 115, st: 6, pellets: 1 },
    '5.56×45': { dmg: 30, noise: 100, st: 40 }, '5.45×39': { dmg: 30, noise: 100, st: 40 }, '7.62×39': { dmg: 38, noise: 105, st: 40 },
    '7.62×51': { dmg: 45, noise: 115, st: 30 }, '7.62×54R': { dmg: 48, noise: 118, st: 30 }, '.30-06': { dmg: 47, noise: 115, st: 30 },
    '.303 British': { dmg: 44, noise: 112, st: 30 }, '8×57 IS': { dmg: 46, noise: 115, st: 30 }, '.30-30': { dmg: 38, noise: 100, st: 30 },
    '.30 Carbine': { dmg: 25, noise: 85, st: 30 }, '7.7×58': { dmg: 42, noise: 110, st: 30 }, '.50 BMG': { dmg: 120, noise: 140, st: 10 },
    '40 mm': { dmg: 0, noise: 100, st: 4, expl: 4, edmg: 140 }, 'PG-7V': { dmg: 0, noise: 120, st: 2, expl: 5, edmg: 230 },
    'Flare': { dmg: 0, noise: 30, st: 4, flare: 1 }, 'Flecha': { dmg: 45, noise: 5, st: 10, arrow: 1 }, 'Virote': { dmg: 55, noise: 8, st: 10, arrow: 1 }
  };
  const calId = c => 'a_' + c.replace(/[^0-9A-Za-z]/g, '');
  K.calId = calId;
  for (const c in K.CAL) {
    const k = K.CAL[c];
    const nm = c === 'Flare' ? 'Cartucho sinalizador' : c === 'Flecha' ? 'Flechas' : c === 'Virote' ? 'Virotes' : c === '40 mm' ? 'Granada 40 mm (M79)' : c === 'PG-7V' ? 'Foguete PG-7V' : 'Munição ' + c;
    D(calId(c), nm, 'ammo', { cal: c, stack: k.st, w: .03, col: '#c9a24a', loot: k.expl ? .25 : (k.arrow ? .5 : 1), tier: k.expl ? 4 : (k.dmg > 100 ? 4 : 1) });
  }

  // ---------- ARMAS DE FOGO (120 modelos reais) ----------
  // nome | tipo | calibre | modo | cad | carr | alcance | recuo | kg | regiões | tier
  // modo: A auto, S semi, B ferrolho/ação por alavanca-bomba, D cano duplo, L lançador, F sinalizador, X arco/besta
  // regiões: R=Rússia/Ucrânia  B=Brasil  U=EUA  E=Egito  W=mundo todo
  const GUNS = `Colt M1911A1|pis|.45 ACP|S|300|7|40|6|1.1|UW|2
Beretta 92FS|pis|9×19|S|350|15|40|4|.95|WBE|2
Glock 17|pis|9×19|S|400|17|40|4|.65|WUB|2
Glock 19|pis|9×19|S|400|15|38|4|.6|WUB|2
SIG Sauer P226|pis|9×19|S|380|15|40|4|.85|WU|2
SIG Sauer P320|pis|9×19|S|380|17|40|4|.8|U|2
CZ 75|pis|9×19|S|380|16|40|4|1|WE|2
Browning Hi-Power|pis|9×19|S|360|13|40|4|.9|WE|2
Walther PPK|pis|.380 ACP|S|300|7|30|4|.57|W|2
Walther P38|pis|9×19|S|300|8|38|4|.8|RE|1
Luger P08|pis|9×19|S|280|8|38|4|.87|RE|1
Makarov PM|pis|9×18|S|330|8|32|3|.73|R|1
Tokarev TT-33|pis|7.62×25|S|340|8|38|4|.85|RE|1
Stechkin APS|pis|9×18|A|750|20|32|6|1|R|2
Desert Eagle .50 AE|pis|.50 AE|S|200|7|45|10|1.8|UW|3
Smith & Wesson Model 29|pis|.44 Magnum|S|200|6|45|9|1.3|U|2
Smith & Wesson Model 10|pis|.38 Special|S|240|6|35|4|.9|UB|1
Colt Python|pis|.357 Magnum|S|220|6|42|7|1.2|U|2
Colt Single Action Army|pis|.45 Colt|S|100|6|35|6|1.1|UE|1
Ruger Mark IV|pis|.22 LR|S|400|10|30|1|.95|U|1
Heckler & Koch USP|pis|9×19|S|380|15|40|4|.75|WE|2
FN Five-seveN|pis|5.7×28|S|420|20|42|3|.6|W|3
Taurus PT92|pis|9×19|S|350|15|40|4|.95|B|2
Taurus Model 85|pis|.38 Special|S|240|5|30|4|.6|B|1
Taurus RT 608|pis|.357 Magnum|S|220|8|42|7|1.2|B|2
Nagant M1895|pis|7.62×38R|S|180|7|35|5|.8|R|1
Mauser C96|pis|7.62×25|S|300|10|42|5|1.1|RE|2
Heckler & Koch MP5A3|smg|9×19|A|800|30|45|3|2.5|W|3
Heckler & Koch MP5K|smg|9×19|A|900|30|35|4|2|W|3
Heckler & Koch MP7A1|smg|4.6×30|A|950|40|45|2|1.9|W|4
Heckler & Koch UMP45|smg|.45 ACP|A|600|25|42|3|2.3|W|3
IMI Uzi|smg|9×19|A|600|32|38|4|3.5|WE|3
IMI Mini-Uzi|smg|9×19|A|950|25|30|5|2.7|WE|3
Thompson M1928A1|smg|.45 ACP|A|700|30|38|5|4.9|U|2
M3 Grease Gun|smg|.45 ACP|A|450|30|35|4|3.7|U|2
PPSh-41|smg|7.62×25|A|900|71|40|5|3.6|RE|2
PPS-43|smg|7.62×25|A|700|35|40|4|3|R|2
Ingram MAC-10|smg|.45 ACP|A|1090|30|28|6|2.8|U|2
Škorpion vz. 61|smg|.32 ACP|A|850|20|28|3|1.3|RE|2
Sterling L2A3|smg|9×19|A|550|34|40|3|2.7|W|2
MP40|smg|9×19|A|500|32|38|3|4|RE|2
FN P90|smg|5.7×28|A|900|50|50|2|2.6|W|4
PP-19 Bizon|smg|9×19|A|650|64|42|3|2.8|R|3
KRISS Vector|smg|.45 ACP|A|1200|25|40|2|2.7|U|4
Taurus SMT40|smg|.40 S&W|A|900|30|40|4|3|B|3
Remington 870|shg|12 ga|B|60|6|25|9|3.6|UW|2
Mossberg 500|shg|12 ga|B|60|6|25|9|3.3|UW|2
Benelli M4 Super 90|shg|12 ga|S|180|7|28|8|3.8|W|3
Winchester M1897|shg|12 ga|B|55|5|24|9|3.6|U|2
Winchester 1887|shg|12 ga|B|50|5|24|10|3.7|U|2
Ithaca 37|shg|12 ga|B|55|4|24|9|3|U|2
Saiga-12|shg|12 ga|S|150|8|26|8|3.6|R|3
Franchi SPAS-12|shg|12 ga|S|120|8|28|9|4.2|W|3
Browning Auto-5|shg|12 ga|S|150|5|26|8|3.9|U|2
Stoeger Coach Gun|shg|12 ga|D|120|2|24|10|3|UEB|1
Baikal IZh-27|shg|12 ga|D|120|2|24|9|3.2|R|1
Remington 1100|shg|12 ga|S|140|4|26|8|3.5|U|2
KS-23|shg|23×75mmR|B|40|3|24|14|3.8|R|4
AK-47|ar|7.62×39|A|600|30|70|7|4.3|RE|3
AKM|ar|7.62×39|A|600|30|70|7|3.1|RE|3
AK-74|ar|5.45×39|A|650|30|75|5|3.3|R|3
AKS-74U|ar|5.45×39|A|700|30|50|6|2.7|R|3
M16A1|ar|5.56×45|A|800|20|80|5|3.1|U|3
M16A2|ar|5.56×45|A|800|30|80|5|3.4|U|3
M4A1|ar|5.56×45|A|800|30|75|5|3|UW|3
Colt AR-15 SP1|ar|5.56×45|S|400|20|75|4|3|U|2
Heckler & Koch HK416|ar|5.56×45|A|750|30|80|4|3.5|W|4
Heckler & Koch G3|ar|7.62×51|A|550|20|85|8|4.4|WE|3
Heckler & Koch HK33|ar|5.56×45|A|750|25|75|5|3.6|WE|3
FN FAL|ar|7.62×51|A|650|20|85|8|4.3|WBE|3
IMBEL M964|ar|7.62×51|A|650|20|85|8|4.5|B|3
FN SCAR-H|ar|7.62×51|A|600|20|88|7|3.5|U|4
Steyr AUG|ar|5.56×45|A|680|30|78|4|3.6|W|4
FAMAS F1|ar|5.56×45|A|1000|25|75|5|3.6|W|4
SIG SG 550|ar|5.56×45|A|700|30|80|4|4.1|W|4
IMI Galil ARM|ar|5.56×45|A|650|35|78|5|4.3|WE|3
IMI Tavor TAR-21|ar|5.56×45|A|750|30|75|4|3|WE|4
Type 56|ar|7.62×39|A|650|30|68|7|3.5|ER|2
Taurus T4|ar|5.56×45|A|750|30|75|5|3.3|B|3
Enfield SA80 L85|ar|5.56×45|A|700|30|78|5|3.8|W|3
Mosin-Nagant 91/30|rif|7.62×54R|B|30|5|120|10|4|RE|2
Mosin-Nagant M44|rif|7.62×54R|B|30|5|100|11|3.9|RE|2
SKS|rif|7.62×39|S|200|10|75|6|3.9|RE|2
SVD Dragunov|rif|7.62×54R|S|90|10|140|8|4.3|R|4
VSS Vintorez|rif|9×39|A|800|20|70|3|2.6|R|4
M14|rif|7.62×51|S|180|20|110|9|5.1|U|3
M1 Garand|rif|.30-06|S|120|8|100|9|4.3|U|2
M1 Carbine|rif|.30 Carbine|S|200|15|60|4|2.4|U|2
Springfield M1903|rif|.30-06|B|35|5|120|10|3.9|U|2
Lee-Enfield No. 4 Mk I|rif|.303 British|B|40|10|110|9|4.1|WE|2
Mauser Karabiner 98k|rif|8×57 IS|B|35|5|115|10|3.9|WE|2
Arisaka Type 99|rif|7.7×58|B|35|5|110|9|3.8|W|1
Winchester Model 70|rif|7.62×51|B|40|5|130|8|3.5|U|3
Remington 700|rif|7.62×51|B|40|5|130|8|4.1|UW|3
Barrett M82A1|rif|.50 BMG|S|40|10|220|16|14|U|4
M24 SWS|rif|7.62×51|B|40|5|150|8|5.5|U|4
Ruger 10/22|rif|.22 LR|S|300|10|50|1|2.3|U|1
CBC 7022|rif|.22 LR|S|250|10|50|1|2.2|B|1
Marlin 336|rif|.30-30|B|100|6|80|6|3.1|U|2
Winchester 1873|rif|.45 Colt|B|90|10|55|6|3.5|UE|1
Winchester 1894|rif|.30-30|B|100|7|80|6|3.2|U|2
Browning BAR|rif|.30-06|S|500|4|100|9|4.4|U|3
Ruger Mini-14|rif|5.56×45|S|300|20|70|4|2.9|U|2
Mauser M98|rif|8×57 IS|B|35|5|115|10|4.1|W|2
Sako 85|rif|.30-06|B|40|5|130|8|3.6|W|3
Tikka T3|rif|7.62×51|B|40|3|130|8|3|W|3
CZ 527|rif|7.62×39|B|50|5|90|6|3.2|W|2
Remington 7600|rif|.30-06|B|120|4|110|8|3.5|U|2
PKM|mg|7.62×54R|A|650|100|100|9|8.4|RE|4
RPK|mg|7.62×39|A|600|40|90|7|4.8|RE|4
DP-28|mg|7.62×54R|A|550|47|100|9|9.1|R|3
M60|mg|7.62×51|A|550|100|100|9|10.4|U|4
M249 SAW|mg|5.56×45|A|800|100|95|6|7.5|U|4
MG 42|mg|8×57 IS|A|1200|50|100|9|11.6|W|4
Browning M1919|mg|.30-06|A|500|50|100|9|14|U|4
M79|spec|40 mm|L|20|1|60|8|2.7|U|4
RPG-7|spec|PG-7V|L|10|1|80|12|6.3|RE|4
Pistola sinalizadora Very|spec|Flare|F|20|1|40|2|.6|W|2
Besta Excalibur|spec|Virote|X|20|1|60|1|3.5|W|3
Arco recurvo Bear Archery|spec|Flecha|X|20|1|55|1|1|W|2`;
  K.GUNS = [];
  const GSZ = { pis: [2, 1], smg: [3, 2], shg: [5, 2], ar: [5, 2], rif: [6, 2], mg: [6, 3], spec: [4, 2] };
  GUNS.split('\n').forEach((ln, i) => {
    const p = ln.split('|');
    const id = 'g_' + i, cal = K.CAL[p[2]];
    const d = D(id, p[0], 'gun', {
      type: p[1], cal: p[2], mode: p[3], rpm: +p[4], mag: +p[5], rng: +p[6], rec: +p[7], w: +p[8], reg: p[9], tier: +p[10],
      sz: GSZ[p[1]].slice(), col: p[1] === 'pis' ? '#3a3f44' : '#5a6168', loot: 1, sup: p[0] === 'VSS Vintorez'
    });
    if (p[0] === 'Besta Excalibur' || p[0] === 'Arco recurvo Bear Archery') { d.sz = [4, 2]; }
    K.GUNS.push(d);
  });

  // ---------- TIPOS DE CONSTRUÇÃO / LOOT ----------
  // size [minw,maxw,minh,maxh], H altura da parede, cont tipos de container, n nº de containers, cats pesos de loot, z zumbis
  K.BK = {
    house: { size: [6, 9, 6, 8], H: 24, cont: [['cab', 3], ['fridge', 2], ['wardrobe', 2], ['desk', 1]], n: [3, 5], cats: { food: 3, drink: 2, med: 1, cloth: 3, tool: 2, mat: 1.5, melee: .6, ammo: .3, gun: .2, pack: .4 }, z: [0, 2], win: .8 },
    apartment: { size: [10, 14, 8, 11], H: 56, cont: [['cab', 3], ['fridge', 2], ['wardrobe', 2], ['desk', 1]], n: [5, 8], cats: { food: 3, drink: 2, med: 1, cloth: 3, tool: 2, mat: 1, melee: .5, ammo: .3, gun: .2, pack: .4 }, z: [1, 4], win: .9 },
    shop: { size: [9, 13, 7, 9], H: 28, cont: [['shelf', 4], ['fridge', 2], ['cab', 1]], n: [5, 8], cats: { food: 5, drink: 4, tool: 1, med: .6, misc: 1, mat: 1 }, z: [1, 3], win: .8 },
    pharmacy: { size: [8, 10, 7, 8], H: 28, cont: [['medcab', 4], ['shelf', 2]], n: [4, 6], cats: { med: 7, drink: 1, misc: 1 }, z: [1, 2], win: .8 },
    hospital: { size: [14, 20, 10, 14], H: 40, cont: [['medcab', 4], ['locker', 2], ['desk', 1]], n: [8, 12], cats: { med: 7, cloth: 1, tool: 1, drink: 1 }, z: [3, 7], win: .9, floor: 16, mat: { c: '#e0dcd4', pat: 'panel' } },
    police: { size: [10, 13, 8, 10], H: 28, cont: [['locker', 3], ['desk', 2], ['milcrate', 1]], n: [5, 7], cats: { gun: 2.5, ammo: 3, melee: 1, cloth: 2, med: 1, throw: .3 }, z: [1, 3], win: .6, mat: { c: '#2a3e5e', pat: 'panel' } },
    fire: { size: [10, 14, 8, 10], H: 30, cont: [['locker', 3], ['cab', 1], ['crate', 2]], n: [5, 7], cats: { tool: 3, melee: 2, cloth: 2, med: 1, mat: 1 }, z: [1, 2], win: .5, mat: { c: '#a8302a', pat: 'brick' } },
    school: { size: [14, 20, 9, 12], H: 32, cont: [['desk', 3], ['cab', 2], ['locker', 2]], n: [6, 9], cats: { food: 2, tool: 1, misc: 2, drink: 1, pack: 1.5, cloth: 1 }, z: [2, 5], win: .9 },
    church: { size: [9, 12, 9, 12], H: 40, cont: [['cab', 2], ['crate', 1]], n: [2, 3], cats: { misc: 2, food: 1, drink: 1, tool: .5 }, z: [1, 3], win: .6, mat: { c: '#b8b0a0', pat: 'stone' } },
    bar: { size: [8, 10, 7, 8], H: 26, cont: [['shelf', 3], ['fridge', 2]], n: [3, 5], cats: { drink: 5, food: 2, misc: 1 }, z: [1, 2], win: .8 },
    hotel: { size: [14, 18, 11, 14], H: 70, cont: [['wardrobe', 3], ['desk', 2], ['fridge', 1]], n: [8, 12], cats: { cloth: 2, food: 2, drink: 2, tool: 1, pack: 1.5, misc: 1, med: .5 }, z: [3, 6], win: .95 },
    warehouse: { size: [12, 18, 9, 13], H: 30, cont: [['crate', 4], ['shelf', 2]], n: [5, 8], cats: { tool: 3, mat: 4, ammo: .5, food: 1, melee: .8, kit: .5 }, z: [1, 3], win: .2, mat: { c: '#7a8a98', pat: 'tin' } },
    barn: { size: [10, 14, 8, 10], H: 28, cont: [['crate', 3], ['cab', 1]], n: [3, 5], cats: { tool: 2, mat: 3, food: 1, melee: 1 }, z: [0, 2], win: .2, mat: { c: '#8a2a20', pat: 'wood' } },
    factory: { size: [14, 20, 10, 14], H: 34, cont: [['crate', 3], ['locker', 2], ['shelf', 1]], n: [6, 9], cats: { tool: 4, mat: 4, melee: 1, med: .5 }, z: [2, 5], win: .3, mat: { c: '#8a8680', pat: 'panel' } },
    barracks: { size: [12, 16, 8, 10], H: 28, cont: [['milcrate', 3], ['locker', 3]], n: [6, 9], cats: { gun: 3, ammo: 4, cloth: 3, med: 2, food: 2, throw: 1, att: 1, pack: 1 }, z: [2, 5], win: .5, mat: { c: '#5a6040', pat: 'panel' }, mil: 1 },
    hangar: { size: [16, 22, 12, 16], H: 40, cont: [['milcrate', 2], ['crate', 3], ['locker', 1]], n: [6, 9], cats: { tool: 3, mat: 3, ammo: 2, gun: 1, cloth: 1 }, z: [2, 4], win: .1, mat: { c: '#7a8a98', pat: 'tin' } },
    terminal: { size: [18, 26, 12, 16], H: 40, cont: [['desk', 2], ['shelf', 2], ['locker', 2]], n: [8, 12], cats: { cloth: 2, food: 2, drink: 2, pack: 2.5, tool: 1, misc: 1 }, z: [4, 8], win: .95 },
    office: { size: [9, 13, 8, 10], H: 40, cont: [['desk', 3], ['cab', 2]], n: [4, 6], cats: { misc: 3, tool: 1, food: 1, drink: 1, pack: .5 }, z: [1, 3], win: .9 },
    station: { size: [14, 18, 8, 10], H: 32, cont: [['locker', 2], ['desk', 1], ['shelf', 1]], n: [5, 7], cats: { tool: 2, food: 1, cloth: 1, drink: 1, pack: 1, misc: 1 }, z: [2, 4], win: .6 },
    mosque: { size: [10, 13, 10, 13], H: 36, cont: [['cab', 2]], n: [2, 3], cats: { misc: 2, food: 1, drink: 1 }, z: [1, 3], win: .7 },
    museum: { size: [16, 22, 12, 16], H: 40, cont: [['cab', 3], ['crate', 2], ['desk', 1]], n: [8, 12], cats: { misc: 3, tool: 1, melee: 1.5, cloth: 1 }, z: [3, 6], win: .6 },
    mall: { size: [18, 26, 13, 17], H: 36, cont: [['shelf', 4], ['fridge', 2], ['cab', 2]], n: [10, 14], cats: { food: 3, drink: 3, cloth: 4, tool: 2, pack: 2, med: 1, misc: 1 }, z: [4, 8], win: .8 },
    cabin: { size: [6, 8, 6, 7], H: 22, cont: [['cab', 2], ['crate', 2], ['wardrobe', 1]], n: [3, 4], cats: { food: 2, tool: 3, mat: 2, melee: 1, gun: .6, cloth: 2, ammo: .6, med: .6 }, z: [0, 1], win: .6, mat: { c: '#7a5a30', pat: 'wood' } },
    bunker: { size: [9, 12, 8, 10], H: 22, cont: [['milcrate', 4], ['locker', 2]], n: [6, 8], cats: { gun: 3, ammo: 3, med: 3, food: 3, cloth: 2, att: 2, throw: 1 }, z: [0, 2], win: 0, mat: { c: '#4b4843', pat: 'panel' }, mil: 1 },
    garage: { size: [8, 11, 7, 9], H: 26, cont: [['crate', 3], ['locker', 1], ['shelf', 1]], n: [4, 6], cats: { tool: 4, mat: 3, misc: 1, kit: .3 }, z: [0, 2], win: .3 },
    container: { size: [6, 6, 3, 3], H: 22, cont: [['crate', 2]], n: [1, 2], cats: { mat: 3, tool: 2, misc: 2, cloth: 1 }, z: [0, 1], win: 0, mat: { c: '#7a5a30', pat: 'tin' } },
    tent: { size: [5, 6, 5, 6], H: 14, cont: [['milcrate', 2]], n: [2, 3], cats: { gun: 2, ammo: 3, cloth: 2, med: 1, food: 2, throw: .5 }, z: [0, 2], win: 0, mat: { c: '#4f5a3a', pat: 'tin' }, mil: 1 }
  };
  // tipos de container: nome, grade
  K.CT = {
    cab: ['Armário', 4, 3], fridge: ['Geladeira', 5, 4], wardrobe: ['Guarda-roupa', 5, 5], desk: ['Escrivaninha', 4, 3],
    shelf: ['Prateleira', 6, 3], medcab: ['Armário médico', 4, 3], locker: ['Armário de aço', 4, 5], crate: ['Caixote', 6, 4],
    milcrate: ['Caixa militar', 6, 5], car: ['Carro abandonado', 8, 5], bin: ['Lixeira', 4, 3], playercrate: ['Caixote', 7, 5], tent: ['Barraca', 8, 6]
  };

  // ---------- RECEITAS ----------
  // a,b ids (ou #flag), out [[id,q]], na/nb quantidades consumidas, keepA/keepB
  K.RECIPES = [
    { a: 'rag', b: '#cut', out: [['rags', 4]], keepB: 1, msg: 'Você rasgou o pano em tiras.' },
    { a: 'rags', b: 'stick', na: 2, out: [['splinti', 1]], msg: 'Tala improvisada pronta.' },
    { a: 'rags', b: 'alcohol', na: 2, out: [['bandimp', 2]], msg: 'Bandagens improvisadas com álcool.' },
    { a: 'rags', b: 'vodka', na: 2, out: [['bandimp', 2]], msg: 'Bandagens embebidas em vodka.' },
    { a: 'log', b: '#axe', out: [['plank', 4]], keepB: 1, msg: 'Você serrou tábuas.' },
    { a: 'log', b: '#cut', out: [['stick', 4]], keepB: 1, msg: 'Você cortou gravetos.' },
    { a: 'stick', b: 'lighter', na: 2, out: [['campkit', 1]], keepB: 1, msg: 'Gravetos prontos para uma fogueira.' },
    { a: 'stick', b: 'matches', na: 2, out: [['campkit', 1]], msg: 'Gravetos prontos para uma fogueira.' },
    { a: 'plank', b: 'nails', na: 3, nb: 6, out: [['cratekit', 1]], msg: 'Caixote montado.' },
    { a: 'plank', b: 'nails', na: 2, nb: 4, out: [['barrkit', 1]], msg: 'Barricada montada.', alt: 1 },
    { a: 'pelt', b: '#cut', out: [['leather', 2]], keepB: 1, msg: 'Você curtiu o couro.' },
    { a: 'stick', b: 'wire', out: [['rodh', 1]], msg: 'Vara improvisada.' },
    { a: 'rodh', b: 'hook', out: [['rodb', 1]], msg: 'Vara de pesca pronta.' },
    { a: 'stick', b: 'nails', na: 1, nb: 1, out: [['a_Flecha', 2]], msg: 'Flechas rústicas.' },
    { a: 'vodka', b: 'rags', nb: 2, out: [['molotov', 1]], msg: 'Coquetel molotov improvisado.' },
    { a: 'alcohol', b: 'rags', nb: 2, out: [['molotov', 1]], msg: 'Coquetel molotov improvisado.' }
  ];

  // ---------- POOLS DE LOOT ----------
  K.buildPools = function () {
    const P = K.POOLS = {};
    const cats = { food: [], drink: [], med: [], cloth: [], tool: [], mat: [], melee: [], ammo: [], gun: [], throw: [], att: [], kit: [], pack: [], misc: [] };
    for (const id in I) {
      const d = I[id];
      if (d.loot === 0) continue;
      if (d.cat === 'food') (d.wtr > 0 && !d.f ? cats.drink : (d.wtr > 0 && d.f <= 3 ? cats.drink : cats.food)).push(d);
      else if (d.cat === 'med') cats.med.push(d);
      else if (d.cat === 'cloth') (d.slot === 'back' ? cats.pack : cats.cloth).push(d);
      else if (d.cat === 'tool') { if (d.id === 'bottle' || d.id === 'canteen') cats.drink.push(d); else cats.tool.push(d); }
      else if (d.cat === 'mat') cats.mat.push(d);
      else if (d.cat === 'melee') cats.melee.push(d);
      else if (d.cat === 'ammo') cats.ammo.push(d);
      else if (d.cat === 'gun') cats.gun.push(d);
      else if (d.cat === 'throw') cats.throw.push(d);
      else if (d.cat === 'att') cats.att.push(d);
      else if (d.cat === 'kit') cats.kit.push(d);
    }
    cats.misc = cats.tool.concat(cats.mat).filter(d => d.tier <= 1);
    K.POOL = cats;
  };
  K.buildPools();
})(window.KZ);
