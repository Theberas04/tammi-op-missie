// Geluid en trillen voor Tammi op missie.
//
// Alle geluiden worden door de browser zelf gemaakt (WebAudio): er hoeven dus geen
// geluidsbestanden mee in de app en de app blijft volledig offline. De klankentabel
// staat los van het afspelen, zodat een gewone proef kan natrekken dat elke soort
// die het spel vraagt ook echt bestaat — en dat er geen soort in de tabel staat die
// niemand gebruikt.
//
// Elk hoofdstuk heeft daarnaast zijn eigen deuntje. Dat wordt noot voor noot
// ingepland zodra de missie begint en weer stilgezet als de missie klaar is.
(function () {
  "use strict";

  // soort -> { tonen: [frequenties], duur: seconden, golf: oscillatorvorm, volume }
  var KLANKEN = {
    tik: { tonen: [740], duur: 0.05, golf: "sine", volume: 0.07 },
    graven: { tonen: [110, 90], duur: 0.09, golf: "sawtooth", volume: 0.05 },
    vondst: { tonen: [660, 990], duur: 0.16, golf: "triangle", volume: 0.16 },
    blaf: { tonen: [340, 190], duur: 0.13, golf: "square", volume: 0.10 },
    gehaald: { tonen: [523, 659, 784, 1047], duur: 0.50, golf: "triangle", volume: 0.16 },
    afgelopen: { tonen: [330, 262, 196], duur: 0.60, golf: "sine", volume: 0.14 },
    munt: { tonen: [988, 1319], duur: 0.14, golf: "sine", volume: 0.11 },
    record: { tonen: [784, 988, 1175], duur: 0.44, golf: "triangle", volume: 0.15 },
    medaille: { tonen: [659, 880, 1109, 1319], duur: 0.60, golf: "sine", volume: 0.14 },
    reeks: { tonen: [523, 698, 880], duur: 0.40, golf: "triangle", volume: 0.14 },
    baas: { tonen: [196, 165, 147], duur: 0.42, golf: "sawtooth", volume: 0.12 }
  };

  // Hoe het toestel trilt, per soort (milliseconden, of een patroon van aan/uit).
  // Elk moment heeft zo zijn eigen ritme: een vondst is twee korte tikjes, een
  // medaille een kort roffeltje, een wolf een diepe dreun.
  var TRILLEN = {
    tik: 10,
    graven: 6,
    vondst: [16, 28, 24],
    blaf: [34, 44, 34],
    gehaald: [28, 46, 28, 46, 80],
    afgelopen: [120, 70, 120],
    munt: [12, 34, 12],
    record: [36, 54, 36, 54, 110],
    medaille: [46, 38, 46, 38, 46, 38, 90],
    reeks: [24, 34, 24, 34, 48],
    baas: [64, 48, 64]
  };

  // ------------------------------------------------------------ deuntje per hoofdstuk
  // Vijf noten uit een pentatonische ladder: die klinkt nooit vals, ook niet als je
  // hem oneindig laat rondlopen. De grondtoon stijgt per vijf hoofdstukken en de
  // golfvorm wisselt mee, zodat het mosbos anders klinkt dan het moeras.
  var LADDER = [0, 2, 4, 7, 9, 12, 9, 7];
  var GRONDTONEN = [196.00, 220.00, 233.08, 261.63, 293.66, 311.13, 174.61];
  var GOLVEN = ["triangle", "sine", "triangle", "sine", "square"];
  var NOOT = 0.34;          // seconden per noot

  function melodieVoor(hoofdstuk) {
    var hs = Math.max(0, Math.floor(Number(hoofdstuk) || 0));
    // De grondtoon wisselt per hoofdstuk (7 tonen) en de ladder begint per
    // hoofdstuk op een andere tree (8 standen). Zeven en acht zijn onderling
    // ondeelbaar, dus elk hoofdstuk krijgt zijn eigen deuntje: pas na 56
    // hoofdstukken zou een deuntje terugkomen.
    var grond = GRONDTONEN[hs % GRONDTONEN.length];
    var golf = GOLVEN[hs % GOLVEN.length];
    var begin = hs % LADDER.length;
    var noten = [];
    for (var i = 0; i < LADDER.length; i++) {
      var stap = LADDER[(begin + i) % LADDER.length];
      noten.push(Math.round(grond * Math.pow(2, stap / 12) * 100) / 100);
    }
    return { noten: noten, golf: golf, noot: NOOT, volume: 0.045, grond: grond };
  }

  var aan = true;              // al het geluid en trillen
  var muziek = true;           // alleen het deuntje
  var ctx = null;
  var wakkerGemaakt = false;
  var muziekTikker = null;     // setInterval die de noten inpland
  var muziekKring = null;      // huidige melodie
  var muziekPlek = 0;
  var muziekHoofdstuk = -1;

  function context() {
    if (ctx) return ctx;
    var Maker = window.AudioContext || window.webkitAudioContext;
    if (!Maker) return null;
    try { ctx = new Maker(); } catch (e) { ctx = null; }
    return ctx;
  }

  // Een browser laat geluid pas toe nadat de speler iets heeft aangeraakt.
  function wakker() {
    var c = context();
    if (c && c.state === "suspended" && c.resume) {
      try { c.resume(); } catch (e) { /* de browser weigerde */ }
    }
    wakkerGemaakt = true;
    return !!c;
  }

  function tril(soort) {
    if (!aan) return false;
    var patroon = TRILLEN[soort];
    if (!patroon) return false;
    try {
      if (navigator.vibrate) return navigator.vibrate(patroon);
    } catch (e) { /* dit toestel wil niet trillen */ }
    return false;
  }

  function toon(c, freq, golf, volume, t0, lengte) {
    var osc = c.createOscillator();
    var versterker = c.createGain();
    osc.type = golf;
    osc.frequency.setValueAtTime(freq, t0);
    versterker.gain.setValueAtTime(0.0001, t0);
    versterker.gain.exponentialRampToValueAtTime(volume, t0 + 0.012);
    versterker.gain.exponentialRampToValueAtTime(0.0001, t0 + lengte);
    osc.connect(versterker);
    versterker.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + lengte + 0.02);
  }

  function speel(soort) {
    tril(soort);
    if (!aan || !wakkerGemaakt) return false;
    var klank = KLANKEN[soort];
    if (!klank) return false;
    var c = context();
    if (!c) return false;
    var begin = c.currentTime;
    var per = klank.duur / klank.tonen.length;
    for (var i = 0; i < klank.tonen.length; i++) {
      var t0 = begin + i * per;
      var freq = klank.tonen[i];
      if (klank.tonen.length > 1 && i === klank.tonen.length - 1) {
        var osc = c.createOscillator();
        var versterker = c.createGain();
        osc.type = klank.golf;
        osc.frequency.setValueAtTime(freq, t0);
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq * 0.6), t0 + per);
        versterker.gain.setValueAtTime(0.0001, t0);
        versterker.gain.exponentialRampToValueAtTime(klank.volume, t0 + 0.012);
        versterker.gain.exponentialRampToValueAtTime(0.0001, t0 + per);
        osc.connect(versterker);
        versterker.connect(c.destination);
        osc.start(t0);
        osc.stop(t0 + per + 0.02);
      } else {
        toon(c, freq, klank.golf, klank.volume, t0, per);
      }
    }
    return true;
  }

  // ---------------------------------------------------------------- het deuntje
  function speelNootNui() {
    if (!aan || !muziek || !muziekKring) return false;
    var c = context();
    if (!c || !wakkerGemaakt) return false;
    var noot = muziekKring.noten[muziekPlek % muziekKring.noten.length];
    muziekPlek++;
    toon(c, noot, muziekKring.golf, muziekKring.volume, c.currentTime + 0.02, muziekKring.noot * 0.92);
    return true;
  }

  function startMelodie(hoofdstuk) {
    stopMelodie();
    var hs = Math.max(0, Math.floor(Number(hoofdstuk) || 0));
    muziekHoofdstuk = hs;
    muziekKring = melodieVoor(hs);
    muziekPlek = 0;
    if (!aan || !muziek || !window.setInterval) return false;
    speelNootNui();
    muziekTikker = window.setInterval(speelNootNui, Math.round(muziekKring.noot * 1000));
    return true;
  }

  function stopMelodie() {
    if (muziekTikker && window.clearInterval) window.clearInterval(muziekTikker);
    muziekTikker = null;
    muziekKring = null;
    muziekPlek = 0;
    muziekHoofdstuk = -1;
    return true;
  }

  // ------------------------------------------------------------ sfeer per hoofdstuk
  // Elf hoofdstukken? Nee: elk hoofdstuk heeft zijn eigen deuntje (hierboven) én een
  // eigen SFEER. De sfeer geeft het hoofdstuk een eigen achtergrondgeluid (vogels,
  // water, wind of holle stilte) en een eigen naam die het spel in de HUD laat zien.
  // De sferen wisselen elkaar af, zodat het bos nooit hetzelfde klinkt.
  var SFEREN = [
    { naam: "Warme namiddag", achtergrond: "vogels" },
    { naam: "Vochtig moeras", achtergrond: "water" },
    { naam: "Donker dennenbos", achtergrond: "wind" },
    { naam: "Holle stilte", achtergrond: "stil" },
    { naam: "Zomerweide", achtergrond: "krekels" },
    { naam: "Kabbelende beek", achtergrond: "beek" }
  ];
  function sfeerVoor(hoofdstuk) {
    var hs = Math.max(0, Math.floor(Number(hoofdstuk) || 0));
    return SFEREN[hs % SFEREN.length];
  }

  // ------------------------------------------------------------ voetstappen
  // Tammi's poten klinken anders per ondergrond. Elk geluid is een korte ruisstoot
  // met een eigen filter, doorslag en toon. Geen bestanden: het komt allemaal uit de
  // oscillator en de ruisbuffer hieronder.
  var STAPPEN = {
    // zand: een zachte, dove sis, als een poot in droog zand
    zand: { lengte: 0.09, freq: 2600, filter: "highpass", vol: 0.045, noot: 0 },
    // mos: bijna geruisloos, zacht en laag
    mos: { lengte: 0.07, freq: 500, filter: "lowpass", vol: 0.028, noot: 0 },
    // steen: een korte, scherpe klik tegen harde grond
    steen: { lengte: 0.05, freq: 1800, filter: "bandpass", vol: 0.05, noot: 320, golf: "square", nootVol: 0.035, nootLengte: 0.045 },
    // water: een plons met een nare toon die wegzakt
    water: { lengte: 0.16, freq: 900, filter: "lowpass", vol: 0.05, noot: 420, golf: "sine", nootVol: 0.05, nootLengte: 0.14, glij: true },
    // sneeuw: een korte, koude crunch
    sneeuw: { lengte: 0.11, freq: 3200, filter: "highpass", vol: 0.05, noot: 0 },
    // bladeren: een droog geritsel dat net iets langer nasuddert
    bladeren: { lengte: 0.14, freq: 2200, filter: "bandpass", vol: 0.05, noot: 0 }
  };
  function ruisStoot(c, t0, lengte, freq, soortFilter, vol) {
    var n = Math.max(1, Math.floor(c.sampleRate * lengte));
    var buffer = c.createBuffer(1, n, c.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < n; i++) {
      // aan het begin vol, daarna snel stil: een korte stoot in plaats van een sis
      var demp = Math.pow(1 - i / n, 1.6);
      data[i] = (Math.random() * 2 - 1) * demp;
    }
    var src = c.createBufferSource();
    src.buffer = buffer;
    var f = c.createBiquadFilter();
    f.type = soortFilter || "lowpass";
    f.frequency.value = freq;
    var g = c.createGain();
    g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(c.destination);
    src.start(t0);
  }
  function stap(ondergrond) {
    if (!aan || !wakkerGemaakt) return false;
    var c = context();
    if (!c) return false;
    var cfg = STAPPEN[ondergrond] || STAPPEN.mos;
    var t0 = c.currentTime;
    ruisStoot(c, t0, cfg.lengte, cfg.freq, cfg.filter, cfg.vol);
    if (cfg.noot) {
      if (cfg.glij) {
        var osc = c.createOscillator();
        var gg = c.createGain();
        osc.type = cfg.golf || "sine";
        osc.frequency.setValueAtTime(cfg.noot, t0);
        osc.frequency.exponentialRampToValueAtTime(Math.max(60, cfg.noot * 0.5), t0 + cfg.nootLengte);
        gg.gain.setValueAtTime(0.0001, t0);
        gg.gain.exponentialRampToValueAtTime(cfg.nootVol, t0 + 0.012);
        gg.gain.exponentialRampToValueAtTime(0.0001, t0 + cfg.nootLengte);
        osc.connect(gg); gg.connect(c.destination);
        osc.start(t0); osc.stop(t0 + cfg.nootLengte + 0.02);
      } else {
        toon(c, cfg.noot, cfg.golf || "sine", cfg.nootVol, t0, cfg.nootLengte);
      }
    }
    return true;
  }

  // ------------------------------------------------------------ het getik van de specht
  // De specht tikt tegen een stam. Je hoort het voor je hem ziet, en het wordt harder
  // als je dichterbij komt. Daarom krijgt deze klank een sterkte mee (0..1) in plaats
  // van een vaste klank uit de tabel: het volume volgt de afstand.
  function spechtKlop(sterkte) {
    if (!aan || !wakkerGemaakt) return false;
    var c = context();
    if (!c) return false;
    var v = Math.max(0.02, Math.min(1, Number(sterkte) || 0));
    var t0 = c.currentTime;
    // een houten klop: een korte droge ruisstoot tegen de bast plus een lage toon
    ruisStoot(c, t0, 0.045, 1500, "bandpass", 0.05 * v);
    toon(c, 470, "square", 0.05 * v, t0, 0.05);
    // de specht tikt vaak twee keer kort achter elkaar
    toon(c, 340, "square", 0.04 * v, t0 + 0.085, 0.045);
    return true;
  }

  // ------------------------------------------------------------ een vallende eikel
  // Een eikel valt uit de boom en tikt op de grond (v4.9, herfst). Een kort, dof tikje:
  // een droge ruisstoot met een lage, snel wegzakkende toon eronder. De sterkte volgt de
  // afstand tot Tammi, zodat een eikel dichtbij duidelijk hoorbaar is en ver weg zacht.
  function eikelTik(sterkte) {
    if (!aan || !wakkerGemaakt) return false;
    var c = context();
    if (!c) return false;
    var v = Math.max(0.02, Math.min(1, Number(sterkte) || 0));
    var t0 = c.currentTime;
    ruisStoot(c, t0, 0.055, 900, "bandpass", 0.06 * v);
    var osc = c.createOscillator();
    var g = c.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(220, t0);
    osc.frequency.exponentialRampToValueAtTime(90, t0 + 0.09);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.07 * v, t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
    osc.connect(g); g.connect(c.destination);
    osc.start(t0); osc.stop(t0 + 0.13);
    return true;
  }

  // ------------------------------------------------------------ het ijs kraakt
  // Je loopt voorzichtig over de dichtgevroren plas (v4.9, winter). Het ijs kraakt onder
  // je poten: een paar korte, droge knalletjes plus een lage dreun, alsof het ijs even
  // zucht. Elke stap klinkt weer anders doordat de knallen willekeurig geplaatst zijn.
  function ijsKraak(sterkte) {
    if (!aan || !wakkerGemaakt) return false;
    var c = context();
    if (!c) return false;
    var v = Math.max(0.05, Math.min(1, Number(sterkte) || 0.7));
    var t0 = c.currentTime;
    // lage dreun onder het ijs
    var dreun = c.createOscillator();
    var dg = c.createGain();
    dreun.type = "sine";
    dreun.frequency.setValueAtTime(120, t0);
    dreun.frequency.exponentialRampToValueAtTime(60, t0 + 0.5);
    dg.gain.setValueAtTime(0.0001, t0);
    dg.gain.exponentialRampToValueAtTime(0.06 * v, t0 + 0.05);
    dg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.55);
    dreun.connect(dg); dg.connect(c.destination);
    dreun.start(t0); dreun.stop(t0 + 0.6);
    // een paar droge knallen op willekeurige momenten
    for (var k = 0; k < 3; k++) {
      var w = t0 + 0.02 + Math.random() * 0.4;
      ruisStoot(c, w, 0.03, 2600 + Math.random() * 1600, "highpass", 0.05 * v);
      toon(c, 900 - k * 180, "square", 0.03 * v, w, 0.02);
    }
    return true;
  }

  // ------------------------------------------------------------ baasmuziek
  // Elke baas heeft zijn eigen deuntje. Het is GEEN korte loop: de noten worden één
  // keer ingepland en bouwen op (van laag en traag naar hoog en snel), zodat het de
  // spanning opvoert in plaats van te vervelen. De eindbaas krijgt het langste en
  // meest bijzondere deuntje. Stop het geluid als je de missie verlaat.
  var BAZEN = [
    { naam: "Grote schat",     golf: "sawtooth", noot: 0.30, grond: 147, opbouw: [0, 0, 3, 3, 5, 7, 5, 7, 10, 12] },
    { naam: "Doolhof",         golf: "square",   noot: 0.26, grond: 131, opbouw: [0, 2, 3, 5, 3, 7, 8, 7, 10, 12, 14] },
    { naam: "Nachtelijke baas", golf: "triangle", noot: 0.32, grond: 165, opbouw: [0, 3, 5, 3, 8, 7, 10, 12, 10, 15] },
    { naam: "Avondbaas",       golf: "sine",     noot: 0.34, grond: 110, opbouw: [0, 5, 7, 5, 10, 12, 10, 15, 17, 19] }
  ];
  // De eindbaas: het langste deuntje, met een diepe dreun eronder en twee stemmen.
  var EINDBAAS = { naam: "Schaduwwolf", golf: "sawtooth", noot: 0.24, grond: 98,
    opbouw: [0, 0, 3, 5, 3, 7, 10, 7, 12, 10, 15, 12, 17, 15, 19, 22] };

  function baasMelodieVoor(soort) {
    if (soort === "eind" || soort === 4) return EINDBAAS;
    var s = Math.max(0, Math.floor(Number(soort) || 0)) % BAZEN.length;
    return BAZEN[s];
  }
  var baasOscillatoren = [];
  function startBaasMuziek(soort) {
    stopBaasMuziek();
    if (!aan || !muziek || !wakkerGemaakt) return false;
    var c = context();
    if (!c) return false;
    var mel = baasMelodieVoor(soort);
    var t0 = c.currentTime + 0.15;
    var tel = 0;
    var eind = (soort === "eind" || soort === 4);
    for (var i = 0; i < mel.opbouw.length; i++) {
      // Elke volgende noot komt iets sneller en hoger: de spanning loopt op.
      var versnel = i / mel.opbouw.length;
      var duur = mel.noot * (1.15 - versnel * 0.45);
      var freq = mel.grond * Math.pow(2, mel.opbouw[i] / 12) * 2;
      var wanneer = t0 + tel;
      tel += duur;
      var osc = c.createOscillator();
      var g = c.createGain();
      osc.type = mel.golf;
      osc.frequency.setValueAtTime(freq, wanneer);
      g.gain.setValueAtTime(0.0001, wanneer);
      g.gain.exponentialRampToValueAtTime(0.05, wanneer + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, wanneer + duur * 0.95);
      osc.connect(g); g.connect(c.destination);
      osc.start(wanneer); osc.stop(wanneer + duur + 0.02);
      baasOscillatoren.push(osc);
      // De eindbaas krijgt er een diepe dreun onder, als voetstappen van de wolf.
      if (eind && i % 2 === 0) {
        var osc2 = c.createOscillator();
        var g2 = c.createGain();
        osc2.type = "sine";
        osc2.frequency.setValueAtTime(mel.grond / 2, wanneer);
        g2.gain.setValueAtTime(0.0001, wanneer);
        g2.gain.exponentialRampToValueAtTime(0.05, wanneer + 0.03);
        g2.gain.exponentialRampToValueAtTime(0.0001, wanneer + duur * 1.1);
        osc2.connect(g2); g2.connect(c.destination);
        osc2.start(wanneer); osc2.stop(wanneer + duur + 0.05);
        baasOscillatoren.push(osc2);
      }
    }
    return true;
  }
  function stopBaasMuziek() {
    var c = context();
    for (var i = 0; i < baasOscillatoren.length; i++) {
      try { baasOscillatoren[i].stop(); } catch (e) { /* al gestopt */ }
      try { baasOscillatoren[i].disconnect(); } catch (e) { /* niets */ }
    }
    baasOscillatoren = [];
    // Annuleer eventueel nog geplande (niet-gestarte) noten van deze reeks: die zitten
    // niet in de lijst als ze nog niet gestart zijn, dus we wissen de verwijzing.
    if (c) { /* niets meer te doen */ }
    return true;
  }
  function speeltBaasMuziek() { return baasOscillatoren.length > 0; }

  // ------------------------------------------------------------ bosgeluid
  // Een zachte achtergrondlaag met wind en vogelgeluiden, helemaal uit de browser
  // zelf gemaakt (geen bestanden, dus de app blijft offline). De wind is gefilterde
  // ruis, de vogels zijn korte fluitjes op willekeurige momenten.
  var bosTikker = null;
  var windBron = null;
  var windVersterker = null;
  function maakRuis(c, seconden) {
    var n = Math.floor(c.sampleRate * seconden);
    var buffer = c.createBuffer(1, n, c.sampleRate);
    var data = buffer.getChannelData(0);
    var laatste = 0;
    for (var i = 0; i < n; i++) {
      // Bruine ruis klinkt als wind in plaats van als statisch gekraak.
      var wit = Math.random() * 2 - 1;
      laatste = (laatste + 0.02 * wit) / 1.02;
      data[i] = laatste * 3.5;
    }
    return buffer;
  }
  function vogelFluit(c) {
    if (!c) return;
    var aantal = 2 + Math.floor(Math.random() * 3);
    var grond = 1700 + Math.random() * 1500;
    var t0 = c.currentTime + 0.05;
    for (var i = 0; i < aantal; i++) {
      var osc = c.createOscillator();
      var g = c.createGain();
      osc.type = "sine";
      var f = grond * (1 + (i % 2) * 0.18);
      var start = t0 + i * 0.14;
      osc.frequency.setValueAtTime(f, start);
      osc.frequency.exponentialRampToValueAtTime(f * 1.15, start + 0.08);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(0.045, start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.11);
      osc.connect(g); g.connect(c.destination);
      osc.start(start); osc.stop(start + 0.13);
    }
  }
  // Een waterdruppel/klokje: een korte toon die wegzakt, als een druppel in de plas.
  function druppel(c) {
    if (!c) return;
    var t0 = c.currentTime + 0.02;
    var osc = c.createOscillator();
    var g = c.createGain();
    osc.type = "sine";
    var f = 500 + Math.random() * 700;
    osc.frequency.setValueAtTime(f * 1.6, t0);
    osc.frequency.exponentialRampToValueAtTime(f, t0 + 0.12);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.04, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
    osc.connect(g); g.connect(c.destination);
    osc.start(t0); osc.stop(t0 + 0.2);
  }
  // Het kabbelen van de beek. De loop (nieuw of oud) bepaalt hoe het klinkt: de
  // nieuwe loop na de regen kabbelt hoger en sneller, de oude loop lager en rustiger.
  // Zo hóór je dat de beek anders loopt, nog voor je hem ziet.
  function beekKabbel(nieuw) {
    var c = context();
    if (!c || !aan) return false;
    try {
      var t0 = c.currentTime + 0.02;
      var hoog = nieuw ? 1.0 : 0.72;      // toonhoogte van het gekabbel
      var aantal = nieuw ? 4 : 3;
      var tussen = nieuw ? 0.08 : 0.13;   // sneller of rustiger
      for (var i = 0; i < aantal; i++) {
        var osc = c.createOscillator();
        var g = c.createGain();
        osc.type = "sine";
        var f = (420 + Math.random() * 260) * hoog;
        var start = t0 + i * tussen;
        osc.frequency.setValueAtTime(f * 1.5, start);
        osc.frequency.exponentialRampToValueAtTime(f, start + 0.09);
        g.gain.setValueAtTime(0.0001, start);
        g.gain.exponentialRampToValueAtTime(0.028, start + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
        osc.connect(g); g.connect(c.destination);
        osc.start(start); osc.stop(start + 0.18);
      }
    } catch (e) { return false; }
    return true;
  }
  // Het gepiep van de jonge vogels in het nestje. Hoe meer jongen, hoe meer piepjes.
  function piep(aantal) {
    var c = context();
    if (!c || !aan) return false;
    try {
      var n = Math.max(1, Math.min(4, aantal | 0));
      var t0 = c.currentTime + 0.02;
      for (var i = 0; i < n; i++) {
        var osc = c.createOscillator();
        var g = c.createGain();
        osc.type = "triangle";
        var f = 2400 + Math.random() * 700;
        var start = t0 + i * 0.14;
        osc.frequency.setValueAtTime(f, start);
        osc.frequency.exponentialRampToValueAtTime(f * 1.2, start + 0.05);
        g.gain.setValueAtTime(0.0001, start);
        g.gain.exponentialRampToValueAtTime(0.03, start + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, start + 0.09);
        osc.connect(g); g.connect(c.destination);
        osc.start(start); osc.stop(start + 0.1);
      }
    } catch (e) { return false; }
    return true;
  }
  // Het afschudden van het water (v4.7): Tammi staat even te schudden en de
  // druppels vliegen in het rond. Een paar korte, hoge ruisstootjes na elkaar,
  // als losse waterdruppels die van de vacht spatten.
  function waterSchud() {
    if (!aan || !wakkerGemaakt) return false;
    var c = context();
    if (!c) return false;
    try {
      var t0 = c.currentTime;
      var aantal = 7 + Math.floor(Math.random() * 4);
      for (var i = 0; i < aantal; i++) {
        var start = t0 + i * 0.045 + Math.random() * 0.02;
        ruisStoot(c, start, 0.03, 3200 + Math.random() * 2600, "highpass", 0.03);
      }
    } catch (e) { return false; }
    return true;
  }

  // Een puffend hijgje (v4.7): Tammi is buiten adem en blaast een zachte, lage
  // ademstoot uit. Een korte banddoorlaat-ruisstoot met een lichte toon eronder.
  function puf() {
    if (!aan || !wakkerGemaakt) return false;
    var c = context();
    if (!c) return false;
    try {
      var t0 = c.currentTime + 0.01;
      ruisStoot(c, t0, 0.12, 620 + Math.random() * 260, "bandpass", 0.045);
      toon(c, 190 + Math.random() * 40, "sine", 0.02, t0, 0.12);
    } catch (e) { return false; }
    return true;
  }

  // Het geknetter van het kampvuur (v4.7): een paar droge tikjes op willekeurige
  // momenten, als hout dat in de vlammen splijt.
  function knetter() {
    if (!aan || !wakkerGemaakt) return false;
    var c = context();
    if (!c) return false;
    try {
      var t0 = c.currentTime + 0.01;
      var aantal = 2 + Math.floor(Math.random() * 3);
      for (var i = 0; i < aantal; i++) {
        var start = t0 + i * (0.05 + Math.random() * 0.12);
        ruisStoot(c, start, 0.02, 2600 + Math.random() * 3200, "highpass", 0.028);
      }
    } catch (e) { return false; }
    return true;
  }

  // Een waterdruppel die van een blad tikt (v4.8): een zachte, korte "plip" met een
  // klein tikje erbij, alsof het water op een blad of de grond valt.
  function bladDruppel() {
    if (!aan || !wakkerGemaakt) return false;
    var c = context();
    if (!c) return false;
    try {
      var t0 = c.currentTime + 0.01;
      var f = 700 + Math.random() * 900;
      var osc = c.createOscillator();
      var g = c.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f * 1.5, t0);
      osc.frequency.exponentialRampToValueAtTime(f, t0 + 0.09);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.03, t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
      osc.connect(g); g.connect(c.destination);
      osc.start(t0); osc.stop(t0 + 0.18);
      // Een klein tikje van het water op het blad.
      ruisStoot(c, t0, 0.02, 3400 + Math.random() * 2200, "highpass", 0.02);
    } catch (e) { return false; }
    return true;
  }

  // Het zachte zoemen van een bij (v4.8): een lage bromtoon met een heel lichte
  // trilling erin, kort en niet hard — een bij die dichtbij langs komt.
  function bijZoom() {
    if (!aan || !wakkerGemaakt) return false;
    var c = context();
    if (!c) return false;
    try {
      var t0 = c.currentTime + 0.01;
      var osc = c.createOscillator();
      var g = c.createGain();
      var lfo = c.createOscillator();
      var lfoGain = c.createGain();
      osc.type = "sawtooth";
      var f = 150 + Math.random() * 60;
      osc.frequency.setValueAtTime(f, t0);
      lfo.type = "sine"; lfo.frequency.setValueAtTime(24, t0);
      lfoGain.gain.setValueAtTime(14, t0);
      lfo.connect(lfoGain); lfoGain.connect(osc.frequency);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.02, t0 + 0.12);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.5);
      osc.connect(g); g.connect(c.destination);
      osc.start(t0); osc.stop(t0 + 0.55);
      lfo.start(t0); lfo.stop(t0 + 0.55);
    } catch (e) { return false; }
    return true;
  }

  // Een krekel tjirpt met een korte roffel van hoge tikjes.
  function krekelTjirp(c) {
    if (!c) return;
    var t0 = c.currentTime + 0.02;
    var aantal = 3 + Math.floor(Math.random() * 4);
    for (var i = 0; i < aantal; i++) {
      var osc = c.createOscillator();
      var g = c.createGain();
      osc.type = "square";
      var f = 3400 + Math.random() * 700;
      var start = t0 + i * 0.05;
      osc.frequency.setValueAtTime(f, start);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(0.02, start + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.035);
      osc.connect(g); g.connect(c.destination);
      osc.start(start); osc.stop(start + 0.05);
    }
  }
  // De achtergrondlaag van een sfeer: bruine ruis voor wind/water, losse geluidjes
  // (vogels, druppels of krekels) op willekeurige momenten. "stil" laat alleen een
  // holle, lage drone horen — de stilte van het diepe dennenbos.
  function maakAchtergrond(soort) {
    stopBosgeluid();
    var c = context();
    if (!c) return false;
    try {
      if (soort === "wind" || soort === "water" || soort === "beek") {
        windBron = c.createBufferSource();
        windBron.buffer = maakRuis(c, 3);
        windBron.loop = true;
        var lp = c.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = soort === "wind" ? 380 : (soort === "water" ? 700 : 950);
        windVersterker = c.createGain();
        var vol = soort === "wind" ? 0.05 : 0.035;
        windVersterker.gain.setValueAtTime(0.0001, c.currentTime);
        windVersterker.gain.exponentialRampToValueAtTime(vol, c.currentTime + 1.2);
        windBron.connect(lp); lp.connect(windVersterker); windVersterker.connect(c.destination);
        windBron.start();
      } else if (soort === "stil") {
        // Holle stilte: één heel zachte lage toon, net hoorbaar.
        windBron = c.createOscillator();
        windBron.type = "sine";
        windBron.frequency.value = 62;
        windVersterker = c.createGain();
        windVersterker.gain.setValueAtTime(0.0001, c.currentTime);
        windVersterker.gain.exponentialRampToValueAtTime(0.02, c.currentTime + 1.5);
        windBron.connect(windVersterker); windVersterker.connect(c.destination);
        windBron.start();
      }
    } catch (e) { windBron = null; }
    if (window.setInterval) {
      var elke = soort === "krekels" ? 1000 : (soort === "water" ? 1600 : 2800);
      bosTikker = window.setInterval(function () {
        var cc = context();
        if (!cc || !wakerGeluid()) return;
        var r = Math.random();
        if (soort === "vogels") { if (r < 0.55) vogelFluit(cc); }
        else if (soort === "krekels") { if (r < 0.8) krekelTjirp(cc); }
        else if (soort === "water") { if (r < 0.65) druppel(cc); if (r < 0.18) vogelFluit(cc); }
        else if (soort === "beek") { if (r < 0.5) druppel(cc); if (r < 0.25) vogelFluit(cc); }
      }, elke);
    }
    return true;
  }
  // De tikker mag alleen geluid maken als het spel nog speelt (niet op het menu).
  function wakerGeluid() { return !!bosTikker; }
  // De oude namen blijven werken: het bosgeluid is de sfeer met vogels en wind.
  function startBosgeluid() { return maakAchtergrond("vogels"); }
  function stopBosgeluid() {
    if (bosTikker && window.clearInterval) window.clearInterval(bosTikker);
    bosTikker = null;
    try {
      if (windVersterker && context()) {
        windVersterker.gain.exponentialRampToValueAtTime(0.0001, context().currentTime + 0.4);
      }
      if (windBron && windBron.stop) { windBron.stop(context().currentTime + 0.5); }
    } catch (e) { /* de bron was al gestopt */ }
    windBron = null;
    windVersterker = null;
    return true;
  }
  function speeltBosgeluid() { return !!bosTikker; }

  // De sfeer van een hoofdstuk: deuntje + achtergrondlaag in één keer aanzetten.
  function startSfeer(hoofdstuk) {
    var hs = Math.max(0, Math.floor(Number(hoofdstuk) || 0));
    var sfeer = sfeerVoor(hs);
    stopBaasMuziek();
    if (aan && muziek) {
      startMelodie(hs);
      maakAchtergrond(sfeer.achtergrond);
    }
    return sfeer;
  }
  function stopSfeer() {
    stopMelodie();
    stopBosgeluid();
    return true;
  }

  var inBrowser = typeof window !== "undefined" && !!window.addEventListener;
  if (inBrowser) {
    window.TammiGeluid = {
      speel: speel,
      tril: tril,
      wakker: wakker,
      zetAan: function (waarde) { aan = !!waarde; if (!aan) stopMelodie(); return aan; },
      isAan: function () { return aan; },
      soorten: function () { return Object.keys(KLANKEN); },
      // Het deuntje van het hoofdstuk waar je in speelt.
      zetMuziek: function (waarde) { muziek = !!waarde; if (!muziek) stopMelodie(); return muziek; },
      isMuziek: function () { return muziek; },
      melodie: melodieVoor,
      startMelodie: startMelodie,
      stopMelodie: stopMelodie,
      speeltMuziek: function () { return !!muziekTikker; },
      muziekHoofdstuk: function () { return muziekHoofdstuk; },
      // Bosgeluid: vogels en wind tijdens het spelen.
      startBosgeluid: startBosgeluid,
      stopBosgeluid: stopBosgeluid,
      speeltBosgeluid: speeltBosgeluid,
      // Alleen de achtergrondlaag van een sfeer (voor als de baasmuziek het deuntje
      // overneemt maar de omgeving zachtjes moet blijven klinken).
      startAchtergrond: function (soort) { return maakAchtergrond(soort || "vogels"); },
      // Sfeer per hoofdstuk: naam + eigen achtergrondgeluid + deuntje in één keer.
      sfeerVoor: sfeerVoor,
      sferen: function () { return SFEREN.map(function (s) { return s.naam; }); },
      startSfeer: startSfeer,
      stopSfeer: stopSfeer,
      // Voetstappen per ondergrond.
      stap: stap,
      stappen: function () { return Object.keys(STAPPEN); },
      // Het getik van de specht, met een sterkte die de afstand volgt.
      spechtKlop: spechtKlop,
      // v4.9: het tikken van een vallende eikel en het kraken van het ijs.
      eikelTik: eikelTik,
      ijsKraak: ijsKraak,
      // Het kabbelen van de beek, anders na een regenbui.
      beekKabbel: beekKabbel,
      // Het gepiep van de jonge vogels in het nestje.
      piep: piep,
      // De sfeerdetails (v4.7): water afschudden, hijgen en het geknetter van het vuur.
      waterSchud: waterSchud,
      puf: puf,
      knetter: knetter,
      // De sfeerdetails (v4.8): water dat van de bladeren druppelt en het zoemen van bijen.
      bladDruppel: bladDruppel,
      bijZoom: bijZoom,
      // Baasmuziek met een eigen deuntje per baas.
      startBaasMuziek: startBaasMuziek,
      stopBaasMuziek: stopBaasMuziek,
      speeltBaasMuziek: speeltBaasMuziek,
      baasMelodie: baasMelodieVoor
    };

    // Zodra de speler iets aanraakt mag er geluid zijn.
    ["pointerdown", "keydown"].forEach(function (soort) {
      window.addEventListener(soort, wakker, { once: true });
    });
  }

  // Voor de proeven, zonder browser.
  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      KLANKEN: KLANKEN,
      TRILLEN: TRILLEN,
      soorten: Object.keys(KLANKEN),
      melodieVoor: melodieVoor,
      LADDER: LADDER,
      GRONDTONEN: GRONDTONEN,
      SFEREN: SFEREN,
      sfeerVoor: sfeerVoor,
      STAPPEN: STAPPEN,
      stappen: Object.keys(STAPPEN),
      baasMelodieVoor: baasMelodieVoor,
      BAZEN: BAZEN,
      EINDBAAS: EINDBAAS
    };
  }
})();
