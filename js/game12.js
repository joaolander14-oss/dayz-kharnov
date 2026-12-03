'use strict';
// v10: slot de MÃOS (qualquer item), mais coletes/máscaras/capacetes, durabilidade da armadura, cheiro
(function (K) {
  const G = K.G, I = K.ITEMS, rnd = Math.random, def = id => I[id];

  // ---------- novos equipamentos ----------
  function cl(id, name, slot, col, ins, o) {
    o = o || {}; Object.assign(o, { id, name, cat: 'cloth', slot, col, ins });
    o.wp = o.wp || 0; o.armor = o.armor || 0; if (o.w == null) o.w = .5; o.stack = 1; if (o.loot == null) o.loot = .7; o.tier = o.tier || 2;
    if (!o.sz) o.sz = slot === 'back' ? [3, 4] : (slot === 'jacket' || slot === 'pants' || slot === 'shirt') ? [2, 3] : [2, 2];
    I[id] = o;
  }
  // coletes (armor = redução de dano; cap = bolsos)
  cl('vplate', 'Colete porta-placas', 'vest', '#4a4f3a', 1, { cap: [4, 2], armor: .45, w: 4.5, tier: 3 });
  cl('vkev', 'Colete Kevlar policial', 'vest', '#1c2230', 1, { cap: [3, 2], armor: .38, w: 3, tier: 3 });
  cl('vint', 'Colete Interceptor IIIA', 'vest', '#5a5a44', 2, { cap: [3, 3], armor: .65, w: 6.5, tier: 4 });
  cl('vrig', 'Chest rig tático', 'vest', '#3a4228', 1, { cap: [5, 3], armor: .03, w: 1, tier: 2 });
  cl('vhunt', 'Colete de caça laranja', 'vest', '#d9722e', 2, { cap: [3, 3], w: .6, tier: 1 });
  cl('vpress', 'Colete PRESS', 'vest', '#2a3a5a', 1, { cap: [3, 2], armor: .15, w: 1.8, tier: 2 });
  cl('v6b23', 'Colete russo 6B23', 'vest', '#4f5a3a', 2, { cap: [4, 3], armor: .55, w: 6, tier: 4 });
  cl('vswat', 'Colete SWAT pesado', 'vest', '#14181c', 2, { cap: [4, 3], armor: .72, w: 8.5, tier: 4, loot: .4 });
  cl('vmolle', 'Colete MOLLE leve', 'vest', '#a89968', 1, { cap: [4, 2], armor: .1, w: 1.2, tier: 2 });
  cl('vbulk', 'Colete anti-faca', 'vest', '#2a2e38', 2, { cap: [3, 2], armor: .25, w: 2.2, tier: 3 });
  // máscaras (face): rad = proteção química/radioativa; armor = proteção do rosto
  cl('mresp', 'Respirador semifacial', 'face', '#5a6a6a', 0, { rad: .5, w: .4, sz: [1, 1], tier: 2 });
  cl('mgp5', 'Máscara de gás GP-5', 'face', '#3a4a30', 0, { rad: .72, w: .9, tier: 3, armor: .03 });
  cl('mpbf', 'Máscara de gás PBF', 'face', '#2a3a2a', 0, { rad: .76, w: .9, tier: 3, armor: .03 });
  cl('mnbc', 'Máscara NBC avançada', 'face', '#1c2a1c', 1, { rad: .92, w: 1.2, tier: 4, armor: .05, loot: .4 });
  cl('mweld', 'Máscara de solda', 'face', '#2a2a2c', 0, { armor: .14, w: .8, tier: 2 });
  cl('mhock', 'Máscara de hóquei', 'face', '#e6e0d0', 0, { armor: .1, w: .4, tier: 1 });
  cl('mpaint', 'Máscara de paintball', 'face', '#3a5a8a', 1, { armor: .08, w: .5, tier: 1 });
  cl('mskull', 'Máscara de caveira', 'face', '#1a1a1a', 1, { w: .2, sz: [1, 1], tier: 1 });
  cl('mband', 'Bandana', 'face', '#8e3b30', 1, { w: .05, sz: [1, 1], tier: 1, rad: .05 });
  cl('mtact', 'Máscara facial balística', 'face', '#2a2e38', 1, { armor: .22, w: 1.1, tier: 4, loot: .4 });
  // capacetes
  cl('hpasgt', 'Capacete PASGT', 'head', '#4a5a38', 1, { armor: .45, hd: 1, w: 1.4, tier: 3 });
  cl('hssh', 'Capacete Ssh-68', 'head', '#4f5a3a', 1, { armor: .4, hd: 1, w: 1.3, tier: 3 });
  cl('h6b47', 'Capacete 6B47 Ratnik', 'head', '#3a4228', 1, { armor: .55, hd: 1, w: 1.5, tier: 4 });
  cl('hswat', 'Capacete SWAT', 'head', '#14181c', 1, { armor: .52, hd: 1, w: 1.5, tier: 4, loot: .5 });
  cl('haltyn', 'Capacete Altyn', 'head', '#2a2e28', 1, { armor: .68, hd: 1, w: 2.6, tier: 4, loot: .3 });
  cl('hriot', 'Capacete anti-motim', 'head', '#1c2230', 1, { armor: .36, hd: 1, w: 1.3, tier: 3 });
  cl('hfire', 'Capacete de bombeiro', 'head', '#d9b43a', 1, { armor: .26, hd: 1, w: 1.2, tier: 2 });
  cl('hmich', 'Capacete MICH', 'head', '#a89968', 1, { armor: .5, hd: 1, w: 1.3, tier: 4 });
  // luvas e botas extras
  cl('gkev', 'Luvas de Kevlar', 'gloves', '#1c1c1c', 1.5, { armor: .1, w: .3, sz: [2, 2], tier: 3 });
  cl('bswat', 'Botas táticas reforçadas', 'feet', '#14181c', 3, { armor: .12, w: 1.3, wp: .6, sz: [2, 2], tier: 3 });
  cl('pkev', 'Calça Kevlar', 'pants', '#2a2e38', 3, { cap: [3, 2], armor: .18, w: 2, tier: 4, loot: .4 });
  cl('hbelt', 'Cinto com coldre', 'belt', '#4a2c18', 0, { cap: [3, 2], w: .6, sz: [2, 1], tier: 1 });
  cl('mbelt', 'Cinto MOLLE', 'belt', '#4f5a3a', 0, { cap: [4, 2], w: .8, sz: [2, 1], tier: 3 });
  if (K.buildPools) K.buildPools();

  // ---------- slot de mãos ----------
  K.SLOTS.push('hands'); K.SLOTN.hands = 'Mãos (U usa · J guarda)';
  const bCan = K.canEquip;
  K.canEquip = function (slot, it) { if (slot === 'hands') { const c = def(it.id).cat; return c !== 'gun' && c !== 'melee'; } return bCan(slot, it); };
  K.opt = K.opt || {}; try { K.opt.handsOnly = localStorage.getItem('kz_handsonly') === '1'; } catch (e) { }
  const holdable = it => { const c = def(it.id).cat; return c !== 'gun' && c !== 'melee'; };
  G.holdItem = function (it) {
    const P = G.P; if (!holdable(it)) { G.msg('Armas vão nos espaços de arma (1/2/3).', '#a89968'); return; }
    if (P.eq.hands === it) return;
    const old = P.eq.hands; G.detach(it); P.eq.hands = it;
    if (old) { if (!K.addToInv(P, old)) G.dropItem(old); }
    G.msg(def(it.id).name + ' nas mãos.', '#d8c898'); if (K.Audio) K.Audio.pick(); if (K.UI) K.UI.refresh();
  };
  G.stowHands = function () {
    const P = G.P, it = P.eq.hands; if (!it) { G.msg('Mãos vazias.', '#a89968'); return; }
    P.eq.hands = null; if (!K.addToInv(P, it)) { G.dropItem(it); G.msg('Sem espaço: largou no chão.', '#a89968'); } else G.msg('Guardou ' + def(it.id).name + '.', '#a89968');
    if (K.UI) K.UI.refresh();
  };
  const USE_CATS = ['food', 'med', 'kit', 'throw', 'tool'];
  const bAct = G.itemActions;
  G.itemActions = function (it, loc) {
    const P = G.P; let A = bAct(it, loc), d = def(it.id); const inHands = P.eq.hands === it;
    if (inHands) { A = A.filter(a => !/^Desequipar/.test(a.l)); A.unshift({ l: 'Guardar no inventário (J)', fn: () => G.stowHands() }); }
    else if (holdable(it)) {
      const mine = { l: 'Pegar na mão', fn: () => G.holdItem(it) };
      if (K.opt.handsOnly && USE_CATS.indexOf(d.cat) >= 0 && loc !== 'slot') A = [mine].concat(A.filter(a => /^(Soltar|Pegar|Dividir)/.test(a.l)));
      else { const k = A.findIndex(a => /^(Soltar|Pegar)/.test(a.l)); A.splice(k < 0 ? A.length : k, 0, mine); }
    }
    return A;
  };
  // U = usar o que está nas mãos
  const bKey = G.key;
  G.key = function (code) {
    if (G.running && G.P.alive && K.UI && !K.UI.blocking() && (code === 'KeyU' || code === 'KeyJ')) {
      if (code === 'KeyJ') { G.stowHands(); return; }
      const it = G.P.eq.hands; if (!it) { G.msg('Mãos vazias. Pegue um item (botão direito no inventário).', '#a89968'); return; }
      const A = G.itemActions(it, 'slot').filter(a => !/^(Guardar|Soltar|Dividir|Remover)/.test(a.l));
      if (A.length) { A[0].fn(); if (K.UI) K.UI.refresh(); } else G.msg('Nada a fazer com ' + def(it.id).name + '.', '#a89968');
      return;
    }
    return bKey(code);
  };
  // inventário cheio: o item vai para as mãos
  const bPick = G.pickup;
  G.pickup = function (g) {
    bPick(g); const P = G.P;
    if (G.gi.indexOf(g) >= 0 && !P.eq.hands && holdable(g.it)) { G.gi.splice(G.gi.indexOf(g), 1); P.eq.hands = g.it; G.msg('Inventário cheio: ' + def(g.it.id).name + ' nas mãos.', '#d8c898'); if (K.UI) K.UI.refresh(); }
  };

  // HUD das mãos
  const hud = document.createElement('div'); hud.className = 'handhud'; hud.style.display = 'none';
  let hudKey = '';
  function updHud() {
    if (!hud.parentNode) { const u = document.getElementById('ui'); if (!u) return; u.appendChild(hud); }
    const it = G.P && G.P.eq && G.P.eq.hands, key = it ? it.u + ':' + it.q + ':' + (it.ml || 0) : '';
    if (key === hudKey) return; hudKey = key;
    if (!it) { hud.style.display = 'none'; return; }
    const d = def(it.id); hud.style.display = 'flex';
    hud.innerHTML = '<img src="' + K.S.icon(d, 0) + '"><div><b>' + d.name + (d.stack > 1 && it.q > 1 ? ' ×' + it.q : '') + '</b><br><i>[U] usar · [J] guardar</i></div>';
  }

  // ---------- armadura com durabilidade ----------
  G.armor = function (head) {
    const P = G.P; let a = 0;
    for (const sl of ['jacket', 'vest', 'pants', 'feet', 'gloves', 'shirt']) { const it = P.eq[sl]; if (it) a += (def(it.id).armor || 0) * (.3 + .7 * (it.cond == null ? 1 : it.cond)); }
    if (head) { if (P.eq.head) a += (def(P.eq.head.id).armor || 0) * (.3 + .7 * (P.eq.head.cond == null ? 1 : P.eq.head.cond)); if (P.eq.face) a += (def(P.eq.face.id).armor || 0) * .6; }
    return Math.min(.8, a);
  };
  const NOWEAR = /fome|sede|frio|radia|veneno|sangr|infec|c[óo]lera|salm|queda|afog|hipot|insol|queim|g[áa]s|overdose|doen/i;
  const bHurt = G.hurtP;
  G.hurtP = function (dmg, cause, o) {
    if (dmg >= 2 && !NOWEAR.test(cause || '')) {
      const P = G.P, wear = Math.min(.12, dmg * .0035);
      for (const sl of ['vest', 'jacket', 'shirt', 'pants', 'head', 'feet', 'gloves', 'face']) {
        const it = P.eq[sl]; if (!it) continue; const d = def(it.id); if (!d.armor && !(d.ins > 1 && sl !== 'face')) continue;
        if (sl === 'head' && !(o && o.zone === 'head') && rnd() < .6) continue;
        const was = it.cond == null ? 1 : it.cond; it.cond = Math.max(.04, was - wear * (d.armor ? 1 : .4));
        if (was > .25 && it.cond <= .25 && d.armor > .1) G.msg(d.name + ' está muito danificado!', '#d9722e');
      }
    }
    return bHurt.apply(G, arguments);
  };

  // ---------- cheiro: sangue e carne crua atraem zumbis ----------
  let smellT = 4;
  const bUpd = G.update;
  G.update = function (dt) {
    bUpd(dt); if (!G.running) return; updHud();
    const P = G.P; if (!P.alive || G.online && false) return;
    smellT -= dt; if (smellT > 0) return; smellT = 4;
    let r = 0; if (P.bleed > 0) r += 5 + P.bleed * 3;
    if (K.findItem(P, i => def(i.id).raw)) r += 5;
    if (P.dirt > 70) r += 3; if (P.wet > 60) r *= .6;
    if (P.stance === 1 || P.stance === 2) r *= .8;
    if (r >= 5) G.noise(P.x, P.y, Math.min(24, r), 'smell');
    // carne podre / cadáveres antigos também fedem
    for (const c of G.corp) if (c.dead && c.t < 500 && Math.hypot(c.x - P.x, c.y - P.y) < 30 && rnd() < .3) { G.noise(c.x, c.y, 9, 'smell'); break; }
  };

  // ---------- opção no menu: exigir item nas mãos ----------
  const css = document.createElement('style');
  css.textContent = '.handhud{position:absolute;right:14px;bottom:80px;display:flex;gap:8px;align-items:center;background:rgba(18,14,8,.8);border:1px solid #d8c898;padding:4px 8px;color:#d8c898;font-size:12px;pointer-events:none}.handhud img{max-width:46px;max-height:34px;image-rendering:pixelated}.handhud i{opacity:.65;font-size:10px}.s-hands{grid-column:1/-1;height:58px}';
  document.head.appendChild(css);
  window.addEventListener('load', () => {
    const bm = K.UI.menu;
    K.UI.menu = function () {
      bm.apply(K.UI, arguments); const m = document.querySelector('#ui .menu') || document.getElementById('menu'); if (!m) return;
      const box = document.createElement('div'); box.className = 'opts';
      box.innerHTML = '<label><input type="checkbox" id="opt-hands" ' + (K.opt.handsOnly ? 'checked' : '') + '> Só usar itens que estão nas mãos (hardcore: pegue o item na mão antes de comer/curar)</label>';
      m.insertBefore(box, m.querySelector('.help2') || null);
      box.querySelector('input').onchange = e => { K.opt.handsOnly = e.target.checked; try { localStorage.setItem('kz_handsonly', e.target.checked ? '1' : '0'); } catch (x) { } };
    };
  });
})(window.KZ);
