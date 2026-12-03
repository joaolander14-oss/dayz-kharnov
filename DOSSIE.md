# DOSSIÊ — KHARNOV Z (working title)
**Sobrevivência multiplayer em mundo aberto, zumbis, 2D isométrico, visual TheoTown + Project Zomboid, estética vintage. 5 mapas baseados em lugares reais e 120 armas de fogo reais.**
Roda 100% no navegador (HTML5 Canvas + JS puro, sem build, sem assets externos). Este documento é a especificação para construir o jogo por etapas.

> Aviso de IP: o jogo recria *mecânicas* inspiradas em DayZ. Locais e armas usam nomes reais como referência (como fazem Arma, Zomboid e filmes), mas **sem logos de fabricantes, sem marcas registradas em arte e sem assets copiados** de DayZ, Project Zomboid ou TheoTown — toda a arte é desenhada em código.

---

## 1. PITCH
Você acorda em 1987 numa de cinco regiões do mundo (Moscou, Rio de Janeiro, Alasca, Cairo ou Pripyat), sem nada além de uma camisa e uma lanterna quebrada. O mundo caiu há 3 semanas. Há fome, frio, infecção, outros sobreviventes e hordas. **Não há objetivo imposto**: encontrar comida, armas, abrigo, aliados — e decidir se confia em quem encontra. Morreu = perdeu tudo, personagem novo num ponto de chegada do mapa.

**Fantasia central:** tensão. Cada casa é uma aposta, cada tiro atrai o mundo inteiro, cada estranho pode ser amigo ou predador.

## 2. PILARES
1. **Morte permanente e consequência real** (permadeath, loot só no mundo, sem XP/níveis).
2. **Sistemas que interagem** (frio + chuva + roupa molhada → hipotermia → resfriado; ferida → infecção → antibiótico; tiro → zumbis ouvem).
3. **Emergência social** (PvP, chat de proximidade por texto/voz, algemas, rendição, trocas, bases).
4. **Mundo grande e legível** (isométrico 2:1, tiles pequenos, leitura rápida de telhados, portas, janelas, vegetação).
5. **Estética vintage coesa** (paleta restrita, ruído de filme, VHS opcional, sprites de baixa resolução com contorno).

## 3. DIREÇÃO DE ARTE

### 3.1 Referências de olhar
- **TheoTown:** cidade em pixel-art isométrico limpo, tiles 2:1, prédios com telhados coloridos, sombras suaves duras, vegetação em blobs.
- **Project Zomboid:** isométrico de sobrevivência, cortes de parede/telhado ao entrar, piso interno visível, gente em sprites pequenos de 8 direções.
- **Vintage:** foto de filme 1987 / manual militar soviético / mapas impressos. Cores dessaturadas, quentes nas sombras, papel envelhecido na UI.

### 3.2 Projeção e escala
| Item | Valor |
|---|---|
| Projeção | Isométrica 2:1 (dimétrica) |
| Tile de chão | 64×32 px (render) — sprites feitos em 32×16 e ampliados 2× sem suavização (`imageSmoothingEnabled=false`) |
| Altura de parede | 1 andar = 48 px (render) |
| Personagem | ≈ 20×40 px render, 8 direções, 4 frames de caminhada, 4 de corrida, ações |
| Zumbi | mesma escala, 6 variantes de corpo + roupas procedurais |
| Resolução interna | 480×270 escalado inteiro (×2, ×3, ×4) — "pixel perfect" com borda preta |
| Câmera | Segue o jogador, zoom 1×–3× inteiros, ocultação de telhado/andar ao entrar |

### 3.3 Paleta expandida (máx. 256 cores fixas, organizadas em *rampas de material* + *cores vintage de época*)
**Regra:** as cores originais (grama, neve, concreto, tijolo, madeira, água, roupas, sangue, pele) ficam **exatamente como estão** — são a base do estilo. A expansão só **adiciona materiais novos**, cada um com uma rampa de 4–5 tons (sombra · base · luz · brilho · contorno), para o mesmo estilo dessaturado/quente ler *metal, vidro, plástico, tecido, couro, pedra* de forma distinta. Todo sprite usa só estas cores.

**Base (mantidas):**
- Terra/grama: `#6b7a3a #55632f #3f4a26 #8a8f4a #a39a58` · Neve: `#dfe3dc #b9c4c4 #8b9ea3`
- Concreto/asfalto: `#8a8680 #6e6a64 #4b4843 #2f2d2b` · Tijolo/telha: `#8c4a32 #a85c3a #5e3426 #6f2f2a #b3472f` · Zinco: `#41505a #5d7480`
- Madeira: `#a07a45 #7a5a30 #4d3820` · Água: `#3b6a78 #4d8594 #6fa4ae`
- Roupas: oliva `#5a6040`, cáqui `#a89968`, jeans `#3f5470`, vermelho velho `#8e3b30`, preto `#222222`
- Sangue `#6e1414 #a02020` · Ferrugem `#8a4a22` · Pele (5 tons) `#f0c8a0 #d9a577 #b07a52 #7d5236 #4f321f`

**Metais:**
| Material | Rampa |
|---|---|
| Aço | `#4a5258 #7d868c #a3adb3 #d0d8dc` |
| Ferro fundido / cano | `#23272b #3a3f44 #5a6168` |
| Aço azulado (oxidado de armas) | `#1f2630 #2b3440 #3d4a5a #566678` |
| Cobre | `#7a4426 #b0663a #d28a55` |
| Latão (estojos, maçanetas) | `#8a6c26 #c9a24a #e6c872` |
| Alumínio / cromo | `#b8bfc4 #e4e9ec #9aa7ae #e8eef2` |
| Ferrugem (rampa) | `#5e3216 #8a4a22 #a65f2d #c07a3a` |
| Ouro | `#9a7a20 #d6b04a #f0d878` |

**Vidro, plástico, borracha:**
- Vidro: `#6f9aa3 #a8d0d6 #cfe8ea` (janela quebrada = mesmo tom + linhas `#e4e9ec`)
- Plásticos: branco sujo `#e2dccb`, amarelo `#d8b43a`, laranja `#d9722e`, azul `#3a6ea5`, vermelho `#b83a30`, verde `#4a8a4a`, preto `#2a2a2c`
- Borracha/pneu: `#1c1c1e #2b2b2b #444446` · Isopor/papel: `#ece6d6 #cfc6ae`

**Tecidos e couro:**
- Lona militar `#3f4a2c #4f5a3a #636e48` · Woodland `#4a5a30 #6a5030 #2a3020 #a09060` · Desert `#c4a878 #a08850 #7a6a48` · Snow camo `#e6e8e4 #c0c4c0`
- Flanela xadrez `#8e3b30 #222222 #c8bca0` · Denim claro `#6a86a8` · Lã cinza `#8a8a86 #6a6a66` · Algodão `#e6e0d0` · Tricô vermelho `#a8342c`
- Couro marrom `#4a2c18 #6a4228 #8a5a34` · Couro preto `#1c1410 #2a1e18` · Pele animal `#8a6a48 #c8b090 #e0d0b0` · Pelo de urso/lobo `#3a2a1c #6a5a4a #9a9a94`

**Pedra, solo e areia:**
- Granito `#6a6a70 #8a8a8e #a8a8ac` · Calcário `#a89e86 #c8c0a8` · Arenito `#a88858 #c9a878` · Mármore `#c8c4bc #e0dcd4` · Cascalho `#7e7a70 #9a968c`
- Areia/deserto `#a88848 #c4a468 #d9be85 #ecd8a6` · Sombra de duna `#8a6e3a` · Argila `#7a4e2a #9a6a3a` · Lama `#3a2c1c #4a3a28` · Terra preta `#2e241a` · Solo tropical vermelho `#8a3a2a #a8503a`

**Vegetação por bioma:**
- Pinheiro/taiga `#243a26 #2e4a2e #3e5e36` · Bétula `#e0ddcc #8a9a50 #b8bc78` · Musgo `#3a5a2e #4a6a38` · Tundra `#6a6a4a #8a8a62` · Mato seco `#9a8a4a #b8a860`
- Tropical `#1f5a30 #2e7a3a #4aa04a #6ac060` · Palmeira `#4a7a2a #5a8a3a` · Flores `#d84a6a #e8c840 #e8e0d0` · Cacto/oásis `#5a7a4a #7a9a5a`
- Floresta ruiva (Pripyat) `#6a2e1a #8a4a2a #a8643a`

**Gelo e água por bioma:**
- Gelo `#8fbccc #bfdce6 #e0f0f4` · Rio frio `#3b5a68` · Mar tropical `#1f8a9a #2aa0b0 #62c8cc` · Nilo turvo `#6a7a5a #8a9a6a` · Esgoto `#4a5a30 #6a7a3a` · Ácido/radiação `#6aa82a #9adf3a`

**Luz e fogo:**
- Fogo `#d06020 #f0a030 #f0d060 #fff0b0` · Lanterna `#fff4c8` · Luz de rua sódio `#e8a040` · Neon vintage rosa `#e04a8a` / ciano `#4ad0e0` · Brasa `#7a2a10` · Fumaça `#4a4a4a #6a6a6a #9a9a9a`

**Veículos (tintas desbotadas de época):**
- Vermelho `#a8302a` · Azul `#2a4a7a` · Branco `#d8d4c8` · Amarelo-táxi `#d8b030` · Verde militar `#4a5230` · Bege `#c0b090` · Marrom soviético `#7a4a2a` · Azul-polícia `#2a3e5e` · Verde-ônibus `#3a6a4a` · Laranja-resgate `#d06a20`

**Orgânico:** bile `#6a7a2a` · pus `#b8b060` · hematoma `#5a3a5a` · osso `#d8cfb8` · gordura `#e8d8a8`

**Cores vintage de época (anos 70–80, tintas e tecidos desbotados pelo tempo):**
- **Cozinha/casa dos anos 70–80:** mostarda `#c89a2a`, dourado-colheita `#b8861e`, abacate `#7a8a3a`, verde-geladeira `#8aa890`, laranja queimado `#c0602a`, marrom-chocolate `#5a3a28`, bege-cigarro `#d8c8a0`, rosa-chá `#d8a8a0`, azul-bebê desbotado `#a8c0d0`, turquesa-fórmica `#5aa0a0`, lilás-poeira `#a090a8`, creme-amarelado `#ece0b8`
- **Tons soviéticos/ bloco leste:** verde-escola `#6a8a6a`, azul-hospital `#8ab0c0`, bege-prédio `#c8b890`, rosa-reboco `#c89a8a`, cinza-panelão `#9a9a98`, vermelho-bandeira `#a82a24`, amarelo-bonde `#d8b838`, verde-tanque `#4a5a38`
- **Tons tropicais de época (Rio):** azul-colonial `#6a9ac0`, rosa-casarão `#d890a0`, amarelo-fachada `#e0c060`, verde-persiana `#4a8a6a`, coral `#e0705a`, azulejo `#3a7ab0 #e8e4d0`, concreto-lavado `#b8b0a0`
- **Tons de deserto/ Cairo:** barro-cru `#b8905a`, cal-desbotada `#e8dcc0`, turquesa-mesquita `#3a9a9a`, ocre-tumba `#c08a40`, lápis-lazúli `#2a4a8a`, tinta-hieróglifo `#a03a2a`
- **Tons de gelo/ Alasca:** madeira-cabana `#6a4a30`, vermelho-celeiro `#8a2a20`, azul-geada `#a8c8d8`, verde-aurora `#5ad0a0`, violeta-aurora `#8a6ad0`, cinza-aço-ártico `#7a8a98`
- **Tons de Pripyat:** verde-concreto `#7a8a70`, azul-mural `#5a8ab0`, ferrugem-musgo `#7a5a2a`, amarelo-radiação `#d0c030`, cinza-nuvem `#8a9090`
- **Desbotamento e envelhecimento (versões "sujas" automáticas):** cada cor ganha variantes **envelhecida** (−15 % saturação, +6 % amarelo), **suja** (mistura 20 % com `#3a2c1c`), **molhada** (−20 % brilho, +8 % azul) e **queimada** (mistura com `#2a1a10`) geradas por tabela fixa (não adicionam cores novas ao limite de 256, são tons derivados pré-calculados).
- **Papel e UI:** papel pardo `#c9b88a`, papel amarelado `#d8c898`, papel envelhecido `#b8a070`, tinta preta-azulada `#1a1e2a`, carimbo vermelho `#a02a24`, carimbo azul `#2a3a7a`, mancha de café `#8a6a40`, mancha de nicotina `#c8a860`, fita adesiva `#d8d0a0`, grafite `#5a5a5e`
- **Fotografia de época:** sombra Kodachrome `#2a1a2a`, luz Kodachrome `#f0d8b0`, sombra Ektachrome (azulada) `#1a2a3a`, luz tungstênio `#f0c080`, vazamento de luz (light leak) `#e08040`

**Color grading por hora e por mapa (LUT sobre a tela, aplicado sobre a paleta):**
| Momento/mapa | Tom |
|---|---|
| Amanhecer | Rosa-âmbar, sombras roxas (Kodachrome) |
| Meio-dia | Desbotado quente, leve amarelado |
| Pôr do sol | Laranja-vermelho profundo, contraste alto |
| Noite | Azul-aço Ektachrome, só focos de luz quente |
| Moscou | Azulado frio, verde-cinza, filme 16 mm |
| Rio | Quente saturado, ocre, estilo cartão-postal 70s |
| Alasca | Azul-gelo, branco estourado, grão forte |
| Cairo | Sépia dourado, poeira, vazamentos de luz |
| Pripyat | Verde-amarelado doentio, baixa saturação |

**Regras de uso:** (1) sombras sempre num tom quente/ escuro da própria rampa (nunca preto puro); (2) contorno 1 px = tom mais escuro da rampa; (3) cada material mantém seu "brilho" característico (metal = ponto de luz forte, tecido = sem brilho, vidro = faixa diagonal); (4) o filtro vintage (§3.4) é aplicado por cima, então as rampas podem ser um pouco mais saturadas que o resultado final; (5) prédios e objetos usam as **cores de época** do seu mapa (fachadas em tons desbotados distintos por bairro), nunca cores puras/ neon (exceto letreiros neon vintage).

### 3.4 Pós-processamento "vintage"
- Camada **grão de filme** (ruído animado 12 fps, 6 % opacidade).
- **Vinheta** + leve **aberração cromática** nas bordas (toggle).
- **Tom sépia/dessaturação** conforme saúde baixa (fica cinza quando em choque).
- **Opcional VHS:** scanlines, tremor horizontal ocasional, data-stamp `REC ● 12.03.87` (apenas no modo "Câmera VHS").
- Cor ambiente por hora do dia (lookup de 24 gradientes): madrugada azul-aço, amanhecer rosa-âmbar, meio-dia levemente desbotado, pôr do sol laranja, noite quase preta (só luz de lanterna/fogo/lua).

### 3.5 Geração dos sprites (sem arquivos externos)
Todos os sprites são **desenhados em código** (mesmo padrão dos outros jogos do projeto):
- `Sprites.build()` roda no carregamento e desenha em `OffscreenCanvas` por atlas: tiles, prédios modulares, props, personagem em camadas (corpo, cabeça, cabelo, camisa, calça, botas, mochila, arma na mão).
- **Personagem em camadas** → cada peça de roupa tem sua própria camada com cor tingida; permite 200+ combinações sem arte extra.
- **Pixel dithering** em 2 níveis para sombras e transições de terreno (padrão de xadrez 1 px).
- **Contorno** automático de 1 px num tom escuro da cor do objeto (função `outline(canvas, tone)`).
- Animação por **frames desenhados proceduralmente** (balanço de braços/pernas por seno discretizado em 4/8 passos).

### 3.6 UI vintage
- Painéis em papel pardo `#c9b88a` com borda dupla tinta, fonte monoespaçada pixel (desenhada em bitmap 5×7 embutido, ou `"Courier New"` bold como fallback).
- Inventário como **mesa vista de cima**: itens em grade sobre madeira, etiquetas escritas à mão.
- HUD mínimo: ícones de status em carimbos redondos (sede, fome, sangue, temperatura, energia, saúde) que **piscam/ mudam de cor** em vez de barras gordas. Barra de estamina fina sob o personagem.
- Menus com visual de **ficha militar** e **mapa dobrado** (M abre o mapa de papel; precisa do item "Mapa" para ver sua posição, bússola opcional).

## 4. MUNDO

### 4.1 Sistema de mapas
- O jogo tem **5 mapas**, cada um baseado numa região real, com **cidade-âncora** e locais icônicos. O host escolhe o mapa ao criar o servidor (ou ao iniciar o modo solo). Personagens **não migram** entre mapas.
- Cada mapa é um mundo independente: **seed + `maps/<id>.json`** (locais, estradas, rios, zonas, spawns), **bioma próprio**, **regras de clima**, **tabela de loot regional**, **fauna**, **variantes de zumbi** e **doenças/perigos exclusivos**.
- **Chunks** de 32×32 tiles, carregados num raio de 3 chunks e descarregados fora de 5. Geração determinística por seed + sobreposição do mapa desenhado, para que todos vejam o mesmo mundo.
- **Tamanho:** 1024×1024 tiles por mapa (atravessar corre ≈ 10 min); versão MVP 512×512. A escala é comprimida: os locais reais são **reduzidos e rearranjados** mantendo relações e silhuetas reconhecíveis.
- **Ordem de construção:** Moscou (M1) → Rio de Janeiro → Alasca → Cairo → Pripyat.

| Mapa | País | Bioma | Clima/dificuldade-chave |
|---|---|---|---|
| **Moscou** | Rússia | Cidade densa + taiga | Inverno, metrô subterrâneo, bunkers soviéticos |
| **Rio de Janeiro** | Brasil | Tropical litorâneo + morros | Calor, chuva de verão, favelas verticais, doenças tropicais |
| **Alasca** | EUA | Subártico/tundra + montanhas | -40 °C, ursos, nevasca, gelo fino, auroras |
| **Cairo** | Egito | Deserto + Nilo | Sede crítica, tempestade de areia, calor extremo |
| **Pripyat** | Ucrânia | Floresta + zona de exclusão | Radiação, floresta ruiva, hordas militares |

### 4.2 Mapas e locais

#### 4.2.1 MOSCOU (Rússia) — "Cidade de neve e aço"
Ficha: outono tardio → inverno (neve a partir do dia 3), 0 a -25 °C, nevoeiro de rio, noites longas. Spawn: estações **Belorusskaya**, **Kievskaya** e margem do Moskva. Loot: tier 1 em prédios soviéticos, tier 3–4 em Kremlin/ bases.
| Local | Tipo | Notas |
|---|---|---|
| Praça Vermelha + Catedral de São Basílio | Marco urbano | Horda grande, barricadas |
| **Kremlin** | Fortaleza militar | Tier 4, muralhas, torres, zumbis militares |
| GUM (galeria) | Shopping | Roupas, comida, loot variado |
| **Metrô de Moscou** (Komsomolskaya, Mayakovskaya, Park Kultury) | Subterrâneo | Escuro, vagões, túneis conectam bairros |
| **Bunker Taganka** (bunker de Stálin) | Bunker secreto | Tier 4, poucos zumbis, trancado por chave |
| Parque Gorky | Parque | Caça, barracas, rio |
| Estádio Luzhniki | Estádio | Campo de refugiados abandonado |
| **Moscow-City** (arranha-céus) | Prédios altos | Muitos andares, escadas, vista longa |
| Torre Ostankino | Torre | Ponto de vista; rádio |
| VDNKh (exposição) | Pavilhões | Loot diverso, fonte, helicóptero |
| Aeroporto Sheremetyevo | Aeroporto | Hangares, terminais, aviões |
| Universidade Lomonosov | Campus | Biblioteca, laboratórios, químicos |
| Hotel Ucrânia | Hotel/torre stalinista | Muitos quartos |
| Kolomenskoye | Vila histórica | Igreja de madeira, mato |
| Zona industrial ZIL | Fábrica | Peças de carro, ferramentas |
| Cemitério Novodevichy | Cemitério | Zumbis dormentes, catacumbas |
| Conjuntos Khrushchyovka (Cheremushki) | Apartamentos | Muito loot comum |
| Base Aérea Kubinka | Militar | Tier 4, MiGs, hangares |
| Datchas do Podmoskovye | Casas de campo | Isolado, comida, caça |
| Rio Moskva + cais | Rio | Pesca, barcos |

#### 4.2.2 RIO DE JANEIRO (Brasil) — "Cidade maravilhosa em ruínas"
Ficha: calor 28–42 °C, chuva de verão forte, umidade alta, dengue/malária, insolação, mar e lagoa. Spawn: praias de **Copacabana**, **Ipanema** e **Barra da Tijuca**. Loot: armas **brasileiras** (Taurus, IMBEL, CBC) comuns aqui.
| Local | Tipo | Notas |
|---|---|---|
| **Cristo Redentor** (Corcovado) | Marco | Mirante, escada, ponto de vista |
| Pão de Açúcar + bondinho | Marco | Cabos, estação alta |
| Copacabana / Ipanema | Praia + prédios | Hotéis, calçadão, quiosques |
| **Maracanã** | Estádio | Hordas, arquibancadas, vestiários |
| Lapa + Arcos | Boêmio | Bares, bondinho, ruas apertadas |
| Santa Teresa | Bairro de ladeiras | Casarões, bondes |
| Floresta da Tijuca | Mata atlântica | Caça, cachoeira, ruínas, cobras |
| **Rocinha** | Favela vertical | Becos, lajes, labirinto, loot alto |
| Cidade de Deus | Conjunto | Ruas retas, muros |
| Aeroporto do Galeão | Aeroporto | Hangares, cargas |
| Aeroporto Santos Dumont | Aeroporto urbano | Pista curta, terminal |
| Porto Maravilha / zona portuária | Porto | Contêineres, guindastes, navios |
| Central do Brasil | Estação | Trens, plataformas |
| Lagoa Rodrigo de Freitas | Lagoa | Água, pedalinhos |
| Jardim Botânico | Parque | Plantas, estufa |
| Ponte Rio-Niterói | Ponte | Carros abandonados, barricadas, loot de carga |
| Ilha Fiscal | Ilha/castelo | Acesso só por barco/ponte |
| Fortaleza de Santa Cruz | Fortaleza | Militar tier 3 |
| Base Aérea de Santa Cruz | Militar | Tier 4 |
| Ilha Grande (extra) | Ilha/prisão | Ruínas da antiga colônia penal |
| Jacarepaguá (Autódromo) | Pista | Veículos, boxes |

#### 4.2.3 ALASCA (EUA) — "Fronteira branca"
Ficha: -10 a -45 °C, dias de sol de 4 h no inverno, nevasca (whiteout), gelo fino em rios, aurora boreal, ursos pardos e lobos. Spawn: **Seward**, **Anchorage** (porto) e estrada Glenn. Roupa quente é questão de vida ou morte.
| Local | Tipo | Notas |
|---|---|---|
| **Anchorage** | Cidade grande | Prédios, aeroporto Ted Stevens, centro |
| Aeroporto Internacional Ted Stevens | Aeroporto | Hangares, cargas, pista |
| **Base Elmendorf-Richardson** | Militar | Tier 4, hangares, bunkers |
| **Fairbanks** | Cidade | Universidade, refinaria, cabanas |
| **Denali / Monte McKinley (acampamento base)** | Montanha | Alta altitude, hipotermia, tempestades |
| Juneau | Cidade portuária | Teleférico, balsas |
| Glaciar Mendenhall | Geleira | Cavernas de gelo, rachaduras |
| **Prudhoe Bay + Oleoduto Trans-Alasca** | Industrial | Tubulações, plataformas, combustível |
| Utqiaġvik | Vila ártica | Isolada, baleeiros |
| **Mina Kennecott (McCarthy)** | Mina abandonada | Casas vermelhas, túneis |
| **Ônibus 142 (Stampede Trail)** | Marco isolado | Cabana, rio perigoso |
| Kodiak | Ilha | Pesca, ursos gigantes |
| Nome | Cidade costeira | Rota de cães de trenó, caçadores |
| Talkeetna | Vila | Pistas de pouso, cabanas |
| Valdez (terminal do oleoduto) | Porto | Tanques de óleo |
| Seward | Porto | Spawn, barcos de pesca |
| **HAARP (Gakona)** | Instalação | Antenas, laboratório, mistério |
| Fort Greely | Militar | Silos, radar |
| Cabana de caçador / bush pilot | Cabana | Loot de sobrevivência |

#### 4.2.4 CAIRO (Egito) — "Mar de areia e pedra"
Ficha: 30–48 °C de dia, frio à noite no deserto, **tempestade de areia**, sede crítica (poços/ oásis raros), insolação, escorpiões, cobras. Spawn: **margem do Nilo**, **estação Ramses**. Água é o recurso mais valioso.
| Local | Tipo | Notas |
|---|---|---|
| **Praça Tahrir** | Centro | Horda enorme, barricadas |
| **Museu Egípcio** | Museu | Loot raro, múmias |
| Cidadela de Saladino | Fortaleza | Muralhas, mesquita |
| Khan el-Khalili | Bazar | Labirinto, comida, tecidos |
| **Pirâmides de Gizé + Esfinge** | Marco | Câmaras internas, escuro |
| Rio Nilo / Zamalek | Rio + ilha | Barcos, água, pesca |
| Aeroporto Internacional do Cairo | Aeroporto | Hangares |
| Torre do Cairo | Torre | Mirante |
| Cidade dos Mortos (cemitério) | Cemitério | Casas-túmulo, zumbis dormentes |
| Saqqara (pirâmide em degraus) | Sítio | Túneis |
| Vale dos Reis (Luxor) | Sítio | Tumbas, armadilhas |
| Oásis de Siwa | Oásis | Água, palmeiras, base segura |
| Base militar Almaza | Militar | Tier 4 |
| Fábrica de Helwan | Industrial | Aço, cimento |
| Zabbaleen (bairro do lixo) | Bairro | Muito material |
| Estação Ramses | Estação | Trens |
| Mesquita de Al-Azhar | Mesquita | Pátios, minaretes |
| Canal de Suez (extra) | Canal | Navios encalhados |

#### 4.2.5 PRIPYAT (Ucrânia) — "A cidade parada"
Ficha: outono frio, névoa, **radiação por zonas** (contador Geiger + comprimidos de iodo + traje NBC), floresta ruiva, lobos. Zumbis militares e "liquidadores". Spawn: **Chernobyl (cidade)** e estrada de acesso. Loot soviético.
| Local | Tipo | Notas |
|---|---|---|
| **Pripyat (cidade)** | Cidade fantasma | Prédios, praça, hospital |
| **Roda-gigante** | Marco | Ponto de vista, radiação média |
| Palácio da Cultura Energetik | Cultural | Auditório, piscina |
| **Hospital nº 126** | Hospital | Tier 3 medicina, radiação alta |
| Piscina Azul (Lazurny) | Piscina | Arquibancadas |
| Hotel Polissya | Hotel | Muitos andares |
| Estádio Avanhard | Estádio | Campo tomado pela floresta |
| **Usina de Chernobyl (Reator 4 + sarcófago)** | Instalação | Radiação mortal, tier 4 |
| **Duga-3 (radar)** | Instalação | Estrutura enorme, torre |
| Floresta Ruiva | Zona | Radiação alta |
| Kopachi (vila enterrada) | Vila | Casas soterradas |
| Cidade de Chernobyl | Cidade | Cais, hospital, base |
| Porto do rio Pripyat | Porto | Barcos |
| Chernobyl-2 | Militar | Tier 4, bunkers |
| Escola nº 3 | Escola | Livros, máscaras de gás |
| Quartel dos liquidadores | Militar | Trajes NBC, armas |
| Aldeia de Zalissya | Vila | Casas abandonadas |
| Trem/estação Yaniv | Estação | Trens |

#### 4.2.6 Regras por mapa
- **Zumbis:** variantes locais — Moscou *Congelado*, Rio *Surfista/Turista*, Alasca *Caçador*, Cairo *Mumificado*, Pripyat *Liquidador radiativo* e *Soldado*.
- **Fauna:** Moscou (lobo, javali, corvo), Rio (capivara, cobra, onça rara, jacaré), Alasca (urso pardo, alce, lobo, foca), Cairo (escorpião, cobra, camelo, cão selvagem), Pripyat (lobo, javali, cão, veado).
- **Doenças/perigos:** Moscou hipotermia; Rio dengue/malária e insolação; Alasca hipotermia, gelo fino, queimadura de frio; Cairo insolação e desidratação; Pripyat radiação.
- **Armas regionais** (ver §6.2): cada mapa tem tabela de loot própria (russas/soviéticas em Moscou e Pripyat; brasileiras no Rio; americanas no Alasca; mistas/armas de milícia no Cairo).
- **Eventos exclusivos:** Moscou *blecaute do metrô*; Rio *tempestade de verão*; Alasca *whiteout* e *aurora*; Cairo *tempestade de areia*; Pripyat *surto de radiação*.

### 4.3 Estruturas (todas desenháveis em tiles modulares)
- **40+ tipos de prédio**: casa pequena/média/grande, prédio de apartamentos (3–5 andares), igreja, escola, hospital, delegacia, bombeiros, mercado, farmácia, posto, oficina, bar, hotel, galpão, celeiro, torre de vigia, barracão militar, tenda, hangar, ponte, farol.
- **Interiores navegáveis** com portas (abrir/fechar/ trancar/ arrombar/ quebrar), janelas (quebrar faz barulho; pode entrar), escadas, porões, sótãos, quartos com mobília lootável (armário, gaveta, geladeira, estante, caixa, cofre).
- **Sistema de andares** estilo Zomboid: ao entrar, o telhado/andares acima somem com fade; subir escada troca o andar visível.
- **Cortes de parede** (wall fade) quando o personagem está atrás.
- **Estradas** asfalto/terra com carros abandonados, barricadas, postos de controle, acidentes.

### 4.4 Ciclo dia/noite e clima
- 1 dia = **24 min reais** (configurável 12/24/48); noite pode ser mais curta ("Noite 1:3").
- Clima por **máquina de estados**: limpo, nublado, chuva leve/forte, tempestade (trovão, raio), neblina, neve (inverno), vento.
- Efeitos: chuva molha roupas (stat `wetness`), neblina reduz visão, vento afeta som/ chamas (fogueira apaga na chuva forte sem abrigo), temperatura varia por hora/estação/altitude/água.

## 5. PERSONAGEM E SOBREVIVÊNCIA

### 5.1 Criação
- Sexo (2 corpos), 5 tons de pele, 8 cabelos, 6 cores de cabelo, barba, rosto. Nome opcional. Sem classes.
- Spawn em pontos de chegada do mapa (costa, estação, estrada — definidos por mapa) com: camisa, calça, tênis, lanterna sem pilha, 1 curativo (opcional: kit inicial editável nas regras do servidor).

### 5.2 Atributos (todos simulados por segundo de jogo)
| Atributo | Máx. | Notas |
|---|---|---|
| **Saúde** | 100 | Perde por sangramento, doença, queda, ferimento, dano. Regenera devagar se bem nutrido/hidratado. |
| **Sangue** | 5000 ml | <4000 tontura; <3000 desmaio; <2000 morte. Transfusão exige tipo compatível (A/B/AB/O). |
| **Choque** | 100 | Dano forte e perda de sangue; 0 = inconsciência temporária. |
| **Água** | 5000 | Sede; água suja → doença. |
| **Energia (fome)** | 20 000 kcal | Fome fraca/forte; subnutrição reduz regen. |
| **Resistência** | 100 | Correr, atacar, carregar peso; zera → ofegante. |
| **Temperatura corporal** | 36.6 °C | Hipotermia <35; hipertermia >39. |
| **Umidade (wetness)** | 0–100 | Rouba calor, seca perto do fogo. |
| **Sujeira** | 0–100 | Aumenta chance de infecção; lavar nas fontes/rio. |
| **Peso carregado** | kg | Reduz velocidade/estamina; roupas/mochilas aumentam capacidade. |
| **Imunidade/Estado mental** | — | Flags de doenças. |

### 5.3 Ferimentos e doenças
- **Sangramento** (leve/forte/artéria): curativo, bandagem, torniquete, ponto cirúrgico (kit).
- **Fraturas** (perna/braço): perna quebrada → claudicar; braço → mira ruim. Tala + analgésico.
- **Dor**: desfoque, mira tremida. Analgésicos aliviam.
- **Infecção** de feridas sem tratar → febre → dano → antibiótico (tetraciclina) ou álcool/iodo.
- **Gripe/resfriado** (frio + molhado), **disenteria/cólera** (água suja), **salmonela** (carne crua), **envenenamento** (cogumelo/ comida podre), **hepatite/intoxicação química** (zona contaminada), **doença dos zumbis** (mordida → infecção leve; sem cura "zumbi", é infecção bacteriana grave tratável).
- **Radiação/gás** na Zona Contaminada (máscara de gás + filtro, traje NBC).
- **Overdose, queda de altura (dano + perna), afogamento, hipotermia, queimadura, insolação**.
- **Morte:** tela "VOCÊ MORREU" estilo carimbo + causa + tempo sobrevivido + zumbis/ jogadores mortos (somente estatística local).

### 5.4 Movimento
- Andar (agachado, em pé, correr, deitar/ prone), pular obstáculos baixos (vault), escalar cercas, nadar (rio/lago/mar, perde itens pesados? soltar mochila), rolar de lado (deitar+lado).
- Ruído por modo: agachado 0, andar 8, correr 20, tiro 120+ (tiles de audição).
- Velocidade modulada por peso, estamina, perna quebrada, terreno (lama/neve), chão ladeira.

## 6. INVENTÁRIO, ROUPAS E ITENS

### 6.1 Sistema (estilo DayZ)
- Slots corpo: **cabeça, rosto (máscara), óculos, corpo (casaco), colete, braços (luvas), calças, pés, costas (mochila), cintura (cinto), ombro (arma primária), costas/arma 2, coldre (arma curta)**, 2 mãos.
- Cada peça de roupa/bolsa tem **grade própria de capacidade** (ex.: jaqueta 4×3, mochila grande 8×7). O espaço total = soma das grades.
- Itens têm **tamanho em grade** (1×1 até 3×8 para fuzis), rotação (R), empilháveis (munição, comida enlatada), **condição** (impecável, usado, danificado, quebrado, arruinado), **molhado**, **sujo**, **quantidade/volume** (líquidos em ml).
- Interação: arrastar, clicar direito (menu), tecla de **mão rápida** 1–0, soltar, dividir pilha (Shift+arrastar), combinar (item sobre item = crafting), "pegar tudo".
- Itens no chão são entidades com sprite; zumbis podem **carregar loot** (mochilas, itens da roupa deles).
- **Vigilância de tempo:** comida estraga, carne crua apodrece, lanterna descarrega, pilha acaba, roupa molhada pesa mais.

### 6.2 Catálogo de itens (≈ 600 itens no alvo final; 150 no MVP). Categorias e exemplos:

**Comida (60)**: feijão, atum, sardinha, pêssego, milho enlatado, biscoitos, barra de cereal, chocolate, pão, queijo, salsicha, ração militar, maçã, pera, ameixa, batata, cebola, tomate, cenoura, repolho, cogumelos (comestíveis/venenosos), peixe, carne de cervo/javali/coelho/galinha/vaca/ovelha/cabra (crua, cozida, assada, seca), ovos, mel, cogumelo, frutas silvestres, café, chá.
**Bebida (15)**: água em garrafa (1 L), refrigerante, suco, água de rio (suja), cantil, galão, chá, vodka.
**Medicina (35)**: curativo, bandagem, gaze, iodo, álcool, antibiótico, analgésico, morfina, epinefrina, kit cirúrgico, tala, torniquete, bolsa de sangue (A+, A–, B+…), soro, seringa, carvão ativado, comprimidos de cloro (purificação), vitamina, kit de primeiros socorros.
**Armas de fogo — 120 modelos REAIS (nomes de fabricantes/modelos de verdade, estatísticas simplificadas; sem logos na arte).** Cada arma tem calibre, cadência, alcance, recuo, capacidade, peso, tamanho de grade e região de spawn.

*Pistolas e revólveres (27):* Colt M1911A1 · Beretta 92FS · Glock 17 · Glock 19 · SIG Sauer P226 · SIG Sauer P320 · CZ 75 · Browning Hi-Power · Walther PPK · Walther P38 · Luger P08 · Makarov PM · Tokarev TT-33 · Stechkin APS · Desert Eagle .50 AE · Smith & Wesson Model 29 · Smith & Wesson Model 10 · Colt Python · Colt Single Action Army · Ruger Mark IV · Heckler & Koch USP · FN Five-seveN · Taurus PT92 · Taurus Model 85 · Taurus RT 608 · Nagant M1895 · Mauser C96.

*Submetralhadoras (18):* Heckler & Koch MP5A3 · MP5K · MP7 · UMP45 · IMI Uzi · Mini-Uzi · Thompson M1928A1 · M3 Grease Gun · PPSh-41 · PPS-43 · Ingram MAC-10 · Škorpion vz. 61 · Sterling L2A3 · MP40 · FN P90 · PP-19 Bizon · KRISS Vector · Taurus SMT40.

*Espingardas (13):* Remington 870 · Mossberg 500 · Benelli M4 Super 90 · Winchester M1897 · Winchester 1887 · Ithaca 37 · Saiga-12 · Franchi SPAS-12 · Browning Auto-5 · Stoeger Coach Gun · Baikal IZh-27 · Remington 1100 · KS-23.

*Fuzis de assalto e de combate (22):* AK-47 · AKM · AK-74 · AKS-74U · M16A1 · M16A2 · M4A1 · Colt AR-15 SP1 · HK416 · Heckler & Koch G3 · HK33 · FN FAL · IMBEL M964 · FN SCAR-H · Steyr AUG · FAMAS F1 · SIG SG 550 · IMI Galil ARM · IMI Tavor TAR-21 · Type 56 · Taurus T4 · Enfield SA80 L85.

*Rifles de ferrolho, semiautomáticos, caça e precisão (28):* Mosin-Nagant 91/30 · Mosin-Nagant M44 · SKS · SVD Dragunov · VSS Vintorez · M14 · M1 Garand · M1 Carbine · Springfield M1903 · Lee-Enfield No. 4 Mk I · Mauser Karabiner 98k · Arisaka Type 99 · Winchester Model 70 · Remington 700 · Barrett M82A1 · M24 SWS · Ruger 10/22 · CBC 7022 · Marlin 336 · Winchester 1873 · Winchester 1894 · Browning BAR · Ruger Mini-14 · Mauser M98 · Sako 85 · Tikka T3 · CZ 527 · Remington 7600.

*Metralhadoras (7):* PKM · RPK · DP-28 · M60 · M249 SAW · MG 42 · Browning M1919.

*Especiais e lançadores (5):* M79 (40 mm) · RPG-7 · pistola sinalizadora Very · besta Excalibur · arco recurvo Bear Archery.

(Total: 27 + 18 + 13 + 22 + 28 + 7 + 5 = **120 armas de fogo/projétil**; meta mínima era 100.)

- **Munição real por calibre:** 9×19 Parabellum, 9×18 Makarov, .45 ACP, .357 Magnum, .38 Special, .44 Magnum, .50 AE, .22 LR, 7.62×25 Tokarev, 7.62×38R (Nagant), 5.7×28, 4.6×30, 12 ga (chumbo/ slug), 5.56×45, 5.45×39, 7.62×39, 7.62×51 / .308 Win, 7.62×54R, .30-06, .303 British, 8×57 IS, .30-30, .50 BMG, 40 mm M79, PG-7V, flecha, virote.
- **Acessórios reais:** miras Aimpoint CompM2, EOTech 553, ACOG TA31, PSO-1, Leupold Mark 4, Trijicon RMR; supressores (PBS-1, SureFire SOCOM); lanternas SureFire X300; carregadores Magpul PMAG e estendidos; bipé Harris; coronhas; baionetas (AKM, Mosin).
- **Spawn regional:** Moscou/Pripyat (AK, Mosin, SVD, Makarov, Tokarev, PKM, Saiga); Rio (Taurus, IMBEL, CBC + FAL, AR-15, Glock); Alasca (Winchester, Remington, Marlin, Ruger, M16/M4, shotguns de caça); Cairo (AK, Galil, Type 56, Browning, rifles antigos).
- **Estado:** arma enferruja, limpa com kit; **travamento (jam)** com chance se suja/ruim. Modelos com histórico real têm comportamento próprio (AK robusto, FAL pesado, SVD preciso, Mosin lento mas potente, Desert Eagle recuo alto, Uzi cadência alta).
**Armas brancas e ferramentas de combate (40, todas reais):** faca KA-BAR USMC, baioneta M9, baioneta AKM, baioneta Mosin, faca NR-2 (Spetsnaz), faca Finka NKVD, Victorinox Swiss Army, Opinel nº 8, Bowie, Buck 119, Leatherman, tomahawk CRKT, machete Tramontina, machado Estwing, machado Fiskars X7, machado de bombeiro (Halligan), martelo Estwing, pé de cabra, taco Louisville Slugger, marreta, pá militar MPL-50, picareta, foice, serra, cassetete PR-24, katana, cano de aço, taco com pregos.
**Granadas/ explosivos (8)**: granada de fragmentação, fumaça, sinalizador, molotov, coquetel de gasolina, dinamite (mina).
**Roupas (120)**: camisas, casacos (jaqueta de couro, parka, casaco militar, impermeável), coletes táticos, blusas, calças (jeans, cargo, trabalho, militar), botas (couro, militar, galocha), luvas (couro, lã, táticas), chapéus (boné, gorro, ushanka, capacete militar, capacete de moto), máscaras (gás, cirúrgica, balaclava), óculos (sol, proteção), mochilas (escolar 10 L, caminhada 30 L, militar 50 L, ALICE, bolsa de cintura). **Isolamento térmico**, **resistência à água**, **proteção contra mordida/tiro/ corte** e capacidade por peça.
**Ferramentas (60)**: lanterna, pilhas, rádio, walkie-talkie, bússola, mapa, binóculos, isqueiro, fósforos, kit de pesca, vara de pesca, anzol, corda, fita adesiva, arame, pregos, tábuas, tapa-buracos, ferramentas (chave, alicate, martelo, serra, furadeira), kit de reparo, kit de acampamento, lona/ tenda, saco de dormir, garrafa, panela, lata de lixo, galão de gasolina, correntes, cadeado, cortador de cadeado (breaker), arrombamento (lockpick), pá, picareta, barraca, panela, fogão de acampamento.
**Materiais (30)**: madeira, tábua, prego, pano, couro, pele, osso, fio, pedra, graveto, folha, chapa de metal, sucata, parafuso, cimento (pó + água).
**Veículos e peças (20)**: pneu, bateria, vela, radiador, faróis, para-brisa, portas, capô, tanque.
**Misc.**: dinheiro (troca de valor), cartões ID, livros, jornais, instrumentos, brinquedos, relógio, celular sem sinal.

### 6.3 Loot e economia do mundo
- **Tabelas de loot por categoria de prédio e tier (1–4)**, com raridade (comum 60 %, incomum 25 %, raro 10 %, épico 4 %, lendário 1 %).
- **Respawn de loot** em prédios após 20–30 min reais **se nenhum jogador estiver a menos de 150 tiles**.
- Quantidade global de itens limitada (como DayZ): cada tipo tem `nominal` e `min`; o servidor mantém o total do mundo perto do nominal.
- Itens "persistentes" (em barracas, bases, veículos) **não respawnam** — duram de 1 a 14 dias de acordo com o container (escondidos no mato somem em 3 h).

## 7. CRAFTING E CONSTRUÇÃO

### 7.1 Crafting rápido
Combinar itens no inventário: pano + faca = tiras; tiras + pau = tocha; madeira + faca = estacas; carne crua + fogo = cozida; garrafa + água suja + comprimido = água potável; gravetos + isqueiro = fogueira; pano + álcool = curativo; atiradeira = Y de madeira + elástico; flecha = graveto + pena + ponta; arco; armadilha de urso (reparar); armadilha de arame; ghillie suit (rede + folhas); balaclava; mochila de couro; roupas de pele.
Total: ~200 receitas no alvo final; 60 no MVP.

### 7.2 Fogo e cozinha
- **Fogueira** (gravetos + madeira + isqueiro; funciona 10–40 min com combustível), **fogão a gás**, **forja**, **tambor com fogo**. Chuva apaga sem abrigo.
- Cozinhar: panela/ espeto; pontos de cozimento (cru → mal passado → cozido → queimado).
- Fumaça atrai zumbis e jogadores (luz visível à distância à noite).

### 7.3 Pesca e caça
- Pesca com vara/ rede; peixes (carpa, lúcio, truta, salmão); mini-jogo de tensão da linha (barra).
- Caça: veados, javalis, lobos, ursos (raros, perigosos), coelhos, galinhas, vacas/ovelhas (fazendas), corvos. **Esfolar, desmembrar**, gera carne + pele + osso.
- Animais têm IA (fuga, rastros, sono).

### 7.4 Agricultura
- Canteiros (sementes de tomate, batata, repolho, cenoura, abóbora, alho); crescem em horas reais (30–120 min), exigem **água e clima**; pragas e geada.

### 7.5 Construção de bases
- **Kit de cerca**, **muros de madeira/ metal**, **portão com cadeado de código ou chave**, **barraca grande**, **depósito**, **bancadas**, **torre de vigia**, **casa na árvore** (extra). Peças em grade de tiles. Estados: **cravado, reforçado, destruído**.
- Raid: explosivos, machado/serra (lento), ferramentas de arrombamento, **relógio de decaimento** (base não visitada por 7–14 dias desmonta).
- Limite por jogador/grupo (ex.: 2 bases).
- **Espaço:** ao construir, mostra "ghost" verde/ vermelho.

### 7.6 Veículos (fase tardia)
- Carro (sedã), caminhonete, van, jipe, trator, barco, moto, bicicleta. Cada um com **peças substituíveis** (4 pneus, bateria, velas, radiador, tanque), combustível, óleo, buzina (atrai zumbis), faróis (visível à noite), **colisão** e dano a ocupantes/ zumbis, bagageiro com inventário.
- Física arcada 2D-iso (aceleração, derrapagem com piso, dano por impacto, capotar não).
- Encontrar carros **desmontados** exige montar com ferramentas.

## 8. ZUMBIS ("Infectados")

### 8.1 Tipos
| Tipo | Velocidade | Observação |
|---|---|---|
| **Andarilho** | 0.6× | Padrão civil, ruído baixo. |
| **Corredor** | 1.0× (sprint 1.2× player) | Raros fora de zonas quentes. |
| **Policial / Militar / Médico / Bombeiro / Operário / Prisioneiro** | variável | Dropam loot temático; militares resistem e carregam armas. |
| **Gordo / Brutamontes** | 0.5× | Muita vida, dano forte. |
| **Gritador** | 0.4× | Grita e **chama a horda**. |
| **Cuspidor** | 0.7× | Ácido → corrói roupa. |
| **Agachado/ rastejante** | 0.3× | Perna destruída. |
| **Congelado** | 0.5× | Apenas inverno/ neve. |
| **Zumbi químico** | 0.8× | Zona contaminada, liberam gás. |

### 8.2 Sentidos e IA (FSM + utilidade, ver `game-ai`)
- **Visão:** cone de 100° até 14 tiles de dia, 6 à noite (com luz do jogador, 14 tiles ). Agachado/ deitado reduz 50 %/75 %, arbustos ocluem.
- **Audição:** passos, tiros, quebra de janela, portas, vozes, buzina, motor, rádio. Cada ruído emite um **evento com raio**; zumbis dentro do raio recebem **ponto de interesse**.
- **Cheiro:** sangramento e carne crua perto → atrai.
- **Estados:** `Idle/Vaga → Alerta (investiga) → Persegue → Ataca → Perde alvo (busca 10 s) → Retorna`.
- **Hordas:** gritador, tiros pesados, alarme de carro, helicóptero → **horda dinâmica** (10–60 zumbis) segue o evento.
- **Spawn:** densidade por zona (cidade alta, floresta baixa); respawn quando nenhum jogador a < 60 tiles e fora da vista; zumbis **persistem** dentro de prédios (dormem).
- **Combate:** mordida = sangramento ou infecção; pancada derruba; **agarram** (animação de luta). Dano mitigado por roupas grossas e capacete. Atacam portas/ janelas fechadas.
- **Cabeça:** headshot mata; corpo: 3–6 tiros leves.
- **Pathfinding:** A* em grid com costs (portas abertas/ fechadas, cerca, móveis) + flow field para hordas. Perf: limitar a 120 zumbis ativos em tela, LOD para o resto.

## 9. COMBATE

### 9.1 Armas de fogo (2D-iso, tiro vetorial)
- **Mira livre pelo mouse** (cone de dispersão visível), botão direito = **mirar (ADS)** reduz dispersão e dá zoom da câmera; shift/ agachado melhora.
- **Balística simplificada:** velocidade da bala, queda (para rifles de longo alcance), penetração (tábua, vidro, metal), **ricochete** raro. Distância máxima por calibre (9 mm 120 tiles, 7.62 450 tiles).
- **Recuo** (kick visual + deslocamento da mira), **sway** com estamina/ peso/ dor.
- **Recarregar** por carregador/ por munição (espingarda), **carregador visível no inventário**, **jam**/ **desencravar (T)**.
- **Modos de disparo** (tiro a tiro, rajada, auto), **trava de segurança**.
- **Supressor** reduz o raio do ruído 70 %; **silenciosos ainda atraem zumbis no raio curto**.
- **Danos por zona do corpo:** cabeça, tronco, braços, pernas. **Colete** reduz dano de bala; **capacete** reduz cabeça.
- **Efeitos:** tiro vira sangue/ fumaça/ casquinha de cartucho/ buraco em parede/ clarão (muzzle flash) iluminando em volta.

### 9.2 Corpo a corpo
- Clique = golpe rápido; **segurar = golpe pesado** (gasta estamina), bloqueio com cano/ pá, **chute**/ empurrão (derruba), **estrangular** (por trás, silencioso).
- Armas quebram; reparáveis.
- **Ataques por trás = dano crítico** em jogadores/ zumbis.

### 9.3 PvP
- Fogo amigo ligado por padrão. **Rendição** (mãos ao alto com `H`), **algemas** (cordas/ algemas), **saque** de itens de jogadores mortos ou rendidos, **blindagem** de cadáver (some em 15 min).
- **Combat-log penalty:** jogador fica 30 s no mundo depois de desconectar ("corpo dormindo").

## 10. MULTIPLAYER

### 10.1 Arquitetura (sem servidor próprio, para rodar de graça)
- **Opção A (padrão):** host-cliente **P2P via PeerJS** (igual aos jogos anteriores: `mp.js`), um jogador cria o **Servidor** (código de 4 letras); outros entram. O host é autoritativo (mundo, zumbis, loot).
- **Opção B:** Cloudflare Worker/WebSocket opcional para servidores persistentes (fase tardia).
- Até **12 jogadores** no P2P, 64 em servidor dedicado.
- **Sincronização:** host manda *snapshot* a 10 Hz (jogadores completos, zumbis só os visíveis a cada cliente/ **interest management por chunk**), clientes enviam *inputs*; **interpolação** de 100 ms, **predição** do jogador local, **reconciliação**.
- **Segurança básica:** validação de inventário no host (cliente não cria itens); atiradores com *lag compensation* simples (rewind 150 ms).
- **Persistência:** o host guarda o mundo em IndexedDB (chunks alterados, bases, veículos, loot) — **servidor continua do ponto onde parou**; personagem do jogador é salvo no host por ID.

### 10.2 Social
- **Chat de proximidade** (texto, ~40 tiles) + **voz de proximidade** (WebRTC, opt-in), **rádio** (walkie-talkie: canais; precisa de pilha), **gestos** (acenar, mãos ao alto, apontar, sentar, dançar, salvar), **marcadores** de mapa (compartilhados com grupo), **grupos** (até 6, vê nome do aliado no HUD se ativado nas regras).
- **Perfil sem contas:** apelido + cor; estatísticas locais (tempo vivo, zumbis, jogadores, distância).

### 10.3 Regras do servidor (menu "Opções de Servidor")
Hardcore (sem HUD / sem 3ª pessoa), PvP on/off, fogo amigo, dia/noite, densidade de zumbis, loot, respawn, clima, nome na cabeça, doenças, fome rápida, **modo "Só Vegetação" (sem construções)**, **Inverno**, **Zumbis rápidos**, **Sem Respawn de loot**, **Modo Fraco** (PC fraco), **Modo Criativo** (spawner de itens, debug).

## 11. EVENTOS DINÂMICOS
- **Helicóptero caído** (loot militar tier 4, zumbis militares, fumaça visível no mapa).
- **Comboio militar abandonado.**
- **Zona contaminada** (nuvem de gás, zumbis químicos; tensão alta).
- **Caminhão de carga** perdido (comida/ ferramentas).
- **Tempestade e blecaute** (luzes das cidades apagam, tudo mais perigoso).
- **Noite de horda** (a cada ~7 dias).
- **Sinal de rádio** (SOS: sobrevivente NPC ou emboscada).
- **Aviões** (voo de reconhecimento, jogam suprimentos) *(fase tardia)*.
- **Meteorito / vagão de trem** *(extras)*.

## 12. NPCs (opcional, fase tardia)
- DayZ não tem NPCs; **opcional "Modo Vida Solo"**: bots sobreviventes (usam as mesmas regras, loot e fome) para jogar offline — reaproveita o padrão de bots dos outros jogos do projeto.
- Mercadores neutros (**Zona Segura / Posto de Troca**) para troca de itens — configurável por servidor.

## 13. ÁUDIO (síntese em código via WebAudio, sem arquivos)
- **Ambiente:** vento, grilos (noite), pássaros (dia), chuva, trovões, fogueira, água.
- **Passos por piso** (grama, concreto, madeira, metal, neve, água).
- **Tiros distintos por calibre**, eco de distância (atraso e filtro por distância), cartuchos, recarga, jam.
- **Zumbis:** grunhidos (3 vozes), gritador (distorção alta), mordida, impacto.
- **UI:** clique de papel, carimbo, rádio estática.
- **Música:** quase silêncio; drones de sintetizador em tensão (perto de zumbis), violão lo-fi em acampamento, **rádio AM** (item rádio toca estações geradas por código: estática, notícias fictícias em PT-BR de 1987, jingles).

## 14. TECNOLOGIA

### 14.1 Stack e estrutura
```
dayz_kharnov/
  index.html            // canvas + HUD
  DOSSIE.md
  css/style.css
  js/
    main.js             // loop (fixed 60 Hz update, rAF render)
    config.js           // constantes, paleta
    util.js             // RNG, vetores, ruído (simplex), pool
    sprites.js          // geração procedural de sprites/atlas
    iso.js              // projeção, câmera, ordenação por profundidade
    world.js            // chunks, geração, persistência
    maps/               // moscou.json, rio.json, alasca.json, cairo.json, pripyat.json (locais, estradas, zonas)
    buildings.js        // prédios modulares, interiores, andares
    items.js            // catálogo de itens (dados)
    loot.js             // tabelas de loot, respawn
    inventory.js        // grades, drag&drop, roupas
    player.js           // movimento, stats, doenças
    survival.js         // fome, sede, temperatura, doenças, ferimentos
    zombies.js          // IA, hordas, spawn
    animals.js          // fauna
    combat.js           // armas de fogo, melee, balística, dano
    crafting.js         // receitas, fogo, cozinha
    base.js             // construção
    vehicles.js         // veículos
    weather.js          // clima, dia/noite, iluminação
    light.js            // lightmap (lanternas, fogo, faróis)
    audio.js            // síntese WebAudio
    ui.js               // HUD, inventário, mapa, menus
    mp.js               // PeerJS host/cliente, snapshot, interpolação
    save.js             // IndexedDB
    events.js           // eventos dinâmicos
    sim.js              // simulação headless para teste (Node)
  tests/                // testes Node (sem DOM)
```
- **Sem dependências** (exceto PeerJS CDN para online). Lógica separada do render para rodar `sim.js` em **Node**.
- Porta de teste sugerida: **8450** (`python -m http.server 8450`).

### 14.2 Desempenho (alvo: 60 fps em notebook comum)
- Render por **chunk cache** (cada chunk pré-renderizado num `OffscreenCanvas`, redesenhado só quando muda).
- Objetos dinâmicos ordenados por `(x+y)` iso; spatial hash para colisão/ visão.
- **Lightmap** em resolução 1/4 composto por `globalCompositeOperation = 'multiply'`.
- Zumbis fora de vista simulados **a 2 Hz** (LOD de IA).
- Pool de partículas (limite 600). Ponteiros sem alocação por frame.
- `Modo Fraco`: sem VHS, sem sombra suave, zoom fixo, 60 zumbis máx.

### 14.3 Salvamento
- IndexedDB: `world` (chunks modificados, itens persistentes, bases, veículos, relógio), `players` (personagem por ID), `settings`.
- Exportar/ importar save (JSON comprimido).

### 14.4 Controles (padrão)
`WASD` mover · `Shift` correr · `C` agachar · `Z` deitar · `Mouse` mirar · `LMB` atacar/atirar · `RMB` mirar (ADS) · `R` recarregar/ rotacionar item · `E` interagir · `Tab/I` inventário · `F` lanterna/ ferramenta · `G` soltar · `1–0` mão rápida · `Q` trocar mão · `H` mãos ao alto · `M` mapa · `Enter` chat · `V` voz · `T` desencravar · `Espaço` pular obstáculo · `Esc` menu.
Toque/ mobile: joystick virtual + botões (fase tardia, como em `touch.js` dos outros jogos).

## 15. UI / TELAS
1. **Menu inicial** (cena de praia com neve e fogueira, título carimbado): Jogar Solo · Criar Servidor · Entrar (código) · Opções · Créditos.
2. **Criação de personagem** (ficha de papel).
3. **HUD** (carimbos de status, hotbar, bússola, mini-mensagens de ação, **log de eventos** 'Você ouviu um tiro ao norte').
4. **Inventário** (mesa de madeira; arrastar para chão, mãos, roupas; menu de contexto).
5. **Mapa** (papel dobrado; preciso do item; clique para marcar; trilha percorrida).
6. **Crafting** (livro de receitas descobertas por combinar itens).
7. **Tela de morte**, **Estatísticas**, **Pausa**.
8. **Painel de Servidor** (host: regras, kick, ban, relógio, spawn de evento).
9. **Configurações:** gráficos (VHS, vinheta, grão, zoom), áudio, controles, acessibilidade (daltonismo, texto grande, reduzir flashes).

## 16. REGRAS-CHAVE DE BALANCEAMENTO (valores iniciais)
- Fome: 1 kcal/s parado, 3 correndo; **50 kcal por barra mínima** — sobrevive ~5 h parado sem comer.
- Sede: 1.5 ml/s parado, 4 correndo.
- Sangramento leve: 5 ml/s; forte: 25 ml/s; artéria: 80 ml/s.
- Temperatura: ar noite 2 °C, chuva −3 °C extra; roupa quente +4–12 °C de isolamento; molhado −50 % isolamento.
- Zumbi andarilho: 60 HP, dano 8–14; corredor 80 HP; militar 140 HP, gordo 300 HP.
- Tiro 9 mm 15 dmg; 5.56 28; 7.62 40; 12 ga slug 85; headshot ×3 (jogador) / morte (zumbi).
- Loot em prédio comum: 4–8 itens por prédio; militar 12–20.
- Mundo MVP: 120 zumbis na cidade grande, 400 total.

## 17. MARCOS DE DESENVOLVIMENTO (roadmap)
| Marco | Conteúdo | Aceite |
|---|---|---|
| **M0 Protótipo** | Canvas iso, câmera, personagem andando, 1 chunk, sprites procedurais | 60 fps; render de 30×30 tiles |
| **M1 Mundo** | Sistema de mapas + **Moscou** 512² (Praça Vermelha, metrô, bairros), estradas, prédios simples, dia/noite | Andar 5 min sem travar |
| **M2 Sobrevivência** | Stats, inventário em grade, roupas, itens 80, loot, fogueira | Morrer de fome/frio funciona |
| **M3 Zumbis** | IA com visão/audição, hordas, melee, ferimentos, doenças | 100 zumbis a 60 fps |
| **M4 Armas** | Tiro vetorial, recarga, munição, ruído, mirar, acessórios | Tiro atrai horda |
| **M5 Interiores** | Andares, escadas, portas/janelas, corte de parede | Entrar em prédio de 3 andares |
| **M6 Crafting/Caça/Pesca** | Receitas, animais, cozinha, agricultura | Ciclo comer-caçar-cozinhar |
| **M7 Multiplayer** | PeerJS host/cliente, snapshots, chat, PvP, persistência | 4 jogadores estáveis |
| **M8 Bases e Veículos** | Construção, cadeados, carros | Base sobrevive a reinício |
| **M9 Eventos/Clima** | Chuva, neblina, inverno, heli crash, zona contaminada | Eventos sincronizados |
| **M10 Polimento vintage** | Mapas **Rio, Alasca, Cairo, Pripyat** completos (1024²), paleta expandida, VHS, rádio AM, áudio completo, UI de papel | Passa o checklist abaixo |

## 18. TESTES E CHECKLIST DE ACEITE
- `sim.js` em Node: simular 1 h de jogo com 200 zumbis e 8 bots; sem exceções, sem NaN, memória estável.
- Teste de **itens**: todos têm tamanho, peso, ícone, categoria; receitas só referenciam itens existentes; **≥100 armas de fogo reais** cadastradas.
- Teste de **mapas**: todos os locais de cada `maps/*.json` existem, são alcançáveis a pé por estrada e têm loot compatível.
- Teste de **loot**: distribuição respeita nominal ±20 %.
- Teste de **IA**: zumbi ouve tiro a X tiles; persegue; perde alvo; volta.
- Teste de **sobrevivência**: curva de fome/sede/temperatura conforme tabela.
- Teste de **rede**: dois peers trocam inventário/ movimentos sem divergência após 5 min.
- **Visual:** screenshot em 6 horas do dia + chuva + noite com lanterna para checar leitura.
- **Perf:** 60 fps em 1080p com 100 zumbis; `Modo Fraco` ≥ 30 fps em hardware modesto.

## 19. ESCOPO — O QUE FICA DE FORA (por ora)
Voz espacial 3D, mods/ workshop, servidores dedicados com contas, anticheat forte, 3ª pessoa/ 1ª pessoa, física de objetos soltos, helicópteros pilotáveis, destruição total de prédios.

## 20. PROMPT-RESUMO PARA CONSTRUIR
> Construa em `dayz_kharnov/` um jogo web 2D isométrico (2:1) de sobrevivência zumbi multiplayer inspirado em DayZ, com arte pixel procedural estilo TheoTown/Project Zomboid e estética vintage 1987 (paleta restrita, grão, vinheta, UI de papel). 5 mapas reais (Moscou, Rio de Janeiro, Alasca, Cairo, Pripyat) cada um grande por chunks e com locais icônicos, 120 armas de fogo reais (nomes de modelos verdadeiros), prédios com interiores e andares, inventário em grade com roupas, stats de sobrevivência (sangue, fome, sede, temperatura, doenças, fraturas), zumbis com visão/audição e hordas, armas de fogo e corpo a corpo, crafting, caça/pesca, construção de bases, veículos, clima/dia-noite, eventos dinâmicos, online P2P via PeerJS com persistência em IndexedDB. Sem assets externos. Siga o roadmap M0→M10 do DOSSIE.md, testando a lógica headless em Node.
