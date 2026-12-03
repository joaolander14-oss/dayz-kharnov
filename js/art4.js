'use strict';
// v12: personagem 3D de verdade — corpo montado com prismas girados (mesma técnica dos veículos), 8 direções incl. diagonais
(function (K) {
  const S = K.S, sh = K.shade, prev = S.person0;
  // direção de tela (0 = direita, 2 = frente/câmera ...) -> ângulo no mundo isométrico
  const ANG = []; for (let d = 0; d < 8; d++) { const t = d * Math.PI / 4; ANG.push(Math.atan2(Math.sin(t) / 8 - Math.cos(t) / 16, Math.sin(t) / 8 + Math.cos(t) / 16)); }
  S.person0 = function (x, sx, sy, o) {
    const st = o.stance | 0;
    if (o.dead || st === 2) return prev.apply(this, arguments);
    const dir = o.dir | 0, gunAim = !!(o.aim && o.aim.k === 'gun'), melAim = !!(o.aim && o.aim.k === 'mel'), aw = q => Math.atan2(q.sy / 8 - q.sx / 16, q.sy / 8 + q.sx / 16), a = gunAim ? aw(o.aim) : ANG[dir & 7], ca = Math.cos(a), sa = Math.sin(a), cr = st === 1, mv = !!o.moving, ph = (o.frame | 0) % 4;
    const fem = o.sex === 'f', zom = !!o.zombie, hs = o.hs != null ? o.hs : (fem ? 1 : 0), beard = o.beard | 0;
    const OUT = '#14100c', skin = o.skin || '#d9a577', hair = o.hair || '#2a1e18', shirt = o.shirt || '#e6e0d0', pants = o.pants || '#3f5470', boots = o.boots || '#2a1e18', top = o.jacket || shirt;
    const sw = mv ? [0, 1, 0, -1][ph] : 0, run = mv && o.run ? 1.35 : 1;
    if (!o.ns) { x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(sx - 7, sy - 1, 14, 3); }
    const P = (X, Y, z) => [Math.round(sx + (X - Y)), Math.round(sy + (X + Y) / 2 - z)];
    const parts = [];
    const box = (u0, u1, w0, w1, z0, z1, col, k) => {
      const R = (u, w) => [u * ca - w * sa, u * sa + w * ca];
      parts.push({ co: [R(u0, w0), R(u1, w0), R(u1, w1), R(u0, w1)], z0, z1, col, s: ((u0 + u1) / 2 * (ca + sa) + (w0 + w1) / 2 * (ca - sa)) + (k || 0) });
    };
    const Rw = (u, w, z) => { const q = [u * ca - w * sa, u * sa + w * ca]; return [q[0], q[1], z]; };
    const stick = (A, B, wd, col, k) => parts.push({ stick: 1, A, B, wd, col, z0: Math.min(A[2], B[2]), s: (A[0] + A[1] + B[0] + B[1]) / 2 + (k || 0) });
    const poly = (pts, c) => { x.fillStyle = c; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill(); };
    const draw = b => {
      if (b.stick) { const p1 = P(b.A[0], b.A[1], b.A[2]), p2 = P(b.B[0], b.B[1], b.B[2]); let dx = p2[0] - p1[0], dy = p2[1] - p1[1]; const l = Math.hypot(dx, dy) || 1, nx = -dy / l * b.wd / 2, ny = dx / l * b.wd / 2;
        poly([[p1[0] + nx, p1[1] + ny], [p2[0] + nx, p2[1] + ny], [p2[0] - nx, p2[1] - ny], [p1[0] - nx, p1[1] - ny]], b.col); x.strokeStyle = sh(b.col, 1.3); x.lineWidth = 1; x.beginPath(); x.moveTo(p1[0] + nx * .5, p1[1] + ny * .5); x.lineTo(p2[0] + nx * .5, p2[1] + ny * .5); x.stroke(); return; }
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
    // ---- braços / armas / itens na mão ----
    const sh1 = (sd) => Rw(0, sd * (tw + .6), tz1 - 2.2);
    const arm = (sd, hand) => { stick(sh1(sd), hand, 3, sd > 0 ? top : sh(top, .9), .1); stick(hand, hand, 2.4, skin, .11); };
    const aimedArms = gunAim || melAim;
    if (gunAim) {
      const A = o.aim, L = A.len, gz = tz1 - 5.2, nm = ((A.nm || '') + '').toLowerCase(), pis = L <= 5, long = L >= 10;
      const gc = '#2c2c32', wood = '#6a4a2a';
      if (pis) { stick(Rw(2.4, .6, gz - .2), Rw(7.6, .6, gz - .2), 3, gc, .2); stick(Rw(2.8, .6, gz - .8), Rw(3.2, .6, gz - 4.2), 2.4, '#3a3a40', .19); stick(Rw(7.6, .6, gz - .2), Rw(8.6, .6, gz - .2), 1.4, '#14141a', .21); }
      else {
        const stockCol = /sks|mosin|ak|rifle|fuzil|shot|esp|cano|carab|winch/.test(nm) ? wood : gc;
        stick(Rw(-2.2, .8, gz - .6), Rw(2.4, .8, gz - .2), 3, stockCol, .18);
        stick(Rw(2.4, .7, gz), Rw(8.4, .7, gz), 3, gc, .2);
        stick(Rw(8.4, .7, gz + .2), Rw(L + 3.5, .7, gz + .2), 1.8, '#18181c', .21);
        stick(Rw(4.2, .7, gz - 1), Rw(4.7, .7, gz - 4.4), 2.2, '#3a3a40', .19);
        if (long) stick(Rw(3.6, .7, gz + 1.8), Rw(6.2, .7, gz + 1.8), 1.4, '#1a1a1e', .22);
      }
      arm(1, Rw(pis ? 3.4 : 3.2, .6, gz - 1)); arm(-1, Rw(pis ? 3.8 : Math.min(7, L - 1), pis ? .2 : .7, gz - .6));
    } else if (melAim) {
      const A = o.aim, nm = ((A.nm || '') + '').toLowerCase(), swp = A.swp != null ? A.swp : -1, wa = aw(A);
      const kn = /faca|knife|machete|canivete|bist|lâmina|serra/.test(nm), ax = /machado|axe|marreta|martelo|hammer|picareta|pick|foice|tacape/.test(nm), lg = /pá|shovel|lança|spear|vara|pole|enxada|cano|tubo|pipe|bast/.test(nm);
      const Lw = kn ? 5 : lg ? 11 : ax ? 8 : 9, el = swp >= 0 ? 1.1 - 1.5 * swp : .55;
      const hand = swp >= 0 ? [Rw(0, 0, 0)[0] + Math.cos(wa) * 3.6, Math.cos(wa + 0) * 0 + Math.sin(wa) * 3.6, tz1 - 3.5 + el * 2] : Rw(3.2, tw * .55, tz1 - 8);
      const hz = hand[2], hx = hand[0], hy = hand[1];
      const e2 = [hx + Math.cos(wa) * Lw * Math.cos(el), hy + Math.sin(wa) * Lw * Math.cos(el), hz + Math.sin(el) * Lw];
      const back = [hx - Math.cos(wa) * 1.6 * Math.cos(el), hy - Math.sin(wa) * 1.6 * Math.cos(el), hz - Math.sin(el) * 1.6];
      const hcol = kn ? '#2a2a2e' : '#6a4a2a', bl = A.ic || (kn ? '#c8ccd0' : '#9a9a98');
      stick(back, e2, kn ? 2.2 : 2.6, kn ? hcol : (ax ? hcol : (lg ? '#7a7a78' : '#7a5a34')), .2);
      if (kn) stick([hx + (e2[0] - hx) * .35, hy + (e2[1] - hy) * .35, hz + (e2[2] - hz) * .35], e2, 2.6, '#c8ccd0', .21);
      else if (ax) { const m = [hx + (e2[0] - hx) * .78, hy + (e2[1] - hy) * .78, hz + (e2[2] - hz) * .78]; stick(m, e2, 4.4, '#8a8e94', .21); }
      arm(1, hand); arm(-1, Rw(1.2, -(tw + 1.4), tz1 - 11 + (cr ? 1 : 0)));
    } else if (o.held) {
      const hand = Rw(3.4, tw * .45, tz1 - 8.4);
      stick(Rw(3, tw * .45 - 1.5, tz1 - 8.4), Rw(3, tw * .45 + 1.5, tz1 - 8.4), 0, o.held.col, 0);
      parts.push({ co: (() => { const R = (u, w) => [u * ca - w * sa, u * sa + w * ca]; return [R(2.2, tw * .45 - 1.6), R(5.2, tw * .45 - 1.6), R(5.2, tw * .45 + 1.6), R(2.2, tw * .45 + 1.6)]; })(), z0: tz1 - 11, z1: tz1 - 7.2, col: o.held.col, s: (3.7) * (ca + sa) + (tw * .45) * (ca - sa) + .3 });
      arm(1, hand); const u = -sw * 2.2 * run + lean * .5; for (const sd of [-1]) { const wc = sd * (tw + 1.2); box(u - 1.2, u + 1.2, wc - 1.2, wc + 1.2, tz1 - 10, tz1 - 1, top, .05); box(u - 1.2, u + 1.2, wc - 1.1, wc + 1.1, tz1 - 12, tz1 - 9.5, skin, .06); }
    }
    if (!aimedArms && !o.held) for (const sd of [-1, 1]) {
      const wc = sd * (tw + 1.2);
      if (zom) { const sy_ = Math.sin((o.frame || 0) * 1.2 + sd) * .8; box(.5 + lean, 6 + lean, wc - 1.2, wc + 1.2, tz1 - 7 + sy_, tz1 - 4 + sy_, top, .1); box(5.5 + lean, 7.8 + lean, wc - 1, wc + 1, tz1 - 7 + sy_, tz1 - 4.4 + sy_, skin, .11); }
      else { const u = -sd * sw * 2.2 * run + lean * .5; box(u - 1.2, u + 1.2, wc - 1.2, wc + 1.2, tz1 - 10 + (cr ? 1 : 0), tz1 - 1, top, .05); box(u - 1.2, u + 1.2, wc - 1.1, wc + 1.1, tz1 - 12 + (cr ? 1 : 0), tz1 - 9.5 + (cr ? 1 : 0), skin, .06); }
    }
    if (melAim) { const sd = -1, wc = sd * (tw + 1.2); }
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
  };
})(window.KZ);
