'use strict';
// v11: personagem maior e articulado, estilo Project Zomboid (corpo com proporção, volume, agachado bem distinto)
(function (K) {
  const S = K.S, sh = K.shade;
  S.person0 = function (x, sx, sy, o) {
    const dir = o.dir | 0, front = dir >= 1 && dir <= 3, back = dir >= 5 && dir <= 7, side = !front && !back;
    const fx = dir === 0 ? 1 : dir === 4 ? -1 : (dir === 1 || dir === 7) ? 1 : (dir === 3 || dir === 5) ? -1 : 0;
    const st = o.stance || 0, mv = !!o.moving, fr = o.frame | 0, ph = fr % 4;
    const diag = (dir & 1) === 1, fem = o.sex === 'f', hs = o.hs != null ? o.hs : (fem ? 1 : 0), beard = o.beard | 0;
    const zom0 = !!o.zombie, OUT = '#14100c', skin = o.skin || '#d9a577', hair = o.hair || '#2a1e18';
    const shirt = o.shirt || '#e6e0d0', pants = o.pants || '#3f5470', boots = o.boots || '#2a1e18', top = o.jacket || shirt;
    const R = (px, py, w, h, c) => { x.fillStyle = c; x.fillRect(Math.round(px), Math.round(py), w, h); };
    // retângulo com volume: luz à esquerda/cima, sombra à direita/baixo
    const B = (px, py, w, h, c) => { R(px, py, w, h, c); if (w > 2) { R(px, py, 1, h, sh(c, 1.22)); R(px + w - 1, py, 1, h, sh(c, .72)); } if (h > 2) R(px, py + h - 1, w, 1, sh(c, .7)); R(px, py, w, 1, sh(c, 1.18)); };
    if (!o.ns) { x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(sx - 6, sy - 1, 12, 3); }
    // ---------- deitado / morto ----------
    if (o.dead || st === 2) {
      const d = fx < 0 ? -1 : 1, X = (px, w) => d > 0 ? sx + px : sx - px - w;
      B(X(-13, 8), sy - 6, 8, 5, pants); R(X(-13, 8), sy - 2, 8, 2, boots);
      B(X(-6, 9), sy - 8, 9, 7, top); if (o.vest) R(X(-4, 5), sy - 6, 5, 4, o.vest); if (o.pack) R(X(-5, 7), sy - 10, 7, 3, o.pack);
      B(X(3, 6), sy - 8, 6, 6, skin); R(X(4, 5), sy - 9, 5, 3, hair);
      R(X(-12, 5), sy - 1, 6, 1, OUT); // contorno chão
      if (o.hat) R(X(4, 5), sy - 10, 5, 2, o.hat);
      if (o.dead && o.zombie) R(X(-3, 4), sy - 5, 3, 1, '#a02020');
      if (o.blood || o.dead) R(X(-2, 3), sy - 5, 3, 2, '#7a1818');
      if (st === 2 && !o.dead && o.aim) { x.fillStyle = o.aim.col; const ax = Math.round(o.aim.sx * o.aim.len / 2), ay = Math.round(o.aim.sy * o.aim.len / 2); x.fillRect(sx + 4 + ax, sy - 5 + ay, 6, 1); }
      return;
    }
    const cr = st === 1;
    const sw = mv ? [0, 1, 0, -1][ph] : 0, lift = mv ? (ph === 1 ? 1 : ph === 3 ? 1 : 0) : 0;
    const hipY = sy - (cr ? 8 : 13), lean = cr ? fx * 3 : (mv && o.run ? fx : 0);
    const tH = cr ? 10 : 12, ty = hipY - tH, torsoW = (side ? 6 : diag ? 8 : 10) - (fem && !side ? 1 : 0);
    const tx = sx - (torsoW >> 1) + lean;
    // ---------- pernas ----------
    const legW = 3, hw = side ? 0 : (diag ? 2 : 3);
    const legs = (offX, ph2, far) => {
      const lx0 = (side ? sx - 1 + offX * 3 * (mv ? 1 : 0) : sx - hw - 1 + (far ? hw * 2 - 1 : 0)) + (diag ? (far ? fx * 1 : -fx * 1) : 0);
      const dz = diag && ((far && fx > 0) || (!far && fx < 0)) ? 0 : (diag ? 1 : 0);
      const up = far ? lift : (mv ? 1 - lift : 0);
      if (cr) { // joelhos dobrados
        const kx = lx0 + fx * 2, ky = hipY + 3;
        B(lx0 + lean * .6, hipY, legW, 4, pants); B(kx, ky, legW, 4 - up, sh(pants, .92)); R(kx + (fx > 0 ? 0 : -1), sy - 2 - up, legW + 1, 2, boots);
      } else {
        const L = 11 - up;
        B(lx0, hipY, legW, 6, pants); B(lx0, hipY + 6, legW, L - 6, sh(pants, .9)); R(lx0 - (fx < 0 ? 1 : 0), sy - 3 - up, legW + 1, 3, boots); R(lx0, sy - 1 - up, legW + 1, 1, sh(boots, .6));
      }
    };
    const s1 = sw, s2 = -sw;
    if (side) { legs(s2, ph, true); legs(s1, ph, false); } else { legs(0, ph, true); legs(0, ph, false); }
    // ---------- mochila (atrás) ----------
    if (o.pack && !front) { const bx = side ? tx - (fx > 0 ? 4 : -(torsoW - 1)) : tx - 1; B(side ? (fx > 0 ? tx - 4 : tx + torsoW) : tx - 1, ty + 1, side ? 4 : torsoW + 2, tH - 1, o.pack); }
    // ---------- braço de trás (perfil) ----------
    const armCol = top, aimed = !!o.aim, zom = !!o.zombie;
    const armPos = (n) => { // retorna [ax, ay, len]
      if (zom) return [fx * 2 + (n ? 1 : -1) * (side ? 0 : 0), 2 + Math.round(Math.sin((o.frame || 0) * 1.2 + n) * 1), 7];
      if (aimed) return null;
      const s = mv ? (n ? sw : -sw) * 2 : 0; return [s * (side ? 1 : 0), 0, 7];
    };
    const drawArm = (n, far) => {
      const baseX = side ? sx - 1 + (far ? 0 : 0) : (n ? tx + torsoW : tx - 3), by = ty + 1;
      if (aimed) {
        const a = o.aim, hx = baseX + Math.round(a.sx * 5), hy = by + 2 + Math.round(a.sy * 4);
        B(Math.min(baseX, hx), Math.min(by, hy), 3, 3, far ? sh(armCol, .8) : armCol); R(hx, hy + 1, 2, 2, skin); return;
      }
      const p = armPos(n);
      if (zom) { B(baseX + (side ? fx * 3 : 0), by + 1, 3, 7, far ? sh(armCol, .8) : armCol); R(baseX + (side ? fx * 3 : 0), by + 7, 3, 2, skin); return; }
      const swing = p[0], bend = cr ? 1 : 0;
      B(baseX + swing, by, 3, 7 - bend, far ? sh(armCol, .8) : armCol); R(baseX + swing, by + 7 - bend, 3, 2, skin);
    };
    if (side) drawArm(0, true);
    // ---------- tronco ----------
    B(tx, ty, torsoW, tH, top);
    if (o.jacket && o.shirt && front) R(sx - 1 + lean, ty, 2, 5, o.shirt);
    R(tx, ty + tH - 3, torsoW, 1, sh('#2a1e18', 1)); // cinto
    R(tx, ty + tH - 2, torsoW, 2, sh(pants, 1.05));
    if (o.vest) { B(tx, ty + 1, torsoW, tH - 4, o.vest); R(tx + 1, ty + 4, 2, 2, sh(o.vest, .6)); if (!side) R(tx + torsoW - 3, ty + 4, 2, 2, sh(o.vest, .6)); }
    if (o.pack && front) { R(tx - 1, ty + 1, 1, tH - 3, o.pack); R(tx + torsoW, ty + 1, 1, tH - 3, o.pack); }
    // ---------- braço da frente ----------
    if (side) drawArm(1, false); else { drawArm(0, false); drawArm(1, false); }
    // ---------- cabeça ----------
    const hx = sx - 3 + lean + (cr ? fx * 2 : 0) + (side ? fx : 0), hy = ty - 8 + (cr ? 1 : 0);
    B(hx, hy, 7, 8, skin);
    const hdx = diag ? fx : 0; // cabeça girada 3/4 nas diagonais
    if (front) {
      if (diag) { R(hx + hdx, hy, 7, 2, hair); R(fx > 0 ? hx : hx + 6, hy, 1, 5, hair); }
      else { R(hx, hy, 7, 2, hair); R(hx, hy, 1, 4, hair); R(hx + 6, hy, 1, 4, hair); }
      const e1 = hx + (diag ? (fx > 0 ? 2 : 1) : 1), e2 = hx + (diag ? (fx > 0 ? 5 : 4) : 4);
      R(e1, hy + 3, diag && fx > 0 ? 1 : 2, 1, zom0 ? '#c02020' : OUT); R(e2, hy + 3, diag && fx < 0 ? 1 : 2, 1, zom0 ? '#c02020' : OUT);
      if (zom0) R(hx + 2, hy + 6, 3, 1, '#4a1010'); else R(hx + 2 + hdx, hy + 6, 3, 1, fem ? '#a04a4a' : sh(skin, .7));
      if (diag) R(fx > 0 ? hx + 6 : hx, hy + 4, 1, 2, sh(skin, .8));
      if (beard && !fem) { R(hx + 1, hy + 5, 5, beard > 1 ? 4 : 2, sh(hair, .9)); }
    }
    else if (back) { R(hx, hy, 7, 5, hair); R(hx + 1, hy + 5, 5, 1, sh(hair, .8)); if (diag) R(fx > 0 ? hx + 5 : hx, hy + 4, 2, 2, sh(skin, .85)); }
    else { R(hx, hy, 7, 3, hair); R(fx > 0 ? hx : hx + 3, hy + 3, 4, 3, hair); const ex = fx > 0 ? hx + 4 : hx + 2; R(ex, hy + 3, 1, 1, zom0 ? '#c02020' : OUT); R(fx > 0 ? hx + 6 : hx, hy + 4, 1, 1, sh(skin, .85)); if (beard && !fem) R(fx > 0 ? hx + 3 : hx + 1, hy + 5, 3, beard > 1 ? 4 : 2, sh(hair, .9)); }
    // estilos de cabelo
    if (!zom0) {
      if (hs === 2) { /* careca */ R(hx, hy, 7, 1, sh(skin, 1.1)); }
      else if (hs === 1 || fem) { // longo: cai pelos lados/costas
        if (back || side) R(hx, hy + 4, 7, 4 + (fem ? 2 : 1), hair); else { R(hx, hy + 2, 1, 6, hair); R(hx + 6, hy + 2, 1, 6, hair); }
        R(hx, hy - 1, 7, 1, hair);
      } else if (hs === 3) { R(hx + 2, hy - 3, 3, 3, hair); R(hx + 2, hy - 1, 3, 1, sh(hair, 1.2)); } // moicano
      else if (hs === 4) { R(hx + (fx >= 0 ? -2 : 6), hy + 1, 3, 5, hair); R(hx, hy - 1, 7, 1, hair); } // rabo
    }
    if (o.mask) R(hx + 1, hy + 5, 5, 3, o.mask);
    if (o.hat) { R(hx - 1, hy - 1, 9, 3, o.hat); if (o.hatH) { R(hx - 1, hy - 1, 9, 5, o.hat); R(hx, hy - 2, 7, 1, sh(o.hat, 1.2)); } else if (side) R(fx > 0 ? hx + 5 : hx - 2, hy + 1, 4, 1, sh(o.hat, .8)); }
    if (o.blood) { R(tx + 1 + (o.blood % 3), ty + 3, 3, 3, '#8a1818'); R(hx + 3, hy + 5, 1, 3, '#8a1818'); }
    if (o.swim) { x.clearRect(sx - 24, sy - 9, 48, 30); x.fillStyle = 'rgba(190,225,240,.9)'; x.fillRect(sx - 9, sy - 9, 18, 1); x.fillStyle = 'rgba(120,170,200,.8)'; x.fillRect(sx - 12, sy - 7, 24, 1); x.fillRect(sx - 7, sy - 5, 14, 1); }
    // ---------- arma/contorno do braço apontado ----------
    if (aimed) {
      const a = o.aim, ax = a.sx, ay = a.sy, L = a.len, ox = sx + lean, oy = ty + 4;
      for (let t = 3; t < L + 2; t++) { R(ox + Math.round(ax * t), oy + Math.round(ay * t * .8), 3, 3, '#14100c'); }
      for (let t = 4; t < L + 1; t++) R(ox + Math.round(ax * t) + 1, oy + Math.round(ay * t * .8) + 1, 1, 1, a.col);
    }
  };
})(window.KZ);
