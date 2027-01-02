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

// ---------------------------------------------------------------- v5.0: acht geluidsverdiepingen
console.log("");
console.log("=== 1. MUZIEK PER WEER (deuntje van hoofdstuk 1, per weerstem) ===");
console.log("weer    | naam     | grond(Hz) | golf     | noot(s) | volume | spanning | noten (Hz)");
for (const code of ["droog", "helder", "regen", "mist", "sneeuw", "wind", "onweer"]) {
  const m = G.weerMelodie(0, code);
  console.log(
    code.padEnd(7) + " | " + m.weer.padEnd(8) + " | " + fmt(m.grond).padStart(9) + " | " +
    m.golf.padEnd(8) + " | " + String(m.noot).padStart(7) + " | " +
    String(m.volume).padStart(6) + " | " + String(m.spanning).padStart(8) + " | " +
    m.noten.map(fmt).join(", ")
  );
}
const weerVinger = new Set(["droog", "helder", "regen", "mist", "sneeuw", "wind", "onweer"]
  .map((c) => { const m = G.weerMelodie(0, c); return c + "|" + m.golf + "|" + m.noot + "|" + m.noten.join(","); }));
console.log("unieke weerstemmen: " + weerVinger.size + " van 7");

console.log("");
console.log("=== 2. EEN EIGEN GELUIDJE PER DIER ===");
console.log("dier        | naam             | golf     | toon(Hz)          | ritme (s)          | volume");
const dierVinger = new Set();
for (const dier of G.dierenGeluid()) {
  const k = G.dierKlank(dier);
  dierVinger.add(k.golf + "|" + k.noten.join(",") + "|" + k.ritme.join(","));
  console.log(
    dier.padEnd(11) + " | " + k.naam.padEnd(16) + " | " + k.golf.padEnd(8) + " | " +
    k.noten.join(", ").padEnd(17) + " | " + k.ritme.join(", ").padEnd(18) + " | " + k.vol
  );
}
console.log("unieke diergeluiden: " + dierVinger.size + " van " + G.dierenGeluid().length);

console.log("");
console.log("=== 3. REGEN: OP BLADEREN OF OP DE GROND ===");
for (const plek of ["blad", "grond"]) {
  const r = G.regenKlank(plek);
  console.log(plek.padEnd(5) + ": filter " + r.filter.padEnd(9) + ", freq " + String(r.freq).padStart(5) +
    " Hz, " + r.tikken + " tikken, lengte " + r.lengte + " s, volume " + r.vol);
}

console.log("");
console.log("=== 4. WIND: DOOR HET GRAS OF DOOR DE TAKKEN ===");
for (const plek of ["gras", "takken"]) {
  const w = G.windKlank(plek);
  console.log(plek.padEnd(6) + ": filter " + w.filter.padEnd(9) + ", freq " + String(w.freq).padStart(5) +
    " Hz, lengte " + w.lengte + " s, volume " + w.vol);
}

console.log("");
console.log("=== 5. KERKKLOK: SLAGEN PER UUR ===");
console.log("grondtoon " + G.KLOK.grond + " Hz, kwint erboven, volume " + G.KLOK.volume);
console.log("uur -> slagen: " + [7, 12, 0, 13, 17].map((u) => u + "->" + G.klokSlagen(u)).join(", "));

console.log("");
console.log("=== 6. STILTE IN DE OCHTEND ===");
console.log("vroege ochtend (5-8u): " + [4, 5, 7, 8, 12].map((u) => u + "u=" + G.isOchtend(u)).join(", "));
console.log("stilte duurt " + G.OCHTEND_STILTE_SECONDEN + " s, daarna komt de muziek terug");

console.log("");
console.log("=== 7. ZACHTE MUZIEK OM BIJ TE SLAPEN (standaard UIT, gaat vanzelf uit) ===");
const sl = G.slaapMelodie();
console.log("grond " + sl.grond + " Hz, golf " + sl.golf + ", noot " + sl.noot + " s (langzaam), volume " +
  sl.volume + " (zacht), gaat na " + G.slaapDuur() + " s vanzelf uit");
console.log("noten (Hz): " + sl.noten.map(fmt).join(", "));

console.log("");
console.log("=== 8. EEN GELUID BIJ ELKE MIJLPAAL ===");
console.log("mijlpaal    | golf     | noten (Hz)");
const mijlVinger = new Set();
for (const soort of G.mijlpalen()) {
  const k = G.mijlpaalKlank(soort);
  mijlVinger.add(k.golf + "|" + k.noten.join(","));
  console.log(soort.padEnd(11) + " | " + k.golf.padEnd(8) + " | " + k.noten.join(", "));
}
console.log("unieke mijlpaalgeluiden: " + mijlVinger.size + " van " + G.mijlpalen().length);
