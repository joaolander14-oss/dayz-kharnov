'use strict';
// v2: veículos dirigíveis
(function (K) {
  const G = K.G, O = K.O, T = K.T, rnd = Math.random;
  const baseStart = G.start, baseUpdate = G.update, baseKey = G.key, baseFind = G.findInteract;
  G.veh = [];
  G.start = function () { G.veh = []; baseStart.apply(G, arguments); G.P.drive = null; };
  const carNear = (r) => {
    const P = G.P, W = G.W; let best = null, bd = r;
    for (const c of W.conts) { if (c.kind !== 'car') continue; const i = c.y * W.N + c.x; if (W.obj[i] !== O.CAR) continue; const d = Math.hypot(c.x + .5 - P.x, c.y + .5 - P.y); if (d < bd) { bd = d; best = c; } }
    return best;
  };
  const barrelNear = () => { const P = G.P, W = G.W, cx = Math.floor(P.x), cy = Math.floor(P.y); for (let y = cy - 3; y <= cy + 3; y++) for (let x = cx - 3; x <= cx + 3; x++) if (W.inb(x, y) && W.obj[y * W.N + x] === O.BARREL) return [x, y]; return null; };
  function hitPt(x, y) { return G.W.solid(Math.floor(x), Math.floor(y)); }
  function blocked(v, x, y) {
    const c = Math.cos(v.ang), s = Math.sin(v.ang), L = (v.S ? v.S.L * (v.S.L > 1.2 ? .72 : .9) : .8), Wd = (v.S ? v.S.W * .85 : .35);
    for (const [a, b] of [[0, 0], [L, 0], [-L, 0], [L, Wd], [L, -Wd], [-L, Wd], [-L, -Wd]]) if (hitPt(x + c * a - s * b, y + s * a + c * b)) return true;
    return false;
  }
  function enter(c) {
    const P = G.P, W = G.W, i = c.y * W.N + c.x;
    if (c.fuel == null) c.fuel = rnd() < .35 ? 0 : 12 + rnd() * 50;
    if (c.hp == null) c.hp = (50 + rnd() * 50) * (((K.VT && K.VT[c.vt]) || { hp: 100 }).hp / 100);
    if (c.fuel <= 0) { G.msg('Sem combustível. Ache um barril e aperte G perto do carro.', '#a89968'); return; }
    if (c.batt == null) c.batt = rnd() < .45;
    if (!c.batt) { const b = K.findItem(P, q => q.id === 'battery'); if (!b) { G.msg('O carro está sem bateria. Traga uma bateria.', '#a89968'); return; } G.detachN(b.it, 1); c.batt = true; G.msg('Você instala uma bateria no carro.', '#8ac060'); }
    W.obj[i] = 0; W.aux[i] = 0;
    const S0 = (K.VT && K.VT[c.vt]) || { sp: 9, acc: 6, turn: 1.9, hp: 100, fuel: 1, mass: 1, L: .8, W: .35, n: 'Carro' }; const v = { x: c.x + .5, y: c.y + .5, ang: c.ang != null ? c.ang : (c.dir ? Math.PI / 2 : 0), v: 0, c, hp: c.hp, S: S0 }; G.veh.push(v); P.drive = v; P.hand = null; P.act = null; P.flash = false;
    G.msg('Você liga: ' + S0.n + '. W/S acelera, A/D vira, Espaço freia, G sai.', '#d8c898'); G.noise(v.x, v.y, 30, 'engine');
  }
  function leave(v, silent) {
    const P = G.P, W = G.W; P.drive = null; v.v = 0; v.c.hp = v.hp; const i = Math.floor(v.y) * W.N + Math.floor(v.x);
    const c = v.c; c.x = Math.floor(v.x); c.y = Math.floor(v.y); c.dir = Math.abs(Math.cos(v.ang)) >= Math.abs(Math.sin(v.ang)) ? 0 : 1; c.ang = v.ang;
    if (!W.obj[i]) { W.obj[i] = O.CAR; W.aux[i] = c.id + 1; }
    const k = G.veh.indexOf(v); if (k >= 0) G.veh.splice(k, 1);
    if (silent) return;
    for (const a of [Math.PI / 2, -Math.PI / 2, Math.PI, 0]) for (const d of [1.5, 2.2]) { const x = v.x + Math.cos(v.ang + a) * d, y = v.y + Math.sin(v.ang + a) * d; if (!W.solid(Math.floor(x), Math.floor(y))) { P.x = x; P.y = y; return; } }
    P.x = v.x; P.y = v.y;
  }
  G.key = function (code) {
    const P = G.P;
    if (code === 'KeyG' && G.running && P.alive && !K.UI.blocking()) {
      if (P.drive) { leave(P.drive); return; }
      const c = carNear(2.8); if (!c) { G.msg('Nenhum carro por perto.', '#a89968'); return; }
      if (c.fuel == null) c.fuel = rnd() < .35 ? 0 : 12 + rnd() * 50;
      const b = barrelNear();
      if (c.fuel < 12 && b) { c.fuel = Math.min(100, c.fuel + 35); G.W.obj[b[1] * G.W.N + b[0]] = 0; G.msg('Você abastece o carro com o barril. Combustível: ' + Math.round(c.fuel) + '%.', '#d8c898'); return; }
      enter(c); return;
    }
    if (P.drive) { if (code === 'KeyE' || code === 'KeyR' || code === 'Digit1' || code === 'Digit2' || code === 'Digit3' || code === 'KeyC' || code === 'KeyZ') return; }
    baseKey(code);
  };
  G.findInteract = function () { if (G.P.drive) return null; const h = baseFind(); const c = G.running && G.P.alive ? carNear(2.8) : null; if (c && (!h || h.type !== 'item')) { const t = '[G] dirigir' + (c.fuel != null ? ' · comb. ' + Math.round(c.fuel) + '%' : ''); return h ? { type: h.type, ref: h.ref, text: h.text + '   ' + t } : { type: 'none', text: t }; } return h; };
  G.update = function (dt) {
    const P = G.P, inp = K.inp, v = P && P.drive;
    if (!G.running || !v) { baseUpdate(dt); return; }
    const W = G.W, k = inp.keys;
    if (!P.alive) { leave(v, true); baseUpdate(dt); return; }
    const gas = (k.KeyW ? 1 : 0) - (k.KeyS ? 1 : 0), st = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0), br = k.Space;
    const c = v.c; const S1 = v.S || { sp: 9, acc: 6, turn: 1.9, mass: 1, fuel: 1 }; c.fuel = Math.max(0, c.fuel - dt * (.18 + Math.abs(v.v) * .02) * S1.fuel);
    if (c.fuel <= 0) { if (!v.dry) { G.msg('O carro ficou sem combustível!', '#c04a3a'); v.dry = true; } } else v.dry = false;
    const acc = c.fuel > 0 ? (gas > 0 ? 6 : gas < 0 ? (v.v > .5 ? 10 : 4) : 0) * (gas < 0 && v.v <= .5 ? -1 : 1) : 0;
    if (gas > 0 || (gas < 0 && v.v <= .5)) v.v += (gas > 0 ? S1.acc : -4) * dt * (c.fuel > 0 ? 1 : 0); else if (gas < 0) v.v -= 10 * dt;
    v.v -= Math.sign(v.v) * Math.min(Math.abs(v.v), (br ? 12 : 1.6) * dt);
    v.v = Math.max(-3, Math.min(S1.sp, v.v));
    v.ang += st * Math.min(1, Math.abs(v.v) / 3) * S1.turn * dt * Math.sign(v.v || 1);
    const nx = v.x + Math.cos(v.ang) * v.v * dt, ny = v.y + Math.sin(v.ang) * v.v * dt;
    if (!blocked(v, nx, ny) || (v.free = blocked(v, v.x, v.y))) { v.x = nx; v.y = ny; }
    else { const sp = Math.abs(v.v); if (sp > 2.5) { G.hurtP(sp * 2.2 / Math.sqrt(S1.mass), 'Acidente de carro', { bleedCh: .3 }); G.shake = 8; v.hp -= sp * 3; G.noise(v.x, v.y, 40, 'crash'); K.Audio.boom(30); } v.v *= -.25; }
    for (const z of G.zs) { if (z.dead) continue; if (Math.hypot(z.x - v.x, z.y - v.y) < .95 && Math.abs(v.v) > 1.5) { z.hp -= Math.abs(v.v) * 22 * S1.mass; G.fxBlood(z.x, z.y, v.ang, 8); K.Audio.zhit(); z.state = 'alert'; if (z.hp <= 0) G.killZ(z); else { z.x += Math.cos(v.ang) * .6; z.y += Math.sin(v.ang) * .6; } v.v *= (1 - .06 / S1.mass); } }
    for (const a of G.an) if (!a.dead && Math.hypot(a.x - v.x, a.y - v.y) < .9 && Math.abs(v.v) > 1.5) G.killA(a);
    v.nt = (v.nt || 0) - dt; if (v.nt <= 0 && c.fuel > 0) { v.nt = .6; G.noise(v.x, v.y, 18 + Math.abs(v.v) * 4, 'engine'); }
    if (v.hp <= 0) { G.explode(v.x, v.y, 4, 120, 'Carro explodiu'); G.fires.push({ x: v.x, y: v.y, fuel: 120, molo: true }); leave(v, true); P.drive = null; if (P.alive) G.die('Carro explodiu'); return; }
    // roda o resto do jogo sem o jogador andar nem atirar
    const sv = { a: k.KeyW, b: k.KeyA, c: k.KeyS, d: k.KeyD, e: inp.down[0], f: inp.click[0], g: inp.up[0] };
    k.KeyW = k.KeyA = k.KeyS = k.KeyD = false; inp.down[0] = inp.click[0] = inp.up[0] = false;
    P.x = v.x; P.y = v.y; P.face = v.ang;
    baseUpdate(dt);
    k.KeyW = sv.a; k.KeyA = sv.b; k.KeyS = sv.c; k.KeyD = sv.d; inp.down[0] = sv.e; inp.click[0] = sv.f; inp.up[0] = sv.g;
    P.x = v.x; P.y = v.y; P.moving = false; P.sta = Math.min(100, P.sta + dt * 10);
  };
})(window.KZ);
