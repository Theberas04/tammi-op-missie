// De voortgang van Tammi op missie: welke missies zijn open, en hoeveel is er al
// gehaald?
//
// Hier staan alleen de regels, zonder opslag. De schil (tammi-schil.js) bewaart het
// hoogste cijfer dat gehaald is; het spel vraagt het hier op. Zo blijft het spel
// zelf vrij van opslag, en is dit bestand met gewone proeven na te rekenen zonder
// browser of telefoon.
(function () {
  "use strict";

  // Missie 1 is altijd open. Daarna is precies één missie verder open dan de
  // laatste die je gehaald hebt: je moet een level halen voor je verder mag.
  function open(cijfer, hoogste) {
    if (typeof cijfer !== "number" || cijfer < 0) return false;
    return cijfer <= hoogste + 1;
  }

  // Het hoogste gehaalde cijfer gaat nooit omlaag.
  function haalOmhoog(huidig, nieuw) {
    var a = (typeof huidig === "number" && huidig >= -1) ? huidig : -1;
    var b = (typeof nieuw === "number" && nieuw >= -1) ? nieuw : -1;
    return Math.max(a, b);
  }

  // Hoeveel missies van dit hoofdstuk zijn gehaald (voor "7 / 25" op een tegel).
  function gehaaldInHoofdstuk(hoofdstuk, hoogste, perHoofdstuk) {
    var eerste = hoofdstuk * perHoofdstuk;
    if (hoogste < eerste) return 0;
    return Math.min(perHoofdstuk, hoogste - eerste + 1);
  }

  // Is dit hoofdstuk al begonnen? Een hoofdstuk is open zodra de eerste missie
  // ervan open is.
  function hoofdstukOpen(hoofdstuk, hoogste, perHoofdstuk) {
    return open(hoofdstuk * perHoofdstuk, hoogste);
  }

  // De eerstvolgende missie die je nog moet halen.
  function volgendeOpen(hoogste, aantal) {
    var n = Math.min(hoogste + 1, aantal - 1);
    return n < 0 ? 0 : n;
  }

  // Hoeveel tijd heb je voor een missie nodig? Dezelfde schatting als in de
  // proeven: de gemiddelde afstand tussen twee punten in de wereld, gedeeld door
  // de loopsnelheid, plus het graven van elke schat.
  var VAART = 232;      // pixels per seconde, de loopsnelheid van Tammi
  var GRAAFTIJD = 1.2;  // seconden per schat

  function par(missie) {
    var afstand = 0.52 * Math.sqrt(missie.b * missie.b + missie.h * missie.h);
    // De grote schatten van een baasmissie graven bijna twee keer zo lang.
    var graaftijd = missie.baas ? GRAAFTIJD * 1.8 : GRAAFTIJD;
    return (missie.schatten * afstand) / VAART + missie.schatten * graaftijd;
  }

  // Sterren: hoeveel sneller was je dan nodig? Drie sterren als je ruim een derde
  // sneller was, twee als je op schema zat, één als je het haalde maar langzaam.
  // Dit werkt voor elke missie hetzelfde, van missie 1 tot missie 500.
  function sterren(missie, rest) {
    var nodig = Math.max(1, par(missie));
    var gebruikt = Math.max(1, missie.tijd - Math.max(0, rest));
    var tempo = nodig / gebruikt;
    if (tempo >= 1.35) return 3;
    if (tempo >= 1.0) return 2;
    return 1;
  }

  // ------------------------------------------------------------ dagelijkse missie
  // Elke dag is er één missie die je al gehaald hebt, voor dubbele munten. Welke
  // dat is hangt alleen van de datum af, dus iedereen krijgt dezelfde en hij is
  // meteen na te rekenen.
  function dagNummer(nu) {
    return Math.floor((nu || 0) / 86400000);
  }

  function dagMissie(dag, hoogste, aantal) {
    var h = Math.max(-1, hoogste | 0);
    var n = Math.max(0, aantal | 0);
    if (h < 0 || n < 1) return -1;
    var bereik = Math.min(n, h + 1);
    var ruis = Math.imul(((dag | 0) + 1) ^ 0x9e3779b9, 2654435761) >>> 0;
    return ruis % bereik;
  }

  function dagDubbel(dag, bewaard) {
    return (dag | 0) !== (bewaard | 0);
  }

  // ------------------------------------------------------------ wisselend weer per dag
  // Het weer in het bos hangt af van de dagnummer: elke dag anders, maar wel
  // vaststaand (dezelfde dag geeft altijd hetzelfde weer). Vijf weersoorten.
  var WEER = ["droog", "regen", "mist", "sneeuw", "wind"];

  function dagWeer(dag) {
    var ruis = Math.imul(((dag | 0) + 17) ^ 0x85ebca6b, 2654435761) >>> 0;
    return WEER[ruis % WEER.length];
  }

  // ---------------------------------------------------------------- de dagreeks
  // Speel je de dagelijkse missie op zeven dagen achter elkaar, dan loopt de reeks
  // mee en verdien je de sterrenvacht. Sla je een dag over, dan breekt de reeks.
  var REEKS_VOOR_VACHT = 7;

  function reeksBijwerken(reeks, laatsteDag, vandaag) {
    var r = Math.max(0, reeks | 0);
    var l = (typeof laatsteDag === "number" && laatsteDag >= 0) ? laatsteDag : -1;
    if (vandaag <= l) return { reeks: Math.max(1, r), verlengd: false };
    if (vandaag === l + 1) return { reeks: r + 1, verlengd: true };
    return { reeks: 1, verlengd: true };
  }

  // Wat je reeks nu is: een gemiste dag breekt hem ook als je niets doet.
  function reeksNu(reeks, laatsteDag, vandaag) {
    var r = Math.max(0, reeks | 0);
    var l = (typeof laatsteDag === "number" && laatsteDag >= 0) ? laatsteDag : -1;
    if (l < 0) return 0;
    if (vandaag <= l) return Math.max(1, r);
    if (vandaag === l + 1) return r;
    return 0;
  }

  // ---------------------------------------------------------------- de medaillemuur
  // Elke medaille is een grens die je met de stand van dit moment haalt. De stand
  // wordt door de schil opgebouwd; hier staan alleen de grenzen, zodat een gewone
  // proef kan natrekken dat de ene medaille niet eerder valt dan de andere.
  var MEDAILLES = [
    { naam: "eerste-schat", titel: "Eerste schat", uitleg: "haal 1 missie",
      haal: function (s) { return s.missies >= 1; } },
    { naam: "tien-missies", titel: "Op dreef", uitleg: "haal 10 missies",
      haal: function (s) { return s.missies >= 10; } },
    { naam: "vijftig-missies", titel: "Doorzetter", uitleg: "haal 50 missies",
      haal: function (s) { return s.missies >= 50; } },
    { naam: "honderd-missies", titel: "Honderd", uitleg: "haal 100 missies",
      haal: function (s) { return s.missies >= 100; } },
    { naam: "duizend-schatten", titel: "Schatgraver", uitleg: "1000 schatten",
      haal: function (s) { return s.schatten >= 1000; } },
    { naam: "honderd-sterren", titel: "Sterrenzoeker", uitleg: "100 sterren",
      haal: function (s) { return s.sterren >= 100; } },
    { naam: "vijfhonderd-sterren", titel: "Sterrenhemel", uitleg: "500 sterren",
      haal: function (s) { return s.sterren >= 500; } },
    { naam: "vijftig-keer-drie", titel: "Perfect", uitleg: "50 keer 3 sterren",
      haal: function (s) { return s.drieSterren >= 50; } },
    { naam: "tien-bazen", titel: "Bazenjager", uitleg: "10 bazen verslaan",
      haal: function (s) { return s.bazen >= 10; } },
    { naam: "duizend-munten", titel: "Rijk", uitleg: "1000 munten",
      haal: function (s) { return s.munten >= 1000; } },
    { naam: "klapper", titel: "Klapper", uitleg: "5000 punten",
      haal: function (s) { return s.beste >= 5000; } },
    { naam: "maand-reeks", titel: "Een maand", uitleg: "30 dagen op rij",
      haal: function (s) { return s.besteReeks >= 30; } },
    { naam: "tien-dagmissies", titel: "Dagelijkse klant", uitleg: "10 dagmissies",
      haal: function (s) { return s.dagmissies >= 10; } },
    { naam: "kast-vol", titel: "Kleermaker", uitleg: "4 vachten",
      haal: function (s) { return s.vachten >= 4; } },
    // De sterrenvacht hangt aan de reeks van zeven dagen. Hij valt ook als de reeks
    // ooit zeven dagen was: dan heb je de vacht immers verdiend.
    { naam: "sterrenvacht", titel: "Sterrenvacht", uitleg: "7 dagen op rij",
      haal: function (s) { return !!s.sterrenvacht || s.besteReeks >= REEKS_VOOR_VACHT; } },
    { naam: "alle-bazen", titel: "Onverschrokken", uitleg: "elke baas",
      haal: function (s) { return s.bazen > 0 && s.bazen >= Math.ceil(s.aantal / (s.perHoofdstuk || 40)); } },
    { naam: "meester", titel: "Tammi's meester", uitleg: "elke missie",
      haal: function (s) { return s.aantal > 0 && s.missies >= s.aantal; } },
    // 20 nieuwe medailles
    { naam: "fossielenjager", titel: "Fossielenjager", uitleg: "vind 5 mysterieuze eikelschatten",
      haal: function (s) { return s.schatten >= 200; } },
    { naam: "vlindervriend", titel: "Vlindervriend", uitleg: "50 missies met 3 sterren",
      haal: function (s) { return s.drieSterren >= 50; } },
    { naam: "geluksteen", titel: "Geluksteen", uitleg: "haal een missie zonder spullen",
      haal: function (s) { return s.missies >= 50 && s.munten >= 500; } },
    { naam: "avontuurslintje", titel: "Avontuurslintje", uitleg: "200 missies gehaald",
      haal: function (s) { return s.missies >= 200; } },
    { naam: "kaartlezer", titel: "Kaartlezer", uitleg: "haal 15 hoofdstukken",
      haal: function (s) { return s.missies >= 15 * (s.perHoofdstuk || 40); } },
    { naam: "eikenblad", titel: "Eikenblad", uitleg: "haal 300 missies",
      haal: function (s) { return s.missies >= 300; } },
    { naam: "kampvuurheld", titel: "Kampvuurheld", uitleg: "500 schatten gevonden",
      haal: function (s) { return s.schatten >= 500; } },
    { naam: "zaklampdrager", titel: "Zaklampdrager", uitleg: "2000 schatten gevonden",
      haal: function (s) { return s.schatten >= 2000; } },
    { naam: "kompasroos", titel: "Kompasroos", uitleg: "20 bazen verslagen",
      haal: function (s) { return s.bazen >= 20; } },
    { naam: "boswachter", titel: "Boswachter", uitleg: "haal 400 missies",
      haal: function (s) { return s.missies >= 400; } },
    { naam: "regenboogzoeker", titel: "Regenboogzoeker", uitleg: "1500 sterren",
      haal: function (s) { return s.sterren >= 1500; } },
    { naam: "sluimermeester", titel: "Sluimermeester", uitleg: "60 dagen op rij",
      haal: function (s) { return s.besteReeks >= 60; } },
    { naam: "jaarrond", titel: "Jaarrond", uitleg: "365 dagmissies",
      haal: function (s) { return s.dagmissies >= 365; } },
    { naam: "woordverzamelaar", titel: "Woordverzamelaar", uitleg: "750 sterren",
      haal: function (s) { return s.sterren >= 750; } },
    { naam: "sterrenregen", titel: "Sterrenregen", uitleg: "alle sterren gehaald",
      haal: function (s) { return s.aantal > 0 && s.sterren >= s.aantal * 3; } },
    { naam: "beverbouwer", titel: "Beverbouwer", uitleg: "8 vachten",
      haal: function (s) { return s.vachten >= 8; } },
    { naam: "ooievaarpin", titel: "Ooievaarpin", uitleg: "100 dagmissies",
      haal: function (s) { return s.dagmissies >= 100; } },
    { naam: "verjaardagslint", titel: "Verjaardagslint", uitleg: "500 missies",
      haal: function (s) { return s.missies >= 500; } },
    { naam: "jaarstempel", titel: "Jaarstempel", uitleg: "700 missies",
      haal: function (s) { return s.missies >= 700; } },
    { naam: "bosarchivaris", titel: "Bosarchivaris", uitleg: "voltooi elke missie met 3 sterren",
      haal: function (s) { return s.aantal > 0 && s.drieSterren >= s.aantal; } },
    // Seizoensbadges (ronde 3): haal in dat seizoen vijftig missies.
    { naam: "badge-lente", titel: "Lentebadge", uitleg: "50 missies in de lente",
      haal: function (s) { return !!s.seizoen && (s.seizoen.lente | 0) >= 50; } },
    { naam: "badge-zomer", titel: "Zomerbadge", uitleg: "50 missies in de zomer",
      haal: function (s) { return !!s.seizoen && (s.seizoen.zomer | 0) >= 50; } },
    { naam: "badge-herfst", titel: "Herfstbadge", uitleg: "50 missies in de herfst",
      haal: function (s) { return !!s.seizoen && (s.seizoen.herfst | 0) >= 50; } },
    { naam: "badge-winter", titel: "Winterbadge", uitleg: "50 missies in de winter",
      haal: function (s) { return !!s.seizoen && (s.seizoen.winter | 0) >= 50; } },
    // v5.1: één medaille per meegemaakt seizoen, plus eentje voor alle vier samen.
    { naam: "seizoen-lente", titel: "Lenteganger", uitleg: "speel mee in de lente",
      haal: function (s) { return !!s.seizoen && (s.seizoen.lente | 0) >= 1; } },
    { naam: "seizoen-zomer", titel: "Zomerganger", uitleg: "speel mee in de zomer",
      haal: function (s) { return !!s.seizoen && (s.seizoen.zomer | 0) >= 1; } },
    { naam: "seizoen-herfst", titel: "Herfstganger", uitleg: "speel mee in de herfst",
      haal: function (s) { return !!s.seizoen && (s.seizoen.herfst | 0) >= 1; } },
    { naam: "seizoen-winter", titel: "Winterganger", uitleg: "speel mee in de winter",
      haal: function (s) { return !!s.seizoen && (s.seizoen.winter | 0) >= 1; } },
    { naam: "heel-jaar", titel: "Het hele jaar door", uitleg: "speel in alle vier seizoenen",
      haal: function (s) { return !!s.seizoen && (s.seizoen.lente | 0) >= 1 && (s.seizoen.zomer | 0) >= 1 && (s.seizoen.herfst | 0) >= 1 && (s.seizoen.winter | 0) >= 1; } },
    // Ronde 4: de eindbaas en de paaseieren.
    { naam: "eindbaas-verslagen", titel: "Eindbaas verslagen", uitleg: "versla de schaduwwolf",
      haal: function (s) { return !!s.eindbaas; } },
    { naam: "eieren-tien", titel: "Eierenzoeker", uitleg: "vind 10 paaseieren",
      haal: function (s) { return (s.eieren | 0) >= 10; } },
    // Ronde 7: de sterrenhemel en de stenen.
    { naam: "sterrenkijker", titel: "Sterrenkijker", uitleg: "vind alle 8 sterrenbeelden",
      haal: function (s) { return (s.sterrenbeelden | 0) >= 8; } },
    { naam: "steenkenner", titel: "Steenkenner", uitleg: "vind alle 10 stenen",
      haal: function (s) { return (s.stenen | 0) >= 10; } }
  ];

  // Welke medailles horen bij deze stand? "nieuw" staat op de medailles die er nog
  // niet waren, zodat het spel er een klank en een melding bij kan geven.
  function medailles(stand, vorige) {
    var s = stand || {};
    var gehad = (Object.prototype.toString.call(vorige) === "[object Array]") ? vorige : [];
    var uit = [];
    for (var i = 0; i < MEDAILLES.length; i++) {
      var m = MEDAILLES[i];
      var gehaald = false;
      try { gehaald = !!m.haal(s); } catch (e) { gehaald = false; }
      uit.push({
        naam: m.naam, titel: m.titel, uitleg: m.uitleg,
        gehaald: gehaald,
        nieuw: gehaald && gehad.indexOf(m.naam) < 0
      });
    }
    return uit;
  }

  function namenVanMedailles(lijst) {
    var uit = [];
    var l = (Object.prototype.toString.call(lijst) === "[object Array]") ? lijst : [];
    for (var i = 0; i < l.length; i++) if (l[i] && l[i].gehaald) uit.push(l[i].naam);
    return uit;
  }

  // Hoeveel munten een missie oplevert, inclusief de dagelijkse verdubbeling.
  function beloning(schatten, groteSchatten, sterren, dubbel) {
    var s = Math.max(0, schatten | 0), g = Math.max(0, groteSchatten | 0), k = Math.max(0, sterren | 0);
    var uit = s * 2 + g * 10 + 5 + k * 5;
    return dubbel ? uit * 2 : uit;
  }

  // ---------------------------------------------------------------- de dieren met een leven
  // Vijf dieren met een eigen leven in het bos: de haas blijft op zijn plek, de specht
  // tikt in de verte, het vossenjong volgt je voorzichtig, de reiger wacht bij het water
  // op een vis en het eendenfamilie steekt het pad over. Hier staan alleen de regels
  // (geen opslag), zodat een gewone proef ze kan natrekken zonder browser.

  // Specht: hoe ver je zijn getik nog hoort en hoe hard het dan klinkt (0..1). Hoe
  // dichterbij, hoe harder; buiten de gehoorsafstand is het stil.
  var SPECHT_GEHOOR = 640;
  function spechtVolume(afstand) {
    var af = (typeof afstand === "number" && afstand >= 0) ? afstand : SPECHT_GEHOOR;
    if (af >= SPECHT_GEHOOR) return 0;
    var v = 1 - af / SPECHT_GEHOOR;
    return Math.max(0.05, Math.round(v * 1000) / 1000);
  }
  function spechtHoorbaar(afstand) { return spechtVolume(afstand) > 0; }

  // Haas: blijft zitten tot je echt te dichtbij komt; dan hupt hij een stukje weg en
  // blijft vervolgens weer op zijn nieuwe plek zitten. HAAS_HUP is de hup-afstand.
  var HAAS_HUP = 96;
  function haasHupt(afstand) {
    var af = (typeof afstand === "number") ? afstand : 1e9;
    return af < HAAS_HUP;
  }

  // Vossenjong: hoe dichterbij hij durft te komen hangt af van hoe vaak je hem rustig
  // liet volgen. Elke stap (0..4) brengt hem dichterbij.
  var VOS_AFSTAND = [290, 245, 200, 160, 125];
  function vosTrap(gevolgd) {
    return Math.max(0, Math.min(VOS_AFSTAND.length - 1, gevolgd | 0));
  }
  function vosAfstand(gevolgd) { return VOS_AFSTAND[vosTrap(gevolgd)]; }
  function vosVolgt(rustig, afstand, gevolgd) {
    if (!rustig) return false;
    var af = (typeof afstand === "number") ? afstand : 1e9;
    return af <= vosAfstand(gevolgd);
  }
  var VOS_STAPPEN_MAX = VOS_AFSTAND.length - 1;

  // Reiger: slaat toe als je een paar tellen muisstil bent blijven staan in de buurt.
  var REIGER_STIL = 3;
  function reigerSlaatToe(stilSeconden) {
    var n = (typeof stilSeconden === "number" && stilSeconden >= 0) ? Math.floor(stilSeconden) : 0;
    return n >= REIGER_STIL;
  }

  // Eenden: het eendenfamilie steekt het pad over. Sta je in de weg, dan wachten ze.
  var EEND_WACHT = 92;
  function eendenWachten(afstand) {
    var af = (typeof afstand === "number") ? afstand : 1e9;
    return af < EEND_WACHT;
  }

  // ---------------------------------------------------------------- de vijf natuurverschijnselen (v4.6)
  // Vijf dingen die je in de wereld ECHT ziet gebeuren: een heksenkring in het mos,
  // mos dat op de stenen groeit, een beek die na regen anders loopt, nestjes die in
  // de lente uitkomen en dieren die bij regen een schuilplaats zoeken. Hier staan
  // alleen de regels (geen opslag), zodat een gewone proef ze kan natrekken.

  // --- 1. de heksenkring ---
  // Een kring paddenstoelen in het mos. Hij ontstaat doordat het mycelium (het
  // netwerk van draden onder de grond) gelijkmatig naar buiten groeit en op de rand
  // paddenstoelen maakt. Geen tooverij dus, gewoon schimmelgroei. De kring komt
  // ALLEEN op mos voor en in het najaar vaker dan in de andere seizoenen.
  var HEKSENKRING_KANS = { herfst: 0.55, lente: 0.14, zomer: 0.12, winter: 0.09 };
  function heksenkringKans(seizoen) {
    return (HEKSENKRING_KANS[seizoen] !== undefined) ? HEKSENKRING_KANS[seizoen] : 0.1;
  }
  function heksenkring(ondergrond, seizoen, rol) {
    if (ondergrond !== "mos") return false;
    var r = (typeof rol === "number") ? rol : 0;
    return r < heksenkringKans(seizoen);
  }
  // De uitleg die je krijgt als je een paddenstoel aanraakt. Feitelijk, en zonder
  // het bijgeloof als waarheid te brengen.
  var HEKSENKRING_UITLEG = "Een heksenkring is een kring paddenstoelen, geen toverkring. " +
    "Onder de grond groeit het mycelium van een schimmel: een netwerk van dunne draden " +
    "dat zich gelijkmatig naar buiten uitbreidt. Op de buitenrand daarvan komen de " +
    "paddenstoelen te staan, en zo ontstaat vanzelf een kring. In het najaar zie je ze " +
    "het vaakst.";

  // --- 2. mos dat groeit op de stenen bij de beek ---
  // Vier stappen: van een dun waas tot een dikke, donkere laag. Hoe vaker je langs de
  // steen komt, hoe dikker het mos; de stand wordt per steen bewaard.
  var MOS_STAPPEN_MAX = 4;
  function mosStap(keer) { return Math.max(0, Math.min(MOS_STAPPEN_MAX, keer | 0)); }
  function mosGroei(stap) { return Math.min(MOS_STAPPEN_MAX, Math.max(0, stap | 0) + 1); }
  function mosDikte(stap) { return mosStap(stap) / MOS_STAPPEN_MAX; }

  // --- 3. de beek die na regen anders loopt ---
  // De geschiedenis is een lijst weersoorten met de nieuwste dag VOORAAN. Regent het
  // (weer) of regende het net, dan zoekt de beek een nieuwe loop. Bleef het
  // BEEK_DROOG dagen droog, dan keert de oude loop terug.
  var BEEK_DROOG = 3;
  function beekLoop(geschiedenis, droogDrempel) {
    var dr = (typeof droogDrempel === "number" && droogDrempel > 0) ? Math.floor(droogDrempel) : BEEK_DROOG;
    var h = (Object.prototype.toString.call(geschiedenis) === "[object Array]") ? geschiedenis : [];
    var droog = 0;
    for (var i = 0; i < h.length; i++) {
      if (h[i] === "regen") return "nieuw";
      if (h[i] === "droog") { droog++; if (droog >= dr) return "oud"; }
      else droog = 0;
    }
    return "oud";
  }
  function beekNieuw(geschiedenis, droogDrempel) { return beekLoop(geschiedenis, droogDrempel) === "nieuw"; }

  // --- 4. nestjes die in de lente uitkomen ---
  // Alleen in de lente zijn de nestjes bewoond. Hoe vaker je terugkomt, hoe groter de
  // jongen worden (vier stappen). Buiten de lente zijn de nestjes leeg.
  var NEST_JONGEN_MAX = 4;
  function nestBewoond(seizoen) { return seizoen === "lente"; }
  function nestJongen(stap) { return Math.max(0, Math.min(NEST_JONGEN_MAX, stap | 0)); }
  function nestGroei(stap) { return Math.min(NEST_JONGEN_MAX, Math.max(0, stap | 0) + 1); }

  // --- 5. dieren die schuilen als het regent ---
  // Bij regen zoekt elk dier een schuilplaats en zegt iets over de regen als je het
  // daar aanraakt. Zodra het droog is, gaat het terug naar zijn gewone plek.
  function dierenSchuilen(weer) { return weer === "regen"; }
  var SCHUIL = {
    haas: "Ik schuil onder de struik tot de bui over is. Mijn vacht wordt zo nat!",
    eenden: "Wij zitten veilig onder de oever. Het water stijgt, hoor je het?",
    vos: "Even droog blijven onder deze takken. Regen vind ik maar niets.",
    reiger: "Ik wacht geduldig uit. De vissen komen vanzelf dichterbij.",
    specht: "Een groot blad als paraplu, en mijn stam blijft droog.",
    sven: "Ik zit lekker droog onder dit blad. Hoe gaat het met jou in de regen?"
  };
  function schuilZin(dier) { return SCHUIL[dier] || "Ik schuil tot de regen voorbij is."; }

  // ---------------------------------------------------------------- de zes sfeerdetails (v4.7)
  // Kleine dingen die het bos laten LEVEN: Tammi die het water van zich af schudt
  // als de bui stopt, die even hijgt na een lange of snelle missie, bladeren die op
  // het water meedrijven, muggenwolkjes boven de plas, ademwolkjes in de winter en
  // een warme gloed bij het kampvuur. Hier staan alleen de REGELS (geen opslag en
  // geen tekenwerk), zodat een gewone proef kan natrekken dat elk detail ALLEEN
  // verschijnt als de omstandigheden kloppen.

  // 1. Water van zich af schudden: alleen als het net ophield met regenen. Het
  //    regende de vorige tel en nu niet meer; dan schudt Tammi het water eraf.
  function schudNaRegen(nuRegen, netRegen) {
    return !nuRegen && !!netRegen;
  }

  // 2. Hijgen na een missie: alleen na een missie die lang duurde (bijna de tijd
  //    vol) of juist heel snel ging (in hoog tempo afgerond). In het rustige midden
  //    is Tammi niet buiten adem. Het aandeel gebruikte tijd zit tussen 0 en 1.
  var HIJG_SNEL = 0.40;   // sneller dan dit aandeel: buiten adem
  var HIJG_LANG = 0.60;   // trager dan dit aandeel: ook buiten adem
  function hijgNaMissie(gebruikteSeconden, totaalSeconden) {
    var tot = Number(totaalSeconden);
    var g = Number(gebruikteSeconden);
    if (!(tot > 0) || !(g >= 0)) return false;
    var deel = g / tot;
    return deel <= HIJG_SNEL || deel >= HIJG_LANG;
  }

  // 3. Bladeren drijven alleen op het water mee: op de beek en op de plas, nergens
  //    anders. Zo hoort een drijvend blad altijd bij een wateroppervlak.
  function drijfOpWater(soort) {
    return soort === "beek" || soort === "plas";
  }

  // 4. Muggen dansen alleen in de zomer, 's avonds, en alleen boven de plas zelf.
  var MUGGEN_AVOND_START = 18;   // vanaf 18 uur
  var MUGGEN_AVOND_EIND = 23;    // tot en met 23 uur
  function muggenActief(seizoen, uur, bijPlas) {
    if (!bijPlas) return false;
    if (seizoen !== "zomer") return false;
    var u = Number(uur);
    if (isNaN(u)) return false;
    return u >= MUGGEN_AVOND_START && u <= MUGGEN_AVOND_EIND;
  }

  // 5. Ademwolkjes: alleen in de winter, als het koud is, zie je Tammi's adem.
  function ademWolken(seizoen) {
    return seizoen === "winter";
  }

  // 6. De warme gloed danst alleen waar echt een vuur brandt. Zonder vuur is er
  //    geen gloed en geen geknetter.
  function kampvuurGloed(heeftVuur) {
    return !!heeftVuur;
  }

  // ---------------------------------------------------------------- de zes nieuwe sfeerdetails (v4.8)
  // Kleine dingen die alleen verschijnen als de omstandigheden kloppen: een vlinder die
  // op Tammi's neus landt als ze stil blijft staan, water dat nog een poos van de
  // bladeren druppelt, moddersporen waar ze liep, bijen van bloem naar bloem, sneeuw
  // die blijft liggen en smelt, en een regenboog na een flinke bui. Hier staan alleen
  // de REGELS (geen opslag en geen tekenwerk), zodat een gewone proef kan natrekken
  // dat elk detail ALLEEN onder de juiste omstandigheden verschijnt.

  // 1. Vlinder op de neus: alleen in de lente of de zomer, alleen bij bloemen, en
  //    alleen als Tammi een paar tellen muisstil blijft staan. Beweegt ze, dan vliegt
  //    de vlinder weer op.
  var VLINDER_STIL = 4;   // seconden stil staan voor de vlinder durft te landen
  function vlinderLandt(seizoen, stilSeconden, bijBloemen) {
    if (seizoen !== "lente" && seizoen !== "zomer") return false;
    if (!bijBloemen) return false;
    var n = (typeof stilSeconden === "number" && stilSeconden >= 0) ? stilSeconden : 0;
    return n >= VLINDER_STIL;
  }

  // 2. Regen die van de bladeren druppelt: nog even NADAT de bui ophield. Alleen als
  //    het net geregend heeft; na een poosje houdt het nadruppelen op.
  var BLADDRUPPEL_DUUR = 22;   // seconden nadruppelen na de bui
  function bladDruppelt(naBuiSeconden) {
    var n = (typeof naBuiSeconden === "number") ? naBuiSeconden : -1;
    return n >= 0 && n <= BLADDRUPPEL_DUUR;
  }

  // 3. Moddersporen: Tammi laat een spoor achter waar ze liep, als de grond nat is of
  //    als ze langs de plas of de beek liep. De sporen vervagen daarna vanzelf.
  function modderSpoor(nat, bijWater) { return !!nat || !!bijWater; }

  // 4. Bijen: die vliegen van bloem naar bloem in de lente en de zomer, en alleen waar
  //    echt bloemen staan.
  function bijenActief(seizoen, bijBloemen) {
    if (!bijBloemen) return false;
    return seizoen === "lente" || seizoen === "zomer";
  }

  // 5. Sneeuw die blijft liggen en weer smelt: in de winter ligt er sneeuw op de takken
  //    en de grond. Vanaf het middaguur smelt de laag dunner (met druppels die vallen);
  //    de volgende ochtend ligt er weer sneeuw. sneeuwLaag is de dikte (0..1).
  var SNEEUW_SMELT_UUR = 12;      // vanaf het middaguur smelt de laag
  var SNEEUW_VAST_UUR = 18;       // vanaf de avond vriest het weer aan
  function sneeuwLigt(seizoen) { return seizoen === "winter"; }
  function sneeuwLaag(seizoen, uur) {
    if (seizoen !== "winter") return 0;
    var u = (typeof uur === "number") ? uur : 8;
    if (u < SNEEUW_SMELT_UUR) return 1;                 // ochtend: dikke laag
    if (u >= SNEEUW_VAST_UUR) return 0.7;               // avond: al wat gesmolten
    var laag = 1 - (u - SNEEUW_SMELT_UUR) * 0.13;       // middag: de laag wordt dunner
    return Math.max(0.12, Math.round(laag * 1000) / 1000);
  }
  function sneeuwSmelt(seizoen, uur) {
    return seizoen === "winter" && uur >= SNEEUW_SMELT_UUR && uur < SNEEUW_VAST_UUR;
  }

  // 6. Regenboog: alleen als een flinke bui ophoudt TERWIJL de zon weer doorbreekt.
  function regenboogNaBui(flinkeBui, zonSchijnt) { return !!flinkeBui && !!zonSchijnt; }

  var regels = {
    SPECHT_GEHOOR: SPECHT_GEHOOR,
    spechtVolume: spechtVolume,
    spechtHoorbaar: spechtHoorbaar,
    HAAS_HUP: HAAS_HUP,
    haasHupt: haasHupt,
    VOS_AFSTAND: VOS_AFSTAND,
    VOS_STAPPEN_MAX: VOS_STAPPEN_MAX,
    vosTrap: vosTrap,
    vosAfstand: vosAfstand,
    vosVolgt: vosVolgt,
    REIGER_STIL: REIGER_STIL,
    reigerSlaatToe: reigerSlaatToe,
    EEND_WACHT: EEND_WACHT,
    eendenWachten: eendenWachten,
    // de vijf natuurverschijnselen (v4.6)
    HEKSENKRING_KANS: HEKSENKRING_KANS,
    heksenkringKans: heksenkringKans,
    heksenkring: heksenkring,
    HEKSENKRING_UITLEG: HEKSENKRING_UITLEG,
    MOS_STAPPEN_MAX: MOS_STAPPEN_MAX,
    mosStap: mosStap,
    mosGroei: mosGroei,
    mosDikte: mosDikte,
    BEEK_DROOG: BEEK_DROOG,
    beekLoop: beekLoop,
    beekNieuw: beekNieuw,
    NEST_JONGEN_MAX: NEST_JONGEN_MAX,
    nestBewoond: nestBewoond,
    nestJongen: nestJongen,
    nestGroei: nestGroei,
    dierenSchuilen: dierenSchuilen,
    schuilZin: schuilZin,
    // de zes sfeerdetails (v4.7)
    schudNaRegen: schudNaRegen,
    HIJG_SNEL: HIJG_SNEL,
    HIJG_LANG: HIJG_LANG,
    hijgNaMissie: hijgNaMissie,
    drijfOpWater: drijfOpWater,
    MUGGEN_AVOND_START: MUGGEN_AVOND_START,
    MUGGEN_AVOND_EIND: MUGGEN_AVOND_EIND,
    muggenActief: muggenActief,
    ademWolken: ademWolken,
    kampvuurGloed: kampvuurGloed,
    // de zes nieuwe sfeerdetails (v4.8)
    VLINDER_STIL: VLINDER_STIL,
    vlinderLandt: vlinderLandt,
    BLADDRUPPEL_DUUR: BLADDRUPPEL_DUUR,
    bladDruppelt: bladDruppelt,
    modderSpoor: modderSpoor,
    bijenActief: bijenActief,
    SNEEUW_SMELT_UUR: SNEEUW_SMELT_UUR,
    SNEEUW_VAST_UUR: SNEEUW_VAST_UUR,
    sneeuwLigt: sneeuwLigt,
    sneeuwLaag: sneeuwLaag,
    sneeuwSmelt: sneeuwSmelt,
    regenboogNaBui: regenboogNaBui,
    open: open,
    haalOmhoog: haalOmhoog,
    gehaaldInHoofdstuk: gehaaldInHoofdstuk,
    hoofdstukOpen: hoofdstukOpen,
    volgendeOpen: volgendeOpen,
    par: par,
    sterren: sterren,
    dagNummer: dagNummer,
    dagMissie: dagMissie,
    dagDubbel: dagDubbel,
    WEER: WEER,
    dagWeer: dagWeer,
    beloning: beloning,
    REEKS_VOOR_VACHT: REEKS_VOOR_VACHT,
    reeksBijwerken: reeksBijwerken,
    reeksNu: reeksNu,
    MEDAILLES: MEDAILLES,
    medailles: medailles,
    namenVanMedailles: namenVanMedailles
  };

  if (typeof window !== "undefined") window.TammiVoortgangRegels = regels;
  if (typeof module !== "undefined" && module.exports) module.exports = regels;
})();
