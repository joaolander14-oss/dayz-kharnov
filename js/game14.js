'use strict';
// v11: frota de veículos (estilo Project Zomboid): sedã, esportivo, perua, picape, utilitário, van,
//      caminhão baú, ônibus, ambulância, polícia, bombeiros, táxi, correio, caminhão de toras, caminhão militar, jipe
(function (K) {
  const G = K.G;
  // sp = velocidade máx., acc, turn, hp (%), fuel = consumo, mass = dano em zumbis, L/W = colisão
  // b = lista de caixas [u0,u1,w,z0,z1,cor,opções]; cor: 'B' carroceria, 'A' acento, 'G' vidro, 'D' escuro, 'W' branco, '#hex'
  const V = K.VT = {
    sedan: { n: 'Sedã Nyala', sp: 9, acc: 6, turn: 1.9, hp: 100, fuel: 1, mass: 1, L: .8, W: .34, w: .34, b: [[-.8, .8, .34, 2, 7, 'B'], [-.38, .42, .3, 7, 12, 'B', 'g']] },
    sport: { n: 'Esportivo Dash Elite', sp: 12, acc: 8, turn: 2.2, hp: 75, fuel: 1.5, mass: .8, L: .85, W: .34, w: .35, b: [[-.85, .85, .35, 2, 6, 'B'], [-.25, .35, .28, 6, 10, 'B', 'g'], [-.85, -.7, .35, 6, 8, 'A']] },
    wagon: { n: 'Perua Masterson', sp: 8.5, acc: 5.5, turn: 1.8, hp: 105, fuel: 1.1, mass: 1.05, L: .9, W: .35, w: .35, b: [[-.9, .9, .35, 2, 7, 'B'], [-.6, .5, .3, 7, 12, 'B', 'g']] },
    pickup: { n: 'Picape Cerise', sp: 8.5, acc: 5, turn: 1.7, hp: 130, fuel: 1.3, mass: 1.4, L: 1.0, W: .38, w: .38, b: [[.05, 1.0, .38, 2, 8, 'B'], [-.2, .35, .34, 8, 13, 'B', 'g'], [-1.0, .05, .38, 2, 5, 'B'], [-1.0, -.9, .38, 5, 8, 'B'], [-1.0, .05, .36, 3, 3.1, 'D']] },
    suv: { n: 'Utilitário Rancher', sp: 8.5, acc: 5.2, turn: 1.7, hp: 140, fuel: 1.4, mass: 1.5, L: .95, W: .38, w: .38, b: [[-.95, .95, .38, 3, 9, 'B'], [-.7, .55, .34, 9, 14, 'B', 'g']] },
    van: { n: 'Van Valuline', sp: 7.5, acc: 4.5, turn: 1.6, hp: 130, fuel: 1.4, mass: 1.5, L: 1.1, W: .4, w: .4, b: [[-1.1, 1.1, .4, 3, 14, 'B'], [.7, 1.1, .38, 9, 13, 'G']] },
    box: { n: 'Caminhão baú', sp: 7, acc: 3.6, turn: 1.3, hp: 190, fuel: 2, mass: 2.4, L: 1.5, W: .45, w: .45, b: [[.55, 1.5, .42, 3, 13, 'B', 'g'], [-1.5, .45, .46, 4, 19, 'W']] },
    bus: { n: 'Ônibus Mercier', sp: 6.5, acc: 3, turn: 1.0, hp: 240, fuel: 2.4, mass: 3.2, L: 1.9, W: .46, w: .46, b: [[-1.9, 1.9, .46, 3, 9, 'B'], [-1.9, 1.9, .44, 9, 14, 'G'], [-1.9, 1.9, .46, 14, 15.5, 'B']] },
    ambulance: { n: 'Ambulância', sp: 8, acc: 5, turn: 1.5, hp: 150, fuel: 1.5, mass: 1.7, L: 1.15, W: .41, w: .41, b: [[-1.15, 1.15, .41, 3, 14, 'W'], [.75, 1.15, .39, 9, 13, 'G'], [-1.1, .6, .42, 7, 9, '#c02020'], [-.2, .2, .2, 14, 16, '#c02020']] },
    police: { n: 'Viatura de polícia', sp: 10, acc: 7, turn: 2.0, hp: 120, fuel: 1.3, mass: 1.1, L: .85, W: .35, w: .35, b: [[-.85, .85, .35, 2, 7, 'D'], [-.38, .42, .3, 7, 12, 'D', 'g'], [-.5, .5, .35, 3, 6.5, 'W'], [-.2, .0, .28, 12, 14, '#c02020'], [.0, .2, .28, 12, 14, '#2a50c0']] },
    fire: { n: 'Caminhão de bombeiros', sp: 6.5, acc: 3.2, turn: 1.1, hp: 260, fuel: 2.6, mass: 3.5, L: 1.8, W: .46, w: .46, b: [[.7, 1.8, .44, 3, 14, '#b02020', 'g'], [-1.8, .65, .46, 3, 11, '#b02020'], [-1.6, .5, .3, 11, 13, '#c8ccd0'], [-.9, -.5, .3, 13, 15, '#c8ccd0']] },
    taxi: { n: 'Táxi', sp: 9.5, acc: 6.5, turn: 2.0, hp: 100, fuel: 1.2, mass: 1, L: .8, W: .34, w: .34, b: [[-.8, .8, .34, 2, 7, '#d8b030'], [-.38, .42, .3, 7, 12, '#d8b030', 'g'], [-.1, .2, .12, 12, 14, '#f0f0e0']] },
    mail: { n: 'Furgão do correio', sp: 7.5, acc: 4.2, turn: 1.6, hp: 140, fuel: 1.4, mass: 1.6, L: 1.1, W: .4, w: .4, b: [[-1.1, 1.1, .4, 3, 14, '#2a4a8a'], [.7, 1.1, .38, 9, 13, 'G'], [-1.05, .6, .41, 7, 9, '#e8e0c0']] },
    log: { n: 'Caminhão de toras', sp: 6.8, acc: 3.2, turn: 1.15, hp: 230, fuel: 2.5, mass: 3, L: 1.9, W: .45, w: .45, b: [[.9, 1.9, .42, 3, 13, 'B', 'g'], [-1.9, .85, .42, 3, 5, 'D'], [-1.7, .6, .15, 5, 10, '#6a4a2a'], [-1.7, .6, .15, 5, 12, '#5a3a1a', 'r']] },
    army: { n: 'Caminhão militar', sp: 7.5, acc: 4, turn: 1.3, hp: 280, fuel: 2.2, mass: 3.4, L: 1.7, W: .44, w: .44, b: [[.6, 1.7, .42, 3, 12, '#4f5a3a', 'g'], [-1.7, .55, .44, 4, 17, '#5a6644'], [-1.7, .55, .44, 17, 18, '#3f4a2a']] },
    moto: { n: 'Moto Ridgeback', moto: 1, sp: 13, acc: 8.5, turn: 3.0, hp: 45, fuel: .6, mass: .5, L: .7, W: .2, w: .03, b: [[-.7, .7, .08, 4, 7, 'D'], [-.2, .35, .16, 7, 12, 'B'], [-.65, -.2, .14, 7, 10, 'D'], [.4, .6, .22, 12, 13.5, 'D'], [.4, .5, .12, 7, 12, 'A'], [.55, .68, .1, 4, 9, '#c0c4c8']] },
    jeep: { n: 'Jipe militar', sp: 10, acc: 6.5, turn: 2.0, hp: 170, fuel: 1.6, mass: 1.5, L: .85, W: .4, w: .4, b: [[-.85, .85, .4, 3, 8, '#4f5a3a'], [.2, .5, .36, 8, 11, 'G'], [-.85, -.2, .38, 8, 10, '#4f5a3a']] }
  };
  K.VT_ORDER = Object.keys(V);
  const COLS = ['#a8302a', '#2a4a7a', '#d8d4c8', '#d8b030', '#4a5230', '#c0b090', '#7a4a2a', '#2a3e5e', '#3a6a4a', '#d06a20'];
  const hash = n => { const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };

  // ---------- sprite 3D isométrico ----------
  const cache = {};
  const px = (dx, dy, z) => [(dx - dy) * 16, (dx + dy) * 8 - z];
  function drawBox(ctx, ox, oy, dx0, dx1, dy0, dy1, z0, z1, col, glass) {
    const P = (x, y, z) => { const p = px(x, y, z); return [ox + p[0], oy + p[1]]; };
    const poly = (pts, c) => { ctx.fillStyle = c; ctx.beginPath(); pts.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); };
    const gc = '#2a3a4a';
    poly([P(dx0, dy1, z0), P(dx1, dy1, z0), P(dx1, dy1, z1), P(dx0, dy1, z1)], glass ? K.shade(gc, 1.0) : K.shade(col, .72));
    poly([P(dx1, dy0, z0), P(dx1, dy1, z0), P(dx1, dy1, z1), P(dx1, dy0, z1)], glass ? K.shade(gc, .7) : K.shade(col, .55));
    poly([P(dx0, dy0, z1), P(dx1, dy0, z1), P(dx1, dy1, z1), P(dx0, dy1, z1)], K.shade(col, 1.1));
    ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 1; ctx.beginPath();
    let p = P(dx0, dy1, z1); ctx.moveTo(p[0], p[1]); p = P(dx1, dy1, z1); ctx.lineTo(p[0], p[1]); p = P(dx1, dy0, z1); ctx.lineTo(p[0], p[1]); ctx.stroke();
    ctx.beginPath(); p = P(dx1, dy1, z0); ctx.moveTo(p[0], p[1]); p = P(dx1, dy1, z1); ctx.lineTo(p[0], p[1]); ctx.stroke();
  }
  // prisma orientado (qualquer ângulo): c = 4 cantos [dx,dy] em volta do retângulo
  function drawPrism(ctx, ox, oy, co, z0, z1, col, glass) {
    const P = (q, z) => { const p = px(q[0], q[1], z); return [ox + p[0], oy + p[1]]; };
    const poly = (pts, c) => { ctx.fillStyle = c; ctx.beginPath(); pts.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); };
    const cx = (co[0][0] + co[1][0] + co[2][0] + co[3][0]) / 4, cy = (co[0][1] + co[1][1] + co[2][1] + co[3][1]) / 4;
    const gc = '#2a3a4a', sides = [];
    for (let i = 0; i < 4; i++) {
      const a = co[i], b = co[(i + 1) & 3]; let nx = b[1] - a[1], ny = -(b[0] - a[0]); const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      if (nx * (cx - a[0]) + ny * (cy - a[1]) > 0) { nx = -nx; ny = -ny; }
      if (nx + ny > .02) sides.push({ a, b, nx, ny });
    }
    for (const f of sides) {
      const sh = .635 + .085 * (f.ny - f.nx), c = glass ? K.shade(gc, sh * 1.1) : K.shade(col, sh);
      poly([P(f.a, z0), P(f.b, z0), P(f.b, z1), P(f.a, z1)], c);
    }
    poly([P(co[0], z1), P(co[1], z1), P(co[2], z1), P(co[3], z1)], K.shade(col, 1.1));
    ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1;
    for (const f of sides) { ctx.beginPath(); let p = P(f.a, z1); ctx.moveTo(p[0], p[1]); p = P(f.b, z1); ctx.lineTo(p[0], p[1]); ctx.stroke(); }
  }
  K.vehSpriteA = function (c, ang, rider) {
    if (!c) return null; const vt = c.vt || 'sedan', col = c.col | 0, st = ((Math.round(ang / (Math.PI / 8)) % 16) + 16) % 16, key = vt + col + '_' + st + (rider ? 'r' : '');
    if (cache[key]) return cache[key];
    const T = V[vt] || V.sedan, cv = document.createElement('canvas'); cv.width = 170; cv.height = 130; const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    const ox = 85, oy = 92, body = T.fixed || COLS[col % COLS.length], a = st * Math.PI / 8, ca = Math.cos(a), sa = Math.sin(a);
    const cc = k => k === 'B' ? body : k === 'A' ? K.shade(body, .6) : k === 'D' ? '#23272b' : k === 'W' ? '#dcdad0' : k === 'G' ? '#3a4a5a' : k;
    const R = (u, w) => [u * ca - w * sa, u * sa + w * ca];
    const rect = (u0, u1, w0, w1) => [R(u0, w0), R(u1, w0), R(u1, w1), R(u0, w1)];
    const mk = (u0, u1, w0, w1, z0, z1, k, f) => ({ co: rect(u0, u1, w0, w1), u0, u1, w0, w1, z0, z1, k, f, s: (u0 + u1) / 2 * (ca + sa) + (w0 + w1) / 2 * (ca - sa) });
    const L = T.L, W = T.W;
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath();
    rect(-L, L, -W, W).forEach((q, i) => { const p = px(q[0] + .15, q[1] + .15, 0); i ? ctx.lineTo(ox + p[0], oy + p[1]) : ctx.moveTo(ox + p[0], oy + p[1]); }); ctx.closePath(); ctx.fill();
    const wt = T.moto ? .05 : .08, wu = T.moto ? [-L * .62, L * .62] : [-L * .62, L * .6]; if (L > 1.4) wu.push(-L * .15, L * .02);
    const wh = (u, side) => mk(u - .16, u + .16, side > 0 ? T.w - .03 : -T.w - wt + .03, side > 0 ? T.w + wt : -T.w + .03, 0, 4, '#15181c');
    const far = [], near = []; for (const u of wu) { if (T.moto) { near.push(mk(u - .22, u + .22, -.06, .06, 0, 7, '#15181c')); } else { far.push(wh(u, -1)); near.push(wh(u, 1)); } }
    const parts = T.b.map(q => mk(q[0], q[1], -q[2], q[2], q[3], q[4], q[5], q[6]));
    // luzes
    if (!T.moto) { for (const sd of [-1, 1]) { parts.push(mk(L - .02, L + .04, sd * W * .6 - .05, sd * W * .6 + .05, 3, 5, '#f4e8a8')); parts.push(mk(-L - .04, -L + .02, sd * W * .6 - .05, sd * W * .6 + .05, 3, 5, '#a02020')); } }
    if (rider) { parts.push(mk(-.3, .15, -.14, .14, 10, 19, '#3a4a5a')); parts.push(mk(-.12, .12, -.1, .1, 19, 24, '#c8a080')); parts.push(mk(-.14, .14, -.12, .12, 23, 26, '#2a2a30')); }
    const ov = (p, q) => Math.min(p.u1, q.u1) - Math.max(p.u0, q.u0) > .01 && Math.min(p.w1, q.w1) - Math.max(p.w0, q.w0) > .01;
    parts.sort((p, q) => p.s - q.s || p.z0 - q.z0);
    for (let it = 0; it < parts.length * 2; it++) { let ch = false; for (let i = 0; i < parts.length - 1; i++) { const p = parts[i], q = parts[i + 1]; if (ov(p, q) && p.z0 > q.z0) { parts[i] = q; parts[i + 1] = p; ch = true; } } if (!ch) break; }
    for (const b of far) drawPrism(ctx, ox, oy, b.co, b.z0, b.z1, b.k);
    for (const b of parts) drawPrism(ctx, ox, oy, b.co, b.z0, b.z1, cc(b.k), b.k === 'G' || b.f === 'g');
    for (const b of near) drawPrism(ctx, ox, oy, b.co, b.z0, b.z1, b.k);
    cv.ax = ox; cv.ay = oy; return cache[key] = cv;
  };
  K.vehSprite = function (c, dir) { return c ? K.vehSpriteA(c, c.ang != null ? c.ang : (dir ? Math.PI / 2 : 0)) : null; };

  // ---------- atribuição de tipos ----------
  function pickType(c, W) {
    const r = hash(c.id + 1), r2 = hash(c.id * 7 + 3);
    let near = null, bd = 60; for (const l of W.locs) { const d = Math.hypot(l.x - c.x, l.y - c.y); if (d < bd) { bd = d; near = l; } }
    const nm = ((near && near.name) || '').toLowerCase(), ty = (near && near.type) || '';
    if (/militar|base|bunker|fort|quartel|kremlin|reator|duga/.test(nm) || ty === 'military' || ty === 'fortress') return r < .5 ? 'army' : r < .85 ? 'jeep' : 'van';
    if (/hospital|clínica|clinica/.test(nm)) return r < .55 ? 'ambulance' : 'sedan';
    if (/pol[ií]cia|delegacia/.test(nm)) return r < .6 ? 'police' : 'sedan';
    if (/bombeiro/.test(nm)) return r < .5 ? 'fire' : 'police';
    if (ty === 'airport') return r < .3 ? 'van' : r < .5 ? 'box' : r < .7 ? 'mail' : 'sedan';
    // distribuição geral
    const tbl = [['sedan', .24], ['wagon', .1], ['sport', .06], ['pickup', .12], ['suv', .08], ['van', .09], ['taxi', .05], ['box', .06], ['mail', .03], ['bus', .05], ['log', .03], ['ambulance', .02], ['police', .03], ['fire', .01], ['army', .01], ['jeep', .02], ['moto', .06]];
    let s = 0; for (const [k, p] of tbl) { s += p; if (r2 * 1.0 <= s) return k; } return 'sedan';
  }
  const bStart = G.start;
  G.start = function () {
    bStart.apply(G, arguments); const W = G.W; if (!W) return;
    for (const c of W.conts) if (c.kind === 'car') { c.vt = c.vt || pickType(c, W); const T = V[c.vt]; if (T.fixed == null && (c.vt === 'taxi' || c.vt === 'fire' || c.vt === 'mail' || c.vt === 'army' || c.vt === 'jeep' || c.vt === 'police' || c.vt === 'ambulance')) { } }
    K.vehicleCount = {}; for (const c of W.conts) if (c.kind === 'car') K.vehicleCount[c.vt] = (K.vehicleCount[c.vt] || 0) + 1;
  };
})(window.KZ);
