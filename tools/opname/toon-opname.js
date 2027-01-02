// Geluidsopname van Tammi op missie — bewijs dat elk hoofdstuk anders klinkt.
//
// Dit script stuurt de synthesizer van geluid.js aan ZONDER browser: het leest de
// waarden (grondtoon, golfvorm, notenfrequenties, sfeer, achtergrondgeluid) die het
// spel per hoofdstuk gebruikt. Zo is aantoonbaar dat geen twee hoofdstukken hetzelfde
// klinken. Draai: node tools/opname/toon-opname.js > tools/opname/opname.txt
const path = require("path");
const G = require(path.join(__dirname, "..", "..", "geluid.js"));

function fmt(n) { return Number(n).toFixed(1); }

const hoofdstukken = 50;
const vingerafdrukken = new Set();
console.log("=== SFEER EN DEUNTJE PER HOOFDSTUK ===");
console.log("hs | sfeer           | achtergrond | grond(Hz) | golf     | deuntje-noten (Hz)");
for (let hs = 0; hs < hoofdstukken; hs++) {
  const sfeer = G.sfeerVoor(hs);
  const m = G.melodieVoor(hs);
  const fp = sfeer.naam + "|" + m.golf + "|" + m.noten.join(",");
  vingerafdrukken.add(fp);
  console.log(
    String(hs + 1).padStart(2) + " | " + sfeer.naam.padEnd(15) + " | " +
    sfeer.achtergrond.padEnd(11) + " | " + fmt(m.grond).padStart(9) + " | " +
    m.golf.padEnd(8) + " | " + m.noten.map(fmt).join(", ")
  );
}
console.log("");
console.log("unieke hoofdstukklanken: " + vingerafdrukken.size + " van " + hoofdstukken);

console.log("");
console.log("=== VOETSTAPPEN PER ONDERGROND ===");
console.log("ondergrond | filter    | freq(Hz) | lengte(s) | toon(Hz) | golf");
for (const g of G.stappen) {
  const c = G.STAPPEN[g];
  console.log(g.padEnd(9) + " | " + c.filter.padEnd(9) + " | " + String(c.freq).padStart(8) +
    " | " + String(c.lengte).padStart(9) + " | " + String(c.noot || "-").padStart(8) +
    " | " + (c.golf || "-"));
}

console.log("");
console.log("=== BAASDEUNTJES (bouwen op, geen loop) ===");
for (let i = 0; i < G.BAZEN.length; i++) {
  const m = G.baasMelodieVoor(i);
  const freqs = m.opbouw.map((st) => Math.round(m.grond * Math.pow(2, st / 12) * 2));
  console.log("baas " + (i + 1) + " (" + m.naam + "): " + m.opbouw.length + " noten, golf " +
    m.golf + ", " + freqs.join(", "));
}
const eind = G.baasMelodieVoor("eind");
const eindFreqs = eind.opbouw.map((st) => Math.round(eind.grond * Math.pow(2, st / 12) * 2));
console.log("eindbaas (" + eind.naam + "): " + eind.opbouw.length + " noten (het langste), golf " +
  eind.golf + ", met diepe dreun, " + eindFreqs.join(", "));

console.log("");
console.log("=== SFEERNEN DIE ELKAAR AFWISSELEN ===");
G.SFEREN.forEach((s, i) => console.log((i + 1) + ". " + s.naam + " — " + s.achtergrond));
