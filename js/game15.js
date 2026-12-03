'use strict';
// v12: interações estilo Project Zomboid — quadrado de destaque, menu de ações (tecla O), janelas (abrir/quebrar/espiar/barricar/passar),
//      portões, portas de fundo e internas, eletrodomésticos e móveis (fogão, pia, privada, TV, rádio, cama, sofá, máquina de lavar, estante)
(function (K) {
  const G = K.G, O = K.O, I = K.ITEMS, rnd = Math.random, def = id => I[id] || {};
  O.WINO = 36; O.GATEC = 37; O.GATEO = 38; K.SOLID[36] = 1; K.SOLID[37] = 1; K.SOLID[38] = 0; K.OPQ[36] = 0; K.OPQ[37] = 0; K.OPQ[38] = 0;
  const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const CTX = { stove: ['Forno', 3, 2], washer: ['Máquina de lavar', 4, 3], bed: ['Debaixo da cama', 4, 2], sofa: ['Almofadas do sofá', 3, 2], bookshelf: ['Estante', 5, 4], sink: ['Pia', 1, 1], toilet: ['Privada', 1, 1], tv: ['Televisão', 1, 1], radio: ['Rádio', 1, 1] };
  for (const k in CTX) K.CT[k] = CTX[k];
  const APPL = { stove: '🍳', sink: '🚰', toilet: '🚽', tv: '📺', radio: '📻', bed: '🛏️', sofa: '🛋️', washer: '🧺', bookshelf: '📚' };
  const NAME = { stove: 'Fogão', sink: 'Pia', toilet: 'Privada', tv: 'Televisão', radio: 'Rádio', bed: 'Cama', sofa: 'Sofá', washer: 'Máquina de lavar', bookshelf: 'Estante de livros' };

  // ---------- sprites dos móveis ----------
  const P3 = (dx, dy, z) => [16 + (dx - dy) * 16, 34 + (dx + dy) * 8 - z];
  function bx(x, hx, hy, z0, z1, cT, cL, cR, ox, oy) {
    ox = ox || 0; oy = oy || 0; const P = (a, b, z) => P3(a + ox, b + oy, z), poly = (pts, c) => { x.fillStyle = c; x.beginPath(); pts.forEach((p, k) => k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill(); };
    poly([P(-hx, hy, z0), P(hx, hy, z0), P(hx, hy, z1), P(-hx, hy, z1)], cL);
    poly([P(hx, -hy, z0), P(hx, hy, z0), P(hx, hy, z1), P(hx, -hy, z1)], cR);
    poly([P(-hx, -hy, z1), P(hx, -hy, z1), P(hx, hy, z1), P(-hx, hy, z1)], cT);
  }
  function mkSprite(type) {
    const c = document.createElement('canvas'); c.width = 32; c.height = 44; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; const sh = K.shade;
    const R = (px, py, w, h, col) => { x.fillStyle = col; x.fillRect(px, py, w, h); };
    const W = ['#5a4028', '#7a5a38', '#9a7648'];
    switch (type) {
      case 'stove': bx(x, .3, .3, 0, 15, '#2a2c30', '#d8d4c8', '#b0aca0'); R(8, 24, 12, 6, '#2a2c30'); R(9, 25, 10, 1, '#8a8e94'); R(6, 17, 3, 2, '#14161a'); R(11, 15, 3, 2, '#14161a'); R(18, 21, 3, 2, '#14161a'); break;
      case 'sink': bx(x, .34, .26, 0, 12, '#cfcabd', '#d8d4c8', '#b0aca0'); bx(x, .22, .14, 11, 12.5, '#7a8a94', '#5a6a74', '#4a5a64'); R(15, 18, 1, 5, '#9aa0a6'); R(15, 17, 3, 1, '#9aa0a6'); break;
      case 'toilet': bx(x, .2, .22, 0, 8, '#ece8dc', '#d8d4c8', '#b8b4a8'); bx(x, .12, .22, 8, 15, '#ece8dc', '#d8d4c8', '#b8b4a8', -.1, 0); bx(x, .14, .16, 8, 9, '#c8c4b8', '#aaa698', '#9a9688', .08, 0); break;
      case 'tv': bx(x, .3, .2, 0, 6, W[2], W[0], W[1]); bx(x, .26, .15, 6, 17, '#2a2a2e', '#3a3a40', '#16161a'); R(6, 20, 9, 7, '#27403c'); R(7, 21, 3, 1, '#4a6a64'); break;
      case 'radio': bx(x, .18, .12, 0, 9, '#8a5a30', '#6a4220', '#7a4e28'); R(9, 28, 5, 3, '#c8c0a0'); R(15, 27, 2, 2, '#14161a'); R(14, 25, 1, 5, '#b8b8b0'); break;
      case 'bed': bx(x, .42, .3, 0, 5, '#cfd6e0', '#7a6a58', '#5a4a3a'); bx(x, .12, .26, 5, 8, '#f2f0e8', '#d8d6cc', '#b8b6ac', -.28, 0); R(5, 24, 14, 1, '#8a9ab0'); break;
      case 'sofa': bx(x, .4, .24, 0, 8, '#a85a48', '#8a4a3a', '#6a382c'); bx(x, .4, .08, 8, 15, '#a05444', '#82443a', '#643428', 0, -.16); break;
      case 'washer': bx(x, .28, .28, 0, 18, '#e6e4dc', '#d6d4cc', '#b4b2aa'); R(10, 22, 7, 7, '#2a3238'); R(11, 23, 5, 5, '#5a6a74'); R(8, 16, 2, 1, '#c04a3a'); break;
      case 'bookshelf': bx(x, .4, .16, 0, 26, W[2], W[0], W[1]); for (let k = 0; k < 3; k++) { const y = 14 + k * 7; R(5, y, 12, 1, W[0]); for (let j = 0; j < 5; j++) R(6 + j * 2 + (k & 1), y - 5, 1 + (j & 1), 5, ['#a02a24', '#2a5a8a', '#d8b43a', '#3a6a4a', '#7a3a7a'][(j + k) % 5]); } break;
    }
    c.ax = 16; c.ay = 34; return c;
  }
  K.ixSprites = function () {
    const o = K.S && K.S.o; if (!o || !o.cont) return; for (const t in APPL) if (!o.cont[t]) o.cont[t] = mkSprite(t);
    if (!K.gateSpr) {
      const mk = (src, open) => { if (!src) return null; const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(src, 0, 0);
        if (open) { x.globalCompositeOperation = 'destination-out'; x.fillRect(src.width * .26, 0, src.width * .48, src.height); x.globalCompositeOperation = 'source-over'; } else { x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(150,100,50,.55)'; x.fillRect(0, 0, src.width, src.height); x.globalCompositeOperation = 'source-over'; x.fillStyle = '#e0d8b0'; x.fillRect(src.width * .46, src.height * .45, 3, 3); }
        c.ax = src.ax; c.ay = src.ay; return c; };
      const sp = { cx: mk(o.fenceX, false), cy: mk(o.fenceY, false), ox: mk(o.fenceX, true), oy: mk(o.fenceY, true) };
      K.gateSpr = (h, open) => h ? (open ? sp.ox : sp.cx) : (open ? sp.oy : sp.cy);
    }
  };

  // ---------- mundo: portas extras, portões, móveis ----------
  function genExtras(W) {
    const N = W.N, obj = W.obj, bid = W.bid; let doors = 0, apps = 0, gates = 0;
    const isDoor = v => v === O.DOORC || v === O.DOORO;
    const freeOut = (x, y) => W.inb(x, y) && !obj[y * N + x] && W.ter[y * N + x] > 1 && !bid[y * N + x];
    for (const b of W.blds) {
      if (!b || b.nfl === -1) continue; const cfg = K.BK && K.BK[b.kind]; if (cfg && cfg.mil) continue;
      // porta dos fundos (lado oposto à porta principal)
      if (b.door && b.w >= 6 && b.h >= 6 && hash(b.id, 3) < .8) {
        const side = (b.door[2] + 2) & 3; let x, y, ix, iy, ox, oy;
        if (side === 0 || side === 2) { x = b.x + 2 + Math.floor(hash(b.id, 5) * (b.w - 4)); y = side === 0 ? b.y : b.y + b.h - 1; ix = x; iy = side === 0 ? y + 1 : y - 1; ox = x; oy = side === 0 ? y - 1 : y + 1; }
        else { y = b.y + 2 + Math.floor(hash(b.id, 7) * (b.h - 4)); x = side === 3 ? b.x : b.x + b.w - 1; iy = y; ix = side === 3 ? x + 1 : x - 1; oy = y; ox = side === 3 ? x - 1 : x + 1; }
        if (W.inb(x, y) && obj[y * N + x] === O.WALL && !obj[iy * N + ix] && freeOut(ox, oy)) { obj[y * N + x] = O.DOORC; doors++; }
      }
      // portas internas (vãos de divisórias)
      for (let yy = b.y + 1; yy < b.y + b.h - 1; yy++) for (let xx = b.x + 1; xx < b.x + b.w - 1; xx++) {
        const i = yy * N + xx; if (obj[i] || bid[i] !== b.id) continue;
        if (obj[i - N] === O.WALL && obj[i + N] === O.WALL && !obj[i - 1] && !obj[i + 1]) { obj[i] = O.DOORC; doors++; }       // vão de 1 tile em divisória vertical
        else if (obj[i - 1] === O.WALL && obj[i + 1] === O.WALL && !obj[i - N] && !obj[i + N]) { obj[i] = O.DOORC; doors++; }
      }
    }
    // vãos de 2 tiles: o segundo tile fica ao lado de uma porta nova
    for (const b of W.blds) {
      if (!b) continue; const cfg = K.BK && K.BK[b.kind]; if (cfg && cfg.mil) continue;
      for (let yy = b.y + 1; yy < b.y + b.h - 1; yy++) for (let xx = b.x + 1; xx < b.x + b.w - 1; xx++) {
        const i = yy * N + xx; if (obj[i] || bid[i] !== b.id) continue;
        const up = obj[i - N], dn = obj[i + N], lf = obj[i - 1], rt = obj[i + 1];
        if ((up === O.WALL && isDoor(dn)) || (dn === O.WALL && isDoor(up))) { if (obj[i - 1] !== O.WALL && obj[i + 1] !== O.WALL && lf === 0 && rt === 0) { obj[i] = O.DOORC; doors++; } }
        else if ((lf === O.WALL && isDoor(rt)) || (rt === O.WALL && isDoor(lf))) { if (up === 0 && dn === 0) { obj[i] = O.DOORC; doors++; } }
      }
    }
    // móveis e eletrodomésticos
    const KIND = { house: ['bed', 'sofa', 'tv', 'stove', 'sink', 'toilet', 'washer', 'radio', 'bookshelf'], apartment: ['bed', 'sofa', 'tv', 'stove', 'sink', 'toilet', 'washer', 'radio'], hotel: ['bed', 'tv', 'sink', 'toilet', 'radio'], shop: ['radio', 'sink', 'tv'], bar: ['radio', 'sink', 'tv', 'stove'], school: ['bookshelf', 'sink', 'toilet'], hospital: ['bed', 'sink', 'toilet', 'tv'], pharmacy: ['sink'], police: ['radio', 'sink', 'toilet'], fire: ['radio', 'sink', 'bed', 'stove'], church: ['bookshelf'] };
    for (const b of W.blds) {
      if (!b) continue; const kinds = KIND[b.kind]; if (!kinds) continue; const cand = [];
      for (let yy = b.y + 1; yy < b.y + b.h - 1; yy++) for (let xx = b.x + 1; xx < b.x + b.w - 1; xx++) {
        const i = yy * N + xx; if (obj[i] || bid[i] !== b.id || W.ter[i] <= 1) continue;
        if (obj[i - 1] !== O.WALL && obj[i + 1] !== O.WALL && obj[i - N] !== O.WALL && obj[i + N] !== O.WALL) continue;
        let bad = false; for (let a = -1; a <= 1 && !bad; a++) for (let c = -1; c <= 1; c++) { const v = obj[i + a + c * N]; if (isDoor(v) || v === O.STAIR || v === O.STAIR2) { bad = true; break; } }
        if (b.door && Math.abs(xx - b.door[0]) + Math.abs(yy - b.door[1]) < 3) bad = true;
        if (!bad) cand.push([xx, yy, hash(xx, yy * 7 + b.id)]);
      }
      cand.sort((p, q) => p[2] - q[2]); const n = Math.min(cand.length, 2 + Math.floor(hash(b.id, 11) * 3)), used = [], pl = [];
      const order = kinds.slice().sort((p, q) => hash(p.length + b.id, q.charCodeAt(0)) - .5);
      for (let k = 0; k < cand.length && pl.length < n; k++) {
        const [cx, cy] = cand[k]; if (used.some(u => Math.abs(u[0] - cx) + Math.abs(u[1] - cy) < 2)) continue;
        const type = order[pl.length % order.length]; const c = W.addCont(cx, cy, type, b.kind, b.tier, b.id); c.appl = true; used.push([cx, cy]); pl.push(type); apps++;
      }
    }
    // portões nas cercas
    for (let y = 4; y < N - 4; y++) for (let x = 4; x < N - 4; x++) {
      const i = y * N + x; if (obj[i] !== O.FENCE) continue; if (hash(x, y) > .09) continue;
      const hz = obj[i - 1] === O.FENCE && obj[i + 1] === O.FENCE && obj[i - N] !== O.FENCE && obj[i + N] !== O.FENCE, vt = obj[i - N] === O.FENCE && obj[i + N] === O.FENCE && obj[i - 1] !== O.FENCE && obj[i + 1] !== O.FENCE;
      if ((hz || vt) && !W.solid(hz ? x : x - 1, hz ? y - 1 : y) && !W.solid(hz ? x : x + 1, hz ? y + 1 : y)) { obj[i] = O.GATEC; gates++; }
    }
    K.ixStats = { doors, apps, gates };
  }
  const bStart = G.start;
  G.start = function () {
    bStart.apply(G, arguments); const W = G.W; if (!W) return; K.ixSprites(); if (W.ixDone) return; W.ixDone = true;
    try { genExtras(W); } catch (e) { console.error('ix', e); }
  };

  // ---------- helpers de ação ----------
  const P_ = () => G.P;
  const give = (id, q) => { const it = K.item(id, q || 1); if (!K.addToInv(P_(), it)) G.dropItem(it); };
  const has = (id, n) => { const f = K.findItem(P_(), q => q.id === id && (q.q || 1) >= (n || 1)); return f; };
  const tileOf = (x, y) => y * G.W.N + x;
  function beyond(x, y) { // lado oposto de uma janela/portão
    const P = P_(), W = G.W, vx = x + .5 - P.x, vy = y + .5 - P.y; let nx = x + .5, ny = y + .5; if (Math.abs(vx) > Math.abs(vy)) nx += Math.sign(vx) * 1.0; else ny += Math.sign(vy) * 1.0;
    return W.solid(Math.floor(nx), Math.floor(ny)) ? null : [nx, ny];
  }
  function climb(x, y, cost, label) {
    const P = P_(), to = beyond(x, y); if (!to) { G.msg('Não dá para passar: algo bloqueia do outro lado.', '#a89968'); return; }
    if (P.sta < cost) { G.msg('Sem fôlego.', '#a89968'); return; }
    G.act(label, 1.6, () => { P.x = to[0]; P.y = to[1]; P.sta = Math.max(0, P.sta - cost); G.noise(P.x, P.y, 9, 'vault'); if (K.Audio) K.Audio.swish(); });
  }
  function peek(x, y) {
    G.act('Espiando...', 1.8, () => {
      let n = 0; for (const z of G.zs) if (!z.dead && Math.hypot(z.x - x, z.y - y) < 11) n++;
      G.msg(n === 0 ? 'Você não vê nem ouve nada.' : n < 3 ? 'Você vê ' + n + ' vulto(s) se arrastando lá dentro.' : 'Há muitos vultos lá dentro (' + n + '+). Melhor não entrar.', n ? '#d8a860' : '#a8c890');
    });
  }
  function cutRisk() { const P = P_(); const gl = P.eq && P.eq.hands; if (rnd() < .3) { G.hurtP(3, 'Corte no vidro', { bleedCh: .5 }); G.msg('Você se cortou no vidro!', '#c04a3a'); } }

  // ---------- candidatos de interação ----------
  const cache = new Map();
  function scan() {
    const P = G.P, W = G.W, cx = Math.floor(P.x), cy = Math.floor(P.y); let best = null;
    for (let y = cy - 2; y <= cy + 2; y++) for (let x = cx - 2; x <= cx + 2; x++) {
      if (!W.inb(x, y)) continue; const i = y * W.N + x, o = W.obj[i]; let c = null;
      if (o === O.DOORC || o === O.DOORO) { if (o === O.DOORC && W.lock && W.lock.has(i)) continue; c = doorC(x, y, o === O.DOORC); }
      else if (o === O.WIN || o === O.WINO) c = winC(x, y, o === O.WINO);
      else if (o === O.GATEC || o === O.GATEO) c = gateC(x, y, o === O.GATEO);
      else if (o === O.CONT) { const ct = W.conts[W.aux[i] - 1]; if (ct && APPL[ct.type]) c = applC(x, y, ct); }
      if (!c) continue; const d = Math.hypot(x + .5 - P.x, y + .5 - P.y) + (c.kind === 'door' ? .15 : 0); c.d = d;
      if (d < (c.kind === 'win' ? 1.9 : 2.0) && (!best || d < best.d)) best = c;
    }
    return best;
  }
  function doorC(x, y, closed) {
    const W = G.W, opts = [{ t: closed ? 'Abrir porta' : 'Fechar porta', fn: () => { W.toggleDoor(x, y); if (K.Audio) K.Audio.door(0); G.noise(x, y, 7, 'door'); } }];
    if (closed) opts.push({ t: 'Escutar à porta', fn: () => peek(x, y) });
    return { type: 'ix', kind: 'door', x, y, ic: '🚪', title: 'Porta', text: (closed ? 'Abrir' : 'Fechar') + ' porta', opts };
  }
  function winC(x, y, open) {
    const W = G.W, i = tileOf(x, y), opts = [];
    if (!open) {
      opts.push({ t: 'Abrir janela', fn: () => { W.obj[i] = O.WINO; if (K.Audio) K.Audio.door(0); G.noise(x, y, 5, 'door'); } });
      opts.push({ t: 'Espiar pela janela', fn: () => peek(x, y) });
      opts.push({ t: 'Quebrar janela (barulho!)', fn: () => G.act('Quebrando...', 1.1, () => { W.obj[i] = O.LOW; G.noise(x, y, 32, 'glass'); if (K.Audio) K.Audio.glass(); G.fxSpark(x + .5, y + .5, '#cfe8ea', 6); cutRisk(); }) });
    } else {
      opts.push({ t: 'Passar pela janela', fn: () => climb(x, y, 14, 'Passando pela janela...') });
      opts.push({ t: 'Fechar janela', fn: () => { W.obj[i] = O.WIN; if (K.Audio) K.Audio.door(0); } });
    }
    const pl = has('plank', 2), nl = has('nails', 4);
    opts.push({ t: 'Barricar janela (2 tábuas + 4 pregos)', dis: !pl || !nl ? 'Precisa de 2 tábuas e 4 pregos.' : '', fn: () => G.act('Barricando...', 4, () => { G.detachN(pl.it, 2); G.detachN(nl.it, 4); W.obj[i] = O.BARR; G.noise(x, y, 14, 'bash'); G.msg('Janela barricada.', '#d8c898'); if (K.UI) K.UI.refresh(); }) });
    return { type: 'ix', kind: 'win', x, y, ic: '🪟', title: open ? 'Janela (aberta)' : 'Janela', text: open ? 'Passar pela janela' : 'Abrir janela', opts };
  }
  function gateC(x, y, open) {
    const W = G.W, i = tileOf(x, y), P = G.P, opts = [];
    if (!open) { opts.push({ t: 'Abrir portão', fn: () => { W.obj[i] = O.GATEO; if (K.Audio) K.Audio.door(0); G.noise(x, y, 10, 'door'); } }); opts.push({ t: 'Escalar portão', fn: () => climb(x, y, 20, 'Escalando...') }); }
    else opts.push({ t: 'Fechar portão', dis: Math.floor(P.x) === x && Math.floor(P.y) === y ? 'Saia da frente do portão.' : '', fn: () => { W.obj[i] = O.GATEC; if (K.Audio) K.Audio.door(0); G.noise(x, y, 10, 'door'); } });
    return { type: 'ix', kind: 'gate', x, y, ic: '🚧', title: 'Portão', text: open ? 'Fechar portão' : 'Abrir portão', opts };
  }
  const LINES = ['…chiado… "…mantenham-se em suas casas…" …chiado…', '…uma voz repete coordenadas de um posto de evacuação, depois silêncio.', '…música clássica distorcida e uma contagem regressiva sem fim.', '…"…não toquem nos infectados…" …o sinal some.', '…estática pura. Nada além de um zumbido grave.'];
  function applC(x, y, c) {
    const W = G.W, i = tileOf(x, y), P = G.P, t = c.type, opts = []; const open = () => G.openContainer(c);
    const remove = () => { W.obj[i] = 0; W.aux[i] = 0; c.gone = true; };
    const fillOne = (dirtyP) => { const f = K.findItem(P, q => def(q.id).liq != null && (q.ml || 0) < def(q.id).liq); if (!f) { G.msg('Você não tem recipiente vazio.', '#a89968'); return false; } f.it.ml = def(f.it.id).liq; f.it.dirty = rnd() < dirtyP; G.msg(f.it.dirty ? 'Água turva... melhor ferver.' : 'Recipiente cheio de água.', '#6fa4ae'); if (K.UI) K.UI.refresh(); return true; };
    if (c.water == null) c.water = t === 'sink' ? 2 + Math.floor(hash(c.id, 9) * 5) : t === 'toilet' ? 1 + Math.floor(hash(c.id, 4) * 2) : 0;
    if (t === 'stove') {
      opts.push({ t: 'Abrir forno', fn: open });
      const raw = []; const seen = {}; for (const it of (K.invItems ? K.invItems(P) : [])) { const d = def(it.id); if (d.cook && !seen[it.id]) { seen[it.id] = 1; raw.push(it); } }
      if (!K.invItems) { const f = K.findItem(P, q => !!def(q.id).cook); if (f) raw.push(f.it); }
      if (raw.length) for (const it of raw.slice(0, 3)) opts.push({ t: 'Cozinhar ' + def(it.id).name, fn: () => G.act('Cozinhando no fogão...', 5, () => { const d = def(it.id); it.id = d.cook; it.born = G.T.tot; G.msg('Cozido: ' + def(it.id).name + '.', '#d9722e'); G.xp && G.xp('cook', 6); if (K.UI) K.UI.refresh(); }) });
      else opts.push({ t: 'Cozinhar', dis: 'Sem comida crua para cozinhar.', fn: () => { } });
    } else if (t === 'sink') {
      opts.push({ t: 'Beber água da torneira', dis: c.water <= 0 ? 'A torneira está seca.' : '', fn: () => G.act('Bebendo...', 2.2, () => { if (c.water <= 0) return; c.water--; P.water = Math.min(100, P.water + 20); G.msg(rnd() < .15 ? 'Água com gosto estranho...' : 'Água fresca.', '#6fa4ae'); if (rnd() < .15) P.cholera = Math.max(P.cholera || 0, 40); if (K.Audio) K.Audio.eat(true); }) });
      opts.push({ t: 'Encher recipiente', dis: c.water <= 0 ? 'A torneira está seca.' : '', fn: () => G.act('Enchendo...', 3, () => { if (c.water > 0 && fillOne(.15)) c.water--; }) });
    } else if (t === 'toilet') {
      opts.push({ t: 'Pegar água do tanque', dis: c.water <= 0 ? 'O tanque está vazio.' : '', fn: () => G.act('Pegando água do tanque...', 3, () => { if (c.water > 0 && fillOne(.3)) c.water--; }) });
      opts.push({ t: 'Beber da privada (nojento)', fn: () => G.act('Bebendo...', 2, () => { P.water = Math.min(100, P.water + 8); P.cholera = Math.max(P.cholera || 0, 70); G.msg('Eca. Você se sente mal.', '#8a9a50'); }) });
    } else if (t === 'tv') {
      opts.push({ t: 'Ligar TV', fn: () => G.msg('Sem energia elétrica. A tela continua escura.', '#a89968') });
      const tool = K.findItem(P, q => def(q.id).cut || q.id === 'hammer');
      opts.push({ t: 'Desmontar (precisa de faca/martelo)', dis: tool ? '' : 'Precisa de uma ferramenta.', fn: () => G.act('Desmontando...', 7, () => { G.noise(x, y, 14, 'bash'); give('wire', 1 + (rnd() < .5 ? 1 : 0)); give('scrap', 1 + (rnd() < .5 ? 1 : 0)); if (rnd() < .25) give('battery'); remove(); G.msg('Você desmontou a TV e recuperou peças.', '#d8c898'); G.xp && G.xp('mech', 8); }) });
    } else if (t === 'radio') {
      opts.push({ t: 'Sintonizar', dis: has('battery') ? '' : 'Precisa de pilhas.', fn: () => G.act('Sintonizando...', 3, () => { G.msg(LINES[Math.floor(rnd() * LINES.length)], '#c8d8e0'); G.noise(x, y, 22, 'radio'); }) });
      opts.push({ t: 'Levar o rádio', fn: () => { give('radio'); remove(); G.msg('Você pegou o rádio.', '#d8c898'); } });
    } else if (t === 'bed') {
      opts.push({ t: 'Dormir', fn: () => G.key('KeyY') }); opts.push({ t: 'Vasculhar debaixo da cama', fn: open });
    } else if (t === 'sofa') {
      opts.push({ t: 'Sentar e descansar', fn: () => G.act('Descansando...', 9, () => { P.pan = Math.max(0, (P.pan || 0) - 25); P.fat = Math.max(0, (P.fat || 0) - 4); G.msg('Você respira fundo e relaxa um pouco.', '#a8c890'); }) });
      opts.push({ t: 'Procurar nas almofadas', fn: open });
    } else if (t === 'washer') {
      opts.push({ t: 'Abrir máquina de lavar', fn: open });
    } else if (t === 'bookshelf') {
      const left = c.reads == null ? 3 : c.reads;
      opts.push({ t: 'Ler um livro', dis: left <= 0 ? 'Nada de útil restou.' : '', fn: () => G.act('Lendo...', 12, () => { c.reads = left - 1; const sk = K.SK[Math.floor(rnd() * K.SK.length)]; G.xp(sk[0], 35); G.msg('Você aprendeu algo sobre ' + sk[1] + '.', '#e8d060'); }) });
      opts.push({ t: 'Procurar na estante', fn: open });
    }
    return { type: 'ix', kind: 'appl', x, y, ic: APPL[t], title: NAME[t], text: NAME[t] + ' — ações', multi: true, opts };
  }

  // ---------- findInteract / interact ----------
  const bFind = G.findInteract, bInter = G.interact, bKey = G.key, bUpd = G.update;
  const PRIO = { item: 1, stair: 1, lockdoor: 1, skin: 1, corpse: 1, plot: 1 };
  const atOf = h => { if (!h) return null; if (h.x != null && h.type === 'ix') return [h.x, h.y]; const r = h.ref; if (!r) return null; if (Array.isArray(r)) return [r[0], r[1]]; if (r.x != null) return [Math.floor(r.x), Math.floor(r.y)]; return null; };
  G.findInteract = function () {
    const h = bFind(); const P = G.P; if (!G.running || !P || !P.alive || P.drive || P.act) return h;
    if (h && PRIO[h.type]) return h;
    const c = scan(); if (!c) return h;
    if (h && h.type === 'cont' && h.ref && !APPL[h.ref.type]) { const d = Math.hypot(h.ref.x + .5 - P.x, h.ref.y + .5 - P.y); if (d <= c.d) return h; }
    return c;
  };
  // menu de ações
  let menu = null, menuH = null;
  const closeMenu = () => { if (menu) { menu.remove(); menu = null; menuH = null; K.ixOpen = false; } };
  function openMenu(h) {
    closeMenu(); menuH = h; K.ixOpen = true; menu = document.createElement('div'); menu.className = 'ixmenu';
    menu.innerHTML = '<div class="ixh">' + h.ic + ' ' + h.title + '</div>' + h.opts.map((o, k) => '<div class="ixo' + (o.dis ? ' dis' : '') + '" data-k="' + k + '"><b>' + (k + 1) + '</b> ' + o.t + (o.dis ? '<small> — ' + o.dis + '</small>' : '') + '</div>').join('') + '<div class="ixf">[O]/[Esc] fechar</div>';
    const ui = document.getElementById('ui') || document.body; ui.appendChild(menu);
    const mx = Math.min(innerWidth - 270, Math.max(10, (K.inp.mx || innerWidth / 2) + 14)), my = Math.min(innerHeight - 40 - 24 * h.opts.length, Math.max(10, (K.inp.my || innerHeight / 2) - 20)); menu.style.left = mx + 'px'; menu.style.top = my + 'px';
    menu.addEventListener('mousedown', e => e.stopPropagation()); menu.addEventListener('click', e => { const t = e.target.closest('.ixo'); if (t) run(+t.dataset.k); });
  }
  function run(k) { const h = menuH; if (!h || !h.opts[k]) return; const o = h.opts[k]; if (o.dis) { G.msg(o.dis, '#a89968'); return; } closeMenu(); o.fn(); }
  G.interact = function () {
    if (menu) { closeMenu(); return; }
    const h = G.findInteract(); if (h && h.type === 'ix') { if (h.multi) openMenu(h); else h.opts[0].fn(); return; }
    bInter();
  };
  G.key = function (code) {
    if (menu) { if (/^Digit[1-9]$/.test(code)) { run(+code.slice(5) - 1); return; } if (code === 'Escape' || code === 'KeyO' || code === 'KeyE') { closeMenu(); return; } }
    else if (code === 'KeyO' && G.running && G.P.alive && !K.UI.blocking() && !G.P.drive) { const h = G.findInteract(); if (h && h.type === 'ix') openMenu(h); else if (h) G.msg('Só há uma ação aqui: [E].', '#a89968'); return; }
    return bKey(code);
  };
  // alvo atual (para o destaque) e fechamento do menu ao se afastar
  let tgt = null, tT = 0;
  G.update = function (dt) {
    bUpd(dt); if (!G.running) return; tT -= dt;
    if (tT <= 0) { tT = .08; const P = G.P; tgt = null; if (P && P.alive && !P.drive && !P.act && !K.UI.blocking()) { const h = G.findInteract(); if (h && h.type !== 'none' && h.type !== 'water' && h.type !== 'fish') { const a = atOf(h); if (a) tgt = { a, h }; } } K.ixTarget = tgt; }
    if (menu && (!menuH || G.P.act || Math.hypot(menuH.x + .5 - G.P.x, menuH.y + .5 - G.P.y) > 3.2)) closeMenu();
  };
  // ---------- destaque estilo Project Zomboid (desenhado dentro do mundo) ----------
  const ICON = { item: '✋', cont: '📦', door: '🚪', lockdoor: '🔒', stair: '🪜', skin: '🔪', plot: '🌱', corpse: '💀', ix: '' };
  K.ixDraw = function (ctx, scr, t) {
    const T = K.ixTarget; if (!T || !G.P.alive) return; const [x, y] = T.a, h = T.h; const a = scr(x, y), b = scr(x + 1, y), c = scr(x + 1, y + 1), d = scr(x, y + 1);
    const pulse = .65 + .35 * Math.sin((t || 0) * 5);
    ctx.save(); ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(255,255,255,' + (.06 + .06 * pulse) + ')'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.lineWidth = 2.4; ctx.stroke(); ctx.strokeStyle = 'rgba(245,245,235,' + (.55 + .4 * pulse) + ')'; ctx.lineWidth = 1.2; ctx.stroke();
    // cantos reforçados
    ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 1.6; const k = .28; for (const [p, q, r] of [[d, a, b], [a, b, c], [b, c, d], [c, d, a]]) { ctx.beginPath(); ctx.moveTo(p[0] + (q[0] - p[0]) * (1 - k), p[1] + (q[1] - p[1]) * (1 - k)); ctx.lineTo(q[0], q[1]); ctx.lineTo(q[0] + (r[0] - q[0]) * k, q[1] + (r[1] - q[1]) * k); ctx.stroke(); }
    // etiqueta
    const cx = (a[0] + c[0]) / 2, cy = a[1] - 6 - (h.type === 'ix' && (h.kind === 'door' || h.kind === 'win') ? 12 : 4), ic = h.ic || ICON[h.type] || '•';
    let name = h.type === 'ix' ? h.title : (h.text || '').replace(/^\[[^\]]*\]\s*/, ''); if (name.length > 26) name = name.slice(0, 25) + '…';
    ctx.font = '7px monospace'; const w = ctx.measureText(ic + ' ' + name).width + 8, hint = h.type === 'ix' && h.opts.length > 1 ? (h.multi ? '[E] ações' : '[E] ' + h.opts[0].t.split(' ')[0] + ' · [O] mais') : '[E]';
    const w2 = Math.max(w, ctx.measureText(hint).width + 8);
    ctx.fillStyle = 'rgba(8,10,12,.78)'; ctx.fillRect(Math.round(cx - w2 / 2), Math.round(cy - 10), Math.round(w2), 18); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = .8; ctx.strokeRect(Math.round(cx - w2 / 2) + .5, Math.round(cy - 10) + .5, Math.round(w2) - 1, 17);
    ctx.fillStyle = '#f0ecd8'; ctx.textAlign = 'center'; ctx.fillText(ic + ' ' + name, Math.round(cx), Math.round(cy - 2)); ctx.fillStyle = '#9ac8e8'; ctx.fillText(hint, Math.round(cx), Math.round(cy + 6)); ctx.textAlign = 'left';
    ctx.restore();
  };
  // ---------- css ----------
  const css = document.createElement('style');
  css.textContent = '.ixmenu{position:fixed;z-index:60;min-width:230px;max-width:340px;background:rgba(14,16,18,.92);border:1px solid #6a6a60;box-shadow:0 2px 12px #000;color:#e8e4d0;font:13px monospace;padding:0}.ixmenu .ixh{background:#2a2c26;padding:4px 8px;border-bottom:1px solid #6a6a60;font-weight:bold}.ixmenu .ixo{padding:4px 8px;cursor:pointer}.ixmenu .ixo:hover{background:#4a5a3a}.ixmenu .ixo b{color:#e8d060;margin-right:4px}.ixmenu .ixo.dis{opacity:.45}.ixmenu small{opacity:.8}.ixmenu .ixf{padding:2px 8px;font-size:10px;opacity:.6;border-top:1px solid #3a3a34}';
  document.head.appendChild(css);
})(window.KZ);
