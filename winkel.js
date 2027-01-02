// De kast van Tammi: vachten om te kopen en spullen voor onderweg.
//
// Alleen de gegevens en de rekenregels, zonder opslag: de schil (tammi-schil.js)
// bewaart hoeveel munten je hebt en wat je al gekocht hebt, het spel tekent de kast
// en gebruikt de spullen. Zo is dit bestand met gewone proeven na te rekenen.
(function () {
  "use strict";

  // kleur en sterkte bepalen de tint die over het bont van Tammi valt.
  // Een prijs van -1 betekent: niet te koop. Zo'n vacht verdien je (de sterrenvacht
  // krijg je met een reeks van zeven dagen), en hij staat dus wel in de kast maar
  // je kunt er niet voor betalen.
  //
  // Elke vacht heeft een eerlijke eigenschap: wat er in de kast staat, gebeurt ook
  // echt in het spel (zie de effecten in spel.js). Vachten zonder spel-effect zeggen
  // dat eerlijk ("alleen voor de sier").
  var VACHTEN = [
    { naam: "wild", titel: "Wild", prijs: 0, kleur: "255,255,255", sterkte: 0,
      eigenschap: { naam: "Gewoon", uitleg: "niets bijzonders, gewoon fijn" } },
    { naam: "goud", titel: "Goud", prijs: 60, kleur: "255,196,80", sterkte: 0.42,
      eigenschap: { naam: "Rijkdom", uitleg: "5% meer munten per missie" } },
    { naam: "sneeuw", titel: "Sneeuw", prijs: 120, kleur: "238,246,255", sterkte: 0.55,
      eigenschap: { naam: "Winterpoot", uitleg: "Tammi vertraagt niet in de sneeuw" } },
    { naam: "schaduw", titel: "Schaduw", prijs: 200, kleur: "70,80,92", sterkte: 0.45,
      eigenschap: { naam: "Schaduwzicht", uitleg: "de diep-bos-zone is minder donker" } },
    { naam: "bos", titel: "Bosgroen", prijs: 320, kleur: "108,190,110", sterkte: 0.40,
      eigenschap: { naam: "Groene duim", uitleg: "planten in de tuin groeien een dag sneller" } },
    { naam: "zonsondergang", titel: "Zonsondergang", prijs: 500, kleur: "255,142,92", sterkte: 0.42,
      eigenschap: { naam: "Avondlicht", uitleg: "'s avonds ziet Tammi extra goed" } },
    // De boswachterspet is een accessoire: geen kleurlaag over het bont, maar een
    // groene pet die bovenop Tammi's kop wordt getekend (zie tekenTammi in spel.js).
    { naam: "pet", titel: "Boswachterspet", prijs: 600, kleur: "60,110,50", sterkte: 0, hoed: true,
      eigenschap: { naam: "Boswachter", uitleg: "de pet hoort erbij, meer niet" } },
    { naam: "sterrenvacht", titel: "Sterrenvacht", prijs: -1, kleur: "150,205,255", sterkte: 0.62,
      eigenschap: { naam: "Sterrengloed", uitleg: "schatten lichten in het donker heel zwak op" } },
    // De verjaardagsvacht heeft eigen sprites (met het feesthoedje) en is niet te
    // kopen: alleen via de actiecode TAMMI-JARIG te krijgen. verborgen:true zorgt
    // dat hij pas in de kast verschijnt nadat de speler hem heeft ontgrendeld.
    { naam: "verjaardag", titel: "Verjaardag", prijs: -1, kleur: "255,220,50", sterkte: 0,
      verborgen: true,
      eigenschap: { naam: "Feest", uitleg: "een feesthoedje, alleen voor de sier" },
      sprites: { loop: "tammi-verjaardag-loop", snuffel: "tammi-verjaardag-snuffel",
                 front: "tammi-verjaardag-front" } },
    // De mysterieuze vacht: zilvergrijs met een zachte gloed. Niet te koop; je
    // verdient hem pas als je alle vijftig baasmissies hebt verslagen. verborgen:true
    // houdt hem uit de kast tot je hem echt hebt.
    { naam: "mysterieus", titel: "Mysterieus", prijs: -1, kleur: "198,206,220", sterkte: 0.55,
      gloed: true, verborgen: true,
      eigenschap: { naam: "Geheim", uitleg: "een zachte zilverglans, meer niet" } }
  ];

  // Elk spul heeft drie niveaus. niveaus[i] is de waarde van het effect op niveau
  // i+1; uitlegPer[i] is wat de kast bij dat niveau vertelt. Zo kloppen de cijfers
  // in de winkel altijd met wat het spel doet.
  var MAX_SPUL_NIVEAU = 3;
  var SPULLEN = [
    { naam: "bot", titel: "Bot", prijs: 30,
      niveaus: [30, 45, 60],
      uitlegPer: ["+30 seconden", "+45 seconden", "+60 seconden"], uitleg: "+30 seconden" },
    { naam: "kaars", titel: "Geurkaars", prijs: 40,
      niveaus: [12, 18, 24],
      uitlegPer: ["schatten lichten 12 s op", "18 seconden oplichten", "24 seconden oplichten"],
      uitleg: "schatten lichten op" },
    { naam: "schop", titel: "Schop", prijs: 25,
      niveaus: [2, 2.5, 3],
      uitlegPer: ["graaft 2x zo snel", "graaft 2,5x zo snel", "graaft 3x zo snel"],
      uitleg: "graaft dubbel zo snel" },
    // Uitrusting die passief werkt zolang je hem in je zak hebt.
    { naam: "regenpakje", titel: "Regenpakje", prijs: 350,
      niveaus: [1.2, 1.35, 1.5],
      uitlegPer: ["20% sneller in de regen", "35% sneller in de regen", "50% sneller in de regen"],
      uitleg: "20% sneller in de regen", passief: true },
    { naam: "zwemvest", titel: "Zwemvest", prijs: 400,
      niveaus: [1, 1.1, 1.2],
      uitlegPer: ["geen last van zwaar terrein", "en 10% sneller daar", "en 20% sneller daar"],
      uitleg: "geen last van zwaar terrein", passief: true },
    { naam: "sneeuwtasje", titel: "Sneeuwtasje", prijs: 300,
      niveaus: [72, 84, 96],
      uitlegPer: ["meer sporen in de sneeuw", "nog meer sporen", "de meeste sporen"],
      uitleg: "meer sporen in de sneeuw", passief: true },
    { naam: "spoorhond", titel: "Spoorhond", prijs: 800,
      niveaus: [1.4, 1.55, 1.7],
      uitlegPer: ["de geur reikt 40% verder", "55% verder", "70% verder"],
      uitleg: "de geur reikt 40% verder", passief: true },
    { naam: "zaklamp", titel: "Zaklamp", prijs: 500,
      niveaus: [1.2, 1.3, 1.4],
      uitlegPer: ["licht 20% groter", "licht 30% groter", "licht 40% groter"],
      uitleg: "licht brandt langer", passief: true }
  ];

  // Zoveel spullen mag je tegelijk in je zak hebben.
  var MAX_SPULLEN = 9;

  function vindVacht(naam) {
    for (var i = 0; i < VACHTEN.length; i++) if (VACHTEN[i].naam === naam) return VACHTEN[i];
    return VACHTEN[0];
  }

  function vindSpul(naam) {
    for (var i = 0; i < SPULLEN.length; i++) if (SPULLEN[i].naam === naam) return SPULLEN[i];
    return null;
  }

  // De waarde van het effect van een spul op een bepaald niveau (1, 2 of 3).
  function spulWaarde(naam, niveau) {
    var s = vindSpul(naam);
    if (!s || !s.niveaus) return 0;
    var n = Math.max(1, Math.min(s.niveaus.length, niveau | 0 || 1));
    return s.niveaus[n - 1];
  }

  // De uitleg bij een spul op een bepaald niveau.
  function spulUitleg(naam, niveau) {
    var s = vindSpul(naam);
    if (!s) return "";
    var per = s.uitlegPer || [s.uitleg];
    var n = Math.max(1, Math.min(per.length, niveau | 0 || 1));
    return per[n - 1];
  }

  // Wat een stap in niveau kost: zestig procent van de aankoopprijs per stap.
  function opwaardeerPrijs(spul) {
    var p = spul ? (spul.prijs | 0) : 0;
    return Math.round(p * 0.6);
  }

  // Hoeveel munten een gehaalde missie oplevert staat in voortgang.js, bij de
  // andere spelregels, zodat er maar één plek is waar dat bedrag vandaan komt.
  function teKoop(vacht) {
    return !!vacht && (vacht.prijs | 0) >= 0 && vacht.prijs > 0;
  }
  function kanKopen(munten, prijs) {
    var p = prijs | 0;
    if (p < 0) return false;           // niet te koop: die verdien je
    return (munten | 0) >= p;
  }

  // Seizoensaanbod: spullen die je alleen in hun eigen seizoen kunt kopen. Ze zijn
  // blijvend van jou zodra je ze koopt, en hun effect werkt zolang het dat seizoen is.
  // Wat hier staat, gebeurt ook echt in het spel (zie spel.js).
  var SEIZOENSPULLEN = [
    { naam: "sjaal", titel: "Warme sjaal", prijs: 150, seizoen: "winter",
      uitleg: "In de sneeuw vertraagt Tammi niet." },
    { naam: "zonnehoedje", titel: "Zonnehoedje", prijs: 180, seizoen: "zomer",
      uitleg: "In de zomer loopt Tammi 15% sneller." },
    { naam: "regenlaarzen", titel: "Regenlaarzen", prijs: 160, seizoen: "herfst",
      uitleg: "In de regen loopt Tammi 25% sneller." },
    { naam: "vlindernet", titel: "Vlindernet", prijs: 140, seizoen: "lente",
      uitleg: "Je vangt vlinders van verderaf." }
  ];

  // Bijzonderheden: spullen die je alleen te zien krijgt als je iets gepresteerd
  // hebt (een aantal missies, bazen of drie sterren). Ze zijn blijvend van jou.
  var BIJZONDERHEDEN = [
    { naam: "goudenschep", titel: "Gouden schep", prijs: 500, eis: { soort: "missies", aantal: 100 },
      uitleg: "Graaft altijd drie keer zo snel." },
    { naam: "verrekijker", titel: "Verrekijker", prijs: 800, eis: { soort: "bazen", aantal: 20 },
      uitleg: "De geur reikt altijd 40% verder." },
    { naam: "nachtlamp", titel: "Nachtlamp", prijs: 600, eis: { soort: "drieSterren", aantal: 30 },
      uitleg: "In het donker is de lichtcirkel 40% groter." }
  ];

  function vindSeizoensspul(naam) {
    for (var i = 0; i < SEIZOENSPULLEN.length; i++) if (SEIZOENSPULLEN[i].naam === naam) return SEIZOENSPULLEN[i];
    return null;
  }
  function seizoenSpulVoor(seizoen) {
    for (var i = 0; i < SEIZOENSPULLEN.length; i++) if (SEIZOENSPULLEN[i].seizoen === seizoen) return SEIZOENSPULLEN[i];
    return null;
  }
  function vindBijzonderheid(naam) {
    for (var i = 0; i < BIJZONDERHEDEN.length; i++) if (BIJZONDERHEDEN[i].naam === naam) return BIJZONDERHEDEN[i];
    return null;
  }
  // Is de eis van deze bijzonderheid gehaald? De stand komt van de schil.
  function eisVoldaan(eis, stand) {
    if (!eis) return true;
    var s = stand || {};
    var waarde = 0;
    if (eis.soort === "missies") waarde = s.missies | 0;
    else if (eis.soort === "bazen") waarde = s.bazen | 0;
    else if (eis.soort === "drieSterren") waarde = s.drieSterren | 0;
    else if (eis.soort === "schatten") waarde = s.schatten | 0;
    else if (eis.soort === "vachten") waarde = s.vachten | 0;
    return waarde >= (eis.aantal | 0);
  }
  // Hoe de eis in woorden luidt, en hoeveel er nog te gaan is.
  function eisTekst(eis, stand) {
    if (!eis) return "";
    var s = stand || {};
    var waarde = 0, eenheid = "";
    if (eis.soort === "missies") { waarde = s.missies | 0; eenheid = "missies"; }
    else if (eis.soort === "bazen") { waarde = s.bazen | 0; eenheid = "bazen"; }
    else if (eis.soort === "drieSterren") { waarde = s.drieSterren | 0; eenheid = "keer 3 sterren"; }
    else if (eis.soort === "schatten") { waarde = s.schatten | 0; eenheid = "schatten"; }
    else if (eis.soort === "vachten") { waarde = s.vachten | 0; eenheid = "vachten"; }
    var nodig = eis.aantal | 0;
    if (waarde >= nodig) return "haal je nu: " + waarde + " van " + nodig + " " + eenheid;
    return "nog " + (nodig - waarde) + " van " + nodig + " " + eenheid;
  }

  // De dagelijkse aanbieding: één te koop zijnde vacht of spul met korting. Welke
  // dat is en hoeveel eraf gaat hangt alleen van de dag af, dus het staat de hele
  // dag vast en het is na te rekenen. De korting geldt tot middernacht.
  function dagAanbieding(dag) {
    var d = Math.floor(dag | 0);
    var keuzes = [];
    for (var i = 0; i < VACHTEN.length; i++) {
      if (VACHTEN[i].prijs > 0) keuzes.push({ soort: "vacht", naam: VACHTEN[i].naam, titel: VACHTEN[i].titel, prijs: VACHTEN[i].prijs });
    }
    for (var j = 0; j < SPULLEN.length; j++) {
      if (SPULLEN[j].prijs > 0) keuzes.push({ soort: "spul", naam: SPULLEN[j].naam, titel: SPULLEN[j].titel, prijs: SPULLEN[j].prijs });
    }
    if (keuzes.length === 0) return null;
    var h1 = Math.imul(((d + 1) ^ 0x2545f491) >>> 0, 2654435761) >>> 0;
    var h2 = Math.imul(((d + 71) ^ 0x9e3779b9) >>> 0, 40503) >>> 0;
    var gekozen = keuzes[h1 % keuzes.length];
    var procent = 10 + (h2 % 4) * 10;    // 10, 20, 30 of 40 procent
    return { soort: gekozen.soort, naam: gekozen.naam, titel: gekozen.titel,
      prijs: gekozen.prijs, procent: procent,
      kortingPrijs: Math.max(0, Math.round(gekozen.prijs * (100 - procent) / 100)) };
  }
  // De prijs die je vandaag voor dit item betaalt (met de dagaanbieding eraf).
  function prijsVandaag(soort, naam, prijs, dag) {
    var aan = dagAanbieding(dag);
    if (aan && aan.soort === soort && aan.naam === naam) return aan.kortingPrijs;
    return prijs | 0;
  }

  var api = {
    VACHTEN: VACHTEN,
    SPULLEN: SPULLEN,
    MAX_SPULLEN: MAX_SPULLEN,
    MAX_SPUL_NIVEAU: MAX_SPUL_NIVEAU,
    SEIZOENSPULLEN: SEIZOENSPULLEN,
    BIJZONDERHEDEN: BIJZONDERHEDEN,
    vindVacht: vindVacht,
    vindSpul: vindSpul,
    vindSeizoensspul: vindSeizoensspul,
    seizoenSpulVoor: seizoenSpulVoor,
    vindBijzonderheid: vindBijzonderheid,
    eisVoldaan: eisVoldaan,
    eisTekst: eisTekst,
    dagAanbieding: dagAanbieding,
    prijsVandaag: prijsVandaag,
    spulWaarde: spulWaarde,
    spulUitleg: spulUitleg,
    opwaardeerPrijs: opwaardeerPrijs,
    teKoop: teKoop,
    kanKopen: kanKopen
  };

  if (typeof window !== "undefined") window.TammiWinkel = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
