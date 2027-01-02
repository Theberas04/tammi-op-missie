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
  var geluidVak = document.getElementById("hud-geluid");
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
    return (window.TammiOpname && window.TammiOpname.missies) ? window.TammiOpname.missies() : 2000;
  }
  function perHoofdstuk() {
    return (window.TammiOpname && window.TammiOpname.perHoofdstuk) ? window.TammiOpname.perHoofdstuk() : 40;
  }

  var hoogste = leesHoogste();

  // Sterren (0-3) en de beste score per missie. Eén sleutel, zodat er maar één keer
  // iets naar de opslag geschreven hoeft te worden.
  var SLEUTEL_UITS = "tammi.uitslagen";
  function leesUitslagen() {
    try {
      var ruw = window.localStorage.getItem(SLEUTEL_UITS);
      var uit = ruw ? JSON.parse(ruw) : {};
      return (uit && typeof uit === "object") ? uit : {};
    } catch (e) { return {}; }
  }
  var uitslagen = leesUitslagen();
  function bewaarUitslagen() {
    try { window.localStorage.setItem(SLEUTEL_UITS, JSON.stringify(uitslagen)); } catch (e) { /* geen opslag: geen ramp */ }
  }
  function uitslagVan(i) {
    var u = uitslagen[String(i)];
    return (Object.prototype.toString.call(u) === "[object Array]" && u.length === 2) ? u : [0, 0];
  }

  function toonVoortgang() {
    if (!voortgangVak) return;
    voortgangVak.innerHTML = "<b>" + (hoogste + 1) + "</b>/" + aantalMissies()
      + "  .  \u2605 <b>" + sterrenTelling() + "</b>";
  }
  function sterrenTelling() {
    var som = 0;
    for (var k in uitslagen) {
      if (Object.prototype.hasOwnProperty.call(uitslagen, k)) som += uitslagVan(k)[0];
    }
    return som;
  }

  // ---------------------------------------------------------------- de kast
  // Munten, de gekozen vacht en de spullen die je in je zak hebt.
  var WINKEL = window.TammiWinkel;
  var S_MUNTEN = "tammi.munten", S_VACHT = "tammi.vacht", S_VACHTEN = "tammi.vachten",
    S_SPULLEN = "tammi.spullen", S_DAG = "tammi.dag", S_BEZIG = "tammi.bezig";

  function leesGetal(sleutel, standaard) {
    try {
      var n = parseInt(window.localStorage.getItem(sleutel), 10);
      return isFinite(n) && n >= 0 ? n : standaard;
    } catch (e) { return standaard; }
  }
  function leesLijst(sleutel, standaard) {
    try {
      var ruw = window.localStorage.getItem(sleutel);
      var uit = ruw ? JSON.parse(ruw) : null;
      return (Object.prototype.toString.call(uit) === "[object Array]") ? uit : standaard;
    } catch (e) { return standaard; }
  }
  function leesVoorraad() {
    try {
      var ruw = window.localStorage.getItem(S_SPULLEN);
      var uit = ruw ? JSON.parse(ruw) : null;
      if (!uit || typeof uit !== "object") return {};
      var schoon = {};
      for (var k in uit) {
        if (Object.prototype.hasOwnProperty.call(uit, k) && typeof uit[k] === "number" && uit[k] > 0) {
          schoon[k] = Math.min(99, uit[k] | 0);
        }
      }
      return schoon;
    } catch (e) { return {}; }
  }
  function schrijf(sleutel, waarde) {
    try { window.localStorage.setItem(sleutel, waarde); } catch (e) { /* geen opslag: geen ramp */ }
  }

  var munten = leesGetal(S_MUNTEN, 0);
  var vachten = leesLijst(S_VACHTEN, ["wild"]);
  if (vachten.indexOf("wild") < 0) vachten.unshift("wild");
  var vacht = window.localStorage ? (function () {
    try {
      var v = window.localStorage.getItem(S_VACHT);
      return (v && vachten.indexOf(v) >= 0) ? v : "wild";
    } catch (e) { return "wild"; }
  })() : "wild";
  var voorraad = leesVoorraad();
  // Seizoensspullen en bijzonderheden: blijvend van jou zodra je ze koopt. Ze
  // bezetten geen plek in je zak; hun effect hangt aan het seizoen of werkt altijd.
  var S_SEIZOEN = "tammi.seizoenspullen", S_BIJZONDER = "tammi.bijzonderheden";
  var seizoenspullen = leesLijst(S_SEIZOEN, []);
  var bijzonderheden = leesLijst(S_BIJZONDER, []);
  // Het niveau van elk spul (1, 2 of 3). Bijgehouden onder tammi.spulniveau.
  var S_SPULNIVEAU = "tammi.spulniveau";
  function leesNiveau() {
    try {
      var ruw = window.localStorage.getItem(S_SPULNIVEAU);
      var uit = ruw ? JSON.parse(ruw) : null;
      if (!uit || typeof uit !== "object") return {};
      var schoon = {};
      for (var k in uit) {
        if (Object.prototype.hasOwnProperty.call(uit, k) && typeof uit[k] === "number") {
          schoon[k] = Math.max(1, Math.min(3, uit[k] | 0));
        }
      }
      return schoon;
    } catch (e) { return {}; }
  }
  var spulniveau = leesNiveau();
  var dagNummer = (REGELS && REGELS.dagNummer) ? REGELS.dagNummer(Date.now()) : Math.floor(Date.now() / 86400000);
  var dagBewaard = leesGetal(S_DAG, -1);
  var bezigSnap = leesSnap();

  function leesSnap() {
    try {
      var uit = JSON.parse(window.localStorage.getItem(S_BEZIG) || "null");
      if (!uit || typeof uit !== "object" || typeof uit.i !== "number") return null;
      if (uit.i < 0 || uit.i > 100000) return null;
      return uit;
    } catch (e) { return null; }
  }
  function bewaarSnap(snap) {
    bezigSnap = snap;
    try { window.localStorage.setItem(S_BEZIG, snap ? JSON.stringify(snap) : ""); } catch (e) { /* niets */ }
    return snap;
  }

  function bewaarMunten() { schrijf(S_MUNTEN, String(munten)); }

  // Verjaardagscadeau: op Tammi's verjaardag (3 februari) of op je eigen
  // verjaardag uit de instellingen krijg je één keer per dag een klein cadeau.
  (function () {
    try {
      var eigen = (window.TammiInst && window.TammiInst.verjaardag) ? window.TammiInst.verjaardag() : "";
      var vandaag = (window.TammiExtra && window.TammiExtra.geboorteVandaag)
        ? window.TammiExtra.geboorteVandaag(Date.now(), eigen) : false;
      if (!vandaag) return;
      var dagN = String(Math.floor(Date.now() / 86400000));
      if (window.localStorage.getItem("tammi.geboorteGift") === dagN) return;
      window.localStorage.setItem("tammi.geboorteGift", dagN);
      munten += (window.TammiExtra && window.TammiExtra.GEBOORTEDAG_CADEAU) || 25;
      bewaarMunten();
    } catch (e) { /* geen opslag: geen ramp */ }
  })();

  // Verjaardagsmodus: is het vandaag Tammi's verjaardag of die uit de instellingen,
  // dan is het feest. Eenmalig per dag 50 munten cadeau.
  function verjaardagsmodusNu() {
    var eigen = (window.TammiInst && window.TammiInst.verjaardag) ? window.TammiInst.verjaardag() : "";
    return !!(window.TammiExtra && window.TammiExtra.verjaardagsmodus &&
      window.TammiExtra.verjaardagsmodus(Date.now(), eigen));
  }
  (function () {
    try {
      if (!verjaardagsmodusNu()) return;
      var dagN = String(Math.floor(Date.now() / 86400000));
      if (window.localStorage.getItem("tammi.feestGift") === dagN) return;
      window.localStorage.setItem("tammi.feestGift", dagN);
      munten += 50;
      bewaarMunten();
    } catch (e) { /* geen opslag: geen ramp */ }
  })();

  // Winterevenement (december): bij het eerste bezoek 30 munten cadeau.
  (function () {
    try {
      if (!(window.TammiExtra && window.TammiExtra.isDecember && window.TammiExtra.isDecember())) return;
      var dagN = String(Math.floor(Date.now() / 86400000));
      if (window.localStorage.getItem("tammi.winterGift") === dagN) return;
      window.localStorage.setItem("tammi.winterGift", dagN);
      munten += 30;
      bewaarMunten();
    } catch (e) { /* geen opslag: geen ramp */ }
  })();

  // Zomerkamp (juni/juli/augustus): bij het eerste bezoek 30 munten cadeau.
  (function () {
    try {
      if (!(window.TammiExtra && window.TammiExtra.isZomerkamp && window.TammiExtra.isZomerkamp())) return;
      var dagN = String(Math.floor(Date.now() / 86400000));
      if (window.localStorage.getItem("tammi.zomerGift") === dagN) return;
      window.localStorage.setItem("tammi.zomerGift", dagN);
      munten += 30;
      bewaarMunten();
    } catch (e) { /* geen opslag: geen ramp */ }
  })();

  // Feestdagencadeau (ronde 7): is het vandaag een feestdag (Sinterklaas, Kerst,
  // Nieuwjaar, Pasen, Zomerfeest of Herfstfeest), dan krijg je één keer per jaar
  // een cadeau in munten. De vlag wordt per feestdag én jaar onthouden, zodat je
  // hetzelfde feest niet twee keer in één jaar viert. Dit staat los van de
  // verjaardagsmodus, die gewoon blijft werken.
  var FEESTDAG_CADEAU = 40;
  function feestdagVandaag(nu) {
    if (!(window.TammiExtra && window.TammiExtra.feestOpDag)) return null;
    return window.TammiExtra.feestOpDag(nu === undefined ? Date.now() : nu);
  }
  (function () {
    try {
      var f = feestdagVandaag();
      if (!f) return;
      var jaar = new Date().getFullYear();
      var vlag = f.naam + "-" + jaar;
      if (window.localStorage.getItem("tammi.feestdagGift") === vlag) return;
      window.localStorage.setItem("tammi.feestdagGift", vlag);
      munten += FEESTDAG_CADEAU;
      bewaarMunten();
    } catch (e) { /* geen opslag: geen ramp */ }
  })();


  // ------------------------------------------------- de dagreeks en de medailles
  // De reeks loopt mee zolang je de dagelijkse missie elke dag speelt. De stand
  // hieronder is wat de medaillemuur te zien krijgt; de grenzen zelf staan in
  // voortgang.js, zodat een gewone proef ze kan narekenen.
  var S_REEKS = "tammi.reeks", S_REEKSDAG = "tammi.reeksdag", S_BESTEREeks = "tammi.bestereeks",
    S_SCHATTEN = "tammi.schatten", S_DAGMISSIES = "tammi.dagmissies",
    S_MEDAILLES = "tammi.medailles", S_STERRENVACHT = "tammi.sterrenvacht", S_MUZIEK = "tammi.muziek";

  var reeksBewaard = leesGetal(S_REEKS, 0);
  var reeksDagBewaard = leesGetal(S_REEKSDAG, -1);
  var besteReeks = leesGetal(S_BESTEREeks, 0);
  var schatTeller = leesGetal(S_SCHATTEN, 0);
  var dagTeller = leesGetal(S_DAGMISSIES, 0);
  var medailleGehad = leesLijst(S_MEDAILLES, []);
  var sterrenvachtGehad = leesGetal(S_STERRENVACHT, 0) === 1;
  // Per medaille wanneer je hem haalde. Bijgehouden onder tammi.medailledatum.
  // Heb je er al een zonder datum (van vóór deze versie), dan blijft die leeg en
  // zegt de muur eerlijk "eerder".
  var S_MEDAILLEDATUM = "tammi.medailledatum";
  function leesDatumMap() {
    try {
      var ruw = window.localStorage.getItem(S_MEDAILLEDATUM);
      var uit = ruw ? JSON.parse(ruw) : null;
      return (uit && typeof uit === "object") ? uit : {};
    } catch (e) { return {}; }
  }
  var medailleDatum = leesDatumMap();
  function datumVandaag() {
    var d = new Date();
    return d.getDate() + "-" + (d.getMonth() + 1) + "-" + d.getFullYear();
  }

  // Seizoensmissies: hoeveel missies je per seizoen gehaald hebt, voor de
  // seizoensbadge. De seizoensnaam komt uit extra.js (op de maand).
  var S_SEIZOEN = "tammi.seizoenmissies";
  function seizoenNaam() {
    if (window.TammiExtra && window.TammiExtra.seizoenNu) return window.TammiExtra.seizoenNu();
    return "lente";
  }
  function leesSeizoen() {
    try {
      var data = JSON.parse(window.localStorage.getItem(S_SEIZOEN) || "{}");
      if (!data || typeof data !== "object") data = {};
      return {
        lente: data.lente | 0, zomer: data.zomer | 0,
        herfst: data.herfst | 0, winter: data.winter | 0
      };
    } catch (e) { return { lente: 0, zomer: 0, herfst: 0, winter: 0 }; }
  }
  var seizoenTeller = leesSeizoen();
  function telSeizoen() {
    var s = seizoenNaam();
    seizoenTeller[s] = (seizoenTeller[s] | 0) + 1;
    schrijf(S_SEIZOEN, JSON.stringify(seizoenTeller));
    return seizoenTeller;
  }

  // Speelouderdom: de datum waarop de app voor het eerst opende.
  var S_EERSTEKEER = "tammi.eersteKeer";
  var eersteKeer = (function () {
    try {
      var n = parseInt(window.localStorage.getItem(S_EERSTEKEER), 10);
      if (isFinite(n) && n > 0) return n;
      var nu = Date.now();
      window.localStorage.setItem(S_EERSTEKEER, String(nu));
      return nu;
    } catch (e) { return Date.now(); }
  })();

  // Hoeveel de reeks nu is: een gemiste dag breekt hem ook als je niets doet.
  function reeksNu() {
    if (!REGELS || !REGELS.reeksNu) return reeksBewaard;
    return REGELS.reeksNu(reeksBewaard, reeksDagBewaard, dagNummer);
  }

  function telSchatten(n) {
    var bij = Math.max(0, n | 0);
    if (!bij) return schatTeller;
    schatTeller += bij;
    schrijf(S_SCHATTEN, String(schatTeller));
    return schatTeller;
  }

  // De stand van dit moment, voor de medaillemuur.
  function stand() {
    var i, k, u;
    var sterren = 0, drie = 0, bazen = 0, beste = 0;
    for (k in uitslagen) {
      if (!Object.prototype.hasOwnProperty.call(uitslagen, k)) continue;
      u = uitslagVan(k);
      sterren += u[0] | 0;
      if ((u[0] | 0) >= 3) drie++;
      if ((parseInt(k, 10) % perHoofdstuk()) === perHoofdstuk() - 1) bazen++;
      if ((u[1] | 0) > beste) beste = u[1] | 0;
    }
    // Hoeveel hoofdstukken zijn helemaal met drie sterren gehaald?
    var perfecte = 0;
    var aantalHf = Math.max(1, Math.round(aantalMissies() / perHoofdstuk()));
    for (i = 0; i < aantalHf; i++) {
      var allesGoed = true;
      for (var q = 0; q < perHoofdstuk(); q++) {
        if ((uitslagVan(i * perHoofdstuk() + q)[0] | 0) < 3) { allesGoed = false; break; }
      }
      if (allesGoed) perfecte++;
    }
    return {
      aantal: aantalMissies(),
      perHoofdstuk: perHoofdstuk(),
      missies: hoogste + 1,
      sterren: sterren,
      drieSterren: drie,
      bazen: bazen,
      beste: beste,
      schatten: schatTeller,
      munten: munten,
      reeks: reeksNu(),
      besteReeks: Math.max(besteReeks, reeksNu()),
      dagmissies: dagTeller,
      vachten: vachten.length,
      sterrenvacht: sterrenvachtGehad,
      seizoen: seizoenTeller,
      // Ronde 4: voor de trofeeënkast en de medaillemuur.
      eindbaas: eindbaasGehaald(),
      eieren: (window.TammiExtra && window.TammiExtra.eieren) ? window.TammiExtra.eieren() : 0,
      bladeren: (window.TammiExtra && window.TammiExtra.bladeren) ? window.TammiExtra.bladeren() : 0,
      perfecteHoofdstukken: perfecte,
      bosboom: (window.TammiExtra && window.TammiExtra.bosboomStadium) ? window.TammiExtra.bosboomStadium() : 0,
      // Ronde 7: de sterrenhemel en de stenen, plus de gekochte seizoensspullen.
      sterrenbeelden: (window.TammiExtra && window.TammiExtra.sterrenbeelden) ? window.TammiExtra.sterrenbeelden().length : 0,
      stenen: (window.TammiExtra && window.TammiExtra.stenen) ? window.TammiExtra.stenen().length : 0,
      seizoenspullen: seizoenspullen.length
    };
  }

  function medailleLijst() {
    if (!REGELS || !REGELS.medailles) return [];
    var lijst = REGELS.medailles(stand(), medailleGehad);
    // Hang aan elke gehaalde medaille de datum waarop je hem haalde. Zonder
    // opgeslagen datum (van vóór deze versie) zeggen we eerlijk "eerder".
    for (var i = 0; i < lijst.length; i++) {
      lijst[i].datum = lijst[i].gehaald ? (medailleDatum[lijst[i].naam] || "eerder") : "";
    }
    return lijst;
  }

  // Medailles die er sinds de vorige keer bij kwamen. Ze worden hier meteen
  // onthouden, zodat dezelfde medaille maar één keer gevierd wordt.
  var nogTeVieren = [];
  function verversMedailles() {
    var lijst = medailleLijst(), nieuw = [], i;
    for (i = 0; i < lijst.length; i++) {
      if (lijst[i].nieuw) { nieuw.push(lijst[i]); medailleGehad.push(lijst[i].naam); }
    }
    if (nieuw.length) {
      schrijf(S_MEDAILLES, JSON.stringify(medailleGehad));
      for (i = 0; i < nieuw.length; i++) {
        nogTeVieren.push(nieuw[i]);
        if (!medailleDatum[nieuw[i].naam]) medailleDatum[nieuw[i].naam] = datumVandaag();
      }
      schrijf(S_MEDAILLEDATUM, JSON.stringify(medailleDatum));
    }
    return nieuw;
  }

  function nieuweMedailles() {
    var uit = nogTeVieren.slice();
    nogTeVieren = [];
    return uit;
  }

  // De eindbaas: pas bereikbaar als alle missies gehaald zijn, en de onthoud-vlag
  // zodat de trofee en de medaille blijven staan.
  var S_EINDBAAS = "tammi.eindbaas";
  function eindbaasGehaald() {
    try { return window.localStorage.getItem(S_EINDBAAS) === "1"; }
    catch (e) { return false; }
  }
  function markeerEindbaas() {
    try { window.localStorage.setItem(S_EINDBAAS, "1"); } catch (e) { /* niets */ }
    return true;
  }
  // De mysterieuze vacht krijg je pas als je alle vijftig bazen hebt verslagen.
  function geefMysterieus() {
    if (vachten.indexOf("mysterieus") >= 0) return false;
    var st = stand();
    if (st.bazen > 0 && st.bazen >= Math.ceil(st.aantal / st.perHoofdstuk)) {
      vachten.push("mysterieus");
      schrijf(S_VACHTEN, JSON.stringify(vachten));
      return true;
    }
    return false;
  }

  // Het spel vraagt hier of een missie open is, meldt hier een gehaalde missie en
  // haalt hier de sterren, de munten en de vacht op.
  window.TammiVoortgang = {
    hoogste: hoogste,
    open: function (i) { return REGELS.open(i, hoogste); },
    sterren: function (missie, rest) {
      return REGELS.sterren ? REGELS.sterren(missie, rest) : 0;
    },
    sterrenVan: function (i) { return uitslagVan(i)[0] | 0; },
    besteScoreVan: function (i) { return uitslagVan(i)[1] | 0; },
    sterrenTotaal: sterrenTelling,
    // munten en de kast
    munten: function () { return munten; },
    // Een gehaalde missie betaalt uit; de dagelijkse missie verdubbelt.
    beloon: function (schatten, groteSchatten, sterren, dubbel) {
      var bij = REGELS.beloning ? REGELS.beloning(schatten, groteSchatten, sterren, !!dubbel) : 0;
      telSchatten(schatten);
      if (bij > 0) { munten += bij; bewaarMunten(); toonVoortgang(); }
      verversMedailles();
      return bij;
    },
    // De dagelijkse missie.
    dagVandaag: function () {
      return REGELS.dagDubbel ? REGELS.dagDubbel(dagNummer, dagBewaard) : false;
    },
    // De dagmissie is gehaald: de reeks loopt door en bij zeven dagen krijg je de
    // sterrenvacht. Geeft terug wat er vandaag gebeurde, zodat het spel het kan
    // vieren.
    dagGehaald: function () {
      if (REGELS.dagDubbel && !REGELS.dagDubbel(dagNummer, dagBewaard)) {
        return { reeks: reeksNu(), verlengd: false, vacht: false };
      }
      dagBewaard = dagNummer;
      schrijf(S_DAG, String(dagBewaard));
      dagTeller++;
      schrijf(S_DAGMISSIES, String(dagTeller));
      var uitkomst = REGELS.reeksBijwerken
        ? REGELS.reeksBijwerken(reeksBewaard, reeksDagBewaard, dagNummer)
        : { reeks: reeksBewaard + 1, verlengd: true };
      reeksBewaard = uitkomst.reeks;
      reeksDagBewaard = dagNummer;
      schrijf(S_REEKS, String(reeksBewaard));
      schrijf(S_REEKSDAG, String(reeksDagBewaard));
      if (reeksBewaard > besteReeks) {
        besteReeks = reeksBewaard;
        schrijf(S_BESTEREeks, String(besteReeks));
      }
      // Zeven dagen op rij: de sterrenvacht erbij.
      var vachtNieuw = false;
      if (reeksBewaard >= (REGELS.REEKS_VOOR_VACHT || 7) && !sterrenvachtGehad) {
        sterrenvachtGehad = true;
        schrijf(S_STERRENVACHT, "1");
        if (vachten.indexOf("sterrenvacht") < 0) {
          vachten.push("sterrenvacht");
          schrijf(S_VACHTEN, JSON.stringify(vachten));
        }
        vachtNieuw = true;
      }
      verversMedailles();
      toonVoortgang();
      return { reeks: reeksBewaard, verlengd: !!uitkomst.verlengd, vacht: vachtNieuw };
    },
    // De reeks van dit moment, voor het startscherm.
    reeks: function () { return reeksNu(); },
    dagmissies: function () { return dagTeller; },
    // De medaillemuur.
    medailleLijst: function () { return medailleLijst(); },
    medaillesGehaald: function () {
      var lijst = medailleLijst(), n = 0;
      for (var i = 0; i < lijst.length; i++) if (lijst[i].gehaald) n++;
      return n;
    },
    medaillesTotaal: function () { return (REGELS.MEDAILLES || []).length; },
    nieuweMedailles: nieuweMedailles,
    stand: stand,
    // Ronde 4: de eindbaas, de mysterieuze vacht en de seizoensmodi.
    eindbaas: eindbaasGehaald,
    markeerEindbaas: markeerEindbaas,
    geefMysterieus: geefMysterieus,
    verjaardagsmodus: verjaardagsmodusNu,
    // Een missie die nog bezig is.
    bezig: function () { return bezigSnap; },
    bewaarBezig: function (snap) {
      if (!snap || typeof snap.i !== "number") return bewaarSnap(null);
      return bewaarSnap(snap);
    },
    wisBezig: function () { return bewaarSnap(null); },
    vacht: function () { return vacht; },
    vachten: function () { return vachten.slice(); },
    voorraad: function () {
      var kopie = {};
      for (var k in voorraad) if (Object.prototype.hasOwnProperty.call(voorraad, k)) kopie[k] = voorraad[k];
      return kopie;
    },
    koopVacht: function (naam, procent) {
      var v = WINKEL ? WINKEL.vindVacht(naam) : null;
      if (!v || vachten.indexOf(v.naam) >= 0) return false;
      var prijs = v.prijs;
      if (procent && procent > 0 && prijs > 0) prijs = Math.max(0, Math.round(prijs * (100 - procent) / 100));
      if (!WINKEL.kanKopen(munten, prijs)) return false;
      munten -= prijs;
      vachten.push(v.naam);
      bewaarMunten();
      schrijf(S_VACHTEN, JSON.stringify(vachten));
      toonVoortgang();
      return true;
    },
    kiesVacht: function (naam) {
      if (vachten.indexOf(naam) < 0) return false;
      vacht = naam;
      schrijf(S_VACHT, naam);
      return true;
    },
    koopSpul: function (naam, procent) {
      var s = WINKEL ? WINKEL.vindSpul(naam) : null;
      if (!s) return false;
      var prijs = s.prijs;
      if (procent && procent > 0) prijs = Math.max(0, Math.round(prijs * (100 - procent) / 100));
      if (!WINKEL.kanKopen(munten, prijs)) return false;
      var heb = voorraad[naam] | 0;
      if (heb >= WINKEL.MAX_SPULLEN) return false;
      munten -= prijs;
      voorraad[naam] = heb + 1;
      bewaarMunten();
      schrijf(S_SPULLEN, JSON.stringify(voorraad));
      toonVoortgang();
      return true;
    },
    // Seizoensspullen en bijzonderheden: blijvend van jou zodra je ze koopt.
    koopSeizoensspul: function (naam) {
      var sp = WINKEL ? WINKEL.vindSeizoensspul(naam) : null;
      if (!sp || seizoenspullen.indexOf(naam) >= 0) return false;
      if (!WINKEL.kanKopen(munten, sp.prijs)) return false;
      munten -= sp.prijs;
      seizoenspullen.push(naam);
      bewaarMunten();
      schrijf(S_SEIZOEN, JSON.stringify(seizoenspullen));
      toonVoortgang();
      return true;
    },
    koopBijzonderheid: function (naam, st) {
      var b = WINKEL ? WINKEL.vindBijzonderheid(naam) : null;
      if (!b || bijzonderheden.indexOf(naam) >= 0) return false;
      if (!WINKEL.eisVoldaan(b.eis, st || stand())) return false;
      if (!WINKEL.kanKopen(munten, b.prijs)) return false;
      munten -= b.prijs;
      bijzonderheden.push(naam);
      bewaarMunten();
      schrijf(S_BIJZONDER, JSON.stringify(bijzonderheden));
      toonVoortgang();
      return true;
    },
    seizoenspullen: function () { return seizoenspullen.slice(); },
    heeftSeizoensspul: function (naam) { return seizoenspullen.indexOf(naam) >= 0; },
    bijzonderheden: function () { return bijzonderheden.slice(); },
    heeftBijzonderheid: function (naam) { return bijzonderheden.indexOf(naam) >= 0; },
    feestdagVandaag: feestdagVandaag,
    gebruikSpul: function (naam) {
      var heb = voorraad[naam] | 0;
      if (heb <= 0) return false;
      voorraad[naam] = heb - 1;
      schrijf(S_SPULLEN, JSON.stringify(voorraad));
      return true;
    },
    // Het niveau van een spul (1, 2 of 3). Zonder opgeslagen niveau is het 1.
    spulNiveau: function (naam) {
      var n = spulniveau[naam] | 0;
      return (n >= 1 && n <= (WINKEL && WINKEL.MAX_SPUL_NIVEAU || 3)) ? n : 1;
    },
    // Een spul een niveau hoger maken. Je moet het hebben en de stap kost munten.
    opwaardeerSpul: function (naam) {
      var s = WINKEL ? WINKEL.vindSpul(naam) : null;
      if (!s) return false;
      if ((voorraad[naam] | 0) <= 0) return false;          // je moet het hebben
      var nu = spulniveau[naam] | 0; if (nu < 1) nu = 1;
      var max = (WINKEL && WINKEL.MAX_SPUL_NIVEAU) || 3;
      if (nu >= max) return false;                          // al op het hoogste
      var prijs = WINKEL.opwaardeerPrijs ? WINKEL.opwaardeerPrijs(s) : Math.round(s.prijs * 0.6);
      if (munten < prijs) return false;
      munten -= prijs;
      spulniveau[naam] = nu + 1;
      bewaarMunten();
      schrijf(S_SPULNIVEAU, JSON.stringify(spulniveau));
      toonVoortgang();
      return true;
    },
    gehaald: function (i, sterren, score) {
      var nieuw = REGELS.haalOmhoog(hoogste, i);
      if (nieuw !== hoogste) {
        hoogste = nieuw;
        window.TammiVoortgang.hoogste = hoogste;
        bewaarHoogste(hoogste);
      }
      var oud = uitslagVan(i);
      var s = Math.max(oud[0] | 0, sterren | 0);
      var sc = Math.max(oud[1] | 0, score | 0);
      if (s !== (oud[0] | 0) || sc !== (oud[1] | 0)) {
        uitslagen[String(i)] = [s, sc];
        bewaarUitslagen();
      }
      // Alleen de eerste keer dat deze missie gehaald wordt telt mee voor het seizoen.
      if (((oud[0] | 0) === 0) && s > 0) telSeizoen();
      geefMysterieus();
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

  // ---------------------------------------------------------------- actiecodes
  // Codes die je in Tammi's kast kunt invoeren om speciale dingen te ontgrendelen.
  // De master-code ontgrendelt alles in één keer.
  //
  // GEHEIM: de codes staan hier als eenvoudige strings. Ze zijn bedoeld als
  // cadeaucode voor familie en vrienden, niet als beveiliging.
  var CODES = [
    { code: "TAMMI-ALLES",   soort: "alles",   tekst: "Alles ontgrendeld!" },
    { code: "TAMMI-RIJK",    soort: "munten",  waarde: 999, tekst: "+999 munten!" },
    { code: "TAMMI-BOOST",   soort: "spullen", waarde: 5,   tekst: "5x elk spul in je zak!" },
    { code: "TAMMI-VRIJ",    soort: "missies", tekst: "Alle missies open!" },
    { code: "TAMMI-VACHT",   soort: "vacht",   waarde: "bos", tekst: "Bosgroen vacht verdiend!" },
    { code: "TAMMI-STER",    soort: "vacht",   waarde: "sterrenvacht", tekst: "Sterrenvacht verdiend!" },
    { code: "TAMMI-2025",    soort: "munten",  waarde: 2025, tekst: "+2025 munten! Gelukkig nieuwjaar!" },
    { code: "TAMMI-FAMILIE", soort: "alles",   tekst: "Alles ontgrendeld voor de familie!" },
    { code: "TAMMI-JARIG",   soort: "verjaardag", tekst: "Gefeliciteerd! De verjaardagsvacht is van jou." },
    { code: "TAMMI-VERHAAL", soort: "verhaal", tekst: "Alle verhalen en geheime brieven ontgrendeld!" },
  ];

  function vindCode(ingevoerd) {
    var schoon = (ingevoerd || "").toUpperCase().trim();
    for (var i = 0; i < CODES.length; i++) {
      if (CODES[i].code === schoon) return CODES[i];
    }
    return null;
  }

  var gebruikteCodeSleutel = "tammi.codes-gebruikt";
  function codeAlGebruikt(code) {
    try {
      var lijst = JSON.parse(localStorage.getItem(gebruikteCodeSleutel) || "[]");
      return lijst.indexOf(code) >= 0;
    } catch (e) { return false; }
  }
  function markeerCodeGebruikt(code) {
    try {
      var lijst = JSON.parse(localStorage.getItem(gebruikteCodeSleutel) || "[]");
      if (lijst.indexOf(code) < 0) {
        lijst.push(code);
        localStorage.setItem(gebruikteCodeSleutel, JSON.stringify(lijst));
      }
    } catch (e) { /* niets */ }
  }

  function losCodes(ingevoerd) {
    var gevonden = vindCode(ingevoerd);
    if (!gevonden) return { ok: false, tekst: "Onbekende code. Probeer het opnieuw." };
    // Eénmalige codes (geen munten en niet de mastercode) mogen maar één keer
    // gebruikt worden. De mastercode TAMMI-ALLES (en TAMMI-FAMILIE) blijft altijd
    // werken: dat is de code waarmee je alles in één keer ontgrendelt.
    var eenmalig = gevonden.soort !== "munten" && gevonden.soort !== "alles";
    if (eenmalig && codeAlGebruikt(gevonden.code)) return { ok: false, tekst: "Deze code is al gebruikt." };

    var berichten = [gevonden.tekst];

    if (gevonden.soort === "munten" || gevonden.soort === "alles") {
      var bedrag = gevonden.soort === "alles" ? 9999 : (gevonden.waarde || 500);
      munten += bedrag;
      bewaarMunten();
      if (gevonden.soort === "alles") berichten.push("+9999 munten");
    }
    if (gevonden.soort === "vacht" || gevonden.soort === "alles") {
      var teGevenVachten = gevonden.soort === "alles"
        ? ["goud", "sneeuw", "schaduw", "bos", "zonsondergang", "pet", "sterrenvacht", "verjaardag"]
        : [gevonden.waarde];
      for (var v = 0; v < teGevenVachten.length; v++) {
        var vn = teGevenVachten[v];
        if (vn && vachten.indexOf(vn) < 0) {
          vachten.push(vn);
          berichten.push(vn + " vacht");
        }
      }
      schrijf(S_VACHTEN, JSON.stringify(vachten));
    }
    if (gevonden.soort === "missies" || gevonden.soort === "alles") {
      var nieuwHoogste = aantalMissies() - 1;
      if (nieuwHoogste > hoogste) {
        hoogste = nieuwHoogste;
        window.TammiVoortgang.hoogste = hoogste;
        bewaarHoogste(hoogste);
        berichten.push("alle " + aantalMissies() + " missies open");
      }
    }
    if (gevonden.soort === "spullen" || gevonden.soort === "alles") {
      var n = gevonden.waarde || 9;
      var srt = WINKEL ? WINKEL.SPULLEN : [];
      for (var sp2 = 0; sp2 < srt.length; sp2++) {
        voorraad[srt[sp2].naam] = n;
        // De mastercode zet de spullen ook meteen op hun hoogste niveau.
        if (gevonden.soort === "alles") spulniveau[srt[sp2].naam] = (WINKEL && WINKEL.MAX_SPUL_NIVEAU) || 3;
      }
      schrijf(S_SPULLEN, JSON.stringify(voorraad));
      if (gevonden.soort === "alles") schrijf(S_SPULNIVEAU, JSON.stringify(spulniveau));
      berichten.push(n + "x elk spul");
    }
    // Verjaardagsvacht: 200 munten + de speciale vacht met het feesthoedje.
    if (gevonden.soort === "verjaardag") {
      munten += 200;
      bewaarMunten();
      berichten.push("+200 munten");
      if (vachten.indexOf("verjaardag") < 0) {
        vachten.push("verjaardag");
        schrijf(S_VACHTEN, JSON.stringify(vachten));
        berichten.push("verjaardagsvacht met feesthoedje");
      }
    }
    // TAMMI-VERHAAL: alle verhaalscènes en geheime brieven in één keer open.
    if (gevonden.soort === "verhaal" || gevonden.soort === "alles") {
      if (window.TammiExtra && window.TammiExtra.ontgrendelVerhaal) {
        window.TammiExtra.ontgrendelVerhaal();
        berichten.push("alle verhalen en brieven open");
      }
    }
    if (eenmalig) markeerCodeGebruikt(gevonden.code);
    verversMedailles();
    toonVoortgang();
    return { ok: true, tekst: berichten.join(" · ") };
  }

  window.TammiVoortgang.losCodes = losCodes;
  window.TammiVoortgang.vindCode = vindCode;
  // Extra munten bijschrijven (voor dialoogkeuze 'snel')
  window.TammiVoortgang.zetMunten = function (bij) {
    if (bij > 0) { munten += bij; bewaarMunten(); }
  };
  // Een meubel voor Tammi's huis kopen: trekt de munten af als je het kunt betalen.
  window.TammiVoortgang.koopMeubel = function (prijs) {
    var bedrag = prijs | 0;
    if (bedrag < 0 || munten < bedrag) return false;
    munten -= bedrag;
    bewaarMunten();
    toonVoortgang();
    return true;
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

  // ---------------------------------------------------------------- geluid
  // Geluid en trillen aan of uit, en dat onthouden.
  var SLEUTEL_GELUID = "tammi.geluid";
  var geluidAan = (function () {
    try { return window.localStorage.getItem(SLEUTEL_GELUID) !== "uit"; } catch (e) { return true; }
  })();
  function toonGeluid() {
    if (!geluidVak) return;
    var titel = geluidAan ? "Geluid en trillen uit" : "Geluid en trillen aan";
    geluidVak.classList.toggle("stil", !geluidAan);
    geluidVak.title = titel;
    geluidVak.setAttribute("aria-label", titel);
  }
  if (window.TammiGeluid) window.TammiGeluid.zetAan(geluidAan);
  toonGeluid();

  // Het deuntje van het hoofdstuk staat los van de klanken en het trillen: je kunt
  // de hond willen horen zonder muziek. De keuze wordt onthouden.
  var SLEUTEL_MUZIEK = "tammi.muziek";
  var muziekAan = (function () {
    try { return window.localStorage.getItem(SLEUTEL_MUZIEK) !== "uit"; } catch (e) { return true; }
  })();
  if (window.TammiGeluid && window.TammiGeluid.zetMuziek) window.TammiGeluid.zetMuziek(muziekAan);
  window.TammiVoortgang.muziekAan = function () { return muziekAan; };
  window.TammiVoortgang.zetMuziek = function (waarde) {
    muziekAan = !!waarde;
    try { window.localStorage.setItem(SLEUTEL_MUZIEK, muziekAan ? "aan" : "uit"); } catch (e) { /* niets */ }
    if (window.TammiGeluid && window.TammiGeluid.zetMuziek) window.TammiGeluid.zetMuziek(muziekAan);
    return muziekAan;
  };
  // Bostijd: hoeveel seconden er in totaal gespeeld is.
  window.TammiVoortgang.bostijd = function () { return leesGetal("tammi.bostijd", 0); };
  // Speelouderdom: sinds wanneer je dit spel speelt en hoeveel dagen dat is.
  window.TammiVoortgang.eersteKeer = function () { return eersteKeer; };
  window.TammiVoortgang.speeldagen = function () {
    return Math.max(1, Math.floor((Date.now() - eersteKeer) / 86400000) + 1);
  };

  // Het scherm mag aanblijven zolang je speelt: een missie duurt minuten en de
  // telefoon hoort niet midden in het graven in slaap te vallen. Buiten een missie
  // mag hij gewoon uitvallen.
  window.TammiScherm = {
    aan: function (waarde) {
      try {
        if (window.TammiApp && window.TammiApp.schermAan) return window.TammiApp.schermAan(!!waarde);
      } catch (e) { /* geen app om dit aan te vragen */ }
      return false;
    }
  };

  if (geluidVak) {
    geluidVak.addEventListener("click", function () {
      geluidAan = !geluidAan;
      try { window.localStorage.setItem(SLEUTEL_GELUID, geluidAan ? "aan" : "uit"); } catch (e) { /* niets */ }
      if (window.TammiGeluid) {
        window.TammiGeluid.zetAan(geluidAan);
        if (geluidAan) window.TammiGeluid.speel("tik");
      }
      toonGeluid();
    });
  }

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

  // ---------------------------------------------------------------- pauze
  var pauzeVak = document.getElementById("hud-pauze");
  function spelStand() {
    var spel = window.TammiOpname;
    return (spel && spel.menu) ? spel.menu().stand : "";
  }
  function zetPauze(aan) {
    var spel = window.TammiOpname;
    if (!spel || !spel.pauze) return;
    if (aan && spelStand() !== "spelen") return;
    spel.pauze(!!aan);
  }
  function toonPauze() {
    if (!pauzeVak) return;
    var spel = window.TammiOpname;
    var bezig = !!(spel && spel.gepauzeerd && spel.gepauzeerd());
    pauzeVak.textContent = bezig ? "Doorgaan" : "Pauze";
    pauzeVak.classList.toggle("aan", bezig);
    if (spel && spel.menu && spel.menu().stand !== "spelen") pauzeVak.classList.add("verborgen");
    else pauzeVak.classList.remove("verborgen");
  }
  if (pauzeVak) {
    pauzeVak.addEventListener("click", function () {
      var spel = window.TammiOpname;
      var bezig = !!(spel && spel.gepauzeerd && spel.gepauzeerd());
      zetPauze(!bezig);
      if (!bezig && spel && spel.bewaar && VOORTGANG && VOORTGANG.bewaarBezig) {
        VOORTGANG.bewaarBezig(spel.bewaar());
      }
      toonPauze();
    });
  }
  // De app op de achtergrond: de klok stopt en de missie wordt bewaard.
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) { toonPauze(); return; }
    if (spelStand() !== "spelen") { toonPauze(); return; }
    var spel = window.TammiOpname;
    if (spel && spel.pauze) spel.pauze(true);
    if (spel && spel.bewaar && VOORTGANG && VOORTGANG.bewaarBezig) VOORTGANG.bewaarBezig(spel.bewaar());
    toonPauze();
  });

  // Terwijl je speelt wordt je missie elke twee seconden bewaard, zodat je hem
  // terugvindt als de app dichtgaat. Zodra een missie klaar of afgelopen is, gaat
  // het bewaarde werk weg.
  if (window.setInterval) {
    window.setInterval(function () {
      try {
        var spel = window.TammiOpname;
        if (!spel || !spel.menu || !spel.bewaar) return;
        var stand = spel.menu().stand;
        if (stand === "gehaald" || stand === "afgelopen") {
          if (bezigSnap) { VOORTGANG.wisBezig(); }
        } else if (stand === "spelen") {
          var snap = spel.bewaar();
          if (snap && String(snap.o || "").indexOf("1") >= 0 && VOORTGANG.bewaarBezig) {
            VOORTGANG.bewaarBezig(snap);
          }
          // De auto-opslaanstand in de HUD: laat even zien dat het bewaard is.
          if (snap && spel.bewaard) spel.bewaard();
          // Bostijd bijhouden: 2 seconden per interval als je speelt en niet gepauzeerd bent.
          if (!spel.gepauzeerd || !spel.gepauzeerd()) {
            schrijf("tammi.bostijd", String(leesGetal("tammi.bostijd", 0) + 2));
          }
        }
        toonPauze();
      } catch (e) { /* stil */ }
    }, 2000);
  }

  // ---------------------------------------------------------------- instellingen-paneel
  // Koppelt de instellingen-knop aan het paneel; slaat wijzigingen op en past de
  // body-klassen direct aan.
  (function () {
    var INST = window.TammiInst;
    if (!INST) return;
    var knop = document.getElementById("hud-inst");
    var paneel = document.getElementById("inst-paneel");
    if (!knop || !paneel) return;

    function vulFormulier() {
      var n = document.getElementById("inst-naam-bos");
      var v = document.getElementById("inst-verjaardag");
      var m = document.getElementById("inst-maat");
      var ml = document.getElementById("inst-maat-label");
      var br = document.getElementById("inst-bril");
      var li = document.getElementById("inst-links");
      var ti = document.getElementById("inst-timer");
      var sp = document.getElementById("inst-spiegel");
      var op = document.getElementById("inst-opa");
      var ru = document.getElementById("inst-rustig");
      var na = document.getElementById("inst-nacht");
      var rs = document.getElementById("inst-rustig-spelen");
      var dk = document.getElementById("inst-donker");
      var bg = document.getElementById("inst-bosgeluid");
      var nt = document.getElementById("inst-naam-tammi");
      var vz = document.getElementById("inst-voorlezen");
      var sm = document.getElementById("inst-slaapmuziek");
      if (n) n.value = INST.naamBos();
      if (nt) nt.value = INST.naamTammi();
      if (vz) vz.checked = INST.voorlezen();
      if (sm) sm.checked = INST.slaapmuziek();
      if (v) v.value = INST.verjaardag();
      if (m) { m.value = INST.tammiMaat(); if (ml) ml.textContent = Math.round(INST.tammiMaat() * 100) + "%"; }
      if (br) br.value = INST.brilSoort ? INST.brilSoort() : "geen";
      if (li) li.checked = INST.links();
      if (ti) ti.checked = !INST.timer();
      if (sp) sp.checked = INST.spiegel();
      if (op) op.checked = INST.opaModus();
      if (ru) ru.checked = INST.rustigeKleuren();
      if (na) na.checked = INST.nachtAuto();
      if (rs) rs.checked = INST.rustigSpelen();
      if (dk) dk.checked = INST.donkerSpel();
      if (bg) bg.checked = INST.bosgeluid();
      // Weetje tonen in het paneel
      var w = document.getElementById("inst-weetje");
      if (w && window.TammiExtra) {
        var dagN = Math.floor(Date.now() / 86400000);
        w.textContent = "\uD83C\uDF3F " + window.TammiExtra.dagboekZin(dagN);
      }
    }
    function slaOp() {
      var n = document.getElementById("inst-naam-bos");
      var v = document.getElementById("inst-verjaardag");
      var m = document.getElementById("inst-maat");
      var br = document.getElementById("inst-bril");
      var li = document.getElementById("inst-links");
      var ti = document.getElementById("inst-timer");
      var sp = document.getElementById("inst-spiegel");
      var op = document.getElementById("inst-opa");
      var ru = document.getElementById("inst-rustig");
      var na = document.getElementById("inst-nacht");
      var rs = document.getElementById("inst-rustig-spelen");
      var dk = document.getElementById("inst-donker");
      var bg = document.getElementById("inst-bosgeluid");
      var nt = document.getElementById("inst-naam-tammi");
      var vz = document.getElementById("inst-voorlezen");
      var sm = document.getElementById("inst-slaapmuziek");
      if (n) INST.zetNaamBos(n.value);
      if (nt) INST.zetNaamTammi(nt.value);
      if (vz) INST.zetVoorlezen(vz.checked);
      // Zachte muziek: meteen aan- of uitzetten als de schakelaar omgaat.
      if (sm) {
        INST.zetSlaapmuziek(sm.checked);
        var G = window.TammiGeluid;
        if (G) { if (sm.checked) { if (G.wakker) G.wakker(); if (G.startSlaapMuziek) G.startSlaapMuziek(); } else if (G.stopSlaapMuziek) { G.stopSlaapMuziek(); } }
      }
      if (v) INST.zetVerjaardag(v.value);
      if (m) INST.zetTammiMaat(parseFloat(m.value));
      if (br) { if (INST.zetBrilSoort) INST.zetBrilSoort(br.value); else INST.zetBril(br.checked); }
      if (li) INST.zetLinks(li.checked);
      if (ti) INST.zetTimer(!ti.checked);
      if (sp) INST.zetSpiegel(sp.checked);
      if (op) INST.zetOpaModus(op.checked);
      if (ru) INST.zetRustigeKleuren(ru.checked);
      if (na) INST.zetNachtAuto(na.checked);
      if (rs) INST.zetRustigSpelen(rs.checked);
      if (dk) INST.zetDonkerSpel(dk.checked);
      if (bg) INST.zetBosgeluid(bg.checked);
      INST.pasBodyKlassen();
    }
    // Live preview van de maat-schuif
    var maatInvoer = document.getElementById("inst-maat");
    var maatLabel = document.getElementById("inst-maat-label");
    if (maatInvoer && maatLabel) {
      maatInvoer.addEventListener("input", function () {
        maatLabel.textContent = Math.round(parseFloat(maatInvoer.value) * 100) + "%";
      });
    }

    knop.addEventListener("click", function () {
      vulFormulier();
      paneel.classList.remove("verborgen");
      paneel.focus();
    });
    document.getElementById("inst-sluiten").addEventListener("click", function () {
      slaOp();
      paneel.classList.add("verborgen");
    });
    paneel.addEventListener("click", function (e) {
      if (e.target === paneel) { slaOp(); paneel.classList.add("verborgen"); }
    });

    // Verjaardag-verrassing: meld het als het Toms verjaardag is.
    if (INST.isVerjaardag()) {
      setTimeout(function () {
        var naam = INST.naamBos();
        var h = document.getElementById("hud-melding");
        if (h) h.textContent = "\uD83C\uDF82 Gefeliciteerd! " + naam + " wil je feliciteren.";
      }, 1800);
    }
    // Tammi's verjaardag: 3 februari.
    if (INST.isTammiVerjaardag()) {
      setTimeout(function () {
        var h = document.getElementById("hud-melding");
        if (h) h.textContent = "\uD83C\uDF82 Vandaag is het Tammi's verjaardag! Dubbele sterren vandaag.";
      }, 2200);
    }

    // Melding-functie voor updates (aangesproken vanuit Bijwerken.java)
    window.TammiSchil = window.TammiSchil || {};
    window.TammiSchil.updateMelding = function (tekst) {
      var h = document.getElementById("hud-melding");
      if (h) h.textContent = "Update: " + tekst;
    };
  })();
})();
