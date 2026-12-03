'use strict';
(function (K) {
  const G = K.G, inp = K.inp;
  K.startGame = function (mapId, cont) {
    K.Audio.init(); K.UI.loading(true);
    setTimeout(() => {
      try {
        const saved = cont ? K.Save.load(mapId) : null;
        G.start(mapId, K.cfg.opt, saved); if (!saved) { const o = K.cfg.opt; if (o.skin && o.skin !== 'random') G.P.skin = o.skin; if (o.hair && o.hair !== 'random') G.P.hair = o.hair; } K.UI.hideMenu(); K.R.resize();
      } catch (e) { console.error(e); alert('Erro ao gerar o mundo: ' + e.message); }
      K.UI.loading(false);
    }, 60);
  };
  addEventListener('load', () => {
    const cv = document.getElementById('game');
    K.R.init(cv); K.UI.init();
    addEventListener('keydown', e => {
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.code === 'Tab' || e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
      if (K.UI.menuOpen) return;
      if (K.UI.keydown(e.code)) return;
      if (!e.repeat) G.key(e.code);
      inp.keys[e.code] = true;
    });
    addEventListener('keyup', e => { inp.keys[e.code] = false; });
    addEventListener('blur', () => { inp.keys = {}; inp.down = [false, false, false]; });
    cv.addEventListener('mousemove', e => { inp.mx = e.clientX; inp.my = e.clientY; });
    addEventListener('mousemove', e => { inp.mx = e.clientX; inp.my = e.clientY; });
    addEventListener('mousedown', e => { if (e.target !== cv && !(e.target.closest && e.target.closest('.hud'))) return; inp.mx = e.clientX; inp.my = e.clientY; inp.down[e.button] = true; inp.click[e.button] = true; });
    addEventListener('mouseup', e => { if (inp.down[e.button]) inp.up[e.button] = true; inp.down[e.button] = false; });
    cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('wheel', e => { if (K.UI.blocking()) return; K.cfg.zoom = Math.max(2, Math.min(4, K.cfg.zoom + (e.deltaY < 0 ? 1 : -1))); K.R.resize(); }, { passive: true });
    let last = performance.now(), acc = 0;
    function loop(now) {
      const dt = Math.min(.1, (now - last) / 1000); last = now;
      if (G.running && !K.UI.menuOpen) {
        acc += dt; let n = 0; while (acc >= 1 / 60 && n < 4) { G.update(1 / 60); acc -= 1 / 60; n++; } if (n === 4) acc = 0;
        K.UI.update(dt); K.Audio.update();
      } else if (!G.running) { /* menu */ }
      if (G.running) K.R.frame(dt);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  });
})(window.KZ);
