'use strict';
// v12: personagem 3D de verdade — corpo montado com prismas girados (mesma técnica dos veículos), 8 direções incl. diagonais
(function (K) {
  const S = K.S, sh = K.shade, prev = S.person0;
  // direção de tela (0 = direita, 2 = frente/câmera ...) -> ângulo no mundo isométrico
  const ANG = []; for (let d = 0; d < 8; d++) { const t = d * Math.PI / 4; ANG.push(Math.atan2(Math.sin(t) / 8 - Math.cos(t) / 16, Math.sin(t) / 8 + Math.cos(t) / 16)); }
  S.person0 = function (x, sx, sy, o) {
    const st = o.stance | 0;
    if (o.dead || st === 2) return prev.apply(this, arguments);
    const dir = o.dir | 0, a = ANG[dir & 7], ca = Math.cos(a), sa = Math.sin(a), cr = st === 1, mv = !!o.moving, ph = (o.frame | 0) % 4;
    const fem = o.sex === 'f', zom = !!o.zombie, aimed = !!o.aim, hs = o.hs != null ? o.hs : (fem ? 1 : 0), beard = o.beard | 0;
    const OUT = '#14100c', skin = o.skin || '#d9a577', hair = o.hair || '#2a1e18', shirt = o.shirt || '#e6e0d0', pants = o.pants || '#3f5470', boots = o.boots || '#2a1e18', top = o.jacket || shirt;
    const sw = mv ? [0, 1, 0, -1][ph] : 0, run = mv && o.run ? 1.35 : 1;
    if (!o.ns) { x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(sx - 7, sy - 1, 14, 3); }
    const P = (X, Y, z) => [Math.round(sx + (X - Y)), Math.round(sy + (X + Y) / 2 - z)];
    const parts = [];
    const box = (u0, u1, w0, w1, z0, z1, col, k) => {
      const R = (u, w) => [u * ca - w * sa, u * sa + w * ca];
      parts.push({ co: [R(u0, w0), R(u1, w0), R(u1, w1), R(u0, w1)], z0, z1, col, s: ((u0 + u1) / 2 * (ca + sa) + (w0 + w1) / 2 * (ca - sa)) + (k || 0) });
    };
    const poly = (pts, c) => { x.fillStyle = c; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill(); };
    const draw = b => {
      const co = b.co, cx = (co[0][0] + co[1][0] + co[2][0] + co[3][0]) / 4, cy = (co[0][1] + co[1][1] + co[2][1] + co[3][1]) / 4, fs = [];
      for (let i = 0; i < 4; i++) {
        const p = co[i], q = co[(i + 1) & 3]; let nx = q[1] - p[1], ny = -(q[0] - p[0]); const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
        if (nx * (cx - p[0]) + ny * (cy - p[1]) > 0) { nx = -nx; ny = -ny; }
        if (nx + ny > .02) fs.push({ p, q, nx, ny });
      }
      for (const f of fs) poly([P(f.p[0], f.p[1], b.z0), P(f.q[0], f.q[1], b.z0), P(f.q[0], f.q[1], b.z1), P(f.p[0], f.p[1], b.z1)], sh(b.col, .635 + .09 * (f.ny - f.nx)));
      poly(co.map(c => P(c[0], c[1], b.z1)), sh(b.col, 1.12));
    };
    // ---- proporções ----
    const tw = fem ? 3.4 : 4, hipZ = cr ? 7 : 12, tz1 = hipZ + (cr ? 10 : 12), lean = cr ? 2.4 : (run > 1 ? 1.2 : 0), hz = tz1;
    // ---- pernas ----
    for (const sd of [-1, 1]) {
      const sg = sd * sw, wc = sd * 2, up = mv && sg < 0 ? 1.6 : 0;
      if (cr) {
        box(1.4 + sg, 4.6 + sg, wc - 1.4, wc + 1.4, 4, hipZ + .5, pants); box(2.6 + sg, 4.6 + sg, wc - 1.4, wc + 1.4, 0, 5, sh(pants, .9)); box(2.6 + sg, 5.8 + sg, wc - 1.5, wc + 1.5, 0, 2.2, boots);
      } else {
        const u = sg * 2.2 * run;
        box(u - 1.5, u + 1.5, wc - 1.5, wc + 1.5, 3 + up, hipZ, pants); box(u - 1.5, u + 1.5, wc - 1.5, wc + 1.5, 3 + up, 7.5 + up, sh(pants, .9));
        box(u - 1.5, u + 2.7, wc - 1.6, wc + 1.6, up, 3.2 + up, boots);
      }
    }
    // ---- mochila ----
    if (o.pack) box(-5.4 + lean, -1.9 + lean, -3, 3, hipZ + 1.5, tz1 - 1.5, o.pack, -.3);
    // ---- tronco ----
    box(-2 + lean, 2 + lean, -tw, tw, hipZ, tz1, top);
    box(-2.05 + lean, 2.05 + lean, -tw - .05, tw + .05, hipZ, hipZ + 1.5, '#2a1e18', .02);           // cinto
    if (o.vest) box(-2.4 + lean, 2.4 + lean, -tw - .35, tw + .35, hipZ + 2, tz1 - 2, o.vest, .03);
    if (o.blood) box(2.05 + lean, 2.25 + lean, -1.4 + (o.blood % 3) * .5, 1.8, hipZ + 4, hipZ + 7, '#8a1818', .05);
    // ---- braços ----
    for (const sd of [-1, 1]) {
      const wc = sd * (tw + 1.2);
      if (aimed) { box(.5 + lean, 5.5 + lean, wc - 1.2, wc + 1.2, tz1 - 6, tz1 - 3, top, .1); box(5 + lean, 7 + lean, wc - 1, wc + 1, tz1 - 6, tz1 - 3.6, skin, .11); }
      else if (zom) { const sy_ = Math.sin((o.frame || 0) * 1.2 + sd) * .8; box(.5 + lean, 6 + lean, wc - 1.2, wc + 1.2, tz1 - 7 + sy_, tz1 - 4 + sy_, top, .1); box(5.5 + lean, 7.8 + lean, wc - 1, wc + 1, tz1 - 7 + sy_, tz1 - 4.4 + sy_, skin, .11); }
      else { const u = -sd * sw * 2.2 * run + lean * .5; box(u - 1.2, u + 1.2, wc - 1.2, wc + 1.2, tz1 - 10 + (cr ? 1 : 0), tz1 - 1, top, .05); box(u - 1.2, u + 1.2, wc - 1.1, wc + 1.1, tz1 - 12 + (cr ? 1 : 0), tz1 - 9.5 + (cr ? 1 : 0), skin, .06); }
    }
    // ---- cabeça ----
    const hu = lean + (cr ? 1.2 : 0), h0 = hz, h1 = hz + 7;
    box(-2.6 + hu, 2.6 + hu, -2.6, 2.6, h0, h1, skin, .08);
    if (!zom) {
      if (hs !== 2) { box(-2.8 + hu, 2.8 + hu, -2.8, 2.8, h1 - .3, h1 + 1, hair, .12); box(-2.9 + hu, -.9 + hu, -2.8, 2.8, h0 + 1.5, h1, hair, .1); }
      if (hs === 1 || fem) box(-3.1 + hu, -1.3 + hu, -2.9, 2.9, h0 - 4, h1 - 1, hair, .09);
      if (hs === 3) box(-2.6 + hu, 2.6 + hu, -.6, .6, h1 + .5, h1 + 4.5, hair, .13);
      if (hs === 4) box(-4.8 + hu, -2.6 + hu, -.9, .9, h0 - 2, h0 + 5, hair, .09);
    }
    if (beard && !fem) box(1.6 + hu, 2.9 + hu, -2.1, 2.1, h0 - (beard > 1 ? 2.2 : .4), h0 + 2.4, hair, .14);
    if (o.mask) box(2.4 + hu, 3.1 + hu, -2.3, 2.3, h0 + .2, h0 + 3.4, o.mask, .15);
    if (o.hat) { if (o.hatH) box(-3.2 + hu, 3.2 + hu, -3.2, 3.2, h1 - 1.5, h1 + 2.6, o.hat, .16); else { box(-3 + hu, 3 + hu, -3, 3, h1 - .3, h1 + 1.8, o.hat, .16); box(2.8 + hu, 5 + hu, -2.4, 2.4, h1 - .3, h1 + .4, sh(o.hat, .8), .17); } }
    // ---- desenha por profundidade ----
    parts.sort((p, q) => p.s - q.s || p.z0 - q.z0);
    for (const b of parts) draw(b);
    // ---- rosto (só se a frente da cabeça aparece) ----
    if (ca + sa > .05) {
      const fu = 2.62 + hu, ez = h0 + 4.2, e = zom ? '#c02020' : OUT, F = (u, w, z) => { const R = [u * ca - w * sa, u * sa + w * ca]; return P(R[0], R[1], z); };
      for (const w of [-1.25, 1.25]) { const p = F(fu, w, ez); x.fillStyle = e; x.fillRect(p[0], p[1], 1, 1); }
      const m1 = F(fu, -.8, h0 + 1.8), m2 = F(fu, .8, h0 + 1.8); x.fillStyle = zom ? '#4a1010' : (fem ? '#a04a4a' : sh(skin, .7)); x.fillRect(Math.min(m1[0], m2[0]), m1[1], Math.max(1, Math.abs(m2[0] - m1[0])), 1);
    }
    if (o.swim) { x.clearRect(sx - 24, sy - 9, 48, 30); x.fillStyle = 'rgba(190,225,240,.9)'; x.fillRect(sx - 9, sy - 9, 18, 1); x.fillStyle = 'rgba(120,170,200,.8)'; x.fillRect(sx - 12, sy - 7, 24, 1); x.fillRect(sx - 7, sy - 5, 14, 1); }
    // ---- arma apontada ----
    if (aimed) {
      const A = o.aim, ax = A.sx, ay = A.sy, L = A.len, ox = sx + lean, oy = sy - 21 + (cr ? 4 : 0), R = (px, py, w, h, c) => { x.fillStyle = c; x.fillRect(Math.round(px), Math.round(py), w, h); };
      for (let t = 3; t < L + 2; t++) R(ox + Math.round(ax * t), oy + Math.round(ay * t * .8), 3, 3, '#14100c');
      for (let t = 4; t < L + 1; t++) R(ox + Math.round(ax * t) + 1, oy + Math.round(ay * t * .8) + 1, 1, 1, A.col);
    }
  };
})(window.KZ);
