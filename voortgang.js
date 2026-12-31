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

  // Hoeveel munten een missie oplevert, inclusief de dagelijkse verdubbeling.
  function beloning(schatten, groteSchatten, sterren, dubbel) {
    var s = Math.max(0, schatten | 0), g = Math.max(0, groteSchatten | 0), k = Math.max(0, sterren | 0);
    var uit = s * 2 + g * 10 + 5 + k * 5;
    return dubbel ? uit * 2 : uit;
  }

  var regels = {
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
    beloning: beloning
  };

  if (typeof window !== "undefined") window.TammiVoortgangRegels = regels;
  if (typeof module !== "undefined" && module.exports) module.exports = regels;
})();
