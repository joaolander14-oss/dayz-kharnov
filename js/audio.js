'use strict';
(function (K) {
  const A = K.Audio = {};
  let ac = null, master, nbuf, radioNode = null, amb = null, lastZ = 0;
  A.init = function () {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = ac.createGain(); master.gain.value = (K.cfg && K.cfg.vol != null ? K.cfg.vol : .7) * .6; master.connect(ac.destination);
    nbuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // ambiente: vento/chuva/fogo contínuos
    amb = {}; for (const k of ['wind', 'rain', 'fire']) {
      const s = ac.createBufferSource(); s.buffer = nbuf; s.loop = true; const f = ac.createBiquadFilter(); const g = ac.createGain(); g.gain.value = 0;
      f.type = k === 'rain' ? 'highpass' : 'lowpass'; f.frequency.value = k === 'rain' ? 2500 : k === 'fire' ? 900 : 300; s.connect(f); f.connect(g); g.connect(master); s.start(); amb[k] = g;
    }
  };
  A.vol = v => { if (master) master.gain.value = v * .6; };
  const vf = d => d == null ? 1 : Math.max(0, 1 - d / 140);
  function noise(dur, type, f0, f1, vol, delay, q) {
    if (!ac || vol <= 0.002) return; const t = ac.currentTime + (delay || 0);
    const s = ac.createBufferSource(); s.buffer = nbuf; s.playbackRate.value = .8 + Math.random() * .4;
    const f = ac.createBiquadFilter(); f.type = type || 'lowpass'; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1 || f0), t + dur); if (q) f.Q.value = q;
    const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + dur + .05);
  }
  function tone(freq, dur, type, vol, delay, f1) {
    if (!ac || vol <= 0.002) return; const t = ac.currentTime + (delay || 0); const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t); if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .05);
  }
  A.click = () => { tone(1400, .03, 'square', .05); };
  A.pick = () => { tone(500, .05, 'triangle', .08); tone(750, .06, 'triangle', .08, .04); };
  A.swish = () => noise(.18, 'bandpass', 900, 300, .25);
  A.thump = () => { tone(110, .12, 'sine', .35, 0, 50); noise(.08, 'lowpass', 400, 100, .2); };
  A.zhit = () => { noise(.1, 'lowpass', 600, 150, .35); tone(90, .1, 'sine', .25, 0, 50); };
  A.hurt = () => { tone(180, .22, 'sawtooth', .22, 0, 90); noise(.12, 'lowpass', 500, 120, .3); };
  A.cough = () => { for (let i = 0; i < 3; i++) noise(.08, 'bandpass', 700, 400, .18, i * .13, 2); };
  A.glass = () => { for (let i = 0; i < 7; i++) tone(2400 + Math.random() * 3000, .1, 'triangle', .07, i * .03); noise(.25, 'highpass', 4000, 2500, .15); };
  A.ric = () => { tone(2800, .25, 'sine', .08, 0, 900); };
  A.door = d => { noise(.25, 'lowpass', 500, 160, .35 * vf(d)); tone(70, .2, 'sawtooth', .1 * vf(d), 0, 50); };
  A.eat = drink => { if (drink) { for (let i = 0; i < 3; i++) noise(.1, 'bandpass', 600 + i * 120, 400, .18, i * .17, 3); } else { for (let i = 0; i < 4; i++) noise(.06, 'bandpass', 1500, 800, .2, i * .14, 1); } };
  A.reload = done => { if (done) { tone(300, .06, 'square', .12); tone(520, .05, 'square', .12, .08); noise(.05, 'highpass', 3000, 2000, .15, .1); } else { tone(240, .05, 'square', .1); noise(.08, 'highpass', 2500, 1500, .12, .06); } };
  A.step = (ter, run, crouch) => {
    const v = (run ? .22 : .12) * (crouch ? .4 : 1);
    if (ter === K.T.ROAD || ter === K.T.CONC || ter === K.T.PAVE || ter === K.T.TILE) noise(.06, 'bandpass', 1800, 900, v * 1.1, 0, 2);
    else if (ter === K.T.FLOOR) { noise(.07, 'lowpass', 800, 300, v); tone(130, .05, 'sine', v * .5); }
    else if (ter === K.T.SNOW) noise(.1, 'bandpass', 2200, 1000, v * .9, 0, 1);
    else if (ter <= 1) noise(.14, 'lowpass', 900, 400, v * 1.2);
    else noise(.08, 'lowpass', 1100, 400, v);
  };
  A.shot = (type, cal, supp, mode) => {
    const c = K.CAL[cal] || {}; const big = (c.dmg || 30) > 60, shg = type === 'shg', pis = type === 'pis';
    const base = supp ? .12 : (shg ? .8 : big ? .85 : pis ? .5 : .65);
    noise(supp ? .09 : (big ? .5 : shg ? .35 : .22), 'lowpass', supp ? 1800 : (big ? 2400 : 3200), supp ? 300 : 120, base);
    tone(supp ? 200 : big ? 70 : 110, supp ? .06 : .16, 'sine', base * .8, 0, 40);
    if (!supp) noise(.9, 'lowpass', 600, 120, .12, .08);
  };
  A.boom = d => { const v = vf(d); noise(1.4, 'lowpass', 900, 60, .9 * v); tone(60, .8, 'sine', .8 * v, 0, 28); noise(.6, 'lowpass', 300, 80, .5 * v, .15); };
  A.thunder = () => { noise(2.6, 'lowpass', 500, 70, .7); tone(48, 1.8, 'sine', .45, .1, 30); };
  A.zdie = big => { tone(big ? 90 : 140, .5, 'sawtooth', .22, 0, 40); noise(.3, 'lowpass', 400, 100, .15); };
  A.zgroan = (d, scream) => {
    if (!ac) return; const now = ac.currentTime; if (now - lastZ < .18) return; lastZ = now; const v = vf(d) * (scream ? 1 : .6);
    if (v <= 0) return;
    if (scream) { tone(520 + Math.random() * 120, .9, 'sawtooth', .28 * v, 0, 260); tone(1040, .8, 'square', .08 * v, 0, 500); }
    else { tone(90 + Math.random() * 40, .6, 'sawtooth', .16 * v, 0, 55 + Math.random() * 20); noise(.5, 'bandpass', 400, 250, .1 * v, 0, 3); }
  };
  A.scream = d => A.zgroan(d, true);
  A.alarm = d => { const v = vf(d) * .35; for (let i = 0; i < 6; i++) tone(i % 2 ? 900 : 700, .15, 'square', v, i * .17); };
  A.horn = () => { tone(311, .5, 'square', .25); tone(392, .5, 'square', .2); };
  A.die = () => { tone(220, 1.6, 'sawtooth', .35, 0, 40); noise(1.2, 'lowpass', 600, 60, .3); };
  A.radio = on => {
    if (!ac) return; if (!on) { if (radioNode) { try { radioNode.stop(); } catch (e) { } radioNode = null; } return; }
    if (radioNode) return; const s = ac.createBufferSource(); s.buffer = nbuf; s.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 2;
    const g = ac.createGain(); g.gain.value = .05; s.connect(f); f.connect(g); g.connect(master); s.start(); radioNode = s;
  };
  // chamado todo quadro: volume do ambiente
  A.update = function () {
    if (!ac || !amb || !K.G.running) return; const w = K.G.wx, P = K.G.P, now = ac.currentTime;
    amb.rain.gain.setTargetAtTime(P.inside ? w.rain * .04 : w.rain * .13, now, .4);
    amb.wind.gain.setTargetAtTime((.03 + w.storm * .12 + w.sand * .15 + w.snow * .05) * (P.inside ? .3 : 1), now, .5);
    let fd = 99; for (const f of K.G.fires) { if (f.flare) continue; const d = Math.hypot(f.x - P.x, f.y - P.y); if (d < fd) fd = d; }
    amb.fire.gain.setTargetAtTime(fd < 14 ? .07 * (1 - fd / 14) : 0, now, .3);
  };
})(window.KZ);
