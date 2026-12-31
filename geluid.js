// Geluid en trillen voor Tammi op missie.
//
// Alle geluiden worden door de browser zelf gemaakt (WebAudio): er hoeven dus geen
// geluidsbestanden mee in de app en de app blijft volledig offline. De klankentabel
// staat los van het afspelen, zodat een gewone proef kan natrekken dat elke soort
// die het spel vraagt ook echt bestaat — en dat er geen soort in de tabel staat die
// niemand gebruikt.
(function () {
  "use strict";

  // soort -> { tonen: [frequenties], duur: seconden, golf: oscillatorvorm, volume }
  var KLANKEN = {
    tik: { tonen: [740], duur: 0.05, golf: "sine", volume: 0.07 },
    graven: { tonen: [110, 90], duur: 0.09, golf: "sawtooth", volume: 0.05 },
    vondst: { tonen: [660, 990], duur: 0.16, golf: "triangle", volume: 0.16 },
    blaf: { tonen: [340, 190], duur: 0.13, golf: "square", volume: 0.10 },
    gehaald: { tonen: [523, 659, 784, 1047], duur: 0.50, golf: "triangle", volume: 0.16 },
    afgelopen: { tonen: [330, 262, 196], duur: 0.60, golf: "sine", volume: 0.14 }
  };

  // Hoe lang het toestel trilt, per soort (milliseconden, of een patroon).
  var TRILLEN = {
    tik: 12,
    graven: 8,
    vondst: 35,
    blaf: 20,
    gehaald: [40, 60, 40, 60, 90],
    afgelopen: [140, 80, 140]
  };

  var aan = true;
  var ctx = null;
  var wakkerGemaakt = false;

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
      var osc = c.createOscillator();
      var versterker = c.createGain();
      osc.type = klank.golf;
      osc.frequency.setValueAtTime(klank.tonen[i], t0);
      if (klank.tonen.length > 1 && i === klank.tonen.length - 1) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, klank.tonen[i] * 0.6), t0 + per);
      }
      versterker.gain.setValueAtTime(0.0001, t0);
      versterker.gain.exponentialRampToValueAtTime(klank.volume, t0 + 0.012);
      versterker.gain.exponentialRampToValueAtTime(0.0001, t0 + per);
      osc.connect(versterker);
      versterker.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + per + 0.02);
    }
    return true;
  }

  var inBrowser = typeof window !== "undefined" && !!window.addEventListener;
  if (inBrowser) {
    window.TammiGeluid = {
      speel: speel,
      tril: tril,
      wakker: wakker,
      zetAan: function (waarde) { aan = !!waarde; return aan; },
      isAan: function () { return aan; },
      soorten: function () { return Object.keys(KLANKEN); }
    };

    // Zodra de speler iets aanraakt mag er geluid zijn.
    ["pointerdown", "keydown"].forEach(function (soort) {
      window.addEventListener(soort, wakker, { once: true });
    });
  }

  // Voor de proeven, zonder browser.
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { KLANKEN: KLANKEN, TRILLEN: TRILLEN, soorten: Object.keys(KLANKEN) };
  }
})();
