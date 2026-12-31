// De kast van Tammi: vachten om te kopen en spullen voor onderweg.
//
// Alleen de gegevens en de rekenregels, zonder opslag: de schil (tammi-schil.js)
// bewaart hoeveel munten je hebt en wat je al gekocht hebt, het spel tekent de kast
// en gebruikt de spullen. Zo is dit bestand met gewone proeven na te rekenen.
(function () {
  "use strict";

  // kleur en sterkte bepalen de tint die over het bont van Tammi valt.
  var VACHTEN = [
    { naam: "wild", titel: "Wild", prijs: 0, kleur: "255,255,255", sterkte: 0 },
    { naam: "goud", titel: "Goud", prijs: 60, kleur: "255,196,80", sterkte: 0.42 },
    { naam: "sneeuw", titel: "Sneeuw", prijs: 120, kleur: "238,246,255", sterkte: 0.55 },
    { naam: "schaduw", titel: "Schaduw", prijs: 200, kleur: "70,80,92", sterkte: 0.45 },
    { naam: "bos", titel: "Bosgroen", prijs: 320, kleur: "108,190,110", sterkte: 0.40 },
    { naam: "zonsondergang", titel: "Zonsondergang", prijs: 500, kleur: "255,142,92", sterkte: 0.42 }
  ];

  var SPULLEN = [
    { naam: "bot", titel: "Bot", prijs: 30, uitleg: "+30 seconden" },
    { naam: "kaars", titel: "Geurkaars", prijs: 40, uitleg: "schatten lichten op" },
    { naam: "schop", titel: "Schop", prijs: 25, uitleg: "graaft dubbel zo snel" }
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

  // Hoeveel munten een gehaalde missie oplevert: twee per schat, tien per grote
  // schat, vijf voor het halen zelf en vijf extra per ster.
  function beloning(schatten, groteSchatten, sterren) {
    var s = Math.max(0, schatten | 0), g = Math.max(0, groteSchatten | 0), k = Math.max(0, sterren | 0);
    return s * 2 + g * 10 + 5 + k * 5;
  }

  function kanKopen(munten, prijs) {
    return (munten | 0) >= (prijs | 0);
  }

  var api = {
    VACHTEN: VACHTEN,
    SPULLEN: SPULLEN,
    MAX_SPULLEN: MAX_SPULLEN,
    vindVacht: vindVacht,
    vindSpul: vindSpul,
    beloning: beloning,
    kanKopen: kanKopen
  };

  if (typeof window !== "undefined") window.TammiWinkel = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
