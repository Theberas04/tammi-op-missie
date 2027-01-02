// Controle van de indeling van Tammi op missie.
//
// Tekent elk scherm met een nagebootst doek en kijkt of er tekst over andere
// tekst valt, of tekst van het scherm loopt, en of de knoppen op het startscherm
// elkaar of de balk raken. Draait over meerdere schermformaten, want juist op een
// kort of smal scherm gaat het mis.
//
// Gebruik: node tools/controleer-indeling.js [map] [breedte hoogte ...]
// Uitkomst: 0 als alles klopt, 1 als er iets mis is.

const fs = require("fs");
const vm = require("vm");
const path = require("path");

const map = process.argv[2] || path.join(__dirname, "..");
const maten = [];
const rest = process.argv.slice(3);
if (rest.length >= 2) {
  for (let i = 0; i + 1 < rest.length; i += 2) maten.push([parseInt(rest[i], 10), parseInt(rest[i + 1], 10)]);
} else {
  maten.push([420, 700], [360, 600], [400, 560], [320, 560], [480, 1040], [412, 915]);
}

// Elke te controleren schermtoestand. Sommige schermen hebben pas inhoud als er
// iets in de toestand gezet is (een popup, een missie die net gehaald is); die
// zetten we hier klaar, met een lange tekst erin zodat de zwaarste gevallen
// langskomen.
const LANGE_TEKST = "Een oude beuk was over het pad gevallen, omgevallen in de storm van " +
  "gisteren. Tammi kroop eronderdoor om te kijken wat er lag en vond een spoor in het " +
  "natte mos. Ze volgde het tot aan de rand van het bos, waar het ophield bij een oude steen.";

const STANDS = [
  { naam: "start" }, { naam: "missies" }, { naam: "kast" }, { naam: "stats" },
  { naam: "dagboek" }, { naam: "medailles" }, { naam: "schattenboek" }, { naam: "kaart" },
  { naam: "sterrenkaart" }, { naam: "agenda" }, { naam: "bieb" }, { naam: "fossielen" },
  // v4.9: een opengeslagen gedicht in de bieb (popup over het scherm).
  { naam: "bieb-gedicht", zet: (T) => { T.stand = "bieb"; T.gedichtLees = 0; } },
  { naam: "vlinders" }, { naam: "training" }, { naam: "thuis" }, { naam: "tuin" },
  { naam: "thuis-laden", zet: (T) => { T.stand = "thuis"; T.ladenOpen = true; T.laOpen = 0; } },
  { naam: "kalender" },
  { naam: "inrichten" }, { naam: "vondstenkaart" }, { naam: "weer" }, { naam: "boeken" },
  { naam: "boeken-lezen", zet: (T) => { T.stand = "boeken"; T.boekOpen = { boek: true, titel: "De kikkerprins", scenes: ["Bij de oude plas zat een kikker. Elke keer als Tammi voorbij kwam, sprong hij een stukje mee. Hij leek iets te willen zeggen."], i: 0 }; } },
  { naam: "kleurplaten" }, { naam: "trofeeen" }, { naam: "meer" }, { naam: "records" },
  { naam: "certificaat" },
  { naam: "stenen" }, { naam: "sterrenhemel" }, { naam: "boswinkel" },
  { naam: "herinneringen" },
  { naam: "tijdlijn" }, { naam: "momenten" }, { naam: "dieren" }, { naam: "watmist" }, { naam: "brief" },
  { naam: "brief-lezen", zet: (T) => { T.stand = "brief"; T.briefLees = 0; } },
  { naam: "verhalen" },
  { naam: "verhalen-detail", zet: (T) => { T.stand = "verhalen"; T.verhaalOpen = 0; } },
  { naam: "verhalen-lezen", zet: (T) => { T.stand = "verhalen"; T.verhaalOpen = 3; T.verhaalLees = { id: "keuze", titel: "Het keuzeverhaal", i: 0, scenes: [{ tekst: LANGE_TEKST, vraag: LANGE_TEKST, opties: [{ label: "deel je eten" }, { label: "loop door" }], moment: 0 }] }; } },
  // v5.3.0: de vijf nieuwe verhalen, elk met een eigen detailscherm.
  { naam: "verhalen-legende", zet: (T) => { T.stand = "verhalen"; T.verhaalOpen = 5; } },
  { naam: "verhalen-diepte", zet: (T) => { T.stand = "verhalen"; T.verhaalOpen = 6; } },
  { naam: "verhalen-dier-leeg", zet: (T) => { T.stand = "verhalen"; T.verhaalOpen = 7; } },
  { naam: "verhalen-dier-naam", zet: (T) => { T.stand = "verhalen"; T.verhaalOpen = 7; T.dierNaamInvoer = { tekst: "Rex" }; } },
  { naam: "verhalen-seizoengevolg", zet: (T) => { T.stand = "verhalen"; T.verhaalOpen = 8; } },
  { naam: "verhalen-slot-dicht", zet: (T) => { T.stand = "verhalen"; T.verhaalOpen = 9; } },
  { naam: "verhalen-legende-lezen", zet: (T) => { T.stand = "verhalen"; T.verhaalOpen = 5; T.verhaalLees = { id: "legende", stuk: 6, titel: "Het laatste briefje", scenes: [{ tekst: LANGE_TEKST }], i: 0 }; } },
  { naam: "momenten-blz", zet: (T) => { T.stand = "momenten"; T.momentPagina = 3; } },
  { naam: "dieren-blz2", zet: (T) => { T.stand = "dieren"; T.dierenPagina = 1; } },
  { naam: "spelen+gastenboek", zet: (T) => { T.stand = "spelen"; T.gastenboekOpen = true; } },
  { naam: "oudekaart" }, { naam: "eikels" }, { naam: "veren" }, { naam: "munten" },
  { naam: "fossiel-kaart", zet: (T) => { T.stand = "fossielen"; T.infoKaart = { titel: "Ammoniet", tekst: "een inktvis met een huisje, ongeveer 200 miljoen jaar oud", soort: "fossiel", naam: "ammoniet", kleur: "#8a6a30" }; } },
  { naam: "veer-kaart", zet: (T) => { T.stand = "veren"; T.infoKaart = { titel: "Veer van de uil", tekst: "De uil is de oude uil van het bos die in de schemering jaagt.", soort: "veer", naam: "uil", kleur: "#4a6e8a" }; } },
  { naam: "munt-kaart", zet: (T) => { T.stand = "munten"; T.infoKaart = { titel: "Duit (1739)", tekst: "Munt uit 1739: een klein koperen muntje, het dagloon van een molenaar.", soort: "munt", naam: "duit", kleur: "#a8761a" }; } },
  { naam: "stenen-kras", zet: (T) => { T.stand = "stenen"; T.steenKras = "vuursteen"; T.krasStreken = [1, 1]; } },
  { naam: "bewoners" },
  { naam: "boswacht" },
  { naam: "spelen+ballon", zet: (T) => { T.stand = "spelen"; T.bezoeker = { naam: "sven", tijd: 5, tekst: "" }; T.ballon = { naam: "Sven", tekst: "Hé Tammi! Ik heb drie eikels verstopt. Vind jij ze?", tijd: 5 }; } },
  { naam: "gehaald", zet: (T) => { T.stand = "gehaald"; T.schatten = 12; T.totaal = 25; T.tijd = 210; T.score = 4000; } },
  { naam: "medailles", zet: (T) => { T.stand = "medailles"; T.medaillePagina = 0; } },
  { naam: "medailles-blz2", zet: (T) => { T.stand = "medailles"; T.medaillePagina = 1; } },
  { naam: "medailles-laatste", zet: (T) => { T.stand = "medailles"; T.medaillePagina = 99; } },
  { naam: "gehaald+brief", zet: (T) => { T.stand = "gehaald"; T.briefPopup = { tekst: LANGE_TEKST }; } },
  { naam: "gehaald+verhaal", zet: (T) => { T.stand = "gehaald"; T.verhaalWacht = [{ soort: "scene", titel: "De gevallen beuk", tekst: LANGE_TEKST }]; } },
  { naam: "gehaald+keuze", zet: (T) => { T.stand = "gehaald"; T.verhaalWacht = [{ soort: "tweedeling", titel: "De tweedeling", vraag: LANGE_TEKST, opties: [{ label: "help de vos" }, { label: "jaag hem weg" }] }]; } },
  { naam: "gehaald+droom", zet: (T) => { T.stand = "gehaald"; T.verhaalWacht = [{ soort: "droom", titel: "Tammi's droom", tekst: LANGE_TEKST }]; } },
  { naam: "afgelopen", zet: (T) => { T.stand = "afgelopen"; } },
  { naam: "intro", zet: (T) => { T.stand = "intro"; } },
  { naam: "spelen", zet: (T) => { T.stand = "spelen"; } },
  // Deze twee zetten gegevens klaar (een opgevoed dier, een voltooide verhalenlijn).
  // Ze staan helemaal achteraan, want ze beïnvloeden anders de schermen die erna komen.
  { naam: "verhalen-dier-vol", voor: (spel) => { spel.extra().adopteerDier("Rex", 0); }, zet: (T) => { T.stand = "verhalen"; T.verhaalOpen = 7; } },
  { naam: "verhalen-slot-open", voor: (spel) => {
      const e = spel.extra();
      for (let i = 0; i < 12; i++) e.markeerJaarGelezen(i);
      for (let i = 0; i < 5; i++) e.markeerWolfGelezen(i);
      for (let i = 0; i < 7; i++) e.markeerLegendeGelezen(i);
      for (let i = 0; i < 5; i++) e.zetKeuzeVerhaal(i, e.KEUZEVERHAAL[i].opties[0].sleutel);
      for (let i = 0; i < 10; i++) e.markeerOnbekendeBrief(i);
      e.bewaarSeizoensKeuze("herfst", "zaai", 2025);
    }, zet: (T) => { T.stand = "verhalen"; T.verhaalOpen = 9; } }
];

let teksten = [];

function maatVan(font) {
  const m = /(\d+(?:\.\d+)?)px/.exec(font || "12px");
  return m ? parseFloat(m[1]) : 12;
}

let doekB = 0, doekH = 0;   // het echte doekformaat, geleerd uit de app zelf

function maakContext(DB, DH) {
  let clipStack = [null];
  let laatsteRect = null;
  const ctx = {
    font: "600 12px x", textAlign: "left", textBaseline: "alphabetic",
    fillStyle: "#000", strokeStyle: "#000", lineWidth: 1, globalAlpha: 1,
    globalCompositeOperation: "source-over",
    save() { clipStack.push(clipStack[clipStack.length - 1]); },
    restore() { if (clipStack.length > 1) clipStack.pop(); },
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, arcTo() {},
    ellipse() {}, quadraticCurveTo() {}, bezierCurveTo() {}, fill() {}, stroke() {},
    rect(x, y, w, h) { laatsteRect = { x0: x, y0: y, x1: x + w, y1: y + h }; },
    clip() { clipStack[clipStack.length - 1] = laatsteRect; },
    translate() {}, rotate() {}, scale() {}, setTransform() {}, resetTransform() {},
    clearRect() {}, strokeRect() {}, drawImage() {},
    fillRect(x, y, w, h) {
      // Een donkere volvlak-overlay betekent: hier begint een popup. Wat daar
      // onder ligt is achtergrond en mag niet als overlap gelden.
      const vol = x <= 0.5 && y <= 0.5 && w >= doekB * 0.95 && h >= doekH * 0.95;
      const stijl = String(ctx.fillStyle);
      const alfa = parseFloat((stijl.split(",")[3] || "1"));
      // Een popup dekt het scherm af met een donkere kleur of met een verloop.
      const dekkend = typeof ctx.fillStyle !== "string" ||
        (stijl.indexOf("rgba") === 0 && alfa < 0.9);
      if (vol && dekkend) teksten = [];
    },
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createPattern: () => ({}),
    measureText: (t) => ({ width: maatVan(ctx.font) * 0.55 * String(t).length }),
    getImageData: () => ({ data: new Uint8ClampedArray(4) }),
    putImageData() {}, canvas: { width: DB, height: DH },
    fillText(tekst, x, y) {
      const m = maatVan(ctx.font);
      const w = m * 0.55 * String(tekst).length;
      let x0 = x;
      if (ctx.textAlign === "center") x0 = x - w / 2;
      else if (ctx.textAlign === "right") x0 = x - w;
      const box = { tekst: String(tekst), x0, x1: x0 + w, yTop: y - m, yBot: y + m * 0.25, maat: m };
      const k = clipStack[clipStack.length - 1];
      if (k && (box.x1 < k.x0 || box.x0 > k.x1 || box.yBot < k.y0 || box.yTop > k.y1)) return;
      teksten.push(box);
    },
    strokeText() {}
  };
  return ctx;
}

function maakElement(DB, DH) {
  const e = { tagName: "div", style: {}, children: [], textContent: "", innerHTML: "", value: "",
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, dataset: {},
    appendChild(c) { this.children.push(c); return c; }, removeChild() {},
    setAttribute() {}, getAttribute: () => null, removeAttribute() {},
    addEventListener() {}, removeEventListener() {}, remove() {}, focus() {}, blur() {},
    clientWidth: DB, clientHeight: DH,
    getContext: () => maakContext(DB, DH), querySelector: () => maakElement(DB, DH), querySelectorAll: () => [],
    getBoundingClientRect: () => ({ left: 0, top: 0, width: DB, height: DH }) };
  return new Proxy(e, {
    get(t, prop) {
      if (prop in t) return t[prop];
      if (prop === "clientWidth" || prop === "scrollWidth") return DB;
      if (prop === "clientHeight" || prop === "scrollHeight") return DH;
      return undefined;
    }, set(t, p, v) { t[p] = v; return true; }
  });
}

// Laadt het spel in een schone zandbak met een doek van de opgegeven maat.
function laadSpel(DB, DH) {
  let rAF = null;
  const opslag = {};
  const canvas = { width: DB, height: DH, style: {}, dataset: {},
    setAttribute() {}, getAttribute: () => null, removeAttribute() {},
    appendChild(c) { return c; }, removeChild() {}, remove() {}, focus() {}, blur() {},
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    getContext: () => maakContext(DB, DH), addEventListener() {}, setPointerCapture() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: DB, height: DH }), toDataURL: () => "" };
  const doc = {
    createElement: (tag) => tag === "canvas" ? canvas : maakElement(DB, DH),
    createElementNS: (ns, tag) => maakElement(DB, DH),
    getElementById: () => maakElement(DB, DH), querySelector: () => maakElement(DB, DH),
    querySelectorAll: () => [], addEventListener() {}, removeEventListener() {},
    body: maakElement(DB, DH), documentElement: maakElement(DB, DH), head: maakElement(DB, DH),
    title: "", readyState: "complete"
  };
  const z = {
    console: { log() {}, warn() {}, error() {} }, document: doc,
    localStorage: { getItem: (k) => (k in opslag ? opslag[k] : null),
      setItem: (k, v) => { opslag[k] = String(v); }, removeItem: (k) => { delete opslag[k]; } },
    navigator: { userAgent: "proef", vibrate() {}, language: "nl", maxTouchPoints: 1 },
    performance: { now: () => Date.now() },
    requestAnimationFrame: (f) => { rAF = f; return 0; }, cancelAnimationFrame() {},
    setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval() {},
    matchMedia: () => ({ matches: false, addListener() {}, addEventListener() {}, removeEventListener() {} }),
    devicePixelRatio: 2, innerWidth: DB, innerHeight: DH,
    Image: function () {
      this.width = 0; this.height = 0; this.naturalWidth = 0; this.complete = false;
      let _src = "";
      Object.defineProperty(this, "src", { get: () => _src, set: (v) => {
        _src = v; this.width = 420; this.height = 556; this.naturalWidth = 420; this.complete = true;
        if (v && this.onload) this.onload();
      }});
    },
    Blob: function () {}, URL: { createObjectURL: () => "blob:x", revokeObjectURL() {} },
    atob: (s) => Buffer.from(s, "base64").toString("binary"),
    btoa: (s) => Buffer.from(s, "binary").toString("base64"),
    Audio: function () { return { play() {}, pause() {}, addEventListener() {}, currentTime: 0, loop: false, volume: 1 }; },
    AudioContext: function () { return {
      createOscillator: () => ({ connect() {}, start() {}, stop() {}, frequency: { value: 0 }, type: "", detune: { value: 0 } }),
      createGain: () => ({ connect() {}, gain: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {} } }),
      createBiquadFilter: () => ({ connect() {}, frequency: {}, Q: {}, type: "" }),
      destination: {}, currentTime: 0, state: "running", resume() {}, sampleRate: 44100 }; },
    alert() {}, confirm: () => true, prompt: () => null,
    addEventListener() {}, removeEventListener() {}, dispatchEvent() {},
    location: { href: "https://x/assets/index.html", pathname: "/assets/index.html", search: "",
      hash: "", protocol: "https:", origin: "https://x" },
    screen: { width: DB, height: DH },
    JSON, Math, Date, Object, Array, String, Number, Boolean, Error, TypeError, isFinite, isNaN,
    parseInt, parseFloat, encodeURIComponent, decodeURIComponent,
    Uint8ClampedArray, Uint8Array, Int32Array, Float32Array, Uint16Array,
    Map, Set, WeakMap, Promise, Symbol, RegExp, Function, Buffer
  };
  z.window = z; z.globalThis = z; z.self = z;
  const ctx = vm.createContext(z);
  for (const b of ["instellingen.js", "extra.js", "voortgang.js", "winkel.js", "geluid.js", "tammi-schil.js", "beelden.js", "spel.js"]) {
    vm.runInContext(fs.readFileSync(path.join(map, b), "utf8"), ctx, { filename: b });
  }
  return { op: z.TammiOpname, extra: () => z.TammiExtra, doek: () => ({ b: doekB, h: doekH }),
    teken: (stand, zet) => {
    teksten = [];
    const T = z.TammiOpname.stand();
    T.stand = stand;
    T.briefPopup = null; T.verhaalWacht = null; T.reeksTrofee = 0; T.boekOpen = null; T.infoKaart = null;
    T.verhaalOpen = null; T.verhaalLees = null;
    T.verhaalScroll = 0; T.verhaalTik = null; T.dierNaamInvoer = null;
    T.gastenboekOpen = false;
    if (zet) zet(T);
    if (rAF) rAF(Date.now());
    return teksten.slice();
  } };
}

function overlapt(a, b, marge) {
  const m = marge || 0;
  return (a.x0 < b.x1 - m) && (a.x1 > b.x0 + m) && (a.y0 < b.y1 - m) && (a.y1 > b.y0 + m);
}
function tekstOverlap(a, b) {
  const dx = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
  const dy = Math.min(a.yBot, b.yBot) - Math.max(a.yTop, b.yTop);
  return dx > 2 && dy > 2;
}
function vak(k) { return { x0: k.x, y0: k.y, x1: k.x + k.b, y1: k.y + k.h }; }

let fouten = 0;
console.log("Controle van de indeling van Tammi op missie\n");
for (const [DB, DH] of maten) {
  const spel = laadSpel(DB, DH);
  // Het echte doekformaat van de app opvragen: dat is kleiner dan het venster
  // (de app trekt er een marge vanaf). Alle controles rekenen daarmee.
  const d0 = spel.op.indeling();
  doekB = d0.breedte; doekH = d0.hoogte;
  const EB = doekB, EH = doekH;
  const problemen = [];
  for (const st of STANDS) {
    if (st.voor) st.voor(spel);
    const t = spel.teken(st.naam, st.zet).filter((x) => x.tekst.trim().length);
    for (let i = 0; i < t.length; i++) {
      for (let j = i + 1; j < t.length; j++) {
        if (tekstOverlap(t[i], t[j])) {
          problemen.push(`${st.naam}: tekst over tekst: ${JSON.stringify(t[i].tekst)} <-> ${JSON.stringify(t[j].tekst)}`);
        }
      }
    }
    for (const b of t) {
      if (b.x0 < -2 || b.x1 > EB + 2 || b.yTop < 0 || b.yBot > EH + 2) {
        problemen.push(`${st.naam}: tekst buiten het scherm: ${JSON.stringify(b.tekst)}`);
      }
    }
  }
  // De titel en de onderregel van de kop mogen elkaar niet raken.
  {
    const t = spel.teken("start").filter((x) => x.tekst.trim().length);
    if (t.length >= 2) {
      const gat = t[1].yTop - t[0].yBot;
      if (gat < 3) problemen.push(`start: de onderregel van de kop zit te dicht op de titel (${gat.toFixed(1)} punten)`);
    }
  }
  // De bediening op het startscherm.
  const ind = spel.op.indeling();
  const rond = (k, naam) => {
    const v = vak(k);
    if (v.x0 < 0 || v.x1 > EB || v.y0 < 0 || v.y1 > EH) {
      problemen.push(`start: ${naam} valt buiten het scherm (${Math.round(v.x0)}..${Math.round(v.x1)})`);
    }
    return v;
  };
  const actieLijst = (Array.isArray(ind.actie) ? ind.actie
    : Object.keys(ind.actie).map((k) => ind.actie[k])).filter(Boolean);
  const actie = actieLijst.map((k, i) => rond(k, `knop ${k.label || k.naam || i}`));
  ind.secundair.forEach((k) => rond(k, `balkknop ${k.label}`));
  rond(ind.medaille, "medailleteller");
  // De knoppenrij mag de onderregel van de kop niet raken, en niet over de balk vallen.
  for (const a of actie) {
    if (a.y0 < ind.kopOnder + 2) problemen.push("start: knoppenrij raakt de onderregel van de kop");
    if (a.y1 > ind.balkBoven + 1) problemen.push("start: knoppenrij loopt over de secundaire balk");
  }
  // Balkknoppen onderling en tegen de teller.
  const balkvakken = ind.secundair.map((k) => ({ naam: k.label, v: vak(k) }));
  balkvakken.push({ naam: "medailleteller", v: vak(ind.medaille) });
  for (let i = 0; i < balkvakken.length; i++) {
    for (let j = i + 1; j < balkvakken.length; j++) {
      if (overlapt(balkvakken[i].v, balkvakken[j].v, 1)) {
        problemen.push(`start: ${balkvakken[i].naam} en ${balkvakken[j].naam} in de balk raken elkaar`);
      }
    }
    const v = balkvakken[i].v;
    if (v.y0 < ind.balkBoven - 1 || v.y1 > ind.rijenBoven + 1) {
      problemen.push(`start: ${balkvakken[i].naam} valt buiten de balk`);
    }
  }
  if (problemen.length) {
    fouten += problemen.length;
    console.log(`${DB}x${DH} (doek ${EB}x${EH}): ${problemen.length} probleem(en)`);
    for (const p of [...new Set(problemen)].slice(0, 10)) console.log("    " + p);
  } else {
    console.log(`${DB}x${DH} (doek ${EB}x${EH}): in orde (${STANDS.length} schermen)`);
  }
}
console.log("");
if (fouten) { console.log(`${fouten} probleem(en) gevonden.`); process.exit(1); }
console.log("Alles in orde.");
