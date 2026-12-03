'use strict';
(function (K) {
  const T = K.T, O = K.O, G = K.G, S = K.S;
  const R = K.R = { cam: { x: 0, y: 0 }, VW: 640, VH: 360 };
  K.cfg = K.cfg || { zoom: 3, vhs: true, vol: .7 };
  let cv, ctx, lc, lx, vig, grain, grainX, scan, frameN = 0, lastFilter = '';
  const hash = K.hash;

  R.init = function (canvas) {
    cv = canvas; ctx = cv.getContext('2d');
    [lc, lx] = S.mk(16, 16);
    [grain, grainX] = S.mk(128, 128);
    const id = grainX.createImageData(128, 128);
    for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    grainX.putImageData(id, 0, 0);
    R.resize(); addEventListener('resize', R.resize);
  };
  R.resize = function () {
    const Z = K.cfg.zoom;
    R.VW = Math.ceil(innerWidth / Z); R.VH = Math.ceil(innerHeight / Z);
    cv.width = R.VW; cv.height = R.VH; ctx.imageSmoothingEnabled = false;
    lc.width = R.VW; lc.height = R.VH;
    [vig] = (function () { const [c, x] = S.mk(R.VW, R.VH); const g = x.createRadialGradient(R.VW / 2, R.VH / 2, Math.min(R.VW, R.VH) * .35, R.VW / 2, R.VH / 2, Math.max(R.VW, R.VH) * .72); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); x.fillStyle = g; x.fillRect(0, 0, R.VW, R.VH); return [c]; })();
    [scan] = (function () { const [c, x] = S.mk(R.VW, R.VH); x.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < R.VH; y += 2) x.fillRect(0, y, R.VW, 1); return [c]; })();
  };
  // pixel da tela (CSS) -> mundo
  R.toWorld = function (mx, my) {
    const Z = K.cfg.zoom, sx = mx / Z + R.cam.x, sy = my / Z + R.cam.y + 8;
    return { x: (sx / 16 + sy / 8) / 2, y: (sy / 8 - sx / 16) / 2 };
  };
  const scr = (x, y) => [(x - y) * 16, (x + y) * 8];

  // ---------- luz ambiente ----------
  const AMB = [[0, [30, 40, 78]], [4.5, [34, 46, 84]], [5.7, [150, 120, 130]], [7, [235, 205, 180]], [9, [255, 252, 244]], [16, [255, 250, 238]], [18, [255, 200, 150]], [19.6, [140, 90, 112]], [21, [44, 52, 88]], [24, [30, 40, 78]]];
  function ambient() {
    const h = G.hour(); let a = AMB[0], b = AMB[1];
    for (let i = 0; i < AMB.length - 1; i++) if (h >= AMB[i][0] && h <= AMB[i + 1][0]) { a = AMB[i]; b = AMB[i + 1]; break; }
    const t = (h - a[0]) / (b[0] - a[0] || 1), c = a[1].map((v, i) => v + (b[1][i] - v) * t), w = G.wx;
    const dk = 1 - Math.min(.35, w.rain * .18 + w.storm * .18 + w.fog * .06 + w.snow * .05);
    return c.map(v => Math.round(v * dk));
  }
  function holes(sx, sy, r, a, col) { const g = lx.createRadialGradient(sx, sy, 0, sx, sy, r); g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(.6, 'rgba(0,0,0,' + a * .55 + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); lx.fillStyle = g; lx.fillRect(sx - r, sy - r, r * 2, r * 2); }

  // ---------- animais ----------
  function animal(x, sx, sy, a, face, frame, dead) {
    if (!S.withFig) return animal0(x, sx, sy, a, face, frame, dead, false);
    S.shadow(x, sx, sy, Math.round(6 * G.AT[a].sz) + 3, 2 + (G.AT[a].sz > 1 ? 1 : 0));
    S.withFig(x, sx, sy, (cx, fx, fy) => animal0(cx, fx, fy, a, face, frame, dead, true), {});
  }
  function animal0(x, sx, sy, a, face, frame, dead, ns) {
    const t = G.AT[a], z = t.sz, col = t.col, dk = K.shade(col, .65), lt = K.shade(col, 1.25);
    const sa = Math.atan2((Math.cos(face) + Math.sin(face)) / 2, Math.cos(face) - Math.sin(face)), right = Math.cos(sa) >= 0, f = right ? 1 : -1;
    const bw = Math.round(11 * z), bh = Math.round(6 * z), lg = Math.round(5 * z), sw = Math.round(Math.sin(frame * 1.4) * 1.5);
    const R_ = (a_, b_, w, h, c) => { x.fillStyle = c; x.fillRect(Math.round(sx + a_ * f - (f < 0 ? w : 0)), Math.round(sy + b_), w, h); };
    if (!ns) { x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(sx - bw / 2 - 1, sy - 1, bw + 2, 3); }
    if (dead) { R_(-bw / 2, -bh, bw, bh - 1, dk); R_(-bw / 2, -bh, bw, 2, col); R_(bw / 2, -bh + 1, 4 * z | 0 || 2, 3, col); return; }
    R_(-bw / 2 + 1, -lg + sw, 2, lg, dk); R_(bw / 2 - 3, -lg - sw, 2, lg, dk); R_(-bw / 2 + 3, -lg - sw, 2, lg, dk); R_(bw / 2 - 5, -lg + sw, 2, lg, dk);
    R_(-bw / 2, -lg - bh, bw, bh, col); R_(-bw / 2, -lg - bh, bw, 2, lt); R_(-bw / 2, -lg - 1, bw, 1, dk);
    const hh = Math.round(4 * z) + 1; R_(bw / 2 - 1, -lg - bh - Math.round(2 * z), hh + 1, hh, col); R_(bw / 2 + hh - 1, -lg - bh - Math.round(2 * z) + 2, 2, 2, dk); R_(bw / 2 + 1, -lg - bh - Math.round(2 * z) + 1, 1, 1, '#111');
    R_(-bw / 2 - 2, -lg - bh, 2, 2, a === 'rabbit' ? '#e6e0d0' : dk);
    if (a === 'deer') { R_(bw / 2, -lg - bh - 8, 1, 4, '#cfc4a0'); R_(bw / 2 + 2, -lg - bh - 8, 1, 4, '#cfc4a0'); }
    if (a === 'rabbit') { R_(bw / 2 - 1, -lg - bh - 5, 1, 3, col); R_(bw / 2 + 1, -lg - bh - 5, 1, 3, col); }
  }

  function flame(x, sx, sy, f, t) {
    const big = f.crash ? 2.2 : f.molo ? .8 : 1;
    if (f.flare) { x.fillStyle = '#fff2c0'; x.fillRect(sx - 1, sy - 12, 3, 3); return; }
    if (!f.molo) { x.fillStyle = '#3a2a1c'; x.fillRect(sx - 5, sy - 3, 10, 3); x.fillStyle = '#5a4028'; x.fillRect(sx - 4, sy - 4, 8, 2); }
    const cols = ['#a02a18', '#d9722e', '#f0a030', '#f6dc70'];
    for (let i = 0; i < 4; i++) {
      const h = (4 + hash(i, Math.floor(t * 9) + (f.x | 0), 5) * 7 + (3 - i) * 0) * big * (1 - i * .18), w = (6 - i * 1.3) * big;
      x.fillStyle = cols[i]; x.fillRect(Math.round(sx - w / 2 + Math.sin(t * 7 + i) * .8), Math.round(sy - 4 - h), Math.round(w), Math.round(h));
    }
  }

  // ---------- quadro ----------
  R.frame = function (dt) {
    if (!G.running || !G.W) return;
    frameN++; const W = G.W, P = G.P, VW = R.VW, VH = R.VH, N = W.N, t = G.t, Z = K.cfg.zoom;
    const [psx, psy] = scr(P.x, P.y);
    const shk = G.shake;
    R.cam.x = Math.round(psx - VW / 2 + (Math.random() - .5) * shk);
    R.cam.y = Math.round(psy - 6 - VH / 2 + (Math.random() - .5) * shk);
    const cx = R.cam.x, cy = R.cam.y;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0c0e12'; ctx.fillRect(0, 0, VW, VH);
    ctx.translate(-cx, -cy);

    const u0 = Math.floor((cx - 40) / 16), u1 = Math.ceil((cx + VW + 40) / 16);
    const d0 = Math.max(0, Math.floor((cy - 12) / 8) - 1), d1 = Math.min(2 * N - 2, Math.ceil((cy + VH + 100) / 8));
    const ptx = Math.floor(P.x), pty = Math.floor(P.y), pd = ptx + pty, pu = ptx - pty;
    const inside = P.inside;
    const tiles = S.tiles;

    // ----- chão -----
    for (let d = d0; d <= d1; d++) {
      let u = u0; if (((u ^ d) & 1) !== 0) u++;
      for (; u <= u1; u += 2) {
        const x = (d + u) >> 1, y = (d - u) >> 1; if (x < 0 || y < 0 || x >= N || y >= N) continue;
        const i = y * N + x, tr = W.ter[i];
        const v = tiles[tr][(x * 7 + y * 13 + (x >> 2) * y) & 3];
        let yy = (d + 1) * 8 - 8;
        if (tr <= 1) { const wv = Math.sin(t * 1.3 + x * .5 + y * .4); ctx.drawImage(v, (x - y) * 16 - 16, yy + (wv > .85 ? 0 : 0)); if (wv > .93) { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect((x - y) * 16 - 2, yy + 7, 4, 1); } }
        else ctx.drawImage(v, (x - y) * 16 - 16, yy);
      }
    }
    // marcas no chão
    for (const dcl of G.decals) { const [sx, sy] = scr(dcl.x, dcl.y); if (sx < cx - 4 || sx > cx + VW + 4 || sy < cy - 4 || sy > cy + VH + 4) continue; ctx.fillStyle = 'rgba(110,20,20,' + Math.min(.8, dcl.t / 30) + ')'; ctx.fillRect(sx - dcl.r, sy, dcl.r * 2, Math.max(1, dcl.r - 1)); }

    // ----- entidades (ordenadas) -----
    const E = [];
    const view = (sx, sy) => sx > cx - 50 && sx < cx + VW + 50 && sy > cy - 30 && sy < cy + VH + 90;
    const hidden = (x, y) => { const b = W.bid[(y | 0) * N + (x | 0)]; return b && b !== inside; };
    for (const g of G.gi) { const [sx, sy] = scr(g.x, g.y); if (view(sx, sy)) E.push({ k: Math.floor(g.x) + Math.floor(g.y), s: g.x + g.y, f: () => { const dd = K.ITEMS[g.it.id], sp = S.drop(dd.col || '#999'); ctx.drawImage(sp, sx - sp.ax, sy - sp.ay + 2); } }); }
    for (const c of G.corp) {
      const [sx, sy] = scr(c.x, c.y); if (!view(sx, sy)) continue;
      E.push({ k: Math.floor(c.x) + Math.floor(c.y), s: c.x + c.y - .01, f: () => { if (c.animal) animal(ctx, sx, sy, c.animal, c.face || 0, 0, true); else S.person(ctx, sx, sy, Object.assign({ dir: 0, frame: 0 }, c.look, { dead: true })); } });
    }
    for (const z of G.zs) {
      const [sx, sy] = scr(z.x, z.y); if (!view(sx, sy)) continue; if (hidden(z.x, z.y)) continue;
      E.push({ k: Math.floor(z.x) + Math.floor(z.y), s: z.x + z.y, f: () => {
        const sa = Math.atan2((Math.cos(z.face) + Math.sin(z.face)) / 2, Math.cos(z.face) - Math.sin(z.face));
        const dir = ((Math.round(sa / (Math.PI / 4)) % 8) + 8) % 8, big = z.type === 'fat';
        const o = Object.assign({}, z.look, { dir, frame: Math.floor(z.frame), moving: z.moving, stance: z.type === 'crawl' || z.limp > 1 ? 2 : 0, dead: z.dead, zombie: true });
        const lg = z.atk > .25 ? 3 : 0, lx_ = Math.cos(sa) * lg, ly_ = Math.sin(sa) * lg * .6;
        if (big) { ctx.save(); ctx.translate(sx + lx_, sy + ly_); ctx.scale(1.25, 1.2); S.person(ctx, 0, 0, o); ctx.restore(); } else S.person(ctx, sx + lx_, sy + ly_, o);
      } });
    }
    for (const a of G.an) { const [sx, sy] = scr(a.x, a.y); if (!view(sx, sy)) continue; E.push({ k: Math.floor(a.x) + Math.floor(a.y), s: a.x + a.y, f: () => { if (a.sp === 'bot') K.drawBot(ctx, sx, sy, a); else animal(ctx, sx, sy, a.sp, a.face, a.frame, false); } }); }
    for (const f of G.fires) { const [sx, sy] = scr(f.x, f.y); if (view(sx, sy)) E.push({ k: Math.floor(f.x) + Math.floor(f.y), s: f.x + f.y, f: () => flame(ctx, sx, sy, f, t) }); }
    for (const p of G.projs) if (p.gren) { const [sx, sy] = scr(p.x, p.y); E.push({ k: Math.floor(p.x) + Math.floor(p.y), s: p.x + p.y, f: () => { ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(sx - 2, sy, 4, 1); ctx.fillStyle = p.kind === 'molo' ? '#9ac0a0' : p.kind === 'smoke' ? '#aaa' : p.kind === 'flare' ? '#d9722e' : '#4a5230'; ctx.fillRect(sx - 2, sy - p.z - 3, 4, 4); } }); }
    if (G.trader) { const t = G.trader, [tx_, ty_] = scr(t.x, t.y); if (view(tx_, ty_)) E.push({ k: Math.floor(t.x) + Math.floor(t.y), s: t.x + t.y, f: () => { S.person(ctx, tx_, ty_, Object.assign({ dir: 4, frame: 0, moving: false }, t.look)); ctx.fillStyle = '#d8c898'; ctx.font = '7px monospace'; ctx.textAlign = 'center'; ctx.fillText('COMERCIANTE', tx_, ty_ - 36); ctx.textAlign = 'left'; } }); }
    for (const v of G.veh) { const [sx, sy] = scr(v.x, v.y); E.push({ k: Math.floor(v.x) + Math.floor(v.y), s: v.x + v.y, f: () => { const sp = K.vehSpriteA(v.c, v.ang, !!(v.S && v.S.moto)); ctx.drawImage(sp, Math.round(sx - sp.ax), Math.round(sy - sp.ay)); } }); }
    if (P.alive && !P.drive) {
      const sa = Math.atan2((Math.cos(P.face) + Math.sin(P.face)) / 2, Math.cos(P.face) - Math.sin(P.face));
      const dir = ((Math.round(sa / (Math.PI / 4)) % 8) + 8) % 8;
      const w = G.weapon(), wd = w && K.ITEMS[w.id];
      const as = Math.atan2((Math.cos(P.aim) + Math.sin(P.aim)) / 2, Math.cos(P.aim) - Math.sin(P.aim));
      const swp = P.swing > 0 ? 1 - P.swing / (P.swingMax || .22) : -1, swA = swp >= 0 ? as + (swp - .5) * 2.4 : as, lunge = swp >= 0 ? Math.sin(swp * Math.PI) * (P.swingHeavy ? 5 : 3) : 0, lux = Math.cos(as) * lunge, luy = Math.sin(as) * lunge * .6;
      const aim = wd && wd.cat === 'gun' ? { k: 'gun', sx: Math.cos(as), sy: Math.sin(as), len: wd.type === 'pis' ? 5 : wd.type === 'spec' ? 8 : 10, col: '#6a6a72', wid: w.id, nm: wd.name, ic: wd.col } : wd && wd.cat === 'melee' ? { k: 'mel', sx: Math.cos(swA), sy: Math.sin(swA), len: swp >= 0 ? 10 : 5, col: '#e0e4e8', swp, wid: w.id, nm: wd.name, ic: wd.col } : null; const hd = P.eq && P.eq.hands && K.ITEMS[P.eq.hands.id];
      const look = G.look(P, false);
      E.push({ k: pd, s: P.x + P.y + .001, f: () => { S.person(ctx, psx + lux, psy + luy, Object.assign({}, look, { dir, frame: Math.floor(P.frame), moving: P.moving, stance: P.stance, aim, held: !aim && hd ? { col: hd.col || '#9a9a8a', nm: hd.name } : null, dead: false })); if (swp >= 0) { const bx_ = psx + lux, by_ = psy + luy - 12, rr_ = P.swingHeavy ? 17 : 13; ctx.strokeStyle = 'rgba(255,255,255,' + (.85 - swp * .5) + ')'; ctx.lineWidth = P.swingHeavy ? 3 : 2; ctx.beginPath(); ctx.ellipse(bx_, by_, rr_, rr_ * .6, 0, as - 1.2, as - 1.2 + 2.4 * Math.min(1, swp * 1.4)); ctx.stroke(); ctx.lineWidth = 1; } } });
    }
    E.sort((a, b) => a.k - b.k || a.s - b.s);
    let ei = 0;

    // ----- objetos -----
    const lamps = []; const night = G.daylight() < .55;
    const objs = S.o;
    for (let d = d0; d <= d1; d++) {
      let u = u0; if (((u ^ d) & 1) !== 0) u++;
      for (; u <= u1; u += 2) {
        const x = (d + u) >> 1, y = (d - u) >> 1; if (x < 0 || y < 0 || x >= N || y >= N) continue;
        const i = y * N + x, o = W.obj[i], bid = W.bid[i];
        const sx = (x - y) * 16, sy = (d + 1) * 8;
        let sp = null;
        if (o) {
          switch (o) {
            case O.PINE: sp = objs.pine[W.aux[i] & 3]; break; case O.BIRCH: sp = objs.birch[W.aux[i] & 3]; break; case O.PALM: sp = objs.palm[W.aux[i] & 3]; break;
            case O.BUSH: sp = objs.bush[W.aux[i] & 3]; break; case O.ROCK: sp = objs.rock[W.aux[i] & 3]; break; case O.DEAD: sp = objs.dead[W.aux[i] & 3]; break;
            case O.CACT: sp = objs.cact[W.aux[i] & 3]; break; case O.JTREE: sp = objs.jtree[W.aux[i] & 3]; break;
            case O.WALL: case O.WIN: case O.DOORC: case 36: {
              let mat, H, roof, low = false;
              if (bid) { const b = W.blds[bid]; mat = b.mat; H = b.H; roof = b.roof; if (bid === inside) { H = 12; low = true; } }
              else { mat = W.mats[W.wm[i]] || { c: '#888', pat: 'plain' }; H = Math.max(8, W.wh[i] * 2); roof = K.shade(mat.c, 1.1); }
              if (o === 36) { H = 12; low = true; } sp = S.block(mat, roof, o === O.WIN || o === 36 ? 'win' : o === O.DOORC ? 'door' : null, H, low);
              const near = d > pd && d - pd <= 5 && Math.abs(u - pu) <= 2 && !low;
              if (near) ctx.globalAlpha = .38;
              ctx.drawImage(sp, sx - sp.ax, sy - sp.ay); ctx.globalAlpha = 1; sp = null; break;
            }
            case O.DOORO: sp = objs.doorO; break;
            case O.STAIR: case O.STAIR2: K.drawStairs(ctx, sx, sy, o === O.STAIR); break;
            case 34: case 35: { const bp = G.bp && G.bp.get(i); if (bp) K.drawPiece(ctx, sx, sy, bp, t); break; }
            case O.PLOT: { const pl = G.plotAt(x, y); if (pl) K.drawPlot(ctx, sx, sy, pl); break; }
            case O.FENCE: { const h = W.obj[i - 1] === O.FENCE || W.obj[i + 1] === O.FENCE; sp = h ? objs.fenceX : objs.fenceY; break; }
            case O.LOW: sp = objs.lowwall; break;
            case 37: case 38: { const fz = v => v === O.FENCE || v === 37 || v === 38; sp = K.gateSpr ? K.gateSpr(fz(W.obj[i - 1]) || fz(W.obj[i + 1]), o === 38) : objs.fenceX; break; }
            case O.PIPE: { const h = W.obj[i - 1] === O.PIPE || W.obj[i + 1] === O.PIPE; sp = h ? objs.pipeX : objs.pipeY; break; }
            case O.CONT: { const c = W.conts[W.aux[i] - 1]; sp = c && (objs.cont[c.type] || objs.cont.cab); break; }
            case O.CAR: { const c = W.conts[W.aux[i] - 1]; sp = c && (K.vehSprite ? K.vehSprite(c, c.dir) : objs.cars[c.col][c.dir]); break; }
            case O.GRAVE: sp = objs.grave[W.aux[i] & 3]; break; case O.BARREL: sp = objs.barrel[W.aux[i] & 3]; break;
            case O.LAMP: sp = objs.lamp; if (night && !G.blackout) lamps.push([sx, sy - 40]); break;
            case O.SAND: sp = objs.sandbag; break; case O.CRATE: sp = objs.crate; break; case O.TENT: sp = objs.tent; break; case O.BARR: sp = objs.barr; break;
            case O.MON: {
              const m = W.mons[W.aux[i] - 1];
              if (m) { const fx = m.x - (m.w >> 1) + m.w - 1, fy = m.y - (m.h >> 1) + m.h - 1; if (x === fx && y === fy) { const ms = S.monSprite(m.shape, m.hgt); const px = m.x - (m.w >> 1) + m.w / 2, py = m.y - (m.h >> 1) + m.h / 2; const [mx, my] = scr(px, py); ctx.drawImage(ms, Math.round(mx - ms.ax), Math.round(my - ms.ay)); } }
              break;
            }
          }
          if (sp) ctx.drawImage(sp, sx - sp.ax, sy - sp.ay);
        }
        // telhado
        if (bid && o !== O.WALL && o !== O.WIN && o !== O.DOORC && bid !== inside) {
          const b = W.blds[bid]; if (b && W.ter[i] >= T.CONC) { const rt = S.roofTile(b.roof); ctx.drawImage(rt, sx - 16, sy - 8 - b.H); }
        }
      }
      while (ei < E.length && E[ei].k <= d) E[ei++].f();
    }
    while (ei < E.length) E[ei++].f();
    if (K.ixDraw) K.ixDraw(ctx, scr, t);

    // luzes de poste coletadas, projéteis, partículas
    ctx.lineWidth = 1;
    for (const p of G.projs) if (!p.gren) { const [a, b] = scr(p.x0, p.y0), [c, d] = scr(p.x1, p.y1); ctx.strokeStyle = p.col; ctx.globalAlpha = Math.min(1, p.t * 12); ctx.beginPath(); ctx.moveTo(a, b - 10); ctx.lineTo(c, d - 10); ctx.stroke(); ctx.globalAlpha = 1; }
    for (const p of G.parts) { const [sx, sy] = scr(p.x, p.y); ctx.globalAlpha = Math.min(1, p.life * 2.5); ctx.fillStyle = p.col; ctx.fillRect(Math.round(sx), Math.round(sy - p.z), p.s, p.s); }
    ctx.globalAlpha = 1;
    for (const f of G.fx) if (f.boom) { const [sx, sy] = scr(f.x, f.y), k = 1 - f.t / .35; ctx.fillStyle = 'rgba(255,200,90,' + (f.t / .35 * .7) + ')'; ctx.beginPath(); ctx.ellipse(sx, sy - 6, f.boom * 16 * k, f.boom * 8 * k, 0, 0, 6.3); ctx.fill(); }
    // posicionar kit
    if (P.placing || P.throwing) {
      const m = G.mouseWorld(), tx = Math.floor(m.x), ty = Math.floor(m.y), [sx, sy] = scr(tx + .5, ty + .5);
      const ok = Math.hypot(m.x - P.x, m.y - P.y) < (P.placing ? 4.5 : 13) && W.inb(tx, ty) && W.ter[ty * N + tx] > 1;
      ctx.strokeStyle = ok ? '#8ac060' : '#c04040'; ctx.beginPath(); ctx.moveTo(sx, sy - 8); ctx.lineTo(sx + 16, sy); ctx.lineTo(sx, sy + 8); ctx.lineTo(sx - 16, sy); ctx.closePath(); ctx.stroke();
      if (P.placing && P.placing.bp && K.drawGhost) K.drawGhost(ctx, sx, sy, tx, ty);
    }

    // ----- luz / noite -----
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const amb = ambient();
    if (amb[0] < 250 || amb[2] < 240) {
      lx.globalCompositeOperation = 'source-over'; lx.fillStyle = 'rgb(' + amb[0] + ',' + amb[1] + ',' + amb[2] + ')'; lx.fillRect(0, 0, VW, VH);
      lx.globalCompositeOperation = 'destination-out';
      const bx = psx - cx, by = psy - cy - 8, dk = 1 - G.daylight();
      holes(bx, by, 30, .5 * dk + .1);
      if (G.lightOn()) {
        const as = Math.atan2((Math.cos(P.aim) + Math.sin(P.aim)) / 2, Math.cos(P.aim) - Math.sin(P.aim));
        lx.save(); lx.translate(bx, by); lx.rotate(as); const g = lx.createRadialGradient(0, 0, 4, 0, 0, 120); g.addColorStop(0, 'rgba(0,0,0,.95)'); g.addColorStop(.7, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        lx.fillStyle = g; lx.beginPath(); lx.moveTo(0, 0); lx.arc(0, 0, 120, -.5, .5); lx.closePath(); lx.fill(); lx.restore();
      }
      if (P.drive && P.drive.c.fuel > 0) { const v = P.drive, a0 = Math.atan2((Math.cos(v.ang) + Math.sin(v.ang)) / 2, Math.cos(v.ang) - Math.sin(v.ang)); lx.save(); lx.translate(bx, by); lx.rotate(a0); const g = lx.createRadialGradient(0, 0, 4, 0, 0, 150); g.addColorStop(0, 'rgba(0,0,0,.95)'); g.addColorStop(1, 'rgba(0,0,0,0)'); lx.fillStyle = g; lx.beginPath(); lx.moveTo(0, 0); lx.arc(0, 0, 150, -.6, .6); lx.closePath(); lx.fill(); lx.restore(); }
      if (G.muzzle > 0) holes(bx, by, 80, .9);
      for (const f of G.fires) { if (f.fuel <= 0 && !f.flare) continue; const [sx, sy] = scr(f.x, f.y); const fl = 1 + Math.sin(t * 13 + f.x) * .08; holes(sx - cx, sy - cy - 6, (f.flare ? 110 : f.crash ? 140 : 80) * fl, .92); }
      for (const l of lamps) holes(l[0] - cx, l[1] - cy, 70, .85);
      for (const f of G.fx) if (f.boom) { const [sx, sy] = scr(f.x, f.y); holes(sx - cx, sy - cy, 120, .9); }
      ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(lc, 0, 0); ctx.globalCompositeOperation = 'source-over';
    }
    // calor de fogueira / tint do mapa
    const tn = G.map.tint; if (tn) { ctx.fillStyle = 'rgba(' + tn[0] + ',' + tn[1] + ',' + tn[2] + ',' + tn[3] + ')'; ctx.fillRect(0, 0, VW, VH); }
    // clima
    const w = G.wx;
    if (w.fog > .02) { ctx.fillStyle = 'rgba(' + (amb[0] * .75 | 0) + ',' + (amb[1] * .78 | 0) + ',' + (amb[2] * .8 | 0) + ',' + w.fog * .5 + ')'; ctx.fillRect(0, 0, VW, VH); }
    if (w.rain > .05) {
      ctx.strokeStyle = 'rgba(170,190,210,.5)'; ctx.beginPath(); const n = Math.floor(w.rain * 90);
      for (let k = 0; k < n; k++) { const rx = (hash(k, 3, 1) * VW + t * 40 * (k % 3 + 1)) % VW, ry = (hash(k, 7, 2) * VH + t * 300 * (1 + k % 2 * .3)) % VH; ctx.moveTo(rx, ry); ctx.lineTo(rx - 2, ry + 5); }
      ctx.stroke();
    }
    if (w.snow > .05) { ctx.fillStyle = 'rgba(255,255,255,.85)'; const n = Math.floor(w.snow * 110); for (let k = 0; k < n; k++) { const rx = (hash(k, 3, 9) * VW + Math.sin(t + k) * 8 + t * 6) % VW, ry = (hash(k, 7, 4) * VH + t * (24 + k % 4 * 6)) % VH; ctx.fillRect(rx | 0, ry | 0, 1 + (k % 5 === 0), 1); } }
    if (w.sand > .05) { ctx.fillStyle = 'rgba(200,160,90,' + w.sand * .35 + ')'; ctx.fillRect(0, 0, VW, VH); ctx.fillStyle = 'rgba(230,200,140,.5)'; const n = Math.floor(w.sand * 80); for (let k = 0; k < n; k++) { const rx = (hash(k, 3, 5) * VW + t * 220) % VW, ry = hash(k, 9, 6) * VH; ctx.fillRect(rx | 0, ry | 0, 4, 1); } }
    if (w.flash > .02) { ctx.fillStyle = 'rgba(230,240,255,' + w.flash * .5 + ')'; ctx.fillRect(0, 0, VW, VH); }
    // mira
    if (P.alive && !K.UI.blocking()) {
      const mx = K.inp.mx / Z, my = K.inp.my / Z, wd = G.weapon() && K.ITEMS[G.weapon().id];
      if (wd && wd.cat === 'gun') {
        const dd = Math.hypot(mx - (psx - cx), my - (psy - cy)), r = Math.max(3, G.spread() * dd * .9 + P.recoil * 4);
        ctx.strokeStyle = 'rgba(230,224,208,.85)'; ctx.beginPath(); ctx.arc(mx, my, r, 0, 6.3); ctx.stroke(); ctx.fillStyle = '#e6e0d0'; ctx.fillRect(mx, my, 1, 1);
      } else { ctx.fillStyle = '#e6e0d0'; ctx.fillRect(mx - 3, my, 7, 1); ctx.fillRect(mx, my - 3, 1, 7); }
    }
    // vinheta, vhs, grão
    ctx.drawImage(vig, 0, 0);
    if (G.hitFlash > 0) { ctx.fillStyle = 'rgba(160,20,20,' + G.hitFlash * .3 + ')'; ctx.fillRect(0, 0, VW, VH); }
    ctx.globalAlpha = .07; ctx.globalCompositeOperation = 'overlay'; const ox = Math.floor(Math.random() * 128), oy = Math.floor(Math.random() * 128);
    for (let gy = -oy; gy < VH; gy += 128) for (let gx = -ox; gx < VW; gx += 128) ctx.drawImage(grain, gx, gy);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    if (K.cfg.vhs) {
      ctx.drawImage(scan, 0, 0);
      if (frameN % 90 < 3) { const y = Math.floor(Math.random() * VH), h = 3 + Math.floor(Math.random() * 6); ctx.drawImage(cv, 0, y, VW, h, 2, y, VW, h); }
      ctx.fillStyle = 'rgba(230,224,208,.8)'; ctx.font = '8px monospace'; const hr = G.hour(), hh = Math.floor(hr), mm = Math.floor((hr - hh) * 60), day = Math.floor(G.T.tot / 1440) + 1;
      ctx.fillText('REC' + (frameN % 60 < 40 ? ' ●' : ''), 6, 12); ctx.fillText('DIA ' + day + '  ' + String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0'), 6, VH - 6);
    }
    // filtro de saúde
    const gs = P.alive ? Math.max(0, Math.min(.85, (45 - P.hp) / 45 * .85, (3200 - P.blood) / 1200 * .85)) : .9, fil = gs > .02 ? 'grayscale(' + gs.toFixed(2) + ') contrast(1.05)' : '';
    if (fil !== lastFilter) { cv.style.filter = fil; lastFilter = fil; }
  };
})(window.KZ);
