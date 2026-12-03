'use strict';
// v9: modo online (PeerJS) — jogadores se veem, PvP, chat e voz por proximidade
// Modelo: mesmo mapa (semente igual) e mesma hora; cada cliente simula os próprios zumbis/loot. Sincroniza avatares, tiros/explosões (ruído), dano PvP, mortes e chat.
(function (K) {
  const G = K.G, I = K.ITEMS, rnd = Math.random;
  const VER = 1, N = K.net = { on: false, host: false, peer: null, conns: new Map(), players: new Map(), me: null, code: '', name: 'Sobrevivente', status: '', mic: null, ptt: false, calls: new Map(), ac: null, applying: false, log: [] };
  const code5 = () => { const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 5; i++) s += a[(Math.random() * a.length) | 0]; return s; };
  const setStatus = t => { N.status = t; const e = document.getElementById('net-status'); if (e) e.textContent = t; hudUpdate(); };

  // ---------- rede ----------
  const sendAll = (m, except) => { for (const [pid, c] of N.conns) if (pid !== except && c.open) { try { c.send(m); } catch (e) { } } };
  const sendHost = m => { for (const c of N.conns.values()) if (c.open) { try { c.send(m); } catch (e) { } } };
  const emit = m => { if (!N.on) return; sendAll(m); };       // host: todos; convidado: só o host (conns tem só o host)
  function recv(from, m, conn) {
    if (!m || typeof m !== 'object') return;
    if (N.host && m.t !== 'hello') { if (m.p && m.p !== from) m.p = from; sendAll(m, from); }   // relay
    switch (m.t) {
      case 'hello': return hostHello(conn, m);
      case 'welcome': return guestWelcome(m);
      case 'join': return addPlayer(m.pid, m.name, m.look);
      case 'leave': return dropPlayer(m.pid, true);
      case 's': return onState(m);
      case 'look': { const p = N.players.get(m.p); if (p) { p.look = m.look; if (p.a) p.a.look = m.look; } return; }
      case 'chat': return chatAdd(m.name, m.text, m.p);
      case 'n': { N.applying = true; try { G.noise(m.x, m.y, m.r, m.src); } finally { N.applying = false; } if (m.src === 'shot') { const p = N.players.get(m.p); if (p && p.a) p.a.fc = .5; if (K.Audio && Math.hypot(m.x - G.P.x, m.y - G.P.y) < 45) K.Audio.shot('ar', null, false); } return; }
      case 'hit': if (m.to === N.me) return takeHit(m); return;
      case 'die': return onDie(m);
      case 'full': setStatus(m.why || 'Sala indisponível.'); return;
    }
  }
  function mkConn(conn) {
    conn.on('data', m => recv(conn._pid || conn.peer, m, conn));
    conn.on('close', () => { if (N.host) { dropPlayer(conn.peer, true); N.conns.delete(conn.peer); sendAll({ t: 'leave', pid: conn.peer }); } else { chatAdd('Sistema', 'Conexão com o anfitrião encerrada.'); N.on = false; hudUpdate(); } });
    conn.on('error', () => { });
  }
  function hostHello(conn, m) {
    if (m.ver !== VER) { conn.send({ t: 'full', why: 'Versão diferente do jogo.' }); setTimeout(() => { try { conn.close(); } catch (e) { } }, 300); return; }
    if (N.players.size >= 8) { conn.send({ t: 'full', why: 'Sala cheia (8).' }); return; }
    conn._pid = conn.peer; N.conns.set(conn.peer, conn);
    conn.send({ t: 'welcome', map: G.map.id, T: G.T.tot, host: N.me, peers: [...N.players.values()].map(p => ({ pid: p.pid, name: p.name, look: p.look })) });
    addPlayer(conn.peer, m.name, m.look); sendAll({ t: 'join', pid: conn.peer, name: m.name, look: m.look }, conn.peer);
    callPeer(conn.peer);
  }
  function guestWelcome(m) {
    N.hostPid = m.host; K.netNext = { host: false, map: m.map, T: m.T, peers: m.peers };
    K.startGame(m.map, false);
  }
  function onState(m) {
    const p = N.players.get(m.p); if (!p) return; const a = p.a; if (!a) return;
    a.nx = m.x; a.ny = m.y; a.face = m.a; a.hp = m.hp; a.talk = m.v; a.fl = m.fl; a.drv = m.d;
    if (m.sk != null) a.sk = m.sk;
  }
  function takeHit(m) {
    const P = G.P; if (!P.alive) return; G.lastKiller = m.name; G.hurtP(m.dmg, 'Morto por ' + m.name, { bullet: !!m.gun, bleedCh: .45 });
  }
  function onDie(m) {
    const p = N.players.get(m.p); const name = p ? p.name : '?';
    chatAdd('☠', name + (m.by ? ' foi morto por ' + m.by : ' morreu') + '.'); if (p && p.a) { G.corp.push({ x: p.a.x, y: p.a.y, t: 1500, look: p.a.look, dead: true, name, face: 0 }); const i = G.an.indexOf(p.a); if (i >= 0) G.an.splice(i, 1); p.a = null; }
  }
  function addPlayer(pid, name, look) {
    if (pid === N.me || N.players.has(pid)) { const p = N.players.get(pid); if (p) { p.name = name; p.look = look; } return; }
    const p = { pid, name: name || 'Jogador', look: look || {}, a: null }; N.players.set(pid, p); chatAdd('Sistema', p.name + ' entrou na sala.'); if (G.running) spawnAvatar(p); if (N.mic) callPeer(pid); hudUpdate();
  }
  function dropPlayer(pid, msg) {
    const p = N.players.get(pid); if (!p) return; if (p.a) { const i = G.an.indexOf(p.a); if (i >= 0) G.an.splice(i, 1); } N.players.delete(pid);
    const c = N.calls.get(pid); if (c) { try { c.close(); } catch (e) { } N.calls.delete(pid); } if (c && c._el) c._el.remove();
    if (msg) chatAdd('Sistema', p.name + ' saiu.'); hudUpdate();
  }
  function spawnAvatar(p) {
    if (p.a) return; const P = G.P, x = P.x + 1, y = P.y;
    p.a = { x, y, nx: x, ny: y, sp: 'bot', remote: p.pid, hp: 100, max: 100, state: 'bot', st: 0, tx: x, ty: y, face: 0, frame: 0, dead: false, spRef: { alive: true, cd: 0 }, cd: 0, moving: false, hurt: false, name: p.name, dis: 'player', look: p.look, fc: 0, bag: [], gd: null };
    G.an.push(p.a);
  }

  // ---------- início de partida ----------
  const bStart = G.start;
  G.start = function (mapId) {
    const nx = K.netNext; K.netNext = null; G.online = !!nx;
    if (nx && nx.host === false && nx.T != null) { /* hora ajustada após o start */ }
    bStart.apply(G, arguments);
    if (!nx) { if (N.on) leave(true); showHud(false); return; }
    if (nx.T != null) G.T.tot = nx.T;
    N.me = N.peer.id;
    N.players.set(N.me, { pid: N.me, name: N.name, look: G.look(G.P), a: null });
    if (nx.peers) for (const q of nx.peers) addPlayer(q.pid, q.name, q.look);
    if (nx.host === false) { const hp = N.hostPid; if (hp && !N.players.has(hp)) { /* host já na lista de peers */ } }
    N.on = true; showHud(true); spawnAll(); initVoice().then(() => { for (const p of N.players.values()) if (p.pid !== N.me) callPeer(p.pid); });
    chatAdd('Sistema', N.host ? 'Sala ' + N.code + ' criada. Compartilhe o código.' : 'Você entrou na sala. [Enter] chat · segure [V] para falar.');
    // posição inicial dispersa
    const P = G.P; P.x += (rnd() - .5) * 6; P.y += (rnd() - .5) * 6; G.msg('ONLINE: jogadores veem uns aos outros e podem lutar (PvP). Zumbis e loot são locais.', '#8ac0e0');
  };
  function spawnAll() { for (const p of N.players.values()) if (p.pid !== N.me) spawnAvatar(p); }

  // STUN + TURN públicos (necessário quando os jogadores estão em redes diferentes / atrás de NAT)
  // TURN próprio (opcional): formato  turn:host:porta | usuario | senha   (salvo no navegador). Os TURN públicos grátis antigos não respondem mais.
  const getTurn = () => { try { const q = new URLSearchParams(location.search).get('turn'); const raw = q || localStorage.getItem('kz_turn') || ''; const [u, n, c] = raw.split('|').map(x => (x || '').trim()); return u ? { urls: u.split(',').map(x => x.trim()), username: n, credential: c } : null; } catch (e) { return null; } };
  const mkIce = () => { const l = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }, { urls: 'stun:global.stun.twilio.com:3478' }]; const t = getTurn(); if (t) l.push(t); return { iceServers: l, iceCandidatePoolSize: 2 }; };
  async function netTest(out) {
    const say = t => out(t); const lines = [];
    const push = t => { lines.push(t); say(lines.join(' · ')); };
    try { const r = await fetch('https://0.peerjs.com/peerjs/id', { cache: 'no-store' }); push('Servidor de sala: ' + (r.ok ? 'OK' : 'erro ' + r.status)); } catch (e) { push('Servidor de sala: BLOQUEADO'); }
    const probe = async s => { const pc = new RTCPeerConnection({ iceServers: [s] }), ty = new Set(); pc.onicecandidate = e => { const m = e.candidate && / typ (\w+)/.exec(e.candidate.candidate); if (m) ty.add(m[1]); }; pc.createDataChannel('x'); await pc.setLocalDescription(await pc.createOffer()); await new Promise(r => { const t = setTimeout(r, 6000); pc.onicegatheringstatechange = () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); r(); } }; }); pc.close(); return ty; };
    try { const t = await probe({ urls: 'stun:stun.l.google.com:19302' }); push('STUN (descobrir IP público): ' + (t.has('srflx') ? 'OK' : 'FALHOU — rede bloqueia UDP')); } catch (e) { push('STUN: erro'); }
    const tu = getTurn();
    if (tu) { try { const t = await probe(tu); push('Seu TURN: ' + (t.has('relay') ? 'OK (relé funcionando)' : 'NÃO respondeu — confira URL/usuário/senha')); } catch (e) { push('Seu TURN: erro'); } }
    else push('TURN: nenhum configurado (só funciona se as duas redes permitirem conexão direta)');
  }
  const netErr = e => ({ 'peer-unavailable': 'Sala não encontrada. Confira o código (e se o anfitrião ainda está com a sala aberta).', 'network': 'Sem acesso ao servidor de conexão. Verifique a internet/firewall.', 'server-error': 'Servidor de conexão indisponível. Tente de novo em instantes.', 'socket-error': 'Conexão com o servidor caiu. Tente de novo.', 'socket-closed': 'Conexão com o servidor fechou. Tente de novo.', 'browser-incompatible': 'Navegador sem suporte a WebRTC.', 'webrtc': 'Falha no WebRTC (rede bloqueou).' }[e.type] || ('Erro de rede: ' + e.type));
  function watchIce(conn, label) {
    const tryHook = () => { const pc = conn.peerConnection; if (!pc) return setTimeout(tryHook, 300); pc.addEventListener('iceconnectionstatechange', () => { const st = pc.iceConnectionState; if (st === 'failed') setStatus('A rede bloqueou a conexão direta e não há relé (TURN). Clique em "Testar rede" e configure um TURN próprio (grátis em metered.ca ou expressturn.com), ou tente outra rede (ex.: 4G).'); else if (st === 'checking') setStatus(label + ' (negociando rota...)'); else if (st === 'connected' || st === 'completed') setStatus('Conectado (sala ' + (N.code || '') + ').'); }); };
    tryHook();
  }
  function hostCreate() {
    if (typeof Peer === 'undefined') return setStatus('Sem biblioteca de rede (offline?).');
    leave(true); N.host = true; const attempt = n => {
      const code = code5(), peer = new Peer('kharnov-' + code, { config: mkIce(), debug: 1 }); N.peer = peer; setStatus('Criando sala...');
      peer.on('open', () => { N.code = code; N.me = peer.id; setStatus('Sala ' + code); K.netNext = { host: true, T: null, peers: [] }; K.startGame(document.getElementById('net-map').value, false); });
      peer.on('connection', conn => { watchIce(conn, 'Jogador entrando'); conn.on('open', () => { }); mkConn(conn); });
      peer.on('call', onCall);
      peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) { } });
      peer.on('error', e => { if (e.type === 'unavailable-id' && n < 6) { try { peer.destroy(); } catch (x) { } attempt(n + 1); return; } setStatus(netErr(e)); });
    }; attempt(0);
  }
  function guestJoin(code) {
    if (typeof Peer === 'undefined') return setStatus('Sem biblioteca de rede (offline?).');
    code = (code || '').trim().toUpperCase(); if (code.length < 4) return setStatus('Digite o código da sala.');
    leave(true); N.host = false; N.code = code; setStatus('Conectando ao servidor...');
    const peer = new Peer(undefined, { config: mkIce(), debug: 1 }); N.peer = peer; peer.on('call', onCall);
    peer.on('open', id => {
      N.me = id; setStatus('Procurando a sala ' + code + '...'); const conn = peer.connect('kharnov-' + code, { reliable: true }); N.hostConn = conn; let ok = false; watchIce(conn, 'Conectando');
      const to = setTimeout(() => { if (!ok) { setStatus('Sem resposta do anfitrião (30 s). Pode ser rede restritiva. Peça para recriar a sala ou tente outra rede.'); } }, 30000);
      conn.on('open', () => { ok = true; clearTimeout(to); conn._pid = conn.peer; N.conns.set(conn.peer, conn); N.hostPid = conn.peer; conn.send({ t: 'hello', ver: VER, name: N.name, look: previewLook() }); });
      mkConn(conn);
    });
    peer.on('error', e => setStatus(netErr(e)));
  }
  const previewLook = () => ({ skin: K.pick(rnd, K.C.skin), hair: '#2a1e18', shirt: '#e6e0d0', pants: '#3f5470', boots: '#2a1e18' });
  function leave(quiet) {
    try { for (const c of N.conns.values()) c.close(); } catch (e) { } try { if (N.peer) N.peer.destroy(); } catch (e) { }
    for (const c of N.calls.values()) { try { c.close(); } catch (e) { } if (c._el) c._el.remove(); }
    N.conns = new Map(); N.calls = new Map(); N.peer = null; N.on = false; N.host = false; G.online = false; if (G.an) G.an = G.an.filter(a => !a.remote); N.players = new Map(); if (!quiet) setStatus('Desconectado.');
  }

  // ---------- atualização ----------
  let sT = 0, lookT = 0;
  const bUpdate = G.update;
  G.update = function (dt) {
    bUpdate(dt); if (!N.on || !G.running) return; const P = G.P;
    for (const p of N.players.values()) if (p.pid !== N.me && p.a) {
      const a = p.a, ox = a.x, oy = a.y; const k = Math.min(1, dt * 11); a.x += (a.nx - a.x) * k; a.y += (a.ny - a.y) * k; a.fc = Math.max(0, a.fc - dt);
      const mv = Math.hypot(a.x - ox, a.y - oy); a.moving = mv > dt * .4; if (a.moving) a.frame += mv * 2.2; a.dead = false;
    }
    sT -= dt; lookT -= dt;
    if (sT <= 0) { sT = .1; emit({ t: 's', p: N.me, x: +P.x.toFixed(2), y: +P.y.toFixed(2), a: +P.aim.toFixed(2), hp: Math.round(P.hp), v: N.ptt ? 1 : 0, fl: P.floor || 0, d: P.drive ? 1 : 0 }); }
    if (lookT <= 0) { lookT = 6; const lk = G.look(P); emit({ t: 'look', p: N.me, look: lk }); const me = N.players.get(N.me); if (me) me.look = lk; }
    voiceGains(); hudTick(dt);
  };
  // alvo remoto: dano é enviado ao dono
  const bHit = G.hitTarget;
  G.hitTarget = function (e, dm, head, ang) {
    if (e && e.remote) {
      const tot = dm * (head ? 3.2 : 1) * .55; G.fxBlood(e.x, e.y, ang, head ? 7 : 3); if (K.Audio) K.Audio.thump();
      const w = G.weapon(); sendTo(e.remote, { t: 'hit', to: e.remote, dmg: tot, name: N.name, gun: !!(w && I[w.id] && I[w.id].cat === 'gun') });
      e.hp = Math.max(1, e.hp - tot * .5); return;
    }
    return bHit.apply(G, arguments);
  };
  const sendTo = (pid, m) => { if (N.host) { const c = N.conns.get(pid); if (c && c.open) c.send(m); } else sendHost(m); };
  const bKill = G.killA; G.killA = function (a) { if (a && a.remote) return; return bKill.apply(G, arguments); };
  const bDie = G.die;
  G.die = function (cause) { const was = G.P.alive; bDie.apply(G, arguments); if (N.on && was) { emit({ t: 'die', p: N.me, by: G.lastKiller || null }); chatAdd('☠', 'Você morreu. Volte ao menu para entrar de novo.'); } };
  const bNoise = G.noise;
  G.noise = function (x, y, r, src) {
    bNoise.apply(G, arguments);
    if (N.on && !N.applying && (src === 'shot' || src === 'boom') && Math.hypot(x - G.P.x, y - G.P.y) < 40) emit({ t: 'n', p: N.me, x: +x.toFixed(1), y: +y.toFixed(1), r, src });
  };
  const bDrawBot = K.drawBot;
  K.drawBot = function (ctx, sx, sy, a) {
    bDrawBot(ctx, sx, sy, a);
    if (a.remote) { ctx.fillStyle = '#6fc0e8'; ctx.fillRect(sx - 2, sy - 44, 4, 3); if (a.talk) { ctx.fillStyle = '#8ae070'; ctx.font = '8px monospace'; ctx.fillText('🎤', sx + 8, sy - 38); } }
  };

  // ---------- chat ----------
  let chatEl, logEl, inEl, stEl, hudEl;
  function chatAdd(name, text, pid) {
    const m = { n: name, t: text, at: Date.now() }; N.log.push(m); if (N.log.length > 60) N.log.shift(); renderLog();
  }
  function renderLog() { if (!logEl) return; const now = Date.now(), open = document.activeElement === inEl; logEl.innerHTML = N.log.filter(m => open || now - m.at < 14000).slice(-9).map(m => '<div><b style="color:' + (m.n === 'Sistema' ? '#c8a24a' : m.n === '☠' ? '#c04a3a' : '#8ac0e0') + '">' + esc(m.n) + ':</b> ' + esc(m.t) + '</div>').join(''); }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function sendChat() { const t = inEl.value.trim().slice(0, 200); inEl.value = ''; inEl.blur(); if (!t) return; chatAdd(N.name, t); emit({ t: 'chat', p: N.me, name: N.name, text: t }); }
  function showHud(on) {
    if (!hudEl) {
      hudEl = document.createElement('div'); hudEl.className = 'netui';
      hudEl.innerHTML = '<div class="nlog"></div><input class="nin" maxlength="200" placeholder="Enter = conversar"><div class="nst"></div>';
      document.getElementById('ui').appendChild(hudEl); logEl = hudEl.querySelector('.nlog'); inEl = hudEl.querySelector('.nin'); stEl = hudEl.querySelector('.nst');
      inEl.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') sendChat(); else if (e.key === 'Escape') { inEl.value = ''; inEl.blur(); } });
      inEl.addEventListener('blur', renderLog);
    }
    hudEl.style.display = on ? 'block' : 'none'; hudUpdate();
  }
  function hudUpdate() { if (!stEl) return; stEl.textContent = N.on ? 'ONLINE · sala ' + N.code + ' · ' + N.players.size + ' jogador(es) · [Enter] chat · segure [V] falar ' + (N.mic && N.mic._real ? '(mic ok)' : '(sem mic)') : ''; }
  let hdT = 0; function hudTick(dt) { hdT -= dt; if (hdT <= 0) { hdT = 1; renderLog(); hudUpdate(); } }
  const bKey = G.key;
  G.key = function (code) { if (code === 'Enter' && N.on && G.running && !K.UI.blocking()) { inEl.focus(); renderLog(); return; } return bKey(code); };

  // ---------- voz (proximidade) ----------
  async function initVoice() {
    if (N.mic) return; let st = null;
    try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); st._real = true; } catch (e) { }
    if (!st) { try { const ac = audioCtx(), d = ac.createMediaStreamDestination(); const o = ac.createOscillator(), g = ac.createGain(); g.gain.value = 0; o.connect(g); g.connect(d); o.start(); st = d.stream; } catch (e) { st = new MediaStream(); } }
    N.mic = st; if (st.getAudioTracks()[0]) st.getAudioTracks()[0].enabled = false; hudUpdate();
  }
  function audioCtx() { if (!N.ac) N.ac = new (window.AudioContext || window.webkitAudioContext)(); if (N.ac.state === 'suspended') N.ac.resume(); return N.ac; }
  function callPeer(pid) {
    if (!N.peer || !N.mic || N.calls.has(pid) || pid === N.me || N.me > pid) return;   // só o menor id liga
    try { const c = N.peer.call(pid, N.mic, { metadata: { from: N.me } }); wireCall(c, pid); } catch (e) { }
  }
  function onCall(call) { call.answer(N.mic || new MediaStream()); wireCall(call, call.peer); }
  function wireCall(call, pid) {
    N.calls.set(pid, call);
    call.on('stream', stream => {
      if (call._el) return; const el = document.createElement('audio'); el.srcObject = stream; el.muted = true; el.autoplay = true; el.style.display = 'none'; document.body.appendChild(el); call._el = el; el.play && el.play().catch(() => { });
      try { const ac = audioCtx(), src = ac.createMediaStreamSource(stream), g = ac.createGain(); g.gain.value = 0; src.connect(g); g.connect(ac.destination); call._g = g; } catch (e) { }
    });
    call.on('close', () => { if (call._el) call._el.remove(); N.calls.delete(pid); });
    call.on('error', () => { });
  }
  function voiceGains() {
    for (const [pid, c] of N.calls) { if (!c._g) continue; const p = N.players.get(pid); let v = .5; if (p && p.a) { const d = Math.hypot(p.a.x - G.P.x, p.a.y - G.P.y); v = Math.max(0, 1 - d / 45); v = v * v; } c._g.gain.setTargetAtTime(v * 1.4, N.ac.currentTime, .08); }
  }
  addEventListener('keydown', e => { if (e.code === 'KeyV' && !e.repeat && N.on && document.activeElement !== inEl && !(K.UI && K.UI.menuOpen)) { N.ptt = true; if (N.mic) { const t = N.mic.getAudioTracks()[0]; if (t) t.enabled = true; } audioCtx(); } });
  addEventListener('keyup', e => { if (e.code === 'KeyV') { N.ptt = false; if (N.mic) { const t = N.mic.getAudioTracks()[0]; if (t) t.enabled = false; } } });

  // ---------- menu ----------
  const css = document.createElement('style');
  css.textContent = '.netui{position:absolute;left:14px;bottom:150px;width:420px;display:none;z-index:20;pointer-events:none}.netui .nlog{font-size:13px;text-shadow:1px 1px 0 #000;color:#e8e0c8;line-height:1.35}.netui .nin{pointer-events:auto;width:100%;box-sizing:border-box;background:rgba(10,14,20,.8);border:1px solid #3a6a8a;color:#fff;padding:3px 6px;font:inherit;margin-top:3px}.netui .nst{font-size:10px;color:#8ac0e0;opacity:.85;margin-top:2px}.onl{margin:8px auto;max-width:760px;padding:8px 10px;border:1px solid #3a6a8a;background:rgba(14,22,32,.7);color:#cfe0ea;display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center}.onl input,.onl select{background:#111a22;color:#cfe0ea;border:1px solid #3a6a8a;padding:3px 5px;font:inherit}.onl small{width:100%;text-align:center;opacity:.75}';
  document.head.appendChild(css);
  window.addEventListener('load', () => {
    const bm = K.UI.menu;
    K.UI.menu = function (paused) {
      bm.apply(K.UI, arguments); const m = document.querySelector('#ui .menu'); if (!m) return;
      const box = document.createElement('div'); box.className = 'onl';
      box.innerHTML = '🌐 <b>ONLINE</b> Nome <input id="net-name" size="10" maxlength="14" value="' + esc(N.name) + '"> Mapa <select id="net-map">' + Object.keys(K.MAPS).map(id => '<option value="' + id + '">' + K.MAPS[id].name + '</option>').join('') + '</select> <button class="btn" id="net-host">Criar sala</button> · Código <input id="net-code" size="6" maxlength="6" style="text-transform:uppercase"> <button class="btn" id="net-join">Entrar</button> <button class="btn" id="net-test">Testar rede</button> <input id="net-turn" size="34" placeholder="TURN opcional: turn:host:443|usuario|senha" value="' + esc((localStorage.getItem('kz_turn') || '')) + '"><small id="net-status">' + esc(N.status || 'Sem servidor próprio: conexão direta entre jogadores (PeerJS). Até 8 jogadores, com chat e voz por proximidade.') + '</small>';
      const help = m.querySelector('.help2'); m.insertBefore(box, help || null);
      box.querySelector('#net-test').onclick = () => { try { localStorage.setItem('kz_turn', box.querySelector('#net-turn').value.trim()); } catch (e) { } setStatus('Testando...'); netTest(setStatus); };
      box.querySelector('#net-turn').onchange = e => { try { localStorage.setItem('kz_turn', e.target.value.trim()); } catch (x) { } };
      const nm = () => { N.name = (box.querySelector('#net-name').value || 'Sobrevivente').trim().slice(0, 14); };
      box.querySelector('#net-host').onclick = () => { nm(); try { localStorage.setItem('kz_turn', box.querySelector('#net-turn').value.trim()); } catch (e) { } hostCreate(); };
      box.querySelector('#net-join').onclick = () => { nm(); try { localStorage.setItem('kz_turn', box.querySelector('#net-turn').value.trim()); } catch (e) { } guestJoin(box.querySelector('#net-code').value); };
      const u = new URLSearchParams(location.search).get('sala'); if (u) box.querySelector('#net-code').value = u.toUpperCase();
    };
  });
})(window.KZ);
