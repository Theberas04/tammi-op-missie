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
    // Het deuntje krijgt meteen de klank van het weer van nu (regen lager, zon helderder).
    muziekKring = weerMelodie(hs, muziekWeer);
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

  // ============================================================ v5.0: geluid en muziek als sfeer
  // Acht verdiepingen, allemaal LIVE uit de oscillator (nog steeds geen bestanden).
  // De tabellen hieronder staan los van het afspelen, zodat een gewone proef kan
  // natrekken dat elke soort bestaat én dat ze echt van elkaar verschillen.

  // ------------------------------------------------------------ 1. muziek die verandert met het weer
  // Het deuntje van het hoofdstuk klinkt anders per weer: bij regen lager en rustiger
  // (trager tempo, zachter), bij zon helderder (hoger), bij onweer met spanning (een
  // lage dreun en een dissonante toon erbij). De naam vertelt wat je hoort.
  var WEER_MUZIEK = {
    droog:  { naam: "droog",  halveTonen: 0,  volumeFactor: 1.00, nootFactor: 1.00, golf: null,       spanning: false },
    helder: { naam: "zon",    halveTonen: 4,  volumeFactor: 1.00, nootFactor: 0.94, golf: "triangle", spanning: false },
    regen:  { naam: "regen",  halveTonen: -2, volumeFactor: 0.72, nootFactor: 1.32, golf: "sine",     spanning: false },
    mist:   { naam: "mist",   halveTonen: -1, volumeFactor: 0.70, nootFactor: 1.22, golf: "sine",     spanning: false },
    sneeuw: { naam: "sneeuw", halveTonen: 0,  volumeFactor: 0.82, nootFactor: 1.16, golf: "sine",     spanning: false },
    wind:   { naam: "wind",   halveTonen: -1, volumeFactor: 0.86, nootFactor: 1.06, golf: null,       spanning: false },
    onweer: { naam: "onweer", halveTonen: -3, volumeFactor: 0.80, nootFactor: 0.92, golf: "square",   spanning: true }
  };
  // De kleinste Stap-factor: één dissonante toon (een tritonus boven de grond) die
  // tijdens onweer meedoet, zodat de muziek ongemakkelijk klinkt.
  var ONWEER_NOTEN = [
    { stap: -5, duur: 0.9 },
    { stap: 6, duur: 0.9 }
  ];
  function weerMuziek(weer) { return WEER_MUZIEK[weer] || WEER_MUZIEK.droog; }
  // Welke muziekstem hoort bij het weer van het spel? themaWeer komt uit het thema van
  // een hoofdstuk (geen/regen/mist/sneeuw/gloed), dagWeer uit het weer van vandaag
  // (droog/regen/mist/sneeuw/wind). Tijdens een flinke bui (onweer) klinkt spanning.
  function weerMuziekCode(themaWeer, dagWeer, onweer) {
    if (onweer) return "onweer";
    var t = String(themaWeer || "").toLowerCase();
    var d = String(dagWeer || "").toLowerCase();
    if (d === "wind") return "wind";
    if (d === "regen" || t === "regen") return "regen";
    if (d === "mist" || t === "mist") return "mist";
    if (d === "sneeuw" || t === "sneeuw") return "sneeuw";
    if (t === "gloed") return "helder";
    return "droog";
  }
  // De weer-melodie: het gewone deuntje van het hoofdstuk, maar verschoven en met een
  // ander tempo/volume. Pure functie (geen audio), zodat een proef hem natrekt.
  function weerMelodie(hoofdstuk, code) {
    var m = melodieVoor(hoofdstuk);
    var w = weerMuziek(code);
    var factor = Math.pow(2, w.halveTonen / 12);
    var noten = m.noten.map(function (f) { return Math.round(f * factor * 100) / 100; });
    // De extra spanningstonen van het onweer komen erachter, één keer per kring.
    if (w.spanning) {
      for (var i = 0; i < ONWEER_NOTEN.length; i++) {
        noten.push(Math.round(m.grond * Math.pow(2, ONWEER_NOTEN[i].stap / 12) * 100) / 100);
      }
    }
    return {
      noten: noten,
      golf: w.golf || m.golf,
      noot: Math.round(m.noot * w.nootFactor * 100) / 100,
      volume: Math.round(m.volume * w.volumeFactor * 1000) / 1000,
      grond: Math.round(m.grond * factor * 100) / 100,
      weer: w.naam,
      spanning: w.spanning
    };
  }
  var muziekWeer = "droog";
  function zetWeerMuziek(code) {
    muziekWeer = String(code || "droog");
    // Loopt de muziek nu? Dan meteen herrekenen, zodat het verschil hoorbaar is
    // zonder dat je de missie opnieuw hoeft te beginnen.
    if (muziekKring && muziekHoofdstuk >= 0) muziekKring = weerMelodie(muziekHoofdstuk, muziekWeer);
    return muziekWeer;
  }
  function getWeerMuziek() { return muziekWeer; }

  // ------------------------------------------------------------ 2. een eigen geluidje per dier
  // Elk dier heeft een eigen klank met een eigen toonhoogte ÉN een eigen ritme. Zo hoor
  // je wie er in de buurt is, ook zonder hem te zien. Twee dieren delen nooit allebei.
  var DIEREN_GELUID = {
    eekhoorn:   { naam: "Sven",        noten: [2100, 2600, 3000], golf: "triangle", duur: 0.05, ritme: [0, 0.08, 0.16], vol: 0.05 },
    wasbeer:    { naam: "Boris",       noten: [180, 150],        golf: "sawtooth", duur: 0.14, ritme: [0, 0.18],       vol: 0.05 },
    uil:        { naam: "De oude uil", noten: [330, 294],        golf: "sine",     duur: 0.40, ritme: [0, 0.55],       vol: 0.06 },
    hondenjong: { naam: "Vlek",        noten: [520, 660],        golf: "square",   duur: 0.10, ritme: [0, 0.16],       vol: 0.06 },
    haas:       { naam: "De haas",     noten: [1800],            golf: "sine",     duur: 0.06, ritme: [0],              vol: 0.05 },
    specht:     { naam: "De specht",   noten: [900, 900, 900, 900], golf: "square", duur: 0.03, ritme: [0, 0.05, 0.1, 0.15], vol: 0.05 },
    reiger:     { naam: "De reiger",   noten: [260],             golf: "sawtooth", duur: 0.20, ritme: [0],              vol: 0.045 },
    eenden:     { naam: "De eenden",   noten: [400, 350],        golf: "square",   duur: 0.12, ritme: [0, 0.18],       vol: 0.06 },
    egel:       { naam: "De egel",     noten: [600, 450],        golf: "triangle", duur: 0.06, ritme: [0, 0.10],       vol: 0.04 },
    roodborst:  { naam: "Het roodborstje", noten: [2600, 3200, 2600], golf: "sine", duur: 0.05, ritme: [0, 0.10, 0.20], vol: 0.05 },
    das:        { naam: "De das",      noten: [130, 110],        golf: "sawtooth", duur: 0.18, ritme: [0, 0.22],       vol: 0.05 },
    vos:        { naam: "Het vossenjong", noten: [700, 900],     golf: "triangle", duur: 0.08, ritme: [0, 0.12],       vol: 0.05 },
    lam:        { naam: "Het lammetje", noten: [500, 620],        golf: "sine",     duur: 0.18, ritme: [0, 0.24],       vol: 0.05 },
    libelle:    { naam: "De libelle",  noten: [1200, 1120, 1200], golf: "triangle", duur: 0.05, ritme: [0, 0.07, 0.15], vol: 0.032 }
  };
  function dierKlank(soort) { return DIEREN_GELUID[soort] || null; }
  function dierenGeluid() { return Object.keys(DIEREN_GELUID); }
  function speelDier(soort, sterkte) {
    if (!aan || !wakkerGemaakt) return false;
    var cfg = DIEREN_GELUID[soort];
    if (!cfg) return false;
    var c = context();
    if (!c) return false;
    var v = Math.max(0.02, Math.min(1, Number(sterkte) || 1));
    var t0 = c.currentTime + 0.01;
    for (var i = 0; i < cfg.noten.length; i++) {
      toon(c, cfg.noten[i], cfg.golf, cfg.vol * v, t0 + (cfg.ritme[i] || 0), cfg.duur);
    }
    return true;
  }

  // ------------------------------------------------------------ 3. het tikken van regen op bladeren
  // Sta je onder een boom, dan tikt de regen hoog en fel op de bladeren; loop je de open
  // plek op, dan klinkt het lager en doffer op de grond. Het verschil zit in het filter
  // (hoog tegen laag) en in hoe dicht de tikken op elkaar vallen.
  var REGEN_TIK = {
    blad:  { freq: 5400, filter: "highpass", vol: 0.030, lengte: 0.022, tikken: 4, tussen: 0.045 },
    grond: { freq: 1300, filter: "lowpass",  vol: 0.040, lengte: 0.055, tikken: 3, tussen: 0.10 }
  };
  function regenKlank(plek) { return REGEN_TIK[plek] || REGEN_TIK.grond; }
  function regenTik(plek) {
    if (!aan || !wakkerGemaakt) return false;
    var c = context();
    if (!c) return false;
    var cfg = REGEN_TIK[plek] || REGEN_TIK.grond;
    var t0 = c.currentTime + 0.005;
    for (var i = 0; i < cfg.tikken; i++) {
      var w = t0 + i * cfg.tussen;
      ruisStoot(c, w, cfg.lengte, cfg.freq + (Math.random() * 400 - 200), cfg.filter, cfg.vol);
    }
    return true;
  }

  // ------------------------------------------------------------ 4. wind die door het gras gaat
  // Op een open plek met hoog gras ruist de wind laag en breed door het gras; tussen de
  // bomen klinkt de wind hoger, alsof hij door de takken strijkt.
  var WIND_LAAG = {
    gras:   { freq: 520,  q: 0.6, filter: "lowpass",  vol: 0.050, lengte: 1.4 },
    takken: { freq: 2200, q: 1.4, filter: "bandpass", vol: 0.035, lengte: 1.0 }
  };
  function windKlank(plek) { return WIND_LAAG[plek] || WIND_LAAG.gras; }
  function windDoor(plek) {
    if (!aan || !wakkerGemaakt) return false;
    var c = context();
    if (!c) return false;
    var cfg = WIND_LAAG[plek] || WIND_LAAG.gras;
    var t0 = c.currentTime + 0.01;
    var bron = c.createBufferSource();
    bron.buffer = maakRuis(c, cfg.lengte);
    var f = c.createBiquadFilter();
    f.type = cfg.filter; f.frequency.value = cfg.freq; if (f.Q) f.Q.value = cfg.q;
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(cfg.vol, t0 + 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + cfg.lengte);
    bron.connect(f); f.connect(g); g.connect(c.destination);
    bron.start(t0); bron.stop(t0 + cfg.lengte + 0.05);
    return true;
  }

  // ------------------------------------------------------------ 5. een kerkklok die het uur slaat
  // Ver in de verte slaat af en toe een kerkklok. Hij slaat het uur: twaalf uur is twaalf
  // slagen, middernacht ook twaalf. Elke slag is een klok (grondtoon plus een kwint
  // erboven) die langzaam wegsterft. Het spel laat hem alleen horen als het rustig is.
  var KLOK = { grond: 262, kwint: 1.5, golf: "sine", volume: 0.09, slagLengte: 1.1, tussen: 1.5 };
  function klokSlagen(uur) {
    var u = Math.floor(Number(uur) || 0);
    u = ((u % 12) + 12) % 12;
    return u === 0 ? 12 : u;
  }
  function kerkklok(uur) {
    if (!aan || !wakkerGemaakt) return false;
    var c = context();
    if (!c) return false;
    var n = klokSlagen(uur);
    var t0 = c.currentTime + 0.05;
    for (var i = 0; i < n; i++) {
      var w = t0 + i * KLOK.tussen;
      toon(c, KLOK.grond, KLOK.golf, KLOK.volume, w, KLOK.slagLengte);
      // de kwint erboven maakt het een echte klok in plaats van een toeter
      toon(c, Math.round(KLOK.grond * KLOK.kwint), KLOK.golf, KLOK.volume * 0.5, w, KLOK.slagLengte * 0.8);
    }
    return true;
  }

  // ------------------------------------------------------------ 6. stilte in de ochtend
  // In de vroege ochtend (vijf tot acht uur) is er even alleen vogelgezang en nog geen
  // muziek. Na een poosje komt de muziek langzaam terug.
  var OCHTEND_STILTE_SECONDEN = 18;
  function isOchtend(uur) {
    var u = Math.floor(Number(uur));
    if (isNaN(u)) return false;
    return u >= 5 && u < 8;
  }

  // ------------------------------------------------------------ 7. zachte muziek om bij te slapen
  // Een langzaam, laag, heel zacht deuntje in mineur-pentatonisch. Na een kwartier gaat
  // het vanzelf uit. Staat standaard UIT (het spel vraagt erom via de instellingen).
  var SLAAP = {
    naam: "Zachte muziek",
    grond: 130.81,                 // C3: laag en lief
    ladder: [0, 3, 5, 7, 10, 12],
    golf: "sine",
    noot: 1.6,                     // langzaam
    volume: 0.028,                 // heel zacht
    duurSeconden: 900              // na vijftien minuten vanzelf uit
  };
  function slaapMelodie() {
    var noten = SLAAP.ladder.map(function (stap) {
      return Math.round(SLAAP.grond * Math.pow(2, stap / 12) * 100) / 100;
    });
    return { noten: noten, golf: SLAAP.golf, noot: SLAAP.noot, volume: SLAAP.volume, grond: SLAAP.grond };
  }
  function slaapDuur() { return SLAAP.duurSeconden; }
  var slaapTikker = null;
  var slaapStop = null;
  var slaapPlek = 0;
  function speelSlaapNoot() {
    if (!aan || !slaapTikker) return false;
    var c = context();
    if (!c || !wakkerGemaakt) return false;
    var m = slaapMelodie();
    var noot = m.noten[slaapPlek % m.noten.length];
    slaapPlek++;
    toon(c, noot, m.golf, m.volume, c.currentTime + 0.02, m.noot * 0.92);
    return true;
  }
  function startSlaapMuziek() {
    stopSlaapMuziek();
    if (!aan || !window.setInterval) return false;
    var m = slaapMelodie();
    slaapPlek = 0;
    speelSlaapNoot();
    slaapTikker = window.setInterval(speelSlaapNoot, Math.round(m.noot * 1000));
    // Na verloop van tijd gaat het vanzelf weer uit.
    if (window.setTimeout) {
      slaapStop = window.setTimeout(function () { stopSlaapMuziek(); }, slaapDuur() * 1000);
    }
    return true;
  }
  function stopSlaapMuziek() {
    if (slaapTikker && window.clearInterval) window.clearInterval(slaapTikker);
    if (slaapStop && window.clearTimeout) window.clearTimeout(slaapStop);
    slaapTikker = null;
    slaapStop = null;
    return true;
  }
  function speeltSlaapMuziek() { return !!slaapTikker; }

  // ------------------------------------------------------------ 8. een geluid bij elke mijlpaal
  // Hetzelfde soort mijlpaal klinkt altijd hetzelfde, zodat je hem leert herkennen.
  var MIJLPALEN = {
    medaille:   { noten: [659, 880, 1109, 1319], golf: "sine",     duur: 0.60, vol: 0.14 },
    plankje:    { noten: [392, 523, 659],        golf: "triangle", duur: 0.40, vol: 0.13 },
    standbeeld: { noten: [262, 330, 392, 523, 659], golf: "triangle", duur: 0.70, vol: 0.14 },
    feestdag:   { noten: [523, 659, 784, 659, 1047], golf: "square", duur: 0.55, vol: 0.13 },
    driesters:  { noten: [880, 1109, 1319, 1760], golf: "sine",     duur: 0.50, vol: 0.13 }
  };
  function mijlpaalKlank(soort) { return MIJLPALEN[soort] || null; }
  function mijlpalen() { return Object.keys(MIJLPALEN); }
  function speelMijlpaal(soort) {
    if (!aan || !wakkerGemaakt) return false;
    var cfg = MIJLPALEN[soort];
    if (!cfg) return false;
    var c = context();
    if (!c) return false;
    var t0 = c.currentTime + 0.01;
    var per = cfg.duur / cfg.noten.length;
    for (var i = 0; i < cfg.noten.length; i++) {
      toon(c, cfg.noten[i], cfg.golf, cfg.vol, t0 + i * per, per);
    }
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
      baasMelodie: baasMelodieVoor,
      // v5.0: acht geluidsverdiepingen — allemaal LIVE uit de oscillator.
      // 1. muziek die verandert met het weer.
      weerMuziekCode: weerMuziekCode,
      weerMelodie: weerMelodie,
      weerMuziek: weerMuziek,
      zetWeerMuziek: zetWeerMuziek,
      huidigWeerMuziek: getWeerMuziek,
      // 2. een eigen geluidje per dier.
      speelDier: speelDier,
      dierKlank: dierKlank,
      dierenGeluid: dierenGeluid,
      // 3. het tikken van de regen op bladeren of grond.
      regenTik: regenTik,
      regenKlank: regenKlank,
      // 4. de wind door het gras of door de takken.
      windDoor: windDoor,
      windKlank: windKlank,
      // 5. een kerkklok die het uur slaat.
      kerkklok: kerkklok,
      klokSlagen: klokSlagen,
      klok: function () { return { grond: KLOK.grond, volume: KLOK.volume }; },
      // 6. stilte in de ochtend.
      isOchtend: isOchtend,
      ochtendStilteSeconden: function () { return OCHTEND_STILTE_SECONDEN; },
      // 7. zachte muziek om bij te slapen (gaat vanzelf uit).
      startSlaapMuziek: startSlaapMuziek,
      stopSlaapMuziek: stopSlaapMuziek,
      speeltSlaapMuziek: speeltSlaapMuziek,
      slaapMelodie: slaapMelodie,
      slaapDuur: slaapDuur,
      // 8. een geluid bij elke mijlpaal.
      speelMijlpaal: speelMijlpaal,
      mijlpaalKlank: mijlpaalKlank,
      mijlpalen: mijlpalen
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
      EINDBAAS: EINDBAAS,
      // v5.0: de acht geluidsverdiepingen (pure tabellen en functies voor de proeven).
      WEER_MUZIEK: WEER_MUZIEK,
      weerMuziek: weerMuziek,
      weerMelodie: weerMelodie,
      weerMuziekCode: weerMuziekCode,
      DIEREN_GELUID: DIEREN_GELUID,
      dierKlank: dierKlank,
      dierenGeluid: dierenGeluid,
      REGEN_TIK: REGEN_TIK,
      regenKlank: regenKlank,
      WIND_LAAG: WIND_LAAG,
      windKlank: windKlank,
      KLOK: KLOK,
      klokSlagen: klokSlagen,
      OCHTEND_STILTE_SECONDEN: OCHTEND_STILTE_SECONDEN,
      isOchtend: isOchtend,
      SLAAP: SLAAP,
      slaapMelodie: slaapMelodie,
      slaapDuur: slaapDuur,
      MIJLPALEN: MIJLPALEN,
      mijlpaalKlank: mijlpaalKlank,
      mijlpalen: mijlpalen
    };
  }
})();
