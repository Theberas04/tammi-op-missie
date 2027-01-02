// Instellingen van Tammi op missie: personalisatie en toegankelijkheid.
// Alle waarden staan in localStorage; ze worden door spel.js en tammi-schil.js
// uitgelezen. Dit bestand laadt vóór de schil, zodat de schil de waarden direct kan
// gebruiken.
(function () {
  "use strict";

  var S = {
    NAAM_BOS:   "tammi.naam-bos",
    THEMA:      "tammi.thema",
    MAAT:       "tammi.tammi-maat",
    OPA:        "tammi.opa-modus",
    RUSTIG:     "tammi.rustige-kleuren",
    NACHT_AUTO: "tammi.nacht-auto",
    LINKS:      "tammi.links",
    TIMER:      "tammi.timer",
    BRIL:       "tammi.bril",
    VERJAARDAG: "tammi.verjaardag",   // "DD-MM"
    SPIEGEL:    "tammi.spiegel",
    KOMPAS:     "tammi.kompas",
    RUSTIG_SPELEN: "tammi.rustig-spelen",  // timer loopt niet door / geen straf
    DONKER_SPEL:   "tammi.donker-spel",    // donkere wereld met een lichtcirkel
    BOSGELUID:     "tammi.bosgeluid",      // vogels en wind tijdens het spelen
    NAAM_TAMMI:    "tammi.naam-tammi",     // de naam die de personages gebruiken
    VOORLEZEN:     "tammi.voorlezen",      // de telefoon leest de tekstballonnen voor
    SLAAPMUZIEK:   "tammi.slaapmuziek"     // zachte muziek om bij te slapen (gaat vanzelf uit)
  };

  function lees(sleutel, standaard) {
    try { var w = localStorage.getItem(sleutel); return w !== null ? w : standaard; }
    catch (e) { return standaard; }
  }
  function schrijf(sleutel, waarde) {
    try { localStorage.setItem(sleutel, waarde); } catch (e) { /* niets */ }
  }
  function leesB(sleutel, standaard) { return lees(sleutel, standaard ? "1" : "0") === "1"; }

  // --------------------------------------------------- nacht-modus (klok-gestuurd)
  function isNacht() {
    var uur = new Date().getHours();
    return uur >= 21 || uur < 7;
  }
  function nachtAuto() { return leesB(S.NACHT_AUTO, true); }

  // --------------------------------------------------- brillen (vier soorten)
  // "geen" toont niets; de andere drie tekenen een andere bril en geven het beeld
  // een eigen tintje. De keuze wordt als tekst bewaard.
  var BRILLEN = ["geen", "zonnebril", "leesbril", "gekleurde"];
  function brilSoort() {
    var w = lees(S.BRIL, "geen");
    if (BRILLEN.indexOf(w) >= 0) return w;
    // Oude opslag: bril was een schakelaar ("1"/"0"/"true"/"false").
    if (w === "1" || w === "true") return "leesbril";
    return "geen";
  }

  // --------------------------------------------------- verjaardagscontrole
  function isJaardag(opgeslagen) {
    if (!opgeslagen || opgeslagen.length !== 5) return false;
    var d = new Date(), dag = d.getDate(), mnd = d.getMonth() + 1;
    var delen = opgeslagen.split("-");
    return parseInt(delen[0], 10) === dag && parseInt(delen[1], 10) === mnd;
  }
  function isTammiJaardag() {
    // Tammi's verjaardag is 3 februari.
    var d = new Date();
    return d.getDate() === 3 && d.getMonth() === 1;
  }

  // --------------------------------------------------- exporteer
  window.TammiInst = {
    naamBos:    function ()  { return lees(S.NAAM_BOS, "Het mosbos") || "Het mosbos"; },
    zetNaamBos: function (n) { schrijf(S.NAAM_BOS, String(n).trim().slice(0, 32) || "Het mosbos"); },
    thema:      function ()  { return lees(S.THEMA, "lente"); },
    zetThema:   function (t) {
      var ok = ["lente", "zomer", "herfst", "winter"];
      schrijf(S.THEMA, ok.indexOf(t) >= 0 ? t : "lente");
    },
    tammiMaat:    function ()  { return Math.min(1.4, Math.max(0.7, parseFloat(lees(S.MAAT, "1")) || 1)); },
    zetTammiMaat: function (m) { schrijf(S.MAAT, String(Math.min(1.4, Math.max(0.7, parseFloat(m) || 1)))); },
    opaModus:    function ()  { return leesB(S.OPA, false); },
    zetOpaModus: function (b) { schrijf(S.OPA, b ? "1" : "0"); },
    rustigeKleuren:    function ()  { return leesB(S.RUSTIG, false); },
    zetRustigeKleuren: function (b) { schrijf(S.RUSTIG, b ? "1" : "0"); },
    nachtAuto:    function ()  { return leesB(S.NACHT_AUTO, true); },
    zetNachtAuto: function (b) { schrijf(S.NACHT_AUTO, b ? "1" : "0"); },
    isNacht:      isNacht,
    nachtActief:  function ()  { return nachtAuto() && isNacht(); },
    links:    function ()  { return leesB(S.LINKS, false); },
    zetLinks: function (b) { schrijf(S.LINKS, b ? "1" : "0"); },
    timer:    function ()  { return leesB(S.TIMER, true); },
    zetTimer: function (b) { schrijf(S.TIMER, b ? "1" : "0"); },
    bril:       function ()  { return brilSoort() !== "geen"; },
    brilSoort:  brilSoort,
    brillen:    function ()  { return BRILLEN.slice(); },
    zetBrilSoort: function (w) { schrijf(S.BRIL, BRILLEN.indexOf(w) >= 0 ? w : "geen"); },
    zetBril:    function (b) { schrijf(S.BRIL, b ? "leesbril" : "geen"); },
    // Tint van de gloed/het beeld per bril (rgba-string of null).
    brilTint:   function ()  {
      var w = brilSoort();
      if (w === "zonnebril") return "rgba(255,214,120,0.10)";
      if (w === "leesbril") return "rgba(180,220,255,0.06)";
      if (w === "gekleurde") return "rgba(200,120,220,0.10)";
      return null;
    },
    spiegel:    function ()  { return leesB(S.SPIEGEL, false); },
    zetSpiegel: function (b) { schrijf(S.SPIEGEL, b ? "1" : "0"); },
    kompas:    function ()  { return leesB(S.KOMPAS, true); },
    zetKompas: function (b) { schrijf(S.KOMPAS, b ? "1" : "0"); },
    // Rustig spelen: de timer loopt wel mee voor de sterren, maar de missie gaat
    // nooit af op de tijd. Je speelt op je gemak door tot je alles gevonden hebt.
    rustigSpelen:    function ()  { return leesB(S.RUSTIG_SPELEN, false); },
    zetRustigSpelen: function (b) { schrijf(S.RUSTIG_SPELEN, b ? "1" : "0"); },
    // Donker spel: een donkere wereld met alleen een lichtcirkel rond Tammi.
    donkerSpel:    function ()  { return leesB(S.DONKER_SPEL, false); },
    zetDonkerSpel: function (b) { schrijf(S.DONKER_SPEL, b ? "1" : "0"); },
    // Bosgeluid: een zachte laag met vogelgeluiden en wind tijdens het spelen.
    bosgeluid:    function ()  { return leesB(S.BOSGELUID, false); },
    zetBosgeluid: function (b) { schrijf(S.BOSGELUID, b ? "1" : "0"); },
    // De naam van de speler (Tammi's naam). De personages gebruiken die af en toe in
    // hun zin. Zonder naam blijft het "Tammi".
    naamTammi:    function ()  { return (lees(S.NAAM_TAMMI, "Tammi") || "Tammi"); },
    zetNaamTammi: function (n) { schrijf(S.NAAM_TAMMI, String(n).trim().slice(0, 20) || "Tammi"); },
    // Voorlezen: de telefoon spreekt de tekstballonnen uit. Staat STANDAARD UIT.
    voorlezen:    function ()  { return leesB(S.VOORLEZEN, false); },
    zetVoorlezen: function (b) { schrijf(S.VOORLEZEN, b ? "1" : "0"); },
    // Zachte muziek om bij te slapen: een rustig, laag deuntje dat na een poosje vanzelf
    // uitgaat. Staat STANDAARD UIT.
    slaapmuziek:    function ()  { return leesB(S.SLAAPMUZIEK, false); },
    zetSlaapmuziek: function (b) { schrijf(S.SLAAPMUZIEK, b ? "1" : "0"); },
    verjaardag:    function ()  { return lees(S.VERJAARDAG, ""); },
    zetVerjaardag: function (v) { schrijf(S.VERJAARDAG, String(v).replace(/[^0-9-]/g, "").slice(0, 5)); },
    isVerjaardag:       function ()  { return isJaardag(lees(S.VERJAARDAG, "")); },
    isTammiVerjaardag:  isTammiJaardag,
    // Pas de pagina-klassen aan op de huidige instellingen.
    pasBodyKlassen: function () {
      var b = document.body;
      if (!b) return;
      b.classList.toggle("opa-modus",      window.TammiInst.opaModus());
      b.classList.toggle("rustige-kleuren", window.TammiInst.rustigeKleuren());
      b.classList.toggle("nacht-modus",    window.TammiInst.nachtActief());
      b.classList.toggle("links-modus",    window.TammiInst.links());
      b.classList.toggle("geen-timer",     !window.TammiInst.timer());
      b.classList.toggle("verjaardag",     window.TammiInst.isVerjaardag());
      b.classList.toggle("tammi-verjaardag", window.TammiInst.isTammiVerjaardag());
      // Seizoensthema als data-attribuut zodat CSS het oppikt.
      b.dataset.thema = window.TammiInst.thema();
      // Spiegelstand op het canvas
      var canvas = document.querySelector("#vlak canvas");
      if (canvas) canvas.classList.toggle("gespiegeld", window.TammiInst.spiegel());
    }
  };

  // Pas direct toe bij laden.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { window.TammiInst.pasBodyKlassen(); });
  } else {
    window.TammiInst.pasBodyKlassen();
  }
})();
