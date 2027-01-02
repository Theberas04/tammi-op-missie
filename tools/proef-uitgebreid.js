// Uitgebreide proef op Tammi op missie.
//
// Vier delen:
//   A. Schermformaten  - alle schermtoestanden op tien formaten, van heel smal
//                        tot heel breed en van heel kort tot heel hoog.
//   B. Alle teksten    - ELKE verhaalscene, brief, weetje, notitie en dagboekzin
//                        wordt als popup getekend, op het kleinste scherm. Zo
//                        komt niet alleen het voorbeeld dat Tom stuurde langs,
//                        maar elke regel tekst die het spel kan tonen.
//   C. Tiktest         - op elk scherm wordt op een raster getikt en worden
//                        toetsen gestuurd; er mag geen fout optreden en de
//                        toestand mag niet onzinnig worden.
//   D. Gegevens        - lege en beschadigde opslag, en alles op zijn maximum;
//                        het spel mag niet omvallen.
//
// Gebruik: node tools/proef-uitgebreid.js [map]
// Uitkomst: 0 als alles klopt, 1 als er iets mis is.

const fs = require("fs");
const vm = require("vm");
const path = require("path");

const map = process.argv[2] || path.join(__dirname, "..");

let teksten = [];
let doekB = 0, doekH = 0;      // het echte tekenvlak van de app
let rect = { left: 0, top: 0, width: 400, height: 600 };
const invoer = { pointerdown: null, pointermove: null, pointerup: null, keydown: null, keyup: null };

function maatVan(font) {
  const m = /(\d+(?:\.\d+)?)px/.exec(font || "12px");
  return m ? parseFloat(m[1]) : 12;
}

function maakContext() {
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
      const vol = x <= 0.5 && y <= 0.5 && w >= doekB * 0.95 && h >= doekH * 0.95;
      const stijl = String(ctx.fillStyle);
      const alfa = parseFloat((stijl.split(",")[3] || "1"));
      const dekkend = typeof ctx.fillStyle !== "string" || (stijl.indexOf("rgba") === 0 && alfa < 0.9);
      if (vol && dekkend) teksten = [];
    },
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createPattern: () => ({}),
    measureText: (t) => ({ width: maatVan(ctx.font) * 0.55 * String(t).length }),
    getImageData: () => ({ data: new Uint8ClampedArray(4) }),
    putImageData() {}, canvas: { width: 400, height: 600 },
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

function maakElement(tag) {
  const e = { tagName: tag, style: {}, children: [], textContent: "", innerHTML: "", value: "",
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, dataset: {},
    appendChild(c) { this.children.push(c); return c; }, removeChild() {},
    setAttribute() {}, getAttribute: () => null, removeAttribute() {},
    addEventListener() {}, removeEventListener() {}, remove() {}, focus() {}, blur() {},
    getBoundingClientRect: () => rect, querySelector: () => maakElement("div"), querySelectorAll: () => [] };
  return new Proxy(e, {
    get(t, prop) {
      if (prop in t) return t[prop];
      if (prop === "clientWidth" || prop === "scrollWidth") return rect.width;
      if (prop === "clientHeight" || prop === "scrollHeight") return rect.height;
      return undefined;
    }, set(t, p, v) { t[p] = v; return true; }
  });
}

// Laadt het spel met een nagebootst doek en nagebootste invoer.
function laadSpel(winB, winH, opslagBegin) {
  let rAF = null;
  // Het venster staat klaar vóór het spel geladen wordt: het spel leest het
  // doekformaat immers meteen bij het opstarten.
  rect = { left: 0, top: 0, width: winB, height: winH };
  const opslag = Object.assign({}, opslagBegin || {});
  const canvas = {
    width: winB, height: winH, style: {}, dataset: {},
    setAttribute() {}, getAttribute: () => null, removeAttribute() {},
    appendChild(c) { return c; }, removeChild() {}, remove() {}, focus() {}, blur() {},
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    getContext: () => maakContext(),
    addEventListener(soort, fn) { if (soort in invoer) invoer[soort] = fn; },
    setPointerCapture() {}, getBoundingClientRect: () => rect, toDataURL: () => ""
  };
  const doc = {
    createElement: (tag) => tag === "canvas" ? canvas : maakElement(tag),
    createElementNS: (ns, tag) => maakElement(tag),
    getElementById: () => maakElement("div"), querySelector: () => maakElement("div"),
    querySelectorAll: () => [],
    addEventListener(soort, fn) { if (soort in invoer) invoer[soort] = fn; },
    removeEventListener() {},
    body: maakElement("body"), documentElement: maakElement("html"), head: maakElement("head"),
    title: "", readyState: "complete"
  };
  const z = {
    console: { log() {}, warn() {}, error() {} }, document: doc,
    localStorage: { getItem: (k) => (k in opslag ? opslag[k] : null),
      setItem: (k, v) => { opslag[k] = String(v); }, removeItem: (k) => { delete opslag[k]; } },
    navigator: { userAgent: "proef", vibrate() {}, language: "nl", maxTouchPoints: 5 },
    performance: { now: () => Date.now() },
    requestAnimationFrame: (f) => { rAF = f; return 0; }, cancelAnimationFrame() {},
    setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval() {},
    matchMedia: () => ({ matches: false, addListener() {}, addEventListener() {}, removeEventListener() {} }),
    devicePixelRatio: 2, innerWidth: winB, innerHeight: winH,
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
    screen: { width: winB, height: winH },
    JSON, Math, Date, Object, Array, String, Number, Boolean, Error, TypeError, RangeError,
    isFinite, isNaN, parseInt, parseFloat, encodeURIComponent, decodeURIComponent,
    Uint8ClampedArray, Uint8Array, Int32Array, Float32Array, Uint16Array,
    Map, Set, WeakMap, Promise, Symbol, RegExp, Function, Buffer
  };
  z.window = z; z.globalThis = z; z.self = z;
  const ctx = vm.createContext(z);
  for (const b of ["instellingen.js", "extra.js", "voortgang.js", "winkel.js", "geluid.js", "tammi-schil.js", "beelden.js", "spel.js"]) {
    vm.runInContext(fs.readFileSync(path.join(map, b), "utf8"), ctx, { filename: b });
  }
  const op = z.TammiOpname;
  // Het echte tekenvlak opzoeken, zodat tikken 1 op 1 aankomen.
  const d0 = op.indeling();
  doekB = d0.breedte; doekH = d0.hoogte;
  rect = { left: 0, top: 0, width: doekB, height: doekH };
  return {
    op: op, opslag: opslag,
    extra: () => z.TammiExtra,
    teken(stand, zet) {
      teksten = [];
      const T = op.stand();
      T.stand = stand;
      T.briefPopup = null; T.verhaalWacht = null; T.reeksTrofee = 0; T.oorkonde = null; T.boekOpen = null; T.infoKaart = null;
      T.verhaalOpen = null; T.verhaalLees = null;
      T.verhaalScroll = 0; T.verhaalTik = null; T.dierNaamInvoer = null;
      T.gastenboekOpen = false;
      if (zet) zet(T);
      if (rAF) rAF(Date.now());
      return teksten.slice();
    },
    tik(x, y) {
      const e = { clientX: x, clientY: y, pointerId: 1, pointerType: "touch",
        preventDefault() {}, stopPropagation() {} };
      if (rAF) rAF(Date.now());
      if (invoer.pointerdown) invoer.pointerdown(e);
      if (invoer.pointerup) invoer.pointerup(e);
      return op.stand();
    },
    toets(naam) {
      const e = { key: naam, preventDefault() {}, stopPropagation() {} };
      if (rAF) rAF(Date.now());
      if (invoer.keydown) invoer.keydown(e);
      if (invoer.keyup) invoer.keyup(e);
      return op.stand();
    }
  };
}

function tekstOverlap(a, b) {
  return (Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) > 2 &&
         (Math.min(a.yBot, b.yBot) - Math.max(a.yTop, b.yTop)) > 2;
}

let fouten = 0;
function meld(deel, wat) { fouten++; console.log(`    ${wat}`); }

// ---------------------------------------------------------------- A. formaten
const MATEN = [[280, 480], [300, 520], [320, 560], [360, 600], [400, 560],
  [420, 700], [480, 1040], [412, 915], [540, 960], [800, 600]];

function standen() {
  return [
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
    { naam: "certificaat" }, { naam: "intro" }, { naam: "afgelopen" }, { naam: "spelen" },
    { naam: "stenen" }, { naam: "sterrenhemel" }, { naam: "boswinkel" },
    { naam: "herinneringen" },
    { naam: "tijdlijn" }, { naam: "momenten" }, { naam: "dieren" }, { naam: "watmist" }, { naam: "brief" },
    { naam: "brief-lezen", zet: (T) => { T.stand = "brief"; T.briefLees = 0; } },
    { naam: "verhalen" },
    { naam: "verhalen-detail", zet: (T) => { T.stand = "verhalen"; T.verhaalOpen = 0; } },
    // v5.3.0: de vijf nieuwe verhalen, elk met een eigen detailscherm.
    { naam: "verhalen-legende", zet: (T) => { T.stand = "verhalen"; T.verhaalOpen = 5; } },
    { naam: "verhalen-legende-lezen", zet: (T) => { T.stand = "verhalen"; T.verhaalOpen = 5; T.verhaalLees = { id: "legende", stuk: 6, titel: "Het laatste briefje", scenes: [{ tekst: "Er staat een regel gebeiteld in de oude zwerfkei: 'Toen het bos nog één was, liep hier een wachter tussen de bomen.'" }], i: 0 }; } },
    { naam: "verhalen-diepte", zet: (T) => { T.stand = "verhalen"; T.verhaalOpen = 6; } },
    { naam: "verhalen-dier-leeg", zet: (T) => { T.stand = "verhalen"; T.verhaalOpen = 7; } },
    { naam: "verhalen-dier-naam", zet: (T) => { T.stand = "verhalen"; T.verhaalOpen = 7; T.dierNaamInvoer = { tekst: "Rex" }; } },
    { naam: "verhalen-seizoengevolg", zet: (T) => { T.stand = "verhalen"; T.verhaalOpen = 8; } },
    { naam: "verhalen-slot-dicht", zet: (T) => { T.stand = "verhalen"; T.verhaalOpen = 9; } },
    { naam: "momenten-blz", zet: (T) => { T.stand = "momenten"; T.momentPagina = 3; } },
    { naam: "dieren-blz2", zet: (T) => { T.stand = "dieren"; T.dierenPagina = 1; } },
    { naam: "spelen+gastenboek", zet: (T) => { T.stand = "spelen"; T.gastenboekOpen = true; } },
    { naam: "oudekaart" }, { naam: "eikels" }, { naam: "veren" }, { naam: "munten" },
    { naam: "fossiel-kaart", zet: (T) => { T.stand = "fossielen"; T.infoKaart = { titel: "Ammoniet", tekst: "een inktvis met een huisje, ongeveer 200 miljoen jaar oud", soort: "fossiel", naam: "ammoniet", kleur: "#8a6a30" }; } },
    { naam: "vlinder-kaart", zet: (T) => { T.stand = "vlinders"; T.infoKaart = { titel: "Citroenvlinder", tekst: "Vliegt van maart tot juni.", soort: "vlinder", naam: "citroenvlinder", kleur: "#c06ab0" }; } },
    { naam: "veer-kaart", zet: (T) => { T.stand = "veren"; T.infoKaart = { titel: "Veer van de uil", tekst: "De uil is de oude uil van het bos die in de schemering jaagt.", soort: "veer", naam: "uil", kleur: "#4a6e8a" }; } },
    { naam: "munt-kaart", zet: (T) => { T.stand = "munten"; T.infoKaart = { titel: "Duit (1739)", tekst: "Munt uit 1739: een klein koperen muntje, het dagloon van een molenaar.", soort: "munt", naam: "duit", kleur: "#a8761a" }; } },
    { naam: "eikel-kaart", zet: (T) => { T.stand = "eikels"; T.infoKaart = { titel: "Eikel van de zomereik", tekst: "De zomereik kan wel vijfhonderd jaar oud worden.", soort: "eikel", naam: "zomereik", kleur: "#8a6a30" }; } },
    { naam: "stenen-kras", zet: (T) => { T.stand = "stenen"; T.steenKras = "kwarts"; T.krasStreken = [1, 1, 1]; } },
    { naam: "bewoners" },
    { naam: "boswacht" },
    { naam: "spelen+ballon", zet: (T) => { T.stand = "spelen"; T.bezoeker = { naam: "sven", tijd: 5, tekst: "" }; T.ballon = { naam: "Sven", tekst: "Hé Tammi! Ik heb drie eikels verstopt. Vind jij ze?", tijd: 5 }; } },
    { naam: "gehaald", zet: (T) => { T.stand = "gehaald"; T.schatten = 12; T.totaal = 25; T.score = 4000; T.gedaan = 25; } },
    { naam: "gehaald+brief", zet: (T) => { T.stand = "gehaald"; T.briefPopup = { tekst: "Lieve Tammi, ik weet wie jij bent. Ik heb lang op je gewacht. Zoek me op bij de oudste boom. - Een vriend." }; } },
    { naam: "gehaald+verhaal", zet: (T) => { T.stand = "gehaald"; T.verhaalWacht = [{ soort: "scene", titel: "De gevallen beuk", tekst: "Een oude beuk was over het pad gevallen, omgevallen in de storm van gisteren. Tammi kroop eronderdoor om te kijken wat er lag en vond een spoor in het natte mos." }]; } },
    { naam: "medailles", zet: (T) => { T.stand = "medailles"; T.medaillePagina = 0; } },
    { naam: "medailles-blz2", zet: (T) => { T.stand = "medailles"; T.medaillePagina = 1; } },
    { naam: "medailles-laatste", zet: (T) => { T.stand = "medailles"; T.medaillePagina = 99; } },
    { naam: "gehaald+keuze", zet: (T) => { T.stand = "gehaald"; T.verhaalWacht = [{ soort: "tweedeling", titel: "De tweedeling", vraag: "De vos biedt aan zijn geheime plekken te delen. Wat doet Tammi?", opties: [{ label: "vertrouw de vos" }, { label: "blijf op je hoede" }] }]; } },
    { naam: "gehaald+droom", zet: (T) => { T.stand = "gehaald"; T.verhaalWacht = [{ soort: "droom", titel: "Tammi's droom", tekst: "In de droom gaf de maan licht en de sterren fluisterden namen van plekken die Tammi nog moest vinden." }]; } },
    { naam: "spelen+kaart", zet: (T) => { T.stand = "spelen"; T.kaartOpen = true; } },
    // Deze twee zetten gegevens klaar (een opgevoed dier, een voltooide verhalenlijn).
    // Ze staan HELEMAAL achteraan, want ze beïnvloeden anders de schermen die erna komen
    // (een gelezen brief zet Willem bijvoorbeeld in de bewonerslijst).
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
}

console.log("Uitgebreide proef op Tammi op missie");
console.log("(A) schermformaten");
for (const [b, h] of MATEN) {
  const spel = laadSpel(b, h);
  const EB = doekB, EH = doekH;
  const problemen = [];
  for (const st of standen()) {
    if (st.voor) st.voor(spel);
    let t;
    try { t = spel.teken(st.naam, st.zet); }
    catch (e) { problemen.push(`${st.naam}: het tekenen mislukte (${e.message})`); continue; }
    const zichtbaar = t.filter((x) => x.tekst.trim().length);
    for (let i = 0; i < zichtbaar.length; i++) {
      for (let j = i + 1; j < zichtbaar.length; j++) {
        if (tekstOverlap(zichtbaar[i], zichtbaar[j])) {
          problemen.push(`${st.naam}: tekst over tekst: ${JSON.stringify(zichtbaar[i].tekst)} <-> ${JSON.stringify(zichtbaar[j].tekst)}`);
        }
      }
    }
    for (const x of zichtbaar) {
      if (x.x0 < -2 || x.x1 > EB + 2 || x.yTop < 0 || x.yBot > EH + 2) {
        problemen.push(`${st.naam}: tekst buiten het scherm: ${JSON.stringify(x.tekst)}`);
      }
    }
  }
  if (problemen.length) {
    console.log(`  ${b}x${h} (doek ${EB}x${EH}): ${problemen.length} probleem(en)`);
    for (const p of [...new Set(problemen)].slice(0, 5)) meld("A", p);
  } else {
    console.log(`  ${b}x${h} (doek ${EB}x${EH}): in orde`);
  }
}

// ------------------------------------------------------- B. alle teksten van het spel
console.log("\n(B) alle teksten van het spel, op het kleinste scherm");
{
  const spel = laadSpel(300, 520);
  const EB = doekB, EH = doekH;
  const EX = spel.extra ? spel.extra() : null;
  const tekstenLijst = [];
  // Alle verhaalscènes, dromen inbegrepen.
  if (EX && EX.VERHALEN) {
    for (const ver of EX.VERHALEN) {
      for (const sc of (ver.scenes || [])) {
        if (sc.tekst) tekstenLijst.push({ bron: ver.naam + " / scene " + sc.n, tekst: sc.tekst,
          dromerig: !!ver.dromerig });
      }
    }
  }
  // Alle geheime brieven.
  if (EX && EX.GEHEIME_BRIEVEN) {
    for (const br of EX.GEHEIME_BRIEVEN) tekstenLijst.push({ bron: "brief na " + br.na, tekst: br.tekst, brief: true });
  }
  // Alle weetjes (die komen op het 'missie gehaald'-scherm).
  if (EX && EX.WEETJES) for (const w of EX.WEETJES) tekstenLijst.push({ bron: "weetje", tekst: w, weetje: true });
  // Alle notities uit het dagboek.
  if (EX && EX.NOTITIES) for (const n of EX.NOTITIES) tekstenLijst.push({ bron: "notitie", tekst: typeof n === "string" ? n : (n.tekst || ""), notitie: true });
  // Alle dagboekzinnen.
  if (EX && EX.DAGBOEK) for (const d of EX.DAGBOEK) tekstenLijst.push({ bron: "dagboekzin", tekst: typeof d === "string" ? d : (d.tekst || ""), notitie: true });

  console.log(`  ${tekstenLijst.length} teksten gevonden (verhalen, brieven, weetjes, notities, dagboekzinnen)`);
  let gelukt = 0, mis = 0;
  for (const item of tekstenLijst) {
    if (!item.tekst) continue;
    const st = item.brief ? { naam: "brief", zet: (T) => { T.stand = "gehaald"; T.briefPopup = { tekst: item.tekst }; } }
      : item.weetje ? { naam: "weetje", zet: (T) => { T.stand = "gehaald"; T.gedaan = 5; T.totaal = 25; T.mi = 3; } }
      : item.notitie ? { naam: "dagboek", zet: (T) => { T.stand = "dagboek"; } }
      : { naam: "verhaal", zet: (T) => { T.stand = "gehaald"; T.verhaalWacht = [{ soort: item.dromerig ? "droom" : "scene", titel: "Verhaal", tekst: item.tekst }]; } };
    let t;
    try { t = spel.teken(st.naam, st.zet); }
    catch (e) { meld("B", `${item.bron}: tekenen mislukt (${e.message})`); mis++; continue; }
    const zichtbaar = t.filter((x) => x.tekst.trim().length);
    const buiten = zichtbaar.filter((x) => x.x0 < -2 || x.x1 > EB + 2 || x.yTop < 0 || x.yBot > EH + 2);
    const dubbel = [];
    for (let i = 0; i < zichtbaar.length; i++) {
      for (let j = i + 1; j < zichtbaar.length; j++) {
        if (tekstOverlap(zichtbaar[i], zichtbaar[j])) dubbel.push([zichtbaar[i].tekst, zichtbaar[j].tekst]);
      }
    }
    if (buiten.length || dubbel.length) {
      mis++;
      meld("B", `${item.bron}: ${buiten.length} tekst(en) buiten het scherm, ${dubbel.length} overlap` +
        (buiten.length ? ` -> ${JSON.stringify(buiten[0].tekst).slice(0, 70)}` : ""));
    } else gelukt++;
  }
  console.log(`  ${gelukt} teksten netjes, ${mis} met een probleem`);
}

// ---------------------------------------------------------------- C. tiktest
console.log("\n(C) tiktest: op elk scherm op een raster tikken en toetsen sturen");
{
  const BEKENDE_STANDEN = new Set(["start", "missies", "spelen", "gehaald", "kast", "stats", "dagboek",
    "medailles", "schattenboek", "intro", "kaart", "sterrenkaart", "agenda", "bieb", "fossielen",
    "vlinders", "training", "thuis", "tuin", "kleurplaten", "trofeeen", "meer", "records", "kalender",
    "certificaat", "afgelopen", "inrichten", "vondstenkaart", "weer", "boeken",
    "stenen", "sterrenhemel", "boswinkel", "bewoners", "boswacht",
    "herinneringen",
    "tijdlijn", "momenten", "dieren", "watmist", "brief", "verhalen",
    "oudekaart", "eikels", "veren", "munten"]);
  const TOETSEN = ["escape", "enter", " ", "arrowup", "arrowdown", "arrowleft", "arrowright", "1", "2", "7"];
  const spel = laadSpel(412, 915);
  const EB = doekB, EH = doekH;
  let tikken = 0, toetsenN = 0, fout = 0;
  for (const st of standen()) {
    try { spel.teken(st.naam, st.zet); } catch (e) { meld("C", `${st.naam}: tekenen mislukt (${e.message})`); fout++; continue; }
    for (let x = 12; x < EB; x += 44) {
      for (let y = 12; y < EH; y += 44) {
        let T;
        try { T = spel.tik(x, y); } catch (e) { meld("C", `${st.naam}: tik op ${x},${y} gaf een fout (${e.message})`); fout++; continue; }
        tikken++;
        if (typeof T.stand !== "string" || !BEKENDE_STANDEN.has(T.stand)) {
          meld("C", `${st.naam}: tik op ${x},${y} zette een onbekende toestand (${T.stand})`);
          fout++;
          T.stand = st.naam;
        }
        for (const sleutel of ["score", "gedaan", "mi", "totaal"]) {
          if (T[sleutel] !== undefined && !Number.isFinite(T[sleutel])) {
            meld("C", `${st.naam}: tik op ${x},${y} maakte ${sleutel} onzinnig (${T[sleutel]})`);
            fout++;
          }
        }
        // Terug naar de te testen toestand voor de volgende tik.
        T.stand = st.naam;
        T.briefPopup = null; T.verhaalWacht = null; T.reeksTrofee = 0; T.boekOpen = null;
        T.verhaalOpen = null; T.verhaalLees = null;
        T.gastenboekOpen = false;
        if (st.zet) st.zet(T);
      }
    }
    for (const naam of TOETSEN) {
      try { spel.toets(naam); toetsenN++; } catch (e) { meld("C", `${st.naam}: toets ${naam} gaf een fout (${e.message})`); fout++; }
    }
  }
  console.log(`  ${tikken} tikken en ${toetsenN} toetsen gestuurd, ${fout} fout(en)`);
}

// ---------------------------------------------------------------- D. gegevens
console.log("\n(D) gegevens: lege en beschadigde opslag, en alles op zijn maximum");
{
  const gevallen = [
    { naam: "lege opslag", opslag: {} },
    { naam: "beschadigde opslag", opslag: {
      "tammi.missies": "geen json", "tammi.sterren": "{", "tammi.munten": "NaN",
      "tammi.vachten": "[niet goed", "tammi.spullen": "null", "tammi.tuin": "[]",
      "tammi.verhaal.kikkerprins": "3", "tammi.tweedeling": "\"help\"", "tammi.eieren": "-5"
    } },
    { naam: "alles op maximum", opslag: {
      "tammi.missies": "2000", "tammi.sterren": "6000", "tammi.munten": "999999",
      "tammi.reeks": "999", "tammi.besteReeks": "999"
    } },
    { naam: "gevulde geschiedenis", opslag: {
      "tammi.log.eerste-schat": "03-01-2027", "tammi.log.eerste-3sterren": "05-01-2027",
      "tammi.log.eerste-medaille": "03-01-2027", "tammi.log.eerste-hst": "09-01-2027",
      "tammi.log.eerste-reeks7": "12-01-2027", "tammi.log.eerste-wolf": "20-01-2027",
      "tammi.plankjes": JSON.stringify([{ mijlpaal: "honderd", naam: "Tammi", dag: 20000 }, { mijlpaal: "duizend", naam: "Tammi", dag: 20100 }]),
      "tammi.bosbomen": JSON.stringify([{ mi: 4, x: 40, y: 50, dag: 19990 }, { mi: 9, x: 60, y: 30, dag: 20005 }]),
      "tammi.standbeeld": "20050",
      "tammi.gastenboek": JSON.stringify([{ naam: "Tammi", tekst: "Wat een mooi bos!", dag: 20010 }, { naam: "Tom", tekst: "Ik vond een veer.", dag: 20020 }]),
      "tammi.tuin": JSON.stringify([{ soort: "eikel", dag: 19995 }, { soort: "bes", dag: 20008 }]),
      "tammi.verzoeken": JSON.stringify({ "sven-eikels": "gedaan", "vlek-bessen": "gedaan" }),
      "tammi.verzoek-datum": JSON.stringify({ "sven-eikels": 20001, "vlek-bessen": 20012 }),
      "tammi.brieven": JSON.stringify([{ tekst: "Lieve ik van later, hoop dat het goed gaat.", dag: 19950, dagen: 30, gelezen: false }, { tekst: "En nog een brief.", dag: 20030, dagen: 30, gelezen: false }]),
      "tammi.stenen": JSON.stringify(["vuursteen", "kwarts", "graniet"]),
      "tammi.sterrenbeelden": JSON.stringify(["Grote Beer", "Orion"]),
      "tammi.fossielen": JSON.stringify({ ammoniet: 2, trilobiet: 1 }),
      "tammi.vlinders": JSON.stringify(["citroenvlinder"]),
      "tammi.woordstempels": JSON.stringify([0, 1, 2, 3]),
      "tammi.veren": JSON.stringify(["uil"]),
      "tammi.oudeMunten": JSON.stringify(["duit", "stuiver"]),
      "tammi.eikelbomen": JSON.stringify(["zomereik", "beuk"]),
      "tammi.kaartfragmenten": JSON.stringify([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
    } }
  ];
  for (const g of gevallen) {
    let fout = 0;
    const spel = laadSpel(400, 560, g.opslag);
    for (const st of standen()) {
      try { spel.teken(st.naam, st.zet); }
      catch (e) { meld("D", `${g.naam} / ${st.naam}: tekenen mislukt (${e.message})`); fout++; }
    }
    for (const naam of ["enter", "escape", "1"]) {
      try { spel.toets(naam); } catch (e) { meld("D", `${g.naam}: toets ${naam} gaf een fout (${e.message})`); fout++; }
    }
    console.log(`  ${g.naam}: ${fout} fout(en)`);
  }
  // Een halfgevulde toestand mag geen fout geven. De bosbodem wordt pas gemaakt
  // als een missie begint; een scherm dat hem gebruikt moet daar tegen kunnen.
  {
    let fout = 0;
    const spel = laadSpel(400, 560);
    for (const st of standen()) {
      try { spel.teken(st.naam, (T) => { if (st.zet) st.zet(T); T.bodem = null; }); }
      catch (e) { meld("D", `zonder bodem / ${st.naam}: tekenen mislukt (${e.message})`); fout++; }
    }
    console.log(`  zonder bosbodem: ${fout} fout(en)`);
  }
}

console.log("");
if (fouten) { console.log(`${fouten} probleem(en) gevonden.`); process.exit(1); }
console.log("Alles in orde.");
