'use strict';
(function (K) {
  const T = K.T = { DEEP: 0, SHAL: 1, GRASS: 2, DRY: 3, SNOW: 4, DIRT: 5, ROAD: 6, CONC: 7, FLOOR: 8, SAND: 9, ROCK: 10, MUD: 11, ICE: 12, JUNG: 13, RED: 14, TUND: 15, TILE: 16, PAVE: 17 };
  const O = K.O = { NONE: 0, PINE: 1, BIRCH: 2, PALM: 3, BUSH: 4, ROCK: 5, DEAD: 6, CACT: 7, JTREE: 8, WALL: 10, WIN: 11, DOORC: 12, DOORO: 13, FENCE: 14, LOW: 15, PIPE: 16, CONT: 20, CAR: 21, GRAVE: 22, BARREL: 23, LAMP: 24, MON: 25, FIRE: 26, CRATE: 27, TENT: 28, BARR: 29, SAND: 30 };
  const SOLID = new Uint8Array(40), OPQ = new Uint8Array(40);
  [1, 2, 3, 5, 6, 7, 8, 10, 11, 12, 14, 15, 16, 20, 21, 22, 23, 25, 27, 28, 29, 30].forEach(i => SOLID[i] = 1);
  [1, 2, 8, 10, 12, 25].forEach(i => OPQ[i] = 1);
  K.SOLID = SOLID; K.OPQ = OPQ;
  const LOCR = { city: 44, town: 28, village: 24, favela: 28, fortress: 30, military: 30, airport: 64, airfield: 44, stadium: 24, track: 30, landmark: 16, mall: 22, hotel: 16, museum: 22, hospital: 24, school: 24, campus: 30, industrial: 32, compound: 28, park: 24, cemetery: 20, port: 30, bunker: 12, station: 24, tower: 10, camp: 14, cabin: 10, mine: 24, nature: 34, oasis: 18, pyramid: 20, ruins: 20, bridge: 30, island: 14, water: 14, reactor: 36 };
  K.LOCR = LOCR;

  class World {
    constructor(map) {
      this.map = map; const N = this.N = 512;
      this.ter = new Uint8Array(N * N); this.obj = new Uint8Array(N * N); this.aux = new Uint16Array(N * N);
      this.bid = new Uint16Array(N * N); this.clr = new Uint8Array(N * N); this.wm = new Uint8Array(N * N); this.wh = new Uint8Array(N * N);
      this.blds = [null]; this.conts = []; this.mons = []; this.locs = []; this.zsp = []; this.asp = []; this.mats = []; this.rz = [];
      this.R = K.rng(map.seed * 31 + 7); this.style = K.STYLES[map.style];
      this.gen();
    }
    gen() {
      this.genTerrain(); this.preLocs(); this.genRoads(); this.genLocs(); this.genPipeline(); this.genVeg(); this.genCars(); this.genSpawns(); this.buildMini();
    }
    i(x, y) { return y * this.N + x; }
    inb(x, y) { return x >= 0 && y >= 0 && x < this.N && y < this.N; }
    solid(x, y) {
      if (x < 3 || y < 3 || x >= this.N - 3 || y >= this.N - 3) return true;
      const i = y * this.N + x; return this.ter[i] === 0 || SOLID[this.obj[i]] === 1;
    }
    opaque(x, y) { if (!this.inb(x, y)) return true; return OPQ[this.obj[y * this.N + x]] === 1; }
    blocked(px, py, r) {
      const x0 = Math.floor(px - r), x1 = Math.floor(px + r), y0 = Math.floor(py - r), y1 = Math.floor(py + r);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (this.solid(x, y)) return true;
      return false;
    }
    matIdx(m) { const k = m.c + m.pat; let i = this.mats.findIndex(q => q.c + q.pat === k); if (i < 0) { i = this.mats.length; this.mats.push(m); } return i; }
    locAt(x, y) {
      let best = null, bd = 1e9;
      for (const l of this.locs) { if (l.type === 'water') continue; const d = Math.hypot(x - l.x, y - l.y); if (d < l.r && d < bd) { bd = d; best = l; } }
      return best;
    }
    radAt(x, y) { let m = 0; for (const z of this.rz) { if (Math.hypot(x - z.x, y - z.y) < z.r && z.lvl > m) m = z.lvl; } return m; }
    toggleDoor(x, y) { const i = y * this.N + x; if (this.obj[i] === O.DOORC) { this.obj[i] = O.DOORO; return 1; } if (this.obj[i] === O.DOORO) { this.obj[i] = O.DOORC; return 2; } return 0; }

    // ---------------- terreno ----------------
    segDist(px, py, ax, ay, bx, by) {
      const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy; let t = l2 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
      return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
    }
    genTerrain() {
      const { N, map, ter } = this, s = map.seed, B = map.biome;
      const pts = (map.river || []).map(p => [p[0] * N, p[1] * N]), rw = map.riverW || 0;
      const thr = .5 + (.5 - map.snowGround) * .5, sea = map.sea;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const e = K.fbm(x / 80, y / 80, s, 4), m = K.fbm(x / 45 + 50, y / 45 + 50, s + 3, 3);
        let t;
        if (B === 'taiga') t = K.fbm(x / 28, y / 28, s + 7, 3) > thr ? T.SNOW : (m > .52 ? T.GRASS : T.DRY);
        else if (B === 'tropic') { t = e > .62 ? T.JUNG : (m > .4 ? T.GRASS : T.DRY); if (m > .62) t = T.JUNG; }
        else if (B === 'arctic') { const sn = K.fbm(x / 30, y / 30, s + 7, 3); t = sn > thr ? T.SNOW : (e > .6 ? T.ROCK : T.TUND); if (e > .66) t = T.ROCK; }
        else if (B === 'desert') { t = m > .58 ? T.DRY : T.SAND; if (e > .68) t = T.ROCK; }
        else t = m > .6 ? T.MUD : (m > .35 ? T.GRASS : T.DRY);
        if (sea) {
          const nz = K.fbm(x / 30, y / 30, s + 21, 2) - .5;
          let sd = -999;
          if (sea.s) sd = Math.max(sd, y - (sea.s * N + nz * 14));
          if (sea.e) sd = Math.max(sd, x - (sea.e * N + nz * 12));
          if (sea.w) sd = Math.max(sd, (sea.w * N + nz * 10) - x);
          if (sd > 4) t = T.DEEP; else if (sd > 0) t = T.SHAL; else if (sd > -5) t = (B === 'arctic') ? T.ROCK : T.SAND;
        }
        if (pts.length) {
          let dr = 1e9;
          for (let k = 0; k + 1 < pts.length; k++) { const d = this.segDist(x, y, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1]); if (d < dr) dr = d; }
          const wob = (K.noise(x / 14, y / 14, s + 33) - .5) * 3;
          dr += wob;
          if (dr < rw / 2) t = map.iceRiver ? T.ICE : T.DEEP;
          else if (dr < rw / 2 + 2) t = map.iceRiver ? T.ICE : T.SHAL;
          else if (dr < rw / 2 + 4) t = (B === 'desert') ? T.GRASS : (B === 'tropic' ? T.SAND : (B === 'arctic' ? T.SNOW : T.DIRT));
          else if (B === 'desert' && dr < rw / 2 + 14) t = T.GRASS;
        }
        ter[y * N + x] = t;
      }
    }
    base() { const b = this.map.biome; return b === 'arctic' ? T.SNOW : b === 'desert' ? T.SAND : b === 'tropic' ? T.GRASS : b === 'taiga' ? T.GRASS : T.GRASS; }
    disc(cx, cy, r, f) {
      const { N } = this;
      for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(N - 1, Math.ceil(cy + r)); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(N - 1, Math.ceil(cx + r)); x++) { const d = Math.hypot(x - cx, y - cy); if (d <= r) f(x, y, d); }
    }
    preLocs() {
      const { N, map } = this;
      for (const L of map.locs) {
        const px = Math.round(L[2] * N), py = Math.round(L[3] * N), o = L[5] || {};
        const r = o.r || K.LOCR[L[1]] || 20;
        const loc = { name: L[0], type: L[1], x: px, y: py, r, tier: L[4], o, id: this.locs.length };
        this.locs.push(loc);
        if (L[1] === 'island') {
          const land = this.base();
          this.disc(px, py, r, (x, y) => { this.ter[y * N + x] = land; });
          let cx = px, cy = py; const dx = N / 2 - px, dy = N / 2 - py, dl = Math.hypot(dx, dy);
          for (let k = 0; k < 140; k++) {
            cx += dx / dl; cy += dy / dl;
            const tx = Math.round(cx), ty = Math.round(cy); if (!this.inb(tx, ty)) break;
            const dd = Math.hypot(tx - px, ty - py);
            const t0 = this.ter[ty * N + tx];
            if (dd > r + 1 && t0 !== T.DEEP && t0 !== T.SHAL) break;
            if (dd > r - 1) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const q = (ty + b) * N + tx + a; if (this.ter[q] === T.DEEP) this.ter[q] = T.SHAL; }
          }
        } else if (L[1] === 'water') {
          this.disc(px, py, r + 3, (x, y, d) => { this.ter[y * N + x] = d < r - 3 ? T.DEEP : (d < r ? T.SHAL : T.SAND); });
        }
      }
      for (const z of (map.rad || [])) this.rz.push({ x: z[0] * N, y: z[1] * N, r: z[2], lvl: z[3] });
    }
    // ---------------- estradas ----------------
    genRoads() {
      const { N } = this, nodes = this.locs.filter(l => !['water', 'island', 'bridge', 'nature', 'ruins'].includes(l.type));
      const done = new Set(), edges = [];
      if (nodes.length < 2) return;
      const inT = new Set([0]);
      while (inT.size < nodes.length) {
        let bd = 1e9, ba = -1, bb = -1;
        for (const a of inT) for (let b = 0; b < nodes.length; b++) { if (inT.has(b)) continue; const d = Math.hypot(nodes[a].x - nodes[b].x, nodes[a].y - nodes[b].y); if (d < bd) { bd = d; ba = a; bb = b; } }
        inT.add(bb); edges.push([ba, bb]);
      }
      nodes.forEach((n, a) => {
        const ds = nodes.map((m, b) => [b, Math.hypot(n.x - m.x, n.y - m.y)]).filter(e => e[0] !== a).sort((p, q) => p[1] - q[1]);
        const b = ds[1] ? ds[1][0] : -1; if (b >= 0) { const k = Math.min(a, b) + '_' + Math.max(a, b); if (!done.has(k)) { done.add(k); edges.push([a, b]); } }
      });
      for (const [a, b] of edges) this.road(nodes[a], nodes[b]);
    }
    road(A, B) {
      const { N, ter } = this, len = Math.hypot(B.x - A.x, B.y - A.y), n = Math.ceil(len), nx = -(B.y - A.y) / len, ny = (B.x - A.x) / len;
      const seed = A.id * 13 + B.id * 7 + this.map.seed;
      for (let i = 0; i <= n; i++) {
        const t = i / n, w = (K.fbm(t * len / 38, seed, seed, 2) - .5) * 26 * Math.sin(Math.PI * t);
        const x = Math.round(A.x + (B.x - A.x) * t + nx * w), y = Math.round(A.y + (B.y - A.y) * t + ny * w);
        if (Math.hypot(x - A.x, y - A.y) < A.r * .8 || Math.hypot(x - B.x, y - B.y) < B.r * .8) continue;
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const xx = x + a, yy = y + b; if (xx < 5 || yy < 5 || xx >= N - 5 || yy >= N - 5) continue; ter[yy * N + xx] = T.ROAD; }
      }
    }
    // ---------------- helpers de construção ----------------
    areaFree(x, y, w, h, m, force) {
      const { N, ter, obj, bid } = this;
      if (x - m < 6 || y - m < 6 || x + w + m > N - 6 || y + h + m > N - 6) return false;
      for (let yy = y - m; yy < y + h + m; yy++) for (let xx = x - m; xx < x + w + m; xx++) {
        const i = yy * N + xx, t = ter[i];
        if (t === T.DEEP || t === T.SHAL || (t === T.ROAD && !force) || bid[i] || (obj[i] && obj[i] > 9)) return false;
      }
      return true;
    }
    mark(x, y, w, h, m) { const { N } = this; for (let yy = Math.max(0, y - m); yy < Math.min(N, y + h + m); yy++) for (let xx = Math.max(0, x - m); xx < Math.min(N, x + w + m); xx++) this.clr[yy * N + xx] = 1; }
    fill(x, y, w, h, t) { const { N } = this; for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if (this.inb(xx, yy)) { const i = yy * N + xx; if (this.ter[i] > 1 || t === T.ROAD) this.ter[i] = t; } }
    pickMat(kind) { const r = this.R; return K.pick(r, this.style.walls); }
    addCont(x, y, type, kind, tier, bid, ob) {
      const c = { id: this.conts.length, x, y, type, kind, tier, bid, grid: null, t: -1, dir: 0 };
      this.conts.push(c); const i = y * this.N + x; this.obj[i] = ob || O.CONT; this.aux[i] = c.id + 1; return c;
    }
    building(x, y, w, h, kind, o) {
      o = o || {}; const cfg = K.BK[kind]; if (!cfg) return null; const r = this.R, N = this.N;
      if (!this.areaFree(x, y, w, h, 1, o.force)) return null;
      const id = this.blds.length;
      const H = o.H || cfg.H;
      const mat = o.mat || cfg.mat || this.pickMat(kind);
      const roof = o.roof || (cfg.mil ? '#4b4843' : K.pick(r, this.style.roofs));
      const tier = Math.min(4, (o.tier || 1) + (cfg.mil ? 1 : 0));
      const b = { id, x, y, w, h, kind, H, mat, roof, tier, door: null }; this.blds.push(b);
      const floor = cfg.floor || T.FLOOR;
      for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) {
        const i = yy * N + xx, edge = (xx === x || yy === y || xx === x + w - 1 || yy === y + h - 1);
        this.bid[i] = id; this.obj[i] = edge ? O.WALL : 0; this.ter[i] = floor;
      }
      // porta voltada para (fx,fy) ou aleatória
      let side;
      if (o.fx != null) { const dx = o.fx - (x + w / 2), dy = o.fy - (y + h / 2); side = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0); } else side = Math.floor(r() * 4);
      let dxp, dyp;
      if (side === 0 || side === 2) { dxp = x + 2 + Math.floor(r() * (w - 4)); dyp = side === 0 ? y : y + h - 1; } else { dyp = y + 2 + Math.floor(r() * (h - 4)); dxp = side === 3 ? x : x + w - 1; }
      this.obj[dyp * N + dxp] = O.DOORC; b.door = [dxp, dyp, side];
      const ox = side === 1 ? 1 : side === 3 ? -1 : 0, oy = side === 2 ? 1 : side === 0 ? -1 : 0;
      for (let k = 1; k <= 2; k++) { const q = (dyp + oy * k) * N + dxp + ox * k; if (this.ter[q] <= 1) this.ter[q] = T.DIRT; }
      // janelas
      const wp = cfg.win;
      for (let k = 1; k < w - 1; k++) { if (k % 3 === 1) { for (const yy of [y, y + h - 1]) { const i = yy * N + x + k; if (this.obj[i] === O.WALL && r() < wp) this.obj[i] = O.WIN; } } }
      for (let k = 1; k < h - 1; k++) { if (k % 3 === 1) { for (const xx of [x, x + w - 1]) { const i = (y + k) * N + xx; if (this.obj[i] === O.WALL && r() < wp) this.obj[i] = O.WIN; } } }
      // divisórias
      if (w >= 11) { const px = x + Math.floor(w / 2), gap = y + 2 + Math.floor(r() * (h - 4)); for (let yy = y + 1; yy < y + h - 1; yy++) if (yy !== gap && yy !== gap + 1) this.obj[yy * N + px] = O.WALL; }
      if (h >= 11) { const py = y + Math.floor(h / 2), gap = x + 2 + Math.floor(r() * (w - 4)); for (let xx = x + 1; xx < x + w - 1; xx++) if (xx !== gap && xx !== gap + 1) { const i = py * N + xx; if (!this.obj[i]) this.obj[i] = O.WALL; } }
      // containers
      const cand = [];
      const dIn = [dxp - ox, dyp - oy];
      for (let yy = y + 1; yy < y + h - 1; yy++) for (let xx = x + 1; xx < x + w - 1; xx++) {
        const i = yy * N + xx; if (this.obj[i]) continue;
        if (Math.abs(xx - dIn[0]) <= 1 && Math.abs(yy - dIn[1]) <= 1) continue;
        const wl = [this.obj[i - 1], this.obj[i + 1], this.obj[i - N], this.obj[i + N]].some(v => v === O.WALL || v === O.WIN);
        if (wl) cand.push([xx, yy]);
      }
      for (let k = cand.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); const t = cand[k]; cand[k] = cand[j]; cand[j] = t; }
      const n = Math.min(cand.length, cfg.n[0] + Math.floor(r() * (cfg.n[1] - cfg.n[0] + 1)));
      let used = [];
      for (let k = 0; k < cand.length && used.length < n; k++) {
        const [cx, cy] = cand[k]; if (used.some(u => Math.abs(u[0] - cx) + Math.abs(u[1] - cy) < 2)) continue;
        used.push(cand[k]); this.addCont(cx, cy, K.wpick(r, cfg.cont), kind, tier, id);
      }
      // zumbis
      const zn = Math.round((cfg.z[0] + r() * (cfg.z[1] - cfg.z[0])) * (this.zmul || 1));
      for (let k = 0; k < zn; k++) { const zx = x + 2 + Math.floor(r() * (w - 4)), zy = y + 2 + Math.floor(r() * (h - 4)); if (!this.obj[zy * N + zx]) this.zsp.push({ x: zx + .5, y: zy + .5, kind: cfg.mil ? 'mil' : (tier >= 3 ? 'hv' : 'civ'), sleep: true, alive: false, cd: 0, bid: id }); }
      this.mark(x, y, w, h, 2);
      return b;
    }
    mon(cx, cy, w, h, shape, hgt, name) {
      const { N } = this, idx = this.mons.length + 1; this.mons.push({ x: cx, y: cy, w, h, shape, hgt, name });
      for (let yy = cy - (h >> 1); yy < cy - (h >> 1) + h; yy++) for (let xx = cx - (w >> 1); xx < cx - (w >> 1) + w; xx++) { const i = yy * N + xx; this.obj[i] = O.MON; this.aux[i] = idx; this.ter[i] = T.CONC; this.bid[i] = 0; }
      this.mark(cx - (w >> 1), cy - (h >> 1), w, h, 3);
    }
    wallRect(x, y, w, h, mat, H, gaps) {
      const { N } = this, mi = this.matIdx(mat);
      for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) {
        if (!(xx === x || yy === y || xx === x + w - 1 || yy === y + h - 1)) continue;
        if (!this.inb(xx, yy)) continue; const i = yy * N + xx;
        if (gaps && gaps.some(g => Math.abs(xx - g[0]) <= 1 && Math.abs(yy - g[1]) <= 1)) { this.ter[i] = T.CONC; continue; }
        this.obj[i] = O.WALL; this.wm[i] = mi; this.wh[i] = H >> 1; this.bid[i] = 0; if (this.ter[i] <= 1) this.ter[i] = T.CONC;
      }
    }
    wallBlock(x, y, w, h, mat, H) {
      const { N } = this, mi = this.matIdx(mat);
      for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) { const i = yy * N + xx; this.obj[i] = O.WALL; this.wm[i] = mi; this.wh[i] = H >> 1; this.bid[i] = 0; }
    }
    fenceRect(x, y, w, h, gaps) {
      const { N } = this;
      for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) {
        if (!(xx === x || yy === y || xx === x + w - 1 || yy === y + h - 1)) continue;
        if (!this.inb(xx, yy)) continue; const i = yy * N + xx;
        if (gaps && gaps.some(g => Math.abs(xx - g[0]) <= 1 && Math.abs(yy - g[1]) <= 1)) continue;
        if (this.ter[i] > 1 && !this.obj[i] && !this.bid[i]) this.obj[i] = O.FENCE;
      }
    }
    deco(x, y, ob) { const i = y * this.N + x; if (this.inb(x, y) && !this.obj[i] && !this.bid[i] && this.ter[i] > 1) { this.obj[i] = ob; this.aux[i] = Math.floor(this.R() * 4); return true; } return false; }
    zs(x, y, kind, n) { for (let k = 0; k < n; k++) this.zsp.push({ x: x + this.R() * 2 - 1, y: y + this.R() * 2 - 1, kind: kind || 'civ', sleep: false, alive: false, cd: 0, bid: 0 }); }
    kindFor(tier, list) { return K.wpick(this.R, list); }

    // ---------------- locais ----------------
    genLocs() {
      for (const l of this.locs) {
        this.zmul = 1;
        const f = this['L_' + l.type];
        if (f) f.call(this, l); else this.L_village(l);
      }
    }
    cityKinds(l) { const t = l.tier; return [['apartment', 3], ['house', 2], ['shop', 2], ['office', 1.5], ['warehouse', .6], ['garage', .6], ['bar', .8], ['pharmacy', .6], ['church', .3], ['police', t >= 2 ? .3 : 0], ['fire', .2], ['school', .3], ['hospital', t >= 3 ? .2 : 0]].filter(e => e[1] > 0); }
    L_city(l, blk, dense) {
      const R = l.r, N = this.N, r = this.R; blk = blk || 17;
      const ox = l.x - R, oy = l.y - R, kinds = this.cityKinds(l);
      const tall = l.o.tall;
      for (let gy = 0; gy * blk <= 2 * R; gy++) for (let gx = 0; gx * blk <= 2 * R; gx++) {
        const bx = ox + gx * blk, by = oy + gy * blk;
        // ruas
        for (let k = 0; k < blk + 3; k++) for (let w = 0; w < 3; w++) {
          const rx = bx + w, ry = by + k, sx = bx + k, sy = by + w;
          if (Math.hypot(rx - l.x, ry - l.y) < R && this.inb(rx, ry)) { const i = ry * N + rx; if (this.ter[i] > 1 || this.ter[i] === 1) this.ter[i] = T.ROAD; }
          if (Math.hypot(sx - l.x, sy - l.y) < R && this.inb(sx, sy)) { const i = sy * N + sx; if (this.ter[i] > 1 || this.ter[i] === 1) this.ter[i] = T.ROAD; }
        }
      }
      for (let gy = 0; gy * blk <= 2 * R; gy++) for (let gx = 0; gx * blk <= 2 * R; gx++) {
        const bx = ox + gx * blk + 3, by = oy + gy * blk + 3, bs = blk - 3;
        if (Math.hypot(bx + bs / 2 - l.x, by + bs / 2 - l.y) > R * .92) continue;
        if (r() < .12) { this.fill(bx, by, bs, bs, T.GRASS); this.mark(bx, by, bs, bs, 0); continue; }
        const groundT = r() < .6 ? T.CONC : T.GRASS; this.fill(bx, by, bs, bs, groundT);
        const nb = dense ? 2 : 1;
        for (let q = 0; q < nb; q++) {
          const kind = this.kindFor(l.tier, kinds), cfg = K.BK[kind];
          const w = Math.min(bs - 1, cfg.size[0] + Math.floor(r() * (cfg.size[1] - cfg.size[0] + 1))), h = Math.min(bs - 1, cfg.size[2] + Math.floor(r() * (cfg.size[3] - cfg.size[2] + 1)));
          const px = bx + (dense && q ? bs - w : 0) + Math.floor(r() * Math.max(1, bs - w)), py = by + (dense && q ? bs - h : 0) + Math.floor(r() * Math.max(1, bs - h));
          const o = { tier: l.tier, fx: l.x, fy: l.y };
          if (tall && (kind === 'apartment' || kind === 'office')) o.H = 70 + Math.floor(r() * 4) * 8;
          if (l.o.sov) o.mat = r() < .6 ? { c: '#9a9a98', pat: 'panel' } : null, o.mat || delete o.mat;
          this.building(px, py, w, h, kind, o);
        }
        if (r() < .5) this.deco(bx + bs - 1, by - 1, O.LAMP);
      }
      for (let k = 0; k < Math.round(R * .9); k++) { const a = r() * 6.28, d = r() * R * .9, x = Math.round(l.x + Math.cos(a) * d), y = Math.round(l.y + Math.sin(a) * d); if (this.inb(x, y) && this.ter[y * N + x] === T.ROAD) this.zs(x, y, 'civ', 1 + (r() < .3 ? 1 : 0)); }
    }
    L_town(l) { l.r = l.o.dense ? 26 : 28; this.L_city(l, l.o.dense ? 14 : 16, l.o.dense); }
    L_village(l) {
      const R = l.r, r = this.R, N = this.N; let n = 0;
      const kinds = [['house', 6], ['barn', 1.2], ['cabin', 1], ['shop', .4], ['garage', .5]];
      for (let k = 0; k < 90 && n < 10; k++) {
        const a = r() * 6.28, d = r() * R, kind = K.wpick(r, kinds), cfg = K.BK[kind];
        const w = cfg.size[0] + Math.floor(r() * (cfg.size[1] - cfg.size[0] + 1)), h = cfg.size[2] + Math.floor(r() * (cfg.size[3] - cfg.size[2] + 1));
        const x = Math.round(l.x + Math.cos(a) * d - w / 2), y = Math.round(l.y + Math.sin(a) * d - h / 2);
        if (!this.areaFree(x - 1, y - 1, w + 2, h + 2, 1)) continue;
        this.fill(x - 1, y - 1, w + 2, h + 2, T.DIRT);
        if (this.building(x, y, w, h, kind, { tier: l.tier, fx: l.x, fy: l.y })) { n++; if (r() < .5) this.fenceRect(x - 2, y - 2, w + 4, h + 4, [[x + (w >> 1), y + h + 1]]); }
      }
      this.zs(l.x, l.y, 'civ', 3);
    }
    L_favela(l) {
      const R = l.r, r = this.R; let n = 0;
      for (let k = 0; k < 400 && n < 46; k++) {
        const a = r() * 6.28, d = Math.sqrt(r()) * R, w = 5 + Math.floor(r() * 3), h = 5 + Math.floor(r() * 3);
        const x = Math.round(l.x + Math.cos(a) * d), y = Math.round(l.y + Math.sin(a) * d);
        if (!this.areaFree(x, y, w, h, 0)) continue;
        if (this.building(x, y, w, h, 'house', { tier: l.tier, H: 24 + Math.floor(r() * 3) * 8, fx: l.x, fy: l.y })) { n++; this.fill(x, y, w, h, T.FLOOR); }
      }
      this.disc(l.x, l.y, R, (x, y) => { const i = y * this.N + x; if (this.ter[i] > 1 && !this.bid[i] && this.ter[i] !== T.ROAD) this.ter[i] = T.DIRT; });
      this.zs(l.x, l.y, 'civ', 6);
    }
    big(l, kind, cx, cy, o) {
      const cfg = K.BK[kind], r = this.R;
      const w = cfg.size[0] + Math.floor(r() * (cfg.size[1] - cfg.size[0] + 1)), h = cfg.size[2] + Math.floor(r() * (cfg.size[3] - cfg.size[2] + 1));
      const x = Math.round(cx - w / 2), y = Math.round(cy - h / 2);
      this.fill(x - 3, y - 3, w + 6, h + 6, T.CONC);
      return this.building(x, y, w, h, kind, Object.assign({ tier: l.tier, fx: l.x, fy: l.y + 40, force: 1 }, o || {}));
    }
    cars(l, n, R, col) { const r = this.R; for (let k = 0; k < n; k++) { const x = Math.round(l.x + (r() - .5) * 2 * R), y = Math.round(l.y + (r() - .5) * 2 * R); if (this.inb(x, y) && !this.obj[y * this.N + x] && !this.bid[y * this.N + x] && this.ter[y * this.N + x] > 1) { const c = this.addCont(x, y, 'car', 'car', Math.max(1, l.tier - 1), 0, O.CAR); c.dir = r() < .5 ? 0 : 1; c.col = Math.floor(r() * 10); } } }
    L_mall(l) { const b = this.big(l, 'mall', l.x, l.y); this.cars(l, 8, 24); this.zs(l.x, l.y + 14, 'civ', 3); }
    L_hotel(l) { this.big(l, 'hotel', l.x, l.y); this.cars(l, 5, 18); this.zs(l.x, l.y + 10, 'civ', 2); }
    L_museum(l) { this.big(l, 'museum', l.x, l.y); this.cars(l, 5, 20); this.zs(l.x, l.y + 12, 'civ', 3); }
    L_hospital(l) { this.big(l, 'hospital', l.x, l.y); this.building(l.x - 22, l.y - 6, 9, 8, 'pharmacy', { tier: l.tier, fx: l.x, fy: l.y }); this.cars(l, 6, 22); this.zs(l.x, l.y + 12, 'civ', 4); }
    L_school(l) { this.big(l, 'school', l.x, l.y); this.cars(l, 3, 16); this.zs(l.x, l.y + 12, 'civ', 2); }
    L_campus(l) {
      const r = this.R, kinds = ['school', 'office', 'warehouse', 'hospital', 'office'];
      [[-16, -14], [16, -14], [-16, 14], [16, 14], [0, 0]].forEach((p, i) => { const k = kinds[i]; const cfg = K.BK[k]; const w = cfg.size[0], h = cfg.size[2]; this.fill(l.x + p[0] - 10, l.y + p[1] - 8, 20, 16, T.CONC); this.building(l.x + p[0] - (w >> 1), l.y + p[1] - (h >> 1), w, h, k, { tier: l.tier, fx: l.x, fy: l.y, force: 1 }); });
      this.zs(l.x, l.y, 'civ', 6);
    }
    L_industrial(l) {
      const r = this.R; const kinds = ['factory', 'warehouse', 'factory', 'warehouse', 'garage'];
      this.fill(l.x - 26, l.y - 20, 52, 40, T.CONC);
      [[-14, -10], [14, -10], [-14, 10], [14, 10], [0, 0]].forEach((p, i) => { const cfg = K.BK[kinds[i]]; this.building(l.x + p[0] - (cfg.size[0] >> 1), l.y + p[1] - (cfg.size[2] >> 1), cfg.size[0], cfg.size[2], kinds[i], { tier: l.tier, fx: l.x, fy: l.y, force: 1 }); });
      this.mon(l.x + 24, l.y - 14, 2, 2, 'chimney', 90, 'Chaminé');
      for (let k = 0; k < 18; k++) this.deco(l.x - 24 + Math.floor(r() * 48), l.y + 16 + Math.floor(r() * 3), O.BARREL);
      this.fenceRect(l.x - 28, l.y - 22, 56, 44, [[l.x, l.y + 21]]);
      this.zs(l.x, l.y, 'civ', 6);
    }
    L_compound(l) {
      const kinds = ['warehouse', 'office', 'factory', 'office'];
      this.fill(l.x - 22, l.y - 16, 44, 32, T.CONC);
      [[-12, -7], [12, -7], [-12, 8], [12, 8]].forEach((p, i) => { const cfg = K.BK[kinds[i]]; this.building(l.x + p[0] - (cfg.size[0] >> 1), l.y + p[1] - (cfg.size[2] >> 1), cfg.size[0], cfg.size[2], kinds[i], { tier: l.tier, fx: l.x, fy: l.y, force: 1 }); });
      this.fenceRect(l.x - 24, l.y - 18, 48, 36, [[l.x, l.y + 17]]);
      if (/HAARP/.test(l.name)) this.mon(l.x, l.y, 3, 3, 'tower', 60, 'Antena');
      this.zs(l.x, l.y, 'hv', 5);
    }
    L_fortress(l) {
      const small = l.o.small, W = small ? 30 : 54, H = small ? 22 : 40, x = l.x - (W >> 1), y = l.y - (H >> 1);
      const mat = l.o.mat === 'redbrick' ? { c: '#8c4a32', pat: 'brick' } : { c: '#a8a49c', pat: 'stone' };
      this.fill(x, y, W, H, T.CONC);
      this.wallRect(x, y, W, H, mat, 44, [[x + (W >> 1), y], [x + (W >> 1), y + H - 1]]);
      for (const [tx, ty] of [[x - 1, y - 1], [x + W - 3, y - 1], [x - 1, y + H - 3], [x + W - 3, y + H - 3]]) this.wallBlock(tx, ty, 4, 4, mat, 64);
      const r = this.R; let n = 0;
      for (let k = 0; k < 40 && n < (small ? 3 : 7); k++) {
        const kind = K.pick(r, ['barracks', 'office', 'warehouse', 'garage', 'barracks']), cfg = K.BK[kind];
        const w = cfg.size[0], h = cfg.size[2], bx = x + 4 + Math.floor(r() * (W - w - 8)), by = y + 4 + Math.floor(r() * (H - h - 8));
        if (this.building(bx, by, w, h, kind, { tier: l.tier, fx: l.x, fy: l.y, force: 1 })) n++;
      }
      this.zs(l.x, l.y, 'mil', small ? 6 : 14); this.zmul = 1;
      this.mark(x - 3, y - 3, W + 6, H + 6, 0);
    }
    L_military(l) {
      const small = l.o.small, W = small ? 36 : 56, H = small ? 28 : 42, x = l.x - (W >> 1), y = l.y - (H >> 1), r = this.R;
      this.fill(x, y, W, H, T.CONC);
      this.fenceRect(x - 1, y - 1, W + 2, H + 2, [[x + (W >> 1), y + H], [x + W, y + (H >> 1)]]);
      let n = 0;
      const kinds = [['barracks', 5], ['hangar', small ? 0 : 2], ['warehouse', 1], ['bunker', .3], ['tent', 3]].filter(e => e[1] > 0);
      for (let k = 0; k < 80 && n < (small ? 5 : 9); k++) {
        const kind = K.wpick(r, kinds), cfg = K.BK[kind];
        const w = cfg.size[0] + Math.floor(r() * (cfg.size[1] - cfg.size[0] + 1)), h = cfg.size[2] + Math.floor(r() * (cfg.size[3] - cfg.size[2] + 1));
        const bx = x + 2 + Math.floor(r() * (W - w - 4)), by = y + 2 + Math.floor(r() * (H - h - 4));
        if (this.building(bx, by, w, h, kind, { tier: l.tier, fx: l.x, fy: l.y, force: 1 })) n++;
      }
      for (const [tx, ty] of [[x - 3, y - 3], [x + W, y - 3], [x - 3, y + H], [x + W, y + H]]) this.wallBlock(tx, ty, 3, 3, { c: '#5a6040', pat: 'tin' }, 56);
      for (let k = 0; k < 14; k++) this.deco(x + Math.floor(r() * W), y + Math.floor(r() * H), O.SAND);
      this.cars(l, 5, 22);
      this.zs(l.x, l.y, 'mil', small ? 8 : 16);
      this.mark(x - 4, y - 4, W + 8, H + 8, 0);
    }
    L_airfield(l) { l.long = 70; this.airport(l, 70, 2); }
    L_airport(l) { l.long = 110; this.airport(l, 110, 3); }
    airport(l, len, nh) {
      const x = l.x - (len >> 1), y = l.y, r = this.R;
      this.fill(x, y - 5, len, 11, T.ROAD); this.fill(x + 6, y - 22, 5, 17, T.ROAD); this.fill(x + len - 20, y - 22, 5, 17, T.ROAD);
      this.fill(x + 4, y - 40, len - 8, 20, T.CONC);
      for (let k = 0; k < nh; k++) { const cfg = K.BK.hangar; this.building(x + 14 + k * (cfg.size[0] + 8), y - 38, cfg.size[0], cfg.size[2], 'hangar', { tier: l.tier, force: 1, fx: l.x, fy: y }); }
      const cfg = K.BK.terminal;
      this.building(x + (len >> 1) - 10, y - 40 + (nh > 2 ? 18 : 0), cfg.size[0] - 4, cfg.size[2] - 2, 'terminal', { tier: l.tier, force: 1, fx: l.x, fy: y + 10 }) || this.building(x + len - 40, y - 38, 18, 12, 'terminal', { tier: l.tier, force: 1, fx: l.x, fy: y + 10 });
      this.mon(x + len - 10, y - 30, 3, 3, 'tower', 70, 'Torre de controle');
      this.fenceRect(x, y - 44, len, 52, [[x + (len >> 1), y + 8]]);
      this.cars(l, 6, 30); this.zs(l.x, l.y - 30, 'civ', 8);
      l.r = (len >> 1) + 4;
    }
    L_stadium(l) {
      const W = 44, H = 32, x = l.x - 22, y = l.y - 16, mat = { c: '#8a8680', pat: 'panel' };
      this.fill(x, y, W, H, T.CONC);
      this.wallRect(x, y, W, H, mat, 26, [[x + (W >> 1), y], [x + (W >> 1), y + H - 1], [x, y + (H >> 1)]]);
      this.wallRect(x + 1, y + 1, W - 2, H - 2, mat, 14, [[x + (W >> 1), y + 1], [x + (W >> 1), y + H - 2], [x + 1, y + (H >> 1)]]);
      this.fill(x + 3, y + 3, W - 6, H - 6, T.GRASS);
      this.building(x + W + 3, y + 4, 10, 8, 'garage', { tier: l.tier, force: 1, fx: l.x, fy: l.y }); this.mark(x - 3, y - 3, W + 20, H + 6, 0);
      this.zs(l.x, l.y, 'civ', 8);
    }
    L_track(l) {
      const rx = 26, ry = 18, r = this.R;
      this.disc(l.x, l.y, rx + 6, (x, y) => { const d = Math.hypot((x - l.x) / rx, (y - l.y) / ry); if (d > .72 && d < 1.0) this.ter[y * this.N + x] = T.ROAD; else if (d <= .72) this.ter[y * this.N + x] = T.GRASS; });
      for (let k = 0; k < 3; k++) this.building(l.x - 14 + k * 11, l.y + ry + 5, 9, 7, 'garage', { tier: l.tier, force: 1, fx: l.x, fy: l.y });
      this.mark(l.x - rx - 2, l.y - ry - 2, rx * 2 + 4, ry * 2 + 20, 0); this.cars(l, 6, 24); this.zs(l.x, l.y, 'civ', 4);
    }
    L_landmark(l) {
      const o = l.o, r = this.R;
      this.fill(l.x - 12, l.y - 12, 24, 24, T.CONC);
      this.mon(l.x, l.y, o.shape === 'array' ? 5 : 3, o.shape === 'array' ? 5 : 3, o.shape, o.h, l.name);
      if (o.shape !== 'array') for (const [dx, dy] of [[-15, -10], [15, -10], [-15, 10], [15, 10]]) { const cfg = K.BK[r() < .5 ? 'shop' : 'bar']; this.building(l.x + dx - 4, l.y + dy - 3, 8, 7, r() < .5 ? 'shop' : 'bar', { tier: l.tier, force: 1, fx: l.x, fy: l.y }); }
      for (let k = 0; k < 6; k++) this.deco(l.x - 10 + Math.floor(r() * 20), l.y - 10 + Math.floor(r() * 20), O.LAMP);
      l.r = 20; this.zs(l.x, l.y, 'civ', 8);
    }
    L_tower(l) { this.fill(l.x - 8, l.y - 8, 16, 16, T.CONC); this.mon(l.x, l.y, 3, 3, 'tower', 80, l.name); this.building(l.x + 6, l.y - 3, 7, 6, 'office', { tier: l.tier, force: 1, fx: l.x, fy: l.y }); this.fenceRect(l.x - 9, l.y - 9, 24, 18, [[l.x, l.y + 9]]); this.zs(l.x, l.y, 'civ', 4); }
    L_reactor(l) {
      this.fill(l.x - 36, l.y - 28, 72, 56, T.CONC);
      this.mon(l.x, l.y, 7, 7, 'reactor', 120, 'Reator 4');
      const ks = ['factory', 'factory', 'warehouse', 'warehouse', 'office'];
      [[-26, -18], [26, -18], [-26, 18], [26, 18], [0, 22]].forEach((p, i) => { const cfg = K.BK[ks[i]]; this.building(l.x + p[0] - (cfg.size[0] >> 1), l.y + p[1] - (cfg.size[2] >> 1), cfg.size[0], cfg.size[2], ks[i], { tier: 4, force: 1, fx: l.x, fy: l.y }); });
      for (let k = 0; k < 20; k++) this.deco(l.x - 30 + Math.floor(this.R() * 60), l.y - 24 + Math.floor(this.R() * 48), O.BARREL);
      this.fenceRect(l.x - 38, l.y - 30, 76, 60, [[l.x, l.y + 29]]);
      this.zs(l.x, l.y, 'mil', 14);
    }
    L_park(l) {
      const r = this.R; this.disc(l.x, l.y, l.r, (x, y) => { const i = y * this.N + x; if (this.ter[i] > 1) this.ter[i] = T.GRASS; });
      this.disc(l.x + 4, l.y + 2, 6, (x, y, d) => { this.ter[y * this.N + x] = d < 3 ? T.DEEP : T.SHAL; });
      for (let k = 0; k < 40; k++) { const a = r() * 6.28, d = r() * l.r; const x = Math.round(l.x + Math.cos(a) * d), y = Math.round(l.y + Math.sin(a) * d); const i = y * this.N + x; if (this.ter[i] > 1 && !this.obj[i]) this.obj[i] = r() < .6 ? this.treeKind() : O.BUSH; }
      this.building(l.x - 20, l.y - 5, 8, 7, 'bar', { tier: l.tier, force: 1, fx: l.x, fy: l.y });
      for (let k = 0; k < 6; k++) this.deco(l.x - 14 + Math.floor(r() * 28), l.y - 14 + Math.floor(r() * 28), O.LAMP);
      this.mark(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2, 0); this.zs(l.x, l.y, 'civ', 5);
    }
    treeKind() { const k = K.wpick(this.R, this.map.trees.kinds); return { pine: O.PINE, birch: O.BIRCH, palm: O.PALM, jtree: O.JTREE, dead: O.DEAD, cact: O.CACT, bush: O.BUSH }[k]; }
    L_cemetery(l) {
      const x = l.x - 14, y = l.y - 12, r = this.R;
      this.fill(x, y, 28, 24, T.GRASS);
      for (let yy = y + 2; yy < y + 22; yy += 2) for (let xx = x + 2; xx < x + 26; xx += 2) if (r() < .8 && !(yy > y + 18 && xx > x + 10 && xx < x + 18)) this.deco(xx, yy, O.GRAVE);
      this.fenceRect(x - 1, y - 1, 30, 26, [[x + 14, y + 25]]);
      this.building(x + 10, y + 26, 9, 9, 'church', { tier: l.tier, force: 1, fx: l.x, fy: l.y });
      this.zs(l.x, l.y, 'civ', 12); this.mark(x - 2, y - 2, 32, 40, 0);
    }
    L_port(l) {
      const r = this.R;
      this.fill(l.x - 24, l.y - 10, 48, 20, T.CONC);
      for (let k = 0; k < 8; k++) { const x = l.x - 22 + (k % 4) * 11, y = l.y - 9 + Math.floor(k / 4) * 8; this.building(x, y, 6, 3, 'container', { tier: l.tier, force: 1, fx: l.x, fy: l.y, H: 22, mat: { c: ['#8a2a20', '#2a4a7a', '#4a6a4a', '#c08a40'][k % 4], pat: 'tin' } }); }
      this.building(l.x - 22, l.y + 10, 14, 9, 'warehouse', { tier: l.tier, force: 1, fx: l.x, fy: l.y });
      this.mon(l.x + 22, l.y - 2, 2, 2, 'crane', 60, 'Guindaste');
      for (let k = 0; k < 8; k++) this.deco(l.x - 22 + Math.floor(r() * 44), l.y + 1 + Math.floor(r() * 3), O.BARREL);
      this.cars(l, 3, 22); this.mark(l.x - 26, l.y - 12, 52, 36, 0); this.zs(l.x, l.y, 'civ', 7);
    }
    L_bunker(l) {
      this.fill(l.x - 8, l.y - 7, 16, 14, T.CONC); this.building(l.x - 5, l.y - 4, 11, 9, 'bunker', { tier: 4, force: 1, fx: l.x, fy: l.y + 30 });
      for (let k = 0; k < 4; k++) this.deco(l.x - 8 + k * 4, l.y + 8, O.SAND); this.zs(l.x, l.y, 'mil', 3);
    }
    L_station(l) {
      this.fill(l.x - 22, l.y - 8, 44, 18, T.CONC);
      this.building(l.x - 8, l.y - 8, 16, 9, 'station', { tier: l.tier, force: 1, fx: l.x, fy: l.y + 30 });
      for (let k = 0; k < 2; k++) this.building(l.x - 22 + k * 24, l.y + 4, 18, 4, 'container', { tier: l.tier, force: 1, fx: l.x, fy: l.y, H: 24, mat: { c: ['#7a2a20', '#2a4a5a'][k], pat: 'tin' } });
      this.mark(l.x - 24, l.y - 10, 48, 22, 0); this.zs(l.x, l.y, 'civ', 4);
    }
    L_camp(l) {
      const r = this.R; this.fill(l.x - 8, l.y - 8, 16, 16, T.DIRT);
      for (const [dx, dy] of [[-6, -4], [4, -5], [-4, 4], [5, 3]]) this.deco(l.x + dx, l.y + dy, O.TENT);
      this.building(l.x + 8, l.y - 3, 6, 6, 'cabin', { tier: l.tier, force: 1, fx: l.x, fy: l.y }); this.zs(l.x, l.y, 'civ', 3);
    }
    L_cabin(l) {
      const r = this.R; this.fill(l.x - 6, l.y - 6, 12, 12, T.DIRT);
      this.building(l.x - 3, l.y - 3, 7, 6, 'cabin', { tier: l.tier, force: 1, fx: l.x, fy: l.y + 20 });
      if (l.o.bus) { this.mon(l.x + 8, l.y + 2, 3, 2, 'bus', 20, 'Ônibus 142'); this.addCont(l.x + 5, l.y + 5, 'crate', 'cabin', 2, 0); }
      this.zs(l.x, l.y, 'civ', 1);
    }
    L_mine(l) {
      const r = this.R; this.fill(l.x - 18, l.y - 14, 36, 28, T.DIRT);
      for (let k = 0; k < 3; k++) this.building(l.x - 16 + k * 11, l.y - 12, 8, 7, 'house', { tier: l.tier, force: 1, fx: l.x, fy: l.y + 20, mat: { c: '#8a2a20', pat: 'wood' } });
      this.building(l.x - 12, l.y + 4, 14, 9, 'warehouse', { tier: l.tier, force: 1, fx: l.x, fy: l.y - 20, mat: { c: '#8a2a20', pat: 'wood' } });
      this.wallBlock(l.x + 10, l.y + 2, 8, 6, { c: '#6a6a70', pat: 'stone' }, 40); this.deco(l.x + 13, l.y + 8, O.LOW);
      this.zs(l.x, l.y, 'civ', 4);
    }
    L_nature(l) {
      const r = this.R, N = this.N, o = l.o;
      this.disc(l.x, l.y, l.r, (x, y, d) => {
        const i = y * N + x; if (this.ter[i] <= 1 || this.ter[i] === T.ROAD) return;
        if (o.red) this.ter[i] = T.RED; else if (o.ice) this.ter[i] = d < l.r * .6 ? T.ICE : T.SNOW; else if (o.jungle) this.ter[i] = T.JUNG;
      });
      l.dense = 1; this.building(l.x - 3, l.y - 3, 7, 6, 'cabin', { tier: 1, force: 1, fx: l.x, fy: l.y + 20 }); this.zs(l.x, l.y, 'civ', 6);
    }
    L_oasis(l) {
      const r = this.R, N = this.N;
      this.disc(l.x, l.y, 16, (x, y, d) => { this.ter[y * N + x] = d < 5 ? T.DEEP : d < 7 ? T.SHAL : T.GRASS; });
      for (let k = 0; k < 40; k++) { const a = r() * 6.28, d = 8 + r() * 8, x = Math.round(l.x + Math.cos(a) * d), y = Math.round(l.y + Math.sin(a) * d); if (!this.obj[y * N + x]) this.obj[y * N + x] = r() < .85 ? O.PALM : O.BUSH; }
      for (let k = 0; k < 3; k++) this.building(l.x - 22 + k * 22, l.y + 18, 7, 6, 'house', { tier: 1, force: 1, fx: l.x, fy: l.y });
      this.mark(l.x - 18, l.y - 18, 36, 50, 0); this.zs(l.x, l.y + 14, 'civ', 3);
    }
    L_pyramid(l) {
      const r = this.R, big = !l.o.step; this.fill(l.x - 14, l.y - 14, 28, 28, T.SAND);
      this.mon(l.x, l.y, big ? 9 : 7, big ? 9 : 7, big ? 'pyramid' : 'step', 70, l.name);
      for (let k = 0; k < 3; k++) this.deco(l.x + 14 + k * 3, l.y + 8 + k * 2, O.TENT);
      for (let k = 0; k < 12; k++) this.deco(l.x - 16 + Math.floor(r() * 32), l.y - 16 + Math.floor(r() * 32), O.LOW);
      this.addCont(l.x + 10, l.y + 11, 'crate', 'museum', 3, 0); this.addCont(l.x - 9, l.y + 10, 'crate', 'museum', 3, 0);
      l.r = 22; this.zs(l.x, l.y, 'civ', 8);
    }
    L_ruins(l) {
      const r = this.R;
      for (let k = 0; k < 40; k++) this.deco(l.x - 16 + Math.floor(r() * 32), l.y - 16 + Math.floor(r() * 32), O.LOW);
      for (let k = 0; k < 5; k++) this.addCont(l.x - 12 + Math.floor(r() * 24), l.y - 12 + Math.floor(r() * 24), 'crate', 'museum', 3, 0);
      this.building(l.x - 4, l.y - 4, 9, 8, 'bunker', { tier: 3, force: 1, fx: l.x, fy: l.y + 20 });
      this.zs(l.x, l.y, 'civ', 8);
    }
    L_bridge(l) {
      const N = this.N, r = this.R, x0 = l.x - 4, L = 56;
      for (let xx = x0; xx < x0 + L; xx++) for (let w = -2; w <= 2; w++) { if (this.inb(xx, l.y + w)) this.ter[(l.y + w) * N + xx] = T.ROAD; }
      for (let xx = x0; xx < x0 + L; xx++) for (const w of [-3, 3]) { const i = (l.y + w) * N + xx; if (this.inb(xx, l.y + w)) { if (this.ter[i] <= 1) this.ter[i] = T.SHAL; } }
      for (let xx = x0 + 3; xx < x0 + L - 3; xx++) for (const w of [-3, 3]) { const i = (l.y + w) * N + xx; this.obj[i] = O.LOW; this.ter[i] = T.CONC; }
      for (let k = 0; k < 10; k++) { const x = x0 + 6 + Math.floor(r() * (L - 12)), y = l.y + Math.floor(r() * 5) - 2; const i = y * N + x; if (!this.obj[i]) { const c = this.addCont(x, y, 'car', 'car', 2, 0, O.CAR); c.dir = 0; c.col = Math.floor(r() * 10); } }
      this.zs(l.x + 20, l.y, 'civ', 8); l.r = 30; l.x += 24;
    }
    L_island(l) {
      const r = this.R;
      for (let k = 0; k < 3; k++) this.building(l.x - 10 + k * 9, l.y - 4 + (k % 2) * 6, 7, 6, 'house', { tier: l.tier, force: 1, fx: l.x, fy: l.y });
      this.zs(l.x, l.y, 'civ', 3);
    }
    L_water() { }
    genPipeline() {
      const pl = this.map.pipeline; if (!pl) return; const N = this.N;
      let step = 0;
      for (let k = 0; k + 1 < pl.length; k++) {
        const ax = pl[k][0] * N, ay = pl[k][1] * N, bx = pl[k + 1][0] * N, by = pl[k + 1][1] * N, n = Math.ceil(Math.hypot(bx - ax, by - ay));
        for (let t = 0; t <= n; t++) {
          const x = Math.round(ax + (bx - ax) * t / n), y = Math.round(ay + (by - ay) * t / n); step++;
          if (step % 16 > 12) continue; const i = y * N + x;
          if (this.ter[i] <= 1 || this.ter[i] === T.ROAD || this.bid[i] || this.obj[i]) continue;
          this.obj[i] = O.PIPE; this.aux[i] = Math.abs(bx - ax) > Math.abs(by - ay) ? 0 : 1; this.clr[i] = 1;
        }
      }
    }
    // ---------------- vegetação ----------------
    genVeg() {
      const { N, map, ter, obj, bid, clr } = this, r = this.R, s = map.seed, dens = map.trees.dens;
      const nat = this.locs.filter(l => l.type === 'nature' || l.type === 'camp');
      for (let y = 5; y < N - 5; y++) for (let x = 5; x < N - 5; x++) {
        const i = y * N + x, t = ter[i];
        if (obj[i] || bid[i] || clr[i]) continue;
        let tree = 0, p = 0;
        if (t === T.GRASS || t === T.DRY || t === T.SNOW || t === T.TUND || t === T.JUNG || t === T.RED || t === T.MUD) {
          if (map.biome === 'desert') p = t === T.GRASS ? .1 : .002;
          else { const fv = K.fbm(x / 24, y / 24, s + 11, 3); p = Math.max(0, fv - .46) * dens * 3.4 + .004; }
          for (const l of nat) { const d = Math.hypot(x - l.x, y - l.y); if (d < l.r) p = Math.max(p, l.o.ice ? .03 : .3 * (1 - d / l.r) + .1); }
        } else if (t === T.SAND && map.biome === 'tropic') p = .018;
        else if (t === T.SAND && map.biome === 'desert') p = .0015;
        else if (t === T.ROCK) { if (r() < .05) obj[i] = O.ROCK; continue; }
        if (p > 0 && r() < p) {
          let k = this.treeKind();
          if (t === T.RED) k = r() < .75 ? O.DEAD : k;
          if (map.biome === 'desert') k = t === T.GRASS ? (r() < .88 ? O.PALM : O.BUSH) : (r() < .6 ? O.CACT : O.ROCK);
          obj[i] = k; aux_(this, i);
        } else if (r() < .008) obj[i] = O.BUSH; else if (r() < .003) obj[i] = O.ROCK;
      }
      function aux_(w, i) { w.aux[i] = Math.floor(w.R() * 4); }
    }
    genCars() {
      const { N, ter, obj, bid } = this, r = this.R;
      for (let y = 6; y < N - 6; y++) for (let x = 6; x < N - 6; x++) {
        const i = y * N + x; if (ter[i] !== T.ROAD || obj[i] || bid[i]) continue;
        if (r() > .0032) continue;
        const along = ter[i - 1] === T.ROAD && ter[i + 1] === T.ROAD;
        const c = this.addCont(x, y, 'car', 'car', 1 + (r() < .25 ? 1 : 0), 0, O.CAR); c.dir = along ? 0 : 1; c.col = Math.floor(r() * 10);
      }
    }
    genSpawns() {
      const { N, ter, obj, bid } = this, r = this.R, map = this.map;
      // zumbis nas estradas e na mata
      let n = 0;
      for (let k = 0; k < 4000 && n < 240; k++) { const x = 8 + Math.floor(r() * (N - 16)), y = 8 + Math.floor(r() * (N - 16)); if (ter[y * N + x] === T.ROAD) { this.zsp.push({ x: x + .5, y: y + .5, kind: 'civ', sleep: false, alive: false, cd: 0, bid: 0 }); n++; } }
      n = 0; for (let k = 0; k < 6000 && n < 150; k++) { const x = 8 + Math.floor(r() * (N - 16)), y = 8 + Math.floor(r() * (N - 16)); const t = ter[y * N + x]; if (t > 1 && t !== T.ROAD && !obj[y * N + x] && !bid[y * N + x]) { this.zsp.push({ x: x + .5, y: y + .5, kind: 'civ', sleep: false, alive: false, cd: 0, bid: 0 }); n++; } }
      // animais
      n = 0;
      for (let k = 0; k < 9000 && n < 200; k++) {
        const x = 12 + Math.floor(r() * (N - 24)), y = 12 + Math.floor(r() * (N - 24)), i = y * N + x, t = ter[i];
        if (obj[i] || bid[i] || t <= 1 || t === T.ROAD || t === T.CONC) continue;
        let tc = 0; for (let a = -3; a <= 3; a += 3) for (let b = -3; b <= 3; b += 3) { const o = obj[(y + b) * N + x + a]; if (o && o < 9) tc++; }
        if (tc < 2 && r() > .15) continue;
        this.asp.push({ x: x + .5, y: y + .5, sp: K.wpick(r, map.fauna), alive: false, cd: 0 }); n++;
      }
      // pontos de chegada
      this.starts = map.spawns.map(s => {
        let bx = Math.round(s[0] * N), by = Math.round(s[1] * N);
        for (let rad = 0; rad < 50; rad++) for (let a = -rad; a <= rad; a++) for (let b = -rad; b <= rad; b++) {
          if (Math.max(Math.abs(a), Math.abs(b)) !== rad) continue;
          const x = bx + a, y = by + b; if (!this.solid(x, y) && ter[y * N + x] > 1 && !bid[y * N + x]) return { x: x + .5, y: y + .5, name: s[2] };
        }
        return { x: bx + .5, y: by + .5, name: s[2] };
      });
    }
    buildMini() {
      const { N, ter, obj, bid } = this, c = document.createElement('canvas'); c.width = N; c.height = N; const x = c.getContext('2d'), id = x.createImageData(N, N), d = id.data;
      const colors = ['#2c5260', '#4d8594', '#5c6836', '#7a7a46', '#dfe3dc', '#5c4a34', '#3a3835', '#8a8680', '#7a5a30', '#d9be85', '#8a8a8e', '#4a3a28', '#a8d0d6', '#2a5a30', '#8a4a2a', '#6a6a4a', '#c8c4bc', '#9a968c'].map(K.hex);
      for (let i = 0; i < N * N; i++) {
        let col = colors[ter[i]], o = obj[i];
        if (o === O.WALL || o === O.WIN || o === O.DOORC) { const b = bid[i]; col = b ? K.hex(this.blds[b].roof) : [90, 90, 90]; }
        else if (o === O.MON) col = [220, 200, 120]; else if (o && o < 9) col = [30, 56, 34]; else if (bid[i]) col = K.hex(this.blds[bid[i]].roof).map(v => v * .8);
        d[i * 4] = col[0]; d[i * 4 + 1] = col[1]; d[i * 4 + 2] = col[2]; d[i * 4 + 3] = 255;
      }
      x.putImageData(id, 0, 0); this.mini = c;
    }
  }
  K.World = World;

  // ---------- geração de loot de container ----------
  K.genLoot = function (c, map, nowT, nowTot) {
    const cfg = K.BK[c.kind]; let cats = cfg ? cfg.cats : { tool: 2, misc: 2, food: 1, mat: 1 };
    if (c.type === 'car') cats = { tool: 3, mat: 2, misc: 1, food: 1, drink: 1, melee: .5, med: .4, cloth: .8 };
    const ct = K.CT[c.type], grid = new K.Grid(ct[1], ct[2]), R = K.rng(((c.id * 7919 + Math.floor(nowT)) ^ map.seed) >>> 0);
    const ent = Object.keys(cats).map(k => [k, cats[k]]);
    const cnt = K.clamp(Math.round((ct[1] * ct[2] / 6) * (.4 + R() * .9) + (c.tier >= 3 ? 1 : 0)), 1, 10);
    const reg = map.reg;
    for (let i = 0; i < cnt; i++) {
      const cat = K.wpick(R, ent), pool = K.POOL[cat]; if (!pool || !pool.length) continue;
      const wl = pool.map(d => {
        let w = d.loot; const lim = c.tier + (cat === 'gun' || cat === 'att' ? 1 : 0);
        if (d.tier > lim) w = 0;
        if (d.reg) { const m = d.reg.indexOf(reg) >= 0 || d.reg.indexOf('W') >= 0; w *= m ? 3 : .12; }
        if (cat === 'gun' && !d.reg) w *= 1;
        return [d, w];
      }).filter(e => e[1] > 0);
      if (!wl.length) continue;
      const d = K.wpick(R, wl);
      let q = 1;
      if (d.stack > 1) q = Math.max(1, Math.ceil(d.stack * (.15 + R() * .5)));
      const it = K.item(d.id, q);
      it.born = nowTot - R() * 2 * 1440;
      if (d.cat === 'gun') { it.cond = .35 + R() * .6; it.ammo = Math.floor(R() * d.mag * .5); }
      else if (d.cat === 'cloth' || d.cat === 'melee') it.cond = .35 + R() * .65;
      else if (d.batt) it.batt = R() < .4 ? 30 + R() * 60 : 0;
      else if (d.liq) { it.ml = R() < .5 ? d.liq : 0; }
      grid.autoPlace(it);
      if (d.cat === 'gun' && R() < .55) { const a = K.item(K.calId(d.cal), Math.max(1, Math.round(K.CAL[d.cal].st * (.2 + R() * .5)))); grid.autoPlace(a); }
      if (d.cat === 'cloth' && d.cap && R() < .3) { const p = K.pick(R, K.POOL.food); if (p) it.grid.autoPlace(K.item(p.id, 1)); }
    }
    c.grid = grid; c.t = nowT; return grid;
  };
})(window.KZ);
