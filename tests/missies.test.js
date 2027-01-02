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
const SCHIL = fs.readFileSync(path.join(WORTEL, "tammi-schil.js"), "utf8");
const REGELS = require(path.join(WORTEL, "voortgang.js"));
const GELUID = require(path.join(WORTEL, "geluid.js"));
const WINKEL = require(path.join(WORTEL, "winkel.js"));
const EXTRA_BRON = fs.readFileSync(path.join(WORTEL, "extra.js"), "utf8");

const HOOGTE = {
  "boom-loof": 232, "boom-den": 252, "strunk": 64, "rots": 52,
  "varen": 46, "paddestoel": 30, "bosje": 40, "bloem": 26,
  "tammi-loop": 82, "tammi-snuffel": 82, "tammi-front": 220, mayra: 78, bodem: 0,
  "schat-bot": 40, "schat-bal": 40, "schat-speelgoed": 40,
  "tammi-verjaardag-loop": 82, "tammi-verjaardag-snuffel": 82, "tammi-verjaardag-front": 82,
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

function leesThemas() {
  const start = SPEL.indexOf("var THEMA = [");
  assert.ok(start > 0, "de thematabel (var THEMA) staat niet in spel.js");
  const eind = SPEL.indexOf("];", start);
  assert.ok(eind > start, "het einde van de thematabel is niet te vinden");
  const code = SPEL.slice(start, eind + 2) + "\nreturn THEMA;";
  const uit = new Function(code)();
  assert.ok(Array.isArray(uit) && uit.length > 0, "de thematabel is leeg of niet te lezen");
  return uit;
}

test("het spel heeft 2000 missies in vijftig hoofdstukken van 40", () => {
  const { MISSIES, HOOFDSTUKKEN } = leesMissies();
  assert.strictEqual(HOOFDSTUKKEN.length, 50);
  assert.strictEqual(MISSIES.length, 2000);
  assert.strictEqual(new Set(HOOFDSTUKKEN).size, 50, "hoofdstuknamen moeten uniek zijn");
  assert.strictEqual(new Set(MISSIES.map((m) => m.naam)).size, 2000, "missienamen moeten uniek zijn");
  const telling = {};
  for (const m of MISSIES) telling[m.hoofdstuk] = (telling[m.hoofdstuk] || 0) + 1;
  assert.deepStrictEqual(Object.keys(telling).map(Number).sort((a, b) => a - b),
    Array.from({ length: 50 }, (_, i) => i));
  for (const aantal of Object.values(telling)) assert.strictEqual(aantal, 40);
});

test("elke missie heeft een naam en zinnige getallen", () => {
  const { MISSIES, HOOFDSTUKKEN } = leesMissies();
  MISSIES.forEach((m, i) => {
    const waar = `missie ${i + 1}`;
    assert.ok(typeof m.naam === "string" && m.naam.startsWith(HOOFDSTUKKEN[m.hoofdstuk]),
      `${waar}: de naam past niet bij het hoofdstuk`);
    assert.ok(/ \d+$/.test(m.naam), `${waar}: de naam eindigt niet op een nummer`);
    assert.ok(m.b >= 900 && m.b <= 3700, `${waar}: wereldbreedte ${m.b} valt buiten de band`);
    assert.ok(m.h >= 700 && m.h <= 2750, `${waar}: wereldhoogte ${m.h} valt buiten de band`);
    assert.ok(m.schatten >= 5 && m.schatten <= 25, `${waar}: ${m.schatten} schatten`);
    assert.ok(m.bomen >= 10 && m.bomen <= 60, `${waar}: ${m.bomen} bomen`);
    assert.ok(m.stronken >= 2 && m.stronken <= 20, `${waar}: ${m.stronken} stronken`);
    assert.ok(m.tijd >= 80 && m.tijd <= 560, `${waar}: ${m.tijd} seconden`);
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

test("Mayra loopt mee vanaf een vijfde van alle missies", () => {
  const { MISSIES } = leesMissies();
  const vanaf = Math.round(MISSIES.length * 0.2);   // 400 van de 2000
  MISSIES.forEach((m, i) => {
    assert.strictEqual(m.mayra, i + 1 >= vanaf, `missie ${i + 1}: Mayra-vlag klopt niet`);
  });
  assert.strictEqual(MISSIES[vanaf - 2].mayra, false, "net voor de grens loopt Mayra nog niet mee");
  assert.strictEqual(MISSIES[vanaf - 1].mayra, true, "vanaf de grens loopt Mayra mee");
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
  assert.strictEqual(gevraagd.length, 19, "het spel hoort negentien beelden te vragen (16 basis + 3 verjaardag)");
  for (const naam of gevraagd) {
    assert.ok(BEELDEN.includes(`"${naam}":`), `beelden.js mist ${naam}`);
    assert.ok(Object.prototype.hasOwnProperty.call(HOOGTE, naam), `onbekende beeldnaam in de proef: ${naam}`);
    assert.ok(BEELDEN.includes(`"${naam}": "data:image/`), `${naam} is geen data-URI in beelden.js`);
  }
});

// Deze proef voert beelden.js ECHT uit. Een losse komma of een afgekapt bestand
// laat het hele beeldbestand alsnog niet laden: dan tekent het spel niets meer
// (een leeg groen vlak), terwijl de losse naam-controle hierboven dat niet ziet.
test("beelden.js is geldige JavaScript en levert alle beelden", () => {
  let uit;
  try {
    uit = new Function("window", BEELDEN + "\nreturn window.TAMMI_BEELDEN;")({});
  } catch (e) {
    assert.fail(`beelden.js is geen geldige JavaScript: ${e.message}`);
  }
  assert.ok(uit && typeof uit === "object", "beelden.js zet window.TAMMI_BEELDEN niet");
  const sleutels = Object.keys(uit);
  assert.strictEqual(sleutels.length, 19, `beelden.js hoort negentien beelden te bevatten, niet ${sleutels.length}`);
  for (const naam of Object.keys(uit)) {
    const waarde = uit[naam];
    assert.ok(typeof waarde === "string" && waarde.startsWith("data:image/"),
      `beeld ${naam} is geen data-URI`);
    assert.ok(waarde.length > 200, `beeld ${naam} is te kort om een echte afbeelding te zijn`);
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

test("levels zitten dicht tot je ze gehaald hebt", () => {
  // Nog niets gehaald: alleen missie 1 is open.
  assert.strictEqual(REGELS.open(0, -1), true);
  assert.strictEqual(REGELS.open(1, -1), false);
  assert.strictEqual(REGELS.open(250, -1), false);
  assert.strictEqual(REGELS.open(499, -1), false);
  // Missie 1 gehaald: missie 2 komt erbij, 3 nog niet.
  assert.strictEqual(REGELS.open(1, 0), true);
  assert.strictEqual(REGELS.open(2, 0), false);
  // Precies over de hoofdstukgrens heen.
  assert.strictEqual(REGELS.open(25, 24), true);
  assert.strictEqual(REGELS.open(26, 24), false);
  // Alles gehaald: alles open.
  assert.strictEqual(REGELS.open(499, 499), true);
  // Onzin valt dicht.
  assert.strictEqual(REGELS.open(-1, 10), false);
  assert.strictEqual(REGELS.open("3", 10), false);
  assert.strictEqual(REGELS.open(undefined, 10), false);
});

test("de voortgang gaat nooit omlaag", () => {
  assert.strictEqual(REGELS.haalOmhoog(-1, 0), 0);
  assert.strictEqual(REGELS.haalOmhoog(7, 3), 7);
  assert.strictEqual(REGELS.haalOmhoog(-1, -1), -1);
  assert.strictEqual(REGELS.haalOmhoog(undefined, 4), 4);
  assert.strictEqual(REGELS.haalOmhoog(4, undefined), 4);
});

test("per hoofdstuk is te zien hoeveel er gehaald is", () => {
  assert.strictEqual(REGELS.gehaaldInHoofdstuk(0, -1, 25), 0);
  assert.strictEqual(REGELS.gehaaldInHoofdstuk(0, 24, 25), 25);
  assert.strictEqual(REGELS.gehaaldInHoofdstuk(1, 24, 25), 0);
  assert.strictEqual(REGELS.gehaaldInHoofdstuk(1, 25, 25), 1);
  assert.strictEqual(REGELS.gehaaldInHoofdstuk(19, 499, 25), 25);
  assert.strictEqual(REGELS.hoofdstukOpen(1, 24, 25), true);
  assert.strictEqual(REGELS.hoofdstukOpen(2, 24, 25), false);
  assert.strictEqual(REGELS.volgendeOpen(24, 500), 25);
  assert.strictEqual(REGELS.volgendeOpen(-1, 500), 0);
  assert.strictEqual(REGELS.volgendeOpen(499, 500), 499);
});

test("het menu sluit dichte missies echt af", () => {
  assert.ok(SPEL.includes("function missieOpen"), "het spel hoort te vragen welke missie open is");
  assert.ok(SPEL.includes("VOORTGANG.gehaald(T.mi,"), "een gehaalde missie hoort aan de schil gemeld te worden, met sterren en score");
  assert.ok(SPEL.includes('if (T.stand === "missies")'), "het missiescherm hoort er te zijn");
  assert.ok(SPEL.includes("tekenSlot"), "dichte missies horen een slotje te krijgen");
  assert.ok(SPEL.includes("tekenVink"), "gehaalde missies horen een vinkje te krijgen");
  // Het oude keuzebalkje met pijltjes hoort weg te zijn.
  assert.ok(!SPEL.includes("kiesStap"), "de oude missiekeuze hoort vervangen te zijn door het menu");
  assert.ok(!SPEL.includes("kiesHoogte"), "de oude keuzebalk hoort weg te zijn");
});

test("de schil bewaart de voortgang, niet de laatst gekozen missie", () => {
  assert.ok(SCHIL.includes("TammiVoortgangRegels"), "de schil hoort de regels uit voortgang.js te gebruiken");
  assert.ok(SCHIL.includes("tammi.hoogste-missie"), "de schil hoort de voortgang te bewaren");
  assert.ok(!SCHIL.includes("tammi.laatste-missie"), "de oude sleutel hoort weg te zijn");
  assert.ok(!SCHIL.includes("leesBewaard"), "de oude herstelcode hoort weg te zijn");
});

test("de sterren zijn voor elke missie eerlijk te halen", () => {
  const { MISSIES } = leesMissies();
  MISSIES.forEach((m) => {
    const waar = `missie ${m.naam}`;
    const nodig = REGELS.par(m);
    // Je moet altijd binnen de tijd kunnen halen: de par-tijd ligt onder de klok.
    assert.ok(nodig < m.tijd * 0.85,
      `${waar}: par ${Math.round(nodig)} s past niet binnen ${m.tijd} s`);
    // Met de volle tijd over zijn de drie sterren niet haalbaar (dan was er geen
    // uitdaging); met nul tijd over is het er precies één.
    assert.strictEqual(REGELS.sterren(m, 0), 1, `${waar}: een trage ronde hoort 1 ster te zijn`);
    assert.ok(REGELS.sterren(m, m.tijd - nodig * 0.7) >= 2,
      `${waar}: op schema horen er minstens twee sterren te zijn`);
    assert.strictEqual(REGELS.sterren(m, m.tijd - nodig * 0.6), 3,
      `${waar}: ruim sneller dan nodig hoort drie sterren te zijn`);
  });
});

test("sterren gaan nooit achteruit als je meer tijd overhoudt", () => {
  const { MISSIES } = leesMissies();
  for (const m of [MISSIES[0], MISSIES[249], MISSIES[499]]) {
    let vorige = 0;
    for (let rest = 0; rest <= m.tijd; rest += 2) {
      const nu = REGELS.sterren(m, rest);
      assert.ok(nu >= vorige, `meer tijd over mag nooit minder sterren geven (${m.naam}, ${rest} s)`);
      assert.ok(nu >= 1 && nu <= 3, `sterren horen tussen 1 en 3 te liggen, niet ${nu}`);
      vorige = nu;
    }
  }
});

test("elke geluidssoort die het spel vraagt bestaat ook echt", () => {
  const gevraagd = [...SPEL.matchAll(/klinkt\("([a-z]+)"\)/g)].map((m) => m[1]);
  assert.ok(gevraagd.length >= 5, "het spel hoort op de belangrijke momenten geluid te maken");
  for (const soort of new Set(gevraagd)) {
    assert.ok(GELUID.soorten.includes(soort),
      `spel.js vraagt om geluid "${soort}", maar dat staat niet in geluid.js`);
    assert.ok(GELUID.TRILLEN[soort] !== undefined,
      `"${soort}" hoort ook een trilpatroon te hebben`);
  }
  // En andersom: geen klank in de tabel die niemand gebruikt.
  for (const soort of GELUID.soorten) {
    assert.ok(gevraagd.includes(soort),
      `geluid.js heeft een klank "${soort}" die het spel nooit vraagt`);
    assert.ok(GELUID.KLANKEN[soort].tonen.length > 0 && GELUID.KLANKEN[soort].duur > 0,
      `klank "${soort}" heeft geen tonen of duur`);
  }
});

test("geluid en trillen zijn uit te zetten en te onthouden", () => {
  assert.ok(PAGINA.includes('id="hud-geluid"'), "de pagina hoort een geluidsknop te hebben");
  assert.ok(SCHIL.includes("tammi.geluid"), "de schil hoort de keuze te bewaren");
  assert.ok(SCHIL.includes("zetAan"), "de schil hoort geluid aan of uit te zetten");
});

test("het deuntje van elk hoofdstuk is te spelen en verschilt van het vorige", () => {
  const { HOOFDSTUKKEN } = leesMissies();
  const gezien = new Set();
  for (let hs = 0; hs < HOOFDSTUKKEN.length; hs++) {
    const m = GELUID.melodieVoor(hs);
    assert.ok(m.noten.length >= 5, `hoofdstuk ${hs + 1}: te weinig noten voor een deuntje`);
    for (const noot of m.noten) {
      assert.ok(noot > 60 && noot < 1200, `hoofdstuk ${hs + 1}: noot ${noot} klinkt niet`);
      // Elke noot moet in de pentatonische ladder passen; anders klinkt het vals.
      const hoort = GELUID.LADDER.map((st) => Math.round(m.grond * Math.pow(2, st / 12) * 100) / 100);
      assert.ok(hoort.some((h) => Math.abs(h - noot) < 0.05),
        `hoofdstuk ${hs + 1}: noot ${noot} valt buiten de ladder`);
    }
    assert.ok(m.noot > 0.15 && m.noot < 1, `hoofdstuk ${hs + 1}: het tempo klopt niet`);
    assert.ok(m.volume > 0 && m.volume <= 0.08,
      `hoofdstuk ${hs + 1}: het deuntje hoort zachter te zijn dan de klanken`);
    gezien.add(m.noten.join(","));
  }
  assert.strictEqual(gezien.size, HOOFDSTUKKEN.length,
    "elk hoofdstuk hoort zijn eigen deuntje te hebben");
});

test("het scherm blijft aan tijdens een missie en niet daarbuiten", () => {
  assert.ok(SCHIL.includes("TammiScherm"), "de schil hoort de app om het scherm te vragen");
  assert.ok(SPEL.includes("TammiScherm.aan(true)") || SPEL.includes("TammiScherm.aan(true);"),
    "bij het beginnen van een missie hoort het scherm aan te blijven");
  assert.ok(SPEL.includes("eindeMissie"), "bij het einde van een missie hoort het scherm weer los te mogen");
  const java = fs.readFileSync(path.join(WORTEL, "app/src/main/java/nl/werdens/tammi/MainActivity.java"), "utf8");
  assert.ok(java.includes("FLAG_KEEP_SCREEN_ON"), "de app hoort het scherm te kunnen aanhouden");
  assert.ok(java.includes('"TammiApp"'), "de app hoort een brug voor het scherm te hebben");
});

test("de dagreeks loopt door en breekt bij een gemiste dag", () => {
  // Zeven dagen achter elkaar: de reeks telt op tot zeven.
  let reeks = 0, dag = -1;
  for (let d = 100; d < 107; d++) {
    const uit = REGELS.reeksBijwerken(reeks, dag, d);
    reeks = uit.reeks; dag = d;
    assert.ok(uit.verlengd, `dag ${d - 99} hoort de reeks te verlengen`);
  }
  assert.strictEqual(reeks, 7, "zeven dagen achter elkaar hoort reeks 7 te zijn");
  assert.strictEqual(REGELS.REEKS_VOOR_VACHT, 7, "de sterrenvacht hoort bij zeven dagen");
  assert.strictEqual(REGELS.reeksNu(reeks, dag, 106), 7, "op dezelfde dag blijft de reeks staan");
  assert.strictEqual(REGELS.reeksNu(reeks, dag, 107), 7, "de dag erna is de reeks nog intact");
  assert.strictEqual(REGELS.reeksNu(reeks, dag, 108), 0, "een gemiste dag breekt de reeks");
  // En daarna begint hij weer bij één.
  assert.strictEqual(REGELS.reeksBijwerken(7, dag, 108).reeks, 1, "na een gemiste dag begint de reeks bij één");
  // Nog een keer dezelfde dag spelend lost niets op.
  const nog = REGELS.reeksBijwerken(7, 106, 106);
  assert.strictEqual(nog.reeks, 7, "twee keer op één dag verlengt de reeks niet");
  assert.strictEqual(nog.verlengd, false, "twee keer op één dag is geen verlenging");
  // Nooit gespeeld: geen reeks.
  assert.strictEqual(REGELS.reeksNu(0, -1, 100), 0, "zonder dagmissie is er geen reeks");
});

test("de medaillemuur valt niet stil om", () => {
  const leeg = REGELS.medailles({}, []);
  assert.ok(leeg.length >= 12, "er horen genoeg medailles te zijn om voor te spelen");
  const namen = leeg.map((m) => m.naam);
  assert.strictEqual(new Set(namen).size, namen.length, "medailles horen een eigen naam te hebben");
  for (const m of leeg) {
    assert.ok(m.titel && m.uitleg, `medaille ${m.naam} mist een titel of uitleg`);
    assert.strictEqual(m.gehaald, false, `medaille ${m.naam} hoort nog niet gehaald te zijn`);
  }
  // Een grote stand haalt alles, een kleine bijna niets.
  const groot = { aantal: 2000, perHoofdstuk: 40, missies: 2000, sterren: 6000, drieSterren: 2000, bazen: 50,
    beste: 99999, schatten: 99999, munten: 99999, reeks: 365, besteReeks: 365,
    dagmissies: 999, vachten: 9, sterrenvacht: true, eindbaas: true, eieren: 12, bladeren: 20,
    sterrenbeelden: 8, stenen: 10, seizoenspullen: 4,
    seizoen: { lente: 99, zomer: 99, herfst: 99, winter: 99 } };
  const alles = REGELS.medailles(groot, []);
  for (const m of alles) assert.ok(m.gehaald, `medaille ${m.naam} hoort bij een volle stand gehaald te zijn`);
  // Wat je eenmaal hebt, raak je niet kwijt: een grotere stand haalt alles wat een
  // kleinere stand haalde.
  const klein = { aantal: 2000, perHoofdstuk: 40, missies: 3, sterren: 4, drieSterren: 0, bazen: 0, beste: 900,
    schatten: 12, munten: 40, reeks: 1, besteReeks: 1, dagmissies: 1, vachten: 1, sterrenvacht: false };
  const wein = REGELS.medailles(klein, []).filter((m) => m.gehaald).map((m) => m.naam);
  for (const naam of wein) {
    assert.ok(alles.find((m) => m.naam === naam).gehaald, `${naam} mag niet verdwijnen bij een volle stand`);
  }
  // De sterrenvacht hangt aan de reeks van zeven dagen.
  const bijna = REGELS.medailles({ ...klein, besteReeks: 6, reeks: 6 }, []);
  assert.ok(!bijna.find((m) => m.naam === "sterrenvacht").gehaald, "zes dagen is nog geen sterrenvacht");
  const wel = REGELS.medailles({ ...klein, besteReeks: 7, reeks: 7 }, []);
  assert.ok(wel.find((m) => m.naam === "sterrenvacht").gehaald, "zeven dagen hoort de sterrenvacht te geven");
  // En de "nieuw"-vlag gaat alleen af voor wat er nog niet was.
  const eerste = REGELS.medailles(klein, []);
  const nieuw = eerste.filter((m) => m.nieuw).map((m) => m.naam);
  const tweede = REGELS.medailles(klein, nieuw);
  assert.strictEqual(tweede.filter((m) => m.nieuw).length, 0, "een medaille hoort maar één keer nieuw te zijn");
  assert.deepStrictEqual(REGELS.namenVanMedailles(eerste).sort(), nieuw.sort(),
    "de namen van de gehaalde medailles horen bij de nieuw-vlag te passen");
});

test("de schil kent de reeks en de medailles echt", () => {
  assert.ok(SCHIL.includes("reeksBijwerken"), "de schil hoort de reeks bij te werken");
  assert.ok(SCHIL.includes("sterrenvacht"), "de schil hoort de sterrenvacht uit te delen");
  assert.ok(SCHIL.includes("tammi.medailles"), "de schil hoort te onthouden welke medailles je hebt");
  assert.ok(SCHIL.includes("nieuweMedailles"), "de schil hoort nieuwe medailles te melden");
  assert.ok(SPEL.includes("medailleKnop"), "het spel hoort een deur naar de medaillemuur te hebben");
  assert.ok(SPEL.includes("tekenMedailles"), "het spel hoort de medaillemuur te tekenen");
  assert.ok(SPEL.includes('klinkt("medaille")'), "een nieuwe medaille hoort een eigen klank te hebben");
  assert.ok(SPEL.includes('klinkt("reeks")'), "een langere reeks hoort een eigen klank te hebben");
  assert.ok(SPEL.includes('klinkt("record")'), "een nieuw record hoort een eigen klank te hebben");
  assert.ok(SPEL.includes('klinkt("munt")'), "munten horen een eigen klank te hebben");
  assert.ok(SPEL.includes('klinkt("baas")'), "een baasmissie hoort zich aan te kondigen");
});

test("missies zijn terug te vinden: sterren per missie en een hoofdstuk verder", () => {
  assert.ok(SPEL.includes("sterrenInHoofdstuk"), "het missiescherm hoort te laten zien hoeveel sterren er nog zijn");
  assert.ok(SPEL.includes("gaHoofdstuk"), "je hoort vanaf het missiescherm een hoofdstuk verder te kunnen");
  assert.ok(SPEL.includes("missieMetMinstesSterren"), "er hoort een weg te zijn naar de missie met de minste sterren");
  assert.ok(SPEL.includes("zoekSterren"), "die weg hoort ook echt te werken");
  assert.ok(SPEL.includes("tekenSterren(mx"), "een gehaalde missie hoort zijn sterren te tonen");
});

test("de app mag trillen", () => {
  const manifest = fs.readFileSync(path.join(WORTEL, "app/src/main/AndroidManifest.xml"), "utf8");
  assert.ok(manifest.includes('android.permission.VIBRATE'), "zonder dit recht trilt de app niet");
  // Internet is nu toegestaan, uitsluitend voor de self-update-check. Het spel
  // zelf werkt volledig offline; de game-assets worden uit de APK geladen.
  // De vorige toets ("INTERNET mag er niet in") was te streng nu bijwerken
  // een eigen check doet via GitHub releases.
  assert.ok(manifest.includes('android.permission.INTERNET'), "internet is nodig voor de update-check");
  assert.ok(manifest.includes('android.permission.REQUEST_INSTALL_PACKAGES'), "zonder dit recht kan de APK niet aangeboden worden");
});

test("elke veertigste missie is de baas van het hoofdstuk", () => {
  const { MISSIES } = leesMissies();
  const bazen = [];
  MISSIES.forEach((m, i) => {
    const hoort = (i % 40) === 39;
    assert.strictEqual(!!m.baas, hoort, `missie ${i + 1}: de baasvlag klopt niet`);
    if (hoort) bazen.push(i);
  });
  assert.strictEqual(bazen.length, 50, "er horen vijftig bazen te zijn, een per hoofdstuk");
  assert.strictEqual(bazen[0], 39);
  assert.strictEqual(bazen[49], 1999);
});

test("een baasmissie is zwaarder maar wel te halen", () => {
  const { MISSIES } = leesMissies();
  assert.ok(REGELS.par(MISSIES[39]) > REGELS.par(MISSIES[38]) * 1.1,
    "een baas hoort duidelijk langer te duren dan de missie ervoor");
  for (const i of [39, 199, 999, 1999]) {
    const m = MISSIES[i];
    assert.ok(REGELS.par(m) < m.tijd * 0.85, `baas ${i + 1} is niet te halen binnen de tijd`);
    assert.strictEqual(REGELS.sterren(m, m.tijd - REGELS.par(m) * 0.6), 3,
      `baas ${i + 1}: drie sterren horen te halen te zijn`);
  }
});

test("elk hoofdstuk heeft zijn eigen thema en weer", () => {
  const themas = leesThemas();
  const { HOOFDSTUKKEN } = leesMissies();
  assert.strictEqual(themas.length, HOOFDSTUKKEN.length, "elk hoofdstuk hoort een thema te hebben");
  const bekend = ["geen", "sneeuw", "regen", "mist", "gloed"];
  const gezien = new Set();
  themas.forEach((th, i) => {
    assert.ok(/^\d+,\d+,\d+$/.test(th.tint), `thema ${i + 1} heeft geen geldige tint`);
    assert.ok(th.dekking >= 0 && th.dekking <= 0.6, `thema ${i + 1}: dekking ${th.dekking} valt buiten de band`);
    assert.ok(th.wijze === "multiply" || th.wijze === "screen", `thema ${i + 1}: onbekende wijze ${th.wijze}`);
    assert.ok(bekend.includes(th.weer), `thema ${i + 1}: onbekend weer ${th.weer}`);
    assert.ok(/^#[0-9a-f]{6}$/.test(th.kleur) && /^#[0-9a-f]{6}$/.test(th.kleur2),
      `thema ${i + 1} heeft geen geldige kleuren`);
    gezien.add(th.weer);
  });
  for (const soort of bekend) {
    assert.ok(gezien.has(soort), `het weer "${soort}" komt in geen enkel hoofdstuk voor`);
  }
  assert.ok(new Set(themas.map((th) => th.kleur)).size >= 15,
    "de hoofdstukmenukleuren lijken te veel op elkaar");
  assert.ok(SPEL.includes("themaNu()"), "het spel hoort het thema van het hoofdstuk te gebruiken");
  assert.ok(SPEL.includes("globalCompositeOperation"), "de kleurtoon hoort echt over de wereld te vallen");
});

test("de kast heeft vachten en spullen met eerlijke prijzen", () => {
  assert.ok(WINKEL.VACHTEN.length >= 5, "er horen meerdere vachten te zijn");
  assert.ok(WINKEL.SPULLEN.length >= 3, "er horen meerdere spullen te zijn");
  // De eerste vacht is gratis, de rest wordt duurder. Een vacht met prijs -1 is
  // niet te koop: die verdien je (de sterrenvacht komt met een reeks van zeven
  // dagen), en daarom telt hij niet mee in de prijzenrij.
  assert.strictEqual(WINKEL.VACHTEN[0].prijs, 0, "de eersten vacht hoort gratis te zijn");
  const teKoop = WINKEL.VACHTEN.filter((v) => WINKEL.teKoop(v));
  assert.ok(teKoop.length >= 4, "er horen meerdere vachten te koop te zijn");
  const prijzen = teKoop.map((v) => v.prijs);
  for (let i = 1; i < prijzen.length; i++) {
    assert.ok(prijzen[i] > prijzen[i - 1], `vacht ${teKoop[i].naam} hoort duurder te zijn dan ${teKoop[i - 1].naam}`);
  }
  // Wat niet te koop is, is met geen berg munten te kopen.
  const nietTeKoop = WINKEL.VACHTEN.filter((v) => !WINKEL.teKoop(v) && v.prijs !== 0);
  assert.ok(nietTeKoop.length >= 1, "de sterrenvacht hoort niet te koop te zijn");
  for (const v of nietTeKoop) {
    assert.ok(!WINKEL.kanKopen(99999999, v.prijs), `vacht ${v.naam} mag niet te koop zijn`);
  }
  const namen = WINKEL.VACHTEN.map((v) => v.naam);
  assert.strictEqual(new Set(namen).size, namen.length, "vachten horen een eigen naam te hebben");
  for (const v of WINKEL.VACHTEN) {
    if (v.prijs === 0) continue;
    if (v.sprites) continue;  // eigen-sprite-vachten (verjaardag) hoeven geen tint te hebben
    if (v.hoed) continue;     // accessoire-vachten (boswachterspet) zijn geen kleurlaag
    assert.ok(/^\d+,\d+,\d+$/.test(v.kleur), `vacht ${v.naam} heeft geen geldige kleur`);
    assert.ok(v.sterkte > 0 && v.sterkte <= 0.7, `vacht ${v.naam}: sterkte ${v.sterkte} valt buiten de band`);
  }
  for (const s of WINKEL.SPULLEN) {
    assert.ok(s.prijs > 0 && s.titel && s.uitleg, `spul ${s.naam} mist een prijs, titel of uitleg`);
  }
  assert.strictEqual(WINKEL.vindVacht("bestaat-niet").naam, "wild", "een onbekende vacht valt terug op wild");
  assert.strictEqual(WINKEL.vindSpul("bestaat-niet"), null);
});

test("munten komen eerlijk binnen en zijn eerlijk te besteden", () => {
  // Een missie met 10 schatten en 2 sterren levert 20 + 5 + 10 = 35 munten op.
  assert.strictEqual(REGELS.beloning(10, 0, 2), 35);
  // Alles nul valt niet onder nul.
  assert.strictEqual(REGELS.beloning(0, 0, 0), 5);
  assert.strictEqual(REGELS.beloning(-5, -5, -5), 5);
  // De dagelijkse missie verdubbelt.
  assert.strictEqual(REGELS.beloning(10, 0, 2, true), 70);
  // Een baas met grote schatten levert duidelijk meer op.
  assert.ok(REGELS.beloning(15, 15, 3) > REGELS.beloning(15, 0, 3) * 2,
    "grote schatten horen veel meer munten op te leveren");
  assert.ok(WINKEL.kanKopen(30, 30), "precies genoeg is genoeg");
  assert.ok(!WINKEL.kanKopen(29, 30), "te weinig is te weinig");
});

test("de dagelijkse missie is elke dag dezelfde en altijd te spelen", () => {
  assert.strictEqual(REGELS.dagNummer(0), 0);
  assert.strictEqual(REGELS.dagNummer(86400000), 1);
  // Zonder gehaalde missies is er geen dagelijkse missie.
  assert.strictEqual(REGELS.dagMissie(1000, -1, 750), -1);
  // En anders valt hij altijd binnen wat je al gehaald hebt.
  for (const dag of [1, 2, 7, 365, 20000]) {
    for (const hoogste of [0, 1, 24, 100, 749]) {
      const i = REGELS.dagMissie(dag, hoogste, 750);
      assert.ok(i >= 0 && i <= hoogste, `dag ${dag}, hoogste ${hoogste}: missie ${i} valt buiten bereik`);
    }
  }
  // Dezelfde dag geeft dezelfde missie, en over een jaar is het meestal een andere.
  assert.strictEqual(REGELS.dagMissie(20000, 500, 750), REGELS.dagMissie(20000, 500, 750));
  const reeks = new Set();
  for (let d = 0; d < 60; d++) reeks.add(REGELS.dagMissie(d, 500, 750));
  assert.ok(reeks.size >= 20, "de dagelijkse missie hoort echt te wisselen, niet steeds dezelfde");
  // De verdubbeling geldt alleen als je hem vandaag nog niet gehaald hebt.
  assert.strictEqual(REGELS.dagDubbel(20000, 19999), true);
  assert.strictEqual(REGELS.dagDubbel(20000, 20000), false);
});

test("een missie kan bewaard en hervat worden", () => {
  assert.ok(SPEL.includes("function snapschot"), "het spel hoort een missie te kunnen vastleggen");
  assert.ok(SPEL.includes("function hervat"), "het spel hoort een missie te kunnen hervatten");
  assert.ok(SPEL.includes("T.bewaard"), "het spel hoort een bewaarde missie te onthouden");
  assert.ok(SPEL.includes("wisBezig"), "een nieuwe missie hoort het oude werk te wissen");
  for (const fn of ["bezig", "bewaarBezig", "wisBezig", "dagVandaag", "dagGehaald"]) {
    assert.ok(SCHIL.includes(fn + ":"), `de schil hoort ${fn} aan te bieden`);
  }
  assert.ok(SCHIL.includes("tammi.bezig"), "de schil hoort de bezige missie te bewaren");
  assert.ok(SCHIL.includes("tammi.dag"), "de schil hoort te onthouden wanneer de dagelijkse missie gehaald is");
});

test("het spel kan pauzeren en gaat op de achtergrond vanzelf op pauze", () => {
  assert.ok(SPEL.includes("function tekenPauze"), "er hoort een pauzescherm te zijn");
  assert.ok(SPEL.includes("T.gepauzeerd"), "het spel hoort een pauzestand te hebben");
  assert.ok(SPEL.includes("gepauzeerd: false"), "de pauzestand hoort uit te staan bij het begin");
  assert.ok(SPEL.includes("pauze: function"), "het spel hoort de pauze aan te bieden aan de schil");
  assert.ok(SCHIL.includes("visibilitychange"), "op de achtergrond hoort het spel vanzelf te pauzeren");
  assert.ok(SCHIL.includes("hud-pauze"), "er hoort een pauzeknop in de kop te staan");
  assert.ok(PAGINA.includes("hud-pauze"), "de pauzeknop hoort in de pagina te staan");
});

test("het spel gebruikt de kast en de spullen echt", () => {
  assert.ok(SPEL.includes("function tekenKast"), "de kast hoort een eigen scherm te hebben");
  assert.ok(SPEL.includes("vachtBeeld"), "Tammi hoort de gekozen vacht te dragen");
  assert.ok(SPEL.includes("source-atop"), "de vacht hoort als laag over het bont te vallen");
  assert.ok(SPEL.includes("function gebruikSpul"), "spullen horen gebruikt te kunnen worden");
  assert.ok(SPEL.includes("T.voorraad"), "het spel hoort te weten wat je in je zak hebt");
  assert.ok(SPEL.includes("VOORTGANG.beloon"), "een gehaalde missie hoort munten op te leveren");
  assert.ok(!SPEL.includes("localStorage"), "het spel zelf blijft vrij van opslag");
});

test("de schil bewaart munten, vachten en spullen", () => {
  for (const sleutel of ["tammi.munten", "tammi.vacht", "tammi.vachten", "tammi.spullen"]) {
    assert.ok(SCHIL.includes(sleutel), `de schil hoort ${sleutel} te bewaren`);
  }
  for (const fn of ["munten", "beloon", "vacht", "vachten", "voorraad", "koopVacht", "kiesVacht", "koopSpul", "gebruikSpul"]) {
    assert.ok(SCHIL.includes(fn + ":"), `de schil hoort ${fn} aan te bieden`);
  }
});

test("de mastercode TAMMI-ALLES blijft altijd werken", () => {
  // De mastercode is de cadeaucode waarmee je alles in één keer ontgrendelt. Hij
  // mag niet eenmalig zijn: anders zegt de app na het eerste gebruik "al gebruikt"
  // en kun je niets meer ontgrendelen.
  assert.ok(SCHIL.includes('code: "TAMMI-ALLES"'), "TAMMI-ALLES hoort te bestaan");
  assert.ok(/\{ code: "TAMMI-ALLES",\s*soort: "alles"/.test(SCHIL),
    "TAMMI-ALLES hoort de mastercode (soort alles) te zijn");
  assert.ok(SCHIL.includes('gevonden.soort !== "alles"'),
    "de mastercode hoort niet eenmalig te zijn (soort 'alles' uitgezonderd)");
  assert.ok(SCHIL.includes('gevonden.soort !== "munten"'),
    "muntencodes blijven herhaalbaar");
  // En hij hoort ook de verjaardagsvacht mee te geven.
  assert.ok(/\[.*"verjaardag"\s*\]/.test(SCHIL),
    "TAMMI-ALLES hoort ook de verjaardagsvacht te geven");
});

test("het startmenu houdt het rustig: vier knoppen in de balk, de rest achter 'Meer'", () => {
  // De secundaire balk hoort niet vol te staan met twaalf kleine woordjes.
  const balk = SPEL.slice(SPEL.indexOf("function secundairKnoppen"),
                          SPEL.indexOf("function meerKnoppen"));
  const labels = [...balk.matchAll(/label: "([^"]+)"/g)].map((m) => m[1]);
  assert.strictEqual(labels.length, 4, `de balk hoort vier knoppen te hebben, niet ${labels.length}`);
  assert.ok(labels.includes("Meer"), "de balk hoort een 'Meer'-knop te hebben");
  assert.ok(labels.includes("Stats") && labels.includes("Dagboek") && labels.includes("Kaart"),
    "Stats, Dagboek en Kaart horen direct bereikbaar te zijn");
  // En 'Meer' opent een eigen scherm met de rest.
  assert.ok(SPEL.includes("function meerKnoppen") && SPEL.includes("function tekenMeer"),
    "'Meer' hoort een eigen scherm te hebben");
  assert.ok(SPEL.includes('T.stand === "meer"'), "het 'Meer'-scherm hoort in de tekenlus te staan");
  // Elk scherm achter 'Meer' moet ook echt bestaan als stand in de tekenlus.
  const meer = SPEL.slice(SPEL.indexOf("function meerKnoppen"), SPEL.indexOf("function schattenboekKnop"));
  const standen = [...meer.matchAll(/stand: "([a-z]+)"/g)].map((m) => m[1]);
  assert.strictEqual(standen.length, 23, `er horen drieëntwintig schermen achter 'Meer' te zitten, niet ${standen.length}`);
  for (const st of standen) {
    assert.ok(SPEL.includes(`T.stand === "${st}"`), `stand ${st} achter 'Meer' hoort in de tekenlus te staan`);
  }
});

// ---------------------------------------------------------------- ronde 10: de verzamelingen krijgen diepte (v4.2)

test("elk fossiel en elk woord heeft een uitleg, elke vlinder zijn maanden", () => {
  const api = laadExtra();
  assert.strictEqual(Object.keys(api.WOORD_BETEKENIS).length, 40, "veertig woorden met een betekenis");
  for (const w of api.WOORDSTEMPELS) {
    assert.ok(api.woordBetekenis(w).length > 5, `woord ${w} mist een betekenis`);
  }
  assert.strictEqual(Object.keys(api.FOSSIEL_KAART).length, 8, "acht fossielen met een kaartje");
  for (const f of api.FOSSIELEN) {
    assert.ok(api.fossielKaart(f).length > 5, `fossiel ${f} mist een kaartje`);
  }
  for (const v of api.VLINDERS) {
    assert.ok(api.vlinderMaanden(v).length > 3, `vlinder ${v} mist zijn vliegmaanden`);
    assert.ok(api.VLINDER_PERIODE[v] && api.VLINDER_PERIODE[v].length > 0, `vlinder ${v} mist een periode`);
  }
});

test("elke vlinder vliegt in zijn eigen maanden en elk seizoen heeft een vlinder", () => {
  const api = laadExtra();
  // Elk seizoen heeft minstens één vlinder (de maanden per seizoen zoals in het spel).
  const seizoenen = { lente: [2, 3, 4], zomer: [5, 6, 7], herfst: [8, 9, 10], winter: [11, 0, 1] };
  for (const naam in seizoenen) {
    let aantal = 0;
    for (const mnd of seizoenen[naam]) aantal += api.vlindersInMaand(mnd).length;
    assert.ok(aantal >= 1, `in de ${naam} is er geen enkele vlinder te vinden`);
  }
  // Buiten zijn maanden zie je hem niet in de wereld.
  assert.strictEqual(api.vlinderVliegt("citroenvlinder", 4), true, "de citroenvlinder vliegt in mei");
  assert.strictEqual(api.vlinderVliegt("citroenvlinder", 7), false, "de citroenvlinder vliegt niet in juli");
  assert.ok(api.vlinderKort("citroenvlinder").length > 0, "de korte maandaanduiding hoort er te zijn");
});

test("de veren, de eikelbomen en de oude munten worden bewaard", () => {
  const api = laadExtra();
  assert.strictEqual(api.VEREN.length, 6, "zes veren");
  assert.strictEqual(api.EIKELS.length, 8, "acht boomsoorten");
  assert.strictEqual(api.MUNTEN.length, 5, "vijf munten");
  for (const m of api.MUNTEN) assert.ok(m.jaar && m.regel, `munt ${m.naam} mist een jaartal of regel`);
  assert.strictEqual(api.voegVeerToe("uil"), true);
  assert.strictEqual(api.voegVeerToe("uil"), false, "dezelfde veer maar één keer");
  assert.deepStrictEqual(api.veren(), ["uil"]);
  assert.strictEqual(api.voegEikelBoomToe("zomereik"), true);
  assert.deepStrictEqual(api.eikelbomen(), ["zomereik"]);
  assert.strictEqual(api.voegEikelBoomToe("bestaat-niet"), false);
  assert.strictEqual(api.voegOudeMuntToe("duit"), true);
  assert.deepStrictEqual(api.oudeMunten(), ["duit"]);
  assert.strictEqual(api.voegOudeMuntToe("bestaat-niet"), false);
  for (const sleutel of ["tammi.veren", "tammi.eikelbomen", "tammi.oudeMunten"]) {
    assert.ok(EXTRA_BRON.includes(sleutel), `extra.js hoort ${sleutel} te gebruiken`);
  }
});

test("de nieuwe schermen en de uitlegkaartjes staan in spel.js", () => {
  for (const fn of ["tekenOudeKaart", "tekenEikels", "tekenVederkast", "tekenMunten",
    "tekenInfoKaart", "collectieTegels", "toonFossielKaart", "toonVlinderKaart",
    "toonWoordKaart", "toonEikelKaart", "toonVeerKaart", "toonMuntKaart"]) {
    assert.ok(SPEL.includes("function " + fn), `spel.js mist ${fn}`);
  }
  for (const stand of ["oudekaart", "eikels", "veren", "munten"]) {
    assert.ok(SPEL.includes('T.stand === "' + stand + '"'), `de stand ${stand} ontbreekt in spel.js`);
  }
  assert.ok(SPEL.includes("T.infoKaart"), "het uitlegkaartje hoort in het spel te zitten");
  // De vondsten in de wereld tonen hun kaartje meteen.
  assert.ok(SPEL.includes("toonFossielKaart(fNaam)"), "een gevonden fossiel hoort zijn kaartje te tonen");
  assert.ok(SPEL.includes("toonEikelKaart(eikBoomNaam)"), "een gevonden eikel hoort zijn boom te tonen");
  assert.ok(SPEL.includes("toonVeerKaart(VEE.naam)"), "een gevonden veer hoort de vogel te tonen");
  assert.ok(SPEL.includes("toonMuntKaart(OM.naam)"), "een gevonden munt hoort het jaartal te tonen");
});

// ---------------------------------------------------------------- ronde 1: verzamelen, kaarten, uitrusting

function laadExtra() {
  const winkel = new Map();
  const opslag = {
    getItem: (k) => (winkel.has(k) ? winkel.get(k) : null),
    setItem: (k, v) => winkel.set(k, String(v)),
    removeItem: (k) => winkel.delete(k)
  };
  const fn = new Function("window", "localStorage", EXTRA_BRON + "\nreturn window.TammiExtra;");
  return fn({}, opslag);
}

test("extra.js levert de verzamellijsten en de bijbehorende hulpjes", () => {
  const api = laadExtra();
  assert.ok(Array.isArray(api.WOORDSTEMPELS) && api.WOORDSTEMPELS.length === 40, "veertig boswoorden");
  assert.strictEqual(new Set(api.WOORDSTEMPELS).size, 40, "de boswoorden zijn uniek");
  assert.ok(Array.isArray(api.FOSSIELEN) && api.FOSSIELEN.length === 8, "acht fossieltypes");
  assert.strictEqual(new Set(api.FOSSIELEN).size, 8, "de fossieltypes zijn uniek");
  assert.ok(Array.isArray(api.VLINDERS) && api.VLINDERS.length === 8, "acht vlindersoorten");
  assert.strictEqual(new Set(api.VLINDERS).size, 8, "de vlindersoorten zijn uniek");
  assert.ok(Array.isArray(api.NOTITIES) && api.NOTITIES.length === 25, "vijfentwintig notities");
  for (const fn of ["kaartfragmenten", "voegKaartfragmentToe", "geheimeMunten", "voegGeheimeMuntToe",
    "eikels", "voegEikelToe", "woordstempels", "voegWoordstempelToe", "fossielen", "voegFossielToe",
    "vlinders", "voegVlinderToe", "bieb", "voegBiebToe"]) {
    assert.strictEqual(typeof api[fn], "function", `extra.js mist ${fn}`);
  }
});

test("de verzamelingen gebruiken de juiste opslagsleutels", () => {
  for (const sleutel of ["tammi.kaartfragmenten", "tammi.geheimeMunten", "tammi.eikels",
    "tammi.woordstempels", "tammi.fossielen", "tammi.vlinders", "tammi.bieb"]) {
    assert.ok(EXTRA_BRON.includes(sleutel), `extra.js hoort ${sleutel} te gebruiken`);
  }
});

test("de verzamelingen worden bewaard en verhogen nooit vals", () => {
  const api = laadExtra();
  assert.strictEqual(api.voegKaartfragmentToe(3), true);
  assert.strictEqual(api.voegKaartfragmentToe(3), false, "hetzelfde fragment maar één keer");
  assert.deepStrictEqual(api.kaartfragmenten(), [3]);
  assert.strictEqual(api.voegKaartfragmentToe(99), false, "hoofdstuk 99 bestaat niet");
  assert.strictEqual(api.geheimeMunten(), 0);
  api.voegGeheimeMuntToe(); api.voegGeheimeMuntToe();
  assert.strictEqual(api.geheimeMunten(), 2);
  api.voegEikelToe();
  assert.strictEqual(api.eikels(), 1);
  assert.strictEqual(api.voegWoordstempelToe(5), true);
  assert.deepStrictEqual(api.woordstempels(), [5]);
  assert.strictEqual(api.voegFossielToe("ammoniet"), true);
  assert.strictEqual(api.voegFossielToe("bestaat-niet"), false);
  assert.strictEqual(api.fossielen()["ammoniet"], 1);
  assert.strictEqual(api.voegVlinderToe("dagpauwoog"), true);
  assert.deepStrictEqual(api.vlinders(), ["dagpauwoog"]);
  assert.strictEqual(api.voegBiebToe(2), true);
  assert.deepStrictEqual(api.bieb(), [2]);
});

test("het spel bouwt de nieuwe schermen, de kaart en de verzamelplekken", () => {
  for (const fn of ["tekenKaart", "tekenSterrenkaart", "tekenAgenda", "tekenBieb", "tekenFossielen", "tekenVlinders"]) {
    assert.ok(SPEL.includes("function " + fn), `spel.js mist ${fn}`);
  }
  for (const stand of ["kaart", "sterrenkaart", "agenda", "bieb", "fossielen", "vlinders"]) {
    assert.ok(SPEL.includes('T.stand === "' + stand + '"'), `de stand ${stand} ontbreekt in spel.js`);
  }
  assert.ok(SPEL.includes("T.munt"), "de geheime munt hoort in het spel te zitten");
  assert.ok(SPEL.includes("T.eikel"), "de mysterieuze eikel hoort in het spel te zitten");
  assert.ok(SPEL.includes("T.vlinders"), "de vlinders horen in het spel te zitten");
  assert.ok(SPEL.includes("T.ruine"), "de vergeten ruïne hoort in het spel te zitten");
  assert.ok(SPEL.includes("voegKaartfragmentToe"), "een gehaalde missie hoort kaartfragmenten bij te houden");
  assert.ok(SPEL.includes("voegWoordstempelToe"), "missies horen woordstempels bij te houden");
  assert.ok(SPEL.includes("voegFossielToe"), "graven hoort fossielen op te leveren");
  assert.ok(SPEL.includes("voegBiebToe"), "weetjes horen in de bibliotheek te komen");
  assert.ok(SPEL.includes("tekenKaartOverlay"), "de kaartvergroting hoort er te zijn");
  assert.ok(SPEL.includes("kaartKnopGeraakt"), "de kaart-knop hoort te werken");
  assert.ok(SPEL.includes("T.kaartOpen"), "de kaartvergroting hoort open en dicht te kunnen");
  assert.ok(SPEL.includes("500") || SPEL.includes("? 20 : 12"), "de zaklamp hoort de kaars langer te laten branden");
});

test("de kaartfragmenten komen elke twintigste missie, de woorden elke vijfentwintigste", () => {
  assert.ok(SPEL.includes("(T.mi + 1) % 20"), "kaartfragmenten horen bij elke twintigste missie");
  assert.ok(SPEL.includes("(T.mi + 1) % 25"), "woordstempels horen bij elke vijfentwintigste missie");
  assert.ok(SPEL.includes("% 30"), "de vergeten ruïne hoort bij elke dertigste missie");
  assert.ok(SPEL.includes("1 / 12"), "de geheime munt hoort zeldzaam te zijn");
  assert.ok(SPEL.includes("1 / 15"), "de mysterieuze eikel hoort zeldzaam te zijn");
  assert.ok(SPEL.includes("1 / 8"), "de vlinders horen zeldzaam te zijn");
  assert.ok(SPEL.includes("1 / 10"), "fossielen horen bij het graven zeldzaam te zijn");
});

test("de uitrusting zit in de winkel en werkt passief", () => {
  const pet = WINKEL.VACHTEN.find((v) => v.naam === "pet");
  assert.ok(pet, "de boswachterspet hoort in de kast te staan");
  assert.strictEqual(pet.prijs, 600, "de boswachterspet hoort 600 munten te kosten");
  assert.strictEqual(pet.hoed, true, "de boswachterspet hoort als hoed gemarkeerd te zijn");
  const nodig = { regenpakje: 350, zwemvest: 400, sneeuwtasje: 300, spoorhond: 800, zaklamp: 500 };
  for (const naam of Object.keys(nodig)) {
    const sp = WINKEL.vindSpul(naam);
    assert.ok(sp, `spul ${naam} hoort in de winkel te staan`);
    assert.strictEqual(sp.prijs, nodig[naam], `spul ${naam} hoort ${nodig[naam]} munten te kosten`);
    assert.strictEqual(sp.passief, true, `spul ${naam} hoort passief te zijn`);
  }
  assert.ok(SPEL.includes("T.voorraad.spoorhond"), "de spoorhond hoort de geur te rekken");
  assert.ok(SPEL.includes('spulWaardeVan("spoorhond")') && SPEL.includes("420 * f"),
    "de spoorhond hoort de reikwijdte op zijn niveau te rekken (40/55/70 procent)");
  assert.ok(SPEL.includes("T.voorraad.zwemvest"), "het zwemvest hoort zwaar terrein op te heffen");
  assert.ok(SPEL.includes("T.voorraad.regenpakje"), "het regenpakje hoort sneller te maken in de regen");
  assert.ok(SPEL.includes("T.voorraad.sneeuwtasje"), "het sneeuwtasje hoort in de sneeuw te werken");
  assert.ok(SPEL.includes("T.voorraad.zaklamp"), "de zaklamp hoort de kaars langer te laten branden");
  assert.ok(SPEL.includes("vachtObj.hoed"), "spel.js hoort de pet op Tammi te tekenen");
});

test("de bril is een keuzelijst met vier soorten", () => {
  const INST = fs.readFileSync(path.join(WORTEL, "instellingen.js"), "utf8");
  for (const b of ["geen", "zonnebril", "leesbril", "gekleurde"]) {
    assert.ok(INST.includes(b), `instellingen.js mist de bril "${b}"`);
  }
  assert.ok(INST.includes("brilSoort"), "instellingen.js hoort brilSoort te kennen");
  assert.ok(SPEL.includes("brilSoort"), "spel.js hoort de brilsoort te gebruiken");
  assert.ok(PAGINA.includes('id="inst-bril"'), "de pagina hoort een bril-keuze te hebben");
  assert.ok(/<select id="inst-bril">/.test(PAGINA), "de bril hoort een keuzelijst te zijn");
});

// ---------------------------------------------------------------- ronde 2: spelmechanieken

test("het weer wisselt per dag maar staat vast", () => {
  assert.ok(REGELS.dagWeer, "voortgang.js hoort het dag-weer te kennen");
  assert.deepStrictEqual(REGELS.WEER, ["droog", "regen", "mist", "sneeuw", "wind"]);
  const gezien = new Set();
  for (let d = 0; d < 400; d++) {
    const w = REGELS.dagWeer(d);
    assert.ok(REGELS.WEER.includes(w), `dag ${d}: onbekend weer ${w}`);
    assert.strictEqual(REGELS.dagWeer(d), w, `dag ${d}: het weer hoort vast te staan`);
    gezien.add(w);
  }
  assert.strictEqual(gezien.size, 5, "alle vijf weersoorten horen voor te komen");
  assert.ok(SPEL.includes("dagWeerNu"), "het spel hoort het dag-weer te gebruiken");
  assert.ok(SPEL.includes("T.dagWeer"), "het spel hoort het weer te onthouden");
});

test("de diep-bos-zone geeft dubbel punten", () => {
  assert.ok(SPEL.includes("function inDiep"), "de diep-bos-zone hoort er te zijn");
  assert.ok(SPEL.includes("T.diep"), "het spel hoort de zone te onthouden");
  assert.ok(SPEL.includes("tekenDiepZone"), "de zone hoort getekend te worden");
  assert.ok(/inDiep\(doel\.x, doel\.y\)\) punten \*= 2/.test(SPEL), "schatten in de zone horen dubbel te tellen");
});

test("de honger loopt op en bessen stillen hem", () => {
  assert.ok(SPEL.includes("T.honger"), "het spel hoort de honger te kennen");
  assert.ok(SPEL.includes("T.bessen"), "er horen bessenstruiken te zijn");
  assert.ok(SPEL.includes("T.honger > 70"), "boven zeventig hoort Tammi langzamer te lopen");
  assert.ok(SPEL.includes("vaart *= 0.85"), "de honger hoort vijftien procent langzamer te maken");
  assert.ok(SPEL.includes("Honger"), "de hongerbalk hoort in de HUD te staan");
});

test("de rookbom-tegenstander verschijnt in de laatste tien hoofdstukken", () => {
  assert.ok(SPEL.includes("T.das"), "de das hoort in het spel te zitten");
  assert.ok(SPEL.includes("T.rook"), "de rook hoort in het spel te zitten");
  assert.ok(SPEL.includes("HOOFDSTUKKEN.length - 10"), "de das hoort alleen in de laatste tien hoofdstukken");
  assert.ok(SPEL.includes("worpen < 3"), "de das hoort na drie worpen te verdwijnen");
});

test("elke achtste baas is een doolhof", () => {
  const { MISSIES } = leesMissies();
  MISSIES.forEach((m, i) => {
    const hoort = m.baas && (m.hoofdstuk % 8) === 7;
    assert.strictEqual(!!m.labyrint, hoort, `missie ${i + 1}: de doolhofvlag klopt niet`);
  });
  const doolhoven = MISSIES.filter((m) => m.labyrint);
  assert.ok(doolhoven.length >= 1, "er horen doolhofmissies te zijn");
  assert.strictEqual(doolhoven[0].hoofdstuk, 7, "de eerste doolhof hoort hoofdstuk 8 te zijn");
  assert.ok(SPEL.includes("maakLabyrint"), "het spel hoort het doolhof te bouwen");
  assert.ok(SPEL.includes("T.muren"), "de hagen horen bijgehouden te worden");
  assert.ok(SPEL.includes("tekenHagen"), "de hagen horen getekend te worden");
  assert.ok(SPEL.includes("muurVrij"), "Tammi hoort niet door de hagen te kunnen");
});

test("de regenboogbel geeft twintig seconden dubbele punten", () => {
  assert.ok(SPEL.includes("T.bel"), "de bel hoort in het spel te zitten");
  assert.ok(SPEL.includes("T.dubbelTimer = 20"), "de bel hoort twintig seconden dubbele punten te geven");
  assert.ok(SPEL.includes("1 / 10"), "de bel hoort zeldzaam te zijn");
  assert.ok(/T\.dubbelTimer > 0\) punten \*= 2/.test(SPEL), "de dubbele punten horen echt te tellen");
});

test("het trainingsschema kent zeven dagen en wordt bewaard", () => {
  const api = laadExtra();
  assert.ok(Array.isArray(api.TRAINING) && api.TRAINING.length === 7, "zeven trainingsdagen");
  for (const d of api.TRAINING) assert.ok(d.dag && d.oefening, "elke dag hoort een oefening te hebben");
  assert.strictEqual(api.trainingDezeWeek(), 0, "een verse week begint op nul");
  assert.strictEqual(api.trainingVinkje(2), true, "een vinkje zetten lukt");
  assert.strictEqual(api.trainingVinkje(2), false, "twee keer dezelfde dag telt maar één keer");
  assert.strictEqual(api.trainingDezeWeek(), 1, "één dag gedaan is één van zeven");
  assert.strictEqual(api.trainingGehaald(2), true);
  assert.ok(EXTRA_BRON.includes("tammi.training"), "het schema hoort onder tammi.training te staan");
  assert.ok(SPEL.includes("tekenTraining"), "het spel hoort het trainingsscherm te tekenen");
  assert.ok(SPEL.includes('T.stand === "training"'), "het trainingsscherm hoort een eigen stand te hebben");
});

test("de uitgebreide proef: alle formaten, alle teksten, tikken en gegevens", () => {
  // Deze proef is zwaar: hij tekent alle schermen op tien formaten, gooit er elke
  // verhaaltekst, brief, elk weetje en elke notitie door, tikt op een raster over
  // elk scherm en probeert lege en beschadigde opslag uit.
  const { execFileSync } = require("node:child_process");
  const uit = execFileSync(process.execPath,
    [path.join(WORTEL, "tools", "proef-uitgebreid.js")], { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
  assert.ok(uit.includes("Alles in orde"), "de uitgebreide proef meldt een probleem:\n" + uit);
});

test("de indeling van elk scherm klopt op elk schermformaat", () => {
  // Deze proef tekent alle eenentwintig schermen op zes schermformaten en kijkt of
  // er tekst over tekst valt, of tekst van het scherm loopt, en of de knoppen van
  // het startscherm de balk of de onderregel van de kop raken.
  const { execFileSync } = require("node:child_process");
  const uit = execFileSync(process.execPath,
    [path.join(WORTEL, "tools", "controleer-indeling.js")], { encoding: "utf8" });
  assert.ok(uit.includes("Alles in orde"), "de indelingcontrole meldt een probleem:\n" + uit);
});

test("de medaillemuur gaat over bladzijden met grotere medailles", () => {
  // Tom vroeg de medailles over meer bladzijden te verdelen en groter te maken.
  assert.ok(SPEL.includes("MEDAILLES_PER_PAGINA"), "het aantal medailles per bladzijde hoort vast te liggen");
  assert.ok(SPEL.includes("function medaillePaginas"), "er hoort een berekening van het aantal bladzijden te zijn");
  assert.ok(SPEL.includes("function medaillePaginaKnoppen"), "er horen bladzijdeknoppen te zijn");
  assert.ok(SPEL.includes("T.medaillePagina"), "de gekozen bladzijde hoort bewaard te worden");
  // De bladzijdeknoppen en de pijltjestoetsen horen te werken.
  assert.ok(SPEL.includes("T.medaillePagina - 1") && SPEL.includes("T.medaillePagina + 1"),
    "vooruit en terug horen allebei te kunnen");
  assert.ok(SPEL.includes('k === "arrowleft"') && SPEL.includes('k === "arrowright"'),
    "de pijltjestoetsen horen te bladeren");
  // En de medaille is groter dan de oude bovengrens van 22 punten.
  assert.ok(!/Math\.min\(t\.b \* 0\.30, t\.h \* 0\.26, 22\)/.test(SPEL),
    "de oude, te kleine maat hoort weg te zijn");
  const maatRegel = /var maat = Math\.min\(t\.b \* 0\.34, Math\.max\(9, \(t\.h - tekstH - 12\) \/ 2\), 40\)/;
  assert.ok(maatRegel.test(SPEL),
    "de medaille hoort groter getekend te worden, met een bovengrens van 40");
  // De uitleg loopt bij deze tegelbreedte niet op één regel en hoort dus gewikkeld
  // te worden, anders loopt hij in de buurtegel.
  assert.ok(SPEL.includes("wikkelRegels(m.uitleg"), "de uitleg van een medaille hoort gewikkeld te worden");
  // Twaalf per bladzijde: drie kolommen van vier.
  assert.ok(/MEDAILLES_PER_PAGINA = 12/.test(SPEL), "er horen twaalf medailles per bladzijde te zijn");
  // En bij het openen begin je op de eerste bladzijde.
  assert.ok(SPEL.includes('T.medaillePagina = 0; T.stand = "medailles"'),
    "bij het openen hoort de eerste bladzijde te staan");
});

test("een fout in het tekenen mag de tekenlus niet stilzetten", () => {
  // Zonder vangnet stopt de lus voorgoed zodra er één fout optreedt: het doek
  // blijft leeg en er komt nooit meer een beeld. Dat is precies wat er gebeurde
  // toen de bosbodem ontbrak.
  const lus = SPEL.slice(SPEL.indexOf("function stap("), SPEL.indexOf("var stappen = 0;"));
  assert.ok(/try \{/.test(lus) && /\} catch /.test(lus),
    "de tekenlus hoort het tekenen in een try/catch te zetten");
  const naVangnet = lus.slice(lus.indexOf("} catch"));
  assert.ok(naVangnet.includes("requestAnimationFrame(stap)"),
    "het plannen van het volgende beeld hoort buiten het vangnet te staan");
  assert.ok(SPEL.includes("if (T.bodem) s.drawImage(T.bodem, 0, 0)"),
    "de bosbodem hoort alleen getekend te worden als hij bestaat");
});

test("de mini-spelletjes zijn eruit gehaald, de natuur is er nog", () => {
  // Op verzoek van Tom zijn de vier mini-spelletjes verwijderd. Ze mogen nergens
  // meer opduiken: geen scherm, geen functie, geen ingang in het menu.
  for (const weg of ["tekenVeer", "tekenTouw", "tekenWortel", "tekenSterrenspel",
                     "spel_veer", "spel_touw", "spel_wortel", "spel_sterren",
                     "SPELLETJES", "startSpel", "spelBeloon", "spelKnoppen"]) {
    assert.ok(!SPEL.includes(weg), `de mini-spelletjes horen weg te zijn, maar ${weg} staat nog in spel.js`);
  }
  // En ze horen ook niet meer in de balk van het startscherm te staan.
  assert.ok(!SPEL.includes('"Spellen"') && !SPEL.includes('"Spelletjes"'),
    "de knop naar de spelletjes hoort uit de balk te zijn");
  // De natuur is gebleven.
  for (const term of ["T.bladeren", "T.pluisjes", "T.kevers", "T.vogel"]) {
    assert.ok(SPEL.includes(term), `de natuur mist ${term}`);
  }
});

// ---------------------------------------------------------------- ronde 3: verhaal en beloningen

test("extra.js levert de verhaallijnen, seizoenen en beloningshulpjes", () => {
  const api = laadExtra();
  assert.ok(Array.isArray(api.VERHALEN) && api.VERHALEN.length >= 11, "er horen minstens elf verhaallijnen te zijn");
  for (const v of api.VERHALEN) {
    assert.ok(v.naam && v.sleutel, "elk verhaal hoort een naam en een opslagsleutel te hebben");
    assert.ok(v.sleutel.startsWith("tammi.verhaal."), `verhaal ${v.naam} hoort onder tammi.verhaal. te vallen`);
    assert.ok(Array.isArray(v.scenes) && v.scenes.length >= 3, `verhaal ${v.naam} heeft te weinig scenes`);
    let vorige = 0;
    for (const s of v.scenes) {
      assert.ok(typeof s.n === "number" && s.n > 0, `verhaal ${v.naam}: scene zonder missienummer`);
      assert.ok(typeof s.tekst === "string" && s.tekst.length > 15, `verhaal ${v.naam}: scene zonder tekst`);
      assert.ok(s.n > vorige, `verhaal ${v.naam}: de missienummers lopen niet op`);
      vorige = s.n;
    }
  }
  assert.ok(api.VERHALEN.some((v) => v.dromerig), "Tammi's droom hoort een droomverhaal te zijn");
  assert.strictEqual(api.EINDE_ZINNEN.length, 50, "er horen vijftig afsluitzinnen te zijn, een per hoofdstuk");
  assert.deepStrictEqual(api.SEIZOENEN, ["lente", "zomer", "herfst", "winter"]);
  for (const fn of ["verhaalVoor", "verhaalGezien", "markeerVerhaalGezien", "tweedelingVoor",
    "tweedeling", "zetTweedeling", "ontgrendelVerhaal", "geboorteVandaag", "bosboomStadium",
    "voegBosboomPunten", "records", "werkRecordsBij", "seizoenVan", "seizoenNu"]) {
    assert.strictEqual(typeof api[fn], "function", `extra.js mist ${fn}`);
  }
});

test("de seizoenen hangen aan de maand", () => {
  const api = laadExtra();
  assert.strictEqual(api.seizoenVan(2), "lente");
  assert.strictEqual(api.seizoenVan(3), "lente");
  assert.strictEqual(api.seizoenVan(6), "zomer");
  assert.strictEqual(api.seizoenVan(9), "herfst");
  assert.strictEqual(api.seizoenVan(0), "winter");
  assert.strictEqual(api.seizoenVan(11), "winter");
  // Elke maand valt in precies één seizoen.
  const gezien = new Set();
  for (let m = 0; m < 12; m++) gezien.add(api.seizoenVan(m));
  assert.strictEqual(gezien.size, 4, "alle vier seizoenen horen voor te komen");
});

test("verhaalscenes komen vrij bij hun missie en maar één keer", () => {
  const api = laadExtra();
  // Ver voor de eerste grens: niets.
  assert.strictEqual(api.verhaalVoor(50).length, 0);
  // Missie 100 (index 99): de kikkerprins begint.
  const eerste = api.verhaalVoor(99);
  assert.ok(eerste.some((s) => s.titel === "De kikkerprins"), "na missie 100 hoort de kikkerprins te beginnen");
  assert.ok(eerste.every((s) => s.tekst && s.seizoen), "elke scene hoort tekst en een seizoen te hebben");
  // Dezelfde missie nog eens: de kikkerprins is nu gezien.
  const tweede = api.verhaalVoor(99);
  assert.ok(!tweede.some((s) => s.titel === "De kikkerprins"), "een scene hoort maar één keer te komen");
  // De droomscène is gemarkeerd als droom.
  const droom = api.verhaalVoor(1199).find((s) => s.titel === "Tammi's droom");
  assert.ok(droom, "de droom hoort vrij te komen");
  assert.strictEqual(droom.soort, "droom", "een droomscène hoort als droom gemarkeerd te zijn");
});

test("de tweedeling-keuze verandert het latere verhaal", () => {
  const api = laadExtra();
  // Op missie 700 moet er gekozen worden (de vos). Er kan ook al een eerdere
  // keuze openstaan (de eekhoorn op missie 500), dus we zoeken het vos-moment.
  const k = api.tweedelingVoor(699);
  const vos = k.find((m) => m.opties.some((o) => o.sleutel === "help"));
  assert.ok(vos, "op missie 700 hoort het keuzemoment over de vos te zitten");
  assert.ok(vos.opties.length === 2, "een keuze hoort twee opties te hebben");
  // Kies 'help de vos'.
  api.zetTweedeling(0, "help");
  assert.strictEqual(api.tweedeling()["0"], "help");
  // Nu hetzelfde moment nog eens: niet meer aan de beurt.
  assert.ok(!api.tweedelingVoor(699).some((m) => m.opties.some((o) => o.sleutel === "help")),
    "een gekozen moment hoort niet terug te komen");
  // Kies het tweede moment en kijk of het latere verhaal de keuze gebruikt.
  api.zetTweedeling(1, "vertrouw");
  // Elke aanroep levert één stuk per verhaal; de scene op missie 1400 is het derde.
  api.verhaalVoor(1399); // stuk 1 (missie 1200)
  api.verhaalVoor(1399); // stuk 2 (missie 1300)
  const derde = api.verhaalVoor(1399);
  const sjach = derde.find((s) => s.titel === "De slechterik onthult zich");
  assert.ok(sjach, "de scene na de keuze hoort te komen");
  assert.ok(/hield woord/.test(sjach.tekst), "de keuze 'vertrouw' hoort in de latere scene te klinken");
});

test("de brief-code ontgrendelt alle verhalen en brieven", () => {
  const api = laadExtra();
  assert.strictEqual(api.verhaalVoor(1999).length > 0, true, "er zijn nog scenes te lezen");
  api.ontgrendelVerhaal();
  assert.strictEqual(api.verhaalVoor(1999).length, 0, "na de code is alles gezien");
});

test("de geboortedag valt op drie februari en op je eigen datum", () => {
  const api = laadExtra();
  const feb3 = new Date(2027, 1, 3, 12, 0, 0).getTime();
  const feb4 = new Date(2027, 1, 4, 12, 0, 0).getTime();
  assert.strictEqual(api.geboorteVandaag(feb3, ""), true, "3 februari is Tammi's verjaardag");
  assert.strictEqual(api.geboorteVandaag(feb4, ""), false, "4 februari is geen verjaardag");
  assert.strictEqual(api.geboorteVandaag(feb4, "04-02"), true, "je eigen verjaardag uit de instellingen telt ook");
});

test("het boompje voor het bos groeit per vijfhonderd punten", () => {
  const api = laadExtra();
  assert.strictEqual(api.bosboomStadium(), 0, "een nieuw spel begint met een kiemplantje");
  api.voegBosboomPunten(499);
  assert.strictEqual(api.bosboomStadium(), 0, "onder de vijfhonderd punten groeit er nog niets");
  api.voegBosboomPunten(1);
  assert.strictEqual(api.bosboomStadium(), 1, "bij vijfhonderd punten komt het eerste stadium");
  api.voegBosboomPunten(5000);
  assert.strictEqual(api.bosboomStadium(), 5, "het boompje groeit tot maximaal vijf stadia");
});

test("de persoonlijke records worden eerlijk bijgewerkt", () => {
  const api = laadExtra();
  assert.strictEqual(api.records().hoogsteScore, 0);
  api.werkRecordsBij(5, 900, 40, 8);
  let r = api.records();
  assert.strictEqual(r.hoogsteScore, 900);
  assert.strictEqual(r.hoogsteMissie, 5);
  assert.strictEqual(r.snelsteSeconden, 40);
  assert.strictEqual(r.meesteSchatten, 8);
  // Een slechtere ronde verandert niets, een betere wel.
  api.werkRecordsBij(6, 500, 50, 3);
  assert.strictEqual(api.records().hoogsteScore, 900, "een lagere score haalt het record niet");
  api.werkRecordsBij(7, 1200, 25, 12);
  r = api.records();
  assert.strictEqual(r.hoogsteScore, 1200);
  assert.strictEqual(r.snelsteSeconden, 25, "de snelste missie hoort bijgewerkt te worden");
  assert.strictEqual(r.meesteSchatten, 12);
});

test("de medaillemuur heeft vier seizoensbadges", () => {
  const namen = REGELS.MEDAILLES.map((m) => m.naam);
  for (const b of ["badge-lente", "badge-zomer", "badge-herfst", "badge-winter"]) {
    assert.ok(namen.includes(b), `de medaillemuur mist ${b}`);
  }
  // Zonder seizoensteller valt de badge niet; met vijftig missies wel.
  const zonder = REGELS.medailles({ aantal: 2000, missies: 2000 }, []);
  assert.ok(!zonder.find((m) => m.naam === "badge-lente").gehaald, "zonder seizoensteller valt de badge niet");
  const met = REGELS.medailles({ aantal: 2000, seizoen: { lente: 50, zomer: 0, herfst: 0, winter: 0 } }, []);
  assert.ok(met.find((m) => m.naam === "badge-lente").gehaald, "vijftig lentemissies horen de lentebadge te geven");
  assert.ok(!met.find((m) => m.naam === "badge-zomer").gehaald, "zonder zomermissies valt de zomerbadge niet");
});

test("het spel bouwt het verhaal, de records en het certificaat", () => {
  for (const fn of ["tekenVerhaalPopup", "tekenHoofdstukEinde", "tekenRecords",
    "tekenCertificaat", "tekenReeksTrofee", "tekenBostboom", "bewaarCertificaat",
    "kiesTweedeling", "tweedelingKnopA", "certificaatOpslaanKnop"]) {
    assert.ok(SPEL.includes("function " + fn), `spel.js mist ${fn}`);
  }
  for (const stand of ["records", "certificaat"]) {
    assert.ok(SPEL.includes('T.stand === "' + stand + '"'), `de stand ${stand} ontbreekt in spel.js`);
  }
  assert.ok(SPEL.includes("verhaalVoor"), "het spel hoort de verhaalscenes op te halen");
  assert.ok(SPEL.includes("tweedelingVoor"), "het spel hoort de keuzemomenten op te halen");
  assert.ok(SPEL.includes("T.verhaalWacht"), "de wachtrij met verhaalpopups hoort in het spel te zitten");
  assert.ok(SPEL.includes("werkRecordsBij"), "een gehaalde missie hoort de records bij te werken");
  assert.ok(SPEL.includes("voegBosboomPunten"), "een gehaalde missie hoort het boompje te laten groeien");
  assert.ok(SPEL.includes("doek.toDataURL"), "het certificaat hoort als afbeelding opgeslagen te kunnen worden");
  assert.ok(SPEL.includes("reeksTrofee"), "de reekstrofee hoort in het spel te zitten");
});

test("de schil kent de brief-code, de seizoenen en de speelouderdom", () => {
  assert.ok(SCHIL.includes('code: "TAMMI-VERHAAL"'), "de code TAMMI-VERHAAL hoort te bestaan");
  assert.ok(SCHIL.includes("ontgrendelVerhaal"), "de schil hoort de verhalen te ontgrendelen");
  assert.ok(SCHIL.includes("tammi.seizoenmissies"), "de schil hoort de seizoensmissies te bewaren");
  assert.ok(SCHIL.includes("tammi.eersteKeer"), "de schil hoort sinds wanneer je speelt te bewaren");
  assert.ok(SCHIL.includes("speeldagen"), "de schil hoort het aantal speeldagen te kennen");
  assert.ok(SCHIL.includes("seizoen:"), "de stand hoort het seizoen mee te geven aan de medaillemuur");
  assert.ok(SCHIL.includes("geboorteVandaag"), "de schil hoort het verjaardagscadeau te kennen");
});

test("de HUD laat de auto-opslaanstand zien", () => {
  assert.ok(SPEL.includes("bewaardKort"), "het spel hoort de bewaard-stand bij te houden");
  assert.ok(SPEL.includes('tekst("bewaard"'), "de HUD hoort het woord bewaard te tonen");
  assert.ok(SCHIL.includes("spel.bewaard"), "de schil hoort de bewaard-stand te melden na het opslaan");
});

// ---------------------------------------------------------------- ronde 4: modi, seizoenen en verzamelingen

const INST_BRON = fs.readFileSync(path.join(WORTEL, "instellingen.js"), "utf8");
const GELUID_BRON = fs.readFileSync(path.join(WORTEL, "geluid.js"), "utf8");

test("rustige modus: de klok loopt mee maar de missie gaat nooit af", () => {
  assert.ok(INST_BRON.includes("rustigSpelen"), "instellingen.js hoort rustigSpelen te kennen");
  assert.ok(INST_BRON.includes("tammi.rustig-spelen"), "de instelling hoort onder tammi.rustig-spelen te staan");
  assert.ok(PAGINA.includes('id="inst-rustig-spelen"'), "de pagina hoort een rustig-spelen-schakelaar te hebben");
  assert.ok(SPEL.includes("function rustigModus"), "spel.js hoort de rustige modus te lezen");
  assert.ok(SPEL.includes("T.rustig = rustigModus()"), "een missie hoort de rustige modus te zetten");
  assert.ok(SPEL.includes("if (!T.rustig)"), "de tijd mag in rustige modus niet afgaan");
  assert.ok(SPEL.includes('T.rustig ? "rustig"'), "de HUD hoort rustig te tonen in plaats van de tijd");
});

test("donkere modus: donkere wereld met een lichtcirkel rond Tammi", () => {
  assert.ok(INST_BRON.includes("donkerSpel"), "instellingen.js hoort donkerSpel te kennen");
  assert.ok(INST_BRON.includes("tammi.donker-spel"), "de instelling hoort onder tammi.donker-spel te staan");
  assert.ok(PAGINA.includes('id="inst-donker"'), "de pagina hoort een donker-spel-schakelaar te hebben");
  assert.ok(SPEL.includes("function donkerModus"), "spel.js hoort de donkere modus te lezen");
  assert.ok(SPEL.includes("function tekenDonker"), "spel.js hoort de donkere wereld te tekenen");
  assert.ok(SPEL.includes("donkerModus()) tekenDonker"), "de donkere wereld hoort echt getekend te worden");
  assert.ok(SPEL.includes("T.voorraad.zaklamp"), "de zaklamp hoort de lichtcirkel te vergroten");
});

test("de eindbaas is een schaduwwolf met drie fases en een eigen medaille", () => {
  assert.ok(SPEL.includes("function tekenEindbaasWolf"), "spel.js hoort de schaduwwolf te tekenen");
  assert.ok(SPEL.includes("function startEindbaas"), "spel.js hoort de eindbaasmissie te starten");
  assert.ok(SPEL.includes("function eindbaasToegankelijk"), "de eindbaas hoort pas na alle missies bereikbaar te zijn");
  assert.ok(SPEL.includes("T.eindbaasActief"), "het spel hoort de eindbaasstand bij te houden");
  assert.ok(SPEL.includes("markeerEindbaas"), "de eindbaas hoort onthouden te worden");
  assert.ok(SPEL.includes("T.eindbaasWin"), "er hoort een aparte eindbaasoverwinning te zijn");
  assert.ok(REGELS.MEDAILLES.some((m) => m.naam === "eindbaas-verslagen"), "er hoort een medaille Eindbaas verslagen te zijn");
});

test("Tammi's huis toont bed, kast en vondsten met uitrusten", () => {
  assert.ok(SPEL.includes("function tekenThuis"), "spel.js hoort Tammi's huis te tekenen");
  assert.ok(SPEL.includes('T.stand === "thuis"'), "het huis hoort een eigen stand te hebben");
  assert.ok(SPEL.includes("thuisUitrustenKnop"), "er hoort een uitrusten-knop te zijn");
  assert.ok(SPEL.includes("Uitrusten"), "de knop hoort Uitrusten te heten");
  assert.ok(EXTRA_BRON.includes("uitgerustVandaag"), "extra.js hoort het uitrusten per dag bij te houden");
  assert.ok(EXTRA_BRON.includes("tammi.uitgerust"), "het uitrusten hoort onder tammi.uitgerust te staan");
  const api = laadExtra();
  assert.strictEqual(api.uitgerustVandaag(0), false, "een verse dag is nog niet uitgerust");
  api.markeerUitgerust(0);
  assert.strictEqual(api.uitgerustVandaag(0), true, "na uitrusten is de dag gemarkeerd");
  assert.strictEqual(api.uitgerustVandaag(86400000), false, "de volgende dag begint weer schoon");
});

test("de bos-tuin groeit per dag een stap en wordt bewaard", () => {
  assert.ok(SPEL.includes("function tekenTuin"), "spel.js hoort de tuin te tekenen");
  assert.ok(SPEL.includes('T.stand === "tuin"'), "de tuin hoort een eigen stand te hebben");
  assert.ok(EXTRA_BRON.includes("tammi.tuin"), "de tuin hoort onder tammi.tuin te staan");
  const api = laadExtra();
  assert.deepStrictEqual(api.TUIN_STADIA, ["zaadje", "spruit", "plant", "boom", "grote boom"], "vijf groeistadia");
  const dag0 = 100 * 86400000;
  assert.strictEqual(api.plantZet("eikel", dag0), true, "een eikel planten lukt");
  assert.strictEqual(api.plantZet("bes", dag0), false, "maar één plant per dag");
  assert.strictEqual(api.plantZet("bestaat-niet", dag0), false, "een onbekende soort wordt niet geplant");
  assert.strictEqual(api.tuinMetStadium(dag0)[0].stap, 0, "op de dag van planten is het een zaadje");
  assert.strictEqual(api.tuinMetStadium(dag0 + 2 * 86400000)[0].stap, 2, "na twee dagen is het een plant");
  assert.strictEqual(api.tuinMetStadium(dag0 + 9 * 86400000)[0].stap, 4, "hij groeit nooit voorbij de grote boom");
  assert.strictEqual(api.plantZet("zaadje", dag0 + 86400000), true, "een nieuwe dag mag weer planten");
});

test("de printbare kleurplaten worden met paden getekend en opgeslagen als PNG", () => {
  assert.ok(SPEL.includes("function tekenKleurplaten"), "spel.js hoort de kleurplaten te tekenen");
  assert.ok(SPEL.includes("function tekenKleurplaat"), "spel.js hoort de losse platen te tekenen");
  assert.ok(SPEL.includes('T.stand === "kleurplaten"'), "de kleurplaten horen een eigen stand te hebben");
  assert.ok(SPEL.includes("function bewaarKleurplaat"), "de plaat hoort opgeslagen te kunnen worden");
  assert.ok(SPEL.includes("doek.toDataURL"), "opslaan hoort via doek.toDataURL te gaan");
  assert.ok(/\ba\.download\b/.test(SPEL), "de download hoort via een a-tag met download te gaan");
  const k = SPEL.slice(SPEL.indexOf("function kleurKeuzeKnoppen"), SPEL.indexOf("function kleurOpslaanKnop"));
  assert.ok(/namen\s*=\s*\[/.test(k), "er hoort een lijst met plaatnamen te zijn");
});

test("de verjaardagsmodus viert feest op drie februari en op je eigen dag", () => {
  const api = laadExtra();
  assert.strictEqual(api.verjaardagsmodus(new Date(2027, 1, 3).getTime(), ""), true, "3 februari is feest");
  assert.strictEqual(api.verjaardagsmodus(new Date(2027, 1, 4).getTime(), ""), false, "4 februari is geen feest");
  assert.strictEqual(api.verjaardagsmodus(new Date(2027, 5, 1).getTime(), "01-06"), true, "je eigen datum telt ook");
  assert.ok(SPEL.includes("function feestNu"), "spel.js hoort de feestmodus te kennen");
  assert.ok(SPEL.includes("T.feest"), "een missie hoort de feestmodus te zetten");
  // De feestregel staat sinds de opruiming in de onderregel van de kop, niet meer
  // als losse tekst over de knoppen heen.
  assert.ok(SPEL.includes("er is iets te vieren!"), "het menu hoort de feestregel te tonen");
  assert.ok(SPEL.includes("tekenMenuSeizoen"), "het menu hoort versierd te worden");
  assert.ok(SCHIL.includes("tammi.feestGift"), "de schil hoort het feestcadeau één keer per dag te geven");
});

test("het winterevenement loopt in december met sneeuw en een kerstboom", () => {
  const api = laadExtra();
  assert.strictEqual(api.isDecember(new Date(2027, 11, 1).getTime()), true, "december is wintertijd");
  assert.strictEqual(api.isDecember(new Date(2027, 0, 1).getTime()), false, "januari is geen december");
  assert.ok(SPEL.includes("function winterNu"), "spel.js hoort het winterevenement te kennen");
  assert.ok(SPEL.includes("T.winter"), "een missie hoort het winterevenement te zetten");
  assert.ok(SPEL.includes("function tekenKerstboom"), "er hoort een kerstboom te zijn");
  assert.ok(SPEL.includes("function tekenSneeuwpop"), "er hoort een sneeuwpop te zijn");
  assert.ok(SCHIL.includes("tammi.winterGift"), "de schil hoort het wintercadeau te geven");
});

test("de paaseieren liggen in het voorjaar en geven bij tien een medaille", () => {
  const api = laadExtra();
  assert.strictEqual(api.isPaastijd(new Date(2027, 2, 15).getTime()), true, "maart is paastijd");
  assert.strictEqual(api.isPaastijd(new Date(2027, 3, 15).getTime()), true, "april is paastijd");
  assert.strictEqual(api.isPaastijd(new Date(2027, 8, 1).getTime()), false, "september niet");
  assert.strictEqual(api.voegEiToe(), 1, "het eerste ei telt");
  assert.strictEqual(api.voegEiToe(), 2, "en het tweede ook");
  assert.ok(EXTRA_BRON.includes("tammi.eieren"), "de eieren horen onder tammi.eieren te staan");
  assert.ok(SPEL.includes("T.eieren"), "spel.js hoort de eieren in de missie te leggen");
  assert.ok(SPEL.includes("voegEiToe"), "een geraapt ei hoort geteld te worden");
  assert.ok(SPEL.indexOf("Paaseieren") >= 0, "het statistiekenscherm hoort de eieren te tonen");
  assert.ok(REGELS.MEDAILLES.some((m) => m.naam === "eieren-tien"), "bij tien eieren hoort een medaille");
});

test("het zomerkamp loopt in juni, juli en augustus met kampvuur en tent", () => {
  const api = laadExtra();
  assert.strictEqual(api.isZomerkamp(new Date(2027, 5, 1).getTime()), true, "juni hoort bij het zomerkamp");
  assert.strictEqual(api.isZomerkamp(new Date(2027, 7, 1).getTime()), true, "augustus ook");
  assert.strictEqual(api.isZomerkamp(new Date(2027, 4, 1).getTime()), false, "mei niet");
  assert.ok(SPEL.includes("function zomerkampNu"), "spel.js hoort het zomerkamp te kennen");
  assert.ok(SPEL.includes("T.zomerkamp"), "een missie hoort het zomerkamp te zetten");
  assert.ok(SPEL.includes("function tekenKampvuur"), "er hoort een kampvuur te zijn");
  assert.ok(SPEL.includes("function tekenTent"), "er hoort een tent te zijn");
  assert.ok(SCHIL.includes("tammi.zomerGift"), "de schil hoort het zomercadeau te geven");
});

test("de bladerenjacht loopt in het najaar en telt de gevangen bladeren", () => {
  const api = laadExtra();
  assert.strictEqual(api.isBladerjacht(new Date(2027, 8, 1).getTime()), true, "september is bladerjacht");
  assert.strictEqual(api.isBladerjacht(new Date(2027, 10, 1).getTime()), true, "november ook");
  assert.strictEqual(api.isBladerjacht(new Date(2027, 11, 1).getTime()), false, "december niet");
  assert.strictEqual(api.voegBladerenToe(15), 15, "de bladeren worden opgeteld");
  assert.ok(EXTRA_BRON.includes("tammi.bladeren"), "de bladeren horen onder tammi.bladeren te staan");
  assert.ok(SPEL.includes("T.bladerjacht"), "spel.js hoort de bladerenjacht te kennen");
  assert.ok(SPEL.includes("T.bladerenGevangen >= 15"), "vijftien bladeren horen bonuspunt te geven");
});

test("de mysterieuze vacht komt na alle bazen en is niet te koop", () => {
  const mysterieus = WINKEL.VACHTEN.find((v) => v.naam === "mysterieus");
  assert.ok(mysterieus, "de mysterieuze vacht hoort in de winkel te staan");
  assert.strictEqual(mysterieus.prijs, -1, "de vacht is niet te koop");
  assert.strictEqual(mysterieus.verborgen, true, "de vacht hoort verborgen te zijn tot je hem hebt");
  assert.ok(/^\d+,\d+,\d+$/.test(mysterieus.kleur), "de vacht hoort een zilvergrijze kleur te hebben");
  assert.ok(SCHIL.includes("function geefMysterieus"), "de schil hoort de vacht uit te delen");
  assert.ok(SCHIL.includes("geefMysterieus()"), "een gehaalde missie hoort de vacht te controleren");
});

test("de trofeeenkast toont alle trofeeen, grijs als je ze nog niet hebt", () => {
  assert.ok(SPEL.includes("function tekenTrofeeen"), "spel.js hoort de trofeeenkast te tekenen");
  assert.ok(SPEL.includes('T.stand === "trofeeen"'), "de trofeeenkast hoort een eigen stand te hebben");
  assert.ok(EXTRA_BRON.includes("trofeeLijst"), "extra.js hoort de trofeeenlijst te leveren");
  const api = laadExtra();
  const leeg = api.trofeeLijst({});
  assert.ok(leeg.length >= 5, "er horen genoeg trofeeen te zijn");
  for (const t of leeg) {
    assert.ok(t.naam && t.titel && t.uitleg, `trofee ${t.naam} mist een titel of uitleg`);
    assert.strictEqual(t.gehaald, false, `trofee ${t.naam} hoort nog niet gehaald te zijn`);
  }
  const vol = api.trofeeLijst({ eindbaas: true, beste: 5000, besteReeks: 7, perfecteHoofdstukken: 2, bosboom: 5, eieren: 10 });
  for (const t of vol) assert.ok(t.gehaald, `trofee ${t.naam} hoort bij een volle stand gehaald te zijn`);
});

test("bosgeluid: vogels en wind uit de browser zelf, aan of uit in de instellingen", () => {
  assert.ok(GELUID_BRON.includes("startBosgeluid"), "geluid.js hoort bosgeluid te kennen");
  assert.ok(GELUID_BRON.includes("stopBosgeluid"), "geluid.js hoort bosgeluid te kunnen stoppen");
  assert.ok(GELUID_BRON.includes("vogelFluit"), "de vogels horen gesynthetiseerd te worden");
  assert.ok(GELUID_BRON.includes("createBiquadFilter"), "de wind hoort uit gefilterde ruis te komen");
  assert.ok(!fs.existsSync(path.join(WORTEL, "assets")) || !GELUID_BRON.includes(".mp3"), "er horen geen geluidsbestanden te zijn");
  assert.ok(INST_BRON.includes("bosgeluid"), "instellingen.js hoort bosgeluid te kennen");
  assert.ok(INST_BRON.includes("tammi.bosgeluid"), "de instelling hoort onder tammi.bosgeluid te staan");
  assert.ok(PAGINA.includes('id="inst-bosgeluid"'), "de pagina hoort een bosgeluid-schakelaar te hebben");
  assert.ok(SPEL.includes("function bosgeluidAan"), "spel.js hoort de instelling te lezen");
  assert.ok(SPEL.includes("GELUID.startAchtergrond") || SPEL.includes("startAchtergrond"),
    "het spel hoort de achtergrondlaag bij spelen te starten");
  assert.ok(SPEL.includes("stopBosgeluid"),
    "het spel hoort de achtergrondlaag bij het einde te stoppen");
});

// ---------------------------------------------------------------- ronde 5: de vijf verdiepingen

test("elke vacht heeft een eerlijke eigenschap die echt werkt", () => {
  for (const v of WINKEL.VACHTEN) {
    assert.ok(v.eigenschap && v.eigenschap.naam && v.eigenschap.uitleg,
      `vacht ${v.naam} mist een eigenschap met naam en uitleg`);
  }
  // De eigenschappen met een echt spel-effect zijn ook in spel.js verdraad.
  for (const naam of ["goud", "sneeuw", "schaduw", "bos", "zonsondergang", "sterrenvacht"]) {
    assert.ok(SPEL.includes(`vachtIs("${naam}")`), `de eigenschap van ${naam} hoort in spel.js te werken`);
  }
  assert.ok(SPEL.includes("v.eigenschap.naam"), "de kast hoort de eigenschap onder de vachtnaam te tonen");
});

test("elk spul heeft drie niveaus die echt sterker worden", () => {
  assert.strictEqual(WINKEL.MAX_SPUL_NIVEAU, 3, "spullen horen drie niveaus te hebben");
  for (const s of WINKEL.SPULLEN) {
    assert.ok(Array.isArray(s.niveaus) && s.niveaus.length === 3, `spul ${s.naam} mist drie niveaus`);
    assert.ok(s.niveaus[0] < s.niveaus[1] && s.niveaus[1] < s.niveaus[2],
      `spul ${s.naam} hoort per niveau sterker te worden`);
    assert.ok(Array.isArray(s.uitlegPer) && s.uitlegPer.length === 3, `spul ${s.naam} mist uitleg per niveau`);
  }
  // De rekenregels.
  assert.strictEqual(WINKEL.spulWaarde("bot", 1), 30, "bot: 30 seconden op niveau 1");
  assert.strictEqual(WINKEL.spulWaarde("bot", 3), 60, "bot: 60 seconden op niveau 3");
  assert.strictEqual(WINKEL.spulWaarde("spoorhond", 2), 1.55, "spoorhond: 55 procent verder op niveau 2");
  assert.strictEqual(WINKEL.opwaardeerPrijs(WINKEL.vindSpul("bot")), 18, "een stap kost 60 procent van de prijs");
  // De schil bewaart het niveau en kan opwaarderen.
  assert.ok(SCHIL.includes("tammi.spulniveau"), "de schil hoort het niveau te bewaren");
  for (const fn of ["spulNiveau:", "opwaardeerSpul:"]) assert.ok(SCHIL.includes(fn), `de schil mist ${fn}`);
  // En het spel gebruikt het niveau echt.
  assert.ok(SPEL.includes("spulWaardeVan"), "spel.js hoort de niveaus te gebruiken");
  assert.ok(SPEL.includes('"niveau " + niv'), "de kast hoort het niveau te tonen");
});

test("de bos-tuin groeit met de seizoenen mee en met de Bosgroen-vacht", () => {
  const api = laadExtra();
  // Seizoen op de maand.
  assert.strictEqual(api.seizoenNu(Date.UTC(2027, 3, 15)), "lente");
  assert.strictEqual(api.seizoenNu(Date.UTC(2027, 6, 15)), "zomer");
  assert.strictEqual(api.seizoenNu(Date.UTC(2027, 9, 15)), "herfst");
  assert.strictEqual(api.seizoenNu(Date.UTC(2027, 0, 15)), "winter");
  // De Bosgroen-vacht laat een plant een dag sneller groeien.
  api.plantZet("eikel", 100 * 86400000);
  const zonder = api.tuinMetStadium(102 * 86400000, 0)[0].stap;
  const met = api.tuinMetStadium(102 * 86400000, 1)[0].stap;
  assert.strictEqual(met, zonder + 1, "de Bosgroen-vacht hoort de plant een stap verder te zetten");
  // Het spel tekent de planten per seizoen en toont het seizoen in de kop.
  assert.ok(SPEL.includes("seizoenNu"), "spel.js hoort het seizoen te gebruiken");
  for (const s of ["lente", "zomer", "herfst", "winter"]) {
    assert.ok(SPEL.includes(`s3 === "${s}"`), `spel.js hoort een ${s}-tekening te hebben`);
  }
  assert.ok(SPEL.includes("het is "), "de kop van de tuin hoort het seizoen te tonen");
});

test("elke medaille bewaart wanneer je hem haalde", () => {
  assert.ok(SCHIL.includes("tammi.medailledatum"), "de schil hoort de datum per medaille te bewaren");
  assert.ok(SCHIL.includes("medailleDatum"), "de schil hoort de datums bij te houden");
  assert.ok(SCHIL.includes('"eerder"'), "medailles zonder datum horen eerlijk 'eerder' te zeggen");
  assert.ok(SPEL.includes("m.datum"), "de medaillemuur hoort de datum te tonen");
});

test("de trofeeenkast heeft een plankje per soort", () => {
  const api = laadExtra();
  const lijst = api.trofeeLijst({});
  const soorten = new Set(lijst.map((t) => t.plank));
  for (const plank of ["Records", "Reeksen", "Perfecte hoofdstukken", "Eindbaas", "De bosboom"]) {
    assert.ok(soorten.has(plank), `de kast mist een plank voor ${plank}`);
  }
  for (const t of lijst) assert.ok(t.plank, `trofee ${t.naam} mist een plank`);
  assert.ok(SPEL.includes("TROFEE_ORDE"), "spel.js hoort de trofeeen per plank te ordenen");
  assert.ok(SPEL.includes("c69a63"), "de plank hoort een houten kleur te hebben");
});

// ---------------------------------------------------------------- ronde 6: je eigen plek

test("je kunt meubels voor Tammi's huis kopen die bewaard blijven", () => {
  const api = laadExtra();
  assert.ok(Array.isArray(api.HUIS_MEUBELS) && api.HUIS_MEUBELS.length >= 5, "een reeks meubels");
  for (const m of api.HUIS_MEUBELS) {
    assert.ok(m.naam && m.titel && m.prijs > 0 && m.plek && m.uitleg, `meubel ${m.naam} mist velden`);
  }
  assert.ok(api.HUIS_MEUBELS.some((m) => m.naam === "kachel"), "er hoort een kachel te zijn");
  assert.ok(api.HUIS_MEUBELS.some((m) => m.naam === "lamp"), "er hoort een lamp te zijn");
  assert.ok(api.HUIS_MEUBELS.some((m) => m.naam === "deurmat"), "er hoort een deurmat te zijn");
  assert.strictEqual(api.huisBezit("kachel"), false);
  api.zetMeubelGekocht("kachel");
  assert.strictEqual(api.huisBezit("kachel"), true);
  assert.strictEqual(api.lampAan(), false);
  api.zetLamp(true);
  assert.strictEqual(api.lampAan(), true);
  assert.ok(EXTRA_BRON.includes("tammi.huis"), "extra.js hoort tammi.huis te gebruiken");
  assert.ok(SCHIL.includes("koopMeubel"), "de schil hoort een meubel te kunnen afrekenen");
  assert.ok(SPEL.includes("function tekenThuis"), "spel.js hoort het huis te tekenen");
  assert.ok(SPEL.includes("function tekenInrichten"), "spel.js hoort de inrichtlijst te tekenen");
  assert.ok(SPEL.includes('T.stand === "inrichten"'), "het inrichten-scherm hoort een stand te zijn");
});

test("de vondstenkaart houdt per vondst de plek bij", () => {
  const api = laadExtra();
  assert.strictEqual(api.vondsten().length, 0);
  api.voegVondst(500, 400, 1000, 800, "bot");
  api.voegVondst(510, 410, 1000, 800, "bot");
  api.voegVondst(10, 10, 1000, 800, "fossiel ammoniet");
  const v = api.vondsten();
  assert.strictEqual(v.length, 3);
  assert.ok(v[0].x >= 0 && v[0].x <= 100, "de plek hoort een percentage te zijn");
  const plekken = api.vondstPlekken();
  assert.strictEqual(plekken.length, 2, "de twee bot-vondsten liggen op één plek");
  assert.strictEqual(plekken[0].aantal, 2);
  assert.strictEqual(plekken[0].nr, 1);
  assert.ok(EXTRA_BRON.includes("tammi.vondsten"), "extra.js hoort tammi.vondsten te gebruiken");
  assert.ok(SPEL.includes("function tekenVondstenkaart"), "spel.js hoort de vondstenkaart te tekenen");
  assert.ok(SPEL.includes('T.stand === "vondstenkaart"'), "de vondstenkaart hoort een stand te zijn");
  assert.ok(SPEL.includes("voegVondst"), "het spel hoort vondsten met hun plek te bewaren");
});

test("het weerbericht gebruikt het bestaande weer en geeft een voorspelling", () => {
  assert.ok(SPEL.includes("function tekenWeer"), "spel.js hoort het weerbericht te tekenen");
  assert.ok(SPEL.includes('T.stand === "weer"'), "het weerbericht hoort een stand te zijn");
  assert.ok(SPEL.includes("WEER_BETEKENIS"), "het weerbericht hoort de betekenis per weer te geven");
  assert.ok(SPEL.includes("weerVoorDag"), "de voorspelling hoort uit de bestaande reeks te komen");
  assert.ok(SPEL.includes("REGELS.dagWeer"), "het weerbericht hoort het bestaande dagweer te gebruiken");
  const dagen = [0, 1, 2, 3, 4, 5, 6, 7].map((d) => REGELS.dagWeer(d));
  assert.ok(dagen.every((w) => typeof w === "string" && w.length > 0), "elke dag heeft weer");
  assert.strictEqual(REGELS.dagWeer(3), REGELS.dagWeer(3), "dezelfde dag geeft altijd hetzelfde weer");
});

test("de boekenplank bundelt de brieven en verhalen en houdt bij wat je las", () => {
  const api = laadExtra();
  const boeken = api.boekenLijst();
  // De brieven, de verhalen én het dagboek van de boswachter (dat staat er altijd).
  assert.strictEqual(boeken.length, api.GEHEIME_BRIEVEN.length + api.VERHALEN.length + 1, "brieven plus verhalen plus het wachterdagboek");
  assert.ok(boeken.some((b) => b.id === "dagboek-boswachter" && b.gevonden), "het dagboek van de boswachter staat op de plank");
  for (const b of boeken) assert.ok(b.id && b.titel && Array.isArray(b.scenes), `boek ${b.id} mist velden`);
  assert.ok(boeken.some((b) => b.soort === "brief") && boeken.some((b) => b.soort === "verhaal"),
    "zowel brieven als verhalen horen erin");
  assert.ok(boeken.filter((b) => b.soort !== "dagboek").every((b) => !b.gevonden), "in het begin is nog niets gevonden");
  assert.strictEqual(api.boekenGelezen().length, 0);
  api.markeerBoekGelezen("verhaal-x");
  assert.deepStrictEqual(api.boekenGelezen(), ["verhaal-x"]);
  assert.ok(EXTRA_BRON.includes("tammi.boeken-gelezen"), "extra.js hoort tammi.boeken-gelezen te gebruiken");
  assert.ok(SPEL.includes("function tekenBoeken"), "spel.js hoort de boekenplank te tekenen");
  assert.ok(SPEL.includes('T.stand === "boeken"'), "de boekenplank hoort een stand te zijn");
  assert.ok(SPEL.includes("tekenVerhaalPopup"), "een boek hoort in het bestaande leesvenster te openen");
});

test("het huis heeft nu een aparte plank per verzameling", () => {
  assert.ok(SPEL.includes("function tekenHuisPlanken"), "het huis hoort een plank per verzameling te hebben");
  for (const naam of ["Kaartfragmenten", "Fossielen", "Vlinders", "Woordstempels"]) {
    assert.ok(SPEL.includes(naam), `de plank voor ${naam} hoort in spel.js te staan`);
  }
  assert.ok(SPEL.includes(" van "), "een plank hoort het aantal van het totaal te tonen");
});

test("een nieuw scherm staat in de tekenlus, de aanraking en de standenlijsten", () => {
  for (const st of ["inrichten", "vondstenkaart", "weer", "boeken"]) {
    assert.ok(SPEL.includes(`T.stand === "${st}"`), `spel.js hoort de stand ${st} te kennen`);
  }
  const indeling = fs.readFileSync(path.join(WORTEL, "tools/controleer-indeling.js"), "utf8");
  const uitgebreid = fs.readFileSync(path.join(WORTEL, "tools/proef-uitgebreid.js"), "utf8");
  for (const st of ["inrichten", "vondstenkaart", "weer", "boeken"]) {
    assert.ok(indeling.includes(`"${st}"`), `controleer-indeling hoort ${st} te controleren`);
    assert.ok(uitgebreid.includes(`"${st}"`), `proef-uitgebreid hoort ${st} te controleren`);
  }
});

// ---------------------------------------------------------------- ronde 7: stenen, sterrenhemel, feestdagen

test("de steencollectie heeft tien unieke stenen met een eigen kras en weetje", () => {
  const api = laadExtra();
  assert.ok(Array.isArray(api.STENEN) && api.STENEN.length === 10, "tien stenen");
  assert.strictEqual(new Set(api.STENEN.map((s) => s.naam)).size, 10, "de stenen zijn uniek");
  for (const s of api.STENEN) {
    assert.ok(s.naam && s.weetje && s.vindplaats, `steen ${s.naam} mist een veld`);
    assert.ok(s.kras === null || /^#[0-9a-f]{6}$/.test(s.kras), `steen ${s.naam} heeft geen geldige kras-kleur`);
    assert.ok(typeof s.krasTekst === "string" && s.krasTekst.length > 0, `steen ${s.naam} mist de krastekst`);
  }
  // Vindplaatsen: grot, beek en open plek.
  const plekken = new Set(api.STENEN.map((s) => s.vindplaats));
  for (const p of ["in de grot", "bij de beek", "op de open plek"]) {
    assert.ok(plekken.has(p), `stenen horen ook ${p} gevonden te worden`);
  }
});

test("de stenen worden bewaard en de krasproef wordt onthouden", () => {
  const api = laadExtra();
  assert.deepStrictEqual(api.stenen(), [], "nog geen stenen");
  assert.strictEqual(api.voegSteenToe("vuursteen"), true);
  assert.strictEqual(api.voegSteenToe("vuursteen"), false, "dezelfde steen maar één keer");
  assert.strictEqual(api.voegSteenToe("bestaat-niet"), false);
  assert.deepStrictEqual(api.stenen(), ["vuursteen"]);
  assert.strictEqual(api.zetSteenKras("vuursteen"), true);
  assert.deepStrictEqual(api.stenenKras(), ["vuursteen"]);
  assert.strictEqual(api.vindSteen("vuursteen").kras, "#c9c9c0");
  assert.ok(EXTRA_BRON.includes("tammi.stenen"), "extra.js hoort tammi.stenen te gebruiken");
  assert.ok(EXTRA_BRON.includes("tammi.stenen-kras"), "extra.js hoort tammi.stenen-kras te gebruiken");
  // Het spel tekent de stenen, de krasproef en de plank.
  assert.ok(SPEL.includes("function tekenSteen"), "spel.js hoort de stenen te tekenen");
  assert.ok(SPEL.includes("function tekenStenen"), "spel.js hoort de stenenkast te tekenen");
  assert.ok(SPEL.includes("function tekenKras"), "spel.js hoort de krasproef te tekenen");
  assert.ok(SPEL.includes("tekenSteen(") && SPEL.includes("voegSteenToe"), "een gevonden steen hoort in de verzameling te komen");
});

test("de sterrenhemel heeft acht sterrenbeelden met een geldige vorm en uitleg", () => {
  const api = laadExtra();
  assert.ok(Array.isArray(api.STERRENBEELDEN) && api.STERRENBEELDEN.length === 8, "acht sterrenbeelden");
  assert.strictEqual(new Set(api.STERRENBEELDEN.map((b) => b.naam)).size, 8, "de sterrenbeelden zijn uniek");
  for (const b of api.STERRENBEELDEN) {
    assert.ok(b.naam && b.uitleg && b.uitleg.length > 10, `sterrenbeeld ${b.naam} mist uitleg`);
    assert.ok(Array.isArray(b.sterren) && b.sterren.length >= 5, `sterrenbeeld ${b.naam} heeft te weinig sterren`);
    for (const s of b.sterren) {
      assert.ok(s.x >= 0 && s.x <= 1 && s.y >= 0 && s.y <= 1, `sterrenbeeld ${b.naam} heeft een ster buiten het vak`);
    }
    assert.ok(Array.isArray(b.lijn) && b.lijn.length >= 4, `sterrenbeeld ${b.naam} mist lijnen`);
    for (const p of b.lijn) {
      assert.ok(p[0] >= 0 && p[0] < b.sterren.length && p[1] >= 0 && p[1] < b.sterren.length,
        `sterrenbeeld ${b.naam} heeft een lijn naar een onbestaande ster`);
    }
    assert.ok(Array.isArray(b.volgorde) && b.volgorde.length === b.sterren.length,
      `sterrenbeeld ${b.naam} mist de volgorde`);
    assert.strictEqual(new Set(b.volgorde).size, b.sterren.length, `sterrenbeeld ${b.naam} raakt niet elke ster`);
  }
  // De Nederlandse namen die het spel belooft.
  for (const naam of ["Grote Beer", "Orion", "Cassiopeia"]) {
    assert.ok(api.STERRENBEELDEN.some((b) => b.naam === naam), `sterrenbeeld ${naam} hoort erbij`);
  }
});

test("de sterrenbeelden worden bewaard en de medaille Sterrenkijker hangt aan alle acht", () => {
  const api = laadExtra();
  assert.deepStrictEqual(api.sterrenbeelden(), []);
  assert.strictEqual(api.voegSterrenbeeldToe("Grote Beer"), true);
  assert.strictEqual(api.voegSterrenbeeldToe("Grote Beer"), false);
  assert.deepStrictEqual(api.sterrenbeelden(), ["Grote Beer"]);
  assert.ok(EXTRA_BRON.includes("tammi.sterrenbeelden"), "extra.js hoort tammi.sterrenbeelden te gebruiken");
  assert.ok(SPEL.includes("function tekenSterrenhemel") && SPEL.includes('T.stand === "sterrenhemel"'),
    "spel.js hoort de sterrenhemel te tekenen");
  // De medaille Sterrenkijker valt pas bij acht beeldenden.
  const zeven = REGELS.medailles({ sterrenbeelden: 7 }, []).find((m) => m.naam === "sterrenkijker");
  assert.ok(zeven && !zeven.gehaald, "zeven sterrenbeelden is nog geen Sterrenkijker");
  const acht = REGELS.medailles({ sterrenbeelden: 8 }, []).find((m) => m.naam === "sterrenkijker");
  assert.ok(acht && acht.gehaald, "acht sterrenbeelden hoort de Sterrenkijker te geven");
});

test("de paasdatum klopt voor bekende jaren", () => {
  const api = laadExtra();
  const bekend = { 2024: [3, 31], 2025: [4, 20], 2026: [4, 5], 2027: [3, 28], 2028: [4, 16] };
  for (const jaar of Object.keys(bekend)) {
    const p = api.paasDatum(parseInt(jaar, 10));
    assert.strictEqual(p.maand, bekend[jaar][0], `Pasen ${jaar} hoort in maand ${bekend[jaar][0]}`);
    assert.strictEqual(p.dag, bekend[jaar][1], `Pasen ${jaar} hoort op dag ${bekend[jaar][1]}`);
  }
});

test("de feestdagen worden herkend en het volgende feest telt de dagen", () => {
  const api = laadExtra();
  assert.strictEqual(api.FEESTDAGEN.length, 6, "zes feestdagen");
  const kerst = api.feestOpDag(new Date(2027, 11, 25).getTime());
  assert.ok(kerst && kerst.naam === "Kerst", "25 december is Kerst");
  assert.strictEqual(api.feestOpDag(new Date(2027, 0, 1).getTime()).naam, "Nieuwjaar", "1 januari is Nieuwjaar");
  assert.strictEqual(api.feestOpDag(new Date(2027, 11, 5).getTime()).naam, "Sinterklaas", "5 december is Sinterklaas");
  assert.strictEqual(api.feestOpDag(new Date(2027, 5, 21).getTime()).naam, "Zomerfeest", "21 juni is Zomerfeest");
  assert.strictEqual(api.feestOpDag(new Date(2027, 8, 21).getTime()).naam, "Herfstfeest", "21 september is Herfstfeest");
  // Een gewone dag levert niets en het volgende feest is Nieuwjaar.
  const vlg = api.volgendeFeest(new Date(2027, 11, 28).getTime());
  assert.ok(vlg && vlg.naam === "Nieuwjaar" && vlg.dagen === 4, `volgende feest hoort Nieuwjaar over 4 dagen te zijn, niet ${vlg && vlg.naam} ${vlg && vlg.dagen}`);
  assert.ok(SCHIL.includes("tammi.feestdagGift"), "de schil hoort het feestdagencadeau te onthouden");
  assert.ok(SCHIL.includes("feestdagVandaag"), "de schil hoort de feestdag te kennen");
});

test("de feestdagenlaag zit niet in de weg van de verjaardagsmodus", () => {
  const api = laadExtra();
  // Tammi's verjaardag (3 februari) valt niet op een feestdag, dus de twee gaan
  // niet met elkaar in conflict.
  assert.ok(api.geboorteVandaag(new Date(2027, 1, 3).getTime(), ""), "3 februari is Tammi's verjaardag");
  assert.strictEqual(api.feestOpDag(new Date(2027, 1, 3).getTime()), null, "3 februari is geen feestdag");
  assert.ok(SCHIL.includes("feestGift"), "de verjaardagsmodus hoort te blijven bestaan");
  assert.ok(SCHIL.includes("tammi.feestdagGift"), "de feestdagengift heeft een eigen sleutel");
});

test("de boswinkel heeft seizoensaanbod, een dagaanbieding en bijzonderheden", () => {
  assert.ok(Array.isArray(WINKEL.SEIZOENSPULLEN) && WINKEL.SEIZOENSPULLEN.length === 4, "vier seizoensspullen");
  for (const s of WINKEL.SEIZOENSPULLEN) {
    assert.ok(["lente", "zomer", "herfst", "winter"].includes(s.seizoen), `seizoensspul ${s.naam} mist een seizoen`);
    assert.ok(s.prijs > 0 && s.uitleg, `seizoensspul ${s.naam} mist prijs of uitleg`);
  }
  assert.ok(Array.isArray(WINKEL.BIJZONDERHEDEN) && WINKEL.BIJZONDERHEDEN.length >= 3, "minstens drie bijzonderheden");
  for (const b of WINKEL.BIJZONDERHEDEN) {
    assert.ok(b.eis && b.eis.soort && b.eis.aantal > 0, `bijzonderheid ${b.naam} mist een eis`);
    assert.ok(b.prijs > 0, `bijzonderheid ${b.naam} mist een prijs`);
  }
  // De eisen worden eerlijk getoetst.
  const goud = WINKEL.vindBijzonderheid("goudenschep");
  assert.ok(goud && !WINKEL.eisVoldaan(goud.eis, { missies: 99 }), "99 missies is nog geen gouden schep");
  assert.ok(WINKEL.eisVoldaan(goud.eis, { missies: 100 }), "100 missies geeft de gouden schep");
  assert.ok(WINKEL.eisTekst(goud.eis, { missies: 20 }).indexOf("80") >= 0, "de eis hoort te vertellen hoeveel er nog te gaan is");
  assert.ok(SPEL.includes("function tekenBoswinkel") && SPEL.includes('T.stand === "boswinkel"'),
    "spel.js hoort de boswinkel te tekenen");
});

test("de dagaanbieding wisselt per dag maar staat vast, met een eerlijke korting", () => {
  const perDag = new Set();
  for (let dag = 0; dag < 30; dag++) {
    const a = WINKEL.dagAanbieding(dag);
    assert.ok(a && a.procent >= 10 && a.procent <= 40, `dag ${dag} hoort een korting van 10-40% te hebben`);
    assert.ok(a.kortingPrijs >= 0 && a.kortingPrijs < a.prijs, `dag ${dag} hoort een echte korting te hebben`);
    assert.strictEqual(WINKEL.dagAanbieding(dag).naam, a.naam, "dezelfde dag geeft dezelfde aanbieding");
    perDag.add(a.naam);
  }
  assert.ok(perDag.size > 5, "de aanbieding hoort over dagen te wisselen");
  assert.strictEqual(WINKEL.prijsVandaag("spul", "bot", 30, 0),
    WINKEL.dagAanbieding(0).naam === "bot" && WINKEL.dagAanbieding(0).soort === "spul"
      ? WINKEL.dagAanbieding(0).kortingPrijs : 30,
    "de prijs van vandaag hoort de korting te volgen");
});

test("de seizoensspullen en bijzonderheden werken echt in het spel", () => {
  // De effecten staan op één plek in spel.js, waar de winkel ze belooft.
  assert.ok(SPEL.includes('seizoensActief("sjaal")'), "de warme sjaal hoort de sneeuwvertraging op te heffen");
  assert.ok(SPEL.includes('seizoensActief("zonnehoedje")'), "het zonnehoedje hoort sneller te maken");
  assert.ok(SPEL.includes('seizoensActief("regenlaarzen")'), "de regenlaarzen horen sneller te maken in de regen");
  assert.ok(SPEL.includes('seizoensActief("vlindernet")'), "het vlindernet hoort vlinders van verderaf te vangen");
  assert.ok(SPEL.includes('heeftBijzonderheid("goudenschep")'), "de gouden schep hoort sneller te graven");
  assert.ok(SPEL.includes('heeftBijzonderheid("verrekijker")'), "de verrekijker hoort de geur te rekken");
  assert.ok(SCHIL.includes("koopSeizoensspul") && SCHIL.includes("koopBijzonderheid"),
    "de schil hoort de aankoop van seizoensspullen en bijzonderheden te kennen");
});

// ---------------------------------------------------------------- ronde 8: geluid en het geheugen

test("elk hoofdstuk heeft een eigen sfeer met eigen achtergrondgeluid", () => {
  assert.ok(Array.isArray(GELUID.SFEREN) && GELUID.SFEREN.length >= 4,
    "er horen minstens vier sferen te zijn die elkaar afwisselen");
  const toegestaan = ["vogels", "water", "wind", "stil", "krekels", "beek"];
  for (const s of GELUID.SFEREN) {
    assert.ok(typeof s.naam === "string" && s.naam.length > 3, "een sfeer hoort een echte naam te hebben");
    assert.ok(toegestaan.indexOf(s.achtergrond) >= 0,
      `sfeer ${s.naam} heeft een onbekende achtergrond (${s.achtergrond})`);
  }
  // Over vijftig hoofdstukken wisselen minstens vier sferen elkaar af.
  const gezien = new Set();
  for (let hs = 0; hs < 50; hs++) gezien.add(GELUID.sfeerVoor(hs).naam);
  assert.ok(gezien.size >= 4, "de sferen horen elkaar echt af te wisselen over de hoofdstukken");
  // De achtergrondgeluiden worden echt gesynthetiseerd (geen bestanden).
  assert.ok(GELUID_BRON.includes("vogelFluit") && GELUID_BRON.includes("druppel") &&
    GELUID_BRON.includes("krekelTjirp"), "de achtergrondgeluiden horen uit de browser te komen");
  assert.ok(!GELUID_BRON.includes(".mp3") && !GELUID_BRON.includes(".ogg"),
    "er horen geen geluidsbestanden te zijn");
  // Het spel toont de sfeernaam en gebruikt de sfeer.
  assert.ok(SPEL.includes('"Sfeer: "'), "de HUD hoort de sfeernaam te tonen");
  assert.ok(SPEL.includes("function sfeerVan") && SPEL.includes("GELUID.startAchtergrond"),
    "spel.js hoort de sfeer van het hoofdstuk te gebruiken");
});

test("Tammi's voetstappen klinken anders per ondergrond", () => {
  const gronden = ["zand", "mos", "steen", "water", "sneeuw", "bladeren"];
  for (const g of gronden) {
    assert.ok(GELUID.STAPPEN[g], `geluid.js mist de ondergrond ${g}`);
    assert.ok(GELUID.STAPPEN[g].lengte > 0 && GELUID.STAPPEN[g].vol > 0,
      `ondergrond ${g} hoort een hoorbare stap te hebben`);
  }
  // Elk geluid is echt anders: filter, doorslag, lengte of toon verschilt.
  const vingerafdruk = new Set();
  for (const g of gronden) {
    const c = GELUID.STAPPEN[g];
    vingerafdruk.add([c.filter, c.freq, c.lengte, c.noot || 0].join("|"));
  }
  assert.strictEqual(vingerafdruk.size, gronden.length,
    "elke ondergrond hoort een eigen klank te hebben");
  assert.ok(GELUID_BRON.includes("function stap("), "geluid.js hoort de voetstapfunctie te hebben");
  // Het spel kiest de ondergrond uit de wereld, speelt de stap en toont hem.
  assert.ok(SPEL.includes("function ondergrondVan"), "spel.js hoort de ondergrond uit de wereld te halen");
  assert.ok(SPEL.includes("GELUID.stap"), "spel.js hoort de voetstappen echt te spelen");
  assert.ok(SPEL.includes('"Grond: "'), "de HUD hoort de ondergrond te tonen");
  assert.ok(SPEL.includes("T.voetsporen") && SPEL.includes("tekenVoetsporen"),
    "Tammi hoort zichtbare pootafdrukken achter te laten");
});

test("elke baas heeft zijn eigen deuntje, de eindbaas het langste", () => {
  assert.ok(Array.isArray(GELUID.BAZEN) && GELUID.BAZEN.length >= 4,
    "er horen minstens vier baasdeuntjes te zijn");
  const namen = new Set();
  const lengtes = [];
  for (let i = 0; i < GELUID.BAZEN.length; i++) {
    const m = GELUID.baasMelodieVoor(i);
    assert.ok(m && Array.isArray(m.opbouw) && m.opbouw.length >= 6,
      `baas ${i} hoort een deuntje te hebben dat opbouwt`);
    namen.add(m.opbouw.join(",") + "|" + m.golf);
    lengtes.push(m.opbouw.length);
  }
  assert.strictEqual(namen.size, GELUID.BAZEN.length, "de baasdeuntjes horen onderling te verschillen");
  const eind = GELUID.baasMelodieVoor("eind");
  assert.ok(eind && eind.opbouw.length > Math.max.apply(null, lengtes),
    "de eindbaas hoort het langste deuntje te krijgen");
  assert.ok(GELUID_BRON.includes("startBaasMuziek") && GELUID_BRON.includes("stopBaasMuziek"),
    "geluid.js hoort de baasmuziek te kunnen starten en stoppen");
  assert.ok(SPEL.includes("GELUID.startBaasMuziek"), "het spel hoort de baasmuziek te starten");
  assert.ok(SPEL.includes("stopBaasMuziek"),
    "het spel hoort de baasmuziek te stoppen als je de missie verlaat");
  assert.ok(SPEL.includes('isEind ? "eind"'), "de eindbaas hoort zijn eigen deuntje te krijgen");
});

test("twee verhalen hebben een keuze met een zichtbaar gevolg", () => {
  const api = laadExtra();
  // Twee verhalen met elk minstens twee keuzemomenten.
  const perVerhaal = {};
  for (const t of api.TWEEDELING) {
    const v = t.verhaal || "?";
    perVerhaal[v] = (perVerhaal[v] || 0) + 1;
  }
  const twee = Object.keys(perVerhaal).filter((v) => perVerhaal[v] >= 2);
  assert.ok(twee.length >= 2, "er horen minstens twee verhalen met twee keuzes te zijn");
  // Elke keuze heeft twee opties met een sleutel en een leesbaar label.
  for (const t of api.TWEEDELING) {
    assert.strictEqual(t.opties.length, 2, `keuze ${t.moment} hoort twee opties te hebben`);
    for (const o of t.opties) assert.ok(o.sleutel && o.label, "een optie hoort een sleutel en een label te hebben");
  }
  // Het geheugen bewaart de gekozen weg en vertelt wat het gevolg is.
  api.zetTweedeling(3, "naarHuis");
  api.zetTweedeling(0, "help");
  const regels = api.geheugenRegels();
  assert.ok(regels.length >= 2, "gemaakte keuzes horen in het geheugen van het bos te staan");
  assert.ok(regels.every((r) => r.gevolg && r.gevolg.length > 10),
    "elke keuze hoort een zichtbaar gevolg te hebben");
  assert.strictEqual(api.geheugenVos(), "vriend", "de hulp aan de vos hoort te blijven hangen");
  assert.strictEqual(api.geheugenEekhoorn(), "dankbaar", "de eekhoorn hoort te onthouden dat Tammi hielp");
  // Het gevolg komt zichtbaar terug: als decor in de wereld én op een scherm.
  assert.ok(SPEL.includes("function tekenGeheugen"), "het gevolg hoort als decor in de wereld te verschijnen");
  assert.ok(SPEL.includes("geheugenRegels"), "het gevolg hoort op een scherm te staan");
  assert.ok(EXTRA_BRON.includes("tammi.tweedeling"), "de keuze hoort bewaard te worden");
});

// ---------------------------------------------------------------- ronde 9: personages met een stem

function laadInst() {
  const winkel = new Map();
  const opslag = {
    getItem: (k) => (winkel.has(k) ? winkel.get(k) : null),
    setItem: (k, v) => winkel.set(k, String(v)),
    removeItem: (k) => winkel.delete(k)
  };
  const documentStub = {
    readyState: "complete", addEventListener() {},
    body: { classList: { toggle() {} }, dataset: {} }, querySelector: () => null, querySelectorAll: () => []
  };
  const venster = {};
  const fn = new Function("window", "localStorage", "document",
    fs.readFileSync(path.join(WORTEL, "instellingen.js"), "utf8") + "\nreturn window.TammiInst;");
  return fn(venster, opslag, documentStub);
}

test("elk personage heeft een eigen stem met minstens vier zinnen", () => {
  const api = laadExtra();
  for (const p of ["sven", "boris", "uil", "mayra"]) {
    const per = api.PERSONAGES[p];
    assert.ok(per && per.naam, `personage ${p} ontbreekt`);
    assert.ok(Array.isArray(per.zin) && per.zin.length >= 4, `${p} hoort minstens vier zinnen te hebben`);
  }
  assert.ok(api.PERSONAGES.sven.zin.some((z) => /eikel/i.test(z)), "Sven praat over eikels");
  assert.ok(api.PERSONAGES.boris.zin.some((z) => /glim/i.test(z)), "Boris praat over glimmende dingen");
  assert.ok(api.PERSONAGES.uil.zin.some((z) => /donker/i.test(z)), "de uil praat rustig over het donker");
  // De goedgekeurde zinnen staan er letterlijk in.
  assert.ok(api.persoonZin("sven", 0).includes("drie eikels verstopt"),
    "Svens goedgekeurde zin hoort er letterlijk in te staan");
  assert.ok(api.persoonZin("boris", 0).includes("glimt") || api.persoonZin("boris", 1).includes("Glimmend water"),
    "Boris' goedgekeurde zin hoort er letterlijk in te staan");
});

test("de ballonnen horen bij het juiste personage", () => {
  const api = laadExtra();
  // De tekst van elke zin hoort bij het personage dat hem uitspreekt.
  assert.ok(api.persoonZin("sven", 0).includes("eikels"), "Svens zin hoort over eikels te gaan");
  assert.ok(/glim/i.test(api.persoonZin("boris", 0)), "Boris' zin hoort over glimmen te gaan");
  assert.ok(api.persoonZin("uil", 1).includes("donker"), "de uil hoort over het donker te praten");
  assert.ok(api.persoon("sven").naam === "Sven" && api.persoon("boris").naam === "Boris",
    "elk personage heeft zijn eigen naam");
  // In spel.js komt de naam op de ballon uit het personage zelf, en de zin wordt per
  // sleutel opgezocht (sven/boris/uil), niet los ingetikt.
  assert.ok(SPEL.includes("function toonBallon"), "spel.js hoort een tekstballon te tonen");
  assert.ok(/function toonBallon[\s\S]{0,320}naam: naam/.test(SPEL),
    "de naam op de ballon hoort uit het personage te komen");
  assert.ok(/function toonBallon[\s\S]{0,320}persoon\(sleutel\)/.test(SPEL),
    "de ballon hoort bij de sleutel van het personage te horen");
  assert.ok(SPEL.includes('personageZin("sven"') && SPEL.includes('personageZin("boris"'),
    "de gastpersonages horen hun eigen zinnen te gebruiken");
  assert.ok(SPEL.includes("function tekenBallon") && SPEL.includes("wikkelRegels"),
    "de ballon hoort netjes met paden en tekstwikkeling getekend te worden");
});

test("de oude uil praat alleen als het donker is", () => {
  const api = laadExtra();
  assert.strictEqual(api.PERSONAGES.uil.alleenDonker, true, "de uil is een nachtdier");
  // De gastverschijning van de uil eist donkerte.
  assert.ok(/MISSIES\[T\.mi\]\.baas && isDonker\(\)/.test(SPEL),
    "de uil hoort alleen op te duiken als het donker is");
  assert.ok(SPEL.includes("function isDonker"), "spel.js hoort te weten of het donker is");
  assert.ok(SPEL.includes("nachtActief") && SPEL.includes("donkerSpel"),
    "donker betekent: het is nacht of de donkere modus staat aan");
});

test("voorlezen staat UIT tenzij je het aanzet", () => {
  const inst = laadInst();
  assert.strictEqual(inst.voorlezen(), false, "voorlezen hoort standaard UIT te staan");
  inst.zetVoorlezen(true);
  assert.strictEqual(inst.voorlezen(), true, "aanzetten hoort te werken");
  inst.zetVoorlezen(false);
  assert.strictEqual(inst.voorlezen(), false, "uitzetten hoort te werken");
  assert.ok(SPEL.includes("function voorleesAan") && SPEL.includes("if (!voorleesAan()) return;"),
    "spel.js hoort niets voor te lezen als de schakelaar uit staat");
  assert.ok(SPEL.includes("window.TammiSpraak"),
    "het voorlezen hoort via de bestaande Java-brug te lopen");
  assert.ok(SPEL.includes("stopSpraak"), "het praten hoort te stoppen als je de missie verlaat");
});

test("de naam-herinnering noemt de speler bij zijn naam", () => {
  const api = laadExtra();
  assert.strictEqual(api.metNaam("Dag Tammi, kom je mee?", "Max"), "Dag Max, kom je mee?",
    "de naam hoort in de zin te komen");
  assert.strictEqual(api.metNaam("Dag {naam}.", "Max"), "Dag Max.", "ook {naam} hoort te werken");
  assert.strictEqual(api.metNaam("Dag Tammi.", ""), "Dag Tammi.", "zonder naam blijft het Tammi");
  const inst = laadInst();
  assert.strictEqual(inst.naamTammi(), "Tammi", "zonder instelling heet de speler Tammi");
  inst.zetNaamTammi("Max");
  assert.strictEqual(inst.naamTammi(), "Max", "de naam hoort bewaard te worden");
  assert.ok(SPEL.includes("metNaam") && SPEL.includes("naamTammi"),
    "spel.js hoort de naam in de zinnen te vullen");
});

test("de personages vragen kleine klusjes en het dagboek van de boswachter groeit", () => {
  const api = laadExtra();
  // Het schrift begint met de goedgekeurde regels en groeit per meegemaakt moment.
  const begin = api.wachterLijnen().length;
  assert.ok(begin >= 2, "de twee vaste regels horen er al in te staan");
  assert.ok(api.wachterLijnen().some((l) => /12 april/.test(l.tekst)), "de goedgekeurde regel staat erin");
  assert.strictEqual(api.markeerWachter("eerste-schat"), true);
  assert.strictEqual(api.wachterLijnen().length, begin + 1, "een meegemaakt moment komt erbij");
  assert.strictEqual(api.markeerWachter("eerste-schat"), false, "hetzelfde moment maar één keer");
  // Boris' knikker en Sven's verzoek werken met de bestaande verzamelingen.
  assert.strictEqual(api.heeftKnikker(), false);
  api.vindKnikker();
  assert.strictEqual(api.heeftKnikker(), true);
  assert.strictEqual(api.aanvaardVerzoek("sven-eikels"), true);
  assert.strictEqual(api.verzoekKlaar("sven-eikels"), false, "nog geen drie eikels");
  for (let i = 0; i < 3; i++) api.voegEikelToe();
  assert.strictEqual(api.verzoekKlaar("sven-eikels"), true, "met drie eikels is het klaar");
  assert.strictEqual(api.rondVerzoekAf("sven-eikels"), true);
  assert.strictEqual(api.verzoekGedaan("sven-eikels"), true);
  // Vlek wordt beter met drie bessen.
  api.aanvaardVerzoek("vlek-bessen");
  for (let i = 0; i < 3; i++) api.voegBesToe();
  assert.strictEqual(api.verzoekKlaar("vlek-bessen"), true, "Vlek knapt op van drie bessen");
});

test("de nieuwe schermen staan in de tekenlus, de aanraking en de standenlijsten", () => {
  for (const st of ["bewoners", "boswacht"]) {
    assert.ok(SPEL.includes(`T.stand === "${st}"`), `spel.js hoort de stand ${st} te kennen`);
  }
  const indeling = fs.readFileSync(path.join(WORTEL, "tools/controleer-indeling.js"), "utf8");
  const uitgebreid = fs.readFileSync(path.join(WORTEL, "tools/proef-uitgebreid.js"), "utf8");
  for (const st of ["bewoners", "boswacht"]) {
    assert.ok(indeling.includes(st), `controleer-indeling hoort ${st} te controleren`);
    assert.ok(uitgebreid.includes(st), `proef-uitgebreid hoort ${st} te controleren`);
  }
  assert.ok(indeling.includes("spelen+ballon"), "de natrekker hoort ook de tekstballon te controleren");
  assert.ok(SPEL.includes("function tekenBewoners") && SPEL.includes("function tekenBoswacht"),
    "beide schermen horen getekend te worden");
  assert.ok(SPEL.includes("kaartBewonerKnop"), "de kaart hoort naar de bewoners te leiden");
});

// ---------------------------------------------------------------- ronde 11: het bos dat zich herinnert (v4.3)

function laadExtraMet(winkel) {
  const opslag = {
    getItem: (k) => (winkel.has(k) ? winkel.get(k) : null),
    setItem: (k, v) => winkel.set(k, String(v)),
    removeItem: (k) => winkel.delete(k)
  };
  const fn = new Function("window", "localStorage", EXTRA_BRON + "\nreturn window.TammiExtra;");
  return fn({}, opslag);
}

test("een boom die je in het bos plant blijft staan, met datum en groeistappen", () => {
  const winkel = new Map();
  const api = laadExtraMet(winkel);
  const DAG = 86400000;
  const nu = 1000 * DAG;
  assert.strictEqual(api.bosboomZet(7, 22, 33, nu), true);
  const bomen = api.bosbomen();
  assert.strictEqual(bomen.length, 1, "de geplante boom hoort bewaard te zijn");
  assert.strictEqual(bomen[0].mi, 7);
  assert.strictEqual(bomen[0].x, 22);
  assert.strictEqual(bomen[0].y, 33);
  assert.strictEqual(bomen[0].dag, 1000);
  // Hij hoort bij de missie waar je hem plantte.
  assert.strictEqual(api.bosbomenVoor(7).length, 1);
  assert.strictEqual(api.bosbomenVoor(8).length, 0, "in een andere missie staat hij niet");
  // De boom groeit per dag: zaadje → spruit → plant → boom → grote boom.
  assert.strictEqual(api.bosboomStap(bomen[0], nu, 0), 0, "op de dag zelf nog een zaadje");
  assert.strictEqual(api.bosboomStap(bomen[0], nu + 2 * DAG, 0), 2);
  assert.strictEqual(api.bosboomStap(bomen[0], nu + 99 * DAG, 0), 4, "hij wordt niet groter dan een grote boom");
  // Hij BLIJFT bestaan als je het spel opnieuw opent (nieuwe lading, zelfde opslag).
  const api2 = laadExtraMet(winkel);
  assert.strictEqual(api2.bosbomenVoor(7).length, 1, "de boom overleeft een nieuwe sessie");
  assert.strictEqual(api2.bosboomStap(api2.bosbomen()[0], nu + DAG, 0), 1, "en hij groeide door");
});

test("een eikel wordt verbruikt als je hem plant", () => {
  const winkel = new Map();
  const api = laadExtraMet(winkel);
  assert.strictEqual(api.eikels(), 0);
  assert.strictEqual(api.gebruikEikel(), false, "zonder eikel kun je niet planten");
  api.voegEikelToe();
  api.voegEikelToe();
  assert.strictEqual(api.eikels(), 2);
  assert.strictEqual(api.gebruikEikel(), true);
  assert.strictEqual(api.eikels(), 1, "er is één eikel uit je zak gegaan");
});

test("de plankjes bij de oude eik komen er één per mijlpaal en blijven", () => {
  const winkel = new Map();
  const api = laadExtraMet(winkel);
  const DAG = 86400000;
  // Nog geen mijlpaal: geen plankje.
  let nieuw = api.nieuweMijlpalen({ missies: 40, bazen: 1, hoofdstukken: 50 });
  assert.strictEqual(nieuw.length, 0);
  // Honderd missies: het eerste plankje.
  nieuw = api.nieuweMijlpalen({ missies: 100, bazen: 2, hoofdstukken: 50 });
  assert.ok(nieuw.some((m) => m.id === "honderd"), "honderd missies hoort een plankje te geven");
  assert.strictEqual(api.plankjeZet("honderd", "Tammi", 1000 * DAG), true);
  assert.strictEqual(api.plankjeZet("honderd", "Tammi", 1001 * DAG), false, "hetzelfde plankje maar één keer");
  const pl = api.plankjes();
  assert.strictEqual(pl.length, 1);
  assert.strictEqual(pl[0].naam, "Tammi");
  assert.strictEqual(pl[0].dag, 1000);
  // Alle bazen: een tweede plankje, op een rij.
  assert.ok(api.nieuweMijlpalen({ missies: 2000, bazen: 50, hoofdstukken: 50 }).some((m) => m.id === "bazen"));
  api.plankjeZet("bazen", "Tammi", 1002 * DAG);
  assert.strictEqual(api.plankjes().length, 2, "meerdere mijlpalen geven meerdere plankjes");
  // Blijft bestaan na een nieuwe sessie.
  assert.strictEqual(laadExtraMet(winkel).plankjes().length, 2, "de plankjes blijven bewaard");
});

test("je oude voetstappen blijven liggen als je een missie opnieuw speelt", () => {
  const winkel = new Map();
  const api = laadExtraMet(winkel);
  // Wat rommelige invoer: alleen geldige punten, hoogstens tien.
  const punten = [];
  for (let i = 0; i < 20; i++) punten.push({ x: i * 3, y: i * 2 });
  assert.strictEqual(api.routeBewaar(4, punten), true);
  const route = api.routeVoor(4);
  assert.strictEqual(route.length, 10, "een handvol punten is genoeg");
  assert.deepStrictEqual(route[0], { x: 0, y: 0 });
  assert.deepStrictEqual(api.routeVoor(5), [], "een andere missie heeft zijn eigen sporen");
  // Blijft bestaan na een nieuwe sessie.
  assert.strictEqual(laadExtraMet(winkel).routeVoor(4).length, 10, "de oude sporen blijven bewaard");
});

test("het gastenboek bewaart alle regels, één per dag", () => {
  const winkel = new Map();
  const api = laadExtraMet(winkel);
  const DAG = 86400000;
  const dag1 = 500 * DAG;
  assert.strictEqual(api.gastenboekTotaal(), 0);
  assert.strictEqual(api.gastenboekVandaag(dag1), false);
  assert.strictEqual(api.gastenboekZet("Hallo bos!", "Tammi", dag1), true);
  assert.strictEqual(api.gastenboekVandaag(dag1), true, "vandaag is er geschreven");
  assert.strictEqual(api.gastenboekZet("Nog een regel", "Tammi", dag1), false, "maar één regel per dag");
  assert.strictEqual(api.gastenboekTotaal(), 1);
  // De volgende dag mag het weer.
  assert.strictEqual(api.gastenboekZet("Dag twee", "Tom", dag1 + DAG), true);
  assert.strictEqual(api.gastenboekTotaal(), 2, "alle regels blijven bewaard");
  // Te lange regels worden afgekapt en lege regels geweigerd.
  assert.strictEqual(api.gastenboekZet("   ", "Tammi", dag1 + 2 * DAG), false);
  // Blijft bestaan na een nieuwe sessie.
  assert.strictEqual(laadExtraMet(winkel).gastenboekTotaal(), 2, "het gastenboek blijft bewaard");
});

test("het standbeeld van Tammi komt er na een grote mijlpaal en blijft staan", () => {
  const winkel = new Map();
  const api = laadExtraMet(winkel);
  const DAG = 86400000;
  assert.strictEqual(api.standbeeld(), null, "nog geen standbeeld");
  assert.strictEqual(api.standbeeldZet(700 * DAG), true);
  assert.deepStrictEqual(api.standbeeld(), { dag: 700 });
  assert.strictEqual(api.standbeeldZet(701 * DAG), false, "het standbeeld komt maar één keer");
  assert.strictEqual(api.STANDBEELD_MISSIES, 500, "het standbeeld hoort na vijfhonderd missies");
  assert.strictEqual(laadExtraMet(winkel).standbeeld().dag, 700, "het standbeeld blijft staan");
});

test("spel.js tekent en bewaart de vijf herinneringen echt", () => {
  for (const fn of ["tekenOudeVoetsporen", "tekenBosboom", "tekenOudeEik", "tekenHut",
    "tekenStandbeeld", "tekenGastenboek", "tekenHerinneringen", "plantHier", "gastenboekSchrijf"]) {
    assert.ok(SPEL.includes("function " + fn), `spel.js mist ${fn}`);
  }
  assert.ok(SPEL.includes('T.stand === "herinneringen"'), "het scherm Herinneringen hoort in de tekenlus te staan");
  // De wereld zet de vaste plekken en de eerder geplante bomen neer.
  assert.ok(SPEL.includes("bosbomenVoor"), "de wereld hoort je eerder geplante bomen terug te zetten");
  assert.ok(SPEL.includes("oudeEikPlek") && SPEL.includes("hutPlek") && SPEL.includes("standbeeldPlek"),
    "de vaste plekken horen berekend te worden");
  // De gelopen route wordt bij een gehaalde missie bewaard.
  assert.ok(SPEL.includes("routeBewaar"), "de gelopen route hoort bewaard te worden");
  // De mijlpalen en het standbeeld worden bij een gehaalde missie nagekeken.
  assert.ok(SPEL.includes("nieuweMijlpalen") && SPEL.includes("plankjeZet"),
    "een mijlpaal hoort een plankje op te leveren");
  assert.ok(SPEL.includes("standbeeldZet"), "een grote mijlpaal hoort het standbeeld te plaatsen");
  // De herinneringen en het gastenboek staan in de tekenlus en de aanraking.
  assert.ok(SPEL.includes("T.gastenboekOpen"), "het gastenboek hoort open en dicht te kunnen");
  assert.ok(SPEL.includes("plantKnopRect"), "de 'Plant hier'-knop hoort er te zijn");
  // En de opslagsleutels kloppen.
  for (const sleutel of ["tammi.bosbomen", "tammi.plankjes", "tammi.routes",
    "tammi.gastenboek", "tammi.gastenboek-dag", "tammi.standbeeld"]) {
    assert.ok(EXTRA_BRON.includes(sleutel), `extra.js hoort ${sleutel} te gebruiken`);
  }
});

// ---------------------------------------------------------------- ronde 12: de vijf overzichten (v4.4)

test("een brief aan je toekomstige zelf is pas na de wachttijd te lezen", () => {
  const winkel = new Map();
  const api = laadExtraMet(winkel);
  const DAG = 86400000;
  const nu = 1000 * DAG;
  assert.strictEqual(api.brievenGeschreven(), 0, "je begint zonder brieven");
  assert.strictEqual(api.schrijfBrief("hoi ik van later", 30, nu), true);
  assert.strictEqual(api.schrijfBrief("   ", 30, nu), false, "een lege brief telt niet");
  const b = api.brieven();
  assert.strictEqual(b.length, 1);
  assert.strictEqual(api.briefLeesbaar(b[0], nu), false, "op de dag zelf nog niet leesbaar");
  assert.strictEqual(api.briefLeesbaar(b[0], nu + 29 * DAG), false, "na 29 dagen nog niet");
  assert.strictEqual(api.briefLeesbaar(b[0], nu + 30 * DAG), true, "na 30 dagen wel");
  assert.strictEqual(api.briefDagenTeGaan(b[0], nu + 10 * DAG), 20, "nog 20 dagen wachten");
  assert.strictEqual(api.briefDagenTeGaan(b[0], nu + 40 * DAG), 0, "aangekomen: nul dagen");
  assert.strictEqual(api.brievenGelezen(), 0);
  assert.strictEqual(api.markeerBriefGelezen(0, nu + 30 * DAG), true);
  assert.strictEqual(api.brievenGelezen(), 1);
  assert.strictEqual(api.brieven()[0].gelezen, true, "gelezen blijft bewaard");
  assert.strictEqual(api.markeerBriefGelezen(9, nu), false, "een brief die niet bestaat");
  // De brief blijft staan als extra.js opnieuw geladen wordt.
  assert.strictEqual(laadExtraMet(winkel).brieven().length, 1);
  assert.ok(EXTRA_BRON.includes("tammi.brieven"), "extra.js hoort tammi.brieven te gebruiken");
});

test("wat mist er nog telt de verzamelingen precies bij elkaar", () => {
  const winkel = new Map();
  const api = laadExtraMet(winkel);
  const v = api.verzamelingen();
  assert.ok(v.length >= 9, "minstens negen verzamelingen");
  for (const x of v) {
    assert.ok(x.naam && x.scherm, "elke verzameling heeft een naam en een scherm");
    assert.ok(x.heb >= 0 && x.heb <= x.totaal, `${x.naam}: heb binnen de grens`);
  }
  const tot = api.verzamelTotaal();
  let somHeb = 0, somTot = 0;
  for (const x of v) { somHeb += x.heb; somTot += x.totaal; }
  assert.strictEqual(tot.totaal, somTot, "het totaal is de som van alle verzamelingen");
  assert.strictEqual(tot.heb, somHeb);
  assert.strictEqual(tot.heb, 0, "zonder iets gevonden heb je nog niets");
  // De namen van wat je mist zijn de echte soorten.
  const stenen = v.find((x) => x.naam === "Stenen");
  assert.deepStrictEqual(stenen.mist, api.STENEN.map((s) => s.naam));
  // Na het vinden van een steen mist er eentje minder en klopt het totaal.
  api.voegSteenToe("vuursteen");
  const v2 = api.verzamelingen().find((x) => x.naam === "Stenen");
  assert.strictEqual(v2.heb, 1);
  assert.ok(v2.mist.indexOf("vuursteen") < 0, "gevonden steen staat niet meer bij 'mist'");
  assert.strictEqual(api.verzamelTotaal().heb, 1);
});

test("de dierenlijst bevat alleen dieren die echt in het spel zitten", () => {
  const api = laadExtraMet(new Map());
  const leeg = api.dieren({});
  assert.ok(leeg.length >= 8, "er zijn minstens acht dieren");
  const namen = leeg.map((d) => d.naam);
  for (const n of ["Sven", "Boris", "De oude uil", "Vlek", "Mayra", "De boswachter", "De das", "De wolf", "De vlinders"]) {
    assert.ok(namen.indexOf(n) >= 0, `de dierenlijst mist ${n}`);
  }
  for (const d of leeg) {
    assert.ok(d.weetje && d.weetje.length > 10, `${d.naam} mist een weetje-zin`);
    assert.ok(d.waar && d.waar.length > 3, `${d.naam} mist waar je hem tegenkwam`);
    assert.strictEqual(d.gezien, false, "zonder voortgang is nog niets gezien");
  }
  const bezig = api.dieren({ missies: 200, bazen: 5, aantal: 2000, hoofdstukken: 50, hs: 45 });
  assert.ok(bezig.filter((d) => d.gezien).length >= 4, "met missies en bazen zie je al dieren");
  assert.ok(api.dierenGezien({ missies: 2000, bazen: 50, aantal: 2000, hoofdstukken: 50, hs: 49 }) >= 1);
  // Nooit negatief of onzinnig.
  const max = api.dieren({ missies: 2000, bazen: 50, aantal: 2000, hoofdstukken: 50, hs: 49 });
  for (const d of max) assert.ok(d.keer >= 0, `${d.naam}: het aantal keren is niet negatief`);
});

test("de momenten tonen je mooiste gebeurtenissen of een hint", () => {
  const api = laadExtraMet(new Map());
  const leeg = api.momenten({}, {});
  assert.ok(leeg.length >= 4, "er zijn meerdere momenten");
  for (const m of leeg) {
    assert.strictEqual(m.waarde, null, "wat nog niet gebeurd is heeft geen getal");
    assert.ok(m.hint && m.hint.length > 5, `${m.titel} mist een hint`);
  }
  const met = api.momenten({ besteReeks: 12 }, { snelsteSeconden: 40, hoogsteScore: 3000, meesteSchatten: 20 });
  const reeks = met.find((m) => m.titel.indexOf("reeks") >= 0);
  assert.strictEqual(reeks.waarde, "12 dagen");
  assert.strictEqual(met.find((m) => m.titel.indexOf("snelste") >= 0).waarde, "40 seconden");
  assert.strictEqual(met.find((m) => m.titel.indexOf("hoogste") >= 0).waarde, "3000 punten");
});

test("de tijdlijn zet je belevenissen op een rij, nieuwste bovenaan", () => {
  const winkel = new Map();
  const api = laadExtraMet(winkel);
  assert.strictEqual(api.tijdlijn({}).length, 0, "zonder geschiedenis is de tijdlijn leeg");
  const DAG = 86400000;
  api.logMark(api.LOGBOEK_SLEUTELS.EERSTE_SCHAT);
  api.plankjeZet("honderd", "Tammi", 1000 * DAG);
  api.bosboomZet(3, 40, 50, 1005 * DAG);
  api.standbeeldZet(1010 * DAG);
  api.gastenboekZet("mooi bos", "Tammi", 1012 * DAG);
  const t = api.tijdlijn({});
  assert.ok(t.length >= 5, "elke bron levert een regel");
  for (let i = 1; i < t.length; i++) assert.ok(t[i - 1].ms >= t[i].ms, "nieuwste staat bovenaan");
  assert.ok(t.every((e) => e.datumTekst && e.tekst), "elke regel heeft een datum en een tekst");
  // Medailles met datum komen van buitenaf mee.
  const m = api.tijdlijn({ medailles: [{ gehaald: true, titel: "Eerste schat", datum: "03-01-2027" }] });
  assert.ok(m.some((e) => e.soort === "medaille"), "een medaille met datum staat op de tijdlijn");
});

test("de vijf overzichten zitten in spel.js en achter Meer", () => {
  for (const s of ["tijdlijn", "momenten", "dieren", "watmist", "brief"]) {
    assert.ok(SPEL.includes('T.stand === "' + s + '"'), `de stand ${s} ontbreekt in spel.js`);
    assert.ok(SPEL.includes('stand: "' + s + '"'), `de knop voor ${s} mist in de Meer-lijst`);
  }
  for (const fn of ["tekenTijdlijn", "tekenMomenten", "tekenDieren", "tekenWatMist", "tekenBrief",
    "tekenTijdlijnIcoon", "tekenDierPortret", "briefRijen", "dierenRijen", "watMistRijen", "beperk"]) {
    assert.ok(SPEL.includes("function " + fn), `spel.js mist ${fn}`);
  }
  // De brief wordt met het native invoervenster geschreven, net als de actiecodes.
  assert.ok(SPEL.includes("window.prompt("), "de brief hoort via het invoervenster te gaan");
  assert.ok(SPEL.includes("schrijfBrief"), "spel.js hoort de brief te bewaren");
});





// ---------------------------------------------------------------- ronde 12: vijf dieren met een eigen leven (v4.5)

test("de haas blijft op zijn plek tot je te dichtbij komt en hupt dan weg", () => {
  // Ver weg blijft hij rustig zitten.
  assert.strictEqual(REGELS.haasHupt(300), false, "van ver hoort de haas te blijven zitten");
  assert.strictEqual(REGELS.haasHupt(REGELS.HAAS_HUP + 1), false, "net buiten de hup-afstand blijft hij zitten");
  // Kom je echt te dichtbij, dan hupt hij weg.
  assert.strictEqual(REGELS.haasHupt(REGELS.HAAS_HUP - 1), true, "te dichtbij hoort een hup te geven");
  assert.strictEqual(REGELS.haasHupt(0), true, "bovenop de haas hupt hij zeker weg");
  // En het spel zet de haas echt op een vaste plek neer.
  assert.ok(SPEL.includes("T.haas = {"), "spel.js hoort de haas neer te zetten");
  assert.ok(SPEL.includes("function tekenHaas"), "spel.js hoort de haas te tekenen");
  assert.ok(SPEL.includes("ha.x + ddx / ll * 130"), "de haas hupt een stukje weg van Tammi af");
});

test("het getik van de specht wordt harder als je dichterbij komt", () => {
  const ver = REGELS.spechtVolume(600);
  const midden = REGELS.spechtVolume(320);
  const dichtbij = REGELS.spechtVolume(60);
  assert.ok(ver < midden, `dichterbij hoort harder te klinken (${ver} < ${midden})`);
  assert.ok(midden < dichtbij, `dichterbij hoort harder te klinken (${midden} < ${dichtbij})`);
  assert.ok(dichtbij <= 1 && ver >= 0, "de sterkte hoort tussen 0 en 1 te blijven");
  // Buiten de gehoorsafstand hoor je hem niet meer, er binnen wel.
  assert.strictEqual(REGELS.spechtHoorbaar(REGELS.SPECHT_GEHOOR), false, "buiten de gehoorsafstand is het stil");
  assert.strictEqual(REGELS.spechtHoorbaar(REGELS.SPECHT_GEHOOR - 1), true, "iets binnen de gehoorsafstand hoor je hem");
  // En het spel vraagt de klank op met een sterkte die de afstand volgt.
  const GELUID_BRON_2 = fs.readFileSync(path.join(WORTEL, "geluid.js"), "utf8");
  assert.ok(GELUID_BRON_2.includes("function spechtKlop"), "geluid.js hoort het getik van de specht te kennen");
  assert.ok(GELUID_BRON_2.includes("spechtKlop: spechtKlop"), "de klank hoort via de geluids-API beschikbaar te zijn");
  assert.ok(SPEL.includes("spechtKlop(vols)"), "spel.js hoort het getik met de afstandssterkte af te spelen");
  assert.ok(SPEL.includes("function tekenSpecht"), "spel.js hoort de specht te tekenen");
});

test("het vossenjong komt dichterbij als je hem vaker rustig laat volgen", () => {
  // Elke stap brengt hem dichterbij, en nooit verder weg.
  for (let n = 1; n <= REGELS.VOS_STAPPEN_MAX; n++) {
    assert.ok(REGELS.vosAfstand(n) < REGELS.vosAfstand(n - 1),
      `stap ${n} hoort dichterbij te zijn dan stap ${n - 1}`);
  }
  // Verder dan de laatste stap kan hij niet komen.
  assert.strictEqual(REGELS.vosAfstand(99), REGELS.vosAfstand(REGELS.VOS_STAPPEN_MAX),
    "er zit een maximum aan hoe dichtbij hij durft te komen");
  assert.ok(REGELS.vosAfstand(REGELS.VOS_STAPPEN_MAX) < REGELS.vosAfstand(0) / 2 + 1,
    "na alle stappen durft hij echt dichterbij te komen");
  // Volgen gebeurt alleen als je rustig loopt en niet te dichtbij komt.
  const durf = REGELS.vosAfstand(0);
  assert.strictEqual(REGELS.vosVolgt(true, durf - 1, 0), true, "rustig op afstand: hij volgt");
  assert.strictEqual(REGELS.vosVolgt(false, durf - 1, 0), false, "te snel of dichtbij: hij volgt niet");
  assert.strictEqual(REGELS.vosVolgt(true, durf + 50, 0), false, "te ver weg volgt hij nog niet");
  // De stappen worden bewaard in de opslag.
  const winkel = new Map();
  const api = laadExtraMet(winkel);
  assert.strictEqual(api.vosStappen(), 0, "nog niets gevolgd: stap nul");
  for (let k = 0; k < 3; k++) api.vosStapOmhoog();
  assert.strictEqual(api.vosStappen(), 3, "elke keer rustig volgen telt een stap op");
  for (let k = 0; k < 5; k++) api.vosStapOmhoog();
  assert.strictEqual(api.vosStappen(), REGELS.VOS_STAPPEN_MAX, "meer dan het maximum kan niet");
  assert.ok(winkel.has("tammi.vos-stappen"), "de stappen horen bewaard te worden");
  assert.ok(SPEL.includes("function tekenVos"), "spel.js hoort het vossenjong te tekenen");
});

test("de reiger slaat toe nadat je een paar tellen stil bent blijven staan", () => {
  assert.strictEqual(REGELS.reigerSlaatToe(0), false, "als je nog beweegt, slaat hij niet toe");
  assert.strictEqual(REGELS.reigerSlaatToe(REGELS.REIGER_STIL - 1), false,
    "net te kort stil horen nog geen toeslag te geven");
  assert.strictEqual(REGELS.reigerSlaatToe(REGELS.REIGER_STIL), true,
    "lang genoeg stil horen een toeslag te geven");
  assert.strictEqual(REGELS.reigerSlaatToe(REGELS.REIGER_STIL + 5), true, "nog langer stil telt ook");
  assert.ok(SPEL.includes("regelsReigerKlaar(T.stil)"), "spel.js hoort de stilte-teller te gebruiken");
  assert.ok(SPEL.includes("T.stil = (T.stil || 0) + dt"), "spel.js hoort Tammi's stilte bij te houden");
  assert.ok(SPEL.includes("function tekenReiger"), "spel.js hoort de reiger te tekenen");
});

test("de eenden wachten als je in de weg staat en steken anders het pad over", () => {
  assert.strictEqual(REGELS.eendenWachten(0), true, "bovenop de eend wachten ze");
  assert.strictEqual(REGELS.eendenWachten(REGELS.EEND_WACHT - 1), true, "in de weg wachten ze");
  assert.strictEqual(REGELS.eendenWachten(REGELS.EEND_WACHT + 1), false, "opzij gelopen lopen ze door");
  assert.strictEqual(REGELS.eendenWachten(500), false, "ver weg is er niets in de weg");
  assert.ok(SPEL.includes("regelsEendenWachten(afstand(t.x, t.y, leid.x, leid.y))"),
    "spel.js hoort de eenden te laten wachten als Tammi in de weg staat");
  assert.ok(SPEL.includes("function tekenEenden"), "spel.js hoort het eendenfamilie te tekenen");
  assert.ok(SPEL.includes("function tekenEendVorm"), "de eenden horen met paden getekend te worden, ook de kleintjes");
});

test("het scherm Dieren vult zich met de vijf nieuwe dieren en waar je ze zag", () => {
  const winkel = new Map();
  const api = laadExtraMet(winkel);
  const soorten = api.DIEREN.map((d) => d.soort);
  for (const soort of ["haas", "specht", "vossenjong", "reiger", "eend"]) {
    assert.ok(soorten.includes(soort), `de dierenlijst hoort ${soort} te bevatten`);
  }
  // Nog niets gezien: ze staan er wel, maar grijs.
  let lijst = api.dieren({});
  assert.strictEqual(lijst.filter((d) => d.gezien).length, 0, "zonder ontmoeting is nog niets gezien");
  // Na een ontmoeting weet het scherm waar en hoe vaak.
  api.markeerDier("haas", "Het mosbos");
  api.markeerDier("haas", "Het mosbos");
  api.markeerDier("reiger", "De einder");
  lijst = api.dieren({});
  const haas = lijst.find((d) => d.soort === "haas");
  assert.ok(haas.gezien, "de haas hoort gezien te zijn");
  assert.strictEqual(haas.keer, 2, "de haas hoort twee keer gezien te zijn");
  assert.strictEqual(haas.waar, "Het mosbos", "waar je de haas zag hoort bewaard te zijn");
  const reiger = lijst.find((d) => d.soort === "reiger");
  assert.ok(reiger.gezien && reiger.keer === 1, "de reiger hoort een keer gezien te zijn");
  assert.strictEqual(reiger.waar, "De einder", "waar je de reiger zag hoort bewaard te zijn");
  // De ontmoetingen worden bewaard in de opslag (niet verzonnen).
  assert.ok(winkel.has("tammi.dieren"), "de ontmoetingen horen bewaard te worden");
  // Elk nieuw dier heeft een portrettekening in het tekenblok.
  for (const soort of ["haas", "specht", "vossenjong", "reiger", "eend"]) {
    assert.ok(SPEL.includes('d.soort === "' + soort + '"'),
      `spel.js mist het portret voor ${soort}`);
  }
});

test("de vijf dieren leven mee in de wereld (opzet, gedrag en tekenen)", () => {
  for (const veld of ["T.haas = {", "T.specht = {", "T.vos = {", "T.reiger = {", "T.eenden = {"]) {
    assert.ok(SPEL.includes(veld), `spel.js hoort ${veld} in maakMissie te zetten`);
  }
  assert.ok(SPEL.includes("function dierenStap"), "spel.js hoort het gedrag in dierenStap te zetten");
  assert.ok(SPEL.includes("function dierenTeken"), "spel.js hoort de dieren in de wereld te tekenen");
  assert.ok(SPEL.includes("dierenStap(dt)"), "de dieren horen elke stap bijgewerkt te worden");
  assert.ok(SPEL.includes("dierenTeken();"), "de dieren horen in de tekenlus te staan");
  // Het scherm Dieren blijft werken en de nieuwe dieren komen er echt in voor.
  assert.ok(SPEL.includes("tekenDierPortret"), "de dierenportretten horen te blijven bestaan");
});

// ---------------------------------------------------------------- ronde 13: de vijf natuurverschijnselen (v4.6)

test("de heksenkring staat alleen in het mos en vaker in het najaar", () => {
  // Alleen op mos: op elke andere ondergrond komt er geen kring.
  for (const og of ["zand", "steen", "water", "sneeuw", "bladeren"]) {
    assert.strictEqual(REGELS.heksenkring(og, "herfst", 0), false,
      `op ${og} hoort geen heksenkring te staan`);
    assert.strictEqual(REGELS.heksenkring(og, "herfst", 0.9), false,
      `op ${og} hoort ook bij een lage worp geen kring te staan`);
  }
  // Op mos komt hij voor.
  assert.strictEqual(REGELS.heksenkring("mos", "herfst", 0), true, "op mos hoort een kring te kunnen staan");
  // In het najaar vaker dan in de andere seizoenen.
  assert.ok(REGELS.heksenkringKans("herfst") > REGELS.heksenkringKans("zomer"),
    "in het najaar hoort de kring vaker voor te komen dan in de zomer");
  assert.ok(REGELS.heksenkringKans("herfst") > REGELS.heksenkringKans("lente"),
    "in het najaar hoort de kring vaker voor te komen dan in de lente");
  assert.ok(REGELS.heksenkringKans("herfst") > REGELS.heksenkringKans("winter"),
    "in het najaar hoort de kring vaker voor te komen dan in de winter");
  // De uitleg is feitelijk: het gaat over het mycelium en noemt geen tooverij als waar.
  assert.ok(/mycelium/.test(REGELS.HEKSENKRING_UITLEG), "de uitleg hoort over het mycelium te gaan");
  assert.ok(/kring/i.test(REGELS.HEKSENKRING_UITLEG), "de uitleg hoort uit te leggen dat het een kring is");
  // En het spel zet de kring echt in de wereld en tekent hem.
  assert.ok(SPEL.includes("T.heksenkring"), "spel.js hoort de heksenkring in de wereld te zetten");
  assert.ok(SPEL.includes("function tekenHeksenkring"), "spel.js hoort de heksenkring te tekenen");
  assert.ok(SPEL.includes("heksenkringUitleg()"), "spel.js hoort de uitleg te tonen als je een paddenstoel aanraakt");
});

test("het mos op de stenen groeit in vier stappen en blijft bewaard", () => {
  assert.strictEqual(REGELS.MOS_STAPPEN_MAX, 4, "het mos hoort in vier stappen te groeien");
  assert.strictEqual(REGELS.mosStap(0), 0, "een verse steen heeft nog geen mos");
  assert.strictEqual(REGELS.mosStap(2), 2);
  assert.strictEqual(REGELS.mosStap(99), 4, "meer dan vier stappen kan niet");
  assert.strictEqual(REGELS.mosGroei(0), 1, "een keer langs de steen maakt het mos een stap dikker");
  assert.strictEqual(REGELS.mosGroei(4), 4, "voorbij de vierde stap groeit het niet door");
  // De dikte loopt mee met de stap.
  assert.ok(REGELS.mosDikte(4) > REGELS.mosDikte(1), "de vierde stap hoort dikker te zijn dan de eerste");
  // En de stand wordt per steen in de opslag bewaard.
  const winkel = new Map();
  const api = laadExtraMet(winkel);
  assert.strictEqual(api.mosStapVan("s1_0"), 0, "een onbekende steen begint zonder mos");
  assert.strictEqual(api.mosGroeiEen("s1_0"), 1, "de eerste keer langs de steen: stap 1");
  assert.strictEqual(api.mosGroeiEen("s1_0"), 2, "de tweede keer: stap 2");
  assert.strictEqual(api.mosStapVan("s1_0"), 2, "de steen onthoudt zijn mos");
  assert.strictEqual(api.mosStapVan("s1_1"), 0, "een andere steen heeft zijn eigen mos");
  for (let k = 0; k < 5; k++) api.mosGroeiEen("s1_0");
  assert.strictEqual(api.mosStapVan("s1_0"), REGELS.MOS_STAPPEN_MAX, "meer dan vier kan niet");
  assert.ok(winkel.has("tammi.mos-stenen"), "het mos hoort bewaard te worden");
  // Het blijft bewaard als je het spel opnieuw opent.
  const api2 = laadExtraMet(winkel);
  assert.strictEqual(api2.mosStapVan("s1_0"), REGELS.MOS_STAPPEN_MAX, "het mos overleeft een nieuwe sessie");
  assert.ok(SPEL.includes("function tekenMosSteen"), "spel.js hoort het mos op de steen te tekenen");
});

test("de beek zoekt na regen een nieuwe loop en keert na droogte terug", () => {
  // De nieuwste dag staat vooraan in de geschiedenis.
  assert.strictEqual(REGELS.beekLoop(["regen"]), "nieuw", "na een regenbui loopt de beek nieuw");
  assert.strictEqual(REGELS.beekLoop(["droog", "regen"]), "nieuw", "een regenbui van gisteren telt nog");
  assert.strictEqual(REGELS.beekLoop(["droog", "droog", "droog"]), "oud", "na drie droge dagen keert de oude loop terug");
  assert.strictEqual(REGELS.beekLoop(["droog", "droog", "regen"]), "nieuw", "een verse bui geeft de nieuwe loop");
  // De droogte is recenter dan de regen: dus de oude loop.
  assert.strictEqual(REGELS.beekLoop(["droog", "droog", "droog", "regen"]), "oud",
    "droogte na een oude bui brengt de oude loop terug");
  // De drempel is drie dagen en instelbaar.
  assert.strictEqual(REGELS.BEEK_DROOG, 3, "de beek keert na drie droge dagen terug");
  assert.strictEqual(REGELS.beekLoop(["droog", "droog"], 2), "oud", "met een lagere drempel keert hij eerder terug");
  assert.strictEqual(REGELS.beekNieuw(["regen"]), true, "beekNieuw is waar na regen");
  // En het spel kiest de loop uit het echte weer.
  assert.ok(SPEL.includes("beekNieuw"), "spel.js hoort de loop van de beek te kiezen");
  assert.ok(SPEL.includes("function tekenBeek"), "spel.js hoort de beek te tekenen");
  const GELUID_BRON_BEEK = fs.readFileSync(path.join(WORTEL, "geluid.js"), "utf8");
  assert.ok(GELUID_BRON_BEEK.includes("function beekKabbel"), "geluid.js hoort het kabbelen van de beek te kennen");
  assert.ok(GELUID_BRON_BEEK.includes("beekKabbel: beekKabbel"), "het kabbelen hoort via de geluids-API beschikbaar te zijn");
  assert.ok(SPEL.includes("beekKabbel(T.beek.nieuw)"), "spel.js hoort het kabbelen anders te laten klinken na regen");
});

test("de nestjes komen alleen in de lente uit en de jongen groeien", () => {
  assert.strictEqual(REGELS.nestBewoond("lente"), true, "in de lente zijn de nestjes bewoond");
  for (const s of ["zomer", "herfst", "winter"]) {
    assert.strictEqual(REGELS.nestBewoond(s), false, `buiten de lente (${s}) zijn de nestjes leeg`);
  }
  assert.strictEqual(REGELS.NEST_JONGEN_MAX, 4, "er horen vier groeistappen te zijn");
  assert.strictEqual(REGELS.nestJongen(2), 2);
  assert.strictEqual(REGELS.nestJongen(99), 4, "meer dan vier jongen kan niet");
  assert.strictEqual(REGELS.nestGroei(0), 1, "elke keer terugkomen laat de jongen groeien");
  assert.strictEqual(REGELS.nestGroei(4), 4, "voorbij vier groeit het nestje niet door");
  // De stand wordt bewaard.
  const winkel = new Map();
  const api = laadExtraMet(winkel);
  assert.strictEqual(api.nestStapVan("n1_0"), 0, "een leeg nestje begint bij nul");
  assert.strictEqual(api.nestGroeiEen("n1_0"), 1);
  assert.strictEqual(api.nestStapVan("n1_0"), 1, "het nestje onthoudt de jongen");
  assert.ok(winkel.has("tammi.nesten"), "de nestjes horen bewaard te worden");
  // En het spel tekent de nestjes en laat de jongen alleen in de lente zien.
  assert.ok(SPEL.includes("function tekenNest"), "spel.js hoort de nestjes te tekenen");
  assert.ok(SPEL.includes("nestBewoond"), "spel.js hoort de nestjes alleen in de lente te vullen");
});

test("de dieren schuilen bij regen en gaan daarna terug naar hun gewone plek", () => {
  assert.strictEqual(REGELS.dierenSchuilen("regen"), true, "bij regen schuilen de dieren");
  assert.strictEqual(REGELS.dierenSchuilen("droog"), false, "bij droog weer blijven ze op hun plek");
  assert.strictEqual(REGELS.dierenSchuilen("mist"), false, "mist laat ze gewoon zitten");
  // Elk dier heeft een eigen zin over de regen.
  for (const dier of ["haas", "eenden", "vos", "reiger", "specht", "sven"]) {
    assert.ok(REGELS.schuilZin(dier) && REGELS.schuilZin(dier).length > 8,
      `het dier ${dier} hoort iets over de regen te zeggen`);
  }
  assert.ok(/regen|bui|droog|nat/i.test(REGELS.schuilZin("haas")), "de zin van de haas hoort over de regen te gaan");
  // En het spel zet de schuilplaatsen klaar en tekent ze.
  assert.ok(SPEL.includes("schuilx"), "spel.js hoort de schuilplaatsen klaar te zetten");
  assert.ok(SPEL.includes("function schuilDak"), "spel.js hoort de schuilplaats te tekenen");
  assert.ok(SPEL.includes("regelsSchuilZin(dd2.d)"), "spel.js hoort een dier op zijn schuilplaats te laten praten");
});

test("de vijf natuurverschijnselen staan in de wereld, de stap en de tekenlus", () => {
  for (const veld of ["T.beek =", "T.mosStenen =", "T.heksenkring =", "T.nesten =", "T.sven ="]) {
    assert.ok(SPEL.includes(veld), `spel.js hoort ${veld} in maakMissie te zetten`);
  }
  assert.ok(SPEL.includes("function natuurVerschijnselenStap"), "spel.js hoort de verschijnselen bij te werken");
  assert.ok(SPEL.includes("natuurVerschijnselenStap(dt)"), "de verschijnselen horen elke stap bijgewerkt te worden");
  assert.ok(SPEL.includes("tekenBeek();"), "de beek hoort in de tekenlus te staan");
  assert.ok(SPEL.includes("it.heksenkring"), "de heksenkring hoort in de tekenlus te staan");
  assert.ok(SPEL.includes("it.mossteen"), "de mossteen hoort in de tekenlus te staan");
  assert.ok(SPEL.includes("it.nest"), "het nestje hoort in de tekenlus te staan");
});

// ---------------------------------------------------------------- ronde 14: de zes sfeerdetails (v4.7)

test("Tammi schudt het water van zich af alleen als de bui net ophield", () => {
  assert.strictEqual(REGELS.schudNaRegen(false, true), true,
    "het regende net en nu niet meer: dan hoort ze te schudden");
  assert.strictEqual(REGELS.schudNaRegen(true, false), false,
    "als het nog regent hoort ze niet te schudden");
  assert.strictEqual(REGELS.schudNaRegen(true, true), false,
    "zolang het blijft regenen schudt ze niet");
  assert.strictEqual(REGELS.schudNaRegen(false, false), false,
    "als het al droog was is er niets om af te schudden");
  assert.strictEqual(REGELS.schudNaRegen(false, undefined), false,
    "zonder eerdere regen is er geen bui die ophoudt");
});

test("Tammi hijgt alleen na een lange of een snelle missie", () => {
  const tot = 100;
  assert.strictEqual(REGELS.hijgNaMissie(95, tot), true, "bijna de tijd vol: buiten adem");
  assert.strictEqual(REGELS.hijgNaMissie(70, tot), true, "een lange missie: buiten adem");
  assert.strictEqual(REGELS.hijgNaMissie(15, tot), true, "in hoog tempo afgerond: buiten adem");
  assert.strictEqual(REGELS.hijgNaMissie(50, tot), false, "een rustig tempo: niet hijgen");
  assert.strictEqual(REGELS.hijgNaMissie(5, 0), false, "zonder tijd is er geen missie");
  assert.strictEqual(REGELS.hijgNaMissie(-1, tot), false, "een onmogelijke waarde telt niet");
  assert.ok(REGELS.HIJG_SNEL < REGELS.HIJG_LANG, "het snelle aandeel hoort onder het lange te liggen");
});

test("bladeren drijven alleen op de beek en de plas mee", () => {
  assert.strictEqual(REGELS.drijfOpWater("beek"), true);
  assert.strictEqual(REGELS.drijfOpWater("plas"), true);
  for (const og of ["mos", "zand", "steen", "sneeuw", "bladeren", "bossen", ""]) {
    assert.strictEqual(REGELS.drijfOpWater(og), false, `op ${og} drijven geen bladeren`);
  }
});

test("muggen dansen alleen in de zomer, 's avonds, bij de plas", () => {
  assert.strictEqual(REGELS.muggenActief("zomer", 20, true), true, "zomeravond bij de plas: muggen");
  assert.strictEqual(REGELS.muggenActief("zomer", 18, true), true, "vanaf 18 uur begint het");
  assert.strictEqual(REGELS.muggenActief("zomer", 23, true), true, "tot 23 uur dansen ze");
  assert.strictEqual(REGELS.muggenActief("zomer", 24, true), false, "na 23 uur is het gedaan");
  assert.strictEqual(REGELS.muggenActief("zomer", 12, true), false, "'s middags geen muggen");
  assert.strictEqual(REGELS.muggenActief("zomer", 20, false), false, "niet bij de plas: geen muggen");
  for (const s of ["lente", "herfst", "winter"]) {
    assert.strictEqual(REGELS.muggenActief(s, 20, true), false, `in de ${s} geen muggen`);
  }
  assert.ok(REGELS.MUGGEN_AVOND_START < REGELS.MUGGEN_AVOND_EIND, "het avondvenster moet kloppen");
});

test("ademwolkjes zie je alleen in de winter", () => {
  assert.strictEqual(REGELS.ademWolken("winter"), true, "in de winter zie je Tammi's adem");
  for (const s of ["lente", "zomer", "herfst"]) {
    assert.strictEqual(REGELS.ademWolken(s), false, `in de ${s} geen ademwolkjes`);
  }
  assert.strictEqual(REGELS.ademWolken(undefined), false, "zonder seizoen geen ademwolkjes");
});

test("de warme gloed danst alleen waar echt een vuur brandt", () => {
  assert.strictEqual(REGELS.kampvuurGloed(true), true, "met een vuur is er gloed");
  assert.strictEqual(REGELS.kampvuurGloed(false), false, "zonder vuur geen gloed");
  assert.strictEqual(REGELS.kampvuurGloed(undefined), false, "zonder vuur geen gloed");
});

test("de zes sfeerdetails staan in de wereld, de stap en de tekenlus", () => {
  for (const veld of ["T.plas =", "T.drijfBladeren =", "T.hutvuur =", "T.adem =", "T.waterDruppels =", "T.hijg ="]) {
    assert.ok(SPEL.includes(veld), `spel.js hoort ${veld} in maakMissie te zetten`);
  }
  assert.ok(SPEL.includes("function sfeerDetailsStap"), "spel.js hoort de details bij te werken");
  assert.ok(SPEL.includes("sfeerDetailsStap(dt)"), "de details horen elke stap bijgewerkt te worden");
  for (const fn of ["tekenPlas();", "tekenDrijfBladeren();", "tekenMuggen();", "tekenAdem();",
    "tekenWaterDruppels();", "tekenVuurGloed();"]) {
    assert.ok(SPEL.includes(fn), `spel.js hoort ${fn} in de tekenlus te zetten`);
  }
  assert.ok(SPEL.includes("function tekenPlas"), "de plas hoort met paden getekend te worden");
  assert.ok(SPEL.includes("function muggenStart"), "de muggen horen een eigen start te hebben");
});

test("de voorwaarden van elk detail zijn echt aangesloten op het spel", () => {
  // Water afschudden hangt aan de regel dat de bui net ophield.
  assert.ok(/regelsSchudNaRegen\(regen, T\.wasRegen\)/.test(SPEL),
    "het afschudden hoort aan schudNaRegen te hangen");
  // Hijgen hangt aan de duur van de vorige missie.
  assert.ok(/regelsHijgNaMissie\(laatsteMissieGebruikt, laatsteMissieTotaal\)/.test(SPEL),
    "het hijgen hoort aan hijgNaMissie te hangen");
  // Muggen hangen aan seizoen en uur, en alleen bij de plas.
  assert.ok(/regelsMuggenActief\(seizoenHuidig\(\), uurNu\(\), true\)/.test(SPEL),
    "de muggen horen aan seizoen, uur en de plas te hangen");
  // Ademwolkjes hangen aan de winter.
  assert.ok(/regelsAdemWolken\(seizoenHuidig\(\)\)/.test(SPEL),
    "de ademwolkjes horen aan het seizoen te hangen");
  // De vuurgloed hangt aan de regel dat er een vuur brandt.
  assert.ok(/regelsKampvuurGloed\(true\)/.test(SPEL),
    "de gloed hoort alleen bij een brandend vuur te komen");
});

test("de nieuwe geluidjes bestaan in de synthesizer (geen bestanden)", () => {
  const GELUID_BRON = fs.readFileSync(path.join(WORTEL, "geluid.js"), "utf8");
  for (const fn of ["function waterSchud", "function puf", "function knetter"]) {
    assert.ok(GELUID_BRON.includes(fn), `geluid.js hoort ${fn} te hebben`);
  }
  for (const koppel of ["waterSchud: waterSchud", "puf: puf", "knetter: knetter"]) {
    assert.ok(GELUID_BRON.includes(koppel), `geluid.js hoort ${koppel} aan te bieden`);
  }
  assert.ok(SPEL.includes("GELUID.waterSchud"), "het spel hoort het water-afschudden af te spelen");
  assert.ok(SPEL.includes("GELUID.puf"), "het spel hoort het hijgen af te spelen");
  assert.ok(SPEL.includes("GELUID.knetter"), "het spel hoort het vuurgeknetter af te spelen");
});

// ---------------------------------------------------------------- ronde 15: de zes nieuwe sfeerdetails (v4.8)

test("een vlinder landt alleen op Tammi's neus in de lente of zomer, bij bloemen en als ze stil staat", () => {
  assert.strictEqual(REGELS.vlinderLandt("zomer", 5, true), true,
    "zomer, bij bloemen en een paar tellen stil: de vlinder landt");
  assert.strictEqual(REGELS.vlinderLandt("lente", 4, true), true, "in de lente net zo goed");
  assert.strictEqual(REGELS.vlinderLandt("zomer", 3, true), false, "nog te kort stil: hij wacht");
  assert.strictEqual(REGELS.vlinderLandt("zomer", 5, false), false, "zonder bloemen komt er geen vlinder");
  for (const s of ["herfst", "winter"]) {
    assert.strictEqual(REGELS.vlinderLandt(s, 9, true), false, `in de ${s} geen vlinder op de neus`);
  }
  assert.strictEqual(REGELS.vlinderLandt("zomer", -1, true), false, "een onmogelijke tijd telt niet");
  assert.ok(REGELS.VLINDER_STIL > 0, "Tammi moet echt even stil staan voor de vlinder durft");
});

test("regen druppelt alleen van de bladeren nadat de bui ophield, en houdt daarna op", () => {
  assert.strictEqual(REGELS.bladDruppelt(0), true, "meteen na de bui begint het nadruppelen");
  assert.strictEqual(REGELS.bladDruppelt(10), true, "een poosje later druppelt het nog");
  assert.strictEqual(REGELS.bladDruppelt(REGELS.BLADDRUPPEL_DUUR), true, "op het randje nog wel");
  assert.strictEqual(REGELS.bladDruppelt(REGELS.BLADDRUPPEL_DUUR + 1), false, "daarna houdt het op");
  assert.strictEqual(REGELS.bladDruppelt(-1), false, "zonder bui druppelt er niets");
  assert.strictEqual(REGELS.bladDruppelt(undefined), false, "zonder tijd ook niet");
  assert.ok(REGELS.BLADDRUPPEL_DUUR > 0, "het nadruppelen moet een poosje duren");
});

test("Tammi laat moddersporen achter op natte grond of langs het water", () => {
  assert.strictEqual(REGELS.modderSpoor(true, false), true, "natte grond: een modderspoor");
  assert.strictEqual(REGELS.modderSpoor(false, true), true, "langs de plas of beek: ook modder");
  assert.strictEqual(REGELS.modderSpoor(true, true), true, "allebei: zeker modder");
  assert.strictEqual(REGELS.modderSpoor(false, false), false, "droge grond ver weg van water: geen spoor");
});

test("bijen vliegen alleen in de lente of zomer en alleen waar bloemen staan", () => {
  assert.strictEqual(REGELS.bijenActief("lente", true), true, "in de lente bij bloemen: bijen");
  assert.strictEqual(REGELS.bijenActief("zomer", true), true, "in de zomer bij bloemen: bijen");
  assert.strictEqual(REGELS.bijenActief("lente", false), false, "zonder bloemen geen bijen");
  for (const s of ["herfst", "winter"]) {
    assert.strictEqual(REGELS.bijenActief(s, true), false, `in de ${s} geen bijen`);
  }
});

test("sneeuw blijft liggen in de winter en smelt in de middag bij de zon", () => {
  assert.strictEqual(REGELS.sneeuwLigt("winter"), true, "in de winter ligt er sneeuw");
  for (const s of ["lente", "zomer", "herfst"]) {
    assert.strictEqual(REGELS.sneeuwLigt(s), false, `in de ${s} ligt er geen sneeuw`);
  }
  // 's ochtends een dikke laag, in de middag dunner, 's avonds weer wat aangevroren.
  assert.strictEqual(REGELS.sneeuwLaag("winter", 8), 1, "vroeg in de ochtend: dikke laag");
  assert.ok(REGELS.sneeuwLaag("winter", 15) < REGELS.sneeuwLaag("winter", 12),
    "in de middag wordt de laag dunner");
  assert.ok(REGELS.sneeuwLaag("winter", 15) > 0, "de laag smelt niet helemaal weg");
  assert.strictEqual(REGELS.sneeuwLaag("zomer", 14), 0, "in de zomer ligt er geen sneeuw");
  assert.strictEqual(REGELS.sneeuwSmelt("winter", 14), true, "in de middag smelt het bij zon");
  assert.strictEqual(REGELS.sneeuwSmelt("winter", 7), false, "'s ochtends smelt er nog niets");
  assert.strictEqual(REGELS.sneeuwSmelt("zomer", 14), false, "in de zomer valt er niets te smelten");
  assert.ok(REGELS.SNEEUW_SMELT_UUR < REGELS.SNEEUW_VAST_UUR, "het smeltvenster moet kloppen");
});

test("een regenboog verschijnt alleen na een flinke bui terwijl de zon doorbreekt", () => {
  assert.strictEqual(REGELS.regenboogNaBui(true, true), true, "flinke bui voorbij en de zon schijnt: regenboog");
  assert.strictEqual(REGELS.regenboogNaBui(true, false), false, "geen zon: geen regenboog");
  assert.strictEqual(REGELS.regenboogNaBui(false, true), false, "een klein buitje geeft geen boog");
  assert.strictEqual(REGELS.regenboogNaBui(false, false), false, "geen bui en geen zon: niets");
  assert.strictEqual(REGELS.regenboogNaBui(undefined, true), false, "zonder flinke bui niets");
});

test("de zes nieuwe sfeerdetails staan in de wereld, de stap en de tekenlus", () => {
  for (const veld of ["T.bloemen =", "T.vlinderNeus =", "T.bijen =", "T.bladDruppels =",
    "T.modderSporen =", "T.regenboog =", "T.sneeuwLaag ="]) {
    assert.ok(SPEL.includes(veld), `spel.js hoort ${veld} te zetten`);
  }
  assert.ok(SPEL.includes("function sfeerDetails2Stap"), "spel.js hoort de details bij te werken");
  assert.ok(SPEL.includes("sfeerDetails2Stap(dt)"), "de details horen elke stap bijgewerkt te worden");
  assert.ok(SPEL.includes("function bijenStart"), "de bijen horen een eigen start te hebben");
  for (const fn of ["tekenVlinderOpPunt(", "tekenBijen();", "tekenBladDruppels();",
    "tekenModderSporen();", "tekenSneeuwGrond();", "tekenSneeuwTakken();",
    "tekenSneeuwSmelt();", "tekenRegenboog();"]) {
    assert.ok(SPEL.includes(fn), `spel.js hoort ${fn} in de tekenlus te zetten`);
  }
});

test("de voorwaarden van de nieuwe details zijn echt aangesloten op het spel", () => {
  assert.ok(/regelsVlinderLandt\(seizoen, T\.stil, bijBloemen\(\)\)/.test(SPEL),
    "de vlinder hoort aan seizoen, stilstand en de bloemen te hangen");
  assert.ok(/regelsBladDruppelt\(T\.naBuiTijd\)/.test(SPEL),
    "het nadruppelen hoort aan de tijd na de bui te hangen");
  assert.ok(/regelsModderSpoor\(nat, bijWater\(\)\)/.test(SPEL),
    "de moddersporen horen aan natte grond en het water te hangen");
  assert.ok(/regelsBijenActief\(seizoen, bl\.length > 0\)/.test(SPEL),
    "de bijen horen aan het seizoen en de bloemen te hangen");
  assert.ok(/regelsSneeuwLaag\(seizoen, uur\)/.test(SPEL),
    "de sneeuwlaag hoort aan seizoen en uur te hangen");
  assert.ok(/regelsRegenboogNaBui\(T\.flinkeBui, zonSchijnt\(\)\)/.test(SPEL),
    "de regenboog hoort aan de flinke bui en de zon te hangen");
});

test("de nieuwe geluidjes van v4.8 bestaan in de synthesizer (geen bestanden)", () => {
  const GELUID_BRON = fs.readFileSync(path.join(WORTEL, "geluid.js"), "utf8");
  for (const fn of ["function bladDruppel", "function bijZoom"]) {
    assert.ok(GELUID_BRON.includes(fn), `geluid.js hoort ${fn} te hebben`);
  }
  for (const koppel of ["bladDruppel: bladDruppel", "bijZoom: bijZoom"]) {
    assert.ok(GELUID_BRON.includes(koppel), `geluid.js hoort ${koppel} aan te bieden`);
  }
  assert.ok(SPEL.includes("GELUID.bladDruppel"), "het spel hoort het tikken van de druppels af te spelen");
  assert.ok(SPEL.includes("GELUID.bijZoom"), "het spel hoort het zoemen van de bijen af te spelen");
});

// ---------------------------------------------------------------- v4.9: het jaar rond

test("extra.js levert de seizoensuiterlijken, het dier per seizoen en de gedichten", () => {
  const api = laadExtra();
  for (const fn of ["SEIZOEN_UITZICHT", "SEIZOEN_DIER", "seizoenDier", "GEDICHTEN",
    "gedichtenLijst", "gedichtenOrde", "gedichtenGelezen", "gedichtGelezen", "markeerGedichtGelezen"]) {
    assert.ok(api[fn] !== undefined, `extra.js hoort ${fn} aan te bieden`);
  }
  assert.strictEqual(api.SEIZOENEN.length, 4, "vier seizoenen");
});

test("elk seizoensuiterlijk hoort bij precies zijn eigen seizoen", () => {
  const api = laadExtra();
  const U = api.SEIZOEN_UITZICHT;
  // Bloesem alleen in de lente.
  assert.ok(U.bloesem("lente"), "in de lente bloeien de takken");
  for (const s of ["zomer", "herfst", "winter"]) assert.ok(!U.bloesem(s), `geen bloesem in de ${s}`);
  // Hoog gras en hooi alleen in de zomer.
  assert.ok(U.hoogGras("zomer") && U.hooi("zomer"), "in de zomer staat het gras hoog met hooi");
  for (const s of ["lente", "herfst", "winter"]) { assert.ok(!U.hoogGras(s), `geen hoog gras in de ${s}`); assert.ok(!U.hooi(s), `geen hooi in de ${s}`); }
  // Vallende eikels alleen in de herfst.
  assert.ok(U.eikelsVallen("herfst"), "in de herfst vallen de eikels");
  for (const s of ["lente", "zomer", "winter"]) assert.ok(!U.eikelsVallen(s), `geen vallende eikels in de ${s}`);
  // Een dichte plas alleen in de winter.
  assert.ok(U.dichtePlas("winter"), "in de winter ligt de plas dicht");
  for (const s of ["lente", "zomer", "herfst"]) assert.ok(!U.dichtePlas(s), `geen dichtgevroren plas in de ${s}`);
});

test("elk seizoen heeft zijn eigen dier, en dat verschijnt alleen in zijn seizoen", () => {
  const api = laadExtra();
  const gids = api.SEIZOEN_DIER;
  const soorten = [];
  for (const s of ["lente", "zomer", "herfst", "winter"]) {
    const d = api.seizoenDier(s);
    assert.ok(d && d.naam && d.soort && d.zin, `het ${s}-dier hoort een naam, soort en zin te hebben`);
    assert.strictEqual(d, gids[s], "seizoenDier hoort het dier van dat seizoen te geven");
    soorten.push(d.soort);
  }
  assert.strictEqual(new Set(soorten).size, 4, "de vier seizoensdieren zijn verschillend");
  // Ze staan ook in de dierenlijst van het spel, zodat ze in het scherm 'dieren' komen.
  for (const soort of soorten) {
    assert.ok(api.DIEREN.some((d) => d.soort === soort), `het dier ${soort} hoort in de dierenlijst te staan`);
  }
});

test("de vier gedichten staan per seizoen klaar, het huidige seizoen vooraan", () => {
  const api = laadExtra();
  assert.strictEqual(api.GEDICHTEN.length, 4, "vier gedichten");
  const perSeizoen = {};
  for (const g of api.GEDICHTEN) {
    assert.ok(["lente", "zomer", "herfst", "winter"].includes(g.seizoen), "elk gedicht hoort een seizoen te hebben");
    assert.ok(typeof g.titel === "string" && g.titel.length > 0, "elk gedicht hoort een titel te hebben");
    assert.ok(Array.isArray(g.regels) && g.regels.length >= 4 && g.regels.length <= 8,
      `het gedicht van ${g.seizoen} hoort vier tot acht regels te hebben`);
    perSeizoen[g.seizoen] = g;
  }
  assert.strictEqual(Object.keys(perSeizoen).length, 4, "voor elk seizoen een gedicht");
  // Het gedicht van het huidige seizoen staat vooraan.
  for (const s of ["lente", "zomer", "herfst", "winter"]) {
    const orde = api.gedichtenLijst(s);
    assert.strictEqual(orde.length, 4, "alle vier gedichten zijn leesbaar");
    assert.strictEqual(orde[0].seizoen, s, `het ${s}-gedicht hoort vooraan te staan`);
  }
});

test("een gelezen gedicht krijgt een vinkje", () => {
  const api = laadExtra();
  assert.ok(!api.gedichtGelezen("winter"), "nog niets gelezen");
  assert.ok(api.markeerGedichtGelezen("winter"), "het wintergedicht hoort gemarkeerd te kunnen worden");
  assert.ok(api.gedichtGelezen("winter"), "het wintergedicht is nu gelezen");
  assert.ok(!api.markeerGedichtGelezen("winter"), "tweemaal markeren doet niets");
  assert.deepStrictEqual(api.gedichtenGelezen(), ["winter"], "alleen het wintergedicht is gelezen");
  assert.ok(!api.markeerGedichtGelezen("bestaatniet"), "een onbekend seizoen hoort niet te lukken");
});

test("de vier seizoensuiterlijken zitten echt in de tekenlus en de stap", () => {
  // Bloesem op de takken en de herfstkleuren liggen bovenop het decor.
  assert.ok(SPEL.includes("function tekenBlossemTakken"), "de bloesem hoort getekend te worden");
  assert.ok(SPEL.includes("function tekenHerfstTakken"), "de herfstkleuren horen getekend te worden");
  assert.ok(/tekenBlossemTakken\(\);/.test(SPEL) && /tekenHerfstTakken\(\);/.test(SPEL),
    "de bloesem en de herfstkleuren horen in de tekenlus te staan");
  // Hoog gras en hooi (zomer).
  assert.ok(SPEL.includes("function tekenHoogGras"), "het hoge gras hoort getekend te worden");
  assert.ok(/tekenHoogGras\(\);/.test(SPEL), "het hoge gras hoort in de tekenlus te staan");
  assert.ok(SPEL.includes("function tekenHooibaal") && SPEL.includes("it.hooibaal"),
    "de hooibalen horen in de wereld te staan");
  // Vallende eikels (herfst).
  assert.ok(SPEL.includes("function tekenEikelsVal"), "de vallende eikels horen getekend te worden");
  assert.ok(/tekenEikelsVal\(\);/.test(SPEL), "de vallende eikels horen in de tekenlus te staan");
  assert.ok(SPEL.includes("seizoenUitzicht(\"eikelsVallen\""), "de eikels horen alleen in hun seizoen te vallen");
  // De dichte plas (winter).
  assert.ok(SPEL.includes("function opHetIjs") && SPEL.includes("function ijsStap"),
    "het ijs en het glijden horen in het spel te zitten");
  assert.ok(SPEL.includes("seizoenUitzicht(\"dichtePlas\")"), "de plas hoort alleen in de winter dicht te zijn");
  assert.ok(/seizoenVerdiepingStap\(dt\);/.test(SPEL), "de seizoensverdieping hoort in de stap te lopen");
});

test("het eigen dier per seizoen staat in de wereld met een tik en een zin", () => {
  assert.ok(SPEL.includes("T.seizoenDier ="), "het seizoensdier hoort in de wereld te staan");
  assert.ok(SPEL.includes("function tekenSeizoenDier"), "het seizoensdier hoort getekend te worden");
  assert.ok(/tekenSeizoenDier\(\);/.test(SPEL), "het seizoensdier hoort in de tekenlus te staan");
  assert.ok(SPEL.includes("X.seizoenDier") || SPEL.includes("TammiExtra.seizoenDier"),
    "het spel hoort het dier van dit seizoen op te vragen");
  assert.ok(SPEL.includes("markeerDier(sdT.soort"), "een aangeraakt seizoensdier hoort onthouden te worden");
});

test("de nieuwe geluidjes van v4.9 bestaan in de synthesizer (geen bestanden)", () => {
  const GELUID_BRON = fs.readFileSync(path.join(WORTEL, "geluid.js"), "utf8");
  for (const fn of ["function eikelTik", "function ijsKraak"]) {
    assert.ok(GELUID_BRON.includes(fn), `geluid.js hoort ${fn} te hebben`);
  }
  for (const koppel of ["eikelTik: eikelTik", "ijsKraak: ijsKraak"]) {
    assert.ok(GELUID_BRON.includes(koppel), `geluid.js hoort ${koppel} aan te bieden`);
  }
  assert.ok(SPEL.includes("GELUID.eikelTik"), "het spel hoort een vallende eikel te laten tikken");
  assert.ok(SPEL.includes("GELUID.ijsKraak"), "het spel hoort het ijs te laten kraken");
});

test("de gedichten staan in het scherm bieb", () => {
  assert.ok(SPEL.includes("biebGedichtTegels"), "de bieb hoort een gedichtenplank te hebben");
  assert.ok(SPEL.includes("tekenGedichtLees"), "een gedicht hoort getekend te kunnen worden");
  assert.ok(SPEL.includes("T.gedichtLees"), "de bieb hoort het open gedicht te onthouden");
  assert.ok(SPEL.includes("markeerGedichtGelezen"), "een gelezen gedicht hoort een vinkje te krijgen");
});

// ---------------------------------------------------------------- v5.0: geluid en muziek als sfeer (acht verdiepingen)

test("1. de muziek verandert met het weer: regen lager en rustiger, zon helderder, onweer met spanning", () => {
  const droog = GELUID.weerMelodie(0, "droog");
  const basis = GELUID.melodieVoor(0);
  assert.deepStrictEqual(droog.noten, basis.noten, "zonder weer blijft het gewone deuntje staan");

  const regen = GELUID.weerMelodie(0, "regen");
  assert.ok(regen.noten[0] < droog.noten[0], "in de regen klinkt het deuntje lager");
  assert.ok(regen.noot > droog.noot, "in de regen gaat het deuntje rustiger (trager)");
  assert.ok(regen.volume < droog.volume, "in de regen is de muziek zachter");

  const helder = GELUID.weerMelodie(0, "helder");
  assert.ok(helder.noten[0] > droog.noten[0], "bij zon klinkt het deuntje helderder (hoger)");
  assert.strictEqual(GELUID.weerMuziekCode("gloed", "droog", false), "helder", "'gloed' is zon");

  const onweer = GELUID.weerMelodie(0, "onweer");
  assert.strictEqual(onweer.spanning, true, "onweer hoort spanning te hebben");
  assert.ok(onweer.noten.length > droog.noten.length, "onweer heeft extra spanningstonen");
  assert.strictEqual(GELUID.weerMuziekCode("regen", "regen", true), "onweer", "een flinke bui is onweer");

  // Elke weerstem heeft zijn eigen vingerafdruk (klinkt echt anders).
  const vinger = new Set();
  for (const code of ["droog", "helder", "regen", "mist", "sneeuw", "wind", "onweer"]) {
    const m = GELUID.weerMelodie(0, code);
    vinger.add(code + "|" + m.golf + "|" + m.noot + "|" + m.noten.join(","));
  }
  assert.strictEqual(vinger.size, 7, "zeven weerstemmen horen allemaal anders te klinken");
  assert.ok(GELUID.weerMuziekCode("mist", "droog", false) === "mist", "mist is mist");
  assert.ok(GELUID.weerMuziekCode("geen", "wind", false) === "wind", "wind van vandaag is wind");
});

test("2. elk dier heeft een eigen geluidje met eigen toonhoogte én eigen ritme", () => {
  // De dieren uit de opdracht staan er allemaal in.
  const verplicht = ["eekhoorn", "wasbeer", "uil", "hondenjong", "haas", "specht", "reiger",
    "eenden", "egel", "roodborst", "das"];
  for (const dier of verplicht) {
    assert.ok(GELUID.dierKlank(dier), `geluid.js hoort een geluidje voor ${dier} te hebben`);
    assert.ok(GELUID.dierKlank(dier).naam, `${dier} hoort een naam te hebben`);
  }
  // Twee dieren delen nooit allebei: toonhoogte, golfvorm én ritme samen zijn uniek.
  const vinger = new Set();
  for (const dier of GELUID.dierenGeluid()) {
    const k = GELUID.dierKlank(dier);
    vinger.add(k.golf + "|" + k.noten.join(",") + "|" + k.ritme.join(","));
  }
  assert.strictEqual(vinger.size, GELUID.dierenGeluid().length,
    "geen twee dieren mogen hetzelfde klinken");
  // Ze verschillen ook echt in toonhoogte: een mus fluit hoger dan een das gromt.
  assert.ok(GELUID.dierKlank("roodborst").noten[0] > GELUID.dierKlank("das").noten[0]);
  assert.ok(GELUID.dierKlank("eekhoorn").noten[0] > GELUID.dierKlank("uil").noten[0]);
});

test("3. regen tikt anders op bladeren dan op de grond", () => {
  const blad = GELUID.regenKlank("blad");
  const grond = GELUID.regenKlank("grond");
  assert.ok(blad.freq > grond.freq, "op de bladeren tikt de regen hoger dan op de grond");
  assert.strictEqual(blad.filter, "highpass", "op de bladeren: een fel hoog geluid");
  assert.strictEqual(grond.filter, "lowpass", "op de grond: een dof laag geluid");
  assert.notStrictEqual(blad.lengte, grond.lengte, "ook de lengte van de tik verschilt");
  // De regel in spel.js kiest echt tussen blad en grond.
  assert.ok(SPEL.includes("function onderBoom") && SPEL.includes('"blad" : "grond"'),
    "het spel hoort te kiezen tussen regen op bladeren en regen op de grond");
});

test("4. de wind klinkt anders door het gras dan door de takken", () => {
  const gras = GELUID.windKlank("gras");
  const takken = GELUID.windKlank("takken");
  assert.ok(gras.freq < takken.freq, "door het gras ruist de wind lager dan door de takken");
  assert.strictEqual(gras.filter, "lowpass", "gras: een laag, breed geruis");
  assert.strictEqual(takken.filter, "bandpass", "takken: een hoger, smaller geruis");
  assert.ok(SPEL.includes("function openPlekMetGras") && SPEL.includes('"gras" : "takken"'),
    "het spel hoort te kiezen tussen wind door gras en wind door takken");
});

test("5. de kerkklok slaat het uur, met twaalf slagen voor twaalf uur en middernacht", () => {
  assert.strictEqual(GELUID.klokSlagen(1), 1);
  assert.strictEqual(GELUID.klokSlagen(7), 7);
  assert.strictEqual(GELUID.klokSlagen(12), 12);
  assert.strictEqual(GELUID.klokSlagen(13), 1, "na twaalf uur begint het opnieuw");
  assert.strictEqual(GELUID.klokSlagen(17), 5);
  assert.strictEqual(GELUID.klokSlagen(0), 12, "middernacht slaat twaalf keer");
  assert.ok(GELUID.KLOK.grond > 0 && GELUID.KLOK.volume > 0, "de klok heeft een echte toon en klank");
  // In het spel slaat hij alleen als het rustig is en niet tijdens een baasgevecht of regen.
  assert.ok(SPEL.includes("function bosKlankStap") && SPEL.includes("GELUID.kerkklok"),
    "het spel hoort de kerkklok af te spelen");
  assert.ok(/var rustig = !isBaas && !regentNu\(\);/.test(SPEL),
    "de klok hoort alleen te slaan als het rustig is");
});

test("6. in de vroege ochtend is het even stil (alleen vogels), daarna komt de muziek terug", () => {
  assert.strictEqual(GELUID.isOchtend(5), true, "vijf uur is vroeg");
  assert.strictEqual(GELUID.isOchtend(6), true);
  assert.strictEqual(GELUID.isOchtend(7), true);
  assert.strictEqual(GELUID.isOchtend(8), false, "acht uur is niet meer vroeg");
  assert.strictEqual(GELUID.isOchtend(12), false);
  assert.strictEqual(GELUID.isOchtend(4), false, "vier uur telt niet mee");
  assert.ok(GELUID.OCHTEND_STILTE_SECONDEN > 0, "de stilte hoort een poosje te duren");
  // Het spel start in de ochtend alleen vogels en begint de muziek daarna.
  assert.ok(SPEL.includes("ochtendStilte") && SPEL.includes('startAchtergrond("vogels")'),
    "in de ochtend hoort het spel eerst alleen vogels te laten horen");
  assert.ok(SPEL.includes("De muziek komt weer op gang"),
    "de muziek hoort na de ochtendstilte weer op gang te komen");
});

test("7. de zachte muziek staat standaard UIT en gaat vanzelf uit", () => {
  const api = laadInst();
  assert.strictEqual(api.slaapmuziek(), false, "zachte muziek hoort standaard UIT te staan");
  api.zetSlaapmuziek(true);
  assert.strictEqual(api.slaapmuziek(), true, "je kunt hem aanzetten");
  api.zetSlaapmuziek(false);
  assert.strictEqual(api.slaapmuziek(), false, "en weer uitzetten");
  // De schakelaar staat in het instellingenpaneel.
  assert.ok(PAGINA.includes("inst-slaapmuziek"), "het paneel hoort een schakelaar voor de zachte muziek te hebben");
  assert.ok(SCHIL.includes("startSlaapMuziek") && SCHIL.includes("stopSlaapMuziek"),
    "de schil hoort de zachte muziek aan en uit te zetten");
  // De muziek is zacht en gaat vanzelf uit.
  assert.ok(GELUID.slaapDuur() > 0, "de zachte muziek gaat na een tijdje vanzelf uit");
  assert.strictEqual(GELUID.SLAAP.duurSeconden, GELUID.slaapDuur());
  assert.ok(GELUID.slaapMelodie().volume < 0.05, "de zachte muziek is echt zacht");
  assert.ok(GELUID.slaapMelodie().noot >= 1.0, "de zachte muziek is langzaam");
  assert.ok(GELUID_BRON.includes("setTimeout(function () { stopSlaapMuziek(); }"),
    "de zachte muziek hoort zichzelf na een tijdje uit te zetten");
});

test("8. bij elke mijlpaal hoort een eigen, herkenbaar geluidje", () => {
  for (const soort of ["medaille", "plankje", "standbeeld", "feestdag", "driesters"]) {
    assert.ok(GELUID.mijlpaalKlank(soort), `geluid.js hoort een geluidje voor de mijlpaal ${soort} te hebben`);
  }
  // Hetzelfde soort mijlpaal klinkt altijd hetzelfde, en de soorten verschillen van elkaar.
  const vinger = new Set();
  for (const soort of GELUID.mijlpalen()) {
    const k = GELUID.mijlpaalKlank(soort);
    vinger.add(k.golf + "|" + k.noten.join(","));
  }
  assert.strictEqual(vinger.size, GELUID.mijlpalen().length,
    "elk soort mijlpaal hoort zijn eigen geluidje te hebben");
  assert.deepStrictEqual(GELUID.mijlpaalKlank("medaille"), GELUID.mijlpaalKlank("medaille"),
    "hetzelfde soort mijlpaal klinkt altijd hetzelfde");
  // Het spel speelt ze echt af op de juiste momenten.
  for (const koppel of ['speelMijlpaal("plankje")', 'speelMijlpaal("standbeeld")',
    'speelMijlpaal("feestdag")', 'speelMijlpaal("driesters")']) {
    assert.ok(SPEL.includes(koppel), `het spel hoort ${koppel} af te spelen`);
  }
});

test("9. de acht geluidsverdiepingen staan in de synthesizer en het spel speelt ze af", () => {
  for (const fn of ["function weerMelodie", "function speelDier", "function regenTik",
    "function windDoor", "function kerkklok", "function isOchtend", "function startSlaapMuziek",
    "function speelMijlpaal"]) {
    assert.ok(GELUID_BRON.includes(fn), `geluid.js hoort ${fn} te hebben`);
  }
  for (const koppel of ["speelDier: speelDier", "regenTik: regenTik", "windDoor: windDoor",
    "kerkklok: kerkklok", "speelMijlpaal: speelMijlpaal", "zetWeerMuziek: zetWeerMuziek"]) {
    assert.ok(GELUID_BRON.includes(koppel), `geluid.js hoort ${koppel} aan te bieden`);
  }
  assert.ok(SPEL.includes("function bosKlankStap") && SPEL.includes("bosKlankStap(dt)"),
    "het spel hoort de omgeving te laten klinken in de spelstap");
  assert.ok(SPEL.includes("huidigWeerCode") && SPEL.includes("GELUID.zetWeerMuziek"),
    "het spel hoort de muziek op het weer te zetten");
  // Alles blijft uit de oscillator komen: geen geluidsbestanden.
  assert.ok(!/\.mp3|\.wav|\.ogg/i.test(GELUID_BRON), "er horen geen geluidsbestanden te zijn");
});

// ---------------------------------------------------------------- v5.1: het jaar rond en je eigen plek

test("1. het licht verschilt per seizoen: winter laag en bleek, zomer hoog en fel", () => {
  const api = laadExtra();
  const L = api.SEIZOEN_LICHT;
  assert.ok(L && L.lente && L.zomer && L.herfst && L.winter, "vier seizoenslichten");
  // De zomer staat het hoogst, de winter het laagst met de langste schaduwen.
  assert.ok(L.zomer.zonHoogte > L.lente.zonHoogte, "de zomerzon staat hoger dan de lentezon");
  assert.ok(L.lente.zonHoogte > L.herfst.zonHoogte, "de lentezon staat hoger dan de herfstzon");
  assert.ok(L.herfst.zonHoogte > L.winter.zonHoogte, "de winterzon staat het laagst");
  assert.ok(L.winter.schaduwLengte > L.herfst.schaduwLengte && L.herfst.schaduwLengte > L.zomer.schaduwLengte,
    "de schaduwen zijn het langst in de winter en het kortst in de zomer");
  // De lucht- en schaduwkleuren verschillen echt per seizoen.
  const luchten = new Set(["lente", "zomer", "herfst", "winter"].map((s) => L[s].lucht.join(",")));
  assert.strictEqual(luchten.size, 4, "elke seizoen hoort zijn eigen luchtkleur te hebben");
  const schaduwen = new Set(["lente", "zomer", "herfst", "winter"].map((s) => L[s].schaduwKleur.join(",")));
  assert.strictEqual(schaduwen.size, 4, "elke seizoen hoort zijn eigen schaduwkleur te hebben");
  assert.strictEqual(api.seizoenLicht("bestaat-niet").naam, "Zomer", "een onbekend seizoen valt terug op de zomer");
  assert.ok(SPEL.includes("function tekenSeizoenLicht") && SPEL.includes("tekenSeizoenLicht()"),
    "het seizoenslicht hoort in de wereld getekend te worden");
  assert.ok(SPEL.includes("function schaduw") && SPEL.includes("seizoenLicht();"),
    "de schaduwen horen met het seizoen mee te veranderen");
});

test("2. de vier seizoensmedailles zijn apart te halen en de vijfde bij alle vier", () => {
  const namen = REGELS.MEDAILLES.map((m) => m.naam);
  for (const n of ["seizoen-lente", "seizoen-zomer", "seizoen-herfst", "seizoen-winter", "heel-jaar"]) {
    assert.ok(namen.includes(n), `de medaillemuur mist ${n}`);
  }
  const leeg = REGELS.medailles({ aantal: 2000 }, []);
  assert.ok(!leeg.find((m) => m.naam === "seizoen-lente").gehaald, "zonder lentemissies valt de lentemedaille niet");
  const een = REGELS.medailles({ seizoen: { lente: 1, zomer: 0, herfst: 0, winter: 0 } }, []);
  assert.ok(een.find((m) => m.naam === "seizoen-lente").gehaald, "één lentemissie haalt de lentemedaille");
  assert.ok(!een.find((m) => m.naam === "heel-jaar").gehaald, "met één seizoen valt 'Het hele jaar door' niet");
  const vier = REGELS.medailles({ seizoen: { lente: 3, zomer: 2, herfst: 5, winter: 1 } }, []);
  for (const n of ["seizoen-lente", "seizoen-zomer", "seizoen-herfst", "seizoen-winter", "heel-jaar"]) {
    assert.ok(vier.find((m) => m.naam === n).gehaald, `${n} hoort bij alle vier de seizoenen gehaald te zijn`);
  }
  assert.strictEqual(REGELS.MEDAILLES.find((m) => m.naam === "heel-jaar").titel, "Het hele jaar door",
    "de vijfde medaille hoort 'Het hele jaar door' te heten");
  assert.ok(SCHIL.includes("tammi.seizoenmissies"), "de seizoensteller hoort in de schil te staan");
});

test("3. de kalender noemt het eerstvolgende feest en toont de maanden als vakken", () => {
  const api = laadExtra();
  const vlg = api.volgendeFeest(new Date(2027, 11, 28).getTime());
  assert.ok(vlg && vlg.naam === "Nieuwjaar" && vlg.dagen === 4,
    `het volgende feest moet Nieuwjaar over 4 dagen zijn, niet ${vlg && vlg.naam} ${vlg && vlg.dagen}`);
  assert.ok(SPEL.includes("function tekenKalender"), "spel.js hoort de kalender te tekenen");
  assert.ok(SPEL.includes('T.stand === "kalender"'), "de kalender hoort een eigen stand te hebben");
  assert.ok(SPEL.includes('stand: "kalender"'), "de kalender hoort achter 'Meer' te zitten");
  assert.ok(SPEL.includes("KAL_MAANDEN") || SPEL.includes("KAL_SEIZOEN_TINT"), "de kalender hoort de maanden als vakken te kennen");
  assert.ok(SPEL.includes("function kalenderFeesten"), "de kalender hoort de feestdagen op te halen");
  assert.ok(SPEL.includes("feestdagBeleefd"), "de kalender hoort te weten of je een feest al meemaakte");
  const indeling = fs.readFileSync(path.join(WORTEL, "tools/controleer-indeling.js"), "utf8");
  const uitgebreid = fs.readFileSync(path.join(WORTEL, "tools/proef-uitgebreid.js"), "utf8");
  assert.ok(indeling.includes('"kalender"'), "de indelingcontrole hoort de kalender mee te nemen");
  assert.ok(uitgebreid.includes('"kalender"'), "de uitgebreide proef hoort de kalender mee te nemen");
});

test("3b. je meegemaakte feestdagen worden onthouden", () => {
  const api = laadExtra();
  assert.deepStrictEqual(api.feestdagenBeleefd(), {}, "een verse opslag kent nog geen meegemaakte feesten");
  assert.strictEqual(api.feestdagBeleefd("Kerst"), false, "kerst is nog niet meegemaakt");
  // Op een gewone dag verandert er niets.
  api.markeerFeestdagenBeleefd(new Date(2027, 0, 2).getTime());
  assert.strictEqual(api.feestdagBeleefd("Kerst"), false, "een gewone dag is geen feest");
  // Op kerstdag wordt het onthouden.
  api.markeerFeestdagenBeleefd(new Date(2027, 11, 25).getTime());
  assert.strictEqual(api.feestdagBeleefd("Kerst"), true, "kerst hoort onthouden te worden als je hem meemaakt");
});

test("4. het vachtrek geeft elke vacht een haakje, met een vraagteken voor wat je mist", () => {
  assert.ok(SPEL.includes("function tekenVachtRek"), "spel.js hoort het vachtrek te tekenen");
  assert.ok(SPEL.includes("tekenVachtRek("), "het vachtrek hoort in het huis getekend te worden");
  assert.ok(SPEL.includes("vachtenLijst()") && SPEL.includes("vachtLijst()"),
    "het rek hoort de zichtbare en de bezeten vachten te gebruiken");
  assert.ok(SPEL.includes('tekstPassend("?", cx'), "een gemiste vacht hoort een leeg haakje met een ? te tonen");
  assert.ok(SPEL.includes('" van " + lijst.length + " vachten"'), "het rek hoort het aantal vachten van het totaal te tonen");
  assert.ok(WINKEL.VACHTEN.length >= 8, "er horen meerdere vachten te zijn om te tonen");
});

test("5. de laden tonen elk hun eigen inhoud en je kunt ze openen en sluiten", () => {
  assert.ok(SPEL.includes("function tekenLaden"), "spel.js hoort de laden te tekenen");
  assert.ok(SPEL.includes("function laLijst"), "de laden horen hun inhoud te kennen");
  for (const naam of ["Fossielen", "Munten", "Veren", "Kaartfragmenten"]) {
    assert.ok(SPEL.includes(naam), `de la ${naam} hoort in de ladenkast te zitten`);
  }
  assert.ok(SPEL.includes("T.ladenOpen") && SPEL.includes("T.laOpen"),
    "de open/dicht-stand van de laden hoort in de toestand");
  assert.ok(SPEL.includes('hnaam === "kast"'), "een tik op de kast hoort de laden te openen");
  assert.ok(SPEL.includes("oudeMunten") && SPEL.includes("veren()") && SPEL.includes("fossielen()"),
    "de laden horen de echte verzamelingen te lezen");
});

test("6. de foto van je beste missie wordt vervangen door een betere", () => {
  const api = laadExtra();
  assert.strictEqual(typeof api.besteMissie, "function", "extra.js hoort de beste missie te kennen");
  assert.strictEqual(api.besteMissie(), null, "zonder missies is er nog geen beste missie");
  api.werkRecordsBij(5, 900, 40, 8, new Date(2027, 0, 2).getTime());
  let b = api.besteMissie();
  assert.strictEqual(b.missie, 5, "de beste missie is missie 5");
  assert.strictEqual(b.score, 900, "met de hoogste score");
  assert.ok(/^\d{2}-\d{2}-\d{4}$/.test(b.datum), `de datum hoort erbij, niet ${b.datum}`);
  // Een slechtere missie vervangt de foto niet.
  api.werkRecordsBij(6, 700, 50, 3, new Date(2027, 0, 3).getTime());
  assert.strictEqual(api.besteMissie().missie, 5, "een lagere score vervangt de foto niet");
  // Een betere missie vervangt de foto wel.
  api.werkRecordsBij(9, 1500, 30, 12, new Date(2027, 0, 4).getTime());
  b = api.besteMissie();
  assert.strictEqual(b.missie, 9, "een betere missie vervangt de foto");
  assert.strictEqual(b.score, 1500, "met de nieuwe score");
  assert.ok(/^\d{2}-\d{2}-\d{4}$/.test(b.datum), "de nieuwe datum hoort erbij");
  assert.ok(SPEL.includes("function tekenBesteMissieFoto"), "spel.js hoort de foto te tekenen");
  assert.ok(SPEL.includes("T.fotoNieuw"), "het spel hoort te laten zien dat de foto vervangen is");
  assert.ok(SPEL.includes("besteMissie"), "het huis hoort de beste missie op te halen");
});

// ---------------------------------------------------------------- v5.2.0: vijf doorlopende verhaallijnen

test("het jaarverhaal heeft twaalf stukken en elk stuk is alleen in zijn eigen maand te lezen", () => {
  const api = laadExtra();
  assert.strictEqual(api.jaarVerhaalLengte(), 12, "twaalf stukken, één per maand");
  for (let m = 0; m < 12; m++) {
    for (let i = 0; i < 12; i++) {
      const mag = i <= m;   // stuk i ontgrendelt in maand i en blijft daarna open
      assert.strictEqual(api.jaarStukOpen(i, m), mag,
        `stuk ${i} hoort in maand ${m} ${mag ? "wel" : "niet"} te lezen zijn`);
    }
  }
  // In januari alleen stuk 0; in december alle twaalf.
  assert.strictEqual(api.jaarVerhaalVolledig(0), false, "het verhaal is in januari nog niet compleet");
  assert.strictEqual(api.jaarVerhaalVolledig(11), true, "in december is het verhaal compleet");
  // Elk stuk heeft een titel en een tekst.
  const stukken = api.jaarStukken(11);
  assert.strictEqual(stukken.length, 12);
  for (const s of stukken) {
    assert.ok(s.titel && s.titel.length > 4, `stuk ${s.i} mist een titel`);
    assert.ok(s.tekst && s.tekst.length > 20, `stuk ${s.i} mist een tekst`);
  }
  // Gelezen stukken worden bewaard.
  api.markeerJaarGelezen(3);
  assert.ok(api.jaarGelezen().includes(3), "een gelezen stuk hoort bewaard te blijven");
  assert.strictEqual(api.jaarStukken(11)[3].gelezen, true, "het stuk hoort als gelezen te gelden");
});

test("elk seizoensverhaal is alleen in zijn eigen seizoen te lezen", () => {
  const api = laadExtra();
  const seizoenen = ["lente", "zomer", "herfst", "winter"];
  for (const s of seizoenen) {
    const ver = api.seizoensverhaal(s);
    assert.ok(ver && Array.isArray(ver.stukjes) && ver.stukjes.length === 5,
      `seizoen ${s} hoort een verhaal van vijf stukjes te hebben`);
    for (const tekst of ver.stukjes) assert.ok(tekst.length > 20, `seizoen ${s}: een stukje mist tekst`);
  }
  // Voorjaar = maart-mei (maand 2-4), zomer = juni-augustus (5-7),
  // herfst = september-november (8-10), winter = december-februari.
  const proef = {
    lente: new Date(2027, 3, 15).getTime(),
    zomer: new Date(2027, 6, 15).getTime(),
    herfst: new Date(2027, 9, 15).getTime(),
    winter: new Date(2027, 0, 15).getTime()
  };
  for (const eigen of seizoenen) {
    for (const s of seizoenen) {
      assert.strictEqual(api.seizoensverhaalLeesbaar(s, proef[eigen]), s === eigen,
        `in ${eigen} hoort alleen het ${eigen}-verhaal te lezen te zijn, niet ${s}`);
    }
  }
  // Gelezen stukjes per seizoen worden bewaard.
  api.markeerSeizoensStukGelezen("lente", 2);
  assert.strictEqual(api.seizoensStukGelezen("lente", 2), true, "een gelezen stukje hoort bewaard te blijven");
  assert.strictEqual(api.seizoensStukGelezen("zomer", 2), false, "een stukje van een ander seizoen staat los");
  assert.strictEqual(api.seizoensverhaalGelezen("lente"), 1, "één stukje van de lente gelezen");
});

test("de wolfstukjes ontgrendelen elk op hun eigen prestatie", () => {
  const api = laadExtra();
  assert.strictEqual(api.wolfVerhaalLengte(), 5, "vijf stukken over de wolf");
  const drempels = api.WOLF_DREMPELS;
  assert.ok(drempels.length === 4, "vier drempels van baasmissies plus het laatste stuk");
  // Zonder iets: niets open.
  let open = api.wolfStukken({ bazen: 0, eindbaas: false }).map((s) => s.open);
  assert.deepStrictEqual(open, [false, false, false, false, false], "zonder bazen is nog niets open");
  // Precies op elke drempel: dat stuk (en de eerdere) open.
  for (let k = 0; k < drempels.length; k++) {
    open = api.wolfStukken({ bazen: drempels[k], eindbaas: false }).map((s) => s.open);
    for (let i = 0; i < 4; i++) assert.strictEqual(open[i], i <= k,
      `bij ${drempels[k]} bazen hoort stuk ${i} ${i <= k ? "open" : "dicht"} te zijn`);
    assert.strictEqual(open[4], false, "het laatste stuk wacht op de eindbaas");
  }
  // Eén onder de drempel: nog dicht.
  open = api.wolfStukken({ bazen: drempels[0] - 1, eindbaas: false }).map((s) => s.open);
  assert.strictEqual(open[0], false, "nèt te weinig bazen: het eerste stuk is nog dicht");
  // De eindbaas verslagen opent het laatste stuk.
  open = api.wolfStukken({ bazen: 40, eindbaas: true }).map((s) => s.open);
  assert.deepStrictEqual(open, [true, true, true, true, true], "na de eindbaas is alles open");
  api.markeerWolfGelezen(0);
  assert.ok(api.wolfGelezen().includes(0), "een gelezen wolfstuk hoort bewaard te blijven");
});

test("de keuzes in het keuzeverhaal leiden tot minstens drie verschillende aflopen", () => {
  const api = laadExtra();
  assert.strictEqual(api.keuzeVerhaalLengte(), 5, "vijf stukken met elk een keuze");
  for (const stuk of api.KEUZEVERHAAL) {
    assert.strictEqual(stuk.opties.length, 2, `stuk ${stuk.i} hoort twee opties te hebben`);
    assert.ok(stuk.vraag && stuk.vraag.length > 4, `stuk ${stuk.i} mist de vraag`);
    assert.ok(stuk.opties.some((o) => o.warm), `stuk ${stuk.i} mist een warme optie`);
  }
  // Alle 2^5 = 32 keuzecombinaties langsgaan en de aflopen verzamelen.
  const aflopen = new Set();
  for (let mask = 0; mask < 32; mask++) {
    const keuzes = {};
    for (let i = 0; i < 5; i++) {
      const opt = (mask & (1 << i)) ? api.KEUZEVERHAAL[i].opties[0] : api.KEUZEVERHAAL[i].opties[1];
      keuzes[String(i)] = opt.sleutel;
    }
    const af = api.keuzeVerhaalAfloop(keuzes);
    assert.ok(af && af.titel && af.tekst, "elke afloop hoort een titel en tekst te hebben");
    assert.ok(af.tekst.length > 20, "de aflooptekst is te kort");
    aflopen.add(af.sleutel);
  }
  assert.ok(aflopen.size >= 3, `er horen minstens drie verschillende aflopen te zijn, niet ${aflopen.size}`);
  // De afloop komt ook terug in het bos, als zin van een personage.
  for (const sleutel of aflopen) assert.ok(api.keuzeVerhaalBoszin(sleutel).length > 20,
    `de afloop ${sleutel} mist een zin voor in het bos`);
  // Alle keuzes gemaakt = het verhaal is compleet.
  const api2 = laadExtra();
  assert.strictEqual(api2.keuzeVerhaalCompleet(), false, "zonder keuzes is het verhaal niet compleet");
  for (let i = 0; i < 5; i++) api2.zetKeuzeVerhaal(i, api2.KEUZEVERHAAL[i].opties[0].sleutel);
  assert.strictEqual(api2.keuzeVerhaalCompleet(), true, "met alle keuzes is het verhaal compleet");
});

test("de brieven van de onbekende komen in de juiste volgorde en op de juiste tijd", () => {
  const api = laadExtra();
  assert.strictEqual(api.ONBEKENDE_BRIEVEN.length, 10, "tien brieven");
  // De drempels lopen op: latere brieven vragen meer missies en meer dagen.
  for (let i = 1; i < api.ONBEKENDE_BRIEVEN.length; i++) {
    assert.ok(api.ONBEKENDE_BRIEVEN[i].missies > api.ONBEKENDE_BRIEVEN[i - 1].missies,
      "de missiedrempel hoort op te lopen");
    assert.ok(api.ONBEKENDE_BRIEVEN[i].dagen > api.ONBEKENDE_BRIEVEN[i - 1].dagen,
      "de dagendrempel hoort op te lopen");
  }
  // Een brief komt vrij op missies OF op tijd.
  assert.strictEqual(api.onbekendeBriefOntgrendeld(0, { missies: 1, dagen: 0 }), true, "op missies");
  assert.strictEqual(api.onbekendeBriefOntgrendeld(0, { missies: 0, dagen: 1 }), true, "op tijd");
  assert.strictEqual(api.onbekendeBriefOntgrendeld(0, { missies: 0, dagen: 0 }), false, "nog niet");
  // De volgorde: je leest pas brief i als alle vorige gelezen zijn.
  const ruim = { missies: 999, dagen: 999 };
  assert.strictEqual(api.onbekendeBriefLeesbaar(0, ruim), true, "brief 1 is te lezen");
  assert.strictEqual(api.onbekendeBriefLeesbaar(1, ruim), false, "brief 2 wacht op brief 1");
  assert.strictEqual(api.onbekendeBriefVoor(ruim).i, 0, "de eerste te lezen brief is brief 1");
  api.markeerOnbekendeBrief(0);
  assert.strictEqual(api.onbekendeBriefLeesbaar(1, ruim), true, "na brief 1 is brief 2 te lezen");
  assert.strictEqual(api.onbekendeBriefVoor(ruim).i, 1, "nu is brief 2 aan de beurt");
  // De laatste brief onthult de afzender; pas dan is hij in het bos te vinden.
  assert.strictEqual(api.onbekendeAfzenderBekend(), false, "de afzender is nog onbekend");
  for (let i = 0; i < 10; i++) api.markeerOnbekendeBrief(i);
  assert.strictEqual(api.onbekendeAfzenderBekend(), true, "na de laatste brief is de afzender bekend");
  assert.ok(api.ONBEKENDE_AFZENDER.naam && api.ONBEKENDE_AFZENDER.woon,
    "de afzender hoort een naam en een woonplek te hebben");
});

test("het spel toont de verhaallijnen op een eigen scherm en op de boekenplank", () => {
  assert.ok(SPEL.includes('T.stand === "verhalen"'), "het verhalenscherm hoort in de tekenlus te staan");
  assert.ok(SPEL.includes("function tekenVerhalen"), "spel.js hoort het verhalenscherm te tekenen");
  assert.ok(SPEL.includes("function openVerhaalReader"), "spel.js hoort een lezer te hebben");
  assert.ok(SPEL.includes("verhaalLeesTik"), "de tik hoort het leesvenster te bedienen");
  assert.ok(SPEL.includes("T.verhaalOpen"), "het scherm hoort een verhaal te kunnen openklappen");
  assert.ok(SPEL.includes("tekenVerhaalPopup"), "het leesvenster hoort het bestaande verhaalvenster te gebruiken");
  // De verhalen staan ook op de boekenplank zodra je stukken las.
  const api = laadExtra();
  api.markeerOnbekendeBrief(0);
  const boeken = api.boekenLijst({ missies: 5, bazen: 0, eindbaas: false, dagen: 5, maand: 0 });
  assert.ok(boeken.some((b) => b.id === "verhaal-brieven"), "gelezen brieven horen op de boekenplank te staan");
  assert.ok(!api.boekenLijst().some((b) => b.id === "verhaal-brieven"),
    "zonder stand blijven de doorlopende verhalen weg van de boekenplank");
});

// ---------------------------------------------------------------- v5.3.0: de laatste vijf verhalen

test("de legende heeft zeven stukjes die pas samen één verhaal vertellen", () => {
  const api = laadExtra();
  assert.strictEqual(api.legendeLengte(), 7, "zeven stukjes van één legende");
  // Meteen is alleen het eerste stukje open (de zwerfkei ligt op je pad).
  let open = api.legendeStukken({ stenen: 0, fossielen: 0, kaartfragmenten: 0 }).map((s) => s.open);
  assert.deepStrictEqual(open, [true, false, false, false, false, false, false],
    "zonder oude vondsten is alleen het eerste stukje open");
  // De stukjes ontgrendelen trapsgewijs met meer oude vondsten.
  const drempels = api.LEGENDE_DREMPELS;
  assert.strictEqual(drempels.length, 7, "zeven drempels");
  for (let k = 0; k < 7; k++) {
    const stukken = api.legendeStukken({ stenen: drempels[k], fossielen: 0, kaartfragmenten: 0 });
    for (let i = 0; i < 7; i++) assert.strictEqual(stukken[i].open, i <= k,
      `bij ${drempels[k]} vondsten hoort stuk ${i} ${i <= k ? "open" : "dicht"} te zijn`);
  }
  // Met alles gevonden zijn ze alle zeven open.
  open = api.legendeStukken({ stenen: 10, fossielen: 8, kaartfragmenten: 50 }).map((s) => s.open);
  assert.ok(open.every(Boolean), "met alles gevonden zijn alle stukjes open");
  // Elk stukje heeft een titel, een vindplaats en een tekst.
  for (const s of api.legendeStukken({})) {
    assert.ok(s.titel.length > 4 && s.bron.length > 4, `stuk ${s.i} mist titel of vindplaats`);
    assert.ok(s.tekst.length > 40, `stuk ${s.i} mist een echte tekst`);
  }
  // Los weet je het niet; samen klopt het met wat het spel al vertelt: de oude eik én
  // de bewaker (de wolf) komen erin terug.
  const samen = api.LEGENDE.map((s) => s.tekst).join(" ").toLowerCase();
  assert.ok(samen.includes("eik"), "de legende vertelt over de oude eik");
  assert.ok(samen.includes("wolf") && samen.includes("wachter"),
    "en over de bewaker die als wolf door het bos gaat");
  // Gelezen stukjes worden bewaard; pas met alle zeven is de legende compleet.
  api.markeerLegendeGelezen(6);
  assert.ok(api.legendeGelezen().includes(6), "een gelezen stukje hoort bewaard te blijven");
  assert.strictEqual(api.legendeCompleet(), false, "één stuk is nog niet de hele legende");
  for (let i = 0; i < 7; i++) api.markeerLegendeGelezen(i);
  assert.strictEqual(api.legendeCompleet(), true, "met alle zeven is de legende compleet");
});

test("het diepe verhaal opent zijn laatste bladzijde pas met alle fossielen", () => {
  const api = laadExtra();
  assert.strictEqual(api.diepteLengte(), 6, "zes bladzijden");
  assert.strictEqual(api.DIEPTE_EIS, 8, "de voorwaarde is: alle acht fossielen");
  // Zonder fossielen: alle bladzijden behalve de laatste.
  let bladen = api.diepteBladen({ fossielen: 0 });
  for (let i = 0; i < bladen.length - 1; i++) assert.strictEqual(bladen[i].open, true, `blad ${i} hoort open te zijn`);
  assert.strictEqual(bladen[bladen.length - 1].open, false, "de laatste bladzijde is nog dicht");
  // De telling is eerlijk: hoeveel je nog mist.
  const on = api.diepteOntbreekt({ fossielen: 3 });
  assert.strictEqual(on.heb, 3);
  assert.strictEqual(on.nodig, 8);
  assert.strictEqual(on.mist, 5);
  assert.ok(on.tekst.includes("5"), "de telling noemt het aantal dat je nog mist");
  // Precies één te weinig: nog dicht; met alle acht: open.
  assert.strictEqual(api.diepteBladOpen(5, { fossielen: 7 }), false, "nét niet open");
  bladen = api.diepteBladen({ fossielen: 8 });
  assert.ok(bladen.every((b) => b.open), "met alle fossielen is alles open");
  assert.strictEqual(api.diepteOpen({ fossielen: 8 }), true);
  // De laatste bladzijde verklaart iets dat je al tegenkwam: de donkere diepte.
  const laatste = api.DIEPTE_VERHAAL[api.DIEPTE_VERHAAL.length - 1];
  assert.ok(laatste.slot === true && laatste.tekst.toLowerCase().includes("diepte"),
    "de laatste bladzijde gaat over de donkere diepte die je al kende");
  api.markeerDiepteGelezen(5);
  assert.ok(api.diepteGelezen().includes(5), "een gelezen bladzijde hoort bewaard te blijven");
});

test("je dier groeit in vier stappen en de personages gebruiken de naam die je gaf", () => {
  const api = laadExtra();
  assert.strictEqual(api.HUISDIER_STAPPEN.length, 4, "vier groeistappen");
  const titels = api.HUISDIER_STAPPEN.map((s) => s.titel).join(" ").toLowerCase();
  assert.ok(titels.includes("pup"), "de eerste stap is een pup");
  assert.ok(titels.includes("volwassen"), "de laatste stap is volwassen");
  for (const s of api.HUISDIER_STAPPEN) {
    assert.ok(s.reactie && s.reactie.length > 3, "elke stap heeft een eigen reactie");
    assert.ok(s.zin && s.zin.length > 20, "elke stap heeft een eigen zin");
  }
  // Zonder dier is er niets.
  assert.strictEqual(api.huisdierStap({ missies: 100 }), -1, "zonder dier geen groeistap");
  assert.strictEqual(api.huisdierAanwezig(), false);
  // Adopteren met een eigen naam, op missie 100.
  assert.strictEqual(api.adopteerDier("Voske", 100), true);
  assert.strictEqual(api.huisdierNaam(), "Voske", "de naam die je gaf wordt bewaard");
  assert.strictEqual(api.huisdierStap({ missies: 100 }), 0, "bij de adoptie is het een pup");
  assert.strictEqual(api.huisdierStap({ missies: 100 + api.HUISDIER_DREMPELS[1] }), 1, "het dier groeit door");
  assert.strictEqual(api.huisdierStap({ missies: 100 + api.HUISDIER_DREMPELS[3] }), 3, "uiteindelijk volwassen");
  assert.strictEqual(api.huisdierVolwassen({ missies: 100 + api.HUISDIER_DREMPELS[3] }), true);
  // De naam komt terug in de woorden van een personage.
  assert.ok(api.huisdierGezinZin().includes("Voske"), "de personages gebruiken de naam van je dier");
  // Een lege naam mag niet.
  const api2 = laadExtra();
  assert.strictEqual(api2.adopteerDier("   ", 0), false, "een lege naam hoort te weigeren");
  assert.strictEqual(api2.huisdierAanwezig(), false);
});

test("wat je in een seizoen doet, komt hetzelfde seizoen een jaar later terug", () => {
  const api = laadExtra();
  const keuzes = api.SEIZOEN_KEUZES;
  for (const seiz of ["lente", "zomer", "herfst", "winter"]) {
    assert.ok(keuzes[seiz] && keuzes[seiz].opties.length === 2, `${seiz} hoort twee keuzes te hebben`);
    for (const o of keuzes[seiz].opties) assert.ok(o.gevolg.length > 20, "elke keuze heeft een gevolg dat je later terugziet");
  }
  // Je kiest in de herfst van 2026.
  assert.strictEqual(api.bewaarSeizoensKeuze("herfst", "zaai", 2026), true);
  assert.strictEqual(api.seizoensKeuzeGedaan("herfst", 2026), "zaai", "de keuze van dit jaar wordt bewaard");
  // Datzelfde jaar is er nog geen gevolg, en in een ander seizoen ook niet.
  assert.strictEqual(api.seizoensGevolg("herfst", 2026), null, "in hetzelfde jaar nog geen gevolg");
  assert.strictEqual(api.seizoensGevolg("lente", 2027), null, "het gevolg hoort bij hetzelfde seizoen");
  // Een jaar later komt het gevolg terug, met het jaar erbij.
  const gv = api.seizoensGevolg("herfst", 2027);
  assert.ok(gv && gv.jaar === 2026 && gv.keuze === "zaai", "het gevolg verwijst naar de keuze van vorig jaar");
  assert.ok(gv.tekst.toLowerCase().includes("eik"), "de jonge eik uit het vorige jaar komt terug");
  // Een onbekende keuze mag niet doorgelaten worden.
  assert.strictEqual(api.bewaarSeizoensKeuze("herfst", "onzin", 2027), false, "een onbekende keuze wordt geweigerd");
});

test("het slot opent alleen als de hele verhalenlijn gelezen is", () => {
  const api = laadExtra();
  assert.strictEqual(api.slotOpen(), false, "zonder iets gelezen is het slot nog dicht");
  assert.strictEqual(api.slotOntbreekt().length, 5, "vijf voorwaarden te gaan");
  assert.ok(api.slotVoorwaarden().some((v) => v.id === "legende"), "de legende is een voorwaarde");
  assert.ok(api.slotVoorwaarden().some((v) => v.id === "brieven"), "de brieven zijn een voorwaarde");
  // Lees de hele verhalenlijn.
  for (let i = 0; i < 12; i++) api.markeerJaarGelezen(i);
  for (let i = 0; i < 5; i++) api.markeerWolfGelezen(i);
  for (let i = 0; i < 7; i++) api.markeerLegendeGelezen(i);
  for (let i = 0; i < 5; i++) api.zetKeuzeVerhaal(i, api.KEUZEVERHAAL[i].opties[0].sleutel);
  for (let i = 0; i < 10; i++) api.markeerOnbekendeBrief(i);
  assert.strictEqual(api.slotOpen(), true, "nu is het slot open");
  assert.strictEqual(api.slotOntbreekt().length, 0);
  // De terugblik bevat de afloop, de naam van je dier en de seizoenskeuzes.
  const api2 = laadExtra();
  for (let i = 0; i < 5; i++) api2.zetKeuzeVerhaal(i, api2.KEUZEVERHAAL[i].opties[0].sleutel);
  api2.adopteerDier("Rex", 0);
  api2.bewaarSeizoensKeuze("herfst", "zaai", 2026);
  const blik = api2.slotTerugblik();
  assert.ok(blik.keuzeAfloop, "de afloop van het keuzeverhaal staat in de terugblik");
  assert.strictEqual(blik.huisdierNaam, "Rex", "de naam van je dier staat erin");
  assert.ok(blik.seizoenskeuzes.some((k) => k.seizoen === "herfst"), "je seizoenskeuzes komen terug");
});

test("het spel toont de vijf nieuwe verhalen op eigen schermen", () => {
  for (const fn of ["tekenVerhalen", "tekenLegendeDetail", "tekenDiepteDetail", "tekenDierDetail",
    "tekenSeizoengevolgDetail", "tekenSlotDetail", "tekenHond", "tekenDierNaamInvoer", "dierNaamKlaar",
    "openVerhaalReader", "verhaalLeesTik"]) {
    assert.ok(SPEL.includes("function " + fn), `spel.js mist ${fn}`);
  }
  for (const lijst of ["legende", "diepte", "dier", "seizoengevolg", "slot"]) {
    assert.ok(SPEL.includes('"' + lijst + '"'), `de verhaallijn ${lijst} hoort in spel.js te staan`);
  }
  // De verhalenlijst hoort te kunnen scrollen (tien verhalen passen niet stil op een scherm).
  assert.ok(SPEL.includes("T.verhaalScroll") && SPEL.includes("verhaalScrollMax"),
    "de verhalenlijst hoort te kunnen scrollen");
  assert.ok(SPEL.includes("tien verhalen die met je meegroeien"),
    "de kop van het verhalenscherm hoort over de tien verhalen te gaan");
  // De nieuwe verhaallijnen horen ook op de boekenplank te komen zodra je ze las.
  const api = laadExtra();
  api.markeerLegendeGelezen(0);
  const boeken = api.boekenLijst({ missies: 5, bazen: 0, eindbaas: false, dagen: 5, maand: 0, fossielen: 0, stenen: 0, kaartfragmenten: 0 });
  assert.ok(boeken.some((b) => b.id === "verhaal-legende"), "de legende hoort op de boekenplank te staan");
});
