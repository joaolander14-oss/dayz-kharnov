'use strict';
(function (K) {
  let UID = 1;
  K.def = id => K.ITEMS[id];
  class Grid {
    constructor(w, h) { this.w = w; this.h = h; this.items = []; }
    fits(it, x, y, rot, ign) {
      const d = K.ITEMS[it.id], w = rot ? d.sz[1] : d.sz[0], h = rot ? d.sz[0] : d.sz[1];
      if (x < 0 || y < 0 || x + w > this.w || y + h > this.h) return false;
      for (const o of this.items) {
        if (o === it || o === ign) continue;
        const od = K.ITEMS[o.id], ow = o.rot ? od.sz[1] : od.sz[0], oh = o.rot ? od.sz[0] : od.sz[1];
        if (x < o.x + ow && x + w > o.x && y < o.y + oh && y + h > o.y) return false;
      }
      return true;
    }
    add(it, x, y) { it.x = x; it.y = y; this.items.push(it); }
    remove(it) { const i = this.items.indexOf(it); if (i >= 0) this.items.splice(i, 1); }
    find(it) {
      const d = K.ITEMS[it.id];
      for (const rot of (d.sz[0] === d.sz[1] ? [0] : [it.rot, 1 - it.rot]))
        for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.fits(it, x, y, rot)) return { x, y, rot };
      return null;
    }
    autoPlace(it) { const f = this.find(it); if (!f) return false; it.rot = f.rot; this.add(it, f.x, f.y); return true; }
  }
  K.Grid = Grid;
  K.item = function (id, q, o) {
    const d = K.ITEMS[id]; if (!d) throw new Error('item ' + id);
    const it = { u: UID++, id, q: q || 1, rot: 0, x: 0, y: 0, cond: 1, born: K.G && K.G.T ? K.G.T.tot : 0 };
    if (d.liq != null) { it.ml = 0; it.dirty = false; }
    if (d.cat === 'gun') { it.ammo = 0; it.att = {}; it.jam = false; }
    if (d.batt) it.batt = 0;
    if (d.cap) it.grid = new Grid(d.cap[0], d.cap[1]);
    if (d.uses) it.uses = d.uses;
    if (o) Object.assign(it, o);
    return it;
  };
  // restaura um item serializado (grades aninhadas)
  K.revive = function (s) {
    const it = Object.assign({}, s); const d = K.ITEMS[it.id];
    if (!d) return null; it.u = UID++;
    if (s.grid) { const g = new Grid(s.grid.w, s.grid.h); for (const q of s.grid.items) { const r = K.revive(q); if (r) g.items.push(r); } it.grid = g; }
    return it;
  };
  K.dump = function (it) {
    const s = Object.assign({}, it);
    if (it.grid) s.grid = { w: it.grid.w, h: it.grid.h, items: it.grid.items.map(K.dump) };
    return s;
  };
  K.isz = function (it) { const d = K.ITEMS[it.id]; return it.rot ? [d.sz[1], d.sz[0]] : [d.sz[0], d.sz[1]]; };
  K.SLOTS = ['head', 'face', 'eyes', 'shirt', 'jacket', 'vest', 'gloves', 'belt', 'pants', 'feet', 'back', 'prim', 'sec', 'mel'];
  K.SLOTN = { head: 'Cabeça', face: 'Rosto', eyes: 'Olhos', shirt: 'Camisa', jacket: 'Casaco', vest: 'Colete', gloves: 'Luvas', belt: 'Cintura', pants: 'Calça', feet: 'Pés', back: 'Costas', prim: 'Arma 1', sec: 'Arma 2', mel: 'Corpo a corpo' };
  K.slotFor = function (it) {
    const d = K.ITEMS[it.id];
    if (d.cat === 'cloth') return d.slot;
    if (d.cat === 'gun') return (d.type === 'pis' || (d.type === 'spec' && d.mode === 'F')) ? 'sec' : 'prim';
    if (d.cat === 'melee') return 'mel';
    return null;
  };
  K.canEquip = function (slot, it) {
    const d = K.ITEMS[it.id];
    if (slot === 'prim') return d.cat === 'gun' && d.type !== 'pis';
    if (slot === 'sec') return d.cat === 'gun' && (d.type === 'pis' || d.type === 'smg' || d.mode === 'F');
    if (slot === 'mel') return d.cat === 'melee' || (d.cat === 'tool' && d.id === 'flash');
    return d.cat === 'cloth' && d.slot === slot;
  };
  K.weightOf = function (it) {
    const d = K.ITEMS[it.id]; let w = d.w * (d.stack > 1 ? it.q : 1);
    if (it.ml) w += it.ml / 1000;
    if (it.grid) for (const o of it.grid.items) w += K.weightOf(o);
    return w;
  };
  // grades das roupas equipadas
  K.gridsOf = function (P) {
    const out = [];
    for (const s of ['jacket', 'vest', 'back', 'belt', 'shirt', 'pants']) { const it = P.eq[s]; if (it && it.grid) out.push({ label: K.ITEMS[it.id].name, grid: it.grid, owner: it }); }
    return out;
  };
  K.invWeight = function (P) {
    let w = 0; for (const s of K.SLOTS) if (P.eq[s]) w += K.weightOf(P.eq[s]); return w;
  };
  K.stackInto = function (grid, it) {
    const d = K.ITEMS[it.id]; if (d.stack <= 1) return false;
    for (const o of grid.items) {
      if (o === it || o.id !== it.id || o.q >= d.stack) continue;
      if (d.cat === 'gun') continue;
      const mv = Math.min(d.stack - o.q, it.q); o.q += mv; it.q -= mv; if (it.q <= 0) return true;
    }
    return false;
  };
  K.addToInv = function (P, it) {
    const gs = K.gridsOf(P);
    for (const g of gs) { if (K.stackInto(g.grid, it)) return true; }
    for (const g of gs) { if (g.owner === it) continue; if (g.grid.autoPlace(it)) return true; }
    return false;
  };
  K.countItem = function (P, pred) {
    let n = 0; for (const g of K.gridsOf(P)) for (const it of g.grid.items) if (pred(it)) n += it.q; return n;
  };
  K.takeItem = function (P, pred, n) {
    for (const g of K.gridsOf(P)) for (const it of g.grid.items.slice()) {
      if (!pred(it)) continue;
      const mv = Math.min(n, it.q); it.q -= mv; n -= mv; if (it.q <= 0) g.grid.remove(it); if (n <= 0) return true;
    }
    return n <= 0;
  };
  K.findItem = function (P, pred) {
    for (const g of K.gridsOf(P)) for (const it of g.grid.items) if (pred(it)) return { it, g };
    for (const s of K.SLOTS) if (P.eq[s] && pred(P.eq[s])) return { it: P.eq[s], g: null, slot: s };
    return null;
  };
})(window.KZ);
