'use strict';
// v9: modo Sandbox (painel de testes) + botão no menu
(function (K) {
  const G = K.G, I = K.ITEMS, rnd = Math.random;
  K.sbx = { god: true, needs: true, ammo: true, freeze: false, wx: null };
  const bStart = G.start, bUpdate = G.update, bKey = G.key;
  G.start = function () { G.sandbox = !!K.sandboxNext; K.sandboxNext = false; bStart.apply(G, arguments); if (G.sandbox) { G.msg('MODO SANDBOX — painel: tecla P. Progresso não é salvo.', '#8ac0e0'); showPanel(true); } else showPanel(false); };
  G.update = function (dt) {
    bUpdate(dt); if (!G.sandbox || !G.running) return; const P = G.P, s = K.sbx;
    if (s.god && P.alive) { P.hp = 100; P.blood = 5000; P.bleed = 0; P.fract = 0; P.infect = 0; P.pain = 0; P.faint = 0; }
    if (s.needs && P.alive) { P.food = 100; P.water = 100; P.temp = 37; P.wet = 0; P.sta = 100; P.cholera = 0; P.salm = 0; P.poison = 0; P.rad = 0; }
    if (s.ammo) { const w = G.weapon(); if (w && I[w.id].cat === 'gun') w.ammo = I[w.id].mag; }
    if (s.freeze) for (const z of G.zs) { z.sleep = true; z.state = 'idle'; z.path = null; }
    if (s.wx) Object.assign(G.wx, s.wx);
  };
  G.key = function (code) { if (code === 'KeyP' && G.running && G.sandbox) { const e = document.querySelector('.sbx'); if (e) e.style.display = e.style.display === 'none' ? 'block' : 'none'; return; } return bKey(code); };
  if (K.Save) { const bs = K.Save.save; K.Save.save = function () { if (G.sandbox) return; return bs.apply(K.Save, arguments); }; }

  const give = (id, q) => { const d = I[id]; if (!d) return; const it = K.item(id, q || 1); if (d.cat === 'gun') { it.ammo = d.mag; it.cond = 1; } if (!K.addToInv(G.P, it)) G.gi.push({ x: G.P.x, y: G.P.y, it, t: G.t }); if (d.cat === 'gun' && K.calId) { const a = K.item(K.calId(d.cal), Math.min(K.CAL[d.cal].st, 60)); if (!K.addToInv(G.P, a)) G.gi.push({ x: G.P.x, y: G.P.y, it: a, t: G.t }); } K.UI.refresh(); };
  let panel = null;
  function showPanel(on) {
    if (!panel) { panel = document.createElement('div'); panel.className = 'sbx'; document.getElementById('ui').appendChild(panel); }
    if (on) build(); panel.style.display = on ? 'block' : 'none';
  }
  function build() {
    const P = () => G.P, W = () => G.W; const h = [];
    const chk = (k, t) => '<label><input type="checkbox" data-k="' + k + '" ' + (K.sbx[k] ? 'checked' : '') + '> ' + t + '</label>';
    h.push('<div class="sh">SANDBOX <i>[P] esconde</i></div>', '<div class="sg">' + chk('god', 'Invencível') + chk('needs', 'Sem fome/sede/frio') + chk('ammo', 'Munição infinita') + chk('freeze', 'Congelar zumbis') + '</div>');
    h.push('<div class="sg">Hora <input type="range" id="sb-h" min="0" max="23.9" step=".1" value="12" style="width:110px"> <span id="sb-hv">12:00</span></div>');
    h.push('<div class="sg">Clima: ' + [['Limpo', 'clear'], ['Chuva', 'rain'], ['Tempestade', 'storm'], ['Neve', 'snow'], ['Neblina', 'fog'], ['Auto', 'auto']].map(c => '<button data-wx="' + c[1] + '">' + c[0] + '</button>').join('') + '</div>');
    const zt = ['walk', 'run', 'fat', 'scream', 'crawl', 'mil'];
    h.push('<div class="sg">Zumbi: <select id="sb-zt">' + zt.map(t => '<option>' + t + '</option>').join('') + '</select> ' + [1, 5, 20].map(n => '<button data-z="' + n + '">+' + n + '</button>').join('') + ' <button data-a="killz">Matar todos</button></div>');
    h.push('<div class="sg">Bot: <button data-b="bandit">Bandido</button><button data-b="neutral">Neutro</button><button data-b="friendly">Amigável</button> · Animal: <select id="sb-an">' + Object.keys(G.AT).filter(k => k !== 'bot').map(a => '<option>' + a + '</option>').join('') + '</select><button data-a="animal">+1</button></div>');
    h.push('<div class="sg">Item: <input id="sb-q" placeholder="buscar (ak, faca, tábua...)" style="width:150px"> <div id="sb-r" class="sr"></div></div>');
    h.push('<div class="sg">Teleporte: <select id="sb-tp"></select> <button data-a="tp">Ir</button></div>');
    h.push('<div class="sg"><button data-a="heal">Curar tudo</button><button data-a="mats">Materiais de construção</button><button data-a="kit">Kit completo</button><button data-a="map">Mapa</button><button data-a="clear">Limpar chão</button></div>');
    panel.innerHTML = h.join('');
    panel.querySelectorAll('input[data-k]').forEach(e => e.onchange = () => { K.sbx[e.dataset.k] = e.checked; });
    const hs = panel.querySelector('#sb-h'); hs.oninput = () => { const day = Math.floor(G.T.tot / 1440); G.T.tot = day * 1440 + hs.value * 60; panel.querySelector('#sb-hv').textContent = String(Math.floor(hs.value)).padStart(2, '0') + ':' + String(Math.floor((hs.value % 1) * 60)).padStart(2, '0'); };
    panel.querySelectorAll('[data-wx]').forEach(b => b.onclick = () => { const k = b.dataset.wx; const base = { type: k, rain: 0, snow: 0, storm: 0, fog: 0, sand: 0 }; if (k === 'auto') K.sbx.wx = null; else { if (k === 'rain') base.rain = .7; if (k === 'storm') { base.rain = 1; base.storm = 1; } if (k === 'snow') base.snow = .8; if (k === 'fog') base.fog = .8; K.sbx.wx = base; } });
    panel.querySelectorAll('[data-z]').forEach(b => b.onclick = () => G.dev.spawnZ(panel.querySelector('#sb-zt').value, +b.dataset.z, 7));
    panel.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { const P_ = G.P, a = G.spawnBot(P_.x + 4, P_.y + 1); a.dis = b.dataset.b; a.hostile = a.dis === 'bandit'; });
    panel.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
      const a = b.dataset.a, P_ = G.P, W_ = G.W;
      if (a === 'killz') { for (const z of G.zs.slice()) if (!z.dead) G.killZ(z); }
      else if (a === 'animal') { const sp = panel.querySelector('#sb-an').value, t = G.AT[sp], x = P_.x + 5, y = P_.y; G.an.push({ x, y, sp, hp: t.hp, max: t.hp, state: 'idle', st: 0, tx: x, ty: y, face: 0, frame: 0, dead: false, spRef: { alive: true, cd: 0 }, cd: 0, moving: false, hurt: false }); }
      else if (a === 'tp') { const l = W_.locs[+panel.querySelector('#sb-tp').value]; if (l) { P_.x = l.x + .5; P_.y = l.y + .5; } }
      else if (a === 'heal') { P_.hp = 100; P_.blood = 5000; P_.bleed = 0; P_.fract = 0; P_.food = P_.water = 100; P_.temp = 37; G.msg('Curado.', '#8a9a50'); }
      else if (a === 'mats') { for (const [id, n] of [['plank', 40], ['nails', 60], ['log', 8], ['stick', 30], ['rope', 6], ['rags', 20], ['sheet', 12], ['brick', 24], ['cement', 9], ['stone', 18], ['glass', 8], ['sandb', 18], ['wire', 10], ['scrap', 20], ['barbed', 6], ['plk', 2], ['plc', 1], ['lighter', 1]]) give(id, n); G.msg('Materiais adicionados.', '#8a9a50'); }
      else if (a === 'kit') { for (const id of ['bpschool', 'ak74', 'makarov', 'machete', 'bandage', 'bandage', 'bandage', 'tourn', 'antib', 'pain', 'saline', 'rodb', 'flash', 'lighter', 'jerky', 'soda', 'map']) give(id, 1); }
      else if (a === 'map') give('map', 1);
      else if (a === 'clear') G.gi.length = 0;
    });
    const sel = panel.querySelector('#sb-tp'); (G.W ? G.W.locs : []).forEach((l, i) => { const o = document.createElement('option'); o.value = i; o.textContent = l.name; sel.appendChild(o); });
    const q = panel.querySelector('#sb-q'), r = panel.querySelector('#sb-r');
    q.oninput = () => { const t = q.value.trim().toLowerCase(); r.innerHTML = ''; if (t.length < 2) return; let n = 0; for (const id in I) { const d = I[id]; if ((d.name || '').toLowerCase().indexOf(t) < 0 && id.indexOf(t) < 0) continue; const b = document.createElement('button'); b.textContent = d.name; b.onclick = () => { give(id, d.stack > 1 ? d.stack : 1); }; r.appendChild(b); if (++n >= 40) break; } };
  }
  const css = document.createElement('style');
  css.textContent = '.sbx{position:absolute;left:12px;top:70px;width:330px;background:rgba(14,18,24,.93);border:1px solid #3a6a8a;padding:8px 10px;color:#cfe0ea;font-size:12px;z-index:25;max-height:78vh;overflow:auto}.sbx .sh{font-size:15px;letter-spacing:2px;color:#8ac0e0;margin-bottom:5px}.sbx .sh i{font-size:10px;opacity:.7;letter-spacing:0}.sbx .sg{margin:5px 0;display:flex;flex-wrap:wrap;gap:4px;align-items:center}.sbx label{margin-right:6px}.sbx button{background:#22323f;color:#cfe0ea;border:1px solid #3a6a8a;padding:2px 6px;cursor:pointer;font:inherit}.sbx button:hover{background:#34506a}.sbx select,.sbx input[type=text],.sbx input:not([type]){background:#111a22;color:#cfe0ea;border:1px solid #3a6a8a;font:inherit}.sbx .sr{display:flex;flex-wrap:wrap;gap:3px;max-height:110px;overflow:auto;width:100%}';
  document.head.appendChild(css);
  // botão no menu
  window.addEventListener('load', () => {
    const bm = K.UI.menu;
    K.UI.menu = function (paused) {
      bm.apply(K.UI, arguments); const m = document.querySelector('#ui .menu') || document.getElementById('menu') || document.querySelector('[id*=menu]'); if (!m) return;
      const box = document.createElement('div'); box.className = 'opts'; box.innerHTML = 'Sandbox: <select id="sbx-map">' + Object.keys(K.MAPS).map(id => '<option value="' + id + '">' + K.MAPS[id].name + '</option>').join('') + '</select> <button class="btn" id="sbx-go">🧪 Iniciar Sandbox</button>';
      const helpEl = m.querySelector('.help2'); m.insertBefore(box, helpEl || null);
      box.querySelector('#sbx-go').onclick = () => { K.sandboxNext = true; K.startGame(box.querySelector('#sbx-map').value, false); };
    };
  });
})(window.KZ);
