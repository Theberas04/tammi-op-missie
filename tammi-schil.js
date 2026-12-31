// De schil om Tammi op missie: score, klok, missiekeuze, opnieuw en volledig scherm.
// In de Speelhal doet de server dit; in deze zelfstandige app doet dit bestand het.
// Het spel zelf verandert hier niet voor: het roept nog steeds Speelhal.bezig() en
// Speelhal.klaar() aan, en die vangt deze schil af.
(function () {
  "use strict";

  // In de Android-app is er geen browservolledig-scherm nodig (en zonder eigen
  // WebChromeClient zou de knop niets doen), dus daar verbergen we hem.
  var inApp = /appassets\.androidplatform\.net$/.test(window.location.hostname);
  var beginTijd = Date.now();
  var scoreVak = document.getElementById("hud-score");
  var tijdVak = document.getElementById("hud-tijd");
  var voortgangVak = document.getElementById("hud-voortgang");
  var melding = document.getElementById("hud-melding");
  var klaar = false;

  function klok(ms) {
    var s = Math.floor(ms / 1000);
    return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60);
  }
  function getal(n) { return Number(n || 0).toLocaleString("nl-NL"); }

  // ---------------------------------------------------------------- voortgang
  // De app onthoudt welke missies je al gehaald hebt. Missie 1 is altijd open en
  // daarna komt er precies één missie bij: je moet een level halen voor je verder
  // mag. De regels zelf staan in voortgang.js, zodat ze na te rekenen zijn.
  var SLEUTEL = "tammi.hoogste-missie";
  var REGELS = window.TammiVoortgangRegels;
  if (!REGELS) {
    REGELS = {
      open: function (i, hoogste) { return i <= hoogste + 1; },
      haalOmhoog: function (a, b) { return Math.max(a, b); }
    };
  }
  function leesHoogste() {
    try {
      var n = parseInt(window.localStorage.getItem(SLEUTEL), 10);
      return isFinite(n) && n >= -1 ? n : -1;
    } catch (e) { return -1; }
  }
  function bewaarHoogste(n) {
    try { window.localStorage.setItem(SLEUTEL, String(n)); } catch (e) { /* geen opslag: geen ramp */ }
  }
  function aantalMissies() {
    return (window.TammiOpname && window.TammiOpname.missies) ? window.TammiOpname.missies() : 500;
  }

  var hoogste = leesHoogste();

  function toonVoortgang() {
    if (voortgangVak) {
      voortgangVak.innerHTML = "Gehaald <b>" + (hoogste + 1) + "</b> van " + aantalMissies();
    }
  }

  // Het spel vraagt hier of een missie open is, en meldt hier een gehaalde missie.
  window.TammiVoortgang = {
    hoogste: hoogste,
    open: function (i) { return REGELS.open(i, hoogste); },
    gehaald: function (i) {
      var nieuw = REGELS.haalOmhoog(hoogste, i);
      if (nieuw !== hoogste) {
        hoogste = nieuw;
        window.TammiVoortgang.hoogste = hoogste;
        bewaarHoogste(hoogste);
      }
      toonVoortgang();
    },
    // Alleen voor de rooktest op het toestel: iets openzetten zonder te bewaren.
    ontsluit: function (i) {
      if (i > hoogste) {
        hoogste = i;
        window.TammiVoortgang.hoogste = hoogste;
      }
      toonVoortgang();
    }
  };

  // ---------------------------------------------------------------- het contract
  window.Speelhal = {
    bezig: function (score) {
      if (scoreVak) scoreVak.textContent = getal(score);
    },
    klaar: function (uitslag) {
      uitslag = uitslag || {};
      klaar = true;
      if (scoreVak) scoreVak.textContent = getal(uitslag.score);
      if (melding) {
        melding.textContent = uitslag.gewonnen === false
          ? "Afgelopen. Druk op Opnieuw."
          : "Gehaald. Druk op Opnieuw.";
      }
    },
    meld: function () { /* de app heeft geen spellenlijst */ },
    isKlaar: function () { return klaar; },
    hulp: {
      knop: function (element, tekst, bijKlik) {
        element.textContent = tekst;
        element.addEventListener("click", bijKlik);
        return element;
      }
    }
  };

  var gemeldeMissie = -1;
  setInterval(function () {
    if (!klaar && tijdVak) tijdVak.textContent = klok(Date.now() - beginTijd);
    if (window.TammiOpname) {
      var toestand = window.TammiOpname.stand();
      // Voor de rooktest op het toestel: één regel per missie die echt begint.
      // (De pagina herlaadt niet als alleen het hekje verandert, dus we onthouden
      // per missie of we het al gemeld hebben.)
      if (toestand.stand === "spelen" && toestand.gekozen !== gemeldeMissie) {
        gemeldeMissie = toestand.gekozen;
        var m = window.TammiOpname.missie();
        console.info("TAMMI_SPEELT missie=" + (toestand.gekozen + 1)
          + " schatten=" + m.schatten
          + " wereld=" + Math.round(toestand.wereld.b) + "x" + Math.round(toestand.wereld.h));
      }
    }
  }, 400);

  // ---------------------------------------------------------------- diepe link
  // Alleen voor de rooktest op het toestel: #missie500 kiest missie 500,
  // #speel500 begint hem meteen. Zonder hekje gebeurt er niets bijzonders.
  function uitHash() {
    var m = /#(missie|speel)(\d{1,4})/.exec(window.location.hash || "");
    if (!m || !window.TammiOpname) return false;
    var n = Math.max(0, Math.min(window.TammiOpname.missies() - 1, parseInt(m[2], 10) - 1));
    // De rooktest moet ook een late missie kunnen openen; dat zetten we alleen in
    // het geheugen open, niet in de opslag.
    window.TammiVoortgang.ontsluit(n);
    if (m[1] === "speel" && window.TammiOpname.start) window.TammiOpname.start(n);
    else window.TammiOpname.zet(n);
    return true;
  }
  window.addEventListener("hashchange", function () { uitHash(); });

  // ---------------------------------------------------------------- melden klaar
  // Het spel laadt eerst zestien beelden uit de bundel. Pas als dat klaar is mag
  // de app verder; de rooktest op het toestel wacht op deze regel.
  var gemeld = false;
  function meldKlaar() {
    if (gemeld) return false;
    if (!window.TammiOpname || !window.TammiOpname.klaar || !window.TammiOpname.klaar()) return false;
    gemeld = true;
    uitHash();
    toonVoortgang();
    var beelden = Object.keys(window.TAMMI_BEELDEN || {}).length;
    console.info("TAMMI_KLAAR missies=" + window.TammiOpname.missies()
      + " beelden=" + beelden
      + " missie=" + (window.TammiOpname.stand().gekozen + 1));
    return true;
  }
  var teller = 0;
  var wacht = setInterval(function () {
    teller++;
    if (meldKlaar() || teller > 120) {
      clearInterval(wacht);
      if (teller > 120) console.warn("TAMMI_TRAAG beelden niet binnen dertig seconden klaar");
    }
  }, 250);

  // ---------------------------------------------------------------- knoppen
  document.getElementById("hud-opnieuw").addEventListener("click", function () {
    beginTijd = Date.now();
    klaar = false;
    if (melding) melding.textContent = "";
    if (scoreVak) scoreVak.textContent = "0";
    if (tijdVak) tijdVak.textContent = "0:00";
    if (typeof window.spelOpnieuw === "function") window.spelOpnieuw();
    else window.location.reload();
  });

  var volledigVak = document.getElementById("hud-volledig");
  function inVolledigScherm() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }
  function schaalCanvas() {
    var canvas = document.querySelector("#vlak canvas");
    if (!canvas) return;
    if (!inVolledigScherm()) { canvas.style.transform = ""; return; }
    var kop = document.querySelector(".kopspel");
    // Het doek is op pixeldichtheid getekend, dus we schalen op de logische maat.
    var lb = Number(canvas.dataset.logischBreed) || canvas.width;
    var lh = Number(canvas.dataset.logischHoog) || canvas.height;
    var schaal = Math.min(window.innerWidth / lb,
                          (window.innerHeight - (kop ? kop.offsetHeight : 0)) / lh);
    canvas.style.transform = "scale(" + schaal + ")";
  }
  if (!volledigVak || inApp || !document.documentElement.requestFullscreen) {
    if (volledigVak) volledigVak.classList.add("verborgen");
  } else {
    volledigVak.addEventListener("click", function () {
      if (inVolledigScherm()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else {
        var belofte = document.documentElement.requestFullscreen();
        if (belofte && belofte.catch) belofte.catch(function () { /* de browser weigerde */ });
      }
    });
    document.addEventListener("fullscreenchange", function () {
      document.body.classList.toggle("volledig", inVolledigScherm());
      volledigVak.textContent = inVolledigScherm() ? "Klein scherm" : "Volledig scherm";
      setTimeout(schaalCanvas, 60);
      window.dispatchEvent(new Event("resize"));
    });
    window.addEventListener("resize", schaalCanvas);
  }

  // De pijltjes en de spatie mogen de pagina niet laten scrollen.
  window.addEventListener("keydown", function (e) {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].indexOf(e.key) >= 0) e.preventDefault();
  });
})();
