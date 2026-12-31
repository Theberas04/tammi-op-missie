// Proeven op de missietabel en de opbouw van de pagina.
//
// De missielijst wordt niet nagemaakt maar uit spel.js gehaald: het is dezelfde
// code die op het toestel draait, dus als de moeilijkheidsgraad daar ontspoort
// zakt deze proef mee.
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const assert = require("node:assert");

const WORTEL = path.join(__dirname, "..");
const SPEL = fs.readFileSync(path.join(WORTEL, "spel.js"), "utf8");
const PAGINA = fs.readFileSync(path.join(WORTEL, "index.html"), "utf8");
const BEELDEN = fs.readFileSync(path.join(WORTEL, "beelden.js"), "utf8");

const HOOGTE = {
  "boom-loof": 232, "boom-den": 252, "strunk": 64, "rots": 52,
  "varen": 46, "paddestoel": 30, "bosje": 40, "bloem": 26,
  "tammi-loop": 82, "tammi-snuffel": 82, "tammi-front": 220, mayra: 78, bodem: 0,
  "schat-bot": 40, "schat-bal": 40, "schat-speelgoed": 40,
};

function leesMissies() {
  const start = SPEL.indexOf("var HOOFDSTUKKEN");
  assert.ok(start > 0, "de missietabel (var HOOFDSTUKKEN) staat niet in spel.js");
  const eind = SPEL.indexOf("})();", start);
  assert.ok(eind > start, "het einde van de missietabel is niet te vinden");
  const code = SPEL.slice(start, eind + 5) + "\nreturn { MISSIES: MISSIES, HOOFDSTUKKEN: HOOFDSTUKKEN };";
  const uit = new Function(code)();
  assert.ok(Array.isArray(uit.MISSIES) && uit.MISSIES.length > 0,
    "de missietabel is leeg of niet te lezen");
  return uit;
}

test("het spel heeft 500 missies in twintig hoofdstukken van 25", () => {
  const { MISSIES, HOOFDSTUKKEN } = leesMissies();
  assert.strictEqual(HOOFDSTUKKEN.length, 20);
  assert.strictEqual(MISSIES.length, 500);
  assert.strictEqual(new Set(HOOFDSTUKKEN).size, 20, "hoofdstuknamen moeten uniek zijn");
  assert.strictEqual(new Set(MISSIES.map((m) => m.naam)).size, 500, "missienamen moeten uniek zijn");
  const telling = {};
  for (const m of MISSIES) telling[m.hoofdstuk] = (telling[m.hoofdstuk] || 0) + 1;
  assert.deepStrictEqual(Object.keys(telling).map(Number).sort((a, b) => a - b),
    Array.from({ length: 20 }, (_, i) => i));
  for (const aantal of Object.values(telling)) assert.strictEqual(aantal, 25);
});

test("elke missie heeft een naam en zinnige getallen", () => {
  const { MISSIES, HOOFDSTUKKEN } = leesMissies();
  MISSIES.forEach((m, i) => {
    const waar = `missie ${i + 1}`;
    assert.ok(typeof m.naam === "string" && m.naam.startsWith(HOOFDSTUKKEN[m.hoofdstuk]),
      `${waar}: de naam past niet bij het hoofdstuk`);
    assert.ok(/ \d+$/.test(m.naam), `${waar}: de naam eindigt niet op een nummer`);
    assert.ok(m.b >= 900 && m.b <= 3600, `${waar}: wereldbreedte ${m.b} valt buiten de band`);
    assert.ok(m.h >= 700 && m.h <= 2700, `${waar}: wereldhoogte ${m.h} valt buiten de band`);
    assert.ok(m.schatten >= 5 && m.schatten <= 25, `${waar}: ${m.schatten} schatten`);
    assert.ok(m.bomen >= 10 && m.bomen <= 60, `${waar}: ${m.bomen} bomen`);
    assert.ok(m.stronken >= 2 && m.stronken <= 20, `${waar}: ${m.stronken} stronken`);
    assert.ok(m.tijd >= 80 && m.tijd <= 400, `${waar}: ${m.tijd} seconden`);
  });
});

test("de moeilijkheid loopt alleen maar op", () => {
  const { MISSIES } = leesMissies();
  let vorige = null;
  for (const m of MISSIES) {
    if (vorige) {
      assert.ok(m.b >= vorige.b && m.h >= vorige.h,
        `${m.naam}: de wereld krimpt ten opzichte van ${vorige.naam}`);
      assert.ok(m.bomen >= vorige.bomen && m.stronken >= vorige.stronken,
        `${m.naam}: er komt minder bos dan in ${vorige.naam}`);
      assert.ok(m.schatten >= vorige.schatten,
        `${m.naam}: er zijn minder schatten dan in ${vorige.naam}`);
      assert.ok(m.tijd >= vorige.tijd,
        `${m.naam}: er is minder tijd dan in ${vorige.naam}`);
    }
    vorige = m;
  }
  const eerste = MISSIES[0];
  const laatste = MISSIES[MISSIES.length - 1];
  assert.ok(laatste.schatten > eerste.schatten * 3, "de zwaarste missie moet duidelijk meer schatten hebben");
  assert.ok(laatste.tijd > eerste.tijd * 3, "de zwaarste missie moet duidelijk meer tijd hebben");
});

test("elke missie is uit te spelen binnen de tijd", () => {
  const { MISSIES } = leesMissies();
  const VAART = 232;      // pixels per seconde, de loopsnelheid van Tammi in spel.js
  const GRAAF = 1.2;      // seconden graven per schat
  MISSIES.forEach((m) => {
    const waar = `missie ${m.naam}`;
    // Gemiddelde afstand tussen twee willekeurige punten in een b x h-vlak.
    const afstand = 0.52 * Math.sqrt(m.b * m.b + m.h * m.h);
    const nodig = (m.schatten * afstand) / VAART + m.schatten * GRAAF;
    assert.ok(m.tijd >= nodig * 1.15,
      `${waar}: ${m.tijd} seconden is te weinig voor ${m.schatten} schatten (nodig ca. ${Math.round(nodig)} s)`);
    assert.ok(m.tijd / m.schatten >= 12,
      `${waar}: minder dan twaalf seconden per schat`);
  });
});

test("Mayra loopt mee vanaf missie 150", () => {
  const { MISSIES } = leesMissies();
  MISSIES.forEach((m, i) => {
    assert.strictEqual(m.mayra, i + 1 >= 150, `missie ${i + 1}: Mayra-vlag klopt niet`);
  });
});

test("het spel gebruikt geen verboden middelen", () => {
  for (const verboden of ["localStorage", "sessionStorage", "fetch(", "XMLHttpRequest", "alert("]) {
    assert.ok(!SPEL.includes(verboden), `spel.js mag geen ${verboden} gebruiken`);
  }
});

test("de pagina laadt de onderdelen in de juiste volgorde", () => {
  const orde = ["tammi-schil.js", "beelden.js", "spel.js"].map((n) => {
    const i = PAGINA.indexOf(n);
    assert.ok(i > 0, `index.html laadt ${n} niet`);
    return i;
  });
  assert.deepStrictEqual(orde.slice().sort((a, b) => a - b), orde,
    "tammi-schil.js moet vóór beelden.js en spel.js komen, en beelden.js vóór spel.js");
  assert.ok(PAGINA.includes('id="vlak"'), "index.html mist het speelvlak");
  assert.ok(PAGINA.includes('id="hud-opnieuw"'), "index.html mist de opnieuw-knop");
});

test("de beeldbundel is compleet", () => {
  const namen = SPEL.slice(SPEL.indexOf("var BEELDNAMEN"), SPEL.indexOf("];", SPEL.indexOf("var BEELDNAMEN")));
  const gevraagd = [...namen.matchAll(/"([a-z0-9-]+)"/g)].map((m) => m[1]);
  assert.strictEqual(gevraagd.length, 16, "het spel hoort zestien beelden te vragen");
  for (const naam of gevraagd) {
    assert.ok(BEELDEN.includes(`"${naam}":`), `beelden.js mist ${naam}`);
    assert.ok(Object.prototype.hasOwnProperty.call(HOOGTE, naam), `onbekende beeldnaam in de proef: ${naam}`);
    assert.ok(BEELDEN.includes(`"${naam}": "data:image/`), `${naam} is geen data-URI in beelden.js`);
  }
});

test("het spel tekent op de pixeldichtheid van het scherm", () => {
  assert.ok(SPEL.includes("devicePixelRatio"),
    "het spel hoort op de pixeldichtheid van het scherm te tekenen, anders wordt het op een telefoon wazig");
  const hersets = SPEL.match(/s\.setTransform\([^)]*\)/g) || [];
  assert.ok(hersets.length >= 2, "het spel hoort de transform bij elke tekening te zetten");
  for (const regel of hersets) {
    assert.ok(!/setTransform\(1,\s*0,\s*0,\s*1/.test(regel),
      `deze regel zet de transform terug op 1x en maakt het beeld op een telefoon wazig: ${regel}`);
  }
  assert.ok(SPEL.includes("doek.dataset.logischBreed") && SPEL.includes("doek.dataset.logischHoog"),
    "het spel hoort de logische maat aan de schil mee te geven (nodig voor volledig scherm)");
  assert.ok(PAGINA.includes("tammi-schil.js"), "de schil hoort bij de pagina te zitten");
});

test("de knoppen zijn op een aanraakscherm groot genoeg voor een duim", () => {
  const i = SPEL.indexOf("var KR = AANRAAK");
  assert.ok(i > 0, "de knopgrootte hoort van AANRAAK af te hangen");
  const blok = SPEL.slice(i, i + 240);
  assert.ok(/Math\.min\(48/.test(blok),
    "de aanraakknoppen horen groter te zijn dan de knoppen op de computer (48 in plaats van 42)");
  assert.ok(SPEL.includes("Sleep om te lopen"),
    "op een telefoon hoort er een hint bij de knoppen te staan");
});
