'use strict';
(function (K) {
  const S = K.S = {};
  const C = K.C;
  function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; }
  S.mk = mk;
  function crisp(c) {
    const x = c.getContext('2d'); const d = x.getImageData(0, 0, c.width, c.height); const a = d.data;
    for (let i = 3; i < a.length; i += 4) a[i] = a[i] >= 110 ? 255 : 0;
    x.putImageData(d, 0, 0); return c;
  }
  function disc(x, cx, cy, r, col) { x.fillStyle = col; for (let dy = -r; dy <= r; dy++) { const w = Math.floor(Math.sqrt(r * r - dy * dy + .5)); x.fillRect(cx - w, cy + dy, w * 2 + 1, 1); } }
  function ell(x, cx, cy, rx, ry, col) { x.fillStyle = col; for (let dy = -ry; dy <= ry; dy++) { const w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry + .01)))); x.fillRect(cx - w, cy + dy, w * 2 + 1, 1); } }
  function Pt(cx, cy, dx, dy, z) { return [cx + (dx - dy) * 16, cy + (dx + dy) * 8 - z]; }
  function poly(x, pts, col) { x.fillStyle = col; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]); x.closePath(); x.fill(); }
  function box3(x, cx, cy, ax, ay, z0, z1, top, left, right) {
    poly(x, [Pt(cx, cy, ax, -ay, z0), Pt(cx, cy, ax, ay, z0), Pt(cx, cy, ax, ay, z1), Pt(cx, cy, ax, -ay, z1)], right);
    poly(x, [Pt(cx, cy, -ax, ay, z0), Pt(cx, cy, ax, ay, z0), Pt(cx, cy, ax, ay, z1), Pt(cx, cy, -ax, ay, z1)], left);
    poly(x, [Pt(cx, cy, -ax, -ay, z1), Pt(cx, cy, ax, -ay, z1), Pt(cx, cy, ax, ay, z1), Pt(cx, cy, -ax, ay, z1)], top);
  }
  S.disc = disc; S.box3 = box3;
  function wrap(c, ax, ay) { c.ax = ax; c.ay = ay; return c; }

  // ---------- TILES ----------
  const rowHW = []; for (let y = 0; y < 16; y++) rowHW.push(y < 8 ? (y + 1) * 2 : (16 - y) * 2);
  function tileSprite(d, r) {
    const [c, x] = mk(32, 16);
    x.fillStyle = d.base;
    for (let y = 0; y < 16; y++) { const hw = rowHW[y]; x.fillRect(16 - hw, y, hw * 2, 1); }
    const n = d.n || 16;
    for (let i = 0; i < n; i++) {
      const py = Math.floor(r() * 16), hw = rowHW[py];
      const px = 16 - hw + Math.floor(r() * hw * 2);
      x.fillStyle = d.dots[Math.floor(r() * d.dots.length)];
      x.fillRect(px, py, d.dw || 1, 1);
      if (d.blade && r() < .5 && py > 1) { x.fillStyle = d.dots[0]; x.fillRect(px, py - 1, 1, 1); }
    }
    if (d.grid) { x.fillStyle = d.grid; for (let y = 0; y < 16; y++) { const hw = rowHW[y]; if (y % 8 === 4) x.fillRect(16 - hw, y, hw * 2, 1); } }
    return c;
  }
  S.build = function (map) {
    const pal = K.PALS[map.pal], r = K.rng(map.seed + 5), W = C.water;
    const defs = [
      { base: W[0], dots: [W[1], W[0], W[2]], dw: 2, n: 8 },
      { base: W[1], dots: [W[2], W[1], W[0]], dw: 2, n: 8 },
      { base: pal.grass[1], dots: [pal.grass[0], pal.grass[2], pal.grass[3]], n: 22, blade: 1 },
      { base: pal.dry[1], dots: [pal.dry[0], pal.dry[2]], n: 22, blade: 1 },
      { base: '#dfe3dc', dots: ['#b9c4c4', '#ffffff', '#c8d2d4'], n: 14 },
      { base: pal.dirt[1], dots: [pal.dirt[0], pal.dirt[2]], n: 20 },
      { base: C.conc[1], dots: [C.conc[0], C.conc[2], C.conc[1]], n: 16 },
      { base: C.conc[2], dots: [C.conc[1], C.conc[3]], n: 12 },
      { base: C.wood[1], dots: [C.wood[0], C.wood[2]], n: 16, dw: 2 },
      { base: pal.sand[1], dots: [pal.sand[0], pal.sand[2]], n: 16 },
      { base: C.rockg[1], dots: [C.rockg[0], C.rockg[2]], n: 18 },
      { base: C.mud[1], dots: [C.mud[0], '#5c4a34'], n: 16 },
      { base: '#a8d0d6', dots: ['#cfe8ea', '#8fbccc', '#ffffff'], n: 12, dw: 2 },
      { base: '#2a5a30', dots: ['#1f4a28', '#3a6a38', '#4a7a40'], n: 22, blade: 1 },
      { base: C.redf[1], dots: [C.redf[0], C.redf[2], '#6a5a28'], n: 22, blade: 1 },
      { base: '#6a6a4a', dots: ['#5a5a3a', '#7a7a54', '#8a8a62'], n: 20, blade: 1 },
      { base: '#c8c4bc', dots: ['#b8b4ac', '#d8d4cc'], n: 6, grid: '#a8a49c' },
      { base: C.conc[3], dots: [C.conc[2], '#9a968c'], n: 10, grid: C.conc[2] }
    ];
    S.tiles = defs.map(d => [0, 1, 2, 3].map(() => tileSprite(d, r)));
    S.bc = {}; S.roofc = {}; S.objc = {};
    S.makeObjs(map, pal);
  };

  // ---------- BLOCOS (paredes) ----------
  function wallPix(mat, fc, u, r, left, H) {
    const t0 = K.shade(fc, .9), t2 = K.shade(fc, 1.08), h = K.hash(u, r, mat.c.charCodeAt(1));
    switch (mat.pat) {
      case 'brick': { const row = r % 5, off = ((r / 5 | 0) % 2) * 4; if (row === 4 || (u + off) % 8 === 0) return K.shade(fc, .78); return h < .3 ? t0 : h > .75 ? t2 : fc; }
      case 'wood': { if (u % 4 === 0) return K.shade(fc, .72); if ((r + (u >> 2) * 7) % 13 === 0) return K.shade(fc, .8); return h < .2 ? t0 : fc; }
      case 'panel': { if (u === 0 || r % 14 === 13) return K.shade(fc, .8); return h < .12 ? t0 : (h > .94 ? t2 : fc); }
      case 'tin': { if (u % 3 === 0) return K.shade(fc, .78); return u % 3 === 1 ? t2 : fc; }
      case 'stone': { const row = r % 7, off = ((r / 7 | 0) % 2) * 5; if (row === 6 || (u + off) % 9 === 0) return K.shade(fc, .74); return h < .4 ? t0 : t2; }
      default: { if (r > H - 3) return K.shade(fc, .85); return h < .08 ? t0 : (h > .95 ? t2 : fc); }
    }
  }
  S.block = function (mat, roof, feat, H, low) {
    const key = mat.c + mat.pat + roof + feat + H + (low ? 'L' : '');
    if (S.bc[key]) return S.bc[key];
    const [c, x] = mk(32, 16 + H);
    const dkc = K.shade(mat.c, .74);
    for (let cc = 0; cc < 32; cc++) {
      const left = cc < 16, u = left ? cc : cc - 16;
      const topY = left ? 8 + (cc >> 1) : 16 - (u >> 1);
      const fc = left ? dkc : mat.c;
      for (let r = 0; r < H; r++) {
        let col = wallPix(mat, fc, u, r, left, H);
        if (feat === 'win') {
          const tall = H > 30, fl = tall ? r % 14 : r - 6;
          if (u >= 4 && u < 12 && ((tall && fl >= 4 && fl < 11 && r < H - 6) || (!tall && fl >= 0 && fl < 9))) {
            const edge = (u === 4 || u === 11 || (tall ? (fl === 4 || fl === 10) : (fl === 0 || fl === 8)));
            col = edge ? K.shade(mat.c, 1.25) : (left ? '#2a3e48' : '#34505a');
            if (!edge && (u + fl) % 5 === 0) col = C.glass[0];
          }
        } else if (feat === 'door') {
          if (u >= 4 && u < 12 && r >= H - 17) { col = (u === 4 || u === 11 || r === H - 17) ? C.wood[0] : (left ? '#4d3820' : '#5e4528'); if (u === 9 && r === H - 8) col = C.brass[1]; }
        }
        if (r === 0) col = K.shade(mat.c, left ? .95 : 1.3);
        x.fillStyle = col; x.fillRect(cc, topY + r, 1, 1);
      }
    }
    const topc = low ? K.shade(mat.c, 1.18) : roof;
    for (let y = 0; y < 16; y++) {
      const hw = rowHW[y];
      for (let px = 16 - hw; px < 16 + hw; px++) {
        let col = topc;
        if (!low) { const k = (px + y * 2) % 6; col = k === 0 ? K.shade(roof, .82) : (k === 3 ? K.shade(roof, 1.1) : roof); }
        x.fillStyle = col; x.fillRect(px, y, 1, 1);
      }
    }
    x.fillStyle = K.shade(topc, .7);
    for (let y = 0; y < 16; y++) { const hw = rowHW[y]; if (y === 15 || y === 0) continue; x.fillRect(16 - hw, y, 1, 1); x.fillRect(15 + hw, y, 1, 1); }
    return S.bc[key] = wrap(c, 16, 8 + H);
  };
  S.roofTile = function (roof) {
    if (S.roofc[roof]) return S.roofc[roof];
    const [c, x] = mk(32, 16);
    for (let y = 0; y < 16; y++) { const hw = rowHW[y]; for (let px = 16 - hw; px < 16 + hw; px++) { const k = (px + y * 2) % 6; x.fillStyle = k === 0 ? K.shade(roof, .82) : (k === 3 ? K.shade(roof, 1.1) : roof); x.fillRect(px, y, 1, 1); } }
    return S.roofc[roof] = c;
  };

  // ---------- OBJETOS ----------
  function treeBase(H) { return mk(40, H || 64); }
  function pine(v, snowy) {
    const [c, x] = treeBase(); const cx = 20, r = K.rng(v * 77 + 3);
    x.fillStyle = C.wood[0]; x.fillRect(cx - 1, 52, 3, 7);
    const L = [[26, 54, 13], [14, 42, 10], [2, 30, 7]];
    for (const [top, bot, hw0] of L) {
      const hw = hw0 + (v % 3) - 1;
      for (let y = top; y <= bot; y++) {
        const w = Math.max(1, Math.round((y - top) / (bot - top) * hw));
        x.fillStyle = C.pine[0]; x.fillRect(cx - w, y, w, 1);
        x.fillStyle = C.pine[1]; x.fillRect(cx, y, w, 1);
        if (w > 3) { x.fillStyle = C.pine[2]; x.fillRect(cx + w - 2, y, 2, 1); }
        if (r() < .12) { x.fillStyle = C.pine[2]; x.fillRect(cx - w + 1 + Math.floor(r() * w), y, 1, 1); }
        if (snowy && y - top < 4 + (hw0 > 10 ? 2 : 0)) { x.fillStyle = '#dfe3dc'; x.fillRect(cx - Math.floor(w * .6), y, Math.floor(w * 1.4), 1); }
      }
    }
    return wrap(c, 20, 58);
  }
  function birch(v) {
    const [c, x] = treeBase(); const r = K.rng(v * 31 + 9), cx = 20;
    x.fillStyle = C.birch[0]; x.fillRect(cx - 1, 36, 3, 22);
    x.fillStyle = '#1a1e2a'; for (let i = 0; i < 6; i++) x.fillRect(cx - 1, 38 + i * 3 + (r() * 2 | 0), 2, 1);
    const cols = [C.birch[1], C.birch[2], '#a8a850'];
    disc(x, cx, 28, 9, cols[v % 3]); disc(x, cx - 6, 33, 6, cols[(v + 1) % 3]); disc(x, cx + 6, 33, 6, cols[(v + 2) % 3]); disc(x, cx, 22, 6, cols[(v + 1) % 3]);
    x.fillStyle = K.shade(cols[0], .8); for (let i = 0; i < 14; i++) x.fillRect(cx - 9 + (r() * 18 | 0), 20 + (r() * 18 | 0), 1, 1);
    return wrap(c, 20, 58);
  }
  function jtree(v) {
    const [c, x] = treeBase(); const r = K.rng(v * 13 + 5), cx = 20;
    x.fillStyle = C.wood[1]; x.fillRect(cx - 2, 34, 4, 24); x.fillStyle = C.wood[0]; x.fillRect(cx, 34, 2, 24);
    disc(x, cx, 22, 11, C.jungle[0]); disc(x, cx - 8, 28, 8, C.jungle[1]); disc(x, cx + 8, 28, 8, C.jungle[1]); disc(x, cx, 15, 8, C.jungle[2]);
    x.fillStyle = C.jungle[3]; for (let i = 0; i < 18; i++) x.fillRect(cx - 12 + (r() * 24 | 0), 10 + (r() * 24 | 0), 2, 1);
    return wrap(c, 20, 58);
  }
  function palm(v) {
    const [c, x] = treeBase(); const cx = 20, r = K.rng(v * 5 + 1);
    const lean = (v % 2 ? 1 : -1);
    for (let t = 0; t <= 34; t++) { const px = cx + Math.round(lean * (t * t) / 220), py = 58 - t; x.fillStyle = t % 4 < 2 ? C.wood[2] : C.wood[1]; x.fillRect(px - 1, py, 3, 1); }
    const tx = cx + Math.round(lean * 34 * 34 / 220), ty = 24;
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI * 2;
      for (let t = 0; t < 14; t++) { x.fillStyle = t % 3 === 0 ? C.jungle[0] : C.palm[i % 2]; x.fillRect(tx + Math.round(Math.cos(a) * t), ty + Math.round(Math.sin(a) * t * .55 + t * t / 40), 2, 1); }
    }
    x.fillStyle = C.wood[0]; x.fillRect(tx - 1, ty + 1, 3, 2);
    return wrap(c, 20, 58);
  }
  function dead(v) {
    const [c, x] = treeBase(); const r = K.rng(v * 9 + 4), cx = 20;
    x.fillStyle = '#3a2c1c'; x.fillRect(cx - 1, 26, 3, 32);
    for (let i = 0; i < 6; i++) { const dir = i % 2 ? 1 : -1, y0 = 30 + i * 4, len = 6 + (r() * 8 | 0); for (let t = 0; t < len; t++) { x.fillRect(cx + dir * (1 + t), y0 - Math.floor(t * .7), 1, 1); } }
    x.fillStyle = '#5a4a38'; for (let i = 0; i < 8; i++) x.fillRect(cx, 28 + i * 3, 1, 1);
    return wrap(c, 20, 58);
  }
  function cact(v) {
    const [c, x] = treeBase(); const cx = 20; const g = '#5a7a4a', g2 = '#7a9a5a';
    x.fillStyle = g; x.fillRect(cx - 2, 38, 5, 20); x.fillStyle = g2; x.fillRect(cx + 1, 38, 2, 20);
    x.fillStyle = g; x.fillRect(cx - 8, 44, 6, 3); x.fillRect(cx - 8, 36, 3, 10); x.fillRect(cx + 3, 46, 6, 3); x.fillRect(cx + 7, 40, 3, 8);
    return wrap(c, 20, 58);
  }
  function bush(v, pal) {
    const [c, x] = mk(28, 22); const r = K.rng(v * 3 + 2), g = pal.grass;
    disc(x, 9, 13, 6, g[0]); disc(x, 17, 13, 6, g[1]); disc(x, 13, 9, 6, g[2]);
    x.fillStyle = g[3]; for (let i = 0; i < 8; i++) x.fillRect(5 + (r() * 16 | 0), 6 + (r() * 12 | 0), 1, 1);
    if (v % 4 === 0) { x.fillStyle = '#c03a4a'; for (let i = 0; i < 4; i++) x.fillRect(6 + (r() * 14 | 0), 8 + (r() * 8 | 0), 1, 1); }
    return wrap(c, 14, 16);
  }
  function rock(v) {
    const [c, x] = mk(30, 26); const r = K.rng(v * 8 + 6), R = C.rockg;
    const pts = [[3, 20], [6, 10], [14, 4], [23, 9], [27, 19], [15, 23]];
    poly(x, pts, R[1]); poly(x, [[14, 4], [23, 9], [27, 19], [15, 23], [15, 12]], R[0]); poly(x, [[6, 10], [14, 4], [15, 12], [9, 15]], R[2]);
    crisp(c); x.fillStyle = R[2]; for (let i = 0; i < 6; i++) x.fillRect(6 + (r() * 16 | 0), 8 + (r() * 12 | 0), 1, 1);
    return wrap(c, 15, 19);
  }
  function fence(orient) {
    const [c, x] = mk(40, 30);
    const cx = 20, cy = 22, W = C.wood;
    if (orient === 0) box3(x, cx, cy, .5, .06, 5, 7, W[2], W[0], W[1]); else box3(x, cx, cy, .06, .5, 5, 7, W[2], W[0], W[1]);
    box3(x, cx, cy, orient === 0 ? .5 : .06, orient === 0 ? .06 : .5, 10, 12, W[2], W[0], W[1]);
    crisp(c);
    // postes
    for (const s of [-1, 1]) { const p = Pt(cx, cy, orient === 0 ? s * .44 : 0, orient === 0 ? 0 : s * .44, 0); x.fillStyle = W[0]; x.fillRect(p[0] - 1, p[1] - 14, 3, 14); x.fillStyle = W[2]; x.fillRect(p[0], p[1] - 14, 1, 14); }
    return wrap(c, 20, 22);
  }
  function lowwall() {
    const [c, x] = mk(40, 30); box3(x, 20, 22, .5, .5, 0, 10, '#a8a8ac', '#6a6a70', '#8a8a8e'); crisp(c); return wrap(c, 20, 22);
  }
  function pipe(orient) {
    const [c, x] = mk(40, 36); const S4 = C.steel;
    if (orient === 0) box3(x, 20, 26, .5, .22, 4, 16, S4[2], S4[0], S4[1]); else box3(x, 20, 26, .22, .5, 4, 16, S4[2], S4[0], S4[1]);
    box3(x, 20, 26, orient === 0 ? .08 : .22, orient === 0 ? .22 : .08, 0, 4, C.iron[2], C.iron[0], C.iron[1]);
    crisp(c); return wrap(c, 20, 26);
  }
  function grave(v) {
    const [c, x] = mk(24, 28); box3(x, 12, 22, .22, .1, 0, 8, '#a8a8ac', '#6a6a70', '#8a8a8e'); crisp(c);
    if (v % 2) { x.fillStyle = '#a8a8ac'; x.fillRect(11, 6, 2, 12); x.fillRect(8, 9, 8, 2); x.fillStyle = '#6a6a70'; x.fillRect(12, 6, 1, 12); }
    else { x.fillStyle = '#8a8a8e'; x.fillRect(9, 10, 6, 8); x.fillRect(10, 8, 4, 2); x.fillStyle = '#6a6a70'; x.fillRect(12, 10, 3, 8); }
    return wrap(c, 12, 22);
  }
  function barrel(v) {
    const [c, x] = mk(24, 30); const cols = [[C.rust[1], C.rust[0], C.rust[2]], ['#2e4a2e', '#243a26', '#3e5e36'], [C.steel[1], C.steel[0], C.steel[2]], ['#a02a24', '#6e1414', '#c03a2a']][v % 4];
    ell(x, 12, 12, 7, 3, cols[2]); x.fillStyle = cols[0]; x.fillRect(5, 12, 15, 12); x.fillStyle = cols[1]; x.fillRect(5, 12, 5, 12); ell(x, 12, 24, 7, 3, cols[0]); x.fillStyle = cols[0]; x.fillRect(5, 12, 15, 12); x.fillStyle = cols[2]; x.fillRect(16, 12, 3, 12);
    ell(x, 12, 12, 7, 3, cols[2]); x.fillStyle = cols[1]; x.fillRect(5, 17, 15, 1); x.fillRect(5, 21, 15, 1);
    return wrap(c, 12, 24);
  }
  function lamp() {
    const [c, x] = mk(24, 56); x.fillStyle = C.iron[1]; x.fillRect(11, 8, 2, 46); x.fillStyle = C.iron[2]; x.fillRect(12, 8, 1, 46);
    x.fillRect(8, 6, 8, 3); x.fillStyle = '#e8a040'; x.fillRect(9, 9, 6, 2); x.fillStyle = C.iron[0]; x.fillRect(9, 50, 6, 4);
    return wrap(c, 12, 52);
  }
  function sandbag() {
    const [c, x] = mk(40, 24); box3(x, 20, 18, .45, .45, 0, 9, '#a89968', '#7a7048', '#8a8058'); crisp(c);
    x.fillStyle = '#6a6038'; for (let i = 0; i < 5; i++) x.fillRect(8 + i * 5, 14 + (i % 2) * 2, 3, 1);
    return wrap(c, 20, 18);
  }
  function crate(col) {
    const [c, x] = mk(32, 36); const W = col || C.wood; box3(x, 16, 28, .38, .38, 0, 14, W[2], W[0], W[1]); crisp(c);
    x.fillStyle = W[0]; x.fillRect(6, 17, 1, 11); x.fillRect(25, 17, 1, 11); x.fillStyle = W[2]; x.fillRect(16, 21, 1, 7);
    return wrap(c, 16, 28);
  }
  function tent() {
    const [c, x] = mk(48, 40); const g = C.canvas;
    poly(x, [[8, 28], [24, 6], [24, 34]], g[0]); poly(x, [[40, 28], [24, 6], [24, 34]], g[2]); poly(x, [[8, 28], [24, 34], [40, 28], [24, 6]], g[1]);
    crisp(c); x.fillStyle = '#1a1e2a'; x.fillRect(22, 24, 5, 8); x.fillStyle = g[0]; x.fillRect(23, 24, 3, 3);
    return wrap(c, 24, 28);
  }
  function barricade() {
    const [c, x] = mk(40, 34); const W = C.wood;
    box3(x, 20, 28, .5, .1, 3, 8, W[2], W[0], W[1]); box3(x, 20, 28, .5, .1, 11, 16, W[2], W[0], W[1]); box3(x, 20, 28, .5, .1, 19, 24, W[2], W[0], W[1]);
    crisp(c); x.fillStyle = C.steel[1]; for (let i = 0; i < 6; i++) x.fillRect(8 + i * 5, 12 + (i % 3) * 5, 1, 1);
    return wrap(c, 20, 28);
  }
  function doorOpen(mat) {
    const [c, x] = mk(32, 40); x.fillStyle = C.wood[0]; x.fillRect(2, 14, 2, 22); x.fillRect(28, 14, 2, 22); x.fillRect(2, 14, 28, 2);
    return wrap(c, 16, 28);
  }
  function wreck(col, orient) {
    const [c, x] = mk(64, 44); const cx = 32, cy = 34;
    const ax = orient === 0 ? .8 : .4, ay = orient === 0 ? .4 : .8;
    box3(x, cx, cy, ax, ay, 3, 12, K.shade(col, 1.15), K.shade(col, .7), col);
    const cax = orient === 0 ? .4 : .34, cay = orient === 0 ? .34 : .4;
    box3(x, cx, cy, cax, cay, 12, 21, K.shade(col, 1.05), '#2a3e48', '#34505a');
    for (const [dx, dy] of [[-.5, -.4], [.5, -.4], [-.5, .4], [.5, .4]]) {
      const ox = orient === 0 ? dx : dy * 1.0, oy = orient === 0 ? dy : dx;
      const p = Pt(cx, cy, ox * (orient === 0 ? 1 : .6) * 1, oy * (orient === 0 ? .8 : 1), 0); x.fillStyle = '#1c1c1e'; x.fillRect(p[0] - 2, p[1] - 3, 5, 4);
    }
    crisp(c); x.fillStyle = C.rust[1]; for (let i = 0; i < 8; i++) x.fillRect(16 + (K.hash(i, orient, 4) * 32 | 0), 20 + (K.hash(i, orient, 8) * 12 | 0), 2, 1);
    return wrap(c, 32, 34);
  }
  function contSprite(type) {
    const [c, x] = mk(32, 44); const cx = 16, cy = 34; const W = C.wood;
    switch (type) {
      case 'fridge': box3(x, cx, cy, .3, .3, 0, 26, '#e6e0d0', '#b8b4a8', '#d8d4c8'); break;
      case 'wardrobe': box3(x, cx, cy, .36, .3, 0, 28, W[2], W[0], W[1]); break;
      case 'shelf': box3(x, cx, cy, .4, .22, 0, 20, W[2], W[0], W[1]); break;
      case 'medcab': box3(x, cx, cy, .3, .24, 0, 22, '#e6e0d0', '#b8b4a8', '#d8d4c8'); break;
      case 'locker': box3(x, cx, cy, .28, .26, 0, 26, '#7a8a70', '#4a5a40', '#6a7a60'); break;
      case 'milcrate': box3(x, cx, cy, .36, .3, 0, 14, C.canvas[2], C.canvas[0], C.canvas[1]); break;
      case 'crate': box3(x, cx, cy, .34, .34, 0, 16, W[2], W[0], W[1]); break;
      case 'desk': box3(x, cx, cy, .4, .26, 0, 14, W[2], W[0], W[1]); break;
      case 'bin': box3(x, cx, cy, .26, .26, 0, 14, '#4a6a4a', '#243a26', '#3e5e36'); break;
      case 'playercrate': box3(x, cx, cy, .36, .36, 0, 18, W[2], W[0], W[1]); break;
      default: box3(x, cx, cy, .3, .24, 0, 18, W[2], W[0], W[1]);
    }
    crisp(c);
    x.fillStyle = 'rgba(0,0,0,.35)';
    if (type === 'fridge') { x.fillStyle = '#7d868c'; x.fillRect(19, 22, 1, 4); x.fillRect(19, 12, 1, 4); }
    else if (type === 'medcab') { x.fillStyle = '#a02a24'; x.fillRect(9, 20, 5, 1); x.fillRect(11, 18, 1, 5); }
    else if (type === 'shelf') { x.fillStyle = W[0]; x.fillRect(5, 22, 12, 1); x.fillRect(5, 28, 12, 1); x.fillStyle = '#a02a24'; x.fillRect(7, 20, 2, 2); x.fillStyle = '#d8b43a'; x.fillRect(11, 26, 2, 2); }
    else if (type === 'locker') { x.fillStyle = '#2a3a2a'; x.fillRect(9, 18, 1, 14); x.fillRect(16, 22, 1, 12); }
    else x.fillStyle = W[0], x.fillRect(10, 26, 6, 1);
    return wrap(c, 16, 34);
  }
  function monument(shape, h, col) {
    const [c, x] = mk(150, 150 + h); const cx = 75, cy = 130 + h;
    const B = C.brick, Cn = C.conc;
    switch (shape) {
      case 'pyramid': { const L = 6; for (let i = 0; i < L; i++) { const a = 2.2 - i * .36; box3(x, cx, cy, a, a, i * 12, i * 12 + 12, K.shade(C.sand[2], 1 - i * .02), C.sand[0], C.sand[1]); } break; }
      case 'step': { const L = 5; for (let i = 0; i < L; i++) { const a = 1.8 - i * .34; box3(x, cx, cy, a, a, i * 12, i * 12 + 12, C.sand[2], '#8a6e3a', C.sand[0]); } break; }
      case 'tower': box3(x, cx, cy, .6, .6, 0, 20, Cn[2], Cn[1], Cn[3]); box3(x, cx, cy, .3, .3, 20, h, Cn[3], Cn[1], Cn[2]); box3(x, cx, cy, .55, .55, h - 12, h - 4, Cn[3], Cn[1], Cn[2]); x.fillStyle = C.steel[2]; x.fillRect(cx - 1, cy - h - 24, 3, 28); break;
      case 'dome': box3(x, cx, cy, 1.3, 1.3, 0, 30, B[2], B[0], B[1]); disc(x, cx, cy - 36, 20, '#a8302a'); break;
      case 'onion': box3(x, cx, cy, 1.6, 1.6, 0, 36, B[2], B[0], B[1]);
        for (const [dx, dy, r, cc] of [[0, 0, 16, ['#a02a24', '#d8d4c8']], [-30, 10, 9, ['#2e7a3a', '#d8b43a']], [30, 10, 9, ['#3a6ea5', '#d8d4c8']], [0, 24, 9, ['#d8b43a', '#a02a24']], [-18, -4, 7, ['#d9722e', '#3a6ea5']]]) {
          x.fillStyle = '#d8d4c8'; x.fillRect(cx + dx - 3, cy - 36 - 14 + dy, 6, 14); disc(x, cx + dx, cy - 36 - 22 + dy, r, cc[0]); x.fillStyle = cc[1]; for (let i = -r; i < r; i += 4) x.fillRect(cx + dx + i, cy - 36 - 22 + dy - r + 3, 2, r * 2 - 4);
          x.fillStyle = '#c9a24a'; x.fillRect(cx + dx, cy - 36 - 22 + dy - r - 8, 1, 8);
        } break;
      case 'statue': box3(x, cx, cy, .9, .9, 0, 22, '#a8a8ac', '#6a6a70', '#8a8a8e'); box3(x, cx, cy, .5, .5, 22, 50, '#e0dcd4', '#a8a49c', '#c8c4bc');
        x.fillStyle = '#dcd8d0'; x.fillRect(cx - 4, cy - 66, 8, 22); x.fillRect(cx - 28, cy - 62, 56, 5); x.fillStyle = '#b0aca4'; x.fillRect(cx - 28, cy - 58, 56, 2); disc(x, cx, cy - 72, 4, '#dcd8d0'); break;
      case 'peak': for (let y = 0; y < h; y++) { const w = Math.round((y / h) * 60); x.fillStyle = K.shade('#7a7a78', .7 + y / h * .3); x.fillRect(cx - w, cy - h + y, w, 1); x.fillStyle = K.shade('#a8a8a0', .7 + y / h * .3); x.fillRect(cx, cy - h + y, w, 1); if (y < h * .5 && y % 5 === 0) { x.fillStyle = '#2e7a3a'; x.fillRect(cx - w, cy - h + y, w * 2, 1); } } break;
      case 'wheel': { const R = 38, wy = cy - 50; x.fillStyle = C.steel[1]; x.fillRect(cx - 2, wy, 3, 50); x.fillRect(cx - 18, wy + 30, 3, 20); x.fillRect(cx + 16, wy + 30, 3, 20);
        for (let a = 0; a < 360; a += 6) { const r = a * Math.PI / 180; x.fillStyle = C.steel[2]; x.fillRect(cx + Math.round(Math.cos(r) * R), wy + Math.round(Math.sin(r) * R), 2, 2); }
        for (let a = 0; a < 360; a += 30) { const r = a * Math.PI / 180; for (let t = 0; t < R; t += 2) { x.fillStyle = C.steel[1]; x.fillRect(cx + Math.round(Math.cos(r) * t), wy + Math.round(Math.sin(r) * t), 1, 1); } const px = cx + Math.round(Math.cos(r) * R), py = wy + Math.round(Math.sin(r) * R); x.fillStyle = ['#a02a24', '#d8b43a', '#3a6ea5', '#2e7a3a'][(a / 30) % 4]; x.fillRect(px - 3, py, 7, 6); } break; }
      case 'array': for (let i = 0; i < 3; i++) { const o = (i - 1) * .9; for (let t = 0; t < h; t += 3) { x.fillStyle = C.rust[1]; const p = Pt(cx, cy, o, 0, t); x.fillRect(p[0] - 30, p[1], 60, 1); } for (const sx of [-30, 30]) { const p = Pt(cx, cy, (i - 1) * .9, 0, 0); x.fillStyle = C.rust[0]; x.fillRect(p[0] + sx - 1, p[1] - h, 3, h); } } break;
      case 'mosque': box3(x, cx, cy, 1.3, 1.3, 0, 30, '#e8dcc0', '#b8a888', '#d8cca8'); disc(x, cx, cy - 36, 16, '#3a9a9a'); x.fillStyle = '#c9a24a'; x.fillRect(cx, cy - 58, 1, 8);
        for (const dx of [-44, 44]) { x.fillStyle = '#e8dcc0'; x.fillRect(cx + dx - 3, cy - 70, 6, 70); x.fillStyle = '#3a9a9a'; x.fillRect(cx + dx - 4, cy - 76, 8, 6); x.fillRect(cx + dx - 1, cy - 84, 3, 8); } break;
      case 'reactor': box3(x, cx, cy, 2, 2, 0, 40, Cn[2], Cn[0], Cn[1]); box3(x, cx, cy, 1.4, 1.4, 40, 60, '#8a8680', '#4b4843', '#6e6a64'); x.fillStyle = '#6a8a30'; for (let i = 0; i < 14; i++) x.fillRect(cx - 30 + (K.hash(i, 1, 3) * 60 | 0), cy - 44 - (K.hash(i, 2, 3) * 20 | 0), 3, 2);
        x.fillStyle = '#8a4a32'; x.fillRect(cx + 44, cy - 110, 14, 80); x.fillStyle = '#a02a24'; x.fillRect(cx + 44, cy - 104, 14, 6); x.fillRect(cx + 44, cy - 84, 14, 6); x.fillStyle = '#5e3426'; x.fillRect(cx + 52, cy - 110, 6, 80); break;
      case 'chimney': x.fillStyle = '#8a4a32'; x.fillRect(cx - 6, cy - h, 12, h); x.fillStyle = '#a02a24'; x.fillRect(cx - 6, cy - h + 8, 12, 5); x.fillRect(cx - 6, cy - h + 24, 12, 5); x.fillStyle = '#5e3426'; x.fillRect(cx + 1, cy - h, 5, h); break;
      case 'crane': box3(x, cx, cy, .3, .3, 0, 50, '#d8b43a', '#a88a24', '#c8a02a'); x.fillStyle = '#d8b43a'; x.fillRect(cx - 40, cy - 56, 80, 4); x.fillStyle = '#a88a24'; x.fillRect(cx + 30, cy - 52, 2, 20); break;
      case 'bus': box3(x, cx, cy, .9, .4, 0, 16, '#d8b430', '#a88a24', '#c8a02a'); box3(x, cx, cy, .85, .35, 16, 18, '#e8c840', '#c8a02a', '#d8b430'); break;
      default: box3(x, cx, cy, 1, 1, 0, 30, Cn[2], Cn[0], Cn[1]);
    }
    crisp(c);
    return wrap(c, cx, cy);
  }
  function dropSprite(col) {
    const [c, x] = mk(12, 10); x.fillStyle = 'rgba(0,0,0,.4)'; ell(x, 6, 7, 5, 2, 'rgba(0,0,0,.35)');
    x.fillStyle = '#1a1e2a'; x.fillRect(2, 2, 8, 6); x.fillStyle = col; x.fillRect(3, 3, 6, 4); x.fillStyle = 'rgba(255,255,255,.4)'; x.fillRect(3, 3, 6, 1);
    return wrap(c, 6, 7);
  }
  S.drop = function (col) { return S.objc['d' + col] || (S.objc['d' + col] = dropSprite(col)); };

  S.makeObjs = function (map, pal) {
    const o = S.o = {};
    const snowy = map.style === 'arctic' || map.id === 'moscow';
    const n = k => [0, 1, 2, 3].map(k);
    o.pine = n(v => pine(v, snowy)); o.birch = n(birch); o.jtree = n(jtree); o.palm = n(palm); o.dead = n(dead); o.cact = n(cact);
    o.bush = n(v => bush(v, pal)); o.rock = n(rock); o.fenceX = fence(0); o.fenceY = fence(1); o.lowwall = lowwall();
    o.pipeX = pipe(0); o.pipeY = pipe(1); o.grave = n(grave); o.barrel = n(barrel); o.lamp = lamp(); o.sandbag = sandbag();
    o.crate = crate(); o.tent = tent(); o.barr = barricade(); o.doorO = doorOpen();
    o.cont = {}; for (const t in K.CT) o.cont[t] = contSprite(t);
    o.cars = {}; S.carCols = ['#a8302a', '#2a4a7a', '#d8d4c8', '#d8b030', '#4a5230', '#c0b090', '#7a4a2a', '#2a3e5e', '#3a6a4a', '#d06a20'];
    S.carCols.forEach((cc, i) => { o.cars[i] = [wreck(cc, 0), wreck(cc, 1)]; });
    o.mons = {};
  };
  S.monSprite = function (shape, h) {
    const k = shape + h;
    return S.o.mons[k] || (S.o.mons[k] = monument(shape, h));
  };

  // ---------- PESSOAS (desenho procedural) ----------
  // o: {dir(0-7), frame, skin, hair, shirt, pants, boots, jacket, pack, hat, zombie, stance, aim(sx,sy,len,col), arms, dead}
  S.person0 = function (x, sx, sy, o) {
    const dir = o.dir, front = dir >= 1 && dir <= 3, back = dir >= 5 && dir <= 7, side = !front && !back;
    const st = o.stance || 0, bob = o.moving ? (o.frame % 2) : 0;
    const crouch = st === 1 ? 4 : 0;
    if (!o.ns) { x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(sx - 5, sy - 1, 10, 3); }
    if (o.dead || st === 2) {
      const col = o.shirt || '#8e3b30';
      x.fillStyle = '#1a1e2a'; x.fillRect(sx - 9, sy - 6, 18, 6);
      x.fillStyle = o.pants || '#3f5470'; x.fillRect(sx - 8, sy - 5, 8, 4);
      x.fillStyle = col; x.fillRect(sx - 1, sy - 5, 6, 4);
      x.fillStyle = o.skin; x.fillRect(sx + 5, sy - 5, 4, 4);
      x.fillStyle = o.hair; x.fillRect(sx + 7, sy - 5, 2, 2);
      if (o.dead && o.zombie) { x.fillStyle = '#a02020'; x.fillRect(sx - 2, sy - 3, 3, 1); }
      if (st === 2 && !o.dead && o.aim) { x.fillStyle = o.aim.col; const ax = Math.round(o.aim.sx * o.aim.len / 2), ay = Math.round(o.aim.sy * o.aim.len / 2); x.fillRect(sx + 2 + ax, sy - 4 + ay, 5, 1); }
      return;
    }
    const lx = side ? 0 : 2, sw = o.moving ? (o.frame % 4) : 0;
    const l1 = (sw === 1 || sw === 3) ? -1 : (sw === 2 ? 1 : 0), l2 = -l1;
    const legH = 7 - (crouch ? 2 : 0), ty = sy - legH - 7 + (crouch ? 1 : 0);
    // pernas
    x.fillStyle = '#1a1e2a';
    x.fillRect(sx - 3 + (side ? 0 : 0), sy - legH + l1, 3, legH); x.fillRect(sx + (side ? -1 : 0), sy - legH + l2, 3, legH);
    x.fillStyle = o.pants; x.fillRect(sx - 3, sy - legH + l1, 2, legH - 2); x.fillRect(sx + (side ? -1 : 0) + 1, sy - legH + l2, 2, legH - 2);
    x.fillStyle = o.boots || '#2a1e18'; x.fillRect(sx - 3, sy - 2 + l1, 2, 2); x.fillRect(sx + (side ? -1 : 0) + 1, sy - 2 + l2, 2, 2);
    // mochila (atrás)
    if (o.pack && !front) { x.fillStyle = '#1a1e2a'; x.fillRect(sx - 4, ty - 1, 8, 9); x.fillStyle = o.pack; x.fillRect(sx - 3, ty, 6, 7); }
    // tronco
    x.fillStyle = '#1a1e2a'; x.fillRect(sx - 4, ty - 1, 8, 8);
    x.fillStyle = o.jacket || o.shirt; x.fillRect(sx - 3, ty, 6, 6);
    if (o.jacket && o.shirt && front) { x.fillStyle = o.shirt; x.fillRect(sx - 1, ty, 2, 4); }
    x.fillStyle = K.shade(o.jacket || o.shirt, .78); x.fillRect(sx - 3, ty + 4, 6, 2);
    { const tc = o.jacket || o.shirt; x.fillStyle = K.shade(tc, 1.22); x.fillRect(sx - 3, ty, 1, 4); x.fillRect(sx - 3, ty, 6, 1); x.fillStyle = K.shade(tc, .72); x.fillRect(sx + 2, ty + 1, 1, 4); x.fillStyle = '#2a1e18'; x.fillRect(sx - 3, ty + 5, 6, 1); x.fillStyle = K.shade(o.pants, 1.2); x.fillRect(sx - 3, sy - legH + l1, 1, legH - 3); }
    if (o.vest) { x.fillStyle = o.vest; x.fillRect(sx - 3, ty + 1, 6, 4); }
    if (o.pack && front) { x.fillStyle = o.pack; x.fillRect(sx - 4, ty + 1, 1, 5); x.fillRect(sx + 3, ty + 1, 1, 5); }
    // braços
    const armCol = o.jacket || o.shirt;
    if (o.aim) {
      const ax = o.aim.sx, ay = o.aim.sy, L = o.aim.len;
      x.fillStyle = armCol; x.fillRect(sx - 4 + Math.round(ax * 2), ty + 1 + Math.round(ay * 2), 3, 2); x.fillRect(sx + 1 + Math.round(ax * 2), ty + 1 + Math.round(ay * 2), 3, 2);
      x.fillStyle = '#1a1e2a'; for (let t = 2; t < L; t++) x.fillRect(sx + Math.round(ax * t), ty + 2 + Math.round(ay * t * .8), 2, 2);
      x.fillStyle = o.aim.col; for (let t = 3; t < L - 1; t++) x.fillRect(sx + Math.round(ax * t), ty + 2 + Math.round(ay * t * .8), 1, 1);
    } else if (o.zombie) {
      x.fillStyle = o.skin; const sh = Math.round(Math.sin(o.frame * 1.2) * 1);
      x.fillRect(sx - 5, ty + 1 + sh, 2, 5); x.fillRect(sx + 3, ty + 1 - sh, 2, 5);
      x.fillStyle = armCol; x.fillRect(sx - 5, ty + 1 + sh, 2, 2); x.fillRect(sx + 3, ty + 1 - sh, 2, 2);
    } else {
      const a1 = -l1, a2 = -l2;
      x.fillStyle = armCol; x.fillRect(sx - 5, ty + 1 + a1, 2, 4); x.fillRect(sx + 3, ty + 1 + a2, 2, 4);
      x.fillStyle = o.skin; x.fillRect(sx - 5, ty + 4 + a1, 2, 1); x.fillRect(sx + 3, ty + 4 + a2, 2, 1);
    }
    // cabeça
    const hy = ty - 6;
    x.fillStyle = '#1a1e2a'; x.fillRect(sx - 3, hy - 1, 6, 7);
    x.fillStyle = o.skin; x.fillRect(sx - 2, hy, 4, 5);
    if (front) { x.fillStyle = o.hair; x.fillRect(sx - 2, hy, 4, 1); x.fillStyle = '#1a1e2a'; x.fillRect(sx - 1, hy + 2, 1, 1); x.fillRect(sx + 1, hy + 2, 1, 1); if (o.zombie) { x.fillStyle = '#a02020'; x.fillRect(sx - 1, hy + 2, 1, 1); x.fillRect(sx + 1, hy + 2, 1, 1); x.fillStyle = '#4a0a0a'; x.fillRect(sx - 1, hy + 4, 2, 1); } }
    else if (back) { x.fillStyle = o.hair; x.fillRect(sx - 2, hy, 4, 4); }
    else { x.fillStyle = o.hair; x.fillRect(sx - 2, hy, 4, 2); x.fillRect(dir === 0 ? sx - 2 : sx + 1, hy + 2, 1, 2); x.fillStyle = '#1a1e2a'; x.fillRect(dir === 0 ? sx + 1 : sx - 2, hy + 2, 1, 1); }
    if (o.hat) { x.fillStyle = o.hat; x.fillRect(sx - 3, hy - 1, 6, 2); if (o.hatH) x.fillRect(sx - 3, hy - 1, 6, 3); }
    if (o.mask) { x.fillStyle = o.mask; x.fillRect(sx - 2, hy + 3, 4, 2); }
    if (o.blood) { x.fillStyle = '#a02020'; x.fillRect(sx - 2 + (o.blood % 3), ty + 2, 2, 2); x.fillRect(sx, hy + 3, 1, 2); }
  };

  const [pcA, pxA] = mk(64, 72), [pcB, pxB] = mk(64, 72);
  S.person = function (x, sx, sy, o) {
    if (!o.ns) { x.fillStyle = 'rgba(0,0,0,.38)'; x.fillRect(sx - 6, sy - 1, 12, 3); x.fillRect(sx - 4, sy - 2, 8, 1); }
    pxA.clearRect(0, 0, 64, 72); S.person0(pxA, 32, 56, Object.assign({}, o, { ns: 1 }));
    pxB.globalCompositeOperation = 'source-over'; pxB.clearRect(0, 0, 64, 72); pxB.drawImage(pcA, 0, 0); pxB.globalCompositeOperation = 'source-in'; pxB.fillStyle = '#120e0a'; pxB.fillRect(0, 0, 64, 72); pxB.globalCompositeOperation = 'source-over';
    const ox = sx - 32, oy = sy - 56; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) x.drawImage(pcB, ox + dx, oy + dy); x.drawImage(pcA, ox, oy);
  };
  // ---------- ÍCONES DE ITEM (inventário) ----------
  const icc = {};
  function drawIcon(d, W, H) {
    const [c, x] = mk(W, H); const col = d.col, dk = K.shade(col, .65), lt = K.shade(col, 1.3);
    const px = (a, b, w, h, cc) => { x.fillStyle = cc; x.fillRect(Math.round(a), Math.round(b), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
    switch (d.cat) {
      case 'gun': {
        const t = d.type, wood = C.wood[1], bl = '#2a2a2c', st = C.steel[1];
        const stockC = (t === 'smg' || t === 'mg' || d.name.indexOf('Glock') >= 0 || d.name.indexOf('SIG') >= 0) ? '#2a2a2c' : wood;
        if (t === 'pis') { px(1, 1, W - 4, 4, st); px(1, 1, W - 4, 1, C.steel[2]); px(W - 6, 5, 4, H - 6, stockC); px(2, 2, 3, 2, bl); }
        else if (t === 'spec') { const cy = H / 2; px(1, cy - 1, W - 2, 2, wood); px(2, cy - 4, 2, 8, wood); px(W - 4, cy - 4, 2, 8, wood); px(2, cy - 4, W - 4, 1, C.steel[2]); px(2, cy + 3, W - 4, 1, C.steel[2]); }
        else {
          const cy = Math.floor(H / 2) - 3; px(0, cy + 1, 5, 4, stockC); px(4, cy, W - 14, 4, bl); px(4, cy, W - 14, 1, st); px(W - 12, cy + 1, 11, 2, st); px(W - 3, cy, 2, 3, bl);
          px(8, cy + 4, 3, 5, bl); if (t === 'mg') px(W - 8, cy + 3, 1, 6, bl); if (t === 'shg') { px(W - 14, cy + 3, 8, 2, wood); } if (t === 'rif' || t === 'ar') px(6, cy - 1, 6, 1, C.steel[2]);
          if (t === 'smg') px(W - 16, cy + 4, 2, 5, bl);
        }
        break;
      }
      case 'ammo': for (let i = 0; i < 3; i++) { px(3 + i * 4, 3, 3, H - 6, C.brass[1]); px(3 + i * 4, 3, 3, 2, d.cal && K.CAL[d.cal] && K.CAL[d.cal].dmg > 40 ? '#a02a24' : C.copper[1]); px(3 + i * 4, 3, 1, H - 6, C.brass[2]); } break;
      case 'melee': { const L = Math.max(W, H) - 3; if (W > H) { px(2, H / 2 - 1, L * .35, 3, '#4a2c18'); px(2 + L * .35, H / 2 - 1, L * .65, 2, C.steel[2]); } else { px(W / 2 - 1, 2 + L * .65, 3, L * .35, '#4a2c18'); px(W / 2 - 1, 2, 2, L * .65, d.axe ? C.steel[1] : C.steel[2]); if (d.axe) px(W / 2 - 4, 3, 7, 5, C.steel[1]); } break; }
      case 'food': if (d.can) { px(3, 4, W - 6, H - 8, col); px(3, 4, W - 6, 2, C.steel[2]); px(3, H - 6, W - 6, 2, C.steel[1]); px(5, 7, W - 10, H - 14, '#e6e0d0'); } else if (d.wtr > 8 && !d.f) { px(W / 2 - 2, 2, 4, 3, C.steel[1]); px(W / 2 - 4, 5, 8, H - 8, col); px(W / 2 - 4, 5, 2, H - 8, lt); } else { px(W / 2 - 5, H / 2 - 4, 10, 8, col); px(W / 2 - 5, H / 2 - 4, 10, 2, lt); px(W / 2 - 5, H / 2 + 2, 10, 2, dk); } break;
      case 'med': px(3, 4, W - 6, H - 8, '#e6e0d0'); px(3, 4, W - 6, H - 8, d.col); px(W / 2 - 1, 6, 2, H - 12, '#e6e0d0'); px(4, H / 2 - 1, W - 8, 2, '#e6e0d0'); break;
      case 'cloth': {
        const s = d.slot; px(3, 3, W - 6, H - 6, col); px(3, 3, W - 6, 2, lt); px(3, H - 5, W - 6, 2, dk);
        if (s === 'shirt' || s === 'jacket' || s === 'vest') { px(1, 4, 3, H / 2, col); px(W - 4, 4, 3, H / 2, col); px(W / 2 - 2, 3, 4, 3, dk); }
        if (s === 'pants') { px(W / 2, H / 2, 1, H / 2 - 3, dk); }
        if (s === 'back') { px(4, 2, W - 8, H - 4, col); px(6, H / 2, W - 12, H / 3, dk); px(W / 2 - 1, 1, 2, 3, C.steel[1]); }
        if (s === 'feet') { px(3, H / 2, W - 6, H / 2 - 3, col); px(3, H / 2 + 4, W - 6, 2, '#1a1e2a'); }
        if (s === 'head' || s === 'face' || s === 'eyes') { px(4, 4, W - 8, H - 8, col); px(4, H - 8, W - 8, 2, dk); if (s === 'eyes') px(4, 5, W - 8, 4, '#2a3e48'); }
        break;
      }
      case 'att': px(2, H / 2 - 2, W - 4, 5, col); px(2, H / 2 - 2, W - 4, 1, C.steel[2]); px(4, H / 2 - 4, 3, 2, col); px(W - 6, H / 2 - 4, 3, 2, col); break;
      case 'throw': px(W / 2 - 3, 6, 6, H - 10, col); px(W / 2 - 3, 6, 6, 2, lt); px(W / 2 - 1, 2, 3, 4, C.steel[1]); break;
      case 'kit': px(2, 3, W - 4, H - 6, col); px(2, 3, W - 4, 2, lt); px(2, H - 5, W - 4, 2, dk); px(W / 2 - 1, 3, 2, H - 6, dk); break;
      default: {
        if (d.liq) { px(W / 2 - 2, 2, 4, 3, C.steel[1]); px(W / 2 - 4, 5, 8, H - 8, d.col); px(W / 2 - 4, 5, 2, H - 8, '#fff'); }
        else { px(3, 4, W - 6, H - 8, col); px(3, 4, W - 6, 2, lt); px(3, H - 6, W - 6, 2, dk); if (d.id === 'flash') { px(W / 2 - 2, 2, 4, 5, '#2a2a2c'); } }
      }
    }
    return c;
  }
  S.icon = function (d, rot) {
    const key = d.id + (rot ? 'r' : '');
    if (icc[key]) return icc[key];
    const w = d.sz[0] * 14, h = d.sz[1] * 14;
    let c = drawIcon(d, w, h);
    if (rot) { const [c2, x2] = mk(h, w); x2.translate(h / 2, w / 2); x2.rotate(Math.PI / 2); x2.drawImage(c, -w / 2, -h / 2); c = c2; }
    return icc[key] = c.toDataURL();
  };
  S.hudIcon = function (name, col) {
    const [c, x] = mk(16, 16); x.fillStyle = col;
    const px = (a, b, w, h, cc) => { x.fillStyle = cc || col; x.fillRect(a, b, w, h); };
    switch (name) {
      case 'water': px(7, 1, 2, 2); px(6, 3, 4, 2); px(5, 5, 6, 3); px(4, 8, 8, 4); px(5, 12, 6, 2); px(6, 5, 1, 5, '#ffffff66'); break;
      case 'food': px(3, 5, 10, 8); px(3, 5, 10, 2, '#ffffff55'); px(3, 11, 10, 2, '#00000044'); px(7, 2, 2, 3, '#7a5a30'); break;
      case 'blood': px(7, 1, 2, 2); px(6, 3, 4, 3); px(4, 6, 8, 5); px(5, 11, 6, 3); px(5, 6, 2, 3, '#ffffff55'); break;
      case 'temp': px(7, 1, 3, 9); px(5, 10, 7, 5); px(8, 3, 1, 7, '#ffffff66'); break;
      case 'stam': px(8, 1, 3, 5); px(6, 5, 4, 3); px(4, 8, 3, 6); px(7, 8, 4, 2); break;
      case 'heart': px(3, 3, 4, 4); px(9, 3, 4, 4); px(3, 6, 10, 3); px(4, 9, 8, 2); px(6, 11, 4, 2); px(4, 4, 2, 1, '#ffffff66'); break;
      case 'rad': px(7, 2, 2, 12); px(2, 7, 12, 2); px(4, 4, 8, 8); px(6, 6, 4, 4, '#1a1e2a'); break;
      default: px(4, 4, 8, 8);
    }
    return c.toDataURL();
  };
})(window.KZ);
