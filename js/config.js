'use strict';
window.KZ = window.KZ || {};
(function (K) {
  K.VER = '1.0';
  K.rng = function (seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  };
  K.hash = function (x, y, s) {
    let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  K.noise = function (x, y, s) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = K.hash(xi, yi, s), b = K.hash(xi + 1, yi, s), c = K.hash(xi, yi + 1, s), d = K.hash(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  K.fbm = function (x, y, s, o) {
    o = o || 4; let v = 0, a = .5, f = 1, n = 0;
    for (let i = 0; i < o; i++) { v += a * K.noise(x * f, y * f, s + i * 17); n += a; a *= .5; f *= 2; }
    return v / n;
  };
  K.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  K.lerp = (a, b, t) => a + (b - a) * t;
  K.pick = (r, a) => a[Math.floor(r() * a.length)];
  K.wpick = function (r, list) {
    let t = 0; for (const e of list) t += e[1];
    let x = r() * t;
    for (const e of list) { x -= e[1]; if (x <= 0) return e[0]; }
    return list[list.length - 1][0];
  };
  K.hex = h => [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)];
  K.rgb = (r, g, b) => '#' + [r, g, b].map(v => { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join('');
  const sh = new Map();
  K.shade = function (h, f) {
    const key = h + '|' + Math.round(f * 50);
    let v = sh.get(key); if (v) return v;
    const c = K.hex(h); v = K.rgb(c[0] * f, c[1] * f, c[2] * f); sh.set(key, v); return v;
  };
  K.mix = function (a, b, t) {
    const x = K.hex(a), y = K.hex(b);
    return K.rgb(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t);
  };

  // ---- Paleta vintage (rampas de material) ----
  K.C = {
    grass: ['#3f4a26', '#55632f', '#6b7a3a', '#8a8f4a', '#a39a58'],
    snow: ['#8b9ea3', '#b9c4c4', '#dfe3dc'],
    conc: ['#2f2d2b', '#4b4843', '#6e6a64', '#8a8680'],
    brick: ['#5e3426', '#8c4a32', '#a85c3a'],
    tile: ['#6f2f2a', '#b3472f'],
    zinc: ['#41505a', '#5d7480'],
    wood: ['#4d3820', '#7a5a30', '#a07a45'],
    water: ['#3b6a78', '#4d8594', '#6fa4ae'],
    steel: ['#4a5258', '#7d868c', '#a3adb3', '#d0d8dc'],
    iron: ['#23272b', '#3a3f44', '#5a6168'],
    blued: ['#1f2630', '#2b3440', '#3d4a5a', '#566678'],
    copper: ['#7a4426', '#b0663a', '#d28a55'],
    brass: ['#8a6c26', '#c9a24a', '#e6c872'],
    rust: ['#5e3216', '#8a4a22', '#a65f2d', '#c07a3a'],
    glass: ['#6f9aa3', '#a8d0d6', '#cfe8ea'],
    rubber: ['#1c1c1e', '#2b2b2b', '#444446'],
    canvas: ['#3f4a2c', '#4f5a3a', '#636e48'],
    leather: ['#4a2c18', '#6a4228', '#8a5a34'],
    sand: ['#a88848', '#c4a468', '#d9be85', '#ecd8a6'],
    pine: ['#243a26', '#2e4a2e', '#3e5e36'],
    birch: ['#e0ddcc', '#8a9a50', '#b8bc78'],
    jungle: ['#1f5a30', '#2e7a3a', '#4aa04a', '#6ac060'],
    palm: ['#4a7a2a', '#5a8a3a'],
    redf: ['#6a2e1a', '#8a4a2a', '#a8643a'],
    mud: ['#3a2c1c', '#4a3a28'],
    rockg: ['#6a6a70', '#8a8a8e', '#a8a8ac'],
    fire: ['#d06020', '#f0a030', '#f0d060', '#fff0b0'],
    skin: ['#f0c8a0', '#d9a577', '#b07a52', '#7d5236', '#4f321f'],
    blood: ['#6e1414', '#a02020'],
    paper: ['#b8a070', '#c9b88a', '#d8c898'],
    ink: '#1a1e2a', stamp: '#a02a24',
    olive: '#5a6040', khaki: '#a89968', jeans: '#3f5470', redold: '#8e3b30'
  };

  K.PALS = {
    taiga: { grass: ['#4a5530', '#5c6836', '#71803f', '#8a8f4a'], dry: ['#6a6a3a', '#7a7a46', '#8a8a52'], sand: ['#a88848', '#c4a468', '#d9be85'], dirt: ['#4a3a28', '#5c4a34', '#6e5a40'] },
    tropic: { grass: ['#2e6a2e', '#3f8a38', '#55a042', '#7ab850'], dry: ['#8a8a3a', '#a09a48', '#b8ae58'], sand: ['#d9be85', '#e6d09a', '#ecd8a6'], dirt: ['#7a4a2a', '#8a5a34', '#a8643a'] },
    arctic: { grass: ['#5a6a4a', '#6a7a56', '#7a8a62', '#8a9a70'], dry: ['#6a6a4a', '#7a7a54', '#8a8a62'], sand: ['#8a8a78', '#a0a090', '#b0b0a0'], dirt: ['#4a4036', '#5a5044', '#6a6052'] },
    desert: { grass: ['#6a7a3a', '#7a8a46', '#8a9a54', '#9aaa62'], dry: ['#b8a060', '#c4a468', '#d0b478'], sand: ['#c4a468', '#d9be85', '#ecd8a6', '#a88848'], dirt: ['#8a6a3a', '#9a7a46', '#aa8a54'] },
    forest: { grass: ['#3f4a26', '#4a5a2e', '#5c6e38', '#6b7a3a'], dry: ['#6a6038', '#7a7040', '#8a8050'], sand: ['#a08a58', '#b09a68', '#c0aa78'], dirt: ['#3a2c1c', '#4a3a28', '#5c4a34'] }
  };

  // ---- Estilos de construção por mapa ----
  K.STYLES = {
    soviet: {
      walls: [{ c: '#c8b890', pat: 'panel' }, { c: '#8c4a32', pat: 'brick' }, { c: '#c89a8a', pat: 'plaster' }, { c: '#9a9a98', pat: 'panel' }, { c: '#8ab0c0', pat: 'plaster' }, { c: '#6a8a6a', pat: 'plaster' }],
      roofs: ['#41505a', '#5d7480', '#6f2f2a', '#4b4843'], snow: true
    },
    tropic: {
      walls: [{ c: '#d890a0', pat: 'plaster' }, { c: '#e0c060', pat: 'plaster' }, { c: '#6a9ac0', pat: 'plaster' }, { c: '#e0705a', pat: 'plaster' }, { c: '#e8dcc0', pat: 'plaster' }, { c: '#8aa890', pat: 'plaster' }, { c: '#b8b0a0', pat: 'panel' }],
      roofs: ['#b3472f', '#6f2f2a', '#8a8680', '#c06a3a'], snow: false
    },
    arctic: {
      walls: [{ c: '#6a4a30', pat: 'wood' }, { c: '#8a2a20', pat: 'wood' }, { c: '#a07a45', pat: 'wood' }, { c: '#d8d4c8', pat: 'wood' }, { c: '#7a8a98', pat: 'tin' }],
      roofs: ['#41505a', '#5d7480', '#8a2a20', '#4b4843'], snow: true
    },
    desert: {
      walls: [{ c: '#c9a878', pat: 'plaster' }, { c: '#e8dcc0', pat: 'plaster' }, { c: '#b8905a', pat: 'plaster' }, { c: '#c08a40', pat: 'plaster' }, { c: '#a88858', pat: 'stone' }],
      roofs: ['#c4a468', '#b8905a', '#a88848', '#d9be85'], snow: false
    },
    chern: {
      walls: [{ c: '#7a8a70', pat: 'panel' }, { c: '#9a9a98', pat: 'panel' }, { c: '#c8b890', pat: 'panel' }, { c: '#6a8a6a', pat: 'plaster' }, { c: '#8ab0c0', pat: 'panel' }],
      roofs: ['#4b4843', '#41505a', '#6e6a64'], snow: false
    }
  };

  // ---- Mapas (locais reais, posições em fração 0..1 do mapa) ----
  // [nome, tipo, fx, fy, tier, opções]
  K.MAPS = {
    moscow: {
      id: 'moscow', name: 'Moscou', country: 'Rússia', reg: 'R', seed: 1987, biome: 'taiga', pal: 'taiga', style: 'soviet',
      desc: 'Cidade de neve e aço. Kremlin, metrô, bunkers soviéticos. Frio constante.',
      diff: 'Frio — Hipotermia',
      temp: [-9, -1], snowGround: .55, wx: { clear: 3, cloud: 3, snow: 3, fog: 1 }, tint: [70, 100, 120, .08],
      trees: { kinds: [['pine', 7], ['birch', 3]], dens: .2 }, zvar: 'Congelado',
      fauna: [['wolf', 2], ['boar', 2], ['rabbit', 3], ['deer', 1]],
      river: [[0, .50], [.2, .56], [.4, .52], [.55, .58], [.75, .50], [1, .55]], riverW: 7,
      spawns: [[.50, .34, 'Estação Belorusskaya'], [.22, .52, 'Margem oeste do Moskva'], [.60, .62, 'Estação Kievskaya']],
      start: 8, rad: [],
      locs: [
        ['Kremlin', 'fortress', .46, .40, 4, { mat: 'redbrick' }],
        ['Praça Vermelha + São Basílio', 'landmark', .58, .40, 2, { shape: 'onion', h: 70 }],
        ['GUM (galeria)', 'mall', .58, .47, 2],
        ['Hotel Ucrânia', 'hotel', .36, .45, 2],
        ['Moscow-City', 'city', .17, .40, 3, { tall: 1 }],
        ['Estádio Luzhniki', 'stadium', .27, .62, 2],
        ['Parque Gorky', 'park', .40, .64, 1],
        ['Universidade Lomonosov', 'campus', .27, .78, 3],
        ['Cemitério Novodevichy', 'cemetery', .16, .64, 1],
        ['Cheremushki (Khrushchyovkas)', 'town', .52, .76, 1],
        ['Zona industrial ZIL', 'industrial', .66, .68, 2],
        ['Kolomenskoye', 'village', .80, .74, 1],
        ['Cais do Moskva', 'port', .72, .45, 2],
        ['Bunker Taganka', 'bunker', .68, .56, 4],
        ['Metrô Komsomolskaya', 'station', .66, .32, 3],
        ['Metrô Mayakovskaya', 'station', .40, .28, 3],
        ['Metrô Park Kultury', 'station', .46, .66, 3],
        ['VDNKh', 'compound', .76, .20, 2],
        ['Torre Ostankino', 'tower', .62, .14, 2],
        ['Aeroporto Sheremetyevo', 'airport', .26, .14, 3],
        ['Datchas do Podmoskovye', 'village', .88, .10, 1],
        ['Base Aérea Kubinka', 'military', .10, .86, 4],
        ['Datchas de Zhukovka', 'village', .88, .88, 1]
      ]
    },
    rio: {
      id: 'rio', name: 'Rio de Janeiro', country: 'Brasil', reg: 'B', seed: 1502, biome: 'tropic', pal: 'tropic', style: 'tropic',
      desc: 'Cidade maravilhosa em ruínas. Cristo, Maracanã, favelas verticais. Calor e chuva.',
      diff: 'Calor — Doenças tropicais',
      temp: [24, 38], snowGround: 0, wx: { clear: 4, cloud: 3, rain: 3, storm: 1 }, tint: [255, 170, 60, .07],
      trees: { kinds: [['jtree', 6], ['palm', 3], ['bush', 2]], dens: .3 }, zvar: 'Turista',
      fauna: [['boar', 2], ['rabbit', 3], ['deer', 1], ['wolf', 1]],
      river: [], riverW: 0, sea: { s: .88, e: .92 },
      spawns: [[.64, .86, 'Praia de Copacabana'], [.46, .86, 'Praia de Ipanema'], [.22, .86, 'Praia da Barra']],
      start: 9, rad: [],
      locs: [
        ['Cristo Redentor', 'landmark', .34, .40, 2, { shape: 'statue', h: 80 }],
        ['Pão de Açúcar', 'landmark', .80, .72, 2, { shape: 'peak', h: 90 }],
        ['Copacabana', 'city', .64, .76, 2],
        ['Ipanema', 'city', .46, .78, 2],
        ['Maracanã', 'stadium', .52, .50, 2],
        ['Lapa + Arcos', 'town', .60, .62, 1, { dense: 1 }],
        ['Santa Teresa', 'town', .44, .58, 1],
        ['Floresta da Tijuca', 'nature', .28, .26, 1, { jungle: 1 }],
        ['Rocinha', 'favela', .26, .68, 2],
        ['Cidade de Deus', 'town', .12, .50, 1, { dense: 1 }],
        ['Aeroporto do Galeão', 'airport', .78, .20, 3],
        ['Aeroporto Santos Dumont', 'airfield', .74, .52, 2],
        ['Porto Maravilha', 'port', .82, .38, 2],
        ['Central do Brasil', 'station', .66, .46, 2],
        ['Lagoa Rodrigo de Freitas', 'water', .40, .70, 0, { r: 12 }],
        ['Jardim Botânico', 'park', .38, .60, 1],
        ['Ponte Rio-Niterói', 'bridge', .84, .30, 1],
        ['Ilha Fiscal', 'island', .95, .52, 2],
        ['Fortaleza de Santa Cruz', 'fortress', .88, .82, 3, { small: 1 }],
        ['Base Aérea de Santa Cruz', 'military', .12, .84, 4],
        ['Autódromo de Jacarepaguá', 'track', .10, .66, 1],
        ['Barra da Tijuca', 'city', .22, .80, 2]
      ]
    },
    alaska: {
      id: 'alaska', name: 'Alasca', country: 'EUA', reg: 'U', seed: 1959, biome: 'arctic', pal: 'arctic', style: 'arctic',
      desc: 'Fronteira branca. Anchorage, Denali, oleoduto. -40 °C, ursos e nevascas.',
      diff: 'Frio extremo — Ursos',
      temp: [-38, -14], snowGround: .85, wx: { clear: 2, cloud: 3, snow: 4, fog: 1 }, tint: [160, 200, 230, .07],
      trees: { kinds: [['pine', 9], ['dead', 1]], dens: .12 }, zvar: 'Caçador',
      fauna: [['bear', 2], ['wolf', 3], ['deer', 3], ['rabbit', 2]],
      river: [[0, .52], [.25, .50], [.45, .54], [.70, .50], [1, .46]], riverW: 6, sea: { w: .05, s: .945 }, iceRiver: true,
      pipeline: [[.60, .09], [.58, .30], [.64, .50], [.72, .80]],
      spawns: [[.56, .86, 'Porto de Seward'], [.60, .70, 'Anchorage (porto)'], [.50, .56, 'Estrada Glenn']],
      start: 10, rad: [],
      locs: [
        ['Anchorage', 'city', .62, .62, 3],
        ['Aeroporto Ted Stevens', 'airport', .48, .70, 3],
        ['Base Elmendorf-Richardson', 'military', .82, .60, 4],
        ['Fairbanks', 'city', .55, .26, 3],
        ['Acampamento Denali', 'camp', .34, .14, 2, { mount: 1 }],
        ['Juneau', 'town', .86, .88, 2],
        ['Glaciar Mendenhall', 'nature', .88, .72, 1, { ice: 1 }],
        ['Prudhoe Bay', 'industrial', .60, .07, 3],
        ['Utqiaġvik', 'village', .14, .10, 1],
        ['Mina Kennecott (McCarthy)', 'mine', .88, .30, 2],
        ['Ônibus 142 (Stampede Trail)', 'cabin', .28, .42, 1, { bus: 1 }],
        ['Kodiak', 'island', .10, .88, 1],
        ['Nome', 'town', .08, .36, 1],
        ['Talkeetna', 'village', .46, .44, 1],
        ['Valdez (terminal)', 'port', .74, .84, 2],
        ['Seward', 'port', .56, .90, 1],
        ['HAARP (Gakona)', 'compound', .80, .40, 3],
        ['Fort Greely', 'military', .44, .10, 4],
        ['Cabana de caçador', 'cabin', .20, .62, 1]
      ]
    },
    cairo: {
      id: 'cairo', name: 'Cairo', country: 'Egito', reg: 'E', seed: 969, biome: 'desert', pal: 'desert', style: 'desert',
      desc: 'Mar de areia e pedra. Tahrir, pirâmides de Gizé, Nilo. Sede e insolação.',
      diff: 'Calor extremo — Sede',
      temp: [14, 46], snowGround: 0, wx: { clear: 6, cloud: 2, sand: 3 }, tint: [255, 200, 110, .1],
      trees: { kinds: [['palm', 5], ['cact', 3], ['bush', 2]], dens: .05 }, zvar: 'Mumificado',
      fauna: [['boar', 1], ['rabbit', 3], ['deer', 1], ['wolf', 2]],
      river: [[.48, 0], [.52, .3], [.48, .6], [.52, 1]], riverW: 12,
      spawns: [[.44, .72, 'Margem do Nilo'], [.60, .66, 'Estação Ramses (sul)'], [.40, .30, 'Margem oeste']],
      start: 9, rad: [],
      locs: [
        ['Praça Tahrir', 'city', .60, .50, 3],
        ['Museu Egípcio', 'museum', .64, .40, 3],
        ['Cidadela de Saladino', 'fortress', .76, .62, 2, { small: 1 }],
        ['Khan el-Khalili', 'town', .78, .46, 2, { dense: 1 }],
        ['Pirâmides de Gizé + Esfinge', 'pyramid', .20, .68, 3],
        ['Zamalek', 'island', .50, .46, 1],
        ['Aeroporto Internacional do Cairo', 'airport', .86, .16, 3],
        ['Torre do Cairo', 'tower', .40, .54, 2],
        ['Cidade dos Mortos', 'cemetery', .88, .70, 1],
        ['Saqqara', 'pyramid', .18, .88, 2, { step: 1 }],
        ['Vale dos Reis', 'ruins', .12, .34, 3],
        ['Oásis de Siwa', 'oasis', .14, .12, 1],
        ['Base Militar Almaza', 'military', .88, .38, 4],
        ['Fábrica de Helwan', 'industrial', .60, .84, 2],
        ['Zabbaleen', 'town', .68, .26, 1, { dense: 1 }],
        ['Estação Ramses', 'station', .62, .60, 2],
        ['Mesquita de Al-Azhar', 'landmark', .70, .54, 2, { shape: 'mosque', h: 60 }],
        ['Canal de Suez', 'port', .90, .90, 2]
      ]
    },
    pripyat: {
      id: 'pripyat', name: 'Pripyat', country: 'Ucrânia', reg: 'R', seed: 1986, biome: 'forest', pal: 'forest', style: 'chern',
      desc: 'A cidade parada. Reator, Duga-3, roda-gigante. Radiação por zonas.',
      diff: 'Radiação — Hordas militares',
      temp: [2, 11], snowGround: 0, wx: { clear: 2, cloud: 4, rain: 3, fog: 3 }, tint: [120, 150, 60, .1],
      trees: { kinds: [['pine', 6], ['birch', 4]], dens: .34 }, zvar: 'Liquidador',
      fauna: [['wolf', 3], ['boar', 3], ['deer', 2], ['rabbit', 2]],
      river: [[0, .10], [.4, .07], [.7, .14], [1, .22]], riverW: 9,
      spawns: [[.60, .20, 'Chernobyl (cidade)'], [.20, .40, 'Estrada florestal'], [.30, .80, 'Estação Yaniv']],
      start: 7,
      rad: [[.78, .30, 48, 3], [.62, .40, 40, 2], [.42, .50, 40, 1], [.34, .44, 12, 3], [.70, .72, 26, 1]],
      locs: [
        ['Pripyat', 'city', .42, .50, 2, { sov: 1 }],
        ['Roda-gigante', 'landmark', .40, .62, 2, { shape: 'wheel', h: 70 }],
        ['Palácio da Cultura Energetik', 'mall', .50, .44, 2],
        ['Hospital nº 126', 'hospital', .34, .44, 3],
        ['Piscina Azul', 'mall', .48, .60, 2],
        ['Hotel Polissya', 'hotel', .38, .40, 2],
        ['Estádio Avanhard', 'stadium', .30, .56, 1],
        ['Usina de Chernobyl', 'reactor', .78, .30, 4],
        ['Duga-3', 'landmark', .86, .62, 3, { shape: 'array', h: 100 }],
        ['Floresta Ruiva', 'nature', .62, .40, 2, { red: 1 }],
        ['Kopachi', 'village', .70, .72, 1],
        ['Cidade de Chernobyl', 'town', .60, .16, 2],
        ['Porto do Rio Pripyat', 'port', .40, .12, 1],
        ['Chernobyl-2', 'military', .84, .82, 4],
        ['Escola nº 3', 'school', .52, .54, 2],
        ['Quartel dos Liquidadores', 'military', .18, .28, 3, { small: 1 }],
        ['Zalissya', 'village', .14, .74, 1],
        ['Estação Yaniv', 'station', .30, .88, 2]
      ]
    }
  };
})(window.KZ);
