'use strict';
// v9: acabamento "2D com cara de 3D" (Project Zomboid / TheoTown): volume, luz de cima-esquerda, contorno, sombra elíptica
(function (K) {
  const S = K.S;
  const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
  const [cA, xA] = mkc(64, 72), [cB, xB] = mkc(64, 72), [cC, xC] = mkc(64, 72);
  let gL = null, gV = null;
  function grads() {
    gL = xA.createLinearGradient(22, 0, 42, 0); gL.addColorStop(0, 'rgba(255,238,200,.16)'); gL.addColorStop(.5, 'rgba(0,0,0,0)'); gL.addColorStop(1, 'rgba(14,8,30,.3)');
    gV = xA.createLinearGradient(0, 14, 0, 58); gV.addColorStop(0, 'rgba(255,255,255,.1)'); gV.addColorStop(.55, 'rgba(0,0,0,0)'); gV.addColorStop(1, 'rgba(0,0,0,.22)');
  }
  // sombra elíptica de pixel (direção do sol: para baixo-direita)
  S.shadow = function (x, sx, sy, rw, rh) {
    for (let dy = -rh; dy <= rh; dy++) { const w = Math.round(rw * Math.sqrt(Math.max(0, 1 - (dy * dy) / ((rh + .6) * (rh + .6))))); if (w <= 0) continue; x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(sx - w + 1, sy + dy, w * 2, 1); }
    const r2 = Math.max(1, rh - 1); for (let dy = -r2; dy <= r2; dy++) { const w = Math.round((rw - 2) * Math.sqrt(Math.max(0, 1 - (dy * dy) / ((r2 + .6) * (r2 + .6))))); if (w <= 0) continue; x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(sx - w + 2, sy + dy, w * 2, 1); }
  };
  // pós-processa uma figura desenhada em cA (âncora 32,56) e desenha em x
  S.post = function (x, ox, oy, o) {
    o = o || {}; if (!gL) grads();
    // volume
    xA.globalCompositeOperation = 'source-atop'; xA.fillStyle = gL; xA.fillRect(0, 0, 64, 72); xA.fillStyle = gV; xA.fillRect(0, 0, 64, 72);
    if (o.zombie) { xA.fillStyle = 'rgba(70,100,40,.13)'; xA.fillRect(0, 0, 64, 72); }
    // brilho de borda (cima-esquerda) e sombra de borda (baixo-direita)
    xB.globalCompositeOperation = 'source-over'; xB.clearRect(0, 0, 64, 72); xB.drawImage(cA, 0, 0); xB.globalCompositeOperation = 'destination-out'; xB.drawImage(cA, 1, 1);
    xB.globalCompositeOperation = 'source-in'; xB.fillStyle = 'rgba(255,244,214,.34)'; xB.fillRect(0, 0, 64, 72);
    xC.globalCompositeOperation = 'source-over'; xC.clearRect(0, 0, 64, 72); xC.drawImage(cA, 0, 0); xC.globalCompositeOperation = 'destination-out'; xC.drawImage(cA, -1, -1);
    xC.globalCompositeOperation = 'source-in'; xC.fillStyle = 'rgba(10,6,24,.3)'; xC.fillRect(0, 0, 64, 72);
    xA.globalCompositeOperation = 'source-over'; xA.drawImage(cB, 0, 0); xA.drawImage(cC, 0, 0);
    // contorno escuro
    xB.globalCompositeOperation = 'source-over'; xB.clearRect(0, 0, 64, 72); xB.drawImage(cA, 0, 0); xB.globalCompositeOperation = 'source-in'; xB.fillStyle = '#100c08'; xB.fillRect(0, 0, 64, 72); xB.globalCompositeOperation = 'source-over';
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) x.drawImage(cB, ox + dx, oy + dy);
    x.drawImage(cA, ox, oy);
  };
  S.person = function (x, sx, sy, o) {
    const bob = o.moving && !o.dead && (o.stance || 0) !== 2 ? ((o.frame | 0) % 2) : 0;
    S.shadow(x, sx, sy, o.dead || o.stance === 2 ? 9 : 6, o.dead || o.stance === 2 ? 3 : 2);
    xA.globalCompositeOperation = 'source-over'; xA.clearRect(0, 0, 64, 72); S.person0(xA, 32, 56, Object.assign({}, o, { ns: 1 }));
    S.post(x, sx - 32, sy - 56 - bob, o);
  };
  // animais: renderiza em cA e pós-processa (render.js chama S.animalPost)
  S.withFig = function (x, sx, sy, drawFn, opt) { xA.globalCompositeOperation = 'source-over'; xA.clearRect(0, 0, 64, 72); drawFn(xA, 32, 56); S.post(x, sx - 32, sy - 56, opt); };
})(window.KZ);
