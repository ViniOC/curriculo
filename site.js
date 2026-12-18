(function () {
  'use strict';
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Ícones em pixel: cada letra é uma cor da paleta, e ponto é transparente.
  var PALETA = { a: '#a8503f', x: '#1b1b3a', s: '#ecc0a0', h: '#2a1c17', m: '#4a2f22', l: '#f4f8fa', k: '#1b1b3a', r: '#e8412c', y: '#ffc531', c: '#fff4d6', o: '#d9822b', b: '#6fc3ef', g: '#46b978', w: '#ffffff', p: '#ff7ac6', n: '#4a4f8f' };
  var ICONES = {
    pizza: ['..kkkkkkkkkk..', '.kyyyyyyyyyyk.', '.kooooooooook.', '..kyyryyyyyk..', '..kyyyyyryyk..', '...kyryyyyk...', '...kyyyyyyk...', '....kyyryk....', '....kyyyyk....', '.....kyyk.....', '.....kyyk.....', '......kk......'],
    caixa: ['..kkkkkkkkkk..', '..kbbbbbbbbk..', '..kbwwbbbbbk..', '..kbbbbbwbbk..', '..kkkkkkkkkk..', '......kk......', '.kkkkkkkkkkkk.', '.kcrcrcrcrcck.', '.kccccccccccK.', '.kcycycycycck.', '.kkkkkkkkkkkk.', '..kk......kk..'],
    servidor: ['.kkkkkkkkkkkk.', '.knnnnnnnngnk.', '.knwwwwnnnrnk.', '.kkkkkkkkkkkk.', '.knnnnnnnngnk.', '.knwwwwnnngnk.', '.kkkkkkkkkkkk.', '.knnnnnnnnynk.', '.knwwwwnnngnk.', '.kkkkkkkkkkkk.', '...kk....kk...', '..kkkk..kkkk..'],
    relogio: ['.kkkkkkkkkkkk.', 'kbbbbbbbbbbbbk', 'kbbyybbbbbbbbk', 'kbbyybbbbbbbbk', 'kbbbbwwbwwbbbk', 'kbbbbwbbwbbbbk', 'kbbbbwwbwwbbbk', 'kbbbbbbbbbbbbk', 'kggggggggggggk', '.kkkkkkkkkkkk.', '....kkkkkk....', '...kkkkkkkk...'],
    prancheta: ['....kkkkkk....', '..kkkyyyykkk..', '..kcckkkkcck..', '..kccccccccK..', '..kcrrrrcccK..', '..kccccccccK..', '..kcrrrrrrcK..', '..kccccccccK..', '..kcrrrcccck..', '..kccccccccK..', '..kkkkkkkkkk..', '..............'],
    codigo: ['kkkkkkkkkkkkkk', 'knnnnnnnnnnnnk', 'kkkkkkkkkkkkkk', 'k............k', 'k..g.........k', 'k...g...yyy..k', 'k....g.......k', 'k...g........k', 'k..g.........k', 'k............k', 'kkkkkkkkkkkkkk', '..............'],
    banco: ['...kkkkkkkk...', '.kkbbbbbbbbkk.', '.kbbbbbbbbbbk.', '.kkbbbbbbbbkk.', '.knkkkkkkkknk.', '.knnnnnnnnnnk.', '.kkknnnnnnkkk.', '.knkkkkkkkknk.', '.knnnnnnnnnnk.', '.kkknnnnnnkkk.', '...kkkkkkkk...', '..............'],
    nuvem: ['..............', '.....kkkkk....', '....kwwwwwk...', '..kkkwwwwwwk..', '.kwwwwwwwwwwk.', 'kwwwwwwwwwwwwk', 'kwbbwwwwwbbwwk', 'kwwwwwwwwwwwwk', '.kkkkkkkkkkkk.', '...r..y..g....', '..............', '..............'],
    faisca: ['......kk......', '......ky......', '.....kyyk.....', '.....kyyk.....', '..kkkyyyykkk..', 'kkyyyywwyyyykk', '..kkkyyyykkk..', '.....kyyk.....', '.....kyyk.....', '......ky......', '......kk......', '..............'],
    balao: ['.kkkkkkkkkkkk.', 'kwwwwwwwwwwwwk', 'kwwwwwwwwwwwwk', 'kwwkwwkwwkwwwk', 'kwwwwwwwwwwwwk', 'kwwwwwwwwwwwwk', '.kkkwwkkkkkkk.', '...kwwk.......', '...kwk........', '...kk.........', '..............', '..............']
  };
  function pintarIcone(el) {
    var linhas = ICONES[el.dataset.icone]; if (!linhas) return;
    var c = document.createElement('canvas');
    c.width = 14; c.height = linhas.length;
    var g = c.getContext('2d');
    linhas.forEach(function (l, y) {
      for (var x = 0; x < l.length; x++) {
        var cor = PALETA[l[x].toLowerCase()]; if (cor) { g.fillStyle = cor; g.fillRect(x, y, 1, 1); }
      }
    });
    c.style.cssText = 'width:100%;height:auto;display:block;image-rendering:pixelated';
    el.appendChild(c);
  }
  document.querySelectorAll('[data-icone]').forEach(pintarIcone);

  // Os cartões de projeto entram girando uma vez.
  var cartoes = document.querySelectorAll('.cartao');
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); obs.unobserve(e.target); } });
    }, { threshold: .15 });
    cartoes.forEach(function (c) { obs.observe(c); });
  } else cartoes.forEach(function (c) { c.classList.add('visto'); });

  var cv = document.getElementById('mundo'), palco = document.getElementById('palco');
  var g = cv.getContext('2d', { alpha: false });
  var CHAO = 26, W = 0, H = 0, charTela = 0, S = 1;

  // Roteiro: em cada parada o personagem espera, e entre elas caminha.
  var PARADAS = [
    { x: 400, ano: 2023 }, { x: 690, ano: 2024 }, { x: 970, ano: 2025 }, { x: 1240, ano: 2026 },
    { x: 1460, ano: 2026 }, { x: 1670, ano: 2026 }, { x: 1970, ano: 2026 }
  ];
  var INICIO = 40, FIM_MUNDO = 2300;
  var fatias = (function () {
    var lista = [], capa = .06, espera = .085, resto = (1 - capa - espera * PARADAS.length) / PARADAS.length, t = capa, x0 = INICIO;
    PARADAS.forEach(function (p, i) {
      lista.push({ t0: t, t1: t + resto, x0: x0, x1: p.x, tipo: 'anda', i: i }); t += resto;
      lista.push({ t0: t, t1: t + espera, x0: p.x, x1: p.x, tipo: 'para', i: i }); t += espera; x0 = p.x;
    });
    return lista;
  })();

  // Céu ao longo da história: manhã, dia, pôr do sol e noite.
  var CEUS = [
    { p: 0, a: '#7fd0f5', b: '#ffe9b8' }, { p: .3, a: '#4fa8ea', b: '#bfe6f5' }, { p: .52, a: '#4a8fdd', b: '#ffd9a0' },
    { p: .63, a: '#5a3f9e', b: '#ff8f6b' }, { p: .7, a: '#2c2670', b: '#d9568c' }, { p: .78, a: '#15173f', b: '#3a2f7d' }, { p: 1, a: '#0e1033', b: '#272a6b' }
  ];
  function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function mistura(a, b, t) { var x = hex(a), y = hex(b); return 'rgb(' + Math.round(x[0] + (y[0] - x[0]) * t) + ',' + Math.round(x[1] + (y[1] - x[1]) * t) + ',' + Math.round(x[2] + (y[2] - x[2]) * t) + ')'; }
  function misturaRgb(r, b, t) { var y = hex(b); return 'rgb(' + Math.round(r[0] + (y[0] - r[0]) * t) + ',' + Math.round(r[1] + (y[1] - r[1]) * t) + ',' + Math.round(r[2] + (y[2] - r[2]) * t) + ')'; }
  function ceu(p) {
    for (var i = 0; i < CEUS.length - 1; i++) if (p <= CEUS[i + 1].p) {
      var t = (p - CEUS[i].p) / (CEUS[i + 1].p - CEUS[i].p);
      return { a: mistura(CEUS[i].a, CEUS[i + 1].a, t), b: mistura(CEUS[i].b, CEUS[i + 1].b, t), ah: [i, t] };
    }
    return { a: CEUS[6].a, b: CEUS[6].b };
  }
  function rgb(s) { return s.match(/\d+/g).map(Number); }
  var escuro = 0;
  // Pinta a cor de dia e escurece conforme a noite chega.
  function C(h) { return escuro ? misturaRgb(hex(h), '#141640', escuro * .68) : h; }
  // Formas em blocos, posicionadas no pixel real da tela: o desenho continua quadrado e o movimento fica contínuo.
  function R(x, y, w, h, c) {
    var a = Math.round(x * S), b = Math.round(y * S);
    g.fillStyle = c; g.fillRect(a, b, Math.round((x + w) * S) - a, Math.round((y + h) * S) - b);
  }
  function acesa(h) { return escuro > .42 ? h : null; }

  var semente = 7; function rnd() { semente = (semente * 16807) % 2147483647; return semente / 2147483647; }
  var estrelas = [], nuvens = [], cidade = [];
  for (var s = 0; s < 150; s++) estrelas.push({ x: rnd() * 1000, y: rnd() * 130, f: rnd() * 6 });
  for (var n = 0; n < 22; n++) nuvens.push({ x: rnd() * 1300, y: 12 + rnd() * 60, w: 18 + rnd() * 30 });
  for (var c = 0, cx = 0; cx < 1800; c++) { var cw = 16 + rnd() * 26 | 0; cidade.push({ x: cx, w: cw, h: 22 + rnd() * 46 | 0, j: rnd() }); cx += cw + (rnd() * 6 | 0); }

  // Personagem de corpo inteiro: o busto é o avatar do app Financeiro e o corpo foi desenhado em
  // alta resolução continuando a camisa; o conjunto foi reduzido de uma vez para pixel art. Mesmos
  // dados em ViniOC/assets/gerar.py; mudou aqui, mude lá. Cada pixel vale ESCALA bloco da cena.
  var PELE = {"a": "#2a1812", "b": "#2d2326", "c": "#2a1811", "d": "#21130d", "e": "#4b3932", "f": "#2a1710", "g": "#2e1b13", "h": "#3b2014", "i": "#42271b", "j": "#9d725c", "k": "#794832", "l": "#e4875c", "m": "#fdab7c", "n": "#e1a17d", "o": "#000000", "p": "#3c4570", "q": "#e5cebf", "r": "#f2b28a", "s": "#f1dbcc", "t": "#fcece0", "u": "#f4e1d4", "v": "#fae9dc", "w": "#fbecdf", "x": "#eddccf", "y": "#fbebde", "z": "#313552", "A": "#343e6d", "B": "#343e6e"};
  var CORPO = [
    '.............................................................',
    '...........................aaaaaaaa..........................',
    '..........................abbcdcbbba.........................',
    '.......................aaaefghiihgcbaa.......................',
    '......................addghiiiehhiicddaa.....................',
    '...................aaadgiiigiigiiihfiidbaaa..................',
    '..................adgdhihgcdgifdgiihdiifbbba.................',
    '..................agghfdfcffdghhddhigfidhdiaa................',
    '.................aacghgddhgggddcgddhhdidhihbca...............',
    '................abbgghhihhhffggfdddfgdgdhihgjea..............',
    '................adhhddfhhhhhiifffddddddfhhhgbha..............',
    '................adfghfdddfhhhiklljlkihdffgfgifa..............',
    '...............adhfffddkkkgijlllmmmljlidfghigcea.............',
    '...............adhffdgjljlllllmmmmmmlnkiidgggdjca............',
    '..............abgfghgklmmmmmmmmmmmmmnkkllifhhicea............',
    '..............abdghhijmmmmmmmmmmmmmmmmmmmjhdffda.............',
    '..............adhghfenmmmmmmmmmmmmmmmmmmmlkdfgda.............',
    '..............adfgffjmmkfgikjmmmmmmmmmmmmmjhgfda.............',
    '..............abdfdkmnegiiihfilmmmmmmmmmmmnidgba.............',
    '..............aeddgljkjjjkkkghjmmmmmnnmmmmlifha..............',
    '..............aedddkkjlllllljkjmmmnkgffhknmggfa..............',
    '..............ajniemjljkddiklliiejkihfhihkmdgda..............',
    '.............aelljkmjlkkkoddijkmlkklllljkhjddba..............',
    '.............aklllkmjllllljkkjkmmjkkkjjlljhdda...............',
    '.............akmlllmnklllllllklmmkeioeoejlkdda...............',
    '.............akmlnmmmlklmmmljjlmmkjjkiejelkoba...............',
    '.............akmllmmmmnjkkkkjllmmljlllllllejlea..............',
    '.............abmmlmmmmmmmmlllmmmmlklmmllllillea..............',
    '..............ajlkmmmmmmmlmlllmmmllkkjllljjllea..............',
    '...............ademmmmnkkjljjkllllllmljkjmklmba..............',
    '................aemmmmefiikkiikkikllmmmmmmjllpa..............',
    '................aemmmmkkdkjjjklkiijllmmmmnlmea...............',
    '................aemmmmlljjqqrllljkkiilmmmjjka................',
    '.................akmmmmmmllsttturlkhgimmmjba.................',
    '.................aenmmmmmmlllrqsqjijkkmmnea..................',
    '..................aemmmmmmmmllllllmmlmmmjea..................',
    '..................aekmmmmmmmllmmmmmmmmmnea...................',
    '...................abjmmmmmmljlmmmmmmmnea....................',
    '..................apdkkmmmmmmmmmmmmmmlba.....................',
    '.................apjjklikllnmmmmmmmnkda......................',
    '.................aeqjkmliekjlllllkkhjqba.....................',
    '................aaesjjmmlkihikkkhijkjqjbaa...................',
    '..............aabenvqjlmmllkkkiekllkjrqekbaa.................',
    '............aaokjjsvujjmmllllllllllkjqqnjjedaa...............',
    '...........abdqqvnuvvqelmmlllllllllknqqqjqnneea..............',
    '...........ajqvvqnwvvvqinmmllllllljjquqqnqqqqjba.............',
    '...........avuvsqnvvvvvqklmmlllllljqsvxqqqqqqsxea............',
    '...........auxsvvnvvvvvvnkjlllllljjsvvvuvjqqsssska...........',
    '........aaaasvvvvnvvvvqnqqkjlllllkqxnqwvvnqquvusqaaaa........',
    '.......acffjuvvwvnvwqnnnjvqjjmmmkqvqnnjxvqnuvvvuqccffa.......',
    '......afknquxuwvvqnnnqqrnnuxjlmjrvqnqqrnnnqvvvvqvuqnea.......',
    '......aixttvuquvvvsqqqqsqrjnxkjevqjqqqqqqsvvvvusvtttqia......',
    '.....acqtttwvssvvvwwvusvsqqqqjeqnnqqqssuvvwwvvquyttttnfa.....',
    '....afjttttvvsquvvvvwvvvvssqqjqjjqqssvvvvvtvvvqvvtttttjfa....',
    '....aevttttwvsqqvvvwtwttvvvxqnqnqsuuvvvvvvwvvsqvvtttttuea....',
    '...afntttttwvvqqvvvwyttttvvvqqqqxsvvvvvvvtvvvqqvvttttttjfa...',
    '...acqttttttvvsquvywtwtwtvvvqqqqusvvvvvvvvvvvsqvvttttttnca...',
    '...afqttttttvvuqqyvywtwvvvvvqqvvuqvvvvvvyvyvxqqvvttttttnfa...',
    '...acqtttsvuuvvqqyvvvvyyvyvvqqvvvqvvvvyvvvvvsqsvxtvstttqca...',
    '...afqttvsvuquvqqsvvyyyyvvuuqqvvvqvvvvvvvvvvsquustvsvttqfa...',
    '...afxttvsvuqqvqqqvvvyyvvvusqqvvvsvvvvvvvvvvsqvqqtvsvttqca...',
    '...afxttvstjjuvuuuttytttttvuuuuvvvtyyvyyyvxxsqxsjntsvttqfa...',
    '...actttvstjjtttttttttttttttttuvtttttttttusssssseqtsvttxfa...',
    '...agtttvstnktttttttttttttttttuvtttttttttusssssseqtsvttuca...',
    '...aitttvstqetttttttttttttttttuvtttttttttussssssgutsvtttca...',
    '...aitttustxhttttttttttttttttyvvtttttttttusssssqhttsutttga...',
    '...aetttusttguttttttttttttttttvvtttttttttusssssqettsutttia...',
    '...aetttustteqttttttttttttttttuvtttttttttusssssnkttsutttia...',
    '...aetttusttknttttttttttttttttuvtttttttttusssssjjttsutttea...',
    '...aeqqqqxttjnttttttttttttttttuvtttttttttusssssjjttsqqqqea...',
    '..aceeihcccigjttttttttttttttttvvtttttttttusssssjgiccchieefa..',
    '..acnssssqqkfjtttttttttttttttyvvtttttttttussssskfjqqssssjfa..',
    '..acjqqqsssjckttttttttttttttttuvtttttttttssssssecjsssqqqjfa..',
    '...afccccgihcettttttttttttttttuvtttttttttssssssifhigccccca...',
    '...afkkkkkkgagttttttttttttttttuvtttttttttsssssqfagkkkkkkfa...',
    '...aflmmmmliafxtttttttttttttttuvtttttttttsssssqfailmmmmjfa...',
    '...acjmmmmliafqtttttttttttttttvvtttttttttsssssncailmmmmjfa...',
    '...afjmmmmlgacnttttttttttttttyvvtttttttttsssssjcaglmmmmjfa...',
    '...afjmmmmlcafnvvvvvvvvvvvvvvvuuvvvvvvvvvsssssjfaflmmmmkfa...',
    '...acjmmmmlcafqsssssssssssssssssssssssssssssssncaflmmmmka....',
    '...afkmmmmlcaaqsssssssssssssssssssssssssssssssnaaflmmmmka....',
    '....akmmmmlcaaeeeeeeeeeeeeeehekkheeeeeeeeeeeeeiaaflmmmmka....',
    '....akmmmmlfaaciiiiiiiiiiiiigllliiiiiiiiiiiiiicaaflmmmmea....',
    '....aikggeja.aciiiiiiiiiiiiigllliiiiiiiiiiiiiicaacjecgkia....'
  ];
  var PERNAS = [
    [
      '....aijmmjifaafccccccccccccccieegcccccccccccccfaafilmmjha....',
      '...aclmmmmnga.agzzzzzzzzzzzzzcagzzzzzzzzzzzzzca.ahnmmmmlfa...',
      '...aemmmmmmka.abpAAAAAAAAAAAAbabpAAAAAAAAAAAAbaackmmmmmmea...',
      '...aemmmmmmka.abpAAAAAzAAAAAAbabpAAAAAzAAAAAAbaackmmmmmmea...',
      '...aclmmmmnga.abpAAAAAzAAAAAAbabpAAAAAzAAAAAAba.ahnmmmmlfa...',
      '....aijmmjia..abpAAAAAzAAAAAAbabpAAAAAzAAAAAAba.acilmmjha....',
      '.....afffca...abpAAAAAzAAAAAAbabpAAAAAzAAAAAAba..aacfcca.....',
      '......aaaa....abpAAAAAzAAAAAAbabpAAAAAzAAAAAAba....aaaa......',
      '..............abpAAAAAzAAAAAAbabpAAAAAzAAAAAAba..............',
      '..............abpAAAAAzAAAAAAbabpAAAAAzAAAAAAba..............',
      '..............abpAAAAAzAAAAAAbabpAAAAAzAAAAAAba..............',
      '..............abpAAAAAzAAAAAAbabpAAAAAzAAAAAAba..............',
      '..............abpAAAAAzAAAAAAbabpAAAAAzAAAAAAba..............',
      '..............abpAAAAAzAAAAAAbabpAAAAAzAAAAAAba..............',
      '..............abpAAAAAzAAAAAAbabpAAAAAzAAAAAAba..............',
      '.............aabpAAAAAzAAAAAAbabpAAAAAzAAAAAAbaa.............',
      '............acfcbbbbbbbbbbbbbcacbbbbbbbbbbbbbcfca............',
      '...........agiiiiiiiiiiiiiiiigffiiiiiiiiiiiiiiihca...........',
      '..........achiiiiiiiiiiiiiiiihcciiiiiiiiiiiiiiiiga...........',
      '..........acghhhhhhhhhhhhhhhhhcchhhhhhhhhhhhhhhhga...........',
      '...........achhhhhhhhhhhhhhhhgfchhhhhhhhhhhhhhhhca...........',
      '............acccccccccccccccccaafccccccccccccccfa............',
      '.............aaaaaaaaaaaaaaaaa..aaaaaaaaaaaaaaaa.............',
      '.............................................................'
    ],
    [
      '....aijmmjifaafccccccccccccccieegccccccccccccccaafilmmjha....',
      '...aclmmmmngaafbzzzzzzzzzzzzbfafbzzzzzzzzzzzzbfaahnmmmmlfa...',
      '...aemmmmmmkaagppAAAAAAAAAAAca.apBAAAAAAAAAAAAcackmmmmmmea...',
      '...aemmmmmmkafzpAAAAAAzAAAAbfa.azpAAAAzAAAAAAAzcckmmmmmmea...',
      '...aclmmmmngcbpBAAAAAzAAAAzca...azpAAAAzAAAAAAAbfhnmmmmlfa...',
      '....aijmmjifcApAAAAAzAAAAAba....acpBAAAAzAAAAAAzffilmmjha....',
      '.....afffcacbpAAAAAAzAAAAzca.....abpAAAAzAAAAAAAbaacfcca.....',
      '......aaaaacpBAAAAAzAAAAAba.......azpAAAAzAAAAAAzcaaaaa......',
      '.........afzpAAAAAzAAAAAzca.......acpBAAAAzAAAAAAbfa.........',
      '.........abpAAAAAzAAAAAAca.........abpAAAAzAAAAAAzca.........',
      '........acpBAAAAAzAAAAAzfa.........afzpAAAAzAAAAAAbfa........',
      '........azpAAAAAzAAAAAAca...........acpBAAAAzAAAAAAca........',
      '.......abpAAAAAzAAAAAAbca...........aczpAAAAAAAAAAAzca.......',
      '.......apBAAAAAzAAAAAzca.............acApAAAAzAAAAAAga.......',
      '......aApAAAAAzAAAAAAbfa.............afbppAAAAzAAAAAzfa......',
      '.....aczAAAAAzAAAAAAzca...............afzpAAAAAzAAAAAbaaa....',
      '.....afgbbbbbbbbbbbbca.................acbbbbbbbbbbbbcffca...',
      '....aciiiiiiiiiiiiiicfa................afiiiiiiiiiiiiiiiica..',
      '....aciiiiiiiiiiiiiihca................aciiiiiiiiiiiiiiiigca.',
      '....achhhhhhhhhhhhhhhca................achhhhhhhhhhhhhhhhgfa.',
      '....achhhhhhhhhhhhhhgfa................afghhhhhhhhhhhhhhhca..',
      '.....accccccccccccccfa..................afcccccccccccccccfa..',
      '......aaaaaaaaaaaaaaa....................aaaaaaaaaaaaaaaaa...',
      '.............................................................'
    ],
    [
      '....aijmmjifaafccccccccccccccieegccccccccccccccaafilmmjha....',
      '...aclmmmmnga.afbzzzzzzzzzzzzbfbzzzzzzzzzzzzbfa.ahnmmmmlfa...',
      '...aemmmmmmka.acpAAAAAAAAAAAAzczpAAAAAAAAAAAzfaackmmmmmmea...',
      '...aemmmmmmka.acpBAAAAzAAAAAAzcApAAAAAzAAAAAzcaackmmmmmmea...',
      '...aclmmmmnga..azpAAAAzAAAAAAAcpBAAAAAzAAAAAba..ahnmmmmlfa...',
      '....aijmmjia...abpAAAAAzAAAAAzbpAAAAAzAAAAAAga..acilmmjha....',
      '.....afffca....acpAAAAAzAAAAAzzpAAAAAzAAAAAAca...aacfcca.....',
      '......aaaa.....afpBAAAAzAAAAAbzpAAAAAzAAAAAzfa.....aaaa......',
      '...............afzpAAAAzAAAAAgpBAAAAAzAAAAAzfa...............',
      '...............afzpAAAAAzAAAAcpAAAAAzAAAAAAba................',
      '................abpAAAAAzAAAzbpAAAAAzAAAAAAga................',
      '................acpBAAAAzAAAzzpAAAAAzAAAAAAca................',
      '................afApAAAAzAAAbABAAAAAzAAAAAzfa................',
      '................afzpAAAAAzAAbpAAAAAzAAAAAAzfa................',
      '................afbpAAAAAzAAbpAAAAAzAAAAAAba.................',
      '.................abpAAAAAzAzbBAAAAAzAAAAAAga.................',
      '.................acbbbbbbbbgcbbbbbbbbbbbbbcfaa...............',
      '.................ahiiiiiiiiigiiiiiiiiiiiiiiihca..............',
      '................achiiiiiiiihhiiiiiiiiiiiiiiihca..............',
      '................achhhhhhhhhgghhhhhhhhhhhhhhhhca..............',
      '................afghhhhhhhhgchhhhhhhhhhhhhhhhca..............',
      '.................afcccccccccccccccccccccccccca...............',
      '..................aaaaaaaaaaaaaaaaaaaaaaaaaaa................',
      '.............................................................'
    ]
  ];
  var ESCALA = .22;
  var FATIA = ['..kkkkkkk..', '.kyyyyyyyk.', '.koooooook.', '..kyryyyk..', '..kyyyryk..', '...kyryk...', '...kyyyk...', '....kyk....', '.....k.....'];
  var CORES = { h: '#2a1c17', s: '#ecc0a0', k: '#1b1b3a', g: '#1b1b3a', l: '#f4f8fa', m: '#4a2f22', a: '#a8503f', w: '#ffffff', c: '#bcc6df', d: '#27305e', t: '#3a2a22', y: '#ffc531', o: '#d9822b', r: '#e8412c' };
  function sprite(linhas, x, y, inverte, pal, z) {
    pal = pal || CORES; z = z || 1;
    for (var l = 0; l < linhas.length; l++) for (var i = 0; i < linhas[l].length; i++) {
      var ch = linhas[l][i]; if (ch === '.') continue;
      R(x + (inverte ? linhas[l].length - 1 - i : i) * z, y + l * z, z, z, pal[ch]);
    }
  }

  function janela(x, y, w, h, base, seed) {
    var luz = escuro > .42 && ((seed * 7) % 5 !== 0);
    R(x, y, w, h, luz ? '#ffd96b' : C(base));
    if (!luz) R(x, y, 1, h, C('#ffffff'));
  }
  function pizzaria(x, solo, t) {
    var l = 104, a = 66, e = x - l / 2, topo = solo - a;
    R(e + 74, topo - 18, 11, 20, C('#6e3b2a'));
    for (var f = 0; f < 3; f++) { var sobe = (t / 6 + f * 7) % 21; R(e + 77 + (Math.sin(sobe / 3) * 2 | 0), topo - 20 - sobe, 4 + (f % 2), 3, 'rgba(255,255,255,' + (.5 - sobe / 45) + ')'); }
    R(e, topo, l, a, C('#c75b3f'));
    for (var y = 0; y < a; y += 5) for (var i = (y % 10 ? 0 : 5); i < l; i += 10) R(e + i, topo + y, 9, 1, C('#a84a31'));
    R(e - 3, topo - 3, l + 6, 4, C('#7a3322'));
    R(e + 16, topo + 5, 72, 15, C('#fff4d6'));
    R(e + 18, topo + 7, 68, 11, C('#2a8a53'));
    for (var k = 0; k < 7; k++) R(e + 22 + k * 9, topo + 10, 6, 5, k % 2 ? C('#fff4d6') : C('#e8412c'));
    for (var w = 0; w < 14; w++) R(e + (2 + w * 7.1 | 0), topo + 24, 8, 8, w % 2 ? C('#fff4d6') : C('#e8412c'));
    janela(e + 8, topo + 35, 34, 24, '#8fd3ee', 1); janela(e + 62, topo + 35, 34, 24, '#8fd3ee', 2);
    R(e + 46, topo + 36, 13, 30, C('#5c2f1f')); R(e + 55, topo + 50, 2, 2, C('#ffc531'));
    if (escuro > .42) R(e + 8, solo, 88, 3, 'rgba(255,217,107,.3)');
  }
  function faculdade(x, solo, t) {
    var l = 118, a = 106, e = x - l / 2, topo = solo - a;
    R(e, topo, l, a, C('#f4f0ff')); R(e, topo, l, 8, C('#ed145b')); R(e + 2, solo - 18, l - 4, 18, C('#ed145b'));
    for (var f = 0; f < 5; f++) for (var c = 0; c < 6; c++) janela(e + 7 + c * 18, topo + 14 + f * 15, 13, 10, '#9bd6ee', f * 6 + c + 3);
    R(e + 50, solo - 15, 18, 15, C('#1b1b3a')); R(e + 58, solo - 15, 1, 15, C('#fff4d6'));
    R(x - 1, topo - 20, 2, 20, C('#6b6b86'));
    var d = (t >> 3) % 2; R(x + 1, topo - 20 + d, 12, 7, C('#ffc531')); R(x + 5, topo - 18 + d, 4, 3, C('#d9822b'));
  }
  function prefeitura(x, solo, t) {
    var l = 128, a = 74, e = x - l / 2, topo = solo - a;
    for (var i = 0; i < 16; i++) R(x - 8 - i * 3.6, topo - 18 + i, 16 + i * 7.2, 1, C('#ebe0c8'));
    R(e - 2, topo - 3, l + 4, 5, C('#c8b892'));
    R(e, topo + 2, l, a - 2, C('#f2e8d2'));
    for (var c = 0; c < 6; c++) { R(e + 8 + c * 22, topo + 4, 7, a - 12, C('#fffaf0')); R(e + 13 + c * 22, topo + 4, 2, a - 12, C('#d4c6a4')); }
    for (var w = 0; w < 5; w++) janela(e + 18 + w * 22, topo + 14, 10, 18, '#7fb9d6', w + 2);
    R(x - 8, solo - 28, 16, 28, C('#5a4a33'));
    R(e - 6, solo - 7, l + 12, 3, C('#c8b892')); R(e - 10, solo - 4, l + 20, 4, C('#b3a27e'));
    R(x - 1, topo - 44, 2, 28, C('#6b6b86'));
    var d = (t >> 3) % 2; R(x + 1, topo - 44 + d, 14, 9, C('#2f6fd6')); R(x + 1, topo - 41 + d, 14, 3, C('#fff4d6'));
  }
  function torre(x, solo, t) {
    var l = 88, a = 132, e = x - l / 2, topo = solo - a;
    R(e, topo, l, a, C('#27406f'));
    for (var f = 0; f < 11; f++) for (var c = 0; c < 6; c++) janela(e + 5 + c * 13, topo + 6 + f * 11, 11, 8, f % 3 ? '#57b6d9' : '#7fd0ea', f * 5 + c);
    R(e - 3, solo - 12, l + 6, 12, C('#1b1b3a')); R(x - 9, solo - 11, 18, 11, C('#8fe0f0')); R(x, solo - 11, 1, 11, C('#1b1b3a'));
    var gi = (t / 6) % 8, cx = x, cy = topo - 12;
    R(cx - 3, cy - 3, 7, 7, C('#ffc531'));
    var o = [[-9, 0], [-6, -4], [0, -6], [6, -4], [9, 0], [6, 4], [0, 6], [-6, 4]];
    o.forEach(function (p, i) { R(cx + p[0], cy + p[1], i === (gi | 0) ? 3 : 1, i === (gi | 0) ? 3 : 1, i === (gi | 0) ? '#e8412c' : C('#9fb2d6')); });
  }
  function loja(x, solo, t) {
    var l = 112, a = 66, e = x - l / 2, topo = solo - a;
    R(e, topo, l, a, C('#c75b3f'));
    R(e - 3, topo - 3, l + 6, 4, C('#7a3322'));
    var pisca = (t >> 4) % 6 !== 0;
    R(e + 14, topo + 3, 84, 13, '#1b1b3a');
    var c = pisca ? '#ff5a3c' : '#7a2a1c';
    for (var k = 0; k < 8; k++) R(e + 19 + k * 10, topo + 7, 6, 5, k % 2 ? c : '#ffc531');
    R(e + 7, topo + 22, 98, 40, '#ffe39a');
    R(e + 7, topo + 22, 98, 2, '#fff4d6');
    R(e + 14, topo + 30, 30, 21, '#1b1b3a'); R(e + 16, topo + 32, 26, 17, '#6fc3ef');
    for (var i = 0; i < 4; i++) R(e + 18, topo + 34 + i * 3, ((t >> 3) + i * 3) % 5 * 3 + 8, 2, i % 2 ? '#fff4d6' : '#2f6fd6');
    R(e + 26, topo + 51, 6, 4, '#1b1b3a'); R(e + 21, topo + 55, 16, 2, '#1b1b3a');
    R(e + 60, topo + 40, 34, 4, '#5c2f1f'); R(e + 64, topo + 44, 26, 18, '#7a3322'); R(e + 70, topo + 50, 14, 8, '#ff8a2a');
    if ((t >> 2) % 2) R(e + 73, topo + 53, 7, 3, '#ffd96b');
    var mx = e + l + 12;
    R(mx + 2, solo - 10, 18, 5, C('#e8412c')); R(mx + 15, solo - 18, 2, 10, C('#1b1b3a')); R(mx + 13, solo - 19, 7, 2, C('#1b1b3a'));
    R(mx, solo - 6, 6, 6, '#1b1b3a'); R(mx + 15, solo - 6, 6, 6, '#1b1b3a'); R(mx + 2, solo - 18, 9, 8, C('#fff4d6')); R(mx + 4, solo - 15, 5, 2, C('#e8412c'));
    R(e - 6, solo, l + 12, 3, 'rgba(255,217,107,.32)');
  }
  function casa(x, solo, t) {
    var l = 118, a = 56, e = x - l / 2, topo = solo - a;
    for (var i = 0; i < 25; i++) R(x - 8 - i * 3, topo - 25 + i, 16 + i * 6, 1, C('#5a3050'));
    R(e, topo, l, a, C('#94756b'));
    R(e + 40, topo + 8, 66, 38, '#0c0e2c'); R(e + 38, topo + 6, 70, 2, C('#fff4d6')); R(e + 38, topo + 46, 70, 2, C('#fff4d6')); R(e + 38, topo + 6, 2, 42, C('#fff4d6')); R(e + 106, topo + 6, 2, 42, C('#fff4d6'));
    R(e + 48, topo + 12, 18, 34, '#1b1b3a');
    for (var u = 0; u < 5; u++) {
      R(e + 50, topo + 14 + u * 6, 14, 5, '#3a3f7a');
      var v = ((t >> 2) + u * 3) % 7;
      R(e + 52, topo + 15 + u * 6, 1, 1, v > 1 ? '#46e88f' : '#0c5a30');
      R(e + 54, topo + 15 + u * 6, 1, 1, (v + 3) % 7 > 2 ? '#46e88f' : '#0c5a30');
      R(e + 56, topo + 15 + u * 6, 1, 1, u === 2 && (t >> 4) % 2 ? '#ffc531' : '#3a3f7a');
      R(e + 59, topo + 17 + u * 6, 4, 1, '#20234f');
    }
    R(e + 72, topo + 38, 30, 3, '#7a4b2a'); R(e + 75, topo + 41, 2, 7, '#7a4b2a'); R(e + 98, topo + 41, 2, 7, '#7a4b2a');
    R(e + 77, topo + 25, 18, 13, '#1b1b3a'); R(e + 78, topo + 26, 16, 11, '#272a7c');
    R(e + 80, topo + 28, 4, 3, '#fff4d6'); R(e + 86, topo + 28, 4, 3, '#fff4d6'); if ((t >> 3) % 2) R(e + 85, topo + 29, 1, 1, '#fff4d6');
    R(e + 79, topo + 33, 14, 2, '#46b978'); R(e + 79 + (t >> 4) % 10, topo + 33, 4, 2, '#ffc531');
    R(e + 10, topo + 16, 22, solo - topo - 16, C('#5c3a2e')); R(e + 27, solo - 18, 2, 2, C('#ffc531'));
    if (escuro > .42) R(e + 10, solo, 22, 3, 'rgba(255,217,107,.2)');
    for (var fx = 0; fx < 3; fx++) {
      var fp = ((t / 3) + fx * 22) % 66;
      R(e + l - fp, solo + 5, 2, 1, '#6fc3ef');
    }
  }
  var PREDIOS = [pizzaria, faculdade, prefeitura, torre, null, loja, casa];

  function poste(wx, cam, solo) {
    var sx = wx - cam; if (sx < -30 || sx > W + 30) return;
    R(sx, solo - 42, 2, 42, C('#2b2d55')); R(sx, solo - 42, 9, 2, C('#2b2d55'));
    if (escuro > .3) { R(sx + 6, solo - 41, 4, 3, '#ffe69b'); g.fillStyle = 'rgba(255,230,155,.1)'; g.beginPath(); g.moveTo((sx + 7) * S, (solo - 39) * S); g.lineTo((sx - 12) * S, solo * S); g.lineTo((sx + 26) * S, solo * S); g.fill(); }
    else R(sx + 6, solo - 41, 4, 3, C('#d6d6e8'));
  }

  function posicao(p) {
    for (var i = 0; i < fatias.length; i++) { var f = fatias[i]; if (p <= f.t1) { var k = Math.max(0, (p - f.t0) / (f.t1 - f.t0)); k = k * k * (3 - 2 * k); return { x: f.x0 + (f.x1 - f.x0) * k, f: f }; } }
    var u = fatias[fatias.length - 1]; return { x: u.x1, f: u };
  }

  var p = 0, xAnt = INICIO, tique = 0, pulo = 0, direcao = 1, passos = 0;
  function desenhar() {
    var pos = posicao(p), xw = pos.x;
    var andando = Math.abs(xw - xAnt) > .02;
    if (andando) { direcao = xw > xAnt ? 1 : -1; passos += Math.abs(xw - xAnt); }
    xAnt = xw;
    var cam = xw - charTela, solo = H - CHAO, tom = ceu(p);
    escuro = Math.max(0, Math.min(1, (p - .56) / .2));
    var a = rgb(tom.a), b = rgb(tom.b), passo = 5;
    for (var y = 0; y < solo; y += passo) {
      var k = Math.round(y / solo * 12) / 12;
      R(0, y, W, passo, 'rgb(' + (a[0] + (b[0] - a[0]) * k | 0) + ',' + (a[1] + (b[1] - a[1]) * k | 0) + ',' + (a[2] + (b[2] - a[2]) * k | 0) + ')');
    }
    if (escuro > .2) estrelas.forEach(function (e) {
      var ex = (e.x - cam * .03) % W; if (ex < 0) ex += W;
      if ((tique / 14 + e.f | 0) % 7 !== 0) R(ex, e.y * (solo / 130) | 0, 1, 1, 'rgba(255,255,255,' + Math.min(1, (escuro - .2) * 1.4) + ')');
    });
    // Sol desce até o horizonte; depois a lua sobe.
    var arco = Math.min(1, p / .66), sx = W * (.16 + arco * .62), sy = solo * .92 - Math.sin(Math.min(1, arco + .08) * Math.PI) * solo * .78;
    if (p < .72) { R(sx - 6, sy - 10, 12, 20, '#ffdc5e'); R(sx - 10, sy - 6, 20, 12, '#ffdc5e'); R(sx - 8, sy - 8, 16, 16, '#fff0a8'); }
    if (p > .66) { var lua = Math.min(1, (p - .66) / .2), lx = W * .72, ly = solo - lua * solo * .72; R(lx - 8, ly - 8, 16, 16, '#fff4d6'); R(lx - 4, ly - 10, 8, 20, '#fff4d6'); R(lx - 10, ly - 4, 20, 8, '#fff4d6'); R(lx - 3, ly - 3, 3, 3, '#d9cda8'); R(lx + 3, ly + 2, 2, 2, '#d9cda8'); }
    nuvens.forEach(function (n) {
      var nx = (n.x - cam * .12 + tique * .03) % (W + 60); if (nx < -60) nx += W + 120;
      var cor = mistura('#ffffff', '#4a4a8c', escuro), y = n.y * (solo / 130) | 0, w = n.w | 0;
      R(nx, y, w, 4, cor); R(nx + 5, y - 3, w - 10, 3, cor); R(nx + 3, y + 4, w - 6, 2, cor);
    });
    var corCidade = mistura('#a8cde3', '#1d1f55', escuro);
    cidade.forEach(function (c) {
      var ex = c.x - cam * .32; if (ex + c.w < 0 || ex > W) return;
      R(ex, solo - c.h, c.w, c.h, corCidade);
      if (escuro > .5) for (var ly = solo - c.h + 3; ly < solo - 4; ly += 6) for (var lx = 3; lx < c.w - 3; lx += 5) if (((c.j * 97 + lx * 3 + ly * 5) | 0) % 4 === 0) R(ex + lx, ly, 2, 2, '#ffd96b');
    });
    for (var pp = 80; pp < FIM_MUNDO; pp += 170) poste(pp + 50, cam, solo);

    PARADAS.forEach(function (st, i) {
      var f = PREDIOS[i]; if (!f) return;
      var sxx = st.x - cam; if (sxx < -110 || sxx > W + 110) return;
      f(sxx, solo, tique);
    });

    R(0, solo, W, 6, C('#b5b3c6'));
    for (var q = -(cam % 18) - 18; q < W; q += 18) R(q, solo, 1, 6, C('#8e8ca6'));
    R(0, solo + 6, W, 2, C('#6f6d88'));
    R(0, solo + 8, W, CHAO - 8, C('#3b3d5e'));
    for (var fa = -(cam % 34) - 34; fa < W; fa += 34) R(fa, solo + 16, 16, 2, C('#ffc531'));

    // Ciclo de quatro poses, ligado à distância percorrida: os pés acompanham o chão.
    var quadro = andando ? [1, 0, 2, 0][(passos / 3.5 | 0) % 4] : 0;
    var ar = pulo > 0 ? Math.sin((1 - pulo / 22) * Math.PI) * 18 : 0;
    var balanco = andando ? -Math.abs(Math.sin(passos / 14 * Math.PI)) * 1.2 : calmo ? 0 : Math.sin(tique / 9) * .5;
    var alto = (CORPO.length + PERNAS[0].length) * ESCALA, px = charTela - CORPO[0].length * ESCALA / 2, py = solo - alto - ar;
    R(charTela - 4, solo, 8 - ar / 4, 2, 'rgba(27,27,58,.25)');
    sprite(CORPO, px, py + balanco, direcao < 0, PELE, ESCALA);
    sprite(PERNAS[pulo > 0 ? 1 : quadro], px, py + CORPO.length * ESCALA + Math.min(0, balanco) * .3, direcao < 0, PELE, ESCALA);
    var fy = py - 11 + balanco * .6 + (calmo ? 0 : Math.sin(tique / 7) * 1.6);
    sprite(FATIA, charTela - 5.5, fy, (tique >> 5) % 2 === 1);
    // Abertura: blocos se desfazem e revelam a cena.
    if (cortina.length) {
      var agora = performance.now() - inicioCortina;
      for (var bl = 0; bl < cortina.length; bl++) if (cortina[bl].t > agora) R(cortina[bl].x, cortina[bl].y, 10, 10, '#15173f');
      if (agora > 950) cortina = [];
    }
  }

  var cortina = [], inicioCortina = 0;
  function abrirCortina() {
    if (calmo) return;
    cortina = [];
    for (var y = 0; y < H; y += 10) for (var x = 0; x < W + 10; x += 10) cortina.push({ x: x, y: y, t: Math.random() * 900 });
    inicioCortina = performance.now();
  }

  function medir() {
    var w = cv.clientWidth, h = cv.clientHeight, retrato = w < h * .9;
    var dpr = Math.min(devicePixelRatio || 1, 2);
    H = retrato ? 250 : 170;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    S = cv.height / H; W = cv.width / S;
    charTela = Math.round(W * (retrato ? .5 : .24));
    palcoTopo = palco.offsetTop; palcoTotal = palco.offsetHeight - innerHeight;
    alvo = p = Math.max(0, Math.min(1, ((scrollY || 0) - palcoTopo) / palcoTotal));
  }

  var capa = document.getElementById('capa'), ano = document.getElementById('ano'), barra = document.getElementById('progresso');
  var paradasEl = [].slice.call(document.querySelectorAll('.parada'));
  var alvo = 0, palcoTopo = 0, palcoTotal = 1, ativaAtual = null, anoExibido = null;
  function aoRolar() { alvo = Math.max(0, Math.min(1, (scrollY - palcoTopo) / palcoTotal)); }
  function atualizarInterface() {
    var pos = posicao(p), ativa = pos.f.tipo === 'para' ? pos.f.i : -1;
    if (ativa !== ativaAtual) {
      ativaAtual = ativa;
      paradasEl.forEach(function (el, i) { el.classList.toggle('ativa', i === ativa); el.setAttribute('aria-hidden', i === ativa ? 'false' : 'true'); });
    }
    var saida = Math.min(1, p / .05);
    capa.style.opacity = 1 - saida * saida;
    capa.style.transform = 'translateY(' + (-saida * 9).toFixed(2) + 'vh)';
    capa.style.visibility = saida >= 1 ? 'hidden' : 'visible';
    var anoAtual = 2023;
    for (var i = 0; i < PARADAS.length; i++) if (pos.x >= PARADAS[i].x - 40) anoAtual = PARADAS[i].ano;
    if (anoAtual !== anoExibido) { anoExibido = anoAtual; ano.textContent = anoAtual; }
    barra.style.transform = 'scaleX(' + p.toFixed(4) + ')';
  }

  cv.addEventListener('click', function () { if (pulo <= 0) pulo = 22; });
  addEventListener('resize', function () { medir(); aoRolar(); atualizarInterface(); });
  addEventListener('scroll', aoRolar, { passive: true });

  var visivel = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; }, {}).observe(cv);
  // A rolagem define o alvo; o personagem chega até ele com suavidade, em qualquer taxa de quadros.
  var ult = 0;
  function laco(ts) {
    requestAnimationFrame(laco);
    var dt = Math.min(100, ts - ult || 16); ult = ts;
    if (!visivel || document.hidden) { p = alvo; return; }
    tique = ts / 33.3;
    if (pulo > 0) pulo -= dt / 33.3;
    p = calmo ? alvo : p + (alvo - p) * (1 - Math.exp(-dt / 130));
    if (Math.abs(alvo - p) < .00002) p = alvo;
    atualizarInterface();
    desenhar();
  }
  medir(); aoRolar(); atualizarInterface(); abrirCortina();
  requestAnimationFrame(laco);
})();
