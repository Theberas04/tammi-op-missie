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
  function startBosgeluid() {
    var c = context();
    if (!c) return false;
    stopBosgeluid();
    try {
      windBron = c.createBufferSource();
      windBron.buffer = maakRuis(c, 3);
      windBron.loop = true;
      var lp = c.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.value = 380;
      windVersterker = c.createGain();
      windVersterker.gain.setValueAtTime(0.0001, c.currentTime);
      windVersterker.gain.exponentialRampToValueAtTime(0.05, c.currentTime + 1.2);
      windBron.connect(lp); lp.connect(windVersterker); windVersterker.connect(c.destination);
      windBron.start();
    } catch (e) { windBron = null; }
    if (window.setInterval) {
      bosTikker = window.setInterval(function () {
        if (Math.random() < 0.55) vogelFluit(context());
      }, 2800);
    }
    return true;
  }
  function stopBosgeluid() {
    if (bosTikker && window.clearInterval) window.clearInterval(bosTikker);
    bosTikker = null;
    try {
      if (windVersterker && context()) {
        windVersterker.gain.exponentialRampToValueAtTime(0.0001, context().currentTime + 0.4);
      }
      if (windBron) { windBron.stop(context().currentTime + 0.5); }
    } catch (e) { /* de bron was al gestopt */ }
    windBron = null;
    windVersterker = null;
    return true;
  }
  function speeltBosgeluid() { return !!bosTikker; }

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
      speeltBosgeluid: speeltBosgeluid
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
      GRONDTONEN: GRONDTONEN
    };
  }
})();
