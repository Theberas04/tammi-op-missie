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

  var api = {
    VACHTEN: VACHTEN,
    SPULLEN: SPULLEN,
    MAX_SPULLEN: MAX_SPULLEN,
    MAX_SPUL_NIVEAU: MAX_SPUL_NIVEAU,
    vindVacht: vindVacht,
    vindSpul: vindSpul,
    spulWaarde: spulWaarde,
    spulUitleg: spulUitleg,
    opwaardeerPrijs: opwaardeerPrijs,
    teKoop: teKoop,
    kanKopen: kanKopen
  };

  if (typeof window !== "undefined") window.TammiWinkel = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
