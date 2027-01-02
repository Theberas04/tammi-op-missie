// Tammi op missie -- een zoekspel in het bos.
// Alles wordt met paden getekend (geen plaatjes, geen emoji in het doek) en het
// spel werkt zonder internet. Eigen tekenwerk, in het Nederlands.
(function () {
  "use strict";

  var vlak = document.getElementById("vlak");
  // De kleurlaag (stijl.js) past niet bij de natuur van dit bos.
  // Door data-eigen-stijl te zetten op #vlak slaat stijl.js dit spel over.
  if (vlak) vlak.setAttribute("data-eigen-stijl", "");

  // Op een telefoon zijn de toetsenbordhints zinloos; dan tonen we wat je met je
  // vinger doet. Dezelfde code draait ook op de spelpagina van de speelhal.
  var AANRAAK = (function () {
    try { return window.matchMedia("(pointer: coarse)").matches || ("ontouchstart" in window) === true; }
    catch (e) { return "ontouchstart" in window; }
  })();

  // Het spel past zich aan het scherm aan: op een telefoon tekenen we op een
  // kleiner doek, zodat de teksten en knoppen groot genoeg blijven om te lezen.
  // De schil laat een vast vak over; daarbinnen maken we het doek zo groot
  // mogelijk, zodat de teksten op ware grootte leesbaar blijven. Op een
  // aanraakscherm mag het doek het hele scherm vullen.
  var HOOGTEPLAFOND = AANRAAK ? 820 : 620;
  var vakB = Math.round(vlak.clientWidth || window.innerWidth || 960);
  var vakH = Math.round(vlak.clientHeight || 620);
  var DB = Math.max(300, Math.min(1000, vakB - 16));
  var DH = Math.max(360, Math.min(HOOGTEPLAFOND, vakH - 16));

  var doek = document.createElement("canvas");
  // Teken op de echte pixeldichtheid van het scherm. Zonder dit is het spel op
  // een telefoon (pixeldichtheid 2 of 3) zacht en wazig. We toppen het aantal
  // beeldpunten, zodat een groot scherm niet onnodig zwaar wordt.
  var DPR = Math.min(2, window.devicePixelRatio || 1);
  var BUDGET = 1600000;
  if (DB * DH * DPR * DPR > BUDGET) DPR = Math.sqrt(BUDGET / (DB * DH));
  doek.width = Math.round(DB * DPR);
  doek.height = Math.round(DH * DPR);
  doek.style.width = DB + "px";
  doek.style.height = DH + "px";
  // De schil schaalt het doek in volledig scherm; die heeft de logische maat nodig.
  doek.dataset.logischBreed = String(DB);
  doek.dataset.logischHoog = String(DH);
  doek.style.touchAction = "none";
  doek.style.display = "block";
  vlak.innerHTML = "";
  vlak.appendChild(doek);
  var s = doek.getContext("2d");
  s.setTransform(DPR, 0, 0, DPR, 0, 0);

  // ---------------------------------------------------------------- beelden
  // Het spel gebruikt beelden in 3D-filmpjesstijl, zoals de voorbeeldfoto's. Ze
  // staan in de map "beelden" naast dit bestand, dus er is geen internet nodig.
  var BEELDEN = {};
  var BEELDNAMEN = [
    "tammi-loop", "tammi-snuffel", "tammi-front", "mayra",
    "boom-loof", "boom-den", "strunk", "rots", "varen", "paddestoel", "bosje", "bloem",
    "schat-bot", "schat-bal", "schat-speelgoed", "bodem",
    "tammi-verjaardag-loop", "tammi-verjaardag-snuffel", "tammi-verjaardag-front",
  ];
  // hoe hoog elk beeld in de wereld hoort te zijn
  var HOOGTE = {
    "boom-loof": 232, "boom-den": 252, "strunk": 64, "rots": 52,
    "varen": 46, "paddestoel": 30, "bosje": 40, "bloem": 26,
    // De verjaardagsvacht gebruikt dezelfde wereld-hoogte als de gewone Tammi.
    "tammi-verjaardag-loop": 82, "tammi-verjaardag-snuffel": 82, "tammi-verjaardag-front": 82,
  };
  var beeldMap = (function () {
    // Gebruik window.location zodat dit altijd klopt, ook via Cloudflare of
    // andere CDN-wrappers die document.currentScript.src kunnen veranderen.
    var pad = window.location.pathname.replace(/\/?$/, "/");
    return window.location.origin + pad;
  })();
  var teLaden = BEELDNAMEN.length, klaarMetLaden = false;
  var beeldLaadStart = performance.now();
  var beeldenOk = 0, beeldenFout = 0;
  // Bewaar alle Image-objecten zodat Chrome ze niet voortijdig opruimt.
  var beeldObjecten = [];
  function zetKlaar() { klaarMetLaden = true; }
  // Vangnet: na 20 seconden gaan we door, ook als een beeld blijft hangen.
  setTimeout(zetKlaar, 20000);
  (function laad() {
    var vooraf = window.TAMMI_BEELDEN || {};
    var aantalVooraf = Object.keys(vooraf).length;
    for (var i = 0; i < BEELDNAMEN.length; i++) {
      (function (naam) {
        var ext = naam === "bodem" ? "jpg" : "png";
        var dataUri = vooraf[naam];
        var beeld = new Image();
        beeldObjecten.push(beeld);
        var eenmalig = false;
        function beeldKlaar() {
          if (eenmalig) return; eenmalig = true;
          BEELDEN[naam] = beeld; beeldenOk++; teLaden--; if (teLaden <= 0) zetKlaar();
        }
        function beeldFout() {
          if (eenmalig) return; eenmalig = true;
          beeldenFout++; teLaden--; if (teLaden <= 0) zetKlaar();
        }
        beeld.onload = beeldKlaar;
        beeld.onerror = beeldFout;
        if (dataUri) {
          // Zet data-URI om naar Blob-URL — betrouwbaarder in alle browsers
          try {
            var deel = dataUri.split(",");
            var mime = deel[0].split(":")[1].split(";")[0];
            var binStr = atob(deel[1]);
            var arr = new Uint8Array(binStr.length);
            for (var j = 0; j < binStr.length; j++) arr[j] = binStr.charCodeAt(j);
            var blob = new Blob([arr], { type: mime });
            beeld.src = URL.createObjectURL(blob);
          } catch (e) {
            beeld.src = dataUri; // terugval op data-URI als Blob mislukt
          }
        } else {
          beeld.src = beeldMap + "beelden/" + naam + "." + ext;
        }
        if (beeld.complete) {
          if (beeld.naturalWidth > 0) beeldKlaar(); else beeldFout();
        }
      })(BEELDNAMEN[i]);
    }
    window._tammiDebug = { vooraf: aantalVooraf };
  })();

  // ---------------------------------------------------------------- hulpjes
  function rnd(zaad) {
    var a = zaad >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function tussen(r, a, b) { return a + r() * (b - a); }
  function kies(r, lijst) { return lijst[Math.floor(r() * lijst.length) % lijst.length]; }
  function rond(x, y, bw, bh, straal) {
    s.beginPath();
    s.moveTo(x - bw + straal, y - bh);
    s.arcTo(x + bw, y - bh, x + bw, y + bh, straal);
    s.arcTo(x + bw, y + bh, x - bw, y + bh, straal);
    s.arcTo(x - bw, y + bh, x - bw, y - bh, straal);
    s.arcTo(x - bw, y - bh, x + bw, y - bh, straal);
    s.closePath();
  }
  function stip(x, y, straal, kleur) { s.fillStyle = kleur; s.beginPath(); s.arc(x, y, straal, 0, 7); s.fill(); }
  function eivorm(x, y, bw, bh, hoek, kleur) {
    s.save(); s.translate(x, y); s.rotate(hoek || 0);
    s.fillStyle = kleur; s.beginPath(); s.ellipse(0, 0, bw, bh, 0, 0, 7); s.fill(); s.restore();
  }
  function tekst(t, x, y, maat, kleur, dik, uitlijn) {
    s.font = (dik || 600) + " " + maat + "px system-ui, Segoe UI, Roboto, sans-serif";
    s.textAlign = uitlijn || "left"; s.textBaseline = "alphabetic";
    s.fillStyle = kleur; s.fillText(t, x, y);
  }
  function tekstPassend(t, x, y, maat, kleur, dik, maxBreedte) {
    var mt = maat;
    s.font = (dik || 600) + " " + mt + "px system-ui, Segoe UI, Roboto, sans-serif";
    while (mt > 9 && s.measureText(t).width > maxBreedte) {
      mt -= 1;
      s.font = (dik || 600) + " " + mt + "px system-ui, Segoe UI, Roboto, sans-serif";
    }
    s.textAlign = "center"; s.textBaseline = "alphabetic";
    s.fillStyle = kleur; s.fillText(t, x, y);
  }
  function afstand(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return Math.sqrt(dx * dx + dy * dy); }
  // Zelfde als tekstPassend, maar links uitgelijnd: nodig voor rijen waar de
  // tekst ergens links begint en niet over het einde van de rij mag lopen.
  function tekstLinksPassend(t, x, y, maat, kleur, dik, maxBreedte) {
    var mt = maat;
    s.font = (dik || 600) + " " + mt + "px system-ui, Segoe UI, Roboto, sans-serif";
    while (mt > 9 && s.measureText(t).width > maxBreedte) {
      mt -= 1;
      s.font = (dik || 600) + " " + mt + "px system-ui, Segoe UI, Roboto, sans-serif";
    }
    s.textAlign = "left"; s.textBaseline = "alphabetic";
    s.fillStyle = kleur; s.fillText(t, x, y);
  }
  // Zelfde als tekstPassend, maar rechts uitgelijnd: voor waarden die tegen de
  // rechterrand van een rij staan en niet over het label mogen lopen.
  function tekstRechtsPassend(t, x, y, maat, kleur, dik, maxBreedte) {
    var mt = maat;
    s.font = (dik || 600) + " " + mt + "px system-ui, Segoe UI, Roboto, sans-serif";
    while (mt > 9 && s.measureText(t).width > maxBreedte) {
      mt -= 1;
      s.font = (dik || 600) + " " + mt + "px system-ui, Segoe UI, Roboto, sans-serif";
    }
    s.textAlign = "right"; s.textBaseline = "alphabetic";
    s.fillStyle = kleur; s.fillText(t, x, y);
  }
  // Berekent in welke regels een tekst past, zonder te tekenen. Nodig om de
  // hoogte van een kaartje te bepalen voordat het getekend wordt.
  function wikkelRegels(t, maat, dik, maxBreedte) {
    var mt = maat;
    function zetFont() { s.font = (dik || 600) + " " + mt + "px system-ui, Segoe UI, Roboto, sans-serif"; }
    function breedte(v) { zetFont(); return s.measureText(v).width; }
    zetFont();
    while (mt > 10 && s.measureText(String(t)).width > maxBreedte * 3) { mt -= 1; zetFont(); }
    var woorden = String(t).split(" ");
    var regels = [], huidig = "";
    for (var i = 0; i < woorden.length; i++) {
      var proef = huidig ? huidig + " " + woorden[i] : woorden[i];
      if (breedte(proef) > maxBreedte && huidig) { regels.push(huidig); huidig = woorden[i]; }
      else huidig = proef;
    }
    if (huidig) regels.push(huidig);
    return { regels: regels, maat: mt };
  }
  // Lange teksten netjes over meerdere regels, gecentreerd. tekstPassend krimpt
  // maar tot 9 punten; een heel lange zin loopt daarna alsnog van het scherm.
  function tekstGewikkeld(t, x, y, maat, kleur, dik, maxBreedte, regelHoogte) {
    var w = wikkelRegels(t, maat, dik, maxBreedte);
    var lh = regelHoogte || Math.round(maat * 1.35);
    s.textAlign = "center"; s.textBaseline = "alphabetic";
    s.font = (dik || 600) + " " + w.maat + "px system-ui, Segoe UI, Roboto, sans-serif";
    for (var r = 0; r < w.regels.length; r++) {
      s.fillStyle = kleur;
      s.fillText(w.regels[r], x, y + r * lh);
    }
    return w.regels.length;
  }
  // Hoe ver de geur draagt als Tammi snuffelt. De spoorhond rekt dat op; op niveau
  // 1, 2 of 3 met 40%, 55% of 70% (420 -> 588 / 651 / 714).
  function geurReikwijdte() {
    var reik = 420;
    if (T.voorraad && (T.voorraad.spoorhond | 0) > 0) {
      var f = spulWaardeVan("spoorhond") || 1.4;
      reik = Math.round(420 * f);
    }
    // De Verrekijker (bijzonderheid) rekt de geur altijd met 40% op.
    if (typeof heeftBijzonderheid === "function" && heeftBijzonderheid("verrekijker")) reik = Math.round(reik * 1.4);
    return reik;
  }

  // ---------------------------------------------------------------- missies
  // 2000 missies in 50 hoofdstukken van 40. Elk hoofdstuk begint rustig en wordt
  // naar het einde toe zwaarder: meer bos, meer schatten, meer bomen en meer
  // zoektijd, maar de tijd per schat wordt krapper. De moeilijkheid loopt van
  // hoofdstuk 1 tot het laatste hoofdstuk, ongeacht hoeveel hoofdstukken er zijn:
  // de wereld groeit tot ongeveer twee derde, daarna lopen alleen de schatten en
  // de tijd nog door, anders wordt het bos ondoenlijk groot.
  var HOOFDSTUKKEN = [
    "Het mosbos", "De varenvallei", "De rotsenpas", "Het dennenscherm", "De beekzoom",
    "Het nachtegalenbos", "De paddestoelenkring", "De oude eik", "De nevelvlakte", "Het hart van het woud",
    "De moerasweide", "Het berkenbos", "De steile kloof", "Het schemerwoud", "De eikenlaan",
    "Het kraaienwoud", "De zandduinen", "Het mistdal", "De stormvlakte", "De wolvenheuvel",
    "De wilgenweide", "Het eikendal", "De koude bron", "Het vossenbos", "De hoge heide",
    "Het regenwoud", "De stenenkring", "Het uilenbos", "De grijze duinen", "De einder",
    "Het wilgenbroek", "De blauwe heuvels", "Het sparrenwoud", "Het klaterdal", "Het varenwoud",
    "De kale vlakte", "Het dennenmeer", "De zandverstuiving", "Het dichte struikgewas", "De rotswanden",
    "Het schemerdal", "De wilde weide", "Het nestenbos", "De koude toendra", "Het hoge woud",
    "De steenwoestijn", "Het laatste licht", "De verre verten", "Het einde van het bos", "De grote stilte"
  ];
  var AANTAL_MISSIES = 2000, PER_HOOFDSTUK = 40;
  var MISSIES = (function () {
    var uit = [];
    for (var i = 0; i < AANTAL_MISSIES; i++) {
      var hs = Math.floor(i / PER_HOOFDSTUK), nr = i % PER_HOOFDSTUK;
      // De moeilijkheid loopt strikt op van 0 (makkelijkst) tot ruim 3 (lastigst),
      // ongeacht het aantal hoofdstukken: het hoofdstuk bepaalt de grote stap, de
      // missie binnen het hoofdstuk de fijne.
      var t = ((hs + nr / PER_HOOFDSTUK) / HOOFDSTUKKEN.length) * 3.1;
      var w = Math.min(t, 2.2);                          // de wereld groeit tot twee derde
      uit.push({
        naam: HOOFDSTUKKEN[hs] + " " + (nr + 1),
        hoofdstuk: hs,
        b: Math.round(1200 + w * 1100),                  // wereldbreedte
        h: Math.round(880 + w * 820),                    // wereldhoogte
        bomen: Math.round(13 + w * 20),
        stronken: Math.round(3 + w * 7),
        schatten: Math.min(25, Math.round(5 + (i / (AANTAL_MISSIES - 1)) * 20)), // 5 tot maximaal 25 schatten
        tijd: Math.round(85 + t * 150),                  // 85 tot ongeveer 550 seconden
        mayra: ((i + 1) >= Math.round(AANTAL_MISSIES * 0.2)), // Mayra loopt mee vanaf 20%
        // Elke laatste missie van een hoofdstuk is de baas: dezelfde aantallen,
        // maar alle schatten zijn grote schatten die langer graven en veel meer
        // punten geven.
        baas: (nr === PER_HOOFDSTUK - 1),
        // Elke achtste baasmissie is een doolhof (hoofdstuk 8, 16, 24, ...).
        labyrint: (nr === PER_HOOFDSTUK - 1) && ((hs % 8) === 7)
      });
    }
    return uit;
  })();

  // ---------------------------------------------------------------- voortgang
  // De schil (de app) weet welke missies je al gehaald hebt en welke er open zijn.
  // Zonder schil — zoals op de spelpagina van de speelhal — staat alles open en is
  // er nog niets gehaald.
  var VOORTGANG = window.TammiVoortgang || null;
  var REGELS = window.TammiVoortgangRegels || null;
  // Geluid en trillen komen van de schil; zonder schil is het stil.
  var GELUID = window.TammiGeluid || null;
  function klinkt(soort) { if (GELUID) GELUID.speel(soort); }
  function missieOpen(i) { return VOORTGANG ? !!VOORTGANG.open(i) : true; }
  function hoogsteGehaald() {
    if (!VOORTGANG) return -1;
    return typeof VOORTGANG.hoogste === "number" ? VOORTGANG.hoogste : -1;
  }
  function volgendeMissie() {
    return Math.max(0, Math.min(MISSIES.length - 1, hoogsteGehaald() + 1));
  }
  function gehaaldIn(hs) {
    var h = hoogsteGehaald(), eerste = hs * PER_HOOFDSTUK;
    if (h < eerste) return 0;
    return Math.min(PER_HOOFDSTUK, h - eerste + 1);
  }

  // ---------------------------------------------------------------- thema's
  // Elk hoofdstuk heeft zijn eigen licht, kleur en weer. De tint gaat als laag over
  // de wereld (vermenigvuldigen maakt het donkerder, scherm maakt het warmer) en de
  // motjes in de lucht krijgen per thema een andere kleur, maat en snelheid.
  var THEMA = [
    { tint: "226,240,214", dekking: 0.10, wijze: "multiply", weer: "geen", kleur: "#eaf6e2", kleur2: "#cfe6c3" },
    { tint: "214,236,206", dekking: 0.12, wijze: "multiply", weer: "geen", kleur: "#e8f5e0", kleur2: "#c8e2bb" },
    { tint: "222,224,214", dekking: 0.16, wijze: "multiply", weer: "geen", kleur: "#eef1e6", kleur2: "#d2d8c6" },
    { tint: "198,222,200", dekking: 0.18, wijze: "multiply", weer: "geen", kleur: "#e2f0e2", kleur2: "#bedcc0" },
    { tint: "206,226,238", dekking: 0.14, wijze: "screen", weer: "geen", kleur: "#e4f1f6", kleur2: "#c2dcea" },
    { tint: "214,206,238", dekking: 0.16, wijze: "multiply", weer: "geen", kleur: "#e9e4f6", kleur2: "#cbc2e6" },
    { tint: "240,226,204", dekking: 0.14, wijze: "screen", weer: "geen", kleur: "#f4ece0", kleur2: "#e0cdb2" },
    { tint: "236,222,190", dekking: 0.16, wijze: "multiply", weer: "gloed", kleur: "#f3ecd6", kleur2: "#ddcfa8" },
    { tint: "206,216,228", dekking: 0.28, wijze: "multiply", weer: "mist", kleur: "#e6ebf0", kleur2: "#c6cfd8" },
    { tint: "170,190,180", dekking: 0.34, wijze: "multiply", weer: "mist", kleur: "#dbe6de", kleur2: "#b4c6ba" },
    { tint: "196,214,206", dekking: 0.26, wijze: "multiply", weer: "mist", kleur: "#e0ebe6", kleur2: "#bccdc6" },
    { tint: "232,236,220", dekking: 0.10, wijze: "screen", weer: "geen", kleur: "#eef2e6", kleur2: "#d4dcc4" },
    { tint: "196,204,214", dekking: 0.30, wijze: "multiply", weer: "regen", kleur: "#dfe4ea", kleur2: "#bcc4ce" },
    { tint: "150,160,196", dekking: 0.36, wijze: "multiply", weer: "sneeuw", kleur: "#d8dcea", kleur2: "#b0b6cc" },
    { tint: "244,232,196", dekking: 0.16, wijze: "screen", weer: "gloed", kleur: "#f6f0dc", kleur2: "#e2d3ae" },
    { tint: "214,206,196", dekking: 0.22, wijze: "multiply", weer: "mist", kleur: "#e8e2da", kleur2: "#c8bfb2" },
    { tint: "246,224,178", dekking: 0.20, wijze: "screen", weer: "geen", kleur: "#f8eddc", kleur2: "#e6d0ac" },
    { tint: "200,206,200", dekking: 0.30, wijze: "multiply", weer: "regen", kleur: "#e2e6e2", kleur2: "#c0c6c0" },
    { tint: "178,186,206", dekking: 0.32, wijze: "multiply", weer: "regen", kleur: "#dfe4ee", kleur2: "#bcc4d6" },
    { tint: "236,206,196", dekking: 0.22, wijze: "screen", weer: "gloed", kleur: "#f6e6df", kleur2: "#e0c4b8" },
    { tint: "222,238,214", dekking: 0.12, wijze: "multiply", weer: "geen", kleur: "#ecf6e6", kleur2: "#cfe4c4" },
    { tint: "238,232,206", dekking: 0.14, wijze: "screen", weer: "geen", kleur: "#f3efe0", kleur2: "#ddd6b8" },
    { tint: "196,222,232", dekking: 0.16, wijze: "screen", weer: "mist", kleur: "#e2f0f6", kleur2: "#bedce4" },
    { tint: "244,222,196", dekking: 0.16, wijze: "screen", weer: "geen", kleur: "#f6eade", kleur2: "#e0c8ac" },
    { tint: "246,238,190", dekking: 0.14, wijze: "screen", weer: "geen", kleur: "#f7f2dc", kleur2: "#e2d9ac" },
    { tint: "150,210,180", dekking: 0.22, wijze: "multiply", weer: "regen", kleur: "#dcefe6", kleur2: "#b0d4c2" },
    { tint: "206,204,214", dekking: 0.20, wijze: "multiply", weer: "mist", kleur: "#e6e4ec", kleur2: "#c8c6d2" },
    { tint: "170,180,206", dekking: 0.30, wijze: "multiply", weer: "geen", kleur: "#dfe4ee", kleur2: "#bcc4d6" },
    { tint: "232,232,224", dekking: 0.18, wijze: "multiply", weer: "gloed", kleur: "#f0f0e8", kleur2: "#d8d8cc" },
    { tint: "246,214,180", dekking: 0.24, wijze: "screen", weer: "gloed", kleur: "#f8e8d8", kleur2: "#e4c8a4" },
    // Hoofdstukken 31 t/m 50: de verre verten, met eigen licht en weer.
    { tint: "196,220,204", dekking: 0.24, wijze: "multiply", weer: "mist", kleur: "#e2efe4", kleur2: "#bccfc0" },
    { tint: "186,206,236", dekking: 0.18, wijze: "screen", weer: "geen", kleur: "#e0eaf8", kleur2: "#bccce6" },
    { tint: "172,196,172", dekking: 0.30, wijze: "multiply", weer: "geen", kleur: "#dce8dc", kleur2: "#b6c8b6" },
    { tint: "204,222,232", dekking: 0.22, wijze: "screen", weer: "regen", kleur: "#e4f0f6", kleur2: "#c0d4de" },
    { tint: "198,226,198", dekking: 0.26, wijze: "multiply", weer: "mist", kleur: "#e2f2e2", kleur2: "#bcdcbc" },
    { tint: "226,216,190", dekking: 0.16, wijze: "multiply", weer: "geen", kleur: "#efe9d8", kleur2: "#d4cbb0" },
    { tint: "188,214,214", dekking: 0.20, wijze: "screen", weer: "gloed", kleur: "#e0eeea", kleur2: "#b8d0cc" },
    { tint: "240,226,190", dekking: 0.18, wijze: "screen", weer: "geen", kleur: "#f5efd8", kleur2: "#e0d2ac" },
    { tint: "164,190,164", dekking: 0.30, wijze: "multiply", weer: "geen", kleur: "#d8e6d8", kleur2: "#b0c4b0" },
    { tint: "194,198,202", dekking: 0.32, wijze: "multiply", weer: "mist", kleur: "#dee0e2", kleur2: "#b8bcbe" },
    { tint: "186,186,220", dekking: 0.30, wijze: "multiply", weer: "mist", kleur: "#dcdcee", kleur2: "#b8b8d0" },
    { tint: "216,228,186", dekking: 0.18, wijze: "screen", weer: "geen", kleur: "#eaf0d8", kleur2: "#ccd8ac" },
    { tint: "232,222,190", dekking: 0.20, wijze: "screen", weer: "gloed", kleur: "#f2ecd8", kleur2: "#ddceac" },
    { tint: "176,196,220", dekking: 0.30, wijze: "multiply", weer: "sneeuw", kleur: "#dae2ee", kleur2: "#b2bccc" },
    { tint: "160,186,168", dekking: 0.32, wijze: "multiply", weer: "mist", kleur: "#d6e2d8", kleur2: "#aec0b2" },
    { tint: "228,206,182", dekking: 0.22, wijze: "screen", weer: "gloed", kleur: "#f0e4d8", kleur2: "#d8c4ac" },
    { tint: "240,196,176", dekking: 0.26, wijze: "screen", weer: "gloed", kleur: "#f6e0d4", kleur2: "#e0bca4" },
    { tint: "182,178,214", dekking: 0.32, wijze: "multiply", weer: "mist", kleur: "#d8d6ea", kleur2: "#b2b0c8" },
    { tint: "150,166,160", dekking: 0.36, wijze: "multiply", weer: "mist", kleur: "#d0d8d4", kleur2: "#a8b4b0" },
    { tint: "156,164,196", dekking: 0.38, wijze: "multiply", weer: "sneeuw", kleur: "#d2d6e6", kleur2: "#acb0c4" }
  ];

  function themaVan(hs) {
    return THEMA[Math.max(0, Math.min(THEMA.length - 1, hs || 0))];
  }
  function themaNu() {
    return themaVan(MISSIES[T.mi] ? MISSIES[T.mi].hoofdstuk : 0);
  }

  // ---------------------------------------------------------------- sfeer per hoofdstuk
  // Elk hoofdstuk klinkt anders (eigen deuntje plus een eigen achtergrondlaag). De
  // sfeer komt uit geluid.js; zonder geluid is er een rustige terugval, zodat de naam
  // in de HUD ook op de spelpagina zonder geluid klopt.
  var SFEREN_TERUGVAL = ["Warme namiddag", "Vochtig moeras", "Donker dennenbos", "Holle stilte", "Zomerweide", "Kabbelende beek"];
  function sfeerVan(hs) {
    if (GELUID && GELUID.sfeerVoor) return GELUID.sfeerVoor(hs || 0);
    var i = Math.abs(Math.floor(hs || 0)) % SFEREN_TERUGVAL.length;
    return { naam: SFEREN_TERUGVAL[i], achtergrond: "vogels" };
  }
  function sfeerNu() { return sfeerVan(MISSIES[T.mi] ? MISSIES[T.mi].hoofdstuk : 0); }
  // Wat je aan een sfeer hoort, in gewone woorden.
  var SFEER_GELUID = { vogels: "je hoort vogels fluiten", water: "je hoort water klotsen",
    wind: "je hoort de wind door de bomen", stil: "het is er heel stil",
    krekels: "je hoort krekels tjirpen", beek: "je hoort een beek kabbelen" };
  function sfeerGeluid(sfeer) {
    if (!sfeer) return "";
    return SFEER_GELUID[sfeer.achtergrond] || "";
  }

  // ---------------------------------------------------------------- ondergrond
  // Waar Tammi loopt, klinkt de grond anders. De ondergrond volgt uit de wereld: een
  // besneeuwd hoofdstuk is sneeuw, anders wisselen de zes gronden elkaar af. Zo hoort
  // je aan haar voetstappen én zie je in de HUD op welke grond ze loopt.
  var ONDERGRONDEN = ["mos", "zand", "steen", "water", "bladeren", "sneeuw"];
  var ONDERGROND_KLEUR = {
    mos: "rgba(70,110,50,0.75)", zand: "rgba(210,190,140,0.85)", steen: "rgba(150,150,150,0.8)",
    water: "rgba(90,140,200,0.7)", sneeuw: "rgba(235,240,250,0.9)", bladeren: "rgba(150,110,60,0.75)"
  };
  function ondergrondKleur(og) { return ONDERGROND_KLEUR[og] || ONDERGROND_KLEUR.mos; }
  function ondergrondVan(hs) {
    if (winterNu() || themaVan(hs).weer === "sneeuw") return "sneeuw";
    return ONDERGRONDEN[Math.abs(Math.floor(hs || 0)) % ONDERGRONDEN.length];
  }
  function ondergrondNu() {
    if (T.ondergrond) return T.ondergrond;
    return ondergrondVan(MISSIES[T.mi] ? MISSIES[T.mi].hoofdstuk : 0);
  }

  // ---------------------------------------------------------------- dag-weer (ronde 2)
  // Het weer van vandaag hangt af van de dagnummer; het is een laag bovenop het
  // vaste thema van het hoofdstuk.
  function dagWeerNu() {
    if (!REGELS || !REGELS.dagWeer) return "droog";
    return REGELS.dagWeer(REGELS.dagNummer(Date.now()));
  }

  // ---------------------------------------------------------------- seizoenen en modi (ronde 4)
  // De seizoensmodi hangen aan de datum (via extra.js) en aan de instellingen.
  function feestNu() {
    return !!(window.TammiInst && (window.TammiInst.isTammiVerjaardag && window.TammiInst.isTammiVerjaardag()
      || window.TammiInst.isVerjaardag && window.TammiInst.isVerjaardag()));
  }
  function winterNu() { return !!(window.TammiExtra && window.TammiExtra.isDecember && window.TammiExtra.isDecember()); }
  function zomerkampNu() { return !!(window.TammiExtra && window.TammiExtra.isZomerkamp && window.TammiExtra.isZomerkamp()); }
  function paastijdNu() { return !!(window.TammiExtra && window.TammiExtra.isPaastijd && window.TammiExtra.isPaastijd()); }
  function bladerjachtNu() { return !!(window.TammiExtra && window.TammiExtra.isBladerjacht && window.TammiExtra.isBladerjacht()); }
  function rustigModus() { return !!(window.TammiInst && window.TammiInst.rustigSpelen && window.TammiInst.rustigSpelen()); }
  function donkerModus() { return !!(window.TammiInst && window.TammiInst.donkerSpel && window.TammiInst.donkerSpel()); }
  function bosgeluidAan() { return !!(window.TammiInst && window.TammiInst.bosgeluid && window.TammiInst.bosgeluid()); }
  // Is de eindbaas bereikbaar? Pas als alle missies gehaald zijn en hij nog niet verslagen is.
  function eindbaasToegankelijk() {
    if (!VOORTGANG || !VOORTGANG.eindbaas) return false;
    return hoogsteGehaald() >= MISSIES.length - 1 && !VOORTGANG.eindbaas();
  }
  function paaseiKans(i) {
    // In ongeveer één op de vijf missies ligt er een verstopt ei.
    var re = rnd(1000 + i * 191);
    return re() < 1 / 5;
  }

  // ---------------------------------------------------------------- diep-bos-zone
  function inDiep(x, y) {
    var z = T.diep;
    if (!z) return false;
    var dx = x - z.x, dy = y - z.y;
    return dx * dx + dy * dy <= z.r * z.r;
  }
  function isLabyrint() {
    return !!(MISSIES[T.mi] && MISSIES[T.mi].labyrint);
  }
  // Staat er een muur (haag) op dit punt?
  function muurVrij(x, y) {
    for (var i = 0; i < T.muren.length; i++) {
      var m = T.muren[i];
      if (x > m.x && x < m.x + m.b && y > m.y && y < m.y + m.h) return false;
    }
    return true;
  }
  // Zwaar terrein vertraagt Tammi, behalve met het zwemvest in haar zak.
  function zwaarNu() {
    return T.zwaarTerrein && !((T.voorraad && (T.voorraad.zwemvest | 0) > 0));
  }
  // Sterren en beste score per missie komen van de schil.
  function sterrenVan(i) {
    if (!VOORTGANG || !VOORTGANG.sterrenVan) return 0;
    return VOORTGANG.sterrenVan(i) | 0;
  }
  function besteScoreVan(i) {
    if (!VOORTGANG || !VOORTGANG.besteScoreVan) return 0;
    return VOORTGANG.besteScoreVan(i) | 0;
  }
  function sterrenVoor(missie, rest) {
    if (!VOORTGANG || !VOORTGANG.sterren) return 0;
    var basis = VOORTGANG.sterren(missie, rest) | 0;
    // Dialoogbonus 'verken': +1 ster, maar nooit meer dan 3
    return Math.min(3, basis + (T.dialoogSterBonus | 0));
  }
  function sterrenTotaal() {
    if (!VOORTGANG || !VOORTGANG.sterrenTotaal) return 0;
    return VOORTGANG.sterrenTotaal() | 0;
  }

  // ---------------------------------------------------------------- toestand
  var T = {
    stand: "start",        // start (menu) | missies (menu) | spelen | gehaald | afgelopen
    mi: 0,                 // welke missie
    wereld: { b: 0, h: 0 },
    bodem: null,
    decor: [],
    schatten: [],
    tammi: { x: 0, y: 0, hoek: 0, kijk: 1, loop: 0, vaart: 0, snuffel: false, graaf: 0 },
    gedaan: 0,
    gekozen: 0,             // welke missie op het startscherm gekozen is
    cursor: 0,              // welke tegel in het menu onder de hand ligt
    kiesHoofdstuk: 0,       // welk hoofdstuk op het missiescherm open staat
    tijd: 0,
    score: 0,
    totaal: 0,
    vonken: [],
    kluiten: [],
    sporen: [],
    cam: { x: 0, y: 0 },
    moten: [],
    lagen: [],
    meisje: null,          // Mayra, als ze in deze missie meeloopt
    hint: 0,               // seconden dat Mayra de weg wijst
    schud: 0,
    tint: 0,               // knippertijd na een vondst
    voorraad: {},          // de spullen die je voor deze missie in je zak hebt
    kaars: 0,              // seconden dat alle schatten oplichten
    schop: 0,              // seconden dat graven dubbel zo snel gaat
    melding: "",           // kort berichtje onderin beeld
    meldingTijd: 0,
    verdient: 0,           // munten die deze missie opleverde
    dag: false,            // is dit de dagelijkse missie?
    gepauzeerd: false,
    bewaard: null,         // een missie die nog bezig was
    zwaarTerrein: false,   // laatste 5 missies van elk hoofdstuk zijn zwaarder
    bezoeker: null,        // zeldzaam gastpersonage (Sven, Boris of de Oude Uil)
    wind: { richting: 0, timer: 180 },  // wisselende wind (elke 3 minuten)
    grot: null,            // geheime grot tegel (elke 10e missie)
    grotOpen: false,       // grot al geopend deze missie
    ruine: null,           // vergeten ruïne (elke 30e missie)
    ruineOpen: false,      // ruïne al geopend deze missie
    munt: null,            // geheime munt (zeldzaam, ~1 op 12 missies)
    eikel: null,           // mysterieuze eikel (zeldzaam, ~1 op 15 missies)
    vlinders: [],          // vlinders in deze missie (~1 op 8 missies)
    kaartOpen: false,      // de vergrote kaart staat open tijdens het spelen
    // De vijf overzichten (v4.4): bladzijden en de brief die je leest.
    momentPagina: 0,
    dierenPagina: 0,
    briefLees: null,
    eikelSterBonus: 0,     // +1 ster als je de eikel opraapte
    dialoogActief: false,  // dialoogkeuze bij elke 50e missie (missies 50, 100, ...)
    dialoogKeuze: null,    // 'snel' of 'verken'
    dialoogSterBonus: 0,   // extra ster door dialoogkeuze 'verken'
    oorkonde: null,        // oorkonde popup na hoofdstuk-voltooiing
    intro: null,           // tussenfilmpje popup (wacht op tik)
    briefPopup: null,      // geheime brief popup
    dagboekTab: 0,         // 0=dagboek, 1=avontuurlogboek
    menuScroll: 0,         // scroll-offset (px) van de hoofdstukkenlijst
    menuSleep: null,       // touch-sleep voor scrollen
    menuTik: null,         // rij die op pointerup geopend wordt (tik, geen veeg)
    meerCursor: 0,         // welke rij op het 'Meer'-scherm onder de hand ligt
    medaillePagina: 0,     // welke bladzijde van de medaillemuur je bekijkt
    // --- ronde 2: spelmechanieken ---
    dagWeer: "droog",      // het weer van vandaag (laag over het thema-again)
    honger: 0,             // 0 (vol) tot 100 (rammelend)
    bessen: [],            // bessenstruiken die de honger laten zakken
    diep: null,            // diep-bos-zone { x, y, r }
    das: null,             // rookbom-tegenstander (donkere das)
    rook: 0,               // seconden dat het zicht door rook belemmerd is
    bel: null,             // regenboogbel { x, y, op }
    dubbelTimer: 0,        // seconden dubbele punten per schat
    muren: [],             // labyrint-hagen (blokken)
    bladeren: [],          // dwarrelende bladeren (herfst)
    pluisjes: [],          // zwevende zaadpluisjes (zomer)
    kevers: [],            // kevers op de grond
    vogel: null,           // een overvliegende vogel
    // --- ronde 3: verhaal en beloningen ---
    verhaalWacht: [],      // wachtrij met verhaal- en keuzepopups na een missie
    hoofdstukEinde: null,  // afsluitend scherm na de laatste missie van een hoofdstuk
    reeksTrofee: 0,        // mijlpaal in de dagreeks die gevierd wordt
    bewaardKort: 0,        // seconden dat de "bewaard"-stand in de HUD te zien is
    certBoodschap: "",     // korte melding op het certificaat-scherm
    // --- ronde 4: nieuwe modi, seizoenen en de eindbaas ---
    rustig: false,         // rustige modus: de klok loopt mee maar de missie gaat nooit af
    donker: false,         // donkere modus: donkere wereld met een lichtcirkel rond Tammi
    feest: false,          // verjaardagsmodus actief (slingers, taart, feestmuts)
    winter: false,         // winterevenement (december): sneeuw, kerstboom, sneeuwpop
    zomerkamp: false,      // zomerkamp (juni/juli/augustus): kampvuur en tent
    paastijd: false,       // paaseieren liggen in het bos
    bladerjacht: false,    // extra bladeren in het najaar
    eieren: [],            // de verstopt liggende eieren in deze missie
    bladerenGevangen: 0,   // hoeveel extra bladeren je deze missie al ving
    bladBonus: false,      // of de bonus van vijftien bladeren al gegeven is
    taart: null,           // de verjaardagstaart in de wereld
    kerstboom: null,       // de kerstboom bij missies
    sneeuwpop: null,       // de sneeuwpop die je kunt aantikken
    kampvuur: null,        // het kampvuur van het zomerkamp
    tent: null,            // de tent van het zomerkamp
    eindbaasActief: false, // je speelt de eindbaasmissie tegen de schaduwwolf
    eindbaasWin: false,    // de eindbaas verslagen
    eindbaasGeklikt: 0,    // tijd die de schaduwwolf al zichtbaar is
    // --- ronde 6: je eigen plek ---
    boekOpen: null,        // het boek dat op de boekenplank open ligt
    // --- v5.2.0: vijf doorlopende verhaallijnen ---
    verhaalOpen: null,     // welk doorlopend verhaal je in het scherm hebt opengeklapt (null = de lijst)
    verhaalLees: null,     // het stuk dat je nu leest { id, seiz, titel, scenes, i, afloopToe }
    keuzeDecor: null,      // het hondje Dolf in de wereld, als de afloop 'vriend' is
    // --- v5.3.0: de laatste vijf verhalen ---
    verhaalScroll: 0,      // scroll-offset (px) van de verhalenlijst
    verhaalSleep: null,    // touch-sleep voor het scrollen van de verhalenlijst
    verhaalTik: null,      // rij die op pointerup geopend wordt (tik, geen veeg)
    dierNaamInvoer: null,  // { tekst } tijdens het geven van een naam aan je dier
    // --- ronde 7: stenen, sterrenhemel en feestdagen ---
    stenenWereld: [],      // de stenen die nu in de wereld liggen
    steenKras: null,       // welke steen je in de krasproef hebt (of null)
    krasStreken: [],       // de streken die je in de krasproef al hebt getrokken
    sterVoortgang: {},     // per sterrenbeeld hoeveel sterren je al aanraakte
    sterActief: null,      // welk sterrenbeeld je nu volgt
    sterToon: null,        // welk gevonden sterrenbeeld je uitleg toont
    dagAan: null,          // de aanbieding van vandaag (gevuld bij tekenen)
    feestPlek: null,       // de plek van het feestteken in de wereld
    // --- ronde 8: geluid en het geheugen van het bos ---
    ondergrond: "",        // de grond onder Tammi's poten (mos, zand, steen, water, sneeuw, bladeren)
    stapTeller: 0,         // afstand sinds de vorige voetstap
    voetsporen: [],        // de pootafdrukken die Tammi achterlaat
    geheugenDecor: null,   // een decorstuk dat uit een keuze volgt (de vos of de eekhoorn)
    // --- ronde 9: de personages met een eigen stem ---
    ballon: null,          // de tekstballon die nu te zien is { naam, tekst, tijd }
    meeloper: null,        // wie er naast Tammi meeloopt (de boswachter)
    meeloperTijd: 0,       // hoe lang de meeloper nog meegaat (seconden)
    knikker: null,         // Boris' glimmende knikker (zeldzaam, bij de beek)
    // --- ronde 12: vijf dieren met een eigen leven (v4.5) ---
    haas: null,            // de haas op zijn vaste plek bij het zandhoopje
    specht: null,          // de specht die tikt voor je hem ziet
    vos: null,             // het vossenjong dat je op afstand volgt
    reiger: null,          // de reiger die stil bij het water op een vis wacht
    eenden: null,          // het eendenfamilie dat het pad oversteekt
    stil: 0,               // seconden dat Tammi stil blijft staan (voor de reiger)
    // --- de vijf natuurverschijnselen (v4.6) ---
    beek: null,            // de beek { nieuw, oud, nieuwPad }
    beekKabbelTijd: 0,     // wachttijd tot het volgende gekabbel van de beek
    mosStenen: [],         // de stenen langs de beek met groeiend mos (per steen een stap)
    heksenkring: null,     // de kring paddenstoelen in het mos (of null)
    nesten: [],            // de nestjes in de bomen (jongen groeien in de lente)
    sven: null,            // Sven de eekhoorn die bij regen onder een blad schuilt
    bewonerCursor: 0,      // welke bewoner in het bewoners-overzicht onder de hand ligt
    // --- ronde 10: de verzamelingen krijgen diepte (v4.2) ---
    infoKaart: null,       // het uitlegkaartje dat open staat { titel, tekst, kleur, soort, naam }
    verenWereld: [],       // veren die nu in de wereld liggen
    muntenWereld: [],      // oude munten die nu in de wereld liggen
    // --- ronde 11: het bos dat zich herinnert (v4.3) ---
    bosbomen: [],          // de bomen die je eerder in DEZE missie plantte (met groeistadium)
    route: [],             // de gelopen route van deze missie (voor de volgende keer)
    oudeRoute: [],         // je route van een vorige keer, vervaagd getekend
    gastenboekOpen: false, // het gastenboek bij de hut staat open
    herinnerCursor: 0,     // welke regel in het gastenboek onder de hand ligt
    oudeEik: null,         // de vaste plek van de oude eik (met de plankjes)
    hut: null,             // de vaste plek van de hut (met het gastenboek)
    standbeeldPlek: null,  // de plek van het standbeeld, als het er staat
    // --- de zes sfeerdetails (v4.7) ---
    wasRegen: false,       // regende het in de vorige tel? (om het afschudden te merken)
    buiVoorbij: false,     // is de bui van deze missie inmiddels opgehouden?
    buiDuur: 0,            // na hoeveel seconden houdt de bui op (0 = blijft regenen)
    schudWater: 0,         // seconden dat Tammi het water van zich af schudt
    waterDruppels: [],     // de druppels die bij het afschudden wegvliegen
    hijg: 0,               // seconden dat Tammi nog staat te hijgen
    hijgTikker: 0,         // wachttijd tot het volgende puffende hijgje
    plas: null,            // de plas in het bos { x, y, r }
    drijfBladeren: [],     // bladeren die op de beek en de plas meedrijven
    muggen: [],            // de muggenwolkjes boven de plas
    mugLeven: 0,           // hoe lang de muggenwolkjes nog dansen
    mugTikker: 0,          // wachttijd tot een nieuw wolkje boven de plas
    adem: [],              // de ademwolkjes die bij elke stap uit het bekje komen
    hutvuur: null,         // het kleine vuurtje bij de hut
    vuurKnetterTijd: 0,    // wachttijd tot het volgende geknetter van een vuur
    uurOverride: null,     // voor de proef/screenshots: doe alsof het dit uur is
    // --- de zes nieuwe sfeerdetails (v4.8) ---
    bloemen: [],           // de plekken van de bloemen in deze missie (voor de bijen)
    vlinderNeus: null,     // de vlinder die op Tammi's neus of oor zit (of null)
    vlinderTikker: 0,      // wachttijd tot een nieuwe vlinder durft te landen
    bijen: [],             // de bijen die van bloem naar bloem vliegen
    bijZoomTijd: 0,        // wachttijd tot het volgende gezoem
    bladDruppels: [],      // de druppels die na de bui van de bladeren vallen
    bladDruppelTijd: 0,    // wachttijd tot het volgende tikken van een druppel
    naBuiTijd: -1,         // seconden sinds de bui ophield (-1 = nog geen bui voorbij)
    flinkeBui: false,      // was de bui flink genoeg voor een regenboog?
    modderSporen: [],      // de moddersporen die Tammi achterlaat
    modderTeller: 0,       // afstand sinds het vorige modderspoor
    natteGrond: false,     // is de grond onder Tammi nat (na regen of bij het water)?
    sneeuwLaag: 0,         // de dikte van de sneeuwlaag op de grond en de takken (0..1)
    sneeuwSmeltTijd: 0,    // wachttijd tot het volgende smeltdruppeltje
    sneeuwSmeltDruppels: [], // de druppels die bij het smelten vallen
    regenboog: null,       // de regenboog na een flinke bui { leven, ... }
    regenboogTijd: 0,      // hoe lang de regenboog nog te zien is
    regenboogGedaan: false // is de regenboog van deze bui al geweest?
  };

  var toetsen = {};
  // Onthouden hoe lang de vorige missie duurde, zodat Tammi aan het begin van de
  // volgende missie weet of ze even moet hijgen (na een lange of snelle missie).
  var laatsteMissieGebruikt = -1;
  var laatsteMissieTotaal = 0;
  var HIJG_DUUR = 3.4;         // seconden dat Tammi staat te hijgen
  var SCHUD_DUUR = 0.9;        // seconden dat Tammi het water van zich af schudt
  // Een missie die nog bezig was (door de schil bewaard), zodat je verder kunt.
  if (VOORTGANG && VOORTGANG.bezig) T.bewaard = VOORTGANG.bezig();
  // Met de pijltjes schuif je in het menu van tegel naar tegel.
  function menuStap(n) {
    var a = T.stand === "missies" ? PER_HOOFDSTUK : HOOFDSTUKKEN.length;
    T.cursor = Math.max(0, Math.min(a - 1, T.cursor + n));
    // Houd de cursor in het zichtbare venster van de scrollende lijst.
    if (T.stand === "start") {
      var rij = menuRijHoogte(), venster = menuRijOnder() - menuRijBoven();
      var top = T.cursor * rij, bodem = top + rij;
      var scroll = T.menuScroll || 0;
      if (top < scroll) T.menuScroll = top;
      else if (bodem > scroll + venster) T.menuScroll = Math.min(menuScrollMax(), bodem - venster);
    }
  }
  document.addEventListener("keydown", function (e) {
    var k = e.key.toLowerCase();
    toetsen[k] = true;
    // Een uitlegkaartje staat open: Escape of Enter sluit het.
    if (T.infoKaart) {
      if (k === "escape" || k === "backspace" || k === "enter" || e.key === " ") { T.infoKaart = null; return; }
    }
    if (T.stand === "start") {
      if (k === "arrowleft" || k === "a") { menuStap(-1); return; }
      if (k === "arrowright" || k === "d") { menuStap(1); return; }
      if (k === "arrowup" || k === "w") { menuStap(-1); return; }
      if (k === "arrowdown" || k === "s") { menuStap(1); return; }
    }
    if (T.stand === "missies") {
      if (k === "arrowleft" || k === "a") { menuStap(-1); return; }
      if (k === "arrowright" || k === "d") { menuStap(1); return; }
      if (k === "arrowup" || k === "w") { menuStap(-5); return; }
      if (k === "arrowdown" || k === "s") { menuStap(5); return; }
      if (k === "[" || k === ",") { gaHoofdstuk(-1); return; }
      if (k === "]" || k === ".") { gaHoofdstuk(1); return; }
      if (k === "escape" || k === "backspace") { T.stand = "start"; return; }
    }
    if (T.stand === "medailles") {
      if (k === "escape" || k === "backspace") { T.stand = "start"; return; }
      if (k === "arrowleft" || k === "a") { T.medaillePagina = Math.max(0, T.medaillePagina - 1); return; }
      if (k === "arrowright" || k === "d") { T.medaillePagina = Math.min(medaillePaginas() - 1, T.medaillePagina + 1); return; }
      if (k === "enter" || e.key === " ") { zoekSterren(); return; }
    }
    if (T.stand === "kast") {
      if (k === "escape" || k === "backspace") { T.stand = "start"; return; }
    }
    if (T.stand === "stats") {
      if (k === "escape" || k === "backspace") { T.stand = "start"; return; }
    }
    if (T.stand === "meer") {
      var mrij = meerKnoppen().length;
      if (k === "escape" || k === "backspace") { T.stand = "start"; return; }
      if (k === "arrowup" || k === "w") { T.meerCursor = Math.max(0, T.meerCursor - 1); return; }
      if (k === "arrowdown" || k === "s") { T.meerCursor = Math.min(mrij - 1, T.meerCursor + 1); return; }
      if (k === "enter" || e.key === " ") { T.stand = meerKnoppen()[T.meerCursor].stand; return; }
    }
    if (T.stand === "dagboek") {
      if (k === "escape" || k === "backspace") { T.stand = "start"; return; }
    }
    if (T.stand === "schattenboek") {
      if (k === "escape" || k === "backspace") { T.stand = "stats"; return; }
    }
    if (T.stand === "kaart" || T.stand === "sterrenkaart" || T.stand === "agenda" || T.stand === "bieb") {
      // Een gedicht staat open: Escape sluit eerst het gedicht.
      if (T.stand === "bieb" && T.gedichtLees != null && (k === "escape" || k === "backspace" || k === "enter" || e.key === " ")) { T.gedichtLees = null; return; }
      if (k === "escape" || k === "backspace") { T.stand = "start"; return; }
    }
    if (T.stand === "fossielen" || T.stand === "vlinders") {
      if (k === "escape" || k === "backspace") { T.stand = "stats"; return; }
    }
    if (T.stand === "oudekaart" || T.stand === "eikels" || T.stand === "veren" || T.stand === "munten") {
      if (k === "escape" || k === "backspace") { T.stand = "start"; return; }
    }
    if (T.stand === "records" || T.stand === "certificaat") {
      if (k === "escape" || k === "backspace") { T.stand = "stats"; return; }
      if (T.stand === "certificaat" && (k === "enter" || e.key === " ")) { bewaarCertificaat(); return; }
    }
    if (T.stand === "thuis" || T.stand === "tuin" || T.stand === "kleurplaten" || T.stand === "trofeeen") {
      if (T.stand === "thuis" && T.ladenOpen && (k === "escape" || k === "backspace")) { T.ladenOpen = false; T.laOpen = -1; return; }
      if (k === "escape" || k === "backspace") { T.stand = "start"; return; }
    }
    if (T.stand === "inrichten") {
      if (k === "escape" || k === "backspace") { T.stand = "thuis"; return; }
    }
    if (T.stand === "kalender") {
      if (k === "escape" || k === "backspace") { T.stand = "meer"; return; }
    }
    if (T.stand === "vondstenkaart" || T.stand === "weer") {
      if (k === "escape" || k === "backspace") { T.stand = "start"; return; }
    }
    if (T.stand === "stenen") {
      if (T.steenKras && (k === "escape" || k === "backspace" || k === "enter" || e.key === " ")) { T.steenKras = null; T.krasStreken = []; return; }
      if (k === "escape" || k === "backspace") { T.stand = "start"; return; }
    }
    if (T.stand === "sterrenhemel") {
      if (k === "escape" || k === "backspace") { T.stand = "start"; return; }
    }
    if (T.stand === "boswinkel") {
      if (k === "escape" || k === "backspace") { T.stand = "kast"; return; }
    }
    if (T.stand === "bewoners") {
      if (k === "escape" || k === "backspace") { T.stand = "start"; return; }
      if (k === "arrowup" || k === "w") { T.bewonerCursor = Math.max(0, T.bewonerCursor - 1); return; }
      if (k === "arrowdown" || k === "s") { T.bewonerCursor = Math.min(bewonerLijst().length - 1, T.bewonerCursor + 1); return; }
      if (k === "enter" || e.key === " ") { var bl = bewonerLijst(); if (bl[T.bewonerCursor]) bewonerTik(bl[T.bewonerCursor].sleutel); return; }
    }
    if (T.stand === "herinneringen") {
      if (k === "escape" || k === "backspace") { T.stand = "meer"; return; }
    }
    if (T.stand === "tijdlijn" || T.stand === "momenten" || T.stand === "dieren" || T.stand === "watmist" || T.stand === "brief") {
      if (T.stand === "brief" && T.briefLees !== null && T.briefLees !== undefined) {
        if (k === "escape" || k === "backspace" || k === "enter" || e.key === " ") { T.briefLees = null; return; }
        return;
      }
      if (k === "escape" || k === "backspace") { T.stand = "meer"; return; }
      if (T.stand === "momenten") {
        if (k === "arrowleft" || k === "a") { T.momentPagina = Math.max(0, (T.momentPagina | 0) - 1); return; }
        if (k === "arrowright" || k === "d") { T.momentPagina = Math.min(momentPaginas() - 1, (T.momentPagina | 0) + 1); return; }
      }
      if (T.stand === "dieren") {
        if (k === "arrowleft" || k === "a") { T.dierenPagina = Math.max(0, (T.dierenPagina | 0) - 1); return; }
        if (k === "arrowright" || k === "d") { T.dierenPagina = Math.min(dierenPaginas() - 1, (T.dierenPagina | 0) + 1); return; }
      }
    }
    if (T.stand === "spelen" && T.gastenboekOpen) {
      if (k === "escape" || k === "backspace") { T.gastenboekOpen = false; return; }
    }
    if (T.stand === "boswacht") {
      if (k === "escape" || k === "backspace") { T.stand = "bewoners"; return; }
    }
    if (T.stand === "boeken") {
      if (T.boekOpen && (k === "escape" || k === "backspace" || k === "enter" || e.key === " ")) { T.boekOpen = null; return; }
      if (k === "escape" || k === "backspace") { T.stand = "start"; return; }
    }
    if (T.stand === "verhalen") {
      // Je dier een naam geven: hier tik je de naam op het toetsenbord.
      if (T.dierNaamInvoer) {
        if (k === "enter") { dierNaamKlaar(); return; }
        if (k === "backspace") { T.dierNaamInvoer.tekst = (T.dierNaamInvoer.tekst || "").slice(0, -1); return; }
        if (k === "escape") { T.dierNaamInvoer = null; return; }
        if (e.key && e.key.length === 1 && (T.dierNaamInvoer.tekst || "").length < 12) { T.dierNaamInvoer.tekst = (T.dierNaamInvoer.tekst || "") + e.key; return; }
        return;
      }
      if (T.verhaalLees && (k === "escape" || k === "backspace" || k === "enter" || e.key === " ")) { T.verhaalLees = null; return; }
      if (T.verhaalLees) {
        if (k === "arrowleft" || k === "arrowright" || k === "arrowdown") { verhaalLeesVooruit(T.verhaalLees); return; }
        return;
      }
      if (T.verhaalOpen != null && (k === "escape" || k === "backspace")) { T.verhaalOpen = null; return; }
      if (k === "escape" || k === "backspace") { T.stand = "meer"; return; }
    }
    if (T.stand === "intro") {
      if (k === "escape" || k === "backspace" || k === "enter" || e.key === " ") { T.stand = "missies"; return; }
    }
    if (T.stand === "training") {
      if (k === "escape" || k === "backspace") { T.stand = "start"; return; }
      if (k >= "1" && k <= "7") { trainingTik(parseInt(k, 10) - 1); return; }
    }
    if (T.stand === "spelen" && (k === "1" || k === "2" || k === "3")) {
      // Met 1, 2 en 3 gebruik je de spullen die je bij je hebt.
      var knopjes = spulKnoppen();
      var nummer = parseInt(k, 10) - 1;
      if (knopjes[nummer]) { gebruikSpul(knopjes[nummer].naam); return; }
    }
    if (T.stand === "spelen" && k === "m") { T.kaartOpen = !T.kaartOpen; return; }
    if (e.key === " " || e.key === "Enter") {
      if (T.stand === "start") { openHoofdstuk(T.cursor); return; }
      if (T.stand === "missies") { kiesMissie(T.cursor); return; }
      if (T.stand === "gehaald") volgende();
    }
  });
  document.addEventListener("keyup", function (e) { toetsen[e.key.toLowerCase()] = false; });

  // ---------------------------------------------------------------- de kast
  // Munten, vachten en spullen. De gegevens staan in winkel.js, de schil bewaart
  // wat je hebt, en hier wordt het getekend en gebruikt.
  var WINKEL = window.TammiWinkel || null;
  function muntenVan() { return (VOORTGANG && VOORTGANG.munten) ? VOORTGANG.munten() | 0 : 0; }
  function vachtNaam() { return (VOORTGANG && VOORTGANG.vacht) ? VOORTGANG.vacht() : "wild"; }
  function vachtLijst() { return (VOORTGANG && VOORTGANG.vachten) ? VOORTGANG.vachten() : ["wild"]; }
  function voorraadVan() { return (VOORTGANG && VOORTGANG.voorraad) ? VOORTGANG.voorraad() : {}; }
  function spullenLijst() { return WINKEL ? WINKEL.SPULLEN : []; }
  // De eigenschappen van de vachten en de niveaus van de spullen. De vacht die je
  // draagt bepaalt het effect (zie winkel.js); de spullen in je zak werken op hun
  // niveau mee. Alles komt uit één plek, zodat wat de winkel belooft ook gebeurt.
  function vachtIs(naam) { return vachtNaam() === naam; }
  function heeftSpul(naam) { return !!T.voorraad && (T.voorraad[naam] | 0) > 0; }
  function spulNiveauVan(naam) {
    return (VOORTGANG && VOORTGANG.spulNiveau) ? VOORTGANG.spulNiveau(naam) : 1;
  }
  // De waarde van het effect van een spul op zijn huidige niveau.
  function spulWaardeVan(naam) {
    var niv = spulNiveauVan(naam);
    return (WINKEL && WINKEL.spulWaarde) ? WINKEL.spulWaarde(naam, niv) : 0;
  }
  // Verborgen vachten (zoals de verjaardagsvacht) worden alleen getoond als de
  // speler ze al heeft; anders verschijnen ze niet in de kast.
  function vachtenLijst() {
    if (!WINKEL) return [];
    var heb = vachtLijst();
    return WINKEL.VACHTEN.filter(function (v) {
      return !v.verborgen || heb.indexOf(v.naam) >= 0;
    });
  }
  // --- ronde 7: seizoensspullen, bijzonderheden en hun echte effecten ---
  function seizoenVan() {
    return (window.TammiExtra && window.TammiExtra.seizoenNu) ? window.TammiExtra.seizoenNu() : "zomer";
  }
  // v5.1: het licht van dit seizoen (kleur van de lucht en de schaduwen, de zonnehoek).
  // De getallen komen uit extra.js; zonder die tabel valt het terug op de zomer.
  var LICHT_TERUGVAL = {
    naam: "Zomer", uitleg: "hoog en fel licht", zonHoogte: 0.95, schaduwLengte: 0.55,
    schaduwRichting: 0, schaduwSterkte: 0.26, schaduwKleur: [26, 40, 18],
    lucht: [255, 246, 206], luchtSterkte: 0.13, gloed: [255, 236, 168], gloedSterkte: 0.11
  };
  function seizoenLicht() {
    if (window.TammiExtra && window.TammiExtra.seizoenLicht) {
      return window.TammiExtra.seizoenLicht(seizoenHuidig());
    }
    return LICHT_TERUGVAL;
  }
  function rgbaKleur(kleur, a) {
    return "rgba(" + (kleur[0] | 0) + "," + (kleur[1] | 0) + "," + (kleur[2] | 0) + "," + a + ")";
  }
  function heeftSeizoensspul(naam) {
    return !!(VOORTGANG && VOORTGANG.heeftSeizoensspul && VOORTGANG.heeftSeizoensspul(naam));
  }
  // Werkt dit seizoensspul nu? Alleen in zijn eigen seizoen en als je hem hebt.
  function seizoensActief(naam) {
    if (!heeftSeizoensspul(naam)) return false;
    var sp = WINKEL && WINKEL.vindSeizoensspul ? WINKEL.vindSeizoensspul(naam) : null;
    return !!(sp && sp.seizoen === seizoenVan());
  }
  function heeftBijzonderheid(naam) {
    return !!(VOORTGANG && VOORTGANG.heeftBijzonderheid && VOORTGANG.heeftBijzonderheid(naam));
  }
  function feestVandaag() {
    return (window.TammiExtra && window.TammiExtra.feestOpDag) ? window.TammiExtra.feestOpDag(Date.now()) : null;
  }
  function volgendFeest() {
    return (window.TammiExtra && window.TammiExtra.volgendeFeest) ? window.TammiExtra.volgendeFeest(Date.now()) : null;
  }
  // De feestregel voor in het menu: is het vandaag feest, dan de naam; anders een
  // vriendelijke regel met het volgende feest en hoeveel dagen het nog duurt.
  function feestMenuTekst() {
    var vandaag = feestVandaag();
    if (vandaag) return "er is iets te vieren: " + vandaag.naam;
    var vlg = volgendFeest();
    if (vlg) return "nog " + vlg.dagen + (vlg.dagen === 1 ? " dag" : " dagen") + " tot " + vlg.naam;
    return "";
  }
  function dagNummerNu() {
    return (REGELS && REGELS.dagNummer) ? REGELS.dagNummer(Date.now()) : Math.floor(Date.now() / 86400000);
  }

  var vachtCache = {};
  // Een vacht is een gekleurde laag over het bont van Tammi. We maken die laag één
  // keer per vacht en per beeld, en bewaren hem. Vachten met eigen sprites (zoals de
  // verjaardagsvacht) gebruiken een apart beeld in plaats van een kleuroverlay.
  function vachtBeeld(sleutel, naam) {
    var welke = naam || vachtNaam();
    var vacht = WINKEL ? WINKEL.vindVacht(welke) : null;
    // Eigen sprites: de verjaardag-vacht heeft een ander beeld per stand.
    if (vacht && vacht.sprites) {
      var eigenSleutel = vacht.sprites[sleutel === "tammi-snuffel" ? "snuffel"
                        : sleutel === "tammi-front" ? "front" : "loop"];
      if (eigenSleutel && BEELDEN[eigenSleutel]) return BEELDEN[eigenSleutel];
    }
    var bron = BEELDEN[sleutel];
    if (!WINKEL || !bron) return bron;
    if (!vacht || !vacht.sterkte) return bron;
    var id = welke + "|" + sleutel;
    if (vachtCache[id]) return vachtCache[id];
    if (!bron.width) return bron;
    var doek2 = document.createElement("canvas");
    doek2.width = bron.width; doek2.height = bron.height;
    var c2 = doek2.getContext("2d");
    c2.drawImage(bron, 0, 0);
    c2.globalCompositeOperation = "source-atop";
    c2.fillStyle = "rgba(" + vacht.kleur + "," + vacht.sterkte + ")";
    c2.fillRect(0, 0, doek2.width, doek2.height);
    vachtCache[id] = doek2;
    return doek2;
  }

  // ---------------------------------------------------------------- de wereld
  // ---------------------------------------------------------------- het bos dat zich herinnert (v4.3)
  // De vaste plekken in het bos waar je dingen terugziet. Ze staan in elke missie
  // op dezelfde plek (een deel van de wereldgrootte), zodat je ze herkent.
  function oudeEikPlek() { var m = MISSIES[T.mi]; return { x: m.b * 0.16, y: m.h * 0.40 }; }
  function hutPlek() { var m = MISSIES[T.mi]; return { x: m.b * 0.84, y: m.h * 0.44 }; }
  function standbeeldPlek() { var m = MISSIES[T.mi]; return { x: m.b * 0.50, y: m.h * 0.34 }; }

  function maakMissie(i) {
    var m = MISSIES[i];
    T.gekozen = i;
    T.mi = i;
    T.wereld = { b: m.b, h: m.h };
    T.schatten = [];
    T.gedaan = 0;
    T.tijd = m.tijd;
    T.vonken = []; T.kluiten = []; T.sporen = [];
    T.tammi.x = m.b / 2; T.tammi.y = m.h / 2;
    T.tammi.hoek = 0; T.tammi.kijk = 1; T.tammi.loop = 0; T.tammi.vaart = 0; T.tammi.graaf = 0;
    T.cam.x = T.tammi.x - DB / 2; T.cam.y = T.tammi.y - DH / 2;
    T.schud = 0; T.tint = 0;
    T.voorraad = voorraadVan();
    T.kaars = 0; T.schop = 0; T.melding = ""; T.meldingTijd = 0;
    T.dag = false; T.gepauzeerd = false;
    // Zwaar terrein: de laatste 5 missies van elk hoofdstuk.
    T.zwaarTerrein = ((T.mi % PER_HOOFDSTUK) >= PER_HOOFDSTUK - 5);
    // Zeldzame gastpersonages: Sven (elke 15 missies), Boris (elke 25), de Oude Uil
    // (bij een baas, maar ALLEEN als het donker is). Elk praat met zijn eigen stem via
    // een tekstballon. De boswachter loopt af en toe mee en vertelt een stukje uit zijn
    // dagboek; Mayra groet je en weet hoe ver je al bent.
    T.bezoeker = null;
    T.ballon = null;
    // v4.9: welk gedicht uit de bieb staat open (null = geen).
    T.gedichtLees = null;
    T.meeloper = null;
    T.meeloperTijd = 0;
    if (T.mi > 0 && (T.mi % 15) === 13) {
      T.bezoeker = { naam: "sven", tijd: 4.5, tekst: personageZin("sven", T.mi) };
    } else if (T.mi > 0 && (T.mi % 25) === 11) {
      T.bezoeker = { naam: "boris", tijd: 4.5, tekst: personageZin("boris", T.mi) };
    } else if (MISSIES[T.mi] && MISSIES[T.mi].baas && isDonker()) {
      T.bezoeker = { naam: "uil", tijd: 5.5, tekst: personageZin("uil", T.mi) };
    }
    if (T.bezoeker) toonBallon(T.bezoeker.naam, T.bezoeker.tekst, T.bezoeker.tijd);
    // De boswachter loopt af en toe mee met zijn schriftje.
    if (!T.bezoeker && T.mi > 3 && (T.mi % 17) === 5) {
      T.meeloper = "boswachter";
      T.meeloperTijd = 10;
      toonBallon("boswachter", wachterVerhaal(), 8);
      if (window.TammiExtra && window.TammiExtra.markeerWachter) window.TammiExtra.markeerWachter("hoofdstuk");
    }
    // Mayra groet je aan het begin (wanneer ze meeloopt) en weet hoe ver je bent.
    if (!T.bezoeker && !T.meeloper && MISSIES[T.mi] && MISSIES[T.mi].mayra) {
      toonBallon("mayra", personageZin("mayra", T.mi), 5);
      if (window.TammiExtra && window.TammiExtra.markeerWachter) window.TammiExtra.markeerWachter("mayra");
    }

    var r = rnd(1000 + i * 977);

    // schatten uit elkaar leggen, niet te dicht bij het startpunt
    var pogingen = 0;
    while (T.schatten.length < m.schatten && pogingen < 4000) {
      pogingen++;
      var x = tussen(r, 120, m.b - 120), y = tussen(r, 120, m.h - 120);
      if (afstand(x, y, m.b / 2, m.h / 2) < 220) continue;
      var bots = false;
      for (var k = 0; k < T.schatten.length; k++) {
        if (afstand(x, y, T.schatten[k].x, T.schatten[k].y) < 300) { bots = true; break; }
      }
      if (bots) continue;
      T.schatten.push({ x: x, y: y, soort: (T.schatten.length % 3), op: false, gat: 0, wiebel: tussen(r, 0, 6), groot: !!m.baas });
    }

    // decor: bomen, stronken, rotsen, varens, paddenstoelen, bloemen en bosjes
    T.decor = [];
    var dicht = Math.round(m.b * m.h / 26000);      // hoeveel klein grut er staat
    function maat(naam, speling) {
      if (!BEELDEN[naam]) return 1;
      return (HOOGTE[naam] / BEELDEN[naam].height) * tussen(r, 1 - speling, 1 + speling);
    }
    for (var b = 0; b < m.bomen; b++) {
      var soortBoom = r() > 0.45 ? "boom-den" : "boom-loof";
      T.decor.push({ t: "boom", x: tussen(r, 70, m.b - 70), y: tussen(r, 70, m.h - 70),
        g: maat(soortBoom, 0.22), spr: BEELDEN[soortBoom] });
    }
    for (var st = 0; st < m.stronken; st++) {
      T.decor.push({ t: "strunk", x: tussen(r, 90, m.b - 90), y: tussen(r, 90, m.h - 90),
        a: tussen(r, -1, 1), g: maat("strunk", 0.2), spr: BEELDEN["strunk"] });
    }
    for (var ro = 0; ro < Math.round(dicht / 6); ro++) {
      T.decor.push({ t: "rots", x: tussen(r, 60, m.b - 60), y: tussen(r, 60, m.h - 60),
        g: maat("rots", 0.3), spr: BEELDEN["rots"] });
    }
    for (var va = 0; va < dicht; va++) {
      T.decor.push({ t: "varen", x: tussen(r, 20, m.b - 20), y: tussen(r, 20, m.h - 20),
        g: maat("varen", 0.25), spr: BEELDEN["varen"] });
    }
    for (var pa = 0; pa < Math.round(dicht / 3); pa++) {
      T.decor.push({ t: "paddestoel", x: tussen(r, 20, m.b - 20), y: tussen(r, 20, m.h - 20),
        g: maat("paddestoel", 0.3), spr: BEELDEN["paddestoel"] });
    }
    for (var bl = 0; bl < Math.round(dicht / 1.5); bl++) {
      T.decor.push({ t: "bloem", x: tussen(r, 20, m.b - 20), y: tussen(r, 20, m.h - 20),
        g: maat("bloem", 0.3), spr: BEELDEN["bloem"] });
    }
    for (var bo = 0; bo < Math.round(dicht / 2.5); bo++) {
      T.decor.push({ t: "bosje", x: tussen(r, 20, m.b - 20), y: tussen(r, 20, m.h - 20),
        g: maat("bosje", 0.25), spr: BEELDEN["bosje"] });
    }
    T.decor.sort(function (a, b2) { return a.y - b2.y; });

    // De plekken van de bloemen: de bijen (v4.8) vliegen van bloem naar bloem, dus
    // we onthouden waar ze staan. Alleen de bloemen van deze missie.
    T.bloemen = [];
    for (var bf = 0; bf < T.decor.length; bf++) {
      if (T.decor[bf].t === "bloem") T.bloemen.push({ x: T.decor[bf].x, y: T.decor[bf].y });
    }

    // stofjes in het licht (in het scherm zelf, dus onafhankelijk van de camera).
    // Per thema: sneeuw dwarrelt langzaam, regen valt snel, mist drijft in grote
    // zachte bollen en gloed stijgt op als vuurvliegjes.
    var thema = themaVan(m.hoofdstuk);
    T.moten = [];
    var aantalMoten = thema.weer === "mist" ? 16 : (thema.weer === "sneeuw" ? 90 : 70);
    for (var mo = 0; mo < aantalMoten; mo++) {
      if (thema.weer === "mist") {
        T.moten.push({ x: tussen(r, -120, DB + 120), y: tussen(r, 0, DH), r: tussen(r, 60, 150),
          vx: tussen(r, 4, 14), vy: tussen(r, -2, 2), a: tussen(r, 0.05, 0.12) });
      } else if (thema.weer === "regen") {
        T.moten.push({ x: tussen(r, 0, DB + 80), y: tussen(r, -DH, DH), r: tussen(r, 0.9, 1.6),
          vx: tussen(r, -70, -40), vy: tussen(r, 420, 620), a: tussen(r, 0.18, 0.42) });
      } else if (thema.weer === "sneeuw") {
        T.moten.push({ x: tussen(r, 0, DB), y: tussen(r, -40, DH), r: tussen(r, 1.2, 3.2),
          vx: tussen(r, -18, -4), vy: tussen(r, 26, 58), a: tussen(r, 0.35, 0.8) });
      } else if (thema.weer === "gloed") {
        T.moten.push({ x: tussen(r, 0, DB), y: tussen(r, 0, DH), r: tussen(r, 1.0, 2.6),
          vx: tussen(r, -8, 8), vy: tussen(r, -26, -8), a: tussen(r, 0.25, 0.65) });
      } else {
        T.moten.push({ x: tussen(r, 0, DB), y: tussen(r, 0, DH), r: tussen(r, 0.7, 1.9),
          vx: tussen(r, -6, 6), vy: tussen(r, -9, -2), a: tussen(r, 0.15, 0.5) });
      }
    }

    T.bodem = maakBodem(i, r);

    // Mayra staat ergens in het bos; kom je bij haar, dan wijst ze de schatten aan.
    T.meisje = null;
    T.hint = 0;
    if (m.mayra) {
      // Mayra begint pal naast Tammi en loopt de hele missie mee.
      T.meisje = { x: T.tammi.x + 62, y: T.tammi.y + 10, gehad: true, praat: 0 };
      T.hint = 9999; // ze wijst altijd de weg
    }

    // Alle sieraden en schatten staan al op volgorde van diepte. Die lijst maken we
    // één keer; elke beeldronde hoeft er dan alleen nog maar doorheen gelopen te worden.
    T.lagen = [];
    for (var d3 = 0; d3 < T.decor.length; d3++) T.lagen.push({ y: T.decor[d3].y, d: T.decor[d3] });
    for (var sc2 = 0; sc2 < T.schatten.length; sc2++) {
      T.lagen.push({ y: T.schatten[sc2].y, schat: T.schatten[sc2] });
    }
    if (T.meisje) T.lagen.push({ y: T.meisje.y, meisje: T.meisje });
    T.lagen.sort(function (a, b4) { return a.y - b4.y; });

    // Wisselende wind: reset bij nieuwe missie (wisselt elke 3 minuten)
    T.wind = { richting: 0, timer: 180 };

    // Geheime grot: in elke 10e missie (index 9, 19, 29, ...)
    T.grot = null;
    T.grotOpen = false;
    if ((i % 10) === 9) {
      var gr2 = rnd(1000 + i * 1337);
      var pog2 = 0;
      while (pog2 < 2000) {
        pog2++;
        var gx = tussen(gr2, 160, m.b - 160);
        var gy = tussen(gr2, 160, m.h - 160);
        if (afstand(gx, gy, m.b / 2, m.h / 2) < 200) continue;
        var gbotst = false;
        for (var gk = 0; gk < T.schatten.length; gk++) {
          if (afstand(gx, gy, T.schatten[gk].x, T.schatten[gk].y) < 180) { gbotst = true; break; }
        }
        if (!gbotst) { T.grot = { x: gx, y: gy }; break; }
      }
      if (T.grot) T.lagen.push({ y: T.grot.y, grot: T.grot });
    }

    // Vergeten ruïne: in elke 30e missie staat er een omgevallen stenen muur.
    T.ruine = null;
    T.ruineOpen = false;
    if (i > 0 && (i % 30) === 29) {
      var rr3 = rnd(1000 + i * 4242);
      var pog3 = 0;
      while (pog3 < 2000) {
        pog3++;
        var rx3 = tussen(rr3, 160, m.b - 160), ry3 = tussen(rr3, 160, m.h - 160);
        if (afstand(rx3, ry3, m.b / 2, m.h / 2) < 220) continue;
        var rb3 = false;
        for (var rk3 = 0; rk3 < T.schatten.length; rk3++) {
          if (afstand(rx3, ry3, T.schatten[rk3].x, T.schatten[rk3].y) < 160) { rb3 = true; break; }
        }
        if (T.grot && afstand(rx3, ry3, T.grot.x, T.grot.y) < 160) rb3 = true;
        if (!rb3) { T.ruine = { x: rx3, y: ry3 }; break; }
      }
      if (T.ruine) T.lagen.push({ y: T.ruine.y, ruine: T.ruine });
    }

    // Geheime munt: zeldzaam (~1 op 12 missies) glimt er een munt in het bos.
    T.munt = null;
    var rm4 = rnd(1000 + i * 707);
    if (i > 0 && rm4() < 1 / 12) {
      var pog4 = 0;
      while (pog4 < 800) {
        pog4++;
        var mx4 = tussen(rm4, 120, m.b - 120), my4 = tussen(rm4, 120, m.h - 120);
        if (afstand(mx4, my4, m.b / 2, m.h / 2) < 200) continue;
        T.munt = { x: mx4, y: my4, op: false }; break;
      }
      if (T.munt) T.lagen.push({ y: T.munt.y, munt: T.munt });
    }

    // Mysterieuze eikel: zeldzaam (~1 op 15 missies). Oprapen geeft een weetje +1 ster.
    T.eikel = null;
    var re5 = rnd(1000 + i * 909);
    if (i > 0 && re5() < 1 / 15) {
      var pog5 = 0;
      while (pog5 < 800) {
        pog5++;
        var ex5 = tussen(re5, 120, m.b - 120), ey5 = tussen(re5, 120, m.h - 120);
        if (afstand(ex5, ey5, m.b / 2, m.h / 2) < 200) continue;
        T.eikel = { x: ex5, y: ey5, op: false }; break;
      }
      if (T.eikel) T.lagen.push({ y: T.eikel.y, eikel: T.eikel });
    }

    // Boris' knikker: zeldzaam (~1 op 14 missies) glimt er iets bij de beek. Alleen
    // zolang je hem nog niet gevonden hebt.
    T.knikker = null;
    var rk7 = rnd(1000 + i * 607);
    var heeftKnik = !!(window.TammiExtra && window.TammiExtra.heeftKnikker && window.TammiExtra.heeftKnikker());
    if (i > 0 && rk7() < 1 / 14 && !heeftKnik) {
      var pog7 = 0;
      while (pog7 < 800) {
        pog7++;
        var kx7 = tussen(rk7, 120, m.b - 120), ky7 = tussen(rk7, 120, m.h - 120);
        if (afstand(kx7, ky7, m.b / 2, m.h / 2) < 200) continue;
        T.knikker = { x: kx7, y: ky7, op: false }; break;
      }
      if (T.knikker) T.lagen.push({ y: T.knikker.y, knikker: T.knikker });
    }

    // Vlinders: zeldzaam (~1 op 8 missies) fladderen er een of twee rond. Elke
    // vlinder vliegt alleen in zijn eigen maanden; buiten dat seizoen zie je hem
    // niet in de wereld. In elk seizoen is er minstens één soort te vinden.
    T.vlinders = [];
    var rv6 = rnd(1000 + i * 313);
    var vlLijst = (window.TammiExtra && window.TammiExtra.VLINDERS) ? window.TammiExtra.VLINDERS : [];
    var maand6 = new Date().getMonth();
    var vlNu = [];
    for (var vq6 = 0; vq6 < vlLijst.length; vq6++) {
      if (!(window.TammiExtra && window.TammiExtra.vlinderVliegt) ||
          window.TammiExtra.vlinderVliegt(vlLijst[vq6], maand6)) vlNu.push(vq6);
    }
    if (i > 0 && rv6() < 1 / 8 && vlNu.length > 0) {
      var aantalVl = 1 + (rv6() < 0.35 ? 1 : 0);
      for (var vv6 = 0; vv6 < aantalVl; vv6++) {
        var soort6 = vlNu[Math.floor(rv6() * vlNu.length) % vlNu.length];
        T.vlinders.push({ x0: tussen(rv6, 160, m.b - 160), y0: tussen(rv6, 160, m.h - 160),
          soort: soort6, fase: tussen(rv6, 0, 6.28), gevangen: false });
      }
    }

    T.kaartOpen = false;
    T.eikelSterBonus = 0;

    // --- ronde 8: de ondergrond onder Tammi's poten en het geheugen van het bos ---
    // De grond volgt uit de wereld (het hoofdstuk en het seizoen).
    T.ondergrond = ondergrondVan(m.hoofdstuk);
    T.stapTeller = 0;
    T.voetsporen = [];
    // Uit een eerder gemaakte keuze kan een dier in het bos wonen. We zetten het
    // decorstuk neer op een vaste plek links van het midden, zodat je het tegenkomt.
    T.geheugenDecor = null;
    (function () {
      var X = window.TammiExtra;
      if (!X || !X.geheugenVos) return;
      var vos = X.geheugenVos ? X.geheugenVos() : null;
      var eek = X.geheugenEekhoorn ? X.geheugenEekhoorn() : null;
      var soort = null, vriend = false;
      if (eek) { soort = "eekhoorn"; vriend = eek === "dankbaar"; }
      else if (vos) { soort = "vos"; vriend = vos === "vriend"; }
      if (soort) {
        // Dicht bij Tammi's startpunt, zodat je het dier meteen tegenkomt.
        T.geheugenDecor = { x: m.b / 2 - tussen(r, 130, 240), y: m.h / 2 + tussen(r, -50, 60),
          soort: soort, vriend: vriend };
        T.lagen.push({ y: T.geheugenDecor.y, geheugen: T.geheugenDecor });
        T.lagen.sort(function (a, b5) { return a.y - b5.y; });
      }
    })();
    // v5.2.0: is het keuzeverhaal afgelopen met de afloop 'vriend', dan woont het
    // hondje Dolf nu ook in het bos. Hij staat aan de andere kant van Tammi.
    T.keuzeDecor = null;
    (function () {
      var X = window.TammiExtra;
      if (!X || !X.keuzeVerhaalCompleet || !X.keuzeVerhaalCompleet()) return;
      var af = X.keuzeVerhaalAfloop ? X.keuzeVerhaalAfloop() : null;
      if (af && af.sleutel === "vriend") {
        T.keuzeDecor = { x: m.b / 2 + tussen(r, 130, 240), y: m.h / 2 + tussen(r, -40, 60) };
        T.lagen.push({ y: T.keuzeDecor.y, keuze: T.keuzeDecor });
        T.lagen.sort(function (a, b6) { return a.y - b6.y; });
      }
    })();

    // Dialoogkeuze: bij elke 50e missie (index 49, 99, 149, ...)
    T.dialoogActief = ((i % 50) === 49);
    T.dialoogKeuze = null;
    T.dialoogSterBonus = 0;
    T.oorkonde = null;
    T.briefPopup = null;
    // Verhaal-/keuzepopups en het hoofdstuk-eindescherm beginnen leeg.
    T.verhaalWacht = [];
    T.hoofdstukEinde = null;
    T.reeksTrofee = 0;

    // --- ronde 2: spelmechanieken ---
    // Wisselend weer per dag (laag bovenop het thema van het hoofdstuk).
    T.dagWeer = dagWeerNu();
    T.honger = 0;
    T.dubbelTimer = 0;
    T.rook = 0;

    // Bessenstruiken: een paar per missie. Opeten laat de honger zakken.
    T.bessen = [];
    var rbess = rnd(1000 + i * 555);
    var aantalBes = 3 + Math.floor(rbess() * 3);
    for (var be = 0; be < aantalBes; be++) {
      var bx2 = tussen(rbess, 140, m.b - 140), by2 = tussen(rbess, 140, m.h - 140);
      if (afstand(bx2, by2, m.b / 2, m.h / 2) < 160) continue;
      T.bessen.push({ x: bx2, y: by2, op: false });
    }

    // Diep-bos-zone: een donkerder deel met dubbel zoveel punten per schat.
    T.diep = null;
    if (m.b > 1400 && m.h > 1000) {
      var rz = rnd(1000 + i * 222);
      T.diep = { x: tussen(rz, m.b * 0.28, m.b * 0.72), y: tussen(rz, m.h * 0.28, m.h * 0.72),
        r: tussen(rz, 210, 330) };
    }

    // Labyrint: bij elke achtste baasmissie een doolhof van hagen.
    T.muren = [];
    if (MISSIES[i].labyrint) maakLabyrint(rnd(1000 + i * 333));

    // Rookbom-tegenstander: in de laatste tien hoofdstukken verschijnt hij soms.
    T.das = null;
    if (m.hoofdstuk >= HOOFDSTUKKEN.length - 10) {
      var rdas = rnd(1000 + i * 777);
      if (rdas() < 0.45) {
        T.das = { x: tussen(rdas, m.b * 0.3, m.b * 0.7), y: tussen(rdas, m.h * 0.3, m.h * 0.7),
          worpen: 0, timer: tussen(rdas, 2.5, 5), richting: rdas() < 0.5 ? 1 : -1 };
      }
    }

    // --- ronde 12: de vijf dieren met een eigen leven (v4.5) ---
    // Ze zitten ELKE missie in het bos, elk op hun eigen plek, zodat je ze leert kennen.
    // Hun "waar" is het hoofdstuk waarin je ze tegenkwam; dat vult het scherm 'Dieren'.
    var dierWaar = HOOFDSTUKKEN[m.hoofdstuk] || "het bos";
    // De haas zit altijd op dezelfde plek: bij een hoopje zand, linksonder in het bos.
    T.haas = { x: Math.round(m.b * 0.30), y: Math.round(m.h * 0.74), hup: 0,
      doelx: null, doely: null, kijk: 1, herkend: false, waar: dierWaar };
    // De specht tikt tegen een stam aan de rand, ver van Tammi's start, zodat je hem
    // hoort voor je hem ziet.
    T.specht = { x: Math.round(m.b * 0.82), y: Math.round(m.h * 0.22), klop: 0.6,
      vlucht: 0, rust: 0, doelx: null, doely: null, herkend: false, waar: dierWaar };
    // Het vossenjong begint op afstand; volgt je rustig en durft na elke keer dichterbij.
    var vosBeginStap = (window.TammiExtra && window.TammiExtra.vosStappen) ? window.TammiExtra.vosStappen() : 0;
    T.vos = { x: Math.round(m.b * 0.16), y: Math.round(m.h * 0.30), staat: "volgt", timer: 0,
      volgTijd: 0, stap: vosBeginStap, durf: 0, herkend: false, waar: dierWaar };
    // De reiger staat heel stil bij het water. We leggen een plas onder hem.
    T.reiger = { x: Math.round(m.b * 0.70), y: Math.round(m.h * 0.80), stil: 0, toe: 0,
      herkend: false, waar: dierWaar };
    // Het eendenfamilie steekt op een vaste plek het pad over, zodra je in de buurt komt.
    (function () {
      var epx = Math.round(m.b * 0.50), epy = Math.round(m.h * 0.42);
      var vanX = epx - 120, naarX = epx + 120;
      var jongen = [];
      for (var je = 0; je < 4; je++) jongen.push({ x: vanX - (je + 1) * 15, y: epy });
      T.eenden = { pad: epy, vanX: vanX, naarX: naarX, kop: { x: vanX, y: epy },
        jongen: jongen, staat: "wacht", herkend: false, waar: dierWaar };
    })();
    T.stil = 0;

    // Regenboogbel: soms hangt er een bel in het bos (twintig seconden dubbele punten).
    T.bel = null;
    var rbel = rnd(1000 + i * 444);
    if (i > 0 && rbel() < 1 / 10) {
      T.bel = { x: tussen(rbel, 160, m.b - 160), y: tussen(rbel, 160, m.h - 160), op: false };
    }

    // Natuur: bladeren, zaadpluisjes, kevers en af en toe een vogel.
    maakNatuur(i);

    // Houd alles buiten de hagen van het doolhof (en Tammi zelf ook).
    if (T.muren.length > 0) {
      var midden = { x: m.b / 2, y: m.h / 2 };
      losVanMuur(midden, 40);
      T.tammi.x = midden.x; T.tammi.y = midden.y;
      for (var sv = 0; sv < T.schatten.length; sv++) losVanMuur(T.schatten[sv], 26);
      for (var bv = 0; bv < T.bessen.length; bv++) losVanMuur(T.bessen[bv], 24);
      if (T.bel) losVanMuur(T.bel, 24);
      if (T.diep) losVanMuur(T.diep, 0);
      if (T.grot) losVanMuur(T.grot, 24);
      if (T.ruine) losVanMuur(T.ruine, 24);
      if (T.munt) losVanMuur(T.munt, 24);
      if (T.eikel) losVanMuur(T.eikel, 24);
      if (T.geheugenDecor) losVanMuur(T.geheugenDecor, 24);
    }

    // --- ronde 4: modi en seizoensobjecten ---
    T.rustig = rustigModus();
    T.donker = donkerModus();
    T.feest = feestNu();
    T.winter = winterNu();
    T.zomerkamp = zomerkampNu();
    T.paastijd = paastijdNu();
    T.bladerjacht = bladerjachtNu();
    T.bladerenGevangen = 0;
    T.bladBonus = false;
    T.eindbaasActief = false;
    T.eindbaasWin = false;
    T.eindbaasGeklikt = 0;
    // Een vrije plek in het bos, niet te dicht bij Tammi, de schatten of het midden.
    function vrijePlek(rr) {
      var poging = 0;
      while (poging < 800) {
        poging++;
        var px = tussen(rr, 150, m.b - 150), py = tussen(rr, 150, m.h - 150);
        if (afstand(px, py, m.b / 2, m.h / 2) < 200) continue;
        var bots = false;
        for (var sb = 0; sb < T.schatten.length; sb++) {
          if (afstand(px, py, T.schatten[sb].x, T.schatten[sb].y) < 170) { bots = true; break; }
        }
        if (!bots) return { x: px, y: py };
      }
      return null;
    }
    // Verjaardagstaart in het bos.
    T.taart = null;
    if (T.feest) {
      var pTaart = vrijePlek(rnd(1000 + i * 611));
      if (pTaart) { T.taart = pTaart; T.lagen.push({ y: pTaart.y, taart: pTaart }); }
    }
    // Winter: een kerstboom en een sneeuwpop die je kunt aantikken.
    T.kerstboom = null; T.sneeuwpop = null;
    if (T.winter) {
      var pBoom = vrijePlek(rnd(1000 + i * 613));
      if (pBoom) { T.kerstboom = pBoom; T.lagen.push({ y: pBoom.y, kerstboom: pBoom }); }
      var pPop = vrijePlek(rnd(1000 + i * 617));
      if (pPop) { T.sneeuwpop = pPop; T.lagen.push({ y: pPop.y, sneeuwpop: pPop }); }
    }
    // Zomerkamp: een kampvuur en een tent.
    T.kampvuur = null; T.tent = null;
    if (T.zomerkamp) {
      var pVu = vrijePlek(rnd(1000 + i * 619));
      if (pVu) { T.kampvuur = pVu; T.lagen.push({ y: pVu.y, kampvuur: pVu }); }
      var pTent = vrijePlek(rnd(1000 + i * 623));
      if (pTent) { T.tent = pTent; T.lagen.push({ y: pTent.y, tent: pTent }); }
    }
    // Paaseieren: in het voorjaar liggen er soms een of twee verstopt.
    T.eieren = [];
    if (T.paastijd && i > 0 && paaseiKans(i)) {
      var re7 = rnd(1000 + i * 809);
      var aantalEi = 1 + (re7() < 0.4 ? 1 : 0);
      for (var ee = 0; ee < aantalEi; ee++) {
        var pEi = vrijePlek(re7);
        if (pEi) T.eieren.push({ x: pEi.x, y: pEi.y, op: false });
      }
    }

    // Stenen (ronde 7): in elke missie liggen drie stenen om te vinden. Ze komen uit
    // de steencollectie: de grot, de beek en de open plek. Loop eroverheen om ze op
    // te rapen; in je stenenverzameling doe je daarna de krasproef.
    T.stenenWereld = [];
    var stenLijst = (window.TammiExtra && window.TammiExtra.STENEN) ? window.TammiExtra.STENEN : [];
    if (stenLijst.length > 0) {
      var rsten = rnd(1000 + i * 977);
      var aantalSten = 3;
      for (var stn = 0; stn < aantalSten; stn++) {
        var pSten = vrijePlek(rsten);
        if (!pSten) continue;
        var naamSten = stenLijst[(i * 3 + stn) % stenLijst.length].naam;
        T.stenenWereld.push({ x: pSten.x, y: pSten.y, naam: naamSten, op: false });
        T.lagen.push({ y: pSten.y, steen: T.stenenWereld[T.stenenWereld.length - 1] });
      }
    }

    // Veren (v4.2): in elke missie dwarrelt een veer van een van de zes vogels naar
    // beneden. Loop eroverheen om hem op te rapen; je ziet meteen van welke vogel.
    T.verenWereld = [];
    var veerLijst = (window.TammiExtra && window.TammiExtra.VEREN) ? window.TammiExtra.VEREN : [];
    if (veerLijst.length > 0 && i > 0) {
      var rveer = rnd(1000 + i * 641);
      var pVeer = vrijePlek(rveer);
      if (pVeer) {
        var naamVeer = veerLijst[Math.floor(rveer() * veerLijst.length) % veerLijst.length].naam;
        T.verenWereld.push({ x: pVeer.x, y: pVeer.y, naam: naamVeer, op: false });
        T.lagen.push({ y: pVeer.y, veer: T.verenWereld[T.verenWereld.length - 1] });
      }
    }

    // Oude munten (v4.2): een munt uit de tijd van de molen, zeldzaam (1 op 9).
    T.muntenWereld = [];
    var muntLijst = (window.TammiExtra && window.TammiExtra.MUNTEN) ? window.TammiExtra.MUNTEN : [];
    var rmunt = rnd(1000 + i * 419);
    if (muntLijst.length > 0 && i > 0 && rmunt() < 1 / 9) {
      var pMunt = vrijePlek(rmunt);
      if (pMunt) {
        var naamMunt = muntLijst[Math.floor(rmunt() * muntLijst.length) % muntLijst.length].naam;
        T.muntenWereld.push({ x: pMunt.x, y: pMunt.y, naam: naamMunt, op: false });
        T.lagen.push({ y: pMunt.y, oudeMunt: T.muntenWereld[T.muntenWereld.length - 1] });
      }
    }

    // Feestteken (ronde 7): is het vandaag een feestdag, dan staat er een teken in
    // de wereld dat je kunt aanraken voor een korte uitleg.
    T.feestPlek = null;
    if (feestVandaag()) {
      var pFeest = vrijePlek(rnd(1000 + i * 733));
      if (pFeest) { T.feestPlek = pFeest; T.lagen.push({ y: pFeest.y, feest: pFeest }); }
    }

    // --- ronde 11: het bos dat zich herinnert (v4.3) ---
    // De bomen die je eerder in DEZE missie plantte: op dezelfde plek, in het
    // groeistadium van vandaag. Ze blijven staan en je ziet ze terug als je er
    // later weer langskomt.
    T.bosbomen = [];
    var dagBonusB = vachtIs("bos") ? 1 : 0;
    var eerderGeplant = (window.TammiExtra && window.TammiExtra.bosbomenVoor) ? window.TammiExtra.bosbomenVoor(i) : [];
    for (var bb = 0; bb < eerderGeplant.length; bb++) {
      var eerderBoom = eerderGeplant[bb];
      var bbx = (eerderBoom.x / 100) * m.b, bby = (eerderBoom.y / 100) * m.h;
      var bstap = (window.TammiExtra && window.TammiExtra.bosboomStap) ? window.TammiExtra.bosboomStap(eerderBoom, Date.now(), dagBonusB) : 0;
      var bobj = { x: bbx, y: bby, stap: bstap, dag: eerderBoom.dag };
      T.bosbomen.push(bobj);
      T.lagen.push({ y: bby, bosboom: bobj });
    }

    // Je oude voetstappen van een vorige keer: vervaagd, op de plek waar je toen liep.
    T.route = [];
    var oudePct = (window.TammiExtra && window.TammiExtra.routeVoor) ? window.TammiExtra.routeVoor(i) : [];
    T.oudeRoute = oudePct.map(function (p) { return { x: (p.x / 100) * m.b, y: (p.y / 100) * m.h }; });

    // Vaste plekken die BLIJVEN: de oude eik met de plankjes, de hut met het
    // gastenboek en (na een grote mijlpaal) het stenen standbeeld van Tammi.
    T.oudeEik = oudeEikPlek();
    T.hut = hutPlek();
    T.standbeeldPlek = null;
    T.lagen.push({ y: T.oudeEik.y + 3, oudeEik: T.oudeEik });
    T.lagen.push({ y: T.hut.y + 3, hut: T.hut });
    // Het kleine vuurtje bij de hut (v4.7): een warme gloed danst eromheen en het
    // knettert zachtjes. De hut heeft altijd een vuurtje bij de deur.
    T.hutvuur = { x: Math.max(40, T.hut.x - 48), y: T.hut.y + 12 };
    T.lagen.push({ y: T.hutvuur.y, kampvuur: T.hutvuur });
    if (window.TammiExtra && window.TammiExtra.standbeeld && window.TammiExtra.standbeeld()) {
      T.standbeeldPlek = standbeeldPlek();
      T.lagen.push({ y: T.standbeeldPlek.y + 3, standbeeld: T.standbeeldPlek });
    }
    T.lagen.sort(function (a, b6) { return a.y - b6.y; });

    // --- v4.6: de vijf natuurverschijnselen in de wereld ---
    // De beek door het bos. Zijn loop hangt af van het weer van de laatste dagen:
    // regent het (net), dan zoekt hij een nieuwe weg; bleef het droog, dan loopt hij
    // weer oud. We bepalen dat uit de echte dagen, zodat de verandering klopt.
    var kabbHist = [];
    for (var kabb_i = 0; kabb_i <= (REGELS && REGELS.BEEK_DROOG ? REGELS.BEEK_DROOG : 3); kabb_i++) {
      kabbHist.push(dagWeerVoor(-kabb_i));
    }
    var beekNieuwNu = (REGELS && REGELS.beekNieuw) ? REGELS.beekNieuw(kabbHist) : false;
    var bkpaden = beekPaden();
    T.beek = { nieuw: beekNieuwNu, oud: bkpaden.oud, nieuwPad: bkpaden.nieuw };
    T.beekKabbelTijd = 0;

    // Mosstenen langs de beek: per steen onthouden we hoe ver het mos is (0..4). Het
    // wordt een stapje dikker elke keer dat je langs de steen komt.
    T.mosStenen = [];
    var mosPlekken = [
      { x: m.b * 0.20, y: m.h * 0.57 },
      { x: m.b * 0.50, y: m.h * 0.705 },
      { x: m.b * 0.80, y: m.h * 0.63 }
    ];
    for (var mos_i = 0; mos_i < mosPlekken.length; mos_i++) {
      var msleutel = "s" + i + "_" + mos_i;
      var mstap = (window.TammiExtra && window.TammiExtra.mosStapVan) ? window.TammiExtra.mosStapVan(msleutel) : 0;
      var mosSteen = { x: mosPlekken[mos_i].x, y: mosPlekken[mos_i].y, sleutel: msleutel, stap: mstap, gezien: false };
      T.mosStenen.push(mosSteen);
      T.lagen.push({ y: mosPlekken[mos_i].y, mossteen: mosSteen });
    }

    // --- v4.7: de zes sfeerdetails ---
    // De plas van het bos. Hij ligt in een open hoek en heeft een eigen wateroppervlak
    // waar bladeren op meedrijven en in de zomer 's avonds muggenwolkjes boven dansen.
    var plasR = Math.max(40, Math.min(92, Math.min(m.b, m.h) * 0.11));
    var plasX = Math.max(plasR + 24, Math.min(m.b - plasR - 24, m.b * 0.30));
    var plasY = Math.max(plasR + 24, Math.min(m.h - plasR - 24, m.h * 0.82));
    T.plas = { x: plasX, y: plasY, r: plasR };

    // Bladeren die op het water meedrijven: een paar op de beek, een paar op de plas.
    // Ze bewegen mee met de stroming en draaien langzaam rond. Alleen op water dus.
    T.drijfBladeren = [];
    var rdb = rnd(1000 + i * 787);
    var aantalDB = 12;
    for (var dbi = 0; dbi < aantalDB; dbi++) {
      var dbSoort = (dbi % 2 === 0) ? "plas" : "beek";
      if (!regelsDrijfOpWater(dbSoort)) dbSoort = "beek";
      T.drijfBladeren.push({
        soort: dbSoort,
        t: rdb(),
        hoek: tussen(rdb, 0, 6.28),
        rothaast: tussen(rdb, 0.25, 0.7) * (rdb() < 0.5 ? -1 : 1),
        maat: tussen(rdb, 4.6, 7.2),
        kleur: kies(rdb, ["#8a5a24", "#a8642a", "#7a4a1e", "#c98a3a"]),
        plasHoek: tussen(rdb, 0, 6.28),
        plasAf: tussen(rdb, 0.18, 0.86)
      });
    }

    // Muggen boven de plas: alleen in de zomer, 's avonds, en alleen bij de plas.
    T.muggen = []; T.mugLeven = 0; T.mugTikker = 0;
    muggenStart();

    // --- v4.9: het jaar rond — elk seizoen zijn eigen uiterlijk en zijn eigen dier ---
    // We bepalen het seizoen één keer en leggen de bijzondere dingen van dit seizoen klaar.
    var seizNt = seizoenHuidig();
    T.bloesems = [];          // lentebloesem die loslaat en dwarrelt
    T.bloesemTikker = 0;
    T.eikelsVal = [];         // herfsteikels die uit de bomen vallen
    T.eikelTikker = 0;
    T.grasFase = tussen(Math.random, 0, 6.28);
    // Het ijs op de plas (winter): de glijstand en de tellers beginnen schoon.
    T.opIjs = false;
    T.ijsslip = 0;
    T.ijsslipHoek = 0;
    T.ijsStapTeller = 0;
    T.ijskraakTeller = 0;
    // Hooibalen op de open plek: alleen in de zomer. Ze liggen op een vrije plek.
    T.hooibalen = [];
    if (seizoenUitzicht("hooi", seizNt)) {
      var rh = rnd(1000 + i * 971);
      var aantalHooi = 2 + (rh() < 0.5 ? 1 : 0);
      for (var hbi = 0; hbi < aantalHooi; hbi++) {
        var pHooi = vrijePlek(rh);
        if (!pHooi) continue;
        T.hooibalen.push({ x: pHooi.x, y: pHooi.y, maat: tussen(rh, 0.9, 1.2), hoek: tussen(rh, -0.25, 0.25) });
        T.lagen.push({ y: pHooi.y, hooibaal: T.hooibalen[T.hooibalen.length - 1] });
      }
    }
    // Het eigen dier van dit seizoen: het staat op een vaste plek en zegt een korte zin
    // als je het aantikt. In de andere seizoenen zie je het niet.
    T.seizoenDier = null;
    var dierNu = (window.TammiExtra && window.TammiExtra.seizoenDier) ? window.TammiExtra.seizoenDier(seizNt) : null;
    if (dierNu) {
      var sdx, sdy;
      if (dierNu.soort === "lam") { sdx = Math.round(m.b * 0.52); sdy = Math.round(m.h * 0.46); }
      else if (dierNu.soort === "libelle") { sdx = Math.round(m.b * 0.30) + 40; sdy = Math.round(m.h * 0.72); }
      else if (dierNu.soort === "egel") { sdx = Math.round(m.b * 0.64); sdy = Math.round(m.h * 0.70); }
      else { sdx = Math.round(m.b * 0.42); sdy = Math.round(m.h * 0.34); }
      T.seizoenDier = { x: sdx, y: sdy, soort: dierNu.soort, naam: dierNu.naam, zin: dierNu.zin,
        fase: 0, herkend: false, waar: dierWaar };
    }

    // De ademwolkjes en het water afschudden beginnen schoon. Regent het, dan houdt
    // de bui na een tijdje op: daarna schudt Tammi het water van zich af.
    T.adem = [];
    T.waterDruppels = [];
    T.schudWater = 0;
    T.buiVoorbij = false;
    T.buiDuur = 0;
    if (regentNu()) {
      var rbu = rnd(1000 + i * 653);
      T.buiDuur = tussen(rbu, 32, 78);
    }
    T.wasRegen = regentNu();
    T.vuurKnetterTijd = 0;

    // --- v4.8: de zes nieuwe sfeerdetails beginnen schoon ---
    // De vlinder, het nadruppelen van de bladeren, de moddersporen, de bijen, de
    // sneeuwlaag en de regenboog. Wat niet van toepassing is blijft leeg.
    T.vlinderNeus = null;
    T.vlinderTikker = tussen(Math.random, 3, 9);
    T.bladDruppels = [];
    T.bladDruppelTijd = 0;
    T.naBuiTijd = -1;
    T.flinkeBui = false;
    T.modderSporen = [];
    T.modderTeller = 0;
    T.natteGrond = false;
    T.sneeuwSmeltDruppels = [];
    T.sneeuwSmeltTijd = 0;
    T.regenboog = null;
    T.regenboogTijd = 0;
    T.regenboogGedaan = false;
    bijenStart();

    // Hijgen: had de vorige missie veel van de tijd gekost (of ging hij juist heel
    // snel), dan staat Tammi aan het begin even buiten adem te hijgen.
    T.hijg = regelsHijgNaMissie(laatsteMissieGebruikt, laatsteMissieTotaal) ? HIJG_DUUR : 0;
    T.hijgTikker = 0;

    // Heksenkring: een kring paddenstoelen in het mos. Alleen op mos, en in het najaar
    // vaker dan in de andere seizoenen.
    T.heksenkring = null;
    var heksenSeizoen = (window.TammiExtra && window.TammiExtra.seizoenNu) ? window.TammiExtra.seizoenNu() : "zomer";
    var rhk = rnd(1000 + i * 761);
    var hkRol = rhk();
    if (regelsHeksenkring(T.ondergrond, heksenSeizoen, hkRol)) {
      var hakl = vrijePlek(rnd(1000 + i * 763)) || { x: m.b * 0.36, y: m.h * 0.42 };
      var hkStraal = tussen(rhk, 34, 46);
      var hkRing = [];
      var hkAantal = 8;
      for (var hk_i = 0; hk_i < hkAantal; hk_i++) {
        var hkA = hk_i / hkAantal * Math.PI * 2;
        hkRing.push({ x: hakl.x + Math.cos(hkA) * hkStraal, y: hakl.y + Math.sin(hkA) * hkStraal * 0.62,
          maat: tussen(rhk, 0.72, 1.06) });
      }
      T.heksenkring = { x: hakl.x, y: hakl.y, straal: hkStraal, paddenstoelen: hkRing };
      T.lagen.push({ y: hakl.y, heksenkring: T.heksenkring });
    }

    // Nestjes in de bomen. In de lente bewoond; kom je vaker, dan groeien de jongen.
    T.nesten = [];
    var nestPlekken = [
      { x: m.b * 0.30, y: m.h * 0.30 },
      { x: m.b * 0.76, y: m.h * 0.26 }
    ];
    for (var nest_i = 0; nest_i < nestPlekken.length; nest_i++) {
      var nsleutel = "n" + i + "_" + nest_i;
      var nstap = (window.TammiExtra && window.TammiExtra.nestStapVan) ? window.TammiExtra.nestStapVan(nsleutel) : 0;
      var nestObj = { x: nestPlekken[nest_i].x, y: nestPlekken[nest_i].y, sleutel: nsleutel, stap: nstap, gezien: false };
      T.nesten.push(nestObj);
      T.lagen.push({ y: nestPlekken[nest_i].y, nest: nestObj });
    }

    // Schuilplaatsen voor de dieren bij regen. Bij regen trekken ze hierheen en zeggen
    // iets over de regen als je ze daar aanraakt.
    if (T.haas) { T.haas.schuilx = Math.max(60, T.haas.x - 52); T.haas.schuily = T.haas.y - 4; T.haas.schuil = false; }
    if (T.specht) { T.specht.schuilx = T.specht.x; T.specht.schuily = T.specht.y; T.specht.schuil = false; }
    if (T.vos) { T.vos.schuilx = Math.round(m.b * 0.20); T.vos.schuily = Math.round(m.h * 0.24); T.vos.schuil = false; }
    if (T.reiger) { T.reiger.schuilx = Math.max(70, T.reiger.x - 46); T.reiger.schuily = T.reiger.y - 10; T.reiger.schuil = false; }
    if (T.eenden) { T.eenden.schuilx = Math.round(m.b * 0.60); T.eenden.schuily = Math.round(m.h * 0.50); T.eenden.schuil = false; }
    // Sven de eekhoorn schuilt tijdens de regen onder een blad. Hij is er alleen te
    // zien als het regent; zodra het droog is, is hij weer weg.
    T.sven = null;
    if (regentNu()) {
      T.sven = { x: Math.round(m.b * 0.42), y: Math.round(m.h * 0.60), schuil: true };
    }

    T.lagen.sort(function (a, b8) { return a.y - b8.y; });

    T.stand = "spelen";
    klinkt("blaf");
    Speelhal.bezig(0);
  }

  // ---------------------------------------------------------------- labyrint (ronde 2)
  // Een doolhof van hagen met doorgangen. De schatten liggen tussen de hagen.
  function maakLabyrint(r) {
    T.muren = [];
    var m = MISSIES[T.mi];
    var marge = 80;
    var dik = 20;
    var kolommen = Math.max(3, Math.min(6, Math.round(m.b / 340)));
    var rijen = Math.max(3, Math.min(5, Math.round(m.h / 320)));
    var celB = (m.b - 2 * marge) / kolommen;
    var celH = (m.h - 2 * marge) / rijen;
    // Horizontale hagen per rij, elk met twee doorgangen.
    for (var j = 1; j < rijen; j++) {
      var y = marge + j * celH;
      var gat1 = Math.floor(r() * kolommen) % kolommen;
      var gat2 = (gat1 + 1 + Math.floor(r() * (kolommen - 1))) % kolommen;
      for (var k = 0; k < kolommen; k++) {
        if (k === gat1 || k === gat2) continue;
        T.muren.push({ x: marge + k * celB + 6, y: y - dik / 2, b: celB - 12, h: dik });
      }
    }
    // Verticale hagen in sommige kolommen, met een flinke doorgang.
    for (var v = 1; v < kolommen; v++) {
      if (r() < 0.4) continue;
      var x = marge + v * celB;
      var gatRij = Math.floor(r() * rijen);
      for (var jr = 0; jr < rijen; jr++) {
        if (jr === gatRij) continue;
        T.muren.push({ x: x - dik / 2, y: marge + jr * celH + 8, b: dik, h: celH - 16 });
      }
    }
  }
  // Duw een punt (schat, bes, Tammi) uit een haag, zodat niets in een muur staat.
  function losVanMuur(o, marge) {
    var poging = 0;
    while (poging < 200) {
      var m = null;
      for (var i = 0; i < T.muren.length; i++) {
        var w = T.muren[i];
        if (o.x > w.x - marge && o.x < w.x + w.b + marge &&
            o.y > w.y - marge && o.y < w.y + w.h + marge) { m = w; break; }
      }
      if (!m) return o;
      var mcx = m.x + m.b / 2, mcy = m.y + m.h / 2;
      var dx = o.x - mcx, dy = o.y - mcy;
      if (Math.abs(dx / (m.b + 1)) > Math.abs(dy / (m.h + 1))) {
        o.x = dx >= 0 ? m.x + m.b + marge + 2 : m.x - marge - 2;
      } else {
        o.y = dy >= 0 ? m.y + m.h + marge + 2 : m.y - marge - 2;
      }
      o.x = Math.max(20, Math.min(T.wereld.b - 20, o.x));
      o.y = Math.max(20, Math.min(T.wereld.h - 20, o.y));
      poging++;
    }
    return o;
  }

  // ---------------------------------------------------------------- natuur (ronde 2)
  // Dwarrelende bladeren (herfst), zwevende zaadpluisjes (zomer), kevers op de
  // grond en af en toe een overvliegende vogel. Alles met paden getekend.
  function maakNatuur(i) {
    var m = MISSIES[i];
    var hs = m.hoofdstuk;
    var herfst = (hs % 4) === 2;
    var zomer = (hs % 4) === 1;
    T.bladeren = []; T.pluisjes = []; T.kevers = []; T.vogel = null;
    var r = rnd(1000 + i * 611);
    var aantalBl = Math.round((herfst ? 30 : 12) + m.b * m.h / 95000);
    for (var b = 0; b < aantalBl; b++) {
      T.bladeren.push({ x: tussen(r, 100, m.b - 100), y: tussen(r, 100, m.h - 100),
        vx: tussen(r, -26, 26), vy: tussen(r, 10, 34), rot: tussen(r, 0, 6.28),
        rotv: tussen(r, -2, 2), maat: tussen(r, 4, 7),
        kleur: kies(r, ["#b4732a", "#c98a3a", "#8a5a24", "#a8642a"]) });
    }
    var aantalPl = Math.round((zomer ? 26 : 9) + m.b * m.h / 115000);
    for (var p = 0; p < aantalPl; p++) {
      T.pluisjes.push({ x: tussen(r, 100, m.b - 100), y: tussen(r, 100, m.h - 100),
        vx: tussen(r, -14, 14), vy: tussen(r, -22, -6), maat: tussen(r, 3, 6) });
    }
    var aantalK = Math.max(3, Math.round(m.b * m.h / 130000));
    for (var k2 = 0; k2 < aantalK; k2++) {
      T.kevers.push({ x: tussen(r, 120, m.b - 120), y: tussen(r, 120, m.h - 120),
        hoek: tussen(r, 0, 6.28), weg: 0, basis: tussen(r, 10, 20) });
    }
    T.vogel = { aktief: false, timer: tussen(r, 5, 14), x: 0, y: tussen(r, 60, 200), vx: 0 };
  }

  // voorgerekende bosbodem: gras, mos, bladeren, zandpaadjes en zonnevlekken
  function maakBodem(i, r) {
    var c = document.createElement("canvas");
    // Zet data-eigen-stijl zodat ook dit offline canvas door stijl.js wordt overgeslagen.
    c.setAttribute("data-eigen-stijl", "");
    c.width = T.wereld.b; c.height = T.wereld.h;
    var g = c.getContext("2d");
    var bodembeeld = BEELDEN["bodem"];
    if (bodembeeld) {
      // de bosgrond als tegel: hij wordt iets verkleind zodat het gras fijn blijft
      var k = 300 / bodembeeld.width;
      g.save();
      g.translate(-(i * 53 % 300), -(i * 97 % 300));
      g.scale(k, k);
      g.fillStyle = g.createPattern(bodembeeld, "repeat");
      g.fillRect(0, 0, c.width / k + 620, c.height / k + 620);
      g.restore();
    } else {
      g.fillStyle = ["#5d8a3c", "#567f38", "#638f41"][i % 3];
      g.fillRect(0, 0, c.width, c.height);
    }

    // grote zachte vlekken mos en aarde
    for (var p = 0; p < 260; p++) {
      var x = tussen(r, 0, c.width), y = tussen(r, 0, c.height), rr = tussen(r, 40, 150);
      var grd = g.createRadialGradient(x, y, 0, x, y, rr);
      var kleuren = ["rgba(120,150,70,0.32)", "rgba(72,105,45,0.34)", "rgba(104,78,46,0.22)", "rgba(140,170,86,0.26)"];
      grd.addColorStop(0, kies(r, kleuren)); grd.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = grd; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill();
    }
    // zand-/aarde door de bodem
    for (var pad = 0; pad < 5; pad++) {
      g.strokeStyle = "rgba(122,95,60,0.28)"; g.lineWidth = tussen(r, 26, 52); g.lineCap = "round";
      g.beginPath();
      var px = tussen(r, 0, c.width), py = tussen(r, 0, c.height);
      g.moveTo(px, py);
      for (var s2 = 0; s2 < 9; s2++) {
        px += tussen(r, -220, 220); py += tussen(r, -220, 220);
        g.quadraticCurveTo(px + tussen(r, -60, 60), py + tussen(r, -60, 60), px, py);
      }
      g.stroke();
    }
    // graspollen en kleine steentjes
    for (var q = 0; q < Math.round(c.width * c.height / 5200); q++) {
      var gx = tussen(r, 0, c.width), gy = tussen(r, 0, c.height);
      if (r() > 0.55) {
        g.strokeStyle = r() > 0.5 ? "rgba(96,140,58,0.75)" : "rgba(140,178,86,0.7)";
        g.lineWidth = 1.4;
        for (var h2 = -1; h2 <= 1; h2++) {
          g.beginPath(); g.moveTo(gx, gy); g.quadraticCurveTo(gx + h2 * 3, gy - 5, gx + h2 * 5, gy - 9); g.stroke();
        }
      } else {
        g.fillStyle = "rgba(120,110,96,0.5)";
        g.beginPath(); g.arc(gx, gy, tussen(r, 1, 2.6), 0, 7); g.fill();
      }
    }
    // bladerdek aan de randen
    for (var l = 0; l < Math.round((c.width + c.height) / 6); l++) {
      var lx = tussen(r, 0, c.width), ly = tussen(r, 0, c.height);
      if (Math.min(lx, ly, c.width - lx, c.height - ly) > 150) continue;
      g.save(); g.translate(lx, ly); g.rotate(tussen(r, 0, 3.14));
      g.fillStyle = "rgba(" + Math.round(tussen(r, 90, 150)) + "," + Math.round(tussen(r, 60, 100)) + ",40,0.5)";
      g.beginPath(); g.ellipse(0, 0, tussen(r, 4, 9), tussen(r, 2.5, 4.5), 0, 0, 7); g.fill();
      g.restore();
    }
    // zonnevlekken
    for (var z = 0; z < 26; z++) {
      var zx = tussen(r, 0, c.width), zy = tussen(r, 0, c.height), zr = tussen(r, 90, 240);
      var zg = g.createRadialGradient(zx, zy, 0, zx, zy, zr);
      zg.addColorStop(0, "rgba(255,246,190,0.16)"); zg.addColorStop(1, "rgba(255,246,190,0)");
      g.fillStyle = zg; g.beginPath(); g.arc(zx, zy, zr, 0, 7); g.fill();
    }
    return c;
  }

  // ---------------------------------------------------------------- decor
  // De sieraden komen uit de map "beelden": dezelfde stijl als de voorbeeldfoto's.
  // Ze worden met drawImage neergezet, geschaald naar de maat die bij het stuk bos past.
  // v5.1: de schaduw hangt af van het seizoen. In de winter staat de zon laag, dus de
  // schaduwen zijn lang, bleek en schuiven op; in de zomer staat de zon hoog en zijn ze
  // kort en donker. De richting en lengte komen uit de licht-tabel.
  function schaduw(x, y, b, h, sterkte) {
    var L = seizoenLicht();
    var basis = (sterkte === undefined ? 0.22 : sterkte);
    var st = Math.min(0.46, basis * (0.85 + (1 - L.zonHoogte) * 0.7) * (L.schaduwSterkte / 0.22));
    var len = L.schaduwLengte;
    var sx = x + L.schaduwRichting * b * (0.10 + len * 0.16);
    var sw = b * (0.55 + len * 0.26);
    var sh = h * (0.85 + (1 - L.zonHoogte) * 0.6);
    s.fillStyle = rgbaKleur(L.schaduwKleur, st.toFixed(3));
    s.beginPath(); s.ellipse(sx, y + 1, sw, sh, 0, 0, 7); s.fill();
  }
  function tekenBoom(d) {
    if (!d.spr) return;
    var b = d.spr.width * d.g, h = d.spr.height * d.g;
    schaduw(d.x + b * 0.06, d.y + 2, b * 0.34, b * 0.1, 0.2);
    s.drawImage(d.spr, d.x - b / 2, d.y - h + 5 * d.g, b, h);
  }
  function tekenStrunk(d) {
    if (!d.spr) return;
    var bb = d.spr.width * d.g, hh = d.spr.height * d.g;
    schaduw(d.x, d.y + 1, bb * 0.42, bb * 0.08, 0.2);
    s.save();
    s.translate(d.x, d.y);
    s.rotate(d.a * 0.2);
    var b = d.spr.width * d.g, h = d.spr.height * d.g;
    s.drawImage(d.spr, -b / 2, -h + 4, b, h);
    s.restore();
  }
  function tekenRots(d) {
    if (!d.spr) return;
    var b = d.spr.width * d.g, h = d.spr.height * d.g;
    schaduw(d.x, d.y + 1, b * 0.46, b * 0.15, 0.2);
    s.drawImage(d.spr, d.x - b / 2, d.y - h + 3, b, h);
  }
  function tekenKlein(d) {
    if (!d.spr) return;
    var b = d.spr.width * d.g, h = d.spr.height * d.g;
    if (h > 30) schaduw(d.x, d.y + 1, b * 0.42, b * 0.13, 0.18);
    s.drawImage(d.spr, d.x - b / 2, d.y - h + 2, b, h);
  }

  // ---------------------------------------------------------------- Tammi
  // Tammi is een echt beeld geworden. Ze loopt naar rechts; het snuffelbeeld kijkt
  // de andere kant op, dus dat wordt gespiegeld als ze naar rechts kijkt.
  var TAMMI_HOOG = 82;                     // hoe hoog Tammi in de wereld is

  function tammiBeeld() {
    return T.tammi.snuffel ? vachtBeeld("tammi-snuffel") : vachtBeeld("tammi-loop");
  }

  function tekenTammi() {
    var t = T.tammi;
    var beeld = tammiBeeld();
    // Opa-modus en maat-instelling: schaal Tammi mee.
    var instMaat = (window.TammiInst && window.TammiInst.tammiMaat) ? window.TammiInst.tammiMaat() : 1;
    var hoog = Math.round(TAMMI_HOOG * instMaat);
    var kijk = t.kijk || 1;
    var loop = t.loop;
    var wip = (t.vaart > 6 ? Math.sin(loop * 1.5) * 1.8 : 0);
    // Het water afschudden (v4.7): een korte, snelle schudbeweging van het lijf.
    var schudx = T.schudWater > 0 ? Math.sin(T.schudWater * 46) * 3.2 : 0;
    // Hijgen (v4.7): de flanken gaan zichtbaar op en neer.
    var hijgBob = T.hijg > 0 ? Math.sin(loop * 6) * 1.7 : 0;

    s.save();
    s.translate(t.x + schudx, t.y + wip + hijgBob);
    // Schaduw (v5.1: mee met het seizoen, net als het overige decor)
    var Lh = seizoenLicht();
    s.fillStyle = rgbaKleur(Lh.schaduwKleur, Math.min(0.46, 0.26 * (0.85 + (1 - Lh.zonHoogte) * 0.7) * (Lh.schaduwSterkte / 0.22)).toFixed(3));
    s.beginPath(); s.ellipse(Lh.schaduwRichting * 12 * Lh.schaduwLengte, 1, 28 * (0.7 + Lh.schaduwLengte * 0.2),
      8 * (0.9 + (1 - Lh.zonHoogte) * 0.5), 0, 0, 7); s.fill();

    if (!beeld) {
      // Noodtekening: eenvoudig hondje als de beelden er niet zijn
      var keer2 = kijk;
      if (keer2 < 0) s.scale(-1, 1);
      // lichaam
      s.fillStyle = "#d4a86e"; s.beginPath(); s.ellipse(0, -20, 22, 13, 0, 0, Math.PI * 2); s.fill();
      // hoofd
      s.beginPath(); s.arc(20, -34, 11, 0, Math.PI * 2); s.fill();
      // oor
      s.fillStyle = "#b8864e"; s.beginPath(); s.ellipse(26, -27, 5, 9, 0.5, 0, Math.PI * 2); s.fill();
      // oog
      s.fillStyle = "#2a1a08"; s.beginPath(); s.arc(24, -36, 2, 0, Math.PI * 2); s.fill();
      // neus
      s.fillStyle = "#6b3a1f"; s.beginPath(); s.arc(31, -33, 2.5, 0, Math.PI * 2); s.fill();
      // staart
      s.strokeStyle = "#d4a86e"; s.lineWidth = 4; s.lineCap = "round";
      s.beginPath(); s.moveTo(-18, -26); s.quadraticCurveTo(-32, -44, -26, -50); s.stroke();
      // poten
      s.fillStyle = "#d4a86e";
      [-14, -4, 6, 14].forEach(function(px) {
        s.beginPath(); s.rect(px, -8, 7, 11); s.fill();
      });
    } else {
      var b = beeld.width * (hoog / beeld.height), h = hoog;
      var keer = (t.snuffel ? -1 : 1) * kijk;
      if (keer < 0) s.scale(-1, 1);
      s.drawImage(beeld, -b / 2, -h + 2, b, h);
      // Bril: kleine brillenglazen over het hoofd. Vier soorten (instellingen).
      var brilSoort = (window.TammiInst && window.TammiInst.brilSoort) ? window.TammiInst.brilSoort() : "geen";
      if (brilSoort && brilSoort !== "geen") {
        var brillex = (t.snuffel ? -1 : 1) * kijk < 0 ? -b * 0.14 : b * 0.14;
        var brilley = -h * 0.72;
        s.save();
        if (brilSoort === "zonnebril") {
          // Donkere glazen
          s.fillStyle = "rgba(30,30,40,0.82)";
          s.beginPath(); s.ellipse(brillex - 5 * (hoog / 80), brilley - 4 * (hoog / 80), 6.5 * (hoog / 80), 5 * (hoog / 80), 0, 0, 7); s.fill();
          s.beginPath(); s.ellipse(brillex + 5 * (hoog / 80), brilley - 4 * (hoog / 80), 6.5 * (hoog / 80), 5 * (hoog / 80), 0, 0, 7); s.fill();
          s.strokeStyle = "rgba(20,20,28,0.9)"; s.lineWidth = 1.4;
          s.beginPath(); s.moveTo(brillex, brilley - 4 * (hoog / 80)); s.lineTo(brillex, brilley - 2 * (hoog / 80)); s.stroke();
        } else {
          s.strokeStyle = brilSoort === "gekleurde" ? "rgba(150,70,180,0.85)" : "rgba(20,60,120,0.85)";
          s.lineWidth = 1.4;
          s.beginPath(); s.arc(brillex - 5 * (hoog / 80), brilley - 4 * (hoog / 80), 5 * (hoog / 80), 0, 7); s.stroke();
          s.beginPath(); s.arc(brillex + 5 * (hoog / 80), brilley - 4 * (hoog / 80), 5 * (hoog / 80), 0, 7); s.stroke();
          s.beginPath(); s.moveTo(brillex, brilley - 4 * (hoog / 80)); s.lineTo(brillex, brilley - 2 * (hoog / 80)); s.stroke();
        }
        s.restore();
      }
      // Boswachterspet: een groene pet bovenop de kop (accessoire-vacht).
      var vachtObj = WINKEL ? WINKEL.vindVacht(vachtNaam()) : null;
      if (vachtObj && vachtObj.hoed) {
        var kapy = -h + 4;
        s.fillStyle = "#3f7a34";
        s.beginPath(); s.ellipse(0, kapy - 4, b * 0.24, b * 0.16, 0, Math.PI, 0); s.fill();
        s.beginPath(); s.ellipse(0, kapy, b * 0.30, b * 0.06, 0, 0, Math.PI * 2); s.fill();
        s.fillStyle = "#2e6b2a";
        s.beginPath(); s.ellipse((t.snuffel ? -1 : 1) * kijk < 0 ? -b * 0.12 : b * 0.12, kapy, b * 0.16, b * 0.05, 0, 0, Math.PI * 2); s.fill();
      }
      // Feestmuts in de verjaardagsmodus: een roze puntmuts met een gouden bel.
      if (T.feest) {
        var fy = -h + 3;
        s.fillStyle = "#ff5d8f";
        s.beginPath();
        s.moveTo(0, fy - b * 0.34);
        s.lineTo(-b * 0.14, fy);
        s.lineTo(b * 0.14, fy);
        s.closePath(); s.fill();
        s.fillStyle = "#ffd166";
        s.beginPath(); s.arc(0, fy - b * 0.34, b * 0.055, 0, 7); s.fill();
      }
    }
    s.restore();

    // snuffelwolkjes bij de snuit
    if (t.snuffel) {
      var nx = t.x + kijk * 28, ny = t.y - 8;
      for (var w = 0; w < 3; w++) {
        var f = (loop * 0.6 + w * 0.33) % 1;
        s.globalAlpha = (1 - f) * 0.6;
        stip(nx + kijk * f * 16 + (w - 1) * 4, ny - f * 7, 2.2 + f * 3, "#eaf4ff");
        s.globalAlpha = 1;
      }
    }
    // hijgen (v4.7): puffende ademwolkjes vlak voor het bekje
    if (T.hijg > 0) {
      var hx = t.x + kijk * 30, hy = t.y - 58;
      for (var hp = 0; hp < 3; hp++) {
        var fh = (loop * 0.9 + hp * 0.33) % 1;
        s.globalAlpha = (1 - fh) * 0.85;
        stip(hx + kijk * fh * 24, hy - fh * 12, 3.5 + fh * 5, "#f4faff");
        s.globalAlpha = 1;
      }
    }
    // De vlinder die op Tammi's neus of oor is geland (v4.8). Hij zit op haar kop en
    // wappert zachtjes mee.
    if (T.vlinderNeus) {
      var opOor = T.vlinderNeus.kant === "oor";
      var vnx = t.x + kijk * (opOor ? -22 : 30);
      var vny = t.y - (opOor ? 62 : 54);
      tekenVlinderOpPunt(vnx, vny, T.vlinderNeus.fase);
    }
  }

  // ---------------------------------------------------------------- schatten
  var SCHATBEELDEN = ["schat-bot", "schat-bal", "schat-speelgoed"];

  function tekenSchatVorm(x, y, soort, maat, inDoos) {
    var beeld = BEELDEN[SCHATBEELDEN[soort % 3]];
    if (!beeld) return;
    var h = 30 * (maat || 1);
    var b = h * (beeld.width / beeld.height);
    s.drawImage(beeld, x - b / 2, y - h + 3, b, h);
  }

  // Mayra is een echt beeld geworden, precies zoals op de voorbeeldfoto.
  var MAYRA_HOOG = 172;                    // hoe hoog Mayra in de wereld is

  function tekenMeisje(m) {
    var beeld = BEELDEN["mayra"];
    var h = MAYRA_HOOG;
    var b = beeld ? h * (beeld.width / beeld.height) : 60;

    s.save();
    s.translate(m.x, m.y);
    // schaduw
    s.fillStyle = "rgba(25,45,20,0.22)";
    s.beginPath(); s.ellipse(0, 0, b * 0.5, b * 0.16, 0, 0, 7); s.fill();

    if (!beeld) {
      // Noodtekening Mayra: eenvoudig meisjesfiguur
      // lichaam (blauwe broek + groene trui)
      s.fillStyle = "#4a7a3a"; s.beginPath(); s.ellipse(0, -h * 0.45, 16, 24, 0, 0, Math.PI * 2); s.fill();
      s.fillStyle = "#2a5080"; s.beginPath(); s.rect(-13, -h * 0.35, 26, 38); s.fill();
      // hoofd
      s.fillStyle = "#f5c89a"; s.beginPath(); s.arc(0, -h * 0.72, 14, 0, Math.PI * 2); s.fill();
      // haar (blond)
      s.fillStyle = "#d4aa2a"; s.beginPath(); s.arc(0, -h * 0.72, 15, Math.PI, 0); s.fill();
      s.beginPath(); s.arc(-12, -h * 0.63, 7, 0, Math.PI * 2); s.fill();
      s.beginPath(); s.arc(12, -h * 0.63, 7, 0, Math.PI * 2); s.fill();
      // ogen
      s.fillStyle = "#2255aa"; s.beginPath(); s.arc(-5, -h * 0.73, 2, 0, Math.PI * 2); s.fill();
      s.beginPath(); s.arc(5, -h * 0.73, 2, 0, Math.PI * 2); s.fill();
    } else {
      s.drawImage(beeld, -b / 2, -h + 2, b, h);
    }

    // naamkaartje
    s.fillStyle = "rgba(18,24,16,0.5)";
    rond(0, -h - 22, 33, 13, 8); s.fill();
    tekst("Mayra", 0, -h - 18, 14, "#fff6dc", 700, "center");

    // praatwolkje als je haar net hebt ontmoet
    if (m.praat > 0) {
      s.globalAlpha = Math.min(1, m.praat);
      s.fillStyle = "rgba(255,255,246,0.96)";
      rond(b / 2 + 84, -h - 62, 94, 22, 11); s.fill();
      s.beginPath();
      s.moveTo(b / 2 + 6, -h - 46); s.lineTo(b / 2 - 4, -h - 36); s.lineTo(b / 2 + 14, -h - 39);
      s.closePath(); s.fill();
      tekst("Dag Tammi! Ik wijs je de schatten.", b / 2 + 84, -h - 55, 12, "#2c3a24", 600, "center");
      s.globalAlpha = 1;
    }
    s.restore();
  }

  function tekenGat(d) {
    var g = 1 + d.gat * 1.6;
    s.save(); s.translate(d.x, d.y);
    s.fillStyle = "rgba(45,32,18,0.55)";
    s.beginPath(); s.ellipse(0, 0, 16 * g, 10 * g, 0, 0, 7); s.fill();
    s.fillStyle = "rgba(28,20,10,0.85)";
    s.beginPath(); s.ellipse(0, 1, 11 * g, 6.5 * g, 0, 0, 7); s.fill();
    // aarden hoop
    s.fillStyle = "#7f5c36";
    s.beginPath(); s.ellipse(18 * g, -6 * g, 11 * g, 6 * g, 0.2, 0, 7); s.fill();
    s.fillStyle = "#966f42";
    s.beginPath(); s.ellipse(16 * g, -8 * g, 7 * g, 4 * g, 0.2, 0, 7); s.fill();
    s.restore();
  }

  // ---------------------------------------------------------------- verzamelplekken
  // De geheime munt, de mysterieuze eikel en de vergeten ruïne liggen tussen het
  // decor. Ze worden met paden getekend (geen emoji) en gloeien zacht.
  function tekenMunt(m) {
    if (m.op) return;
    schaduw(m.x, m.y + 1, 10, 4, 0.2);
    var puls = 0.7 + 0.3 * Math.sin(T.tammi.loop * 2.5);
    var gl = s.createRadialGradient(m.x, m.y - 6, 0, m.x, m.y - 6, 26);
    gl.addColorStop(0, "rgba(255,226,140," + (0.5 * puls).toFixed(3) + ")");
    gl.addColorStop(1, "rgba(255,206,90,0)");
    s.fillStyle = gl;
    s.beginPath(); s.arc(m.x, m.y - 6, 26, 0, 7); s.fill();
    s.save(); s.translate(m.x, m.y - 8);
    s.fillStyle = "#e9c04c";
    s.beginPath(); s.ellipse(0, 0, 9, 9, 0, 0, 7); s.fill();
    s.strokeStyle = "#a8761a"; s.lineWidth = 1.5;
    s.beginPath(); s.ellipse(0, 0, 9, 9, 0, 0, 7); s.stroke();
    s.fillStyle = "#f6e2a0";
    s.beginPath(); s.ellipse(-2, -2, 4, 4, 0, 0, 7); s.fill();
    s.restore();
  }
  function tekenEikel(e) {
    if (e.op) return;
    schaduw(e.x, e.y + 1, 8, 3, 0.2);
    s.save(); s.translate(e.x, e.y - 8);
    // eikeldop
    s.fillStyle = "#7a5230";
    s.beginPath(); s.ellipse(0, -4, 7, 5, 0, 0, 7); s.fill();
    // noot
    s.fillStyle = "#c8923f";
    s.beginPath(); s.ellipse(0, 3, 6.5, 8, 0, 0, 7); s.fill();
    // puntje onderaan
    s.fillStyle = "#8a5a20";
    s.beginPath(); s.moveTo(-2, 10); s.lineTo(0, 13); s.lineTo(2, 10); s.closePath(); s.fill();
    s.restore();
  }
  // Een veer van een vogel: een zacht wiebelende veer in de kleur van de vogel.
  function tekenVederInWereld(v) {
    if (v.op) return;
    schaduw(v.x, v.y + 1, 8, 3, 0.2);
    var X = window.TammiExtra || {};
    var veer = X.vindVeer ? X.vindVeer(v.naam) : null;
    var kleur = (veer && veer.kleur) || "#aab4bd";
    var wiebel = Math.sin((performance.now ? performance.now() : 0) / 500 + v.x) * 0.25;
    s.save(); s.translate(v.x, v.y - 6); s.rotate(wiebel);
    s.fillStyle = kleur;
    s.beginPath();
    s.moveTo(0, -12); s.quadraticCurveTo(7, 0, 0, 12); s.quadraticCurveTo(-5, 0, 0, -12);
    s.fill();
    s.strokeStyle = "rgba(255,255,255,0.75)"; s.lineWidth = 1.2;
    s.beginPath(); s.moveTo(0, -9); s.lineTo(0, 9); s.stroke();
    s.strokeStyle = "rgba(255,255,255,0.4)"; s.lineWidth = 0.8;
    for (var bg = -6; bg <= 6; bg += 4) { s.beginPath(); s.moveTo(0, bg); s.lineTo(5, bg + 1); s.moveTo(0, bg); s.lineTo(-3.6, bg + 1); s.stroke(); }
    s.restore();
  }
  // Een oude munt uit de tijd van de molen: dof koper met een randje.
  function tekenOudeMuntInWereld(m) {
    if (m.op) return;
    schaduw(m.x, m.y + 1, 9, 4, 0.2);
    var puls = 0.7 + 0.3 * Math.sin(T.tammi.loop * 2.2);
    var gl = s.createRadialGradient(m.x, m.y - 6, 0, m.x, m.y - 6, 22);
    gl.addColorStop(0, "rgba(240,206,120," + (0.45 * puls).toFixed(3) + ")");
    gl.addColorStop(1, "rgba(210,170,80,0)");
    s.fillStyle = gl;
    s.beginPath(); s.arc(m.x, m.y - 6, 22, 0, 7); s.fill();
    s.save(); s.translate(m.x, m.y - 8);
    s.fillStyle = "#c9a24c";
    s.beginPath(); s.ellipse(0, 0, 9, 9, 0, 0, 7); s.fill();
    s.strokeStyle = "#8a6a1a"; s.lineWidth = 1.4;
    s.beginPath(); s.ellipse(0, 0, 9, 9, 0, 0, 7); s.stroke();
    s.beginPath(); s.ellipse(0, 0, 6, 6, 0, 0, 7); s.stroke();
    s.fillStyle = "#6a4a12";
    s.beginPath(); s.arc(0, 0, 2, 0, 7); s.fill();
    s.restore();
  }
  // Boris' glimmende knikker: een klein glazen knikker die het licht vangt.
  function tekenKnikker(k) {
    if (k.op) return;
    schaduw(k.x, k.y + 1, 8, 3, 0.2);
    var puls = 0.7 + 0.3 * Math.sin(T.tammi.loop * 2.4);
    var gl = s.createRadialGradient(k.x, k.y - 7, 0, k.x, k.y - 7, 22);
    gl.addColorStop(0, "rgba(180,240,255," + (0.5 * puls).toFixed(3) + ")");
    gl.addColorStop(1, "rgba(120,200,255,0)");
    s.fillStyle = gl;
    s.beginPath(); s.arc(k.x, k.y - 7, 22, 0, 7); s.fill();
    s.save(); s.translate(k.x, k.y - 8);
    s.fillStyle = "#7fd4e8";
    s.beginPath(); s.arc(0, 0, 8, 0, 7); s.fill();
    s.fillStyle = "#bfeef6";
    s.beginPath(); s.arc(-2, -2, 3.5, 0, 7); s.fill();
    s.strokeStyle = "rgba(255,255,255,0.8)"; s.lineWidth = 1;
    s.beginPath(); s.arc(-2.5, -2.5, 5, Math.PI, Math.PI * 1.6); s.stroke();
    s.restore();
  }
  // De tien stenen en mineralen, elk met een eigen tekening. Alles met paden, geen
  // plaatjes (de app is volledig offline). De maat is de halve breedte.
  // ---------------------------------------------------------------- de vijf natuurverschijnselen (v4.6)
  // De beek die na regen anders loopt: we tekenen de stromende loop én de drooggevallen
  // oude bedding, zodat je meteen ziet dat hij van weg veranderd is.
  function tekenBeek() {
    if (!T.beek) return;
    var nat = T.beek.nieuw ? T.beek.nieuwPad : T.beek.oud;
    var droogPad = T.beek.nieuw ? T.beek.oud : T.beek.nieuwPad;
    function padje(pts) {
      s.beginPath();
      s.moveTo(pts[0].x, pts[0].y);
      for (var i2 = 1; i2 < pts.length; i2++) {
        var p = pts[i2], q = pts[i2 - 1];
        s.quadraticCurveTo((q.x + p.x) / 2, (q.y + p.y) / 2, p.x, p.y);
      }
    }
    s.save();
    s.lineCap = "round"; s.lineJoin = "round";
    // 1. de drooggevallen bedding (de loop van de vorige keer): zand met steentjes
    s.strokeStyle = "#b6a06c"; s.lineWidth = 30; padje(droogPad); s.stroke();
    s.strokeStyle = "rgba(150,130,92,0.85)"; s.lineWidth = 20; padje(droogPad); s.stroke();
    for (var di = 0; di < droogPad.length; di++) {
      var dp = droogPad[di];
      s.fillStyle = "rgba(120,106,80,0.7)";
      s.beginPath(); s.ellipse(dp.x - 6, dp.y + 5, 4, 2.5, 0, 0, 7); s.fill();
      s.beginPath(); s.ellipse(dp.x + 8, dp.y - 4, 3, 2, 0, 0, 7); s.fill();
    }
    // 2. de stromende beek
    s.strokeStyle = "#6a5636"; s.lineWidth = 34; padje(nat); s.stroke();
    s.strokeStyle = "#3f7fa6"; s.lineWidth = 26; padje(nat); s.stroke();
    s.strokeStyle = "#5aa6cc"; s.lineWidth = 15; padje(nat); s.stroke();
    // 3. kabbelende golfjes die met het water meebewegen
    s.strokeStyle = "rgba(214,238,250,0.75)"; s.lineWidth = 2;
    var fase0 = T.tammi.loop * 0.9;
    for (var wi = 0; wi < nat.length; wi++) {
      var wp = nat[wi];
      var fase = Math.sin(fase0 + wi) * 2;
      s.beginPath();
      s.moveTo(wp.x - 13, wp.y + fase - 3);
      s.quadraticCurveTo(wp.x, wp.y + fase - 8, wp.x + 13, wp.y + fase - 3);
      s.stroke();
    }
    s.restore();
  }

  // ---------------------------------------------------------------- de zes sfeerdetails (v4.7)
  // De plas van het bos: een wateroppervlak met riet en rimpelingen. Bladeren drijven
  // erop mee en in de zomer 's avonds dansen er muggenwolkjes boven.
  function tekenPlas() {
    if (!T.plas) return;
    var p = T.plas;
    s.save();
    s.translate(p.x, p.y);
    // oevers: een iets lichtere rand aarde rond het water
    s.fillStyle = "rgba(122,150,80,0.5)";
    s.beginPath(); s.ellipse(0, 3, p.r + 8, (p.r + 8) * 0.56, 0, 0, 7); s.fill();
    if (seizoenUitzicht("dichtePlas")) {
      // De plas ligt dicht (winter): een spiegel van ijs met scheuren en een dun laagje
      // sneeuw, in plaats van het blauwe water van de andere seizoenen.
      s.fillStyle = "#cfe3ef";
      s.beginPath(); s.ellipse(0, 0, p.r, p.r * 0.56, 0, 0, 7); s.fill();
      s.fillStyle = "#e8f3f9";
      s.beginPath(); s.ellipse(0, 0, p.r * 0.86, p.r * 0.46, 0, 0, 7); s.fill();
      // een waas van sneeuw aan de kant
      s.fillStyle = "rgba(255,255,255,0.7)";
      s.beginPath(); s.ellipse(-p.r * 0.3, -p.r * 0.14, p.r * 0.34, p.r * 0.16, -0.3, 0, 7); s.fill();
      s.beginPath(); s.ellipse(p.r * 0.36, p.r * 0.2, p.r * 0.24, p.r * 0.12, 0.2, 0, 7); s.fill();
      // scheuren in het ijs
      s.strokeStyle = "rgba(120,168,196,0.75)"; s.lineWidth = 1.4;
      for (var cr = 0; cr < 4; cr++) {
        var ca = cr * 1.5 + 0.4;
        s.beginPath();
        s.moveTo(Math.cos(ca) * p.r * 0.2, Math.sin(ca) * p.r * 0.15);
        s.lineTo(Math.cos(ca) * p.r * 0.6, Math.sin(ca) * p.r * 0.34);
        s.lineTo(Math.cos(ca + 0.5) * p.r * 0.86, Math.sin(ca + 0.5) * p.r * 0.46);
        s.stroke();
      }
      // riet met een kapje sneeuw
      for (var r3 = 0; r3 < 6; r3++) {
        var ra3 = -0.6 + r3 * 0.32;
        var rx3 = Math.cos(ra3) * p.r * 0.92, ry3 = Math.sin(ra3) * p.r * 0.5;
        s.strokeStyle = "#7a8a3a"; s.lineWidth = 2;
        s.beginPath(); s.moveTo(rx3, ry3); s.lineTo(rx3 + Math.sin(T.tammi.loop + r3) * 2, ry3 - 16); s.stroke();
        s.fillStyle = "rgba(255,255,255,0.9)";
        s.beginPath(); s.ellipse(rx3 + Math.sin(T.tammi.loop + r3) * 2, ry3 - 16, 1.8, 1.2, 0, 0, 7); s.fill();
      }
      s.restore();
      return;
    }
    // het water zelf
    s.fillStyle = "#3f7fa6";
    s.beginPath(); s.ellipse(0, 0, p.r, p.r * 0.56, 0, 0, 7); s.fill();
    s.fillStyle = "#5aa6cc";
    s.beginPath(); s.ellipse(0, 0, p.r * 0.86, p.r * 0.46, 0, 0, 7); s.fill();
    // rimpelingen die langzaam bewegen
    s.strokeStyle = "rgba(214,238,250,0.6)"; s.lineWidth = 1.6;
    for (var w = 0; w < 3; w++) {
      var fase = Math.sin(T.tammi.loop * 0.6 + w * 1.7);
      var rr = p.r * (0.30 + w * 0.22);
      s.beginPath();
      s.ellipse(0, w * 3 - 2, rr, rr * 0.5, 0, 0, 7);
      s.globalAlpha = 0.4 + 0.3 * fase;
      s.stroke();
    }
    s.globalAlpha = 1;
    // riet aan de rand
    for (var r2 = 0; r2 < 6; r2++) {
      var ra = -0.6 + r2 * 0.32;
      var rx = Math.cos(ra) * p.r * 0.92, ry = Math.sin(ra) * p.r * 0.5;
      s.strokeStyle = "#6f8a3a"; s.lineWidth = 2;
      s.beginPath(); s.moveTo(rx, ry); s.lineTo(rx + Math.sin(T.tammi.loop + r2) * 2, ry - 16); s.stroke();
    }
    s.restore();
  }

  // Een punt op een pad (de loop van de beek) op een aandeel t tussen 0 en 1.
  function puntOpPad(pad, t) {
    if (!pad || pad.length < 2) return { x: 0, y: 0 };
    var n = pad.length - 1;
    var f = Math.max(0, Math.min(1, t)) * n;
    var i = Math.floor(f);
    if (i >= n) i = n - 1;
    var l = f - i;
    return { x: pad[i].x + (pad[i + 1].x - pad[i].x) * l,
             y: pad[i].y + (pad[i + 1].y - pad[i].y) * l };
  }
  // De positie van een drijvend blad op dit moment.
  function drijfBladPos(bl) {
    if (bl.soort === "beek" && T.beek) {
      var nat = T.beek.nieuw ? T.beek.nieuwPad : T.beek.oud;
      return puntOpPad(nat, bl.t);
    }
    if (T.plas) {
      return { x: T.plas.x + Math.cos(bl.plasHoek) * T.plas.r * bl.plasAf,
               y: T.plas.y + Math.sin(bl.plasHoek) * T.plas.r * bl.plasAf * 0.52 };
    }
    return { x: 0, y: 0 };
  }
  // Bladeren die op het water meedrijven: ze bewegen mee en draaien langzaam rond.
  function tekenDrijfBladeren() {
    for (var i = 0; i < T.drijfBladeren.length; i++) {
      var bl = T.drijfBladeren[i];
      var pos = drijfBladPos(bl);
      s.save(); s.translate(pos.x, pos.y); s.rotate(bl.hoek);
      // een klein beetje schaduw/golfje onder het blad op het water
      s.fillStyle = "rgba(30,70,90,0.28)";
      s.beginPath(); s.ellipse(1, 1.5, bl.maat * 1.1, bl.maat * 0.6, 0, 0, 7); s.fill();
      s.fillStyle = bl.kleur;
      s.beginPath(); s.ellipse(0, 0, bl.maat, bl.maat * 0.62, 0, 0, 7); s.fill();
      s.strokeStyle = "rgba(240,246,220,0.5)"; s.lineWidth = 0.9;
      s.beginPath(); s.ellipse(0, 0, bl.maat, bl.maat * 0.62, 0, 0, 7); s.stroke();
      s.strokeStyle = "rgba(90,60,30,0.7)"; s.lineWidth = 0.7;
      s.beginPath(); s.moveTo(-bl.maat, 0); s.lineTo(bl.maat, 0); s.stroke();
      s.restore();
    }
  }
  // Muggenwolkjes boven de plas: kleine donkere puntjes die om hun wolkje dansen.
  function tekenMuggen() {
    if (!T.muggen.length) return;
    s.save();
    for (var i = 0; i < T.muggen.length; i++) {
      var mg = T.muggen[i];
      // een fijne waas als wolkje
      s.fillStyle = "rgba(60,60,50,0.10)";
      s.beginPath(); s.arc(mg.cx, mg.cy, 16, 0, 7); s.fill();
      s.fillStyle = "rgba(30,28,24,0.75)";
      s.beginPath(); s.arc(mg.x, mg.y, mg.maat, 0, 7); s.fill();
    }
    s.restore();
  }
  // De warme gloed die om een brandend vuur danst, over de grond en de struiken.
  function tekenVuurGloed() {
    var vuurtjes = [];
    if (T.kampvuur) vuurtjes.push(T.kampvuur);
    if (T.hutvuur) vuurtjes.push(T.hutvuur);
    if (!vuurtjes.length || !regelsKampvuurGloed(true)) return;
    s.save();
    s.globalCompositeOperation = "lighter";
    for (var i = 0; i < vuurtjes.length; i++) {
      var v = vuurtjes[i];
      var flikker = 0.82 + Math.sin(T.tammi.loop * 7 + i) * 0.18;
      var str = 175 * flikker;
      var gl = s.createRadialGradient(v.x, v.y - 6, 3, v.x, v.y - 6, str);
      gl.addColorStop(0, "rgba(255,180,80," + (0.50 * flikker).toFixed(3) + ")");
      gl.addColorStop(0.5, "rgba(255,140,60," + (0.22 * flikker).toFixed(3) + ")");
      gl.addColorStop(1, "rgba(255,120,40,0)");
      s.fillStyle = gl;
      s.beginPath(); s.arc(v.x, v.y - 6, str, 0, 7); s.fill();
      // kleine vonkjes die van het vuur opstijgen
      for (var s2 = 0; s2 < 4; s2++) {
        var fv = ((T.tammi.loop * 0.5 + s2 * 0.27) % 1);
        var vx = v.x + Math.sin(T.tammi.loop * 3 + s2 * 2) * 6;
        var vy = v.y - 10 - fv * 40;
        s.fillStyle = "rgba(255,196,90," + (0.55 * (1 - fv)).toFixed(3) + ")";
        s.beginPath(); s.arc(vx, vy, 1.4, 0, 7); s.fill();
      }
    }
    s.restore();
  }
  // De uitademwolkjes in de winter (komen bij elke stap uit Tammi's bekje).
  function tekenAdem() {
    for (var i = 0; i < T.adem.length; i++) {
      var p = T.adem[i];
      s.globalAlpha = Math.max(0, Math.min(0.6, p.leven * 0.6));
      s.fillStyle = "#f4f8ff";
      s.beginPath(); s.arc(p.x, p.y, p.maat, 0, 7); s.fill();
      s.globalAlpha = 1;
    }
  }
  // De waterdruppels die bij het afschudden wegvliegen.
  function tekenWaterDruppels() {
    for (var i = 0; i < T.waterDruppels.length; i++) {
      var dr = T.waterDruppels[i];
      s.globalAlpha = Math.max(0, dr.leven);
      s.fillStyle = "#dff2ff";
      s.beginPath(); s.arc(dr.x, dr.y, dr.r, 0, 7); s.fill();
      s.globalAlpha = 1;
    }
  }

  // ---------------------------------------------------------------- de zes nieuwe sfeerdetails (v4.8)
  // Een klein vlindertje op een punt getekend (voor de vlinder op Tammi's neus of oor).
  function tekenVlinderOpPunt(x, y, fase) {
    var slag = Math.abs(Math.sin(fase));
    var vw = 4 + slag * 3;
    s.save(); s.translate(x, y);
    s.rotate(Math.sin(fase * 0.6) * 0.3);
    s.fillStyle = "#f4d03f";
    s.beginPath(); s.ellipse(-vw, -1.5, vw * 0.6, 4.4, -0.5, 0, Math.PI * 2); s.fill();
    s.beginPath(); s.ellipse(vw, -1.5, vw * 0.6, 4.4, 0.5, 0, Math.PI * 2); s.fill();
    s.fillStyle = "rgba(200,90,40,0.85)";
    s.beginPath(); s.arc(-vw * 0.5, -2, 1.3, 0, 7); s.fill();
    s.beginPath(); s.arc(vw * 0.5, -2, 1.3, 0, 7); s.fill();
    s.fillStyle = "rgba(40,30,20,0.9)";
    s.beginPath(); s.ellipse(0, 0, 1.2, 3.6, 0, 0, Math.PI * 2); s.fill();
    s.restore();
  }

  // De bijen die van bloem naar bloem vliegen: een klein gestreept lijfje met
  // doorschijnende vleugeltjes.
  function tekenBijen() {
    for (var i = 0; i < T.bijen.length; i++) {
      var bj = T.bijen[i];
      s.save(); s.translate(bj.x, bj.y);
      // doorschijnende vleugeltjes
      var slag = Math.abs(Math.sin(bj.fase * 2));
      s.fillStyle = "rgba(255,255,255,0.55)";
      s.beginPath(); s.ellipse(-3, -4, 4, 2 + slag * 1.5, -0.6, 0, 7); s.fill();
      s.beginPath(); s.ellipse(3, -4, 4, 2 + slag * 1.5, 0.6, 0, 7); s.fill();
      // lijfje: geel met donkere strepen
      s.fillStyle = "#e8b93c";
      s.beginPath(); s.ellipse(0, 0, 4.2, 3, 0, 0, 7); s.fill();
      s.strokeStyle = "rgba(40,30,10,0.85)"; s.lineWidth = 1.2;
      s.beginPath(); s.moveTo(-1, -2.6); s.lineTo(-1, 2.6); s.stroke();
      s.beginPath(); s.moveTo(-3, -1.8); s.lineTo(-3, 1.8); s.stroke();
      // kopje
      s.fillStyle = "#3a2a10";
      s.beginPath(); s.arc(4, 0, 1.4, 0, 7); s.fill();
      s.restore();
    }
  }

  // Moddersporen die Tammi op de natte grond achterliet. Ze vervagen langzaam.
  function tekenModderSporen() {
    for (var i = 0; i < T.modderSporen.length; i++) {
      var m = T.modderSporen[i];
      s.globalAlpha = Math.max(0, Math.min(0.72, m.leven * 0.72));
      s.fillStyle = "#3f2c1a";
      s.save(); s.translate(m.x, m.y); s.rotate(m.hoek);
      s.beginPath(); s.ellipse(0, 0, m.maat, m.maat * 0.62, 0, 0, 7); s.fill();
      // een lichte rand zodat de afdruk ook op een donker pad te zien is
      s.strokeStyle = "rgba(120,95,60,0.6)"; s.lineWidth = 1;
      s.beginPath(); s.ellipse(0, 0, m.maat, m.maat * 0.62, 0, 0, 7); s.stroke();
      // een paar kloddertjes eromheen
      s.beginPath(); s.arc(m.maat * 0.7, -m.maat * 0.5, 1.3, 0, 7); s.fill();
      s.beginPath(); s.arc(-m.maat * 0.6, m.maat * 0.4, 1.1, 0, 7); s.fill();
      s.restore();
      s.globalAlpha = 1;
    }
  }

  // De druppels die na de bui van de bladeren tikken (een kort vallend streepje).
  function tekenBladDruppels() {
    s.lineCap = "round";
    for (var i = 0; i < T.bladDruppels.length; i++) {
      var d = T.bladDruppels[i];
      s.globalAlpha = Math.max(0, Math.min(0.9, d.leven));
      s.strokeStyle = "#cdeaff";
      s.lineWidth = d.r * 0.8;
      s.beginPath(); s.moveTo(d.x, d.y - d.r * 2.4); s.lineTo(d.x, d.y); s.stroke();
      s.globalAlpha = 1;
    }
  }

  // De druppels die bij het smelten van de sneeuw vallen.
  function tekenSneeuwSmelt() {
    s.lineCap = "round";
    for (var i = 0; i < T.sneeuwSmeltDruppels.length; i++) {
      var d = T.sneeuwSmeltDruppels[i];
      s.globalAlpha = Math.max(0, Math.min(0.85, d.leven * 0.85));
      s.strokeStyle = "#e8f4ff";
      s.lineWidth = 1.5;
      s.beginPath(); s.moveTo(d.x, d.y - 6); s.lineTo(d.x, d.y); s.stroke();
      s.globalAlpha = 1;
    }
  }

  // De sneeuw die op de grond blijft liggen. Een zachte, koele waas over de bodem plus
  // hier en daar een ophoping, zodat je ziet dat de laag dikker en dunner wordt.
  function tekenSneeuwGrond() {
    if (!(T.sneeuwLaag > 0)) return;
    var m = T.wereld;
    s.save();
    s.fillStyle = "rgba(238,245,255," + (0.10 + 0.28 * T.sneeuwLaag).toFixed(3) + ")";
    s.fillRect(0, 0, m.b, m.h);
    // een paar sneeuwophopingen die met de laag meegroeien
    var r = rnd(4242);
    var aantal = Math.round(m.b * m.h / 42000 * (0.4 + T.sneeuwLaag * 0.6));
    for (var i = 0; i < aantal; i++) {
      var x = tussen(r, 0, m.b), y = tussen(r, 0, m.h);
      var w = tussen(r, 16, 40) * (0.6 + T.sneeuwLaag * 0.6);
      s.fillStyle = "rgba(248,252,255,0.5)";
      s.beginPath(); s.ellipse(x, y, w, w * 0.28, 0, 0, 7); s.fill();
    }
    s.restore();
  }

  // De sneeuw die op de takken van de bomen blijft liggen (een laag op de kruin).
  function tekenSneeuwTakken() {
    if (!(T.sneeuwLaag > 0)) return;
    var cx = Math.max(0, Math.min(T.wereld.b - DB, T.cam.x));
    var cy = Math.max(0, Math.min(T.wereld.h - DH, T.cam.y));
    for (var i = 0; i < T.decor.length; i++) {
      var d = T.decor[i];
      if (d.t !== "boom" || !d.spr) continue;
      if (d.x < cx - 60 || d.x > cx + DB + 60 || d.y < cy - 60 || d.y > cy + DH + 60) continue;
      var h = HOOGTE[d.spr === BEELDEN["boom-den"] ? "boom-den" : "boom-loof"] * d.g;
      var topy = d.y - h + 8;
      var w = h * 0.30 * (0.7 + T.sneeuwLaag * 0.5);
      s.fillStyle = "rgba(250,253,255," + (0.35 + 0.4 * T.sneeuwLaag).toFixed(3) + ")";
      s.beginPath(); s.ellipse(d.x, topy, w, w * 0.42, 0, 0, 7); s.fill();
      s.beginPath(); s.ellipse(d.x - w * 0.5, topy + h * 0.12, w * 0.7, w * 0.3, 0, 0, 7); s.fill();
      s.beginPath(); s.ellipse(d.x + w * 0.5, topy + h * 0.12, w * 0.7, w * 0.3, 0, 0, 7); s.fill();
    }
  }

  // ---------------------------------------------------------------- v4.9: het jaar rond
  // De boomkruin van een sieraad: de maat en de plek van de kruin, gebruikt voor de
  // bloesem en de herfstkleuren.
  function kruinVan(d) {
    if (!d.spr) return null;
    var h = HOOGTE[d.spr === BEELDEN["boom-den"] ? "boom-den" : "boom-loof"] * d.g;
    return { x: d.x, y: d.y - h * 0.62, w: h * 0.30 };
  }
  function zichtVenster() {
    return { x: Math.max(0, Math.min(T.wereld.b - DB, T.cam.x)),
             y: Math.max(0, Math.min(T.wereld.h - DH, T.cam.y)) };
  }
  // Een willekeurige zichtbare boom, om bloesem of een eikel uit te laten vallen.
  function kiesBoomInBeeld() {
    if (!T.decor || !T.decor.length) return null;
    var v = zichtVenster();
    var kand = [];
    for (var i = 0; i < T.decor.length; i++) {
      var d = T.decor[i];
      if (d.t !== "boom" || !d.spr) continue;
      if (d.x < v.x - 40 || d.x > v.x + DB + 40 || d.y < v.y - 40 || d.y > v.y + DH + 40) continue;
      kand.push(d);
    }
    if (!kand.length) return null;
    return kand[Math.floor(Math.random() * kand.length)];
  }
  // Roze en witte bloesem op de takken (lente). Na de lente is het weer gewoon blad.
  function tekenBlossemTakken() {
    if (!seizoenUitzicht("bloesem")) return;
    var v = zichtVenster();
    for (var i = 0; i < T.decor.length; i++) {
      var d = T.decor[i];
      if (d.t !== "boom" || !d.spr) continue;
      if (d.x < v.x - 60 || d.x > v.x + DB + 60 || d.y < v.y - 60 || d.y > v.y + DH + 60) continue;
      var k = kruinVan(d);
      if (!k) continue;
      var nr = (Math.floor((d.x + d.y) % 6) + 6) % 6;   // stabiel per boom
      for (var b = 0; b < 6; b++) {
        var a = b * 1.047 + nr * 0.4;
        var px = k.x + Math.cos(a) * k.w * 0.68;
        var py = k.y + Math.sin(a) * k.w * 0.42;
        var maat = k.w * (0.30 + ((b + nr) % 3) * 0.06);
        s.fillStyle = (b % 3 === 0) ? "rgba(255,255,255,0.92)" : "rgba(255,201,224,0.9)";
        s.beginPath(); s.arc(px, py, maat, 0, 7); s.fill();
        s.fillStyle = "rgba(255,240,246,0.75)";
        s.beginPath(); s.arc(px - maat * 0.3, py - maat * 0.3, maat * 0.45, 0, 7); s.fill();
      }
      // een los bloesemtakje onderaan de kruin
      s.strokeStyle = "rgba(150,110,80,0.5)"; s.lineWidth = 1.6;
      s.beginPath(); s.moveTo(k.x - k.w * 0.5, k.y + k.w * 0.3);
      s.quadraticCurveTo(k.x, k.y + k.w * 0.5, k.x + k.w * 0.5, k.y + k.w * 0.28); s.stroke();
    }
  }
  // De bomen in hun herfstkleed: de kruin kleurt rood, oranje en goud (herfst).
  function tekenHerfstTakken() {
    if (seizoenHuidig() !== "herfst") return;
    var v = zichtVenster();
    var kleuren = ["rgba(200,96,40,0.85)", "rgba(224,146,44,0.85)", "rgba(176,72,32,0.8)", "rgba(212,176,60,0.8)"];
    for (var i = 0; i < T.decor.length; i++) {
      var d = T.decor[i];
      if (d.t !== "boom" || !d.spr) continue;
      if (d.x < v.x - 60 || d.x > v.x + DB + 60 || d.y < v.y - 60 || d.y > v.y + DH + 60) continue;
      var k = kruinVan(d);
      if (!k) continue;
      var nr = (Math.floor((d.x * 7 + d.y) % 4) + 4) % 4;
      for (var b = 0; b < 7; b++) {
        var a = b * 0.9 + nr * 0.5;
        var px = k.x + Math.cos(a) * k.w * 0.6;
        var py = k.y + Math.sin(a) * k.w * 0.4;
        s.fillStyle = kleuren[(b + nr) % kleuren.length];
        s.beginPath(); s.arc(px, py, k.w * 0.34, 0, 7); s.fill();
      }
    }
  }
  // De bloesembladeren die loslaten en naar beneden dwarrelen (lente).
  function tekenBloesems() {
    for (var i = 0; i < T.bloesems.length; i++) {
      var bl = T.bloesems[i];
      s.save(); s.translate(bl.x, bl.y); s.rotate(bl.rot);
      s.fillStyle = bl.kleur;
      s.beginPath(); s.ellipse(0, 0, bl.maat, bl.maat * 0.6, 0, 0, 7); s.fill();
      s.restore();
    }
  }
  // Hoog gras met aren dat meebeweegt in de wind (zomer). Duidelijk anders dan de andere
  // seizoenen: het hele veld staat vol hoge halmen.
  function tekenHoogGras() {
    if (!seizoenUitzicht("hoogGras")) return;
    var v = zichtVenster();
    var x0 = Math.floor(v.x / 26) * 26, y0 = Math.floor(v.y / 26) * 26;
    var fase = T.grasFase || 0;
    for (var gy = y0; gy < v.y + DH + 26; gy += 26) {
      for (var gx = x0; gx < v.x + DB + 26; gx += 26) {
        var px = gx + (((gx * 13 + gy * 7) % 11) - 5);
        var py = gy + (((gx * 5 + gy * 17) % 11) - 5);
        var hoog = 16 + ((gx + gy) % 9);
        var zwaai = Math.sin(fase + px * 0.05 + py * 0.02) * 4;
        s.strokeStyle = ((gx + gy) % 2 === 0) ? "rgba(96,140,54,0.85)" : "rgba(122,168,70,0.85)";
        s.lineWidth = 1.8;
        s.beginPath(); s.moveTo(px, py); s.quadraticCurveTo(px + zwaai * 0.5, py - hoog * 0.5, px + zwaai, py - hoog); s.stroke();
        s.fillStyle = "rgba(205,177,90,0.9)";
        s.beginPath(); s.ellipse(px + zwaai, py - hoog, 1.6, 3.2, zwaai * 0.06, 0, 7); s.fill();
      }
    }
  }
  // Een hooibaal op de open plek (zomer).
  function tekenHooibaal(h) {
    s.save(); s.translate(h.x, h.y); s.rotate(h.hoek || 0); s.scale(h.maat || 1, h.maat || 1);
    s.fillStyle = "rgba(30,50,20,0.2)";
    s.beginPath(); s.ellipse(0, 7, 27, 8, 0, 0, 7); s.fill();
    s.fillStyle = "#c9a445";
    rond(0, 0, 26, 12, 8); s.fill();
    s.fillStyle = "#d8b95c";
    rond(0, -1, 22, 9, 6); s.fill();
    s.strokeStyle = "rgba(120,90,40,0.7)"; s.lineWidth = 1.4;
    s.beginPath(); s.moveTo(-16, -8); s.lineTo(-16, 8); s.moveTo(0, -10); s.lineTo(0, 10); s.moveTo(16, -8); s.lineTo(16, 8); s.stroke();
    s.strokeStyle = "rgba(160,128,58,0.8)";
    for (var i = -2; i <= 2; i++) { s.beginPath(); s.moveTo(24, i * 4); s.lineTo(30, i * 4 + 1); s.stroke(); }
    s.restore();
  }
  // De eikels die uit de bomen vallen en op de grond tikken (herfst).
  function tekenEikelsVal() {
    for (var i = 0; i < T.eikelsVal.length; i++) {
      var e = T.eikelsVal[i];
      s.save(); s.translate(e.x, e.y); s.rotate(e.rot || 0);
      s.globalAlpha = Math.max(0, Math.min(1, e.leven));
      s.fillStyle = "#7a5230";
      s.beginPath(); s.ellipse(0, -3, 4.2, 2.6, 0, 0, 7); s.fill();
      s.fillStyle = "#c8923f";
      s.beginPath(); s.ellipse(0, 1.5, 3.4, 4.4, 0, 0, 7); s.fill();
      s.globalAlpha = 1;
      s.restore();
    }
  }
  // Het eigen dier van dit seizoen (v4.9). Elk seizoen een ander dier.
  function tekenSeizoenDier() {
    var sd = T.seizoenDier;
    if (!sd) return;
    s.save(); s.translate(sd.x, sd.y);
    s.fillStyle = "rgba(30,50,20,0.2)";
    s.beginPath(); s.ellipse(0, 4, 14, 5, 0, 0, 7); s.fill();
    if (sd.soort === "lam") tekenLam(sd);
    else if (sd.soort === "libelle") tekenLibelle(sd);
    else if (sd.soort === "egel") tekenEgel(sd);
    else tekenRoodborst(sd);
    s.restore();
  }
  function tekenLam(sd) {
    var bob = Math.sin(sd.fase * 3) * 1.5;
    s.translate(0, -bob);
    s.strokeStyle = "#e8e4da"; s.lineWidth = 3; s.lineCap = "round";
    var poten = [-8, -3, 4, 9];
    for (var i = 0; i < poten.length; i++) { s.beginPath(); s.moveTo(poten[i], -6); s.lineTo(poten[i], 3); s.stroke(); }
    s.fillStyle = "#f2efe6";
    s.beginPath(); s.ellipse(0, -12, 13, 9, 0, 0, 7); s.fill();
    s.fillStyle = "#2c2620";
    s.beginPath(); s.arc(11, -16, 6, 0, 7); s.fill();
    s.fillStyle = "#e8e4da";
    s.beginPath(); s.ellipse(8, -21, 2.4, 4.5, -0.5, 0, 7); s.fill();
    s.beginPath(); s.ellipse(14, -21, 2.4, 4.5, 0.5, 0, 7); s.fill();
    s.fillStyle = "#fff"; s.beginPath(); s.arc(13, -16, 1.4, 0, 7); s.fill();
    s.fillStyle = "#1a1410"; s.beginPath(); s.arc(13, -16, 0.8, 0, 7); s.fill();
    s.fillStyle = "#f2efe6"; s.beginPath(); s.arc(-13, -12, 3.4, 0, 7); s.fill();
  }
  function tekenLibelle(sd) {
    var zweef = Math.sin(sd.fase * 2.4) * 4;
    s.translate(0, -24 - zweef);
    var fl = Math.sin(sd.fase * 18) * 0.5;
    s.fillStyle = "rgba(190,225,235,0.6)";
    s.save(); s.rotate(-0.5 + fl);
    s.beginPath(); s.ellipse(-2, -6, 4, 12, 0.3, 0, 7); s.fill();
    s.beginPath(); s.ellipse(-2, 6, 4, 12, -0.3, 0, 7); s.fill();
    s.restore();
    s.save(); s.rotate(0.5 - fl);
    s.beginPath(); s.ellipse(2, -6, 4, 12, -0.3, 0, 7); s.fill();
    s.beginPath(); s.ellipse(2, 6, 4, 12, 0.3, 0, 7); s.fill();
    s.restore();
    s.fillStyle = "#3a7a8a";
    s.beginPath(); s.ellipse(0, 0, 3, 12, 0, 0, 7); s.fill();
    s.fillStyle = "#2c5a66"; s.beginPath(); s.arc(0, -12, 4, 0, 7); s.fill();
    s.fillStyle = "#1a2a30";
    s.beginPath(); s.arc(-2, -13, 1.4, 0, 7); s.fill();
    s.beginPath(); s.arc(2, -13, 1.4, 0, 7); s.fill();
  }
  function tekenEgel(sd) {
    // een paar eikels die hij verzamelt
    s.fillStyle = "#c8923f"; s.beginPath(); s.ellipse(-16, 0, 3.4, 4.4, 0, 0, 7); s.fill();
    s.fillStyle = "#7a5230"; s.beginPath(); s.ellipse(-16, -3, 4.2, 2.6, 0, 0, 7); s.fill();
    s.fillStyle = "#c8923f"; s.beginPath(); s.ellipse(-23, 2, 3, 3.8, 0, 0, 7); s.fill();
    s.fillStyle = "#7a5836";
    s.beginPath(); s.ellipse(0, -8, 15, 11, 0, 0, 7); s.fill();
    s.strokeStyle = "#4a3620"; s.lineWidth = 1.4;
    for (var i = 0; i < 12; i++) {
      var a = Math.PI + (i / 11) * Math.PI;
      s.beginPath(); s.moveTo(Math.cos(a) * 13, -8 + Math.sin(a) * 9); s.lineTo(Math.cos(a) * 18, -8 + Math.sin(a) * 13); s.stroke();
    }
    s.fillStyle = "#c9a878"; s.beginPath(); s.arc(13, -4, 4, 0, 7); s.fill();
    s.fillStyle = "#241a10"; s.beginPath(); s.arc(15, -4, 1.4, 0, 7); s.fill();
    s.strokeStyle = "#7a5836"; s.lineWidth = 2.4;
    s.beginPath(); s.moveTo(-6, 1); s.lineTo(-6, 4); s.moveTo(4, 1); s.lineTo(4, 4); s.stroke();
  }
  function tekenRoodborst(sd) {
    var hop = Math.abs(Math.sin(sd.fase * 3)) * 3;
    s.translate(0, -hop);
    s.strokeStyle = "#3a2c1a"; s.lineWidth = 1.6;
    s.beginPath(); s.moveTo(-2, -4); s.lineTo(-2, 3); s.moveTo(3, -4); s.lineTo(3, 3); s.stroke();
    s.fillStyle = "#8a6a44";
    s.beginPath(); s.ellipse(0, -12, 10, 9, 0, 0, 7); s.fill();
    s.fillStyle = "#e0602c";
    s.beginPath(); s.ellipse(2, -10, 6, 6.5, 0, 0, 7); s.fill();
    s.fillStyle = "#5a4630";
    s.beginPath(); s.arc(5, -20, 6, 0, 7); s.fill();
    s.fillStyle = "#7a5c3c"; s.beginPath(); s.arc(5, -18, 5, 0, 7); s.fill();
    s.fillStyle = "#f2f2ee"; s.beginPath(); s.arc(7, -21, 1.3, 0, 7); s.fill();
    s.fillStyle = "#1a1410"; s.beginPath(); s.arc(7.4, -21, 0.7, 0, 7); s.fill();
    s.fillStyle = "#e0a83c";
    s.beginPath(); s.moveTo(11, -20); s.lineTo(15, -19); s.lineTo(11, -18); s.closePath(); s.fill();
    s.fillStyle = "#5a4630";
    s.beginPath(); s.moveTo(-9, -14); s.lineTo(-16, -8); s.lineTo(-8, -8); s.closePath(); s.fill();
  }

  // v4.9: het jaar rond bijwerken — de bloesem die loslaat, de eikels die vallen, het
  // gras dat wuift en het ijs op de plas. Dit raakt de missie zelf niet aan.
  function seizoenVerdiepingStap(dt) {
    var seizoen = seizoenHuidig();
    T.grasFase = (T.grasFase || 0) + dt * 1.6;

    // 1. Bloesem die loslaat en dwarrelt (lente).
    if (seizoenUitzicht("bloesem", seizoen)) {
      T.bloesemTikker = (T.bloesemTikker || 0) - dt;
      if (T.bloesemTikker <= 0 && T.bloesems.length < 44) {
        T.bloesemTikker = tussen(Math.random, 0.1, 0.3);
        var boom = kiesBoomInBeeld();
        var kb = boom ? kruinVan(boom) : null;
        if (kb) {
          T.bloesems.push({ x: kb.x + tussen(Math.random, -kb.w * 0.7, kb.w * 0.7),
            y: kb.y + tussen(Math.random, -kb.w * 0.3, kb.w * 0.3),
            vy: tussen(Math.random, 20, 38), zwaai: tussen(Math.random, 14, 30),
            fase: tussen(Math.random, 0, 6.28), rot: tussen(Math.random, 0, 6.28),
            rotv: tussen(Math.random, -2, 2), maat: tussen(Math.random, 2.4, 3.8),
            kleur: Math.random() < 0.5 ? "#ffd3e2" : "#ffffff" });
        }
      }
    }
    for (var b = T.bloesems.length - 1; b >= 0; b--) {
      var bl = T.bloesems[b];
      bl.fase += dt * 2.2;
      bl.x += Math.sin(bl.fase) * bl.zwaai * dt;
      bl.y += bl.vy * dt;
      bl.rot += bl.rotv * dt;
      if (bl.y > T.wereld.h - 8) T.bloesems.splice(b, 1);
    }

    // 2. Eikels die uit de bomen vallen en op de grond tikken (herfst).
    if (seizoenUitzicht("eikelsVallen", seizoen)) {
      T.eikelTikker = (T.eikelTikker || 0) - dt;
      if (T.eikelTikker <= 0 && T.eikelsVal.length < 26) {
        T.eikelTikker = tussen(Math.random, 0.5, 1.5);
        var boomE = kiesBoomInBeeld();
        if (boomE) {
          T.eikelsVal.push({ x: boomE.x + tussen(Math.random, -16, 16),
            y: boomE.y - 20, vy: tussen(Math.random, 10, 30),
            grond: boomE.y + 4, op: false, leven: 1, rot: tussen(Math.random, 0, 6.28) });
        }
      }
    }
    var t = T.tammi;
    for (var e = T.eikelsVal.length - 1; e >= 0; e--) {
      var ek = T.eikelsVal[e];
      if (!ek.op) {
        ek.vy += 240 * dt;
        ek.y += ek.vy * dt;
        ek.rot += dt * 4;
        if (ek.y >= ek.grond) {
          ek.op = true; ek.y = ek.grond; ek.leven = 1;
          var af = afstand(t.x, t.y, ek.x, ek.y);
          var sterkte = Math.max(0.08, 1 - af / 420);
          if (GELUID && GELUID.eikelTik) GELUID.eikelTik(sterkte);
        }
      } else {
        ek.leven -= dt * 0.22;
        if (ek.leven <= 0) T.eikelsVal.splice(e, 1);
      }
    }

    // 3. De dichte plas (winter): kraken onder je poten, uitglijden en je herstellen.
    ijsStap(dt);

    // 4. Het eigen dier van dit seizoen ademt en beweegt mee.
    if (T.seizoenDier) T.seizoenDier.fase += dt;
  }

  // Sta ik op het ijs? Alleen in de winter, als de plas dicht is.
  function opHetIjs(x, y) {
    if (!T.plas) return false;
    if (!seizoenUitzicht("dichtePlas")) return false;
    var dx = (x - T.plas.x) / T.plas.r;
    var dy = (y - T.plas.y) / (T.plas.r * 0.56);
    return (dx * dx + dy * dy) <= 1.0;
  }
  // Op het ijs kraakt het onder je poten; af en toe glijd je uit en herstel je je weer.
  function ijsStap(dt) {
    var t = T.tammi;
    T.opIjs = opHetIjs(t.x, t.y);
    if (T.opIjs && t.vaart > 0.1) {
      T.ijsStapTeller = (T.ijsStapTeller || 0) + t.vaart * dt;
      if (T.ijsStapTeller >= 44) {
        T.ijsStapTeller = 0;
        if (GELUID && GELUID.ijsKraak) GELUID.ijsKraak(0.7);
      }
      T.ijskraakTeller = (T.ijskraakTeller || 0) + dt;
      if (T.ijsslip <= 0 && T.ijskraakTeller > tussen(Math.random, 1.4, 2.8)) {
        T.ijskraakTeller = 0;
        T.ijsslip = 0.55;
        T.ijsslipHoek = (t.hoek - Math.PI / 2) + tussen(Math.random, -0.35, 0.35);
        if (GELUID && GELUID.ijsKraak) GELUID.ijsKraak(1);
        meldKort("Tammi glijdt uit op het gladde ijs!");
      }
    }
    if (T.ijsslip > 0) {
      T.ijsslip -= dt;
      var dr = Math.max(0, T.ijsslip / 0.55);
      var glij = 160 * dr;
      t.x = Math.max(16, Math.min(T.wereld.b - 16, t.x + Math.cos(T.ijsslipHoek) * glij * dt));
      t.y = Math.max(16, Math.min(T.wereld.h - 16, t.y + Math.sin(T.ijsslipHoek) * glij * dt));
      if (T.ijsslip <= 0) meldKort("Tammi vindt haar evenwicht terug.");
    }
  }

  // De regenboog na een flinke bui. Hij staat in het scherm (niet in de wereld), boven
  // het bos, en verdwijnt na een poosje weer.
  function tekenRegenboog() {
    if (!T.regenboog) return;
    var kleuren = ["#e2564a", "#e9a93c", "#f0d94a", "#4a9040", "#3a76c4", "#7a4aa8"];
    var midx = DB * 0.5;
    var midy = DH * 0.72;          // het middelpunt onder het scherm, zodat de boog klopt
    var straal = DH * 0.62;
    var a = Math.max(0, Math.min(1, T.regenboogTijd / 2)) * 0.5;
    s.save();
    s.globalAlpha = a;
    s.lineWidth = 7;
    for (var i = 0; i < kleuren.length; i++) {
      s.strokeStyle = kleuren[i];
      s.beginPath();
      s.arc(midx, midy, straal - i * 7, Math.PI * 1.08, Math.PI * 1.92);
      s.stroke();
    }
    s.restore();
  }


  // De heksenkring: een kring paddenstoelen met daaronder het mycelium als een fijne
  // kring van draden in het mos.
  function tekenHeksenkring(hk) {
    if (!hk) return;
    s.save();
    s.strokeStyle = "rgba(242,240,214,0.38)"; s.lineWidth = 1.6;
    s.beginPath(); s.ellipse(hk.x, hk.y, hk.straal, hk.straal * 0.62, 0, 0, 7); s.stroke();
    s.strokeStyle = "rgba(232,232,200,0.20)";
    s.beginPath(); s.ellipse(hk.x, hk.y, hk.straal * 0.68, hk.straal * 0.42, 0, 0, 7); s.stroke();
    for (var i = 0; i < hk.paddenstoelen.length; i++) {
      var p = hk.paddenstoelen[i];
      tekenPaddenstoel(p.x, p.y, p.maat);
    }
    s.restore();
  }
  function tekenPaddenstoel(x, y, maat) {
    s.save(); s.translate(x, y); s.scale(maat, maat);
    s.fillStyle = "rgba(30,50,20,0.22)";
    s.beginPath(); s.ellipse(0, 1, 7, 2.5, 0, 0, 7); s.fill();
    s.fillStyle = "#f0e6d0";
    s.fillRect(-2, -8, 4, 9);
    s.fillStyle = "#b4512e";
    s.beginPath(); s.moveTo(-8, -8); s.quadraticCurveTo(0, -20, 8, -8); s.closePath(); s.fill();
    s.fillStyle = "#d9703f";
    s.beginPath(); s.moveTo(-8, -8); s.quadraticCurveTo(-2, -16, 2, -8); s.closePath(); s.fill();
    s.fillStyle = "rgba(255,250,235,0.85)";
    s.beginPath(); s.arc(-3, -11, 1.3, 0, 7); s.fill();
    s.beginPath(); s.arc(4, -10, 1.1, 0, 7); s.fill();
    s.restore();
  }

  // Een steen langs de beek met mos dat dikker is geworden (kleur en dikte groeien mee).
  function tekenMosSteen(ms) {
    var dikte = (REGELS && REGELS.mosDikte) ? REGELS.mosDikte(ms.stap) : (ms.stap / 4);
    s.save(); s.translate(ms.x, ms.y);
    s.fillStyle = "rgba(30,40,20,0.22)";
    s.beginPath(); s.ellipse(0, 8, 26, 8, 0, 0, 7); s.fill();
    s.fillStyle = "#8a8577";
    s.beginPath(); s.ellipse(0, 0, 26, 16, 0, 0, 7); s.fill();
    s.fillStyle = "#a49f90";
    s.beginPath(); s.ellipse(-7, -4, 15, 9, 0, 0, 7); s.fill();
    if (ms.stap > 0) {
      var kleuren = ["#9ab86a", "#7ba548", "#5f8c34", "#467022"];
      var kleur = kleuren[Math.max(0, Math.min(3, ms.stap - 1))];
      s.globalAlpha = 0.5 + dikte * 0.45;
      s.fillStyle = kleur;
      s.beginPath();
      s.ellipse(0, -dikte * 7, 24 * (0.78 + dikte * 0.22), 9 + dikte * 7, 0, 0, 7);
      s.fill();
      s.globalAlpha = 1;
      var pluk = 6 + Math.round(dikte * 9);
      for (var i = 0; i < pluk; i++) {
        var a = (i / pluk) * Math.PI * 2;
        var px = Math.cos(a) * 17, py = -dikte * 7 + Math.sin(a) * (7 + dikte * 6) - 2;
        s.fillStyle = kleur;
        s.beginPath(); s.arc(px, py, 2.4 + dikte * 2.2, 0, 7); s.fill();
      }
    }
    s.restore();
  }

  // Een nestje in de boom. In de lente kruipen de jongen eruit (meer naarmate je vaker
  // komt); buiten de lente is het nestje leeg.
  function tekenNest(nest) {
    var seizoen = (window.TammiExtra && window.TammiExtra.seizoenNu) ? window.TammiExtra.seizoenNu() : "zomer";
    var lente = (REGELS && REGELS.nestBewoond) ? REGELS.nestBewoond(seizoen) : (seizoen === "lente");
    s.save(); s.translate(nest.x, nest.y);
    // de tak waaraan het nest hangt
    s.strokeStyle = "#6a4a26"; s.lineWidth = 5; s.lineCap = "round";
    s.beginPath(); s.moveTo(-46, -30); s.quadraticCurveTo(0, -44, 46, -34); s.stroke();
    // het nestje van gevlochten takjes
    s.fillStyle = "#8a6a3c";
    s.beginPath(); s.ellipse(0, 0, 20, 12, 0, 0, 7); s.fill();
    s.fillStyle = "#6f5230";
    s.beginPath(); s.ellipse(0, -2, 14, 8, 0, 0, 7); s.fill();
    s.strokeStyle = "#5e4626"; s.lineWidth = 2;
    s.beginPath(); s.ellipse(0, -3, 16, 9, 0, 0, 7); s.stroke();
    if (lente && nest.stap > 0) {
      var aantal = Math.max(1, (REGELS && REGELS.nestJongen) ? REGELS.nestJongen(nest.stap) : nest.stap);
      var span = 22;
      for (var i = 0; i < aantal; i++) {
        var jx = (aantal === 1) ? 0 : (-span / 2 + i * (span / (aantal - 1)));
        var jy = -9 - Math.min(6, nest.stap * 1.3);
        s.fillStyle = "#e0b56a";
        s.beginPath(); s.arc(jx, jy, 4 + nest.stap * 0.4, 0, 7); s.fill();
        s.fillStyle = "#e08a2e";
        s.beginPath(); s.moveTo(jx - 2, jy); s.lineTo(jx + 2, jy); s.lineTo(jx, jy + 4); s.closePath(); s.fill();
        s.fillStyle = "#241a10";
        s.beginPath(); s.arc(jx - 1.4, jy - 1, 0.9, 0, 7); s.fill();
        s.beginPath(); s.arc(jx + 1.4, jy - 1, 0.9, 0, 7); s.fill();
      }
    }
    s.restore();
  }

  function tekenSteen(naam, x, y, maat) {
    var m = maat || 13;
    s.save(); s.translate(x, y);
    // schaduw op de grond
    s.fillStyle = "rgba(30,40,20,0.20)";
    s.beginPath(); s.ellipse(1, m * 0.55, m * 1.05, m * 0.42, 0, 0, 7); s.fill();
    if (naam === "vuursteen") {
      s.fillStyle = "#4a4f56"; s.beginPath(); s.ellipse(0, 0, m, m * 0.72, 0.1, 0, 7); s.fill();
      s.fillStyle = "#6d747d"; s.beginPath(); s.ellipse(-m * 0.25, -m * 0.2, m * 0.5, m * 0.34, 0.2, 0, 7); s.fill();
      s.strokeStyle = "rgba(220,226,232,0.7)"; s.lineWidth = Math.max(1, m * 0.10);
      s.beginPath(); s.moveTo(-m * 0.7, -m * 0.1); s.lineTo(m * 0.5, m * 0.28); s.stroke();
    } else if (naam === "kwarts") {
      s.fillStyle = "#eef2f4";
      s.beginPath(); s.moveTo(-m * 0.5, m * 0.6); s.lineTo(-m * 0.35, -m * 0.4);
      s.lineTo(0, -m * 0.85); s.lineTo(m * 0.4, -m * 0.3); s.lineTo(m * 0.5, m * 0.6); s.closePath(); s.fill();
      s.strokeStyle = "rgba(150,170,190,0.7)"; s.lineWidth = 1;
      s.beginPath(); s.moveTo(0, -m * 0.85); s.lineTo(0, m * 0.6); s.moveTo(-m * 0.35, -m * 0.4); s.lineTo(m * 0.4, -m * 0.3); s.stroke();
    } else if (naam === "glimmer") {
      s.fillStyle = "#8a8f98"; s.beginPath(); s.ellipse(0, 0, m, m * 0.7, 0, 0, 7); s.fill();
      s.fillStyle = "#c9cfd8";
      for (var gl = 0; gl < 4; gl++) {
        s.beginPath(); s.ellipse(-m * 0.4 + gl * m * 0.28, -m * 0.2 + (gl % 2) * m * 0.35, m * 0.22, m * 0.12, 0.4, 0, 7); s.fill();
      }
      s.strokeStyle = "rgba(255,255,255,0.85)"; s.lineWidth = 1;
      s.beginPath(); s.moveTo(-m * 0.6, m * 0.1); s.lineTo(m * 0.4, -m * 0.3); s.stroke();
    } else if (naam === "graniet") {
      s.fillStyle = "#b9b6ad"; s.beginPath(); s.ellipse(0, 0, m, m * 0.74, 0.1, 0, 7); s.fill();
      // korrels
      var kor = ["#8a8681", "#55524e", "#d9d5cc", "#6f6a60"];
      for (var k2 = 0; k2 < 9; k2++) {
        var ka = k2 * 2.1;
        s.fillStyle = kor[k2 % kor.length];
        s.beginPath(); s.arc(Math.cos(ka) * m * 0.5, Math.sin(ka) * m * 0.34, Math.max(1, m * 0.09), 0, 7); s.fill();
      }
    } else if (naam === "leisteen") {
      s.fillStyle = "#55564f"; rond(0, 0, m, m * 0.62, 4); s.fill();
      s.fillStyle = "#6a6b62";
      for (var le = 0; le < 3; le++) { rond(0, -m * 0.3 + le * m * 0.3, m * 0.9, m * 0.06, 2); s.fill(); }
      s.strokeStyle = "rgba(210,210,200,0.5)"; s.lineWidth = 1; rond(0, 0, m, m * 0.62, 4); s.stroke();
    } else if (naam === "kalksteen") {
      s.fillStyle = "#e8e2d2"; s.beginPath(); s.ellipse(0, 0, m, m * 0.7, 0, 0, 7); s.fill();
      s.strokeStyle = "#b8ae94"; s.lineWidth = Math.max(1, m * 0.09);
      s.beginPath();
      for (var ka2 = 0; ka2 < 20; ka2++) { var krr = ka2 * 0.32; s.lineTo(-m * 0.15 + Math.cos(krr) * krr, -m * 0.05 + Math.sin(krr) * krr); }
      s.stroke();
    } else if (naam === "basalt") {
      s.fillStyle = "#3d4348"; rond(0, 0, m * 0.9, m * 0.85, 3); s.fill();
      s.strokeStyle = "#5a6168"; s.lineWidth = 1.4;
      s.beginPath(); s.moveTo(0, 0); s.lineTo(-m * 0.5, -m * 0.4); s.moveTo(0, 0); s.lineTo(m * 0.5, -m * 0.4);
      s.moveTo(0, 0); s.lineTo(0, m * 0.6); s.stroke();
      s.fillStyle = "#585f66"; s.beginPath(); s.arc(0, 0, m * 0.13, 0, 7); s.fill();
    } else if (naam === "zandsteen") {
      s.fillStyle = "#dccf9e"; rond(0, 0, m, m * 0.7, 4); s.fill();
      s.fillStyle = "rgba(180,160,110,0.6)";
      for (var za = 0; za < 14; za++) { s.beginPath(); s.arc(Math.cos(za * 1.7) * m * 0.6, Math.sin(za) * m * 0.4, 1, 0, 7); s.fill(); }
    } else if (naam === "obsidiaan") {
      s.fillStyle = "#1c1e22"; s.beginPath(); s.ellipse(0, 0, m, m * 0.72, 0.1, 0, 7); s.fill();
      s.fillStyle = "rgba(120,150,180,0.5)"; s.beginPath(); s.ellipse(-m * 0.3, -m * 0.25, m * 0.4, m * 0.16, 0.5, 0, 7); s.fill();
      s.strokeStyle = "rgba(255,255,255,0.55)"; s.lineWidth = 1;
      s.beginPath(); s.moveTo(-m * 0.55, m * 0.2); s.lineTo(m * 0.35, -m * 0.45); s.stroke();
    } else { // barnsteen
      s.fillStyle = "#e0a93c"; s.beginPath(); s.ellipse(0, 0, m * 0.85, m * 0.7, 0.1, 0, 7); s.fill();
      s.fillStyle = "rgba(255,236,170,0.6)"; s.beginPath(); s.ellipse(-m * 0.2, -m * 0.2, m * 0.35, m * 0.24, 0.4, 0, 7); s.fill();
      s.fillStyle = "#6a4a12"; s.beginPath(); s.ellipse(m * 0.15, m * 0.1, m * 0.1, m * 0.07, 0, 0, 7); s.fill();
    }
    s.restore();
  }
  // Het feestteken in de wereld: een klein herkenbaar teken per feestdag.
  function tekenFeestTeken(x, y) {
    var f = feestVandaag();
    if (!f) return;
    var m = 14;
    s.save(); s.translate(x, y);
    s.fillStyle = "rgba(30,40,20,0.20)";
    s.beginPath(); s.ellipse(1, m * 0.6, m, m * 0.4, 0, 0, 7); s.fill();
    var teken = f.teken;
    if (teken === "kerstboom") {
      s.fillStyle = "#3a6b2e";
      s.beginPath(); s.moveTo(0, -m); s.lineTo(m * 0.8, m * 0.5); s.lineTo(-m * 0.8, m * 0.5); s.closePath(); s.fill();
      s.fillStyle = "#6b4020"; s.fillRect(-m * 0.12, m * 0.4, m * 0.24, m * 0.3);
      s.fillStyle = "#e9a93c"; stip(0, -m * 0.3, m * 0.14, "#e9a93c"); stip(-m * 0.3, m * 0.1, m * 0.12, "#d23c3c"); stip(m * 0.3, m * 0.15, m * 0.12, "#4a90d9");
    } else if (teken === "pepernoot") {
      s.fillStyle = "#a9743a"; s.beginPath(); s.ellipse(0, 0, m * 0.7, m * 0.6, 0, 0, 7); s.fill();
      s.fillStyle = "#7a4f24"; s.beginPath(); s.ellipse(0, 0, m * 0.7, m * 0.6, 0, 0, 7); s.clip();
      for (var pp = 0; pp < 6; pp++) { s.beginPath(); s.arc(Math.cos(pp) * m * 0.4, Math.sin(pp * 1.3) * m * 0.4, m * 0.08, 0, 7); s.fill(); }
    } else if (teken === "nieuwjaar") {
      s.fillStyle = "#e9a93c"; sterVorm(0, 0, m); s.fill();
      s.fillStyle = "#fff3c4"; sterVorm(0, 0, m * 0.5); s.fill();
    } else if (teken === "ei") {
      s.fillStyle = "#f0e0c0"; s.beginPath(); s.ellipse(0, 0, m * 0.68, m * 0.85, 0, 0, 7); s.fill();
      s.fillStyle = "#d24f8a"; stip(-m * 0.3, -m * 0.2, m * 0.14, "#d24f8a"); stip(m * 0.25, m * 0.15, m * 0.14, "#4a90d9"); stip(0, m * 0.4, m * 0.12, "#e9a93c");
    } else if (teken === "zon") {
      s.fillStyle = "#f3c53a"; s.beginPath(); s.arc(0, 0, m * 0.6, 0, 7); s.fill();
      s.strokeStyle = "#f3c53a"; s.lineWidth = 2;
      for (var zo = 0; zo < 8; zo++) { var za2 = zo / 8 * Math.PI * 2;
        s.beginPath(); s.moveTo(Math.cos(za2) * m * 0.72, Math.sin(za2) * m * 0.72); s.lineTo(Math.cos(za2) * m, Math.sin(za2) * m); s.stroke(); }
    } else { // blad
      s.fillStyle = "#c06a2a";
      s.beginPath(); s.moveTo(0, -m); s.quadraticCurveTo(m, -m * 0.2, 0, m); s.quadraticCurveTo(-m, -m * 0.2, 0, -m); s.fill();
      s.strokeStyle = "#8a4a18"; s.lineWidth = 1.2; s.beginPath(); s.moveTo(0, -m); s.lineTo(0, m); s.stroke();
    }
    s.restore();
  }
  function tekenRuine(r) {
    s.save(); s.translate(r.x, r.y);
    if (!T.ruineOpen) {
      var gl = s.createRadialGradient(0, -4, 2, 0, -4, 46);
      gl.addColorStop(0, "rgba(180,170,150,0.30)");
      gl.addColorStop(1, "rgba(160,150,130,0)");
      s.fillStyle = gl;
      s.beginPath(); s.ellipse(0, -4, 46, 26, 0, 0, Math.PI * 2); s.fill();
    }
    // Omgevallen stenen muur: een rij blokken, deels verzakt.
    var blokken = [
      { x: -34, y: -6, w: 15, h: 12, a: -0.10 },
      { x: -18, y: -10, w: 14, h: 13, a: 0.05 },
      { x: -2, y: -6, w: 15, h: 12, a: -0.06 },
      { x: 14, y: -2, w: 16, h: 11, a: 0.12 },
      { x: 30, y: 2, w: 13, h: 10, a: 0.20 }
    ];
    for (var bi = 0; bi < blokken.length; bi++) {
      var bk = blokken[bi];
      s.save(); s.translate(bk.x, bk.y); s.rotate(bk.a);
      s.fillStyle = "#8d8a82";
      s.fillRect(-bk.w / 2, -bk.h / 2, bk.w, bk.h);
      s.fillStyle = "rgba(60,66,58,0.45)";
      s.fillRect(-bk.w / 2, bk.h / 2 - 3, bk.w, 3);
      // mosplekje
      s.fillStyle = "rgba(96,140,58,0.55)";
      s.beginPath(); s.ellipse(-bk.w * 0.2, -bk.h * 0.28, bk.w * 0.22, 2.2, 0, 0, Math.PI * 2); s.fill();
      s.restore();
    }
    s.restore();
  }

  // Vlinders fladderen rond een vast punt heen en weer.
  function vlinderPlek(vl) {
    var t = (performance.now ? performance.now() : 0) / 1000;
    return { x: vl.x0 + Math.sin(t * 1.6 + vl.fase) * 34,
             y: vl.y0 + Math.cos(t * 2.1 + vl.fase) * 22 };
  }
  function tekenVlinderInWereld(vl) {
    var p = vlinderPlek(vl);
    var kleur = KLEUR_VLINDER[vl.soort % KLEUR_VLINDER.length];
    var slag = Math.abs(Math.sin((performance.now ? performance.now() : 0) / 90 + vl.fase));
    var wend = Math.sin((performance.now ? performance.now() : 0) / 300 + vl.fase);
    s.save(); s.translate(p.x, p.y);
    s.rotate(wend * 0.3);
    var vw = 5 + slag * 4;
    s.fillStyle = kleur;
    s.beginPath(); s.ellipse(-vw, -1.5, vw * 0.55, 5, -0.5, 0, Math.PI * 2); s.fill();
    s.beginPath(); s.ellipse(vw, -1.5, vw * 0.55, 5, 0.5, 0, Math.PI * 2); s.fill();
    s.fillStyle = "rgba(40,30,20,0.85)";
    s.beginPath(); s.ellipse(0, 0, 1.4, 4.2, 0, 0, Math.PI * 2); s.fill();
    s.restore();
  }
  var KLEUR_VLINDER = ["#f4d03f", "#c0392b", "#e67e22", "#d35400",
                       "#f5f5dc", "#e8b04b", "#7d5a2a", "#ff8c42"];

  // ---------------------------------------------------------------- ronde 2: werelddecor
  // Diep-bos-zone: donkergroene waas met een rand van hoge bomen.
  function tekenDiepZone() {
    var z = T.diep;
    // De Schaduw-vacht ziet in de diep-bos-zone beter: de waas is er half zo donker.
    var demp = vachtIs("schaduw") ? 0.5 : 1;
    var g = s.createRadialGradient(z.x, z.y, z.r * 0.2, z.x, z.y, z.r);
    g.addColorStop(0, "rgba(10,40,14," + (0.42 * demp).toFixed(3) + ")");
    g.addColorStop(0.7, "rgba(14,48,18," + (0.30 * demp).toFixed(3) + ")");
    g.addColorStop(1, "rgba(20,60,24,0)");
    s.fillStyle = g;
    s.beginPath(); s.arc(z.x, z.y, z.r, 0, Math.PI * 2); s.fill();
    var n = Math.max(10, Math.round(z.r / 26));
    for (var i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2;
      var tx = z.x + Math.cos(a) * z.r;
      var ty = z.y + Math.sin(a) * z.r;
      var h = 46 + (i % 3) * 12;
      s.fillStyle = "#24421f";
      s.beginPath(); s.moveTo(tx, ty - h); s.lineTo(tx - 13, ty + 6); s.lineTo(tx + 13, ty + 6); s.closePath(); s.fill();
      s.fillStyle = "rgba(20,40,18,0.9)";
      s.fillRect(tx - 2, ty + 4, 4, 8);
    }
  }
  // Labyrint-hagen: donkergroene blokken.
  function tekenHagen() {
    for (var i = 0; i < T.muren.length; i++) {
      var m = T.muren[i];
      s.fillStyle = "#1f3a1c";
      rond(m.x + m.b / 2, m.y + m.h / 2, m.b / 2, m.h / 2, 5); s.fill();
      s.fillStyle = "rgba(80,120,60,0.5)";
      rond(m.x + m.b / 2, m.y + 3, Math.max(2, m.b / 2 - 2), 3, 3); s.fill();
    }
  }
  // Bessenstruik.
  function tekenBes(b) {
    if (b.op) return;
    s.fillStyle = "#2e6b2a";
    s.beginPath(); s.arc(b.x, b.y - 6, 15, 0, 7); s.fill();
    s.fillStyle = "#8a3b2a";
    for (var i = 0; i < 6; i++) {
      var a = i / 6 * Math.PI * 2;
      s.beginPath(); s.arc(b.x + Math.cos(a) * 9, b.y - 6 + Math.sin(a) * 8, 3, 0, 7); s.fill();
    }
  }
  // Regenboogbel met een klein regenboogje erboven.
  function tekenBel(b) {
    if (b.op) return;
    var zweef = Math.sin(T.tammi.loop * 2) * 4;
    var kleuren = ["#e2564a", "#e9a93c", "#f0d94a", "#4a9040", "#3a76c4", "#7a4aa8"];
    for (var i = 0; i < kleuren.length; i++) {
      s.strokeStyle = kleuren[i]; s.lineWidth = 2;
      s.beginPath();
      s.arc(b.x - 12 + i * 4, b.y - 30 + zweef, 10 + i * 0.4, Math.PI, 0);
      s.stroke();
    }
    s.fillStyle = "#7fd14f";
    s.beginPath(); s.arc(b.x, b.y + zweef, 10, 0, 7); s.fill();
    s.strokeStyle = "rgba(40,80,30,0.7)"; s.lineWidth = 1.5; s.stroke();
    s.fillStyle = "#cfe6c3";
    s.beginPath(); s.arc(b.x - 3, b.y - 3 + zweef, 3, 0, 7); s.fill();
  }
  // ---------------------------------------------------------------- vijf dieren met een eigen leven
  // Ronde 12 (v4.5): een haas op zijn vaste plek, een specht die je hoort voor je hem
  // ziet, een vossenjong dat je op afstand volgt, een reiger die op een vis wacht en
  // een eendenfamilie dat het pad oversteekt. De regels staan in voortgang.js (REGELS),
  // zodat een gewone proef ze kan natrekken zonder browser.
  function regelsSpechtVolume(af) { return (REGELS && REGELS.spechtVolume) ? REGELS.spechtVolume(af) : Math.max(0, 1 - af / 640); }
  function regelsHaasHupt(af) { return (REGELS && REGELS.haasHupt) ? REGELS.haasHupt(af) : af < 96; }
  function regelsVosAfstand(g) { return (REGELS && REGELS.vosAfstand) ? REGELS.vosAfstand(g) : 290; }
  function regelsReigerKlaar(sec) { return (REGELS && REGELS.reigerSlaatToe) ? REGELS.reigerSlaatToe(sec) : sec >= 3; }
  function regelsEendenWachten(af) { return (REGELS && REGELS.eendenWachten) ? REGELS.eendenWachten(af) : af < 92; }
  // --- v4.6: de vijf natuurverschijnselen ---
  function regelsHeksenkring(ondergrond, seizoen, rol) {
    return (REGELS && REGELS.heksenkring) ? REGELS.heksenkring(ondergrond, seizoen, rol) : (ondergrond === "mos" && rol < 0.12);
  }
  function regelsSchuilZin(dier) { return (REGELS && REGELS.schuilZin) ? REGELS.schuilZin(dier) : "Ik schuil even tot de regen voorbij is."; }
  function heksenkringUitleg() { return (REGELS && REGELS.HEKSENKRING_UITLEG) ? REGELS.HEKSENKRING_UITLEG : "Een kring paddenstoelen in het mos."; }
  // --- v4.7: de zes sfeerdetails ---
  function regelsSchudNaRegen(nuRegen, netRegen) {
    return (REGELS && REGELS.schudNaRegen) ? REGELS.schudNaRegen(nuRegen, netRegen) : (!nuRegen && !!netRegen);
  }
  function regelsHijgNaMissie(gebruikt, totaal) {
    return (REGELS && REGELS.hijgNaMissie) ? REGELS.hijgNaMissie(gebruikt, totaal) : false;
  }
  function regelsDrijfOpWater(soort) {
    return (REGELS && REGELS.drijfOpWater) ? REGELS.drijfOpWater(soort) : (soort === "beek" || soort === "plas");
  }
  function regelsMuggenActief(seizoen, uur, bijPlas) {
    return (REGELS && REGELS.muggenActief) ? REGELS.muggenActief(seizoen, uur, bijPlas) : false;
  }
  function regelsAdemWolken(seizoen) {
    return (REGELS && REGELS.ademWolken) ? REGELS.ademWolken(seizoen) : (seizoen === "winter");
  }
  function regelsKampvuurGloed(heeftVuur) {
    return (REGELS && REGELS.kampvuurGloed) ? REGELS.kampvuurGloed(heeftVuur) : !!heeftVuur;
  }
  // --- v4.8: de zes nieuwe sfeerdetails ---
  function regelsVlinderLandt(seizoen, stil, bijBloemen) {
    return (REGELS && REGELS.vlinderLandt) ? REGELS.vlinderLandt(seizoen, stil, bijBloemen) : false;
  }
  function regelsBladDruppelt(naBuiSeconden) {
    return (REGELS && REGELS.bladDruppelt) ? REGELS.bladDruppelt(naBuiSeconden) : false;
  }
  function regelsModderSpoor(nat, bijWater) {
    return (REGELS && REGELS.modderSpoor) ? REGELS.modderSpoor(nat, bijWater) : (!!nat || !!bijWater);
  }
  function regelsBijenActief(seizoen, bijBloemen) {
    return (REGELS && REGELS.bijenActief) ? REGELS.bijenActief(seizoen, bijBloemen) : false;
  }
  function regelsSneeuwLaag(seizoen, uur) {
    return (REGELS && REGELS.sneeuwLaag) ? REGELS.sneeuwLaag(seizoen, uur) : 0;
  }
  function regelsSneeuwSmelt(seizoen, uur) {
    return (REGELS && REGELS.sneeuwSmelt) ? REGELS.sneeuwSmelt(seizoen, uur) : false;
  }
  function regelsRegenboogNaBui(flinkeBui, zonSchijnt) {
    return (REGELS && REGELS.regenboogNaBui) ? REGELS.regenboogNaBui(flinkeBui, zonSchijnt) : (!!flinkeBui && !!zonSchijnt);
  }
  // Hulpjes voor de nieuwe sfeerdetails (v4.8): staat er een bloem in de buurt van Tammi,
  // is ze bij het water, en schijnt de zon door?
  function bijBloemen() {
    var t = T.tammi;
    var bl = T.bloemen || [];
    for (var i = 0; i < bl.length; i++) {
      if (afstand(t.x, t.y, bl[i].x, bl[i].y) < 150) return true;
    }
    return false;
  }
  function bijWater() {
    var t = T.tammi;
    if (T.plas && afstand(t.x, t.y, T.plas.x, T.plas.y) < T.plas.r + 70) return true;
    if (T.beek) {
      var nat = T.beek.nieuw ? T.beek.nieuwPad : T.beek.oud;
      for (var p = 1; p < nat.length; p++) {
        if (afstand(t.x, t.y, nat[p].x, nat[p].y) < 90) return true;
      }
    }
    return false;
  }
  function zonSchijnt() { return !regentNu() && !isDonker(); }
  // Het seizoen van nu (via extra.js), en het uur van de dag (of een nagebootst uur
  // voor de proef en de schermafbeeldingen).
  function seizoenHuidig() {
    return (window.TammiExtra && window.TammiExtra.seizoenNu) ? window.TammiExtra.seizoenNu() : "zomer";
  }
  // v4.9: heeft dit seizoen dit bijzondere uiterlijk? (bloesem, hoog gras, vallende
  // eikels, een dichte plas). De regel zelf staat in extra.js, zodat een proef hem
  // zonder browser kan natrekken.
  function seizoenUitzicht(naam, seizoen) {
    var X = window.TammiExtra;
    var s = seizoen || seizoenHuidig();
    return !!(X && X.SEIZOEN_UITZICHT && X.SEIZOEN_UITZICHT[naam] && X.SEIZOEN_UITZICHT[naam](s));
  }
  function uurNu() {
    if (typeof T.uurOverride === "number") return T.uurOverride;
    return new Date().getHours();
  }
  // Het weer van een dag geleden (0 = vandaag, -1 = gisteren). Nodig om te weten of
  // het net geregend heeft, zodat de beek zijn loop kan kiezen.
  function dagWeerVoor(offset) {
    if (!REGELS || !REGELS.dagNummer || !REGELS.dagWeer) return "droog";
    return REGELS.dagWeer(REGELS.dagNummer(Date.now()) + (offset | 0));
  }
  // Regent het nu? Het weer van vandaag of het thema van dit hoofdstuk. In de loop
  // van een missie kan een bui ophouden (T.buiVoorbij): dan is het droog en schudt
  // Tammi het water van zich af.
  function regentNu() {
    if (T.buiVoorbij) return false;
    if (T.dagWeer === "regen") return true;
    var th = themaNu();
    return !!(th && th.weer === "regen");
  }
  // ---------------------------------------------------------------- geluid van de omgeving (v5.0)
  // Is Tammi onder een boom? Dan tikt de regen hoog op de bladeren; op de open plek klinkt
  // het lager op de grond. We kijken naar de dichtstbijzijnde boom in het decor.
  function onderBoom() {
    var t = T.tammi;
    for (var i = 0; i < T.decor.length; i++) {
      var d = T.decor[i];
      if (d.t !== "boom") continue;
      if (Math.abs(d.x - t.x) < 72 && Math.abs(d.y - t.y) < 72) return true;
    }
    return false;
  }
  // Open plek met hoog gras (zomer): dan ruist de wind laag door het gras in plaats van
  // hoger door de takken. Hoog gras is er alleen in de zomer (seizoensuiterlijk 'hoogGras').
  function openPlekMetGras() {
    if (!seizoenUitzicht("hoogGras")) return false;
    return !onderBoom();
  }
  // Het weer bepaalt de klank van het deuntje. Tijdens een flinke bui (onweer) komt er
  // spanning in de muziek. De tabel en de regel staan in geluid.js.
  function huidigWeerCode() {
    if (!GELUID || !GELUID.weerMuziekCode) return "droog";
    var th = themaNu();
    return GELUID.weerMuziekCode(th ? th.weer : "geen", T.dagWeer, !!T.flinkeBui);
  }
  // v5.0: de omgeving klinkt mee — regen op bladeren of grond, wind door gras of takken,
  // een kerkklok in de verte en de dieren in de buurt. Alles uit de synthesizer.
  function bosKlankStap(dt) {
    // 1. de regen tikt: onder een boom hoog op de bladeren, op de open plek lager op de grond
    if (regentNu()) {
      T.regenKlankTijd = (T.regenKlankTijd || 0) + dt;
      if (T.regenKlankTijd >= 0.9) {
        T.regenKlankTijd = 0;
        if (GELUID && GELUID.regenTik) GELUID.regenTik(onderBoom() ? "blad" : "grond");
      }
    } else {
      T.regenKlankTijd = 1.1;   // bij een volgende bui begint het snel
    }
    // 2. de wind ruist: op de open plek met hoog gras laag, tussen de bomen hoger
    T.windKlankTijd = (T.windKlankTijd || 0) + dt;
    if (T.windKlankTijd >= 11) {
      T.windKlankTijd = 0;
      if (GELUID && GELUID.windDoor) GELUID.windDoor(openPlekMetGras() ? "gras" : "takken");
    }
    // 3. de kerkklok in de verte: alleen als het rustig is (geen baas, niet in de regen) en
    //    alleen als het uur net verspringt.
    var uur = uurNu();
    if (T.klokUur !== uur) {
      var isBaas = !!(MISSIES[T.mi] && (MISSIES[T.mi].baas || T.eindbaasActief));
      var rustig = !isBaas && !regentNu();
      T.klokUur = uur;
      if (rustig && GELUID && GELUID.kerkklok) GELUID.kerkklok(uur);
    }
    // 4. de dieren in de buurt laten hun eigen geluid horen, ook als je ze niet ziet.
    dierGeluidStap(dt);
  }
  // Welk dier is het dichtst bij? Dat dier laat zijn eigen geluid horen, zachter naarmate
  // het verder weg is. Er is een korte wachttijd tussen twee geluidjes.
  function dierGeluidStap(dt) {
    if (!GELUID || !GELUID.speelDier) return;
    var t = T.tammi, besteAf = 1e9, soort = null;
    function kijk(ent, s, straal) {
      if (!ent || typeof ent.x !== "number") return;
      var af = afstand(t.x, t.y, ent.x, ent.y);
      if (af < straal && af < besteAf) { besteAf = af; soort = s; }
    }
    kijk(T.haas, "haas", 460);
    kijk(T.reiger, "reiger", 460);
    kijk(T.eenden && T.eenden.kop, "eenden", 460);
    kijk(T.specht, "specht", 460);
    kijk(T.vos, "vos", 460);
    kijk(T.das, "das", 460);
    kijk(T.sven, "eekhoorn", 460);
    if (T.seizoenDier) kijk(T.seizoenDier, T.seizoenDier.soort, 460);
    // De bezoekers uit de verhaallijn (Sven, Boris, de oude uil, Vlek) hebben voorrang:
    // zie je ze lopen, dan hoor je meteen wie het is.
    if (T.bezoeker && T.bezoeker.naam) {
      var nm = T.bezoeker.naam;
      var vsoort = (nm === "sven") ? "eekhoorn" : (nm === "boris") ? "wasbeer"
        : (nm === "uil") ? "uil" : (nm === "vlek") ? "hondenjong" : nm;
      if (GELUID.dierKlank && GELUID.dierKlank(vsoort)) { soort = vsoort; besteAf = Math.min(besteAf, 260); }
    }
    T.dierKlankTijd = (T.dierKlankTijd || 0) + dt;
    if (T.dierKlankTijd >= 3.2 && soort) {
      T.dierKlankTijd = 0;
      var sterkte = Math.max(0.15, 1 - besteAf / 460);
      GELUID.speelDier(soort, sterkte);
    }
  }

  // De twee lopen van de beek: de oude loop en de nieuwe loop na een regenbui. Ze
  // wijken flink van elkaar af, zodat je meteen ziet dat hij anders loopt.
  function beekPaden() {
    var m = T.wereld;
    var oud = [
      { x: 0, y: m.h * 0.60 },
      { x: m.b * 0.25, y: m.h * 0.71 },
      { x: m.b * 0.50, y: m.h * 0.62 },
      { x: m.b * 0.75, y: m.h * 0.73 },
      { x: m.b, y: m.h * 0.64 }
    ];
    var nieuw = [
      { x: 0, y: m.h * 0.60 },
      { x: m.b * 0.25, y: m.h * 0.49 },
      { x: m.b * 0.50, y: m.h * 0.82 },
      { x: m.b * 0.75, y: m.h * 0.56 },
      { x: m.b, y: m.h * 0.74 }
    ];
    return { oud: oud, nieuw: nieuw };
  }

  // De vijf natuurverschijnselen bijwerken (v4.6): mos groeit als je langs de steen
  // komt, nestjes groeien in de lente en de beek kabbelt zolang je in de buurt bent.
  function natuurVerschijnselenStap(dt) {
    var t = T.tammi;
    var X = window.TammiExtra || {};
    // Mos op de beekstenen: kom je langs de steen, dan wordt het mos een stap dikker.
    if (T.mosStenen) {
      for (var i = 0; i < T.mosStenen.length; i++) {
        var ms = T.mosStenen[i];
        if (ms.gezien) continue;
        if (afstand(t.x, t.y, ms.x, ms.y) < 90) {
          ms.gezien = true;
          var nieuweStap = (X.mosGroeiEen) ? X.mosGroeiEen(ms.sleutel) : 0;
          if (nieuweStap > ms.stap) {
            ms.stap = nieuweStap;
            meldKort("Het mos op de steen is een stukje dikker geworden.");
            klinkt("vondst");
          }
        }
      }
    }
    // Nestjes: kom je in de lente langs een nest, dan groeien de jongen een stap.
    if (T.nesten) {
      var seizoen = (X.seizoenNu) ? X.seizoenNu() : "zomer";
      var lente = (REGELS && REGELS.nestBewoond) ? REGELS.nestBewoond(seizoen) : (seizoen === "lente");
      for (var n = 0; n < T.nesten.length; n++) {
        var nest = T.nesten[n];
        if (nest.gezien || !lente) continue;
        if (afstand(t.x, t.y, nest.x, nest.y) < 90) {
          nest.gezien = true;
          var ns = (X.nestGroeiEen) ? X.nestGroeiEen(nest.sleutel) : 0;
          if (ns > nest.stap) {
            nest.stap = ns;
            meldKort("De jonge vogels in het nestje zijn een beetje gegroeid.");
            klinkt("vondst");
            if (GELUID && GELUID.piep) GELUID.piep(nest.stap);
          }
        }
      }
    }
    // De beek: loop je langs het water, dan hoor je hem kabbelen — anders na een regenbui.
    if (T.beek) {
      T.beekKabbelTijd = Math.max(0, (T.beekKabbelTijd || 0) - dt);
      var nat = T.beek.nieuw ? T.beek.nieuwPad : T.beek.oud;
      var dichtbij = false;
      for (var p = 1; p < nat.length; p++) {
        if (afstand(t.x, t.y, nat[p].x, nat[p].y) < 150) { dichtbij = true; break; }
      }
      if (dichtbij && T.beekKabbelTijd <= 0 && bosgeluidAan()) {
        T.beekKabbelTijd = 1.6;
        if (GELUID && GELUID.beekKabbel) GELUID.beekKabbel(T.beek.nieuw);
      }
    }
  }

  // Muggenwolkjes boven de plas starten: alleen in de zomer, 's avonds, bij de plas.
  function muggenStart() {
    T.muggen = [];
    if (!T.plas) return;
    if (!regelsMuggenActief(seizoenHuidig(), uurNu(), true)) return;
    var aantal = 14 + Math.floor(Math.random() * 8);
    for (var i = 0; i < aantal; i++) {
      var cx = T.plas.x + tussen(Math.random, -22, 22);
      var cy = T.plas.y - tussen(Math.random, 6, 34);
      T.muggen.push({
        cx: cx, cy: cy, x: cx, y: cy,
        bx: tussen(Math.random, 8, 36), by: tussen(Math.random, 5, 18),
        fase: tussen(Math.random, 0, 6.28), maat: tussen(Math.random, 0.7, 1.4)
      });
    }
    T.mugLeven = tussen(Math.random, 18, 30);
    T.mugTikker = tussen(Math.random, 6, 16);
  }

  // De zes sfeerdetails bijwerken (v4.7): water afschudden na de regen, hijgen na een
  // zware missie, de drijvende bladeren, de muggen, de ademwolkjes en het geknetter
  // van het vuur. Dit raakt de missie zelf niet aan.
  function sfeerDetailsStap(dt) {
    var t = T.tammi;
    // De bui houdt na een tijdje op; daarna schudt Tammi het water van zich af.
    if (!T.buiVoorbij && T.buiDuur > 0) {
      var mm = MISSIES[T.mi];
      if (mm && (mm.tijd - T.tijd) >= T.buiDuur) T.buiVoorbij = true;
    }
    // 1. water afschudden als het net ophield met regenen
    var regen = regentNu();
    if (regelsSchudNaRegen(regen, T.wasRegen)) {
      T.schudWater = SCHUD_DUUR;
      for (var d = 0; d < 18; d++) {
        var a = d / 18 * Math.PI * 2;
        T.waterDruppels.push({
          x: t.x + Math.cos(a) * 8, y: t.y - 44 + Math.sin(a) * 10,
          vx: Math.cos(a) * tussen(Math.random, 60, 140),
          vy: Math.sin(a) * tussen(Math.random, 50, 110) - 40,
          r: tussen(Math.random, 2.2, 3.4), leven: 1
        });
      }
      if (GELUID && GELUID.waterSchud) GELUID.waterSchud();
    }
    T.wasRegen = regen;
    if (T.schudWater > 0) T.schudWater = Math.max(0, T.schudWater - dt);

    // 2. hijgen na een lange of snelle missie
    if (T.hijg > 0) {
      T.hijg = Math.max(0, T.hijg - dt);
      T.hijgTikker = Math.max(0, T.hijgTikker - dt);
      if (T.hijgTikker <= 0) {
        T.hijgTikker = 0.7;
        if (GELUID && GELUID.puf) GELUID.puf();
      }
    }

    // 3. de drijvende bladeren bewegen mee met het water en draaien langzaam rond
    for (var b = 0; b < T.drijfBladeren.length; b++) {
      var bl = T.drijfBladeren[b];
      bl.hoek += bl.rothaast * dt;
      if (bl.soort === "beek") {
        bl.t += dt * 0.012;
        if (bl.t > 1) bl.t -= 1;
      } else {
        bl.plasHoek += dt * 0.05 * (bl.rothaast < 0 ? -1 : 1);
      }
    }

    // 4. muggen: ze dansen een tijdje en verdwijnen dan; later komen ze terug
    if (T.muggen.length > 0) {
      T.mugLeven = Math.max(0, T.mugLeven - dt);
      if (T.mugLeven <= 0) T.muggen = [];
    } else {
      T.mugTikker = Math.max(0, (T.mugTikker || 0) - dt);
      if (T.mugTikker <= 0) muggenStart();
    }
    for (var m = 0; m < T.muggen.length; m++) {
      var mg = T.muggen[m];
      mg.fase += dt * 3.5;
      mg.x = mg.cx + Math.cos(mg.fase) * mg.bx;
      mg.y = mg.cy + Math.sin(mg.fase * 1.7) * mg.by;
    }

    // 5. ademwolkjes en waterdruppels vervagen
    for (var a2 = T.adem.length - 1; a2 >= 0; a2--) {
      var p = T.adem[a2];
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.leven -= dt * 0.9; p.maat += dt * 12;
      if (p.leven <= 0) T.adem.splice(a2, 1);
    }
    for (var w = T.waterDruppels.length - 1; w >= 0; w--) {
      var dr = T.waterDruppels[w];
      dr.x += dr.vx * dt; dr.y += dr.vy * dt; dr.vy += 160 * dt;
      dr.leven -= dt * 0.8;
      if (dr.leven <= 0) T.waterDruppels.splice(w, 1);
    }

    // 6. het geknetter van een vuur als Tammi er in de buurt is
    var vuurDichtbij = false;
    var vuurtjes = [T.kampvuur, T.hutvuur];
    for (var v = 0; v < vuurtjes.length; v++) {
      if (vuurtjes[v] && afstand(t.x, t.y, vuurtjes[v].x, vuurtjes[v].y) < 240) { vuurDichtbij = true; break; }
    }
    T.vuurKnetterTijd = Math.max(0, (T.vuurKnetterTijd || 0) - dt);
    if (vuurDichtbij && T.vuurKnetterTijd <= 0 && bosgeluidAan() && regelsKampvuurGloed(true)) {
      T.vuurKnetterTijd = tussen(Math.random, 0.9, 2.0);
      if (GELUID && GELUID.knetter) GELUID.knetter();
    }
  }

  // De bijen van deze missie: een paar bijen die van bloem naar bloem vliegen. Alleen
  // in de lente en de zomer, en alleen als er echt bloemen staan (v4.8).
  function bijenStart() {
    T.bijen = [];
    var seizoen = seizoenHuidig();
    var bl = T.bloemen || [];
    if (!regelsBijenActief(seizoen, bl.length > 0)) return;
    var aantal = Math.max(1, Math.min(4, Math.floor(bl.length / 2)));
    var rb = rnd(1000 + (T.mi | 0) * 919);
    for (var i = 0; i < aantal; i++) {
      var van = Math.floor(rb() * bl.length) % bl.length;
      var naar = Math.floor(rb() * bl.length) % bl.length;
      T.bijen.push({
        van: van, naar: naar, t: rb(), snel: tussen(rb, 0.09, 0.16),
        x: bl[van].x, y: bl[van].y - 14, fase: tussen(rb, 0, 6.28),
        zoom: tussen(rb, 1.0, 3.0)
      });
    }
  }

  // De zes nieuwe sfeerdetails bijwerken (v4.8): de vlinder die op de neus landt, het
  // nadruppelen van de bladeren, de moddersporen, de bijen, de sneeuw die smelt en de
  // regenboog na een flinke bui. Dit raakt de missie zelf niet aan.
  function sfeerDetails2Stap(dt) {
    var t = T.tammi;
    var seizoen = seizoenHuidig();
    var uur = uurNu();

    // --- 1. vlinder op de neus (lente/zomer, bij bloemen, alleen als Tammi stil staat) ---
    if (T.vlinderNeus) {
      var magBlijven = (seizoen === "lente" || seizoen === "zomer") && t.vaart <= 0.1;
      if (!magBlijven) {
        T.vlinderNeus = null;   // hij vliegt op
        klinkt("tik");
      } else {
        T.vlinderNeus.fase += dt * 6;
      }
    } else {
      T.vlinderTikker = Math.max(0, (T.vlinderTikker || 0) - dt);
      if (T.vlinderTikker <= 0 && regelsVlinderLandt(seizoen, T.stil, bijBloemen())) {
        T.vlinderNeus = { kant: (t.kijk >= 0 ? "neus" : "oor"), fase: 0 };
        T.vlinderTikker = tussen(Math.random, 10, 20);
      }
    }

    // --- 2. regen die van de bladeren druppelt (nog even nadat de bui ophield) ---
    if (T.buiVoorbij && T.naBuiTijd < 0) {
      T.naBuiTijd = 0;
      T.flinkeBui = (T.buiDuur >= 45);
    }
    if (T.naBuiTijd >= 0) T.naBuiTijd += dt;
    if (regelsBladDruppelt(T.naBuiTijd)) {
      T.bladDruppelTijd = Math.max(0, (T.bladDruppelTijd || 0) - dt);
      if (T.bladDruppelTijd <= 0) {
        T.bladDruppelTijd = tussen(Math.random, 0.35, 1.1);
        var dx2 = t.x + tussen(Math.random, -DB / 2, DB / 2);
        var dy2 = t.y + tussen(Math.random, -DH / 2, DH / 2);
        T.bladDruppels.push({ x: dx2, y: Math.max(24, dy2 - 70),
          vy: tussen(Math.random, 120, 210), r: tussen(Math.random, 2, 3.2), leven: 1 });
        if (T.bladDruppels.length > 50) T.bladDruppels.shift();
        if (bosgeluidAan() && GELUID && GELUID.bladDruppel) GELUID.bladDruppel();
      }
    }
    for (var bd = T.bladDruppels.length - 1; bd >= 0; bd--) {
      var drp = T.bladDruppels[bd];
      drp.y += drp.vy * dt;
      drp.leven -= dt * 0.7;
      if (drp.leven <= 0 || drp.y > T.wereld.h - 6) T.bladDruppels.splice(bd, 1);
    }

    // --- 3. moddersporen waar Tammi liep (op natte grond of langs het water) ---
    var nat = regentNu() || (T.naBuiTijd >= 0 && T.naBuiTijd <= 60);
    T.natteGrond = regelsModderSpoor(nat, bijWater());
    if (t.vaart > 0.1 && T.natteGrond) {
      T.modderTeller = (T.modderTeller || 0) + t.vaart * dt;
      if (T.modderTeller >= 46) {
        T.modderTeller = 0;
        T.modderSporen.push({ x: t.x, y: t.y + 7, hoek: t.hoek,
          maat: tussen(Math.random, 4, 6), leven: 1 });
        if (T.modderSporen.length > 60) T.modderSporen.shift();
      }
    }
    for (var msp = T.modderSporen.length - 1; msp >= 0; msp--) {
      T.modderSporen[msp].leven -= dt * 0.05;
      if (T.modderSporen[msp].leven <= 0) T.modderSporen.splice(msp, 1);
    }

    // --- 4. bijen van bloem naar bloem (lente/zomer, alleen waar bloemen staan) ---
    if (T.bijen.length) {
      var bl3 = T.bloemen || [];
      for (var bi = 0; bi < T.bijen.length; bi++) {
        var bj = T.bijen[bi];
        var van = bl3[bj.van], naar = bl3[bj.naar];
        if (!van || !naar) continue;
        bj.t += bj.snel * dt;
        if (bj.t >= 1) {
          bj.t -= 1;
          bj.van = bj.naar;
          bj.naar = Math.floor(Math.random() * bl3.length) % bl3.length;
          van = bl3[bj.van]; naar = bl3[bj.naar];
        }
        bj.fase += dt * 8;
        bj.x = van.x + (naar.x - van.x) * bj.t + Math.sin(bj.fase + bj.t * 6) * 12;
        bj.y = van.y - 16 + (naar.y - van.y) * bj.t + Math.cos(bj.fase + bj.t * 5) * 8;
        bj.zoom -= dt;
        if (bj.zoom <= 0) {
          bj.zoom = tussen(Math.random, 2.5, 5.5);
          if (afstand(t.x, t.y, bj.x, bj.y) < 260 && bosgeluidAan() && GELUID && GELUID.bijZoom) GELUID.bijZoom();
        }
      }
    } else if (regelsBijenActief(seizoen, (T.bloemen || []).length > 0)) {
      bijenStart();
    }

    // --- 5. sneeuw die blijft liggen en in de middag smelt ---
    T.sneeuwLaag = regelsSneeuwLaag(seizoen, uur);
    if (regelsSneeuwSmelt(seizoen, uur) && T.sneeuwLaag > 0) {
      T.sneeuwSmeltTijd = Math.max(0, (T.sneeuwSmeltTijd || 0) - dt);
      if (T.sneeuwSmeltTijd <= 0) {
        T.sneeuwSmeltTijd = tussen(Math.random, 0.4, 1.2);
        T.sneeuwSmeltDruppels.push({ x: t.x + tussen(Math.random, -DB / 2, DB / 2),
          y: t.y - tussen(Math.random, 40, 120), vy: tussen(Math.random, 90, 160), leven: 1 });
        if (T.sneeuwSmeltDruppels.length > 40) T.sneeuwSmeltDruppels.shift();
      }
    }
    for (var sd = T.sneeuwSmeltDruppels.length - 1; sd >= 0; sd--) {
      var sdd = T.sneeuwSmeltDruppels[sd];
      sdd.y += sdd.vy * dt; sdd.leven -= dt * 0.9;
      if (sdd.leven <= 0) T.sneeuwSmeltDruppels.splice(sd, 1);
    }

    // --- 6. regenboog na een flinke bui terwijl de zon doorbreekt (één keer per bui) ---
    if (T.regenboogTijd > 0) {
      T.regenboogTijd = Math.max(0, T.regenboogTijd - dt);
      if (T.regenboogTijd <= 0) T.regenboog = null;
    } else if (!T.regenboogGedaan && T.buiVoorbij && T.naBuiTijd >= 0
      && regelsRegenboogNaBui(T.flinkeBui, zonSchijnt())) {
      T.regenboog = { leven: 1 };
      T.regenboogTijd = 14;
      T.regenboogGedaan = true;
    }
  }

  function dierenStap(dt) {
    var t = T.tammi;
    var X = window.TammiExtra || {};
    // Regent het? Dan zoeken de dieren een schuilplaats en blijven daar zitten. Zodra
    // het droog is, gaan ze terug naar hun gewone plek.
    var regen = regentNu();

    // --- de haas: blijft zitten tot je te dichtbij komt, dan hupt hij een stukje weg ---
    if (T.haas) {
      var ha = T.haas;
      if (regen) {
        // Hij schuilt onder de struik en hupt nu niet weg.
        ha.schuil = true; ha.hup = 0;
        ha.x += (ha.schuilx - ha.x) * Math.min(1, dt * 4);
        ha.y += (ha.schuily - ha.y) * Math.min(1, dt * 4);
      } else {
        ha.schuil = false;
        var afh = afstand(t.x, t.y, ha.x, ha.y);
        if (afh < 320) ha.kijk = (t.x >= ha.x) ? 1 : -1;
        if (ha.hup > 0) {
          ha.hup = Math.max(0, ha.hup - dt);
          ha.x += (ha.doelx - ha.x) * Math.min(1, dt * 5);
          ha.y += (ha.doely - ha.y) * Math.min(1, dt * 5);
        } else if (regelsHaasHupt(afh)) {
          var ddx = ha.x - t.x, ddy = ha.y - t.y;
          var ll = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
          ha.doelx = Math.max(60, Math.min(T.wereld.b - 60, ha.x + ddx / ll * 130));
          ha.doely = Math.max(60, Math.min(T.wereld.h - 60, ha.y + ddy / ll * 130));
          ha.hup = 0.45;
          klinkt("tik");
        }
        if (!ha.herkend && afh < 250) {
          ha.herkend = true;
          if (X.markeerDier) X.markeerDier("haas", ha.waar);
        }
      }
    }

    // --- de specht: tikt harder als je dichterbij komt; zie je hem, dan vliegt hij weg ---
    if (T.specht) {
      var sp = T.specht;
      if (regen) {
        sp.schuil = true; sp.vlucht = 0;
        sp.x += (sp.schuilx - sp.x) * Math.min(1, dt * 4);
        sp.y += (sp.schuily - sp.y) * Math.min(1, dt * 4);
      } else {
        sp.schuil = false;
        var afs = afstand(t.x, t.y, sp.x, sp.y);
        if (sp.vlucht > 0) {
          sp.vlucht = Math.max(0, sp.vlucht - dt);
          sp.x += (sp.doelx - sp.x) * Math.min(1, dt * 3);
          sp.y += (sp.doely - sp.y) * Math.min(1, dt * 3);
          if (sp.vlucht <= 0) sp.rust = 3;
        } else {
          if (sp.rust > 0) sp.rust = Math.max(0, sp.rust - dt);
          sp.klop -= dt;
          if (sp.klop <= 0) {
            sp.klop = 0.85;
            var vols = regelsSpechtVolume(afs);
            if (GELUID && GELUID.spechtKlop) GELUID.spechtKlop(vols);
            else if (vols > 0.3) klinkt("tik");
          }
          // Hij is in beeld: stop even en vlieg naar een andere boom, maar niet naar Tammi toe.
          if (afs < 330) {
            if (!sp.herkend) { sp.herkend = true; if (X.markeerDier) X.markeerDier("specht", sp.waar); }
            if (sp.rust <= 0) {
              var rsp = rnd(1000 + T.mi * 811 + Math.floor(sp.x) + Math.floor(sp.y));
              var nx2 = tussen(rsp, 90, T.wereld.b - 90), ny2 = tussen(rsp, 90, T.wereld.h - 90);
              if (afstand(t.x, t.y, nx2, ny2) < 300) {
                nx2 = Math.max(90, Math.min(T.wereld.b - 90, t.x + (nx2 < t.x ? -280 : 280)));
              }
              sp.doelx = nx2; sp.doely = ny2; sp.vlucht = 1.2;
            }
          }
        }
      }
    }

    // --- het vossenjong: volgt je rustig en durft na elke keer dichterbij te komen ---
    if (T.vos) {
      var vo = T.vos;
      if (regen) {
        // Hij schuilt onder de takken in plaats van je te volgen.
        vo.schuil = true;
        vo.x += (vo.schuilx - vo.x) * Math.min(1, dt * 4);
        vo.y += (vo.schuily - vo.y) * Math.min(1, dt * 4);
      } else {
        vo.schuil = false;
        vo.durf = regelsVosAfstand(vo.stap);
        var afv = afstand(t.x, t.y, vo.x, vo.y);
        var rustig = (t.vaart > 0.1 && t.vaart <= 250 && !t.snuffel);
        if (vo.staat === "duikt") {
          vo.timer -= dt;
          var dvx = vo.x - t.x, dvy = vo.y - t.y, dv = Math.sqrt(dvx * dvx + dvy * dvy) || 1;
          vo.x = Math.max(50, Math.min(T.wereld.b - 50, vo.x + dvx / dv * 150 * dt));
          vo.y = Math.max(50, Math.min(T.wereld.h - 50, vo.y + dvy / dv * 150 * dt));
          vo.volgTijd = Math.max(0, vo.volgTijd - dt);
          if (vo.timer <= 0) vo.staat = "volgt";
        } else if (!rustig) {
          // Tammi staat stil of gaat te snel: hij blijft waar hij is, duikt weg als je naast hem staat.
          vo.volgTijd = Math.max(0, vo.volgTijd - dt);
          if (afv < vo.durf - 40) { vo.staat = "duikt"; vo.timer = 1.5; }
        } else if (afv < vo.durf - 40) {
          vo.staat = "duikt"; vo.timer = 1.5;
        } else {
          // Hij loopt mee op zijn durf-afstand, achter Tammi.
          var vhoek = Math.atan2(vo.y - t.y, vo.x - t.x);
          var goalx = t.x + Math.cos(vhoek) * vo.durf;
          var goaly = t.y + Math.sin(vhoek) * vo.durf;
          var vsp = 3.2 * dt * (afv > vo.durf ? 1.0 : 0.55);
          vo.x += (goalx - vo.x) * Math.min(1, vsp);
          vo.y += (goaly - vo.y) * Math.min(1, vsp);
          vo.volgTijd += dt;
          if (!vo.herkend) { vo.herkend = true; if (X.markeerDier) X.markeerDier("vossenjong", vo.waar); }
          if (vo.volgTijd >= 6) {
            vo.volgTijd = 0;
            if (X.vosStapOmhoog) X.vosStapOmhoog();
            vo.stap = (X.vosStappen) ? X.vosStappen() : vo.stap;
          }
        }
      }
    }

    // --- de reiger: staat stil; blijf jij ook stil, dan slaat hij toe en vangt een vis ---
    if (T.reiger) {
      var re = T.reiger;
      if (regen) {
        // Hij schuilt onder de overhangende oever en wacht daar op beter weer.
        re.schuil = true; re.toe = 0;
        re.x += (re.schuilx - re.x) * Math.min(1, dt * 4);
        re.y += (re.schuily - re.y) * Math.min(1, dt * 4);
      } else {
        re.schuil = false;
        var afr = afstand(t.x, t.y, re.x, re.y);
        if (re.toe > 0) {
          re.toe = Math.max(0, re.toe - dt);
        } else if (afr < 220 && regelsReigerKlaar(T.stil)) {
          re.toe = 1.3;
          T.stil = 0;
          klinkt("vondst");
          if (GELUID && GELUID.stap) GELUID.stap("water");
          if (X.markeerDier) X.markeerDier("reiger", re.waar);
          for (var rvo = 0; rvo < 12; rvo++) {
            var rva = rvo / 12 * Math.PI * 2;
            T.vonken.push({ x: re.x, y: re.y - 8,
              vx: Math.cos(rva) * tussen(Math.random, 30, 90),
              vy: Math.sin(rva) * tussen(Math.random, 30, 80) - 20,
              r: tussen(Math.random, 1.4, 2.6), kleur: "#bfe6f2", leven: 1 });
          }
        }
      }
    }

    // --- het eendenfamilie: steekt het pad over en wacht tot je opzij gaat ---
    if (T.eenden) {
      var ee2 = T.eenden;
      if (regen) {
        // Ze schuilen onder de oever. Was het gezin al over, dan blijven ze daar.
        if (ee2.staat !== "klaar") {
          ee2.schuil = true;
          var leid2 = ee2.kop;
          leid2.x += (ee2.schuilx - leid2.x) * Math.min(1, dt * 4);
          leid2.y += (ee2.schuily - leid2.y) * Math.min(1, dt * 4);
          for (var jr = 0; jr < ee2.jongen.length; jr++) {
            var jjr = ee2.jongen[jr];
            jjr.x += (leid2.x - (jr + 1) * 15 - jjr.x) * Math.min(1, dt * 5);
            jjr.y = leid2.y;
          }
        }
      } else {
        if (ee2.schuil) {
          // De bui is over: terug naar het gewone pad en begin opnieuw.
          if (ee2.staat !== "klaar") {
            ee2.kop.x = ee2.vanX; ee2.kop.y = ee2.pad; ee2.staat = "wacht";
            for (var jr2 = 0; jr2 < ee2.jongen.length; jr2++) ee2.jongen[jr2].y = ee2.pad;
          }
          ee2.schuil = false;
        }
        var emid = (ee2.vanX + ee2.naarX) / 2;
        if (ee2.staat === "wacht") {
          if (afstand(t.x, t.y, emid, ee2.pad) < 340) ee2.staat = "steekt";
        }
        if (ee2.staat === "steekt") {
          var leid = ee2.kop;
          // Sta je in de weg, dan wachten ze tot je opzij gaat.
          if (!regelsEendenWachten(afstand(t.x, t.y, leid.x, leid.y))) {
            leid.x += 26 * dt;
          }
          var vorige = leid;
          for (var jj = 0; jj < ee2.jongen.length; jj++) {
            var jo = ee2.jongen[jj];
            var doelX = vorige.x - 15;
            jo.x += (doelX - jo.x) * Math.min(1, dt * 6);
            jo.y = ee2.pad;
            vorige = jo;
          }
          if (!ee2.herkend && afstand(t.x, t.y, leid.x, ee2.pad) < 300) {
            ee2.herkend = true;
            if (X.markeerDier) X.markeerDier("eenden", ee2.waar);
          }
          if (leid.x >= ee2.naarX + 140) ee2.staat = "klaar";
        }
      }
    }

    // Sven de eekhoorn: bij regen zit hij onder een blad in plaats van bij de bomen.
    if (T.sven) T.sven.schuil = regen;
  }

  // De vijf dieren tekenen, elk met paden in de stijl van het spel.
  // Een schuilplaats voor een dier dat voor de regen wegkruipt. Getekend met paden,
  // net als de rest van het bos: een struik, een overhangende oever of een groot blad.
  function schuilDak(soort, x, y) {
    s.save(); s.translate(x, y);
    if (soort === "struik") {
      s.fillStyle = "#3f6b2e";
      s.beginPath(); s.ellipse(0, -14, 26, 15, 0, 0, 7); s.fill();
      s.fillStyle = "#4e8438";
      s.beginPath(); s.arc(-15, -18, 13, 0, 7); s.fill();
      s.beginPath(); s.arc(15, -18, 13, 0, 7); s.fill();
      s.beginPath(); s.arc(0, -27, 14, 0, 7); s.fill();
    } else if (soort === "oever") {
      s.fillStyle = "#6d5230";
      s.beginPath(); s.ellipse(0, -30, 44, 13, 0, Math.PI, 0); s.fill();
      s.fillStyle = "#7d6238";
      s.fillRect(-44, -30, 88, 9);
      s.fillStyle = "#5a7a3a";
      s.beginPath(); s.ellipse(0, -31, 44, 6, 0, Math.PI, 0); s.fill();
    } else if (soort === "blad") {
      s.fillStyle = "#4a8a3a";
      s.beginPath(); s.moveTo(0, -22); s.quadraticCurveTo(-26, -42, -30, -14);
      s.quadraticCurveTo(-16, -20, 0, -22); s.closePath(); s.fill();
      s.beginPath(); s.moveTo(0, -22); s.quadraticCurveTo(26, -42, 30, -14);
      s.quadraticCurveTo(16, -20, 0, -22); s.closePath(); s.fill();
      s.strokeStyle = "rgba(30,60,24,0.6)"; s.lineWidth = 1.4;
      s.beginPath(); s.moveTo(0, -22); s.lineTo(0, -36); s.stroke();
    } else if (soort === "takken") {
      s.strokeStyle = "#6a4a26"; s.lineWidth = 4; s.lineCap = "round";
      s.beginPath(); s.moveTo(-24, -10); s.quadraticCurveTo(-6, -34, 22, -30); s.stroke();
      s.beginPath(); s.moveTo(-20, -22); s.quadraticCurveTo(0, -12, 20, -20); s.stroke();
      s.fillStyle = "#4e8438";
      s.beginPath(); s.arc(-18, -26, 9, 0, 7); s.fill();
      s.beginPath(); s.arc(18, -24, 9, 0, 7); s.fill();
    }
    s.restore();
  }

  // Sven de eekhoorn die in de regen onder een blad schuilt. In de wereld te zien als
  // het regent, op zijn vaste schuilplek.
  function tekenSven(sv) {
    schuilDak("blad", sv.x, sv.y);
    s.save(); s.translate(sv.x, sv.y + 2);
    s.fillStyle = "rgba(30,50,20,0.2)";
    s.beginPath(); s.ellipse(0, 4, 12, 5, 0, 0, 7); s.fill();
    s.fillStyle = "#c8682e";
    s.beginPath(); s.ellipse(0, -10, 11, 9, 0, 0, 7); s.fill();
    s.beginPath(); s.arc(10, -20, 8, 0, 7); s.fill();
    s.fillStyle = "#a04e1e";
    s.beginPath(); s.moveTo(6, -27); s.lineTo(9, -34); s.lineTo(14, -27); s.closePath(); s.fill();
    s.beginPath(); s.moveTo(14, -26); s.lineTo(17, -33); s.lineTo(20, -26); s.closePath(); s.fill();
    s.fillStyle = "#1a0800"; s.beginPath(); s.arc(13, -21, 1.8, 0, 7); s.fill();
    s.fillStyle = "#6b1a0a"; s.beginPath(); s.arc(18, -19, 1.2, 0, 7); s.fill();
    s.strokeStyle = "#c8682e"; s.lineWidth = 4; s.lineCap = "round";
    s.beginPath(); s.moveTo(-8, -4); s.quadraticCurveTo(-24, -22, -18, -36); s.stroke();
    s.restore();
  }

  function dierenTeken() {
    if (T.reiger) tekenReiger(T.reiger);
    if (T.eenden && T.eenden.staat !== "klaar") tekenEenden(T.eenden);
    if (T.haas) tekenHaas(T.haas);
    if (T.vos) tekenVos(T.vos);
    if (T.specht) tekenSpecht(T.specht);
    if (T.sven) tekenSven(T.sven);
    // Het eigen dier van dit seizoen (v4.9).
    tekenSeizoenDier();
  }

  function tekenHaas(h) {
    if (h.schuil) schuilDak("struik", h.x, h.y);
    s.save(); s.translate(h.x, h.y);
    // zandhoopje waar de haas altijd zit
    s.fillStyle = "#d8c48e";
    s.beginPath(); s.ellipse(20, 4, 20, 8, 0, 0, 7); s.fill();
    s.fillStyle = "#c8b076";
    s.beginPath(); s.ellipse(24, 2, 11, 5, 0, 0, 7); s.fill();
    var omhoog = (h.hup > 0) ? Math.abs(Math.sin((0.45 - h.hup) * 14)) * 12 : 0;
    s.fillStyle = "rgba(30,50,20,0.2)";
    s.beginPath(); s.ellipse(0, 4, 15, 5, 0, 0, 7); s.fill();
    s.translate(0, -omhoog);
    var vacht = "#bea983";
    s.fillStyle = vacht;
    s.beginPath(); s.ellipse(0, -8, 13, 9, 0, 0, 7); s.fill();          // lijf
    var kx = h.kijk * 9;
    s.beginPath(); s.arc(kx, -18, 7, 0, 7); s.fill();                    // kop
    s.beginPath(); s.ellipse(kx - 3, -26, 2.6, 7, -0.15, 0, 7); s.fill(); // oor links
    s.beginPath(); s.ellipse(kx + 3, -26, 2.6, 7, 0.15, 0, 7); s.fill();  // oor rechts
    s.fillStyle = "#3a2c18"; s.beginPath(); s.arc(kx + h.kijk * 2, -19, 1.5, 0, 7); s.fill();
    s.fillStyle = "#efe7d4"; s.beginPath(); s.arc(-12, -6, 4, 0, 7); s.fill(); // pluimstaart
    s.restore();
  }

  function tekenSpecht(sp) {
    if (sp.schuil) schuilDak("blad", sp.x, sp.y - 26);
    s.save(); s.translate(sp.x, sp.y);
    s.fillStyle = "rgba(30,50,20,0.2)";
    s.beginPath(); s.ellipse(0, 4, 12, 5, 0, 0, 7); s.fill();
    // de stam waartegen hij tikt (niet als hij onder een blad schuilt)
    if (!sp.schuil) {
      s.fillStyle = "#5a4226"; s.fillRect(-6, -74, 12, 74);
      s.fillStyle = "#46341e"; s.fillRect(-6, -74, 4, 74);
    }
    var tik = (sp.vlucht <= 0 && sp.klop < 0.2) ? 2 : 0;
    // de vogel
    s.fillStyle = "#2c2c30";
    s.beginPath(); s.ellipse(7 + tik, -30, 6, 11, 0, 0, 7); s.fill();     // lijf
    s.beginPath(); s.arc(10 + tik, -42, 5, 0, 7); s.fill();               // kop
    s.fillStyle = "#c0392b";
    s.beginPath(); s.arc(10 + tik, -45, 4, Math.PI, Math.PI * 2); s.fill(); // rode kruin
    s.fillStyle = "#f2ede2";
    s.beginPath(); s.ellipse(8 + tik, -26, 4, 7, 0, 0, 7); s.fill();      // witte buik
    s.fillStyle = "#e0a83c";
    s.beginPath(); s.moveTo(14 + tik, -42); s.lineTo(19 + tik, -41); s.lineTo(14 + tik, -40); s.closePath(); s.fill();
    s.fillStyle = "#241a10"; s.beginPath(); s.arc(12 + tik, -43, 1.2, 0, 7); s.fill();
    s.restore();
  }

  function tekenVos(vo) {
    if (vo.schuil) schuilDak("takken", vo.x, vo.y);
    s.save(); s.translate(vo.x, vo.y);
    s.fillStyle = "rgba(30,50,20,0.18)";
    s.beginPath(); s.ellipse(0, 4, 14, 5, 0, 0, 7); s.fill();
    var vacht = "#cf6f2c";
    s.fillStyle = vacht;
    s.beginPath(); s.ellipse(0, -7, 13, 8, 0, 0, 7); s.fill();           // lijf
    s.beginPath(); s.arc(10, -14, 7, 0, 7); s.fill();                    // kop
    s.beginPath(); s.moveTo(6, -19); s.lineTo(5, -26); s.lineTo(10, -20); s.closePath(); s.fill();
    s.beginPath(); s.moveTo(12, -20); s.lineTo(13, -27); s.lineTo(16, -20); s.closePath(); s.fill();
    s.fillStyle = "#f2e6d6";
    s.beginPath(); s.arc(15, -13, 3, 0, 7); s.fill();                    // witte snuitpunt
    s.beginPath(); s.ellipse(2, -2, 7, 4, 0, 0, 7); s.fill();            // witte borst
    // staart met witte punt
    s.fillStyle = vacht;
    s.beginPath(); s.moveTo(-12, -9); s.quadraticCurveTo(-23, -17, -20, -3);
    s.quadraticCurveTo(-16, -5, -12, -5); s.closePath(); s.fill();
    s.fillStyle = "#f2e6d6"; s.beginPath(); s.arc(-20, -3, 3.2, 0, 7); s.fill();
    s.fillStyle = "#241a10"; s.beginPath(); s.arc(12, -16, 1.3, 0, 7); s.fill();
    s.restore();
  }

  function tekenReiger(re) {
    if (re.schuil) schuilDak("oever", re.x, re.y);
    s.save(); s.translate(re.x, re.y);
    // de plas waar hij in staat
    s.fillStyle = "rgba(86,146,174,0.55)";
    s.beginPath(); s.ellipse(0, 6, 34, 11, 0, 0, 7); s.fill();
    s.fillStyle = "rgba(158,206,224,0.4)";
    s.beginPath(); s.ellipse(-7, 4, 16, 4, 0, 0, 7); s.fill();
    var buk = (re.toe > 0) ? Math.sin((1.3 - re.toe) * 9) * 15 : 0;
    var nek = -66 + buk;
    // poten
    s.strokeStyle = "#7a6a4a"; s.lineWidth = 2;
    s.beginPath(); s.moveTo(-3, -6); s.lineTo(-4, 5); s.moveTo(4, -6); s.lineTo(5, 5); s.stroke();
    // lijf
    s.fillStyle = "#a7b2ba";
    s.beginPath(); s.ellipse(0, -14, 12, 9, 0, 0, 7); s.fill();
    // nek
    s.strokeStyle = "#a7b2ba"; s.lineWidth = 5;
    s.beginPath(); s.moveTo(4, -20); s.quadraticCurveTo(13, -40, 10, nek); s.stroke();
    // kop
    s.fillStyle = "#cbd4db";
    s.beginPath(); s.ellipse(11, nek, 6, 5, 0, 0, 7); s.fill();
    // kuif
    s.fillStyle = "#2c2c30";
    s.beginPath(); s.moveTo(8, nek - 3); s.lineTo(6, nek - 12); s.lineTo(11, nek - 5); s.closePath(); s.fill();
    // snavel
    s.fillStyle = "#e0a83c";
    s.beginPath(); s.moveTo(16, nek + 1); s.lineTo(29, nek - 1); s.lineTo(16, nek + 2); s.closePath(); s.fill();
    // de gevangen vis bij het toeslaan
    if (re.toe > 0 && re.toe < 1.05) {
      s.fillStyle = "#c7d64a";
      s.beginPath(); s.ellipse(30, nek + 2, 7, 3.4, -0.3, 0, 7); s.fill();
      s.fillStyle = "#a6b83c";
      s.beginPath(); s.moveTo(36, nek + 2); s.lineTo(41, nek - 1); s.lineTo(41, nek + 5); s.closePath(); s.fill();
      s.fillStyle = "#241a10"; s.beginPath(); s.arc(27, nek + 1, 1.1, 0, 7); s.fill();
    }
    s.restore();
  }

  function tekenEendVorm(x, y, maat, moeder) {
    s.save(); s.translate(x, y); s.scale(maat, maat);
    s.fillStyle = "rgba(30,50,20,0.16)";
    s.beginPath(); s.ellipse(1, 3, 14, 4, 0, 0, 7); s.fill();
    var lijf = moeder ? "#8a6b4a" : "#ffd94a";
    s.fillStyle = lijf;
    s.beginPath(); s.ellipse(0, -6, 13, 8, 0, 0, 7); s.fill();           // lijf
    if (moeder) {
      s.fillStyle = "#3c5a3a"; s.beginPath(); s.arc(11, -13, 6, 0, 7); s.fill();  // groene kop
      s.fillStyle = "#f0e6d0"; s.beginPath(); s.arc(9, -11, 2, 0, 7); s.fill();   // witte halsring
    } else {
      s.fillStyle = lijf; s.beginPath(); s.arc(9, -13, 6, 0, 7); s.fill();
    }
    s.fillStyle = "#e8a13c";
    s.beginPath(); s.moveTo(14, -13); s.lineTo(19, -12); s.lineTo(14, -11); s.closePath(); s.fill();
    s.fillStyle = "#2a2018"; s.beginPath(); s.arc(11, -15, 1.2, 0, 7); s.fill();
    s.fillStyle = lijf;
    s.beginPath(); s.moveTo(-12, -9); s.lineTo(-18, -14); s.lineTo(-12, -5); s.closePath(); s.fill();
    s.restore();
  }

  function tekenEenden(ee2) {
    if (ee2.schuil) schuilDak("oever", ee2.kop.x, ee2.kop.y);
    tekenEendVorm(ee2.kop.x, ee2.kop.y, 1, true);
    for (var j = 0; j < ee2.jongen.length; j++) {
      tekenEendVorm(ee2.jongen[j].x, ee2.jongen[j].y, 0.55, false);
    }
  }

  // De donkere das (rookbom-tegenstander).
  function tekenDas(d) {
    s.fillStyle = "rgba(25,45,20,0.22)";
    s.beginPath(); s.ellipse(d.x, d.y + 6, 22, 7, 0, 0, 7); s.fill();
    s.fillStyle = "#2a2620";
    s.beginPath(); s.ellipse(d.x, d.y, 22, 14, 0, 0, 7); s.fill();
    s.beginPath(); s.arc(d.x + d.richting * 16, d.y - 4, 9, 0, 7); s.fill();
    s.fillStyle = "#e8e6dc";
    s.fillRect(d.x + d.richting * 16 - 1.5, d.y - 13, 3, 18);
    s.fillStyle = "#1a1712";
    s.beginPath(); s.arc(d.x - d.richting * 20, d.y, 4, 0, 7); s.fill();
    s.beginPath(); s.arc(d.x + d.richting * 19, d.y - 6, 1.6, 0, 7); s.fill();
  }
  // Het decor dat uit een keuze volgt: woont de vos hier, of de eekhoorn? Een vriend
  // (uit een eerdere keuze) krijgt een gouden gloed en een hartje, een schuwe blijft
  // op afstand in de struiken.
  function tekenGeheugen(g) {
    if (!g) return;
    s.save();
    s.translate(g.x, g.y);
    s.fillStyle = "rgba(25,45,20,0.20)";
    s.beginPath(); s.ellipse(0, 6, 16, 5, 0, 0, 7); s.fill();
    if (g.vriend) {
      var gl = s.createRadialGradient(0, 0, 1, 0, 0, 26);
      gl.addColorStop(0, "rgba(255,214,120,0.30)");
      gl.addColorStop(1, "rgba(255,214,120,0)");
      s.fillStyle = gl;
      s.beginPath(); s.arc(0, 0, 26, 0, 7); s.fill();
    }
    if (g.soort === "vos") {
      // Vos: oranje lijf, witte bef, dikke staart met witte punt en puntoren.
      s.fillStyle = g.vriend ? "#e08a2e" : "#b87028";
      s.beginPath(); s.ellipse(0, 0, 15, 9, 0, 0, 7); s.fill();
      s.beginPath(); s.arc(13, -6, 7, 0, 7); s.fill();
      s.beginPath(); s.moveTo(9, -12); s.lineTo(12, -20); s.lineTo(15, -12); s.closePath(); s.fill();
      s.beginPath(); s.moveTo(15, -12); s.lineTo(18, -20); s.lineTo(20, -11); s.closePath(); s.fill();
      s.fillStyle = "#f6ead6";
      s.beginPath(); s.arc(15, -3, 3.4, 0, 7); s.fill();
      s.beginPath(); s.moveTo(-13, 0); s.quadraticCurveTo(-28, -10, -24, -18);
      s.quadraticCurveTo(-18, -8, -12, -8); s.closePath(); s.fill();
      s.beginPath(); s.arc(-22, -16, 3, 0, 7); s.fill();
    } else {
      // Eekhoorn: roodbruin lijf, pluimstaart hoog, witte buik.
      s.fillStyle = g.vriend ? "#b5542a" : "#984826";
      s.beginPath(); s.ellipse(0, 0, 13, 9, 0, 0, 7); s.fill();
      s.beginPath(); s.arc(11, -6, 7, 0, 7); s.fill();
      s.beginPath(); s.moveTo(7, -11); s.lineTo(8, -19); s.lineTo(11, -11); s.closePath(); s.fill();
      s.beginPath(); s.moveTo(11, -11); s.lineTo(14, -19); s.lineTo(16, -10); s.closePath(); s.fill();
      s.fillStyle = "#f2e2c8";
      s.beginPath(); s.arc(7, 0, 6, 0, 7); s.fill();
      // pluimstaart
      s.fillStyle = g.vriend ? "#c96a38" : "#a85a30";
      s.beginPath();
      s.moveTo(-10, 2);
      s.quadraticCurveTo(-26, 6, -22, -16);
      s.quadraticCurveTo(-16, -2, -8, -6);
      s.closePath(); s.fill();
    }
    if (g.vriend) {
      // een klein hartje boven het dier
      s.fillStyle = "#e2564a";
      var hx = 0, hy = -24;
      s.beginPath();
      s.moveTo(hx, hy + 3);
      s.bezierCurveTo(hx - 5, hy - 3, hx - 8, hy + 3, hx, hy + 7);
      s.bezierCurveTo(hx + 8, hy + 3, hx + 5, hy - 3, hx, hy + 3);
      s.fill();
    }
    s.restore();
  }
  // v5.2.0: het hondje Dolf, dat in het bos woont als het keuzeverhaal goed afliep.
  // Alles met paden getekend (geen sprite), net als de andere decorstukken.
  function tekenKeuzeDecor(k) {
    if (!k) return;
    s.save();
    s.translate(k.x, k.y);
    s.fillStyle = "rgba(25,45,20,0.20)";
    s.beginPath(); s.ellipse(0, 8, 16, 5, 0, 0, 7); s.fill();
    // lijf
    s.fillStyle = "#a9743a";
    s.beginPath(); s.ellipse(0, 0, 15, 9, 0, 0, 7); s.fill();
    // kop met hangoren
    s.beginPath(); s.arc(14, -6, 7, 0, 7); s.fill();
    s.fillStyle = "#8a5a2b";
    s.beginPath(); s.ellipse(11, -10, 4, 7, -0.4, 0, 7); s.fill();
    s.beginPath(); s.ellipse(18, -9, 4, 7, 0.4, 0, 7); s.fill();
    // witte bef en snuit
    s.fillStyle = "#f0e2c8";
    s.beginPath(); s.arc(17, -3, 4, 0, 7); s.fill();
    s.fillStyle = "#3a2a18";
    s.beginPath(); s.arc(20, -4, 1.6, 0, 7); s.fill();
    // staart
    s.strokeStyle = "#a9743a"; s.lineWidth = 4; s.lineCap = "round";
    s.beginPath(); s.moveTo(-14, 0); s.quadraticCurveTo(-22, -6, -20, -14); s.stroke();
    // poten
    s.strokeStyle = "#8a5a2b"; s.lineWidth = 3;
    s.beginPath(); s.moveTo(-6, 6); s.lineTo(-6, 12); s.moveTo(6, 6); s.lineTo(6, 12); s.stroke();
    s.restore();
  }
  // De pootafdrukken die Tammi achterlaat: klein, vervagend en per ondergrond een
  // eigen tint, zodat je aan het spoor ziet waar ze liep.
  function tekenVoetsporen() {
    for (var i = 0; i < T.voetsporen.length; i++) {
      var v = T.voetsporen[i];
      s.globalAlpha = Math.max(0, Math.min(0.5, v.leven * 0.5));
      s.fillStyle = v.kleur;
      s.beginPath(); s.ellipse(v.x, v.y, 3.4, 2.2, v.hoek, 0, 7); s.fill();
      s.globalAlpha = 1;
    }
  }
  // ---- ronde 11: het bos dat zich herinnert (v4.3) ----
  // Je oude voetstappen van een vorige keer: dezelfde vorm als nu, maar bleek en
  // zonder verval, zodat je ze duidelijk onderscheidt van de verse sporen.
  function tekenOudeVoetsporen() {
    for (var i = 0; i < T.oudeRoute.length; i++) {
      var p = T.oudeRoute[i];
      s.globalAlpha = 0.22;
      s.fillStyle = "#524a3c";
      s.beginPath(); s.ellipse(p.x, p.y, 3.0, 2.0, 0, 0, 7); s.fill();
      s.globalAlpha = 1;
    }
  }
  // Een boom die je zelf in het bos plantte, in zijn groeistadium en seizoenskleed.
  function tekenBosboom(b) {
    var seiz = (window.TammiExtra && window.TammiExtra.seizoenNu) ? window.TammiExtra.seizoenNu() : "zomer";
    s.fillStyle = "rgba(30,50,20,0.18)";
    s.beginPath(); s.ellipse(b.x + 1, b.y + 3, 12, 5, 0, 0, 7); s.fill();
    tekenTuinPlant("eikel", b.stap, b.x, b.y, 24, seiz);
  }
  // De oude eik: een grote, vaste boom met de plankjes van je mijlpalen op een rij.
  function tekenOudeEik(x, y) {
    s.save(); s.translate(x, y);
    s.fillStyle = "#6a4a26";
    s.beginPath();
    s.moveTo(-13, 0); s.lineTo(13, 0); s.lineTo(9, -60); s.lineTo(-9, -60); s.closePath(); s.fill();
    s.fillStyle = "rgba(40,26,12,0.35)";
    s.beginPath(); s.moveTo(-4, 0); s.lineTo(-1, -60); s.lineTo(2, -60); s.lineTo(3, 0); s.closePath(); s.fill();
    s.fillStyle = "#3f7a2e";
    s.beginPath(); s.arc(0, -74, 40, 0, 7); s.fill();
    s.fillStyle = "#4e8c38";
    s.beginPath(); s.arc(-26, -60, 22, 0, 7); s.fill();
    s.beginPath(); s.arc(26, -62, 22, 0, 7); s.fill();
    s.beginPath(); s.arc(0, -96, 24, 0, 7); s.fill();
    s.fillStyle = "#c8923f";
    s.beginPath(); s.arc(-14, -70, 3, 0, 7); s.fill();
    s.beginPath(); s.arc(16, -66, 3, 0, 7); s.fill();
    s.restore();
    var lijst = (window.TammiExtra && window.TammiExtra.plankjes) ? window.TammiExtra.plankjes() : [];
    for (var i = 0; i < lijst.length; i++) {
      var px = x + 22 + i * 30, py = y - 2;
      s.fillStyle = "#b9873f";
      s.fillRect(px - 13, py - 34, 26, 34);
      s.strokeStyle = "#7a5230"; s.lineWidth = 1.5;
      s.strokeRect(px - 13, py - 34, 26, 34);
      s.fillStyle = "#5a3a1c";
      s.beginPath(); s.arc(px, py - 30, 1.4, 0, 7); s.fill();
      var naam = String(lijst[i].naam || "Tammi");
      tekstPassend(naam, px, py - 18, 10, "#3a2610", 700, 24);
      var datum = (window.TammiExtra && window.TammiExtra.dagTekst) ? window.TammiExtra.dagTekst(lijst[i].dag) : "";
      tekstPassend(datum.slice(0, 5), px, py - 7, 8, "#4a3418", 600, 24);
    }
  }
  // De hut met het gastenboek.
  function tekenHut(x, y) {
    s.save(); s.translate(x, y);
    s.fillStyle = "#a9784a";
    s.fillRect(-30, -34, 60, 34);
    s.fillStyle = "#6a4a26";
    s.beginPath(); s.moveTo(-38, -34); s.lineTo(0, -62); s.lineTo(38, -34); s.closePath(); s.fill();
    s.fillStyle = "#5a3a1c";
    s.fillRect(-9, -22, 18, 22);
    s.fillStyle = "#e9c04c";
    s.beginPath(); s.arc(5, -11, 1.6, 0, 7); s.fill();
    s.fillStyle = "#cfe6f2";
    s.fillRect(14, -28, 11, 10);
    s.strokeStyle = "#7a5230"; s.lineWidth = 1.4; s.strokeRect(14, -28, 11, 10);
    // een klein gastenboek op een tafeltje naast de deur
    s.fillStyle = "#efe4c8";
    s.fillRect(-36, -12, 13, 10);
    s.strokeStyle = "#b09a6a"; s.lineWidth = 1; s.strokeRect(-36, -12, 13, 10);
    s.restore();
  }
  // Het stenen standbeeld van Tammi, met een plaatje eronder waarop de datum.
  function tekenStandbeeld(x, y) {
    var sd = (window.TammiExtra && window.TammiExtra.standbeeld) ? window.TammiExtra.standbeeld() : null;
    s.save(); s.translate(x, y);
    s.fillStyle = "#8a8f88";
    s.fillRect(-20, -8, 40, 8);
    s.fillStyle = "#7a807a";
    s.fillRect(-16, -22, 32, 14);
    s.fillStyle = "#a7aca3";
    s.beginPath(); s.ellipse(0, -34, 12, 15, 0, 0, 7); s.fill();
    s.beginPath(); s.arc(0, -54, 8, 0, 7); s.fill();
    s.beginPath(); s.moveTo(-6, -60); s.lineTo(-9, -70); s.lineTo(-2, -61); s.closePath(); s.fill();
    s.beginPath(); s.moveTo(6, -60); s.lineTo(9, -70); s.lineTo(2, -61); s.closePath(); s.fill();
    s.strokeStyle = "#a7aca3"; s.lineWidth = 4; s.lineCap = "round";
    s.beginPath(); s.moveTo(11, -30); s.quadraticCurveTo(22, -34, 20, -46); s.stroke();
    s.fillStyle = "#7d8279";
    s.beginPath(); s.arc(0, -52, 2, 0, 7); s.fill();
    // het plaatje met de datum, onder het voetstuk
    s.fillStyle = "#c9cbbe";
    s.fillRect(-22, 1, 44, 12);
    s.strokeStyle = "#5a5f57"; s.lineWidth = 1; s.strokeRect(-22, 1, 44, 12);
    var dat = (sd && window.TammiExtra.dagTekst) ? window.TammiExtra.dagTekst(sd.dag) : "";
    tekstPassend(dat, 0, 10, 8, "#33372f", 700, 42);
    s.restore();
  }
  // Natuur: bladeren, pluisjes, kevers en de vogel (in wereld-coordinaten).
  function tekenNatuur() {
    for (var i = 0; i < T.bladeren.length; i++) {
      var b = T.bladeren[i];
      s.save(); s.translate(b.x, b.y); s.rotate(b.rot);
      s.fillStyle = b.kleur;
      s.beginPath(); s.ellipse(0, 0, b.maat, b.maat * 0.6, 0, 0, 7); s.fill();
      s.restore();
    }
    for (var p = 0; p < T.pluisjes.length; p++) {
      var pl = T.pluisjes[p];
      s.strokeStyle = "rgba(255,255,255,0.55)"; s.lineWidth = 1;
      s.beginPath(); s.arc(pl.x, pl.y, pl.maat, 0, 7); s.stroke();
      s.fillStyle = "rgba(255,255,255,0.5)";
      s.beginPath(); s.arc(pl.x, pl.y, pl.maat * 0.4, 0, 7); s.fill();
    }
    for (var k = 0; k < T.kevers.length; k++) {
      var kv = T.kevers[k];
      s.save(); s.translate(kv.x, kv.y); s.rotate(kv.hoek);
      s.fillStyle = "#3b2f1e";
      s.beginPath(); s.ellipse(0, 0, 6, 3.4, 0, 0, 7); s.fill();
      s.fillStyle = "#1a140c";
      s.beginPath(); s.arc(6, 0, 2.4, 0, 7); s.fill();
      s.restore();
    }
    if (T.vogel && T.vogel.aktief) {
      var v = T.vogel;
      s.strokeStyle = "#243018"; s.lineWidth = 2;
      var w = Math.sin((performance.now ? performance.now() : 0) / 120) * 6;
      s.beginPath();
      s.moveTo(v.x - 10, v.y + w); s.lineTo(v.x, v.y); s.lineTo(v.x + 10, v.y + w);
      s.stroke();
    }
  }

  // ---------------------------------------------------------------- tekenen
  // ---------------------------------------------------------------- ronde 4: seizoensobjecten
  // Alles hier wordt met paden getekend (geen plaatjes), zodat de bundel niet groter
  // hoeft en de app volledig offline blijft.
  function tekenTaart(x, y) {
    s.save(); s.translate(x, y);
    s.fillStyle = "rgba(30,50,20,0.2)";
    s.beginPath(); s.ellipse(0, 4, 20, 6, 0, 0, 7); s.fill();
    // bord
    s.fillStyle = "#f2eee0";
    s.beginPath(); s.ellipse(0, 2, 22, 7, 0, 0, 7); s.fill();
    // onderste laag
    s.fillStyle = "#f6d6a8";
    s.beginPath(); s.ellipse(0, -4, 18, 8, 0, 0, 7); s.fill();
    // bovenste laag
    s.fillStyle = "#ff9bb5";
    s.beginPath(); s.ellipse(0, -14, 15, 7, 0, 0, 7); s.fill();
    // glazuur
    s.fillStyle = "rgba(255,255,255,0.7)";
    s.beginPath(); s.ellipse(0, -18, 15, 4, 0, 0, 7); s.fill();
    // kaarsjes
    for (var k = -1; k <= 1; k++) {
      s.fillStyle = "#c98b53";
      s.fillRect(k * 8 - 1.5, -30, 3, 12);
      s.fillStyle = "#ffd166";
      s.beginPath(); s.ellipse(k * 8, -32, 2.2, 3.4, 0, 0, 7); s.fill();
    }
    s.restore();
  }
  function tekenKerstboom(x, y) {
    s.save(); s.translate(x, y);
    s.fillStyle = "rgba(30,50,20,0.2)";
    s.beginPath(); s.ellipse(0, 4, 18, 5, 0, 0, 7); s.fill();
    s.fillStyle = "#7a5230";
    s.fillRect(-4, -8, 8, 12);
    var groen = ["#2f6b34", "#276030", "#357a3a"];
    for (var laag = 0; laag < 3; laag++) {
      s.fillStyle = groen[laag];
      var ly = -10 - laag * 16;
      var lw = 22 - laag * 5;
      s.beginPath();
      s.moveTo(0, ly - 20);
      s.lineTo(-lw, ly);
      s.lineTo(lw, ly);
      s.closePath(); s.fill();
    }
    // ster
    s.fillStyle = "#ffd166";
    s.beginPath(); s.arc(0, -58, 3.4, 0, 7); s.fill();
    // ballen
    s.fillStyle = "#e2564a";
    s.beginPath(); s.arc(-7, -22, 2.4, 0, 7); s.fill();
    s.fillStyle = "#5fa8e0";
    s.beginPath(); s.arc(8, -34, 2.4, 0, 7); s.fill();
    s.restore();
  }
  function tekenSneeuwpop(x, y) {
    s.save(); s.translate(x, y);
    s.fillStyle = "rgba(30,50,20,0.18)";
    s.beginPath(); s.ellipse(0, 4, 18, 5, 0, 0, 7); s.fill();
    s.fillStyle = "#f4f8ff";
    s.beginPath(); s.arc(0, -6, 14, 0, 7); s.fill();
    s.beginPath(); s.arc(0, -30, 10, 0, 7); s.fill();
    // hoed
    s.fillStyle = "#2a3a52";
    s.fillRect(-9, -44, 18, 4);
    s.fillRect(-5, -54, 10, 10);
    // ogen + neus
    s.fillStyle = "#2a2a2a";
    s.beginPath(); s.arc(-3.5, -33, 1.4, 0, 7); s.fill();
    s.beginPath(); s.arc(3.5, -33, 1.4, 0, 7); s.fill();
    s.fillStyle = "#e08a2a";
    s.beginPath(); s.moveTo(0, -29); s.lineTo(8, -27); s.lineTo(0, -25); s.closePath(); s.fill();
    s.restore();
  }
  function tekenKampvuur(x, y) {
    s.save(); s.translate(x, y);
    s.fillStyle = "rgba(30,50,20,0.2)";
    s.beginPath(); s.ellipse(0, 4, 18, 5, 0, 0, 7); s.fill();
    // stenen
    for (var st = 0; st < 6; st++) {
      var a = st / 6 * Math.PI * 2;
      s.fillStyle = "#8a8a86";
      s.beginPath(); s.arc(Math.cos(a) * 14, 4 + Math.sin(a) * 4, 3, 0, 7); s.fill();
    }
    // hout
    s.strokeStyle = "#6d4a28"; s.lineWidth = 3.5; s.lineCap = "round";
    s.beginPath(); s.moveTo(-9, 3); s.lineTo(9, -3); s.stroke();
    s.beginPath(); s.moveTo(-9, -3); s.lineTo(9, 3); s.stroke();
    // vlammen (flikkeren met de tijd)
    var fl = 0.8 + Math.sin(T.tammi.loop * 8) * 0.2;
    s.fillStyle = "rgba(255,150,40,0.9)";
    s.beginPath(); s.moveTo(0, -4); s.quadraticCurveTo(-8 * fl, -12, 0, -26 * fl); s.quadraticCurveTo(8 * fl, -12, 0, -4); s.fill();
    s.fillStyle = "rgba(255,214,90,0.9)";
    s.beginPath(); s.moveTo(0, -4); s.quadraticCurveTo(-4 * fl, -10, 0, -17 * fl); s.quadraticCurveTo(4 * fl, -10, 0, -4); s.fill();
    s.restore();
  }
  function tekenTent(x, y) {
    s.save(); s.translate(x, y);
    s.fillStyle = "rgba(30,50,20,0.2)";
    s.beginPath(); s.ellipse(0, 4, 22, 6, 0, 0, 7); s.fill();
    s.fillStyle = "#c0623a";
    s.beginPath(); s.moveTo(0, -34); s.lineTo(-26, 4); s.lineTo(26, 4); s.closePath(); s.fill();
    s.fillStyle = "#8a3f22";
    s.beginPath(); s.moveTo(0, -30); s.lineTo(-11, 4); s.lineTo(11, 4); s.closePath(); s.fill();
    s.fillStyle = "#f4e0c0";
    s.beginPath(); s.moveTo(0, -30); s.lineTo(-6, 4); s.lineTo(6, 4); s.closePath(); s.fill();
    s.restore();
  }
  function tekenEiWereld(ei) {
    s.save(); s.translate(ei.x, ei.y);
    s.fillStyle = "rgba(30,50,20,0.18)";
    s.beginPath(); s.ellipse(0, 8, 8, 3, 0, 0, 7); s.fill();
    s.fillStyle = "#fff3d6";
    s.beginPath(); s.ellipse(0, 0, 7, 9, 0, 0, 7); s.fill();
    s.strokeStyle = "rgba(210,170,120,0.8)"; s.lineWidth = 1;
    s.beginPath(); s.ellipse(0, 0, 7, 9, 0, 0, 7); s.stroke();
    // stippen
    var kl = ["#e2564a", "#5fa8e0", "#7fd14f", "#e9a93c"];
    for (var d = 0; d < 4; d++) {
      s.fillStyle = kl[d];
      s.beginPath(); s.arc(-3 + (d % 2) * 6, -4 + Math.floor(d / 2) * 7, 1.6, 0, 7); s.fill();
    }
    s.restore();
  }
  // De grote schaduwwolf van de eindbaas. Drie fases: bij elke fase die je haalt
  // lost een deel van de schaduw op. shade loopt van 1 (vol) naar 0 (verdwenen).
  function tekenEindbaasWolf(shade) {
    if (shade <= 0) return;
    var cx = DB / 2, cy = DH * 0.42;
    var maat = Math.min(DB, DH) * 0.34;
    s.save();
    s.globalAlpha = Math.max(0, Math.min(0.55, shade * 0.55));
    s.fillStyle = "#120b16";
    s.translate(cx, cy);
    // lichaam
    s.beginPath(); s.ellipse(0, 0, maat * 1.05, maat * 0.6, 0, 0, 7); s.fill();
    // kop
    s.beginPath(); s.arc(maat * 0.82, -maat * 0.42, maat * 0.44, 0, 7); s.fill();
    // snuit
    s.beginPath(); s.moveTo(maat * 1.16, -maat * 0.44); s.lineTo(maat * 1.55, -maat * 0.28); s.lineTo(maat * 1.16, -maat * 0.12); s.closePath(); s.fill();
    // oren
    s.beginPath(); s.moveTo(maat * 0.62, -maat * 0.78); s.lineTo(maat * 0.72, -maat * 1.18); s.lineTo(maat * 0.94, -maat * 0.8); s.closePath(); s.fill();
    s.beginPath(); s.moveTo(maat * 0.96, -maat * 0.82); s.lineTo(maat * 1.14, -maat * 1.16); s.lineTo(maat * 1.24, -maat * 0.72); s.closePath(); s.fill();
    // staart
    s.beginPath(); s.moveTo(-maat * 1.0, -maat * 0.1); s.quadraticCurveTo(-maat * 1.7, -maat * 0.5, -maat * 1.6, -maat * 1.0);
    s.lineTo(-maat * 1.34, -maat * 0.78); s.quadraticCurveTo(-maat * 1.35, -maat * 0.3, -maat * 0.9, -maat * 0.02); s.closePath(); s.fill();
    s.restore();
    // felle ogen zolang de wolf er nog is
    if (shade > 0.1) {
      s.save();
      s.globalAlpha = Math.min(0.9, shade * 1.1);
      s.fillStyle = "#ff5a3c";
      s.beginPath(); s.arc(cx + maat * 0.78, cy - maat * 0.5, maat * 0.07, 0, 7); s.fill();
      s.beginPath(); s.arc(cx + maat * 1.0, cy - maat * 0.48, maat * 0.07, 0, 7); s.fill();
      s.restore();
    }
  }
  // v5.1: het licht per seizoen over de wereld. Een kleurwas van de lucht, plus een
  // zachte zonneglans die hoog en fel is in de zomer en laag en bleek in de winter.
  // Zo is in één blik te zien welk seizoen het is.
  function tekenSeizoenLicht() {
    var L = seizoenLicht();
    // De kleur van de lucht over het hele veld.
    s.fillStyle = rgbaKleur(L.lucht, L.luchtSterkte);
    s.fillRect(0, 0, DB, DH);
    // De zon: hoog in de zomer (bovenin, breed en fel), laag in de winter (in de hoek,
    // bleek). De schaduwrichting bepaalt waar de zon staat.
    var zx = DB * (0.5 + L.schaduwRichting * 0.32);
    var zy = DH * (0.06 + (1 - L.zonHoogte) * 0.34);
    var straal = Math.min(DB, DH) * (0.32 + L.zonHoogte * 0.5);
    var gl = s.createRadialGradient(zx, zy, 0, zx, zy, straal);
    gl.addColorStop(0, rgbaKleur(L.gloed, L.gloedSterkte));
    gl.addColorStop(1, rgbaKleur(L.gloed, 0));
    s.save();
    s.globalCompositeOperation = "screen";
    s.fillStyle = gl;
    s.fillRect(0, 0, DB, DH);
    s.restore();
  }
  // Donkere modus: een donkere wereld met alleen een lichtcirkel rond Tammi. De
  // cirkel wordt iets groter met de zaklamp. Verre schatten lichten heel zwak op.
  function tekenDonker(cx, cy) {
    var tx = T.tammi.x - cx, ty = T.tammi.y - cy;
    var zaklamp = T.voorraad && (T.voorraad.zaklamp | 0) > 0;
    // De zaklamp maakt de lichtcirkel groter: op niveau 1, 2 of 3 met 20%, 30% of
    // 40% (165 -> 198 / 214 / 231).
    var basis = 165 * (zaklamp ? (spulWaardeVan("zaklamp") || 1.2) : 1);
    var straal = basis + Math.sin(T.tammi.loop * 2) * 6;
    // zwakke gloed bij elke nog niet opgegraven schat
    for (var i = 0; i < T.schatten.length; i++) {
      var SK = T.schatten[i];
      if (SK.op) continue;
      var sx = SK.x - cx, sy = SK.y - cy;
      if (sx < -40 || sx > DB + 40 || sy < -40 || sy > DH + 40) continue;
      var gg = s.createRadialGradient(sx, sy, 0, sx, sy, 34);
      gg.addColorStop(0, "rgba(255,232,150,0.28)");
      gg.addColorStop(1, "rgba(255,232,150,0)");
      s.fillStyle = gg;
      s.beginPath(); s.arc(sx, sy, 34, 0, 7); s.fill();
    }
    // het duister met een gat rond Tammi
    s.save();
    var dg = s.createRadialGradient(tx, ty, straal * 0.35, tx, ty, straal);
    dg.addColorStop(0, "rgba(2,4,10,0)");
    dg.addColorStop(0.72, "rgba(2,4,10,0.72)");
    dg.addColorStop(1, "rgba(1,2,6,0.94)");
    s.fillStyle = dg;
    s.fillRect(0, 0, DB, DH);
    // zachte lichtrand om de cirkel
    s.strokeStyle = "rgba(255,238,190,0.10)"; s.lineWidth = 2;
    s.beginPath(); s.arc(tx, ty, straal, 0, 7); s.stroke();
    s.restore();
  }

  // ---------------------------------------------------------------- tekenen
  function teken() {
    s.setTransform(DPR, 0, 0, DPR, 0, 0);
    s.clearRect(0, 0, DB, DH);

    if (T.stand === "start") { tekenStart(); return; }
    if (T.stand === "missies") { tekenMissies(); return; }
    if (T.stand === "medailles") { tekenMedailles(); return; }
    if (T.stand === "kast") { tekenKast(); return; }
    if (T.stand === "stats") { tekenStats(); return; }
    if (T.stand === "meer") { tekenMeer(); return; }
    if (T.stand === "dagboek") { tekenDagboek(); return; }
    if (T.stand === "schattenboek") { tekenSchattenboek(); return; }
    if (T.stand === "kaart") { tekenKaart(); return; }
    if (T.stand === "sterrenkaart") { tekenSterrenkaart(); return; }
    if (T.stand === "agenda") { tekenAgenda(); return; }
    if (T.stand === "kalender") { tekenKalender(); return; }
    if (T.stand === "bieb") { tekenBieb(); return; }
    if (T.stand === "fossielen") { tekenFossielen(); return; }
    if (T.stand === "vlinders") { tekenVlinders(); return; }
    if (T.stand === "oudekaart") { tekenOudeKaart(); return; }
    if (T.stand === "eikels") { tekenEikels(); return; }
    if (T.stand === "veren") { tekenVederkast(); return; }
    if (T.stand === "munten") { tekenMunten(); return; }
    if (T.stand === "intro") { tekenIntro(); return; }
    if (T.stand === "training") { tekenTraining(); return; }
    if (T.stand === "records") { tekenRecords(); return; }
    if (T.stand === "certificaat") { tekenCertificaat(); return; }
    if (T.stand === "thuis") { tekenThuis(); return; }
    if (T.stand === "inrichten") { tekenInrichten(); return; }
    if (T.stand === "tuin") { tekenTuin(); return; }
    if (T.stand === "kleurplaten") { tekenKleurplaten(); return; }
    if (T.stand === "trofeeen") { tekenTrofeeen(); return; }
    if (T.stand === "vondstenkaart") { tekenVondstenkaart(); return; }
    if (T.stand === "weer") { tekenWeer(); return; }
    if (T.stand === "boeken") { tekenBoeken(); return; }
    if (T.stand === "stenen") { tekenStenen(); return; }
    if (T.stand === "sterrenhemel") { tekenSterrenhemel(); return; }
    if (T.stand === "boswinkel") { tekenBoswinkel(); return; }
    if (T.stand === "bewoners") { tekenBewoners(); return; }
    if (T.stand === "boswacht") { tekenBoswacht(); return; }
    if (T.stand === "herinneringen") { tekenHerinneringen(); return; }
    if (T.stand === "tijdlijn") { tekenTijdlijn(); return; }
    if (T.stand === "momenten") { tekenMomenten(); return; }
    if (T.stand === "dieren") { tekenDieren(); return; }
    if (T.stand === "watmist") { tekenWatMist(); return; }
    if (T.stand === "brief") { tekenBrief(); return; }
    if (T.stand === "verhalen") { tekenVerhalen(); return; }

    var cx = Math.max(0, Math.min(T.wereld.b - DB, T.cam.x));
    var cy = Math.max(0, Math.min(T.wereld.h - DH, T.cam.y));
    var schudx = T.schud > 0 ? Math.sin(T.schud * 40) * T.schud * 6 : 0;
    var schudy = T.schud > 0 ? Math.cos(T.schud * 33) * T.schud * 6 : 0;

    s.save();
    s.translate(-cx + schudx, -cy + schudy);

    if (T.bodem) s.drawImage(T.bodem, 0, 0);
    // De beek ligt op de bodem, onder al het andere (met zijn drooggevallen oude bedding).
    tekenBeek();
    // De plas met de bladeren die erop meedrijven (v4.7).
    tekenPlas();
    tekenDrijfBladeren();
    // De sneeuwlaag op de grond (v4.8) ligt op de bodem, onder al het andere.
    tekenSneeuwGrond();
    // Hoog gras dat in de wind meebeweegt (v4.9): alleen in de zomer.
    tekenHoogGras();
    // Tammi's pootafdrukken liggen op de bodem, onder al het andere.
    if (T.voetsporen && T.voetsporen.length) tekenVoetsporen();
    // Je oude voetstappen van een vorige keer liggen er ook, maar bleek.
    if (T.oudeRoute && T.oudeRoute.length) tekenOudeVoetsporen();
    // De moddersporen die Tammi op de natte grond achterliet (v4.8).
    if (T.modderSporen && T.modderSporen.length) tekenModderSporen();

    // Diep-bos-zone en labyrint-hagen liggen op de bodem.
    if (T.diep) tekenDiepZone();
    if (T.muren.length) tekenHagen();

    // graafplekken
    for (var i = 0; i < T.schatten.length; i++) if (T.schatten[i].gat > 0) tekenGat(T.schatten[i]);

    // gloed bij de dichtstbijzijnde schat als Tammi snuffelt
    if (T.tammi.snuffel) {
      var dichtst = null, dd = 1e9;
      for (var k = 0; k < T.schatten.length; k++) {
        if (T.schatten[k].op) continue;
        var af = afstand(T.tammi.x, T.tammi.y, T.schatten[k].x, T.schatten[k].y);
        if (af < dd) { dd = af; dichtst = T.schatten[k]; }
      }
      if (dichtst && dd < geurReikwijdte()) {
        var sterkte = 1 - dd / geurReikwijdte();
        var gl = s.createRadialGradient(dichtst.x, dichtst.y, 0, dichtst.x, dichtst.y, 60 + sterkte * 40);
        gl.addColorStop(0, "rgba(255,214,120," + (0.16 + sterkte * 0.44).toFixed(3) + ")");
        gl.addColorStop(0.6, "rgba(255,190,90," + (0.06 + sterkte * 0.2).toFixed(3) + ")");
        gl.addColorStop(1, "rgba(255,190,90,0)");
        s.fillStyle = gl;
        s.beginPath(); s.arc(dichtst.x, dichtst.y, 60 + sterkte * 40, 0, 7); s.fill();
        s.strokeStyle = "rgba(255,236,180," + (0.25 + sterkte * 0.5).toFixed(3) + ")";
        s.lineWidth = 2;
        s.beginPath(); s.arc(dichtst.x, dichtst.y, 22 + Math.sin(T.tammi.loop * 3) * 4, 0, 7); s.stroke();
      }
    }

    // geurkaars: alle schatten lichten op, ook ver weg
    if (T.kaars > 0) {
      for (var kz = 0; kz < T.schatten.length; kz++) {
        var SZ = T.schatten[kz];
        if (SZ.op) continue;
        var kg = s.createRadialGradient(SZ.x, SZ.y, 0, SZ.x, SZ.y, 46);
        kg.addColorStop(0, "rgba(255,238,170,0.42)");
        kg.addColorStop(0.6, "rgba(255,214,120,0.18)");
        kg.addColorStop(1, "rgba(255,214,120,0)");
        s.fillStyle = kg;
        s.beginPath(); s.arc(SZ.x, SZ.y, 46, 0, 7); s.fill();
      }
    }

    // aarde dat opvliegt
    for (var kl = 0; kl < T.kluiten.length; kl++) {
      var K = T.kluiten[kl];
      stip(K.x, K.y, K.r, "rgba(" + K.k + ",0.9)");
    }

    // decor, schatten en Tammi op volgorde van diepte. De lijst ligt al klaar; alleen
    // Tammi schuift, dus zij wordt op de juiste plek tussen de rest geschoven. Wat
    // buiten beeld staat slaan we over, zodat ook de grootste missie soepel blijft.
    // Mayra wordt apart getekend, vlak na Tammi, zodat haar diepte altijd klopt.
    var tammiGehad = false;
    for (var t2 = 0; t2 < T.lagen.length; t2++) {
      var it = T.lagen[t2];
      if (!tammiGehad && T.tammi.y <= it.y) {
        tekenTammi();
        // Mayra vlak na Tammi: zij loopt naast haar, dus zelfde dieptelaag
        if (T.meisje) tekenMeisje(T.meisje);
        tammiGehad = true;
      }
      if (it.meisje) continue; // Mayra staat niet meer in de lagen-lijst
      if (it.geheugen) { tekenGeheugen(it.geheugen); continue; }
      if (it.keuze) { tekenKeuzeDecor(it.keuze); continue; }
      if (it.bosboom) { tekenBosboom(it.bosboom); continue; }
      if (it.oudeEik) { tekenOudeEik(it.oudeEik.x, it.oudeEik.y); continue; }
      if (it.hut) { tekenHut(it.hut.x, it.hut.y); continue; }
      if (it.standbeeld) { tekenStandbeeld(it.standbeeld.x, it.standbeeld.y); continue; }
      if (it.taart) { tekenTaart(it.taart.x, it.taart.y); continue; }
      if (it.kerstboom) { tekenKerstboom(it.kerstboom.x, it.kerstboom.y); continue; }
      if (it.sneeuwpop) { tekenSneeuwpop(it.sneeuwpop.x, it.sneeuwpop.y); continue; }
      if (it.kampvuur) { tekenKampvuur(it.kampvuur.x, it.kampvuur.y); continue; }
      if (it.tent) { tekenTent(it.tent.x, it.tent.y); continue; }
      if (it.grot) {
        // Geheime grot tekenen: donkere opening in de grond
        var GR = it.grot;
        s.save(); s.translate(GR.x, GR.y);
        if (!T.grotOpen) {
          // Niet geopend: donkere ovale opening met schemer
          s.fillStyle = "rgba(18,10,5,0.75)";
          s.beginPath(); s.ellipse(0, 0, 22, 14, 0, 0, Math.PI * 2); s.fill();
          s.strokeStyle = "rgba(80,50,20,0.8)"; s.lineWidth = 2.5;
          s.beginPath(); s.ellipse(0, 0, 22, 14, 0, 0, Math.PI * 2); s.stroke();
          // Gloeiende rand
          var gg = s.createRadialGradient(0, -4, 2, 0, -4, 22);
          gg.addColorStop(0, "rgba(120,60,20,0.35)");
          gg.addColorStop(1, "rgba(80,40,10,0)");
          s.fillStyle = gg;
          s.beginPath(); s.ellipse(0, -4, 22, 14, 0, 0, Math.PI * 2); s.fill();
        } else {
          // Geopend: lichtere holte
          s.fillStyle = "rgba(60,35,10,0.55)";
          s.beginPath(); s.ellipse(0, 0, 22, 14, 0, 0, Math.PI * 2); s.fill();
          s.strokeStyle = "rgba(160,120,60,0.6)"; s.lineWidth = 1.5;
          s.beginPath(); s.ellipse(0, 0, 22, 14, 0, 0, Math.PI * 2); s.stroke();
        }
        s.restore();
        continue;
      }
      if (it.ruine) {
        tekenRuine(it.ruine);
        continue;
      }
      if (it.munt) {
        tekenMunt(it.munt);
        continue;
      }
      if (it.eikel) {
        tekenEikel(it.eikel);
        continue;
      }
      if (it.knikker) {
        tekenKnikker(it.knikker);
        continue;
      }
      if (it.steen) {
        if (!it.steen.op) tekenSteen(it.steen.naam, it.steen.x, it.steen.y, 13);
        continue;
      }
      if (it.veer) {
        tekenVederInWereld(it.veer);
        continue;
      }
      if (it.oudeMunt) {
        tekenOudeMuntInWereld(it.oudeMunt);
        continue;
      }
      if (it.feest) {
        tekenFeestTeken(it.feest.x, it.feest.y);
        continue;
      }
      if (it.heksenkring) { tekenHeksenkring(it.heksenkring); continue; }
      if (it.mossteen) { tekenMosSteen(it.mossteen); continue; }
      if (it.nest) { tekenNest(it.nest); continue; }
      if (it.hooibaal) { tekenHooibaal(it.hooibaal); continue; }
      if (it.d) {
        var D = it.d;
        var gr = Math.max(260, D.spr.height * D.g);
        if (D.x < cx - gr || D.x > cx + DB + gr || D.y < cy - gr || D.y > cy + DH + gr) continue;
        if (D.t === "boom") tekenBoom(D);
        else if (D.t === "strunk") tekenStrunk(D);
        else if (D.t === "rots") tekenRots(D);
        else tekenKlein(D);
      } else {
        var SK = it.schat;
        if (SK.x < cx - 60 || SK.x > cx + DB + 60 || SK.y < cy - 90 || SK.y > cy + DH + 60) continue;
        var skMaat = SK.groot ? 1.7 : 1;
        s.save(); s.translate(SK.x, SK.y);
        s.fillStyle = "rgba(30,50,20,0.2)";
        s.beginPath(); s.ellipse(1, 3, 14 * skMaat, 6 * skMaat, 0, 0, 7); s.fill();
        s.restore();
        if (SK.groot) {
          // De grote schat van een baasmissie gloeit goud.
          var bg2 = s.createRadialGradient(SK.x, SK.y - 14, 2, SK.x, SK.y - 14, 62);
          bg2.addColorStop(0, "rgba(255,222,140,0.55)");
          bg2.addColorStop(0.6, "rgba(255,196,90,0.22)");
          bg2.addColorStop(1, "rgba(255,196,90,0)");
          s.fillStyle = bg2;
          s.beginPath(); s.arc(SK.x, SK.y - 14, 62, 0, 7); s.fill();
        }
        tekenSchatVorm(SK.x, SK.y, SK.soort, skMaat, false);
        if (SK.groot || Math.sin(T.tammi.loop * 2 + SK.wiebel) > 0.05) {
          stip(SK.x - 10 * skMaat, SK.y - 10 * skMaat, 1.6 * skMaat, "rgba(255,255,255,0.65)");
        }
      }
    }
    if (!tammiGehad) { tekenTammi(); if (T.meisje) tekenMeisje(T.meisje); }

    // De sneeuw op de takken van de bomen (v4.8) ligt bovenop het decor.
    tekenSneeuwTakken();
    // De bloesem op de takken (lente) en de herfstkleuren (herfst) liggen er ook bovenop.
    tekenBlossemTakken();
    tekenHerfstTakken();

    // Gastpersonage naast of boven Tammi
    if (T.bezoeker && T.bezoeker.tijd > 0) tekenBezoeker();
    // De boswachter loopt mee en vertelt onderweg.
    if (T.meeloper && T.meeloperTijd > 0) tekenMeeloper();

    // vlinders fladderen rond
    for (var vfl = 0; vfl < T.vlinders.length; vfl++) tekenVlinderInWereld(T.vlinders[vfl]);

    // bessenstruiken, de regenboogbel en de donkere das
    for (var bsv = 0; bsv < T.bessen.length; bsv++) tekenBes(T.bessen[bsv]);
    if (T.bel) tekenBel(T.bel);
    if (T.das) tekenDas(T.das);
    // de vijf dieren met een eigen leven (v4.5)
    dierenTeken();

    // paaseieren die nog niet geraapt zijn
    for (var eei = 0; eei < T.eieren.length; eei++) { if (!T.eieren[eei].op) tekenEiWereld(T.eieren[eei]); }

    // natuur: bladeren, pluisjes, kevers en de vogel
    tekenNatuur();

    // de zes sfeerdetails (v4.7): de warme gloed bij het vuur, de muggen boven de
    // plas, de ademwolkjes en de waterdruppels van het afschudden.
    tekenVuurGloed();
    tekenMuggen();
    tekenAdem();
    tekenWaterDruppels();

    // de zes nieuwe sfeerdetails (v4.8): de bijen bij de bloemen, de druppels die na de
    // bui van de bladeren tikken en de druppels die bij het smelten vallen.
    tekenBijen();
    tekenBladDruppels();
    tekenSneeuwSmelt();

    // v4.9: de bloesem die dwarrelt (lente) en de eikels die vallen (herfst).
    tekenBloesems();
    tekenEikelsVal();

    // vonken bij een vondst
    for (var vk = 0; vk < T.vonken.length; vk++) {
      var V = T.vonken[vk];
      s.globalAlpha = Math.max(0, V.leven);
      stip(V.x, V.y, V.r, V.kleur);
      s.globalAlpha = 1;
    }

    // snuffelsporen in de lucht (warmer = dichterbij)
    for (var sp = 0; sp < T.sporen.length; sp++) {
      var SP = T.sporen[sp];
      s.globalAlpha = Math.max(0, SP.leven) * 0.7;
      stip(SP.x, SP.y, SP.r, SP.kleur);
      s.globalAlpha = 1;
    }

    s.restore();

    // zonnebundels die door het bladerdak vallen (zon van linksboven)
    s.save();
    s.globalCompositeOperation = "lighter";
    for (var bnd = 0; bnd < 5; bnd++) {
      var bx2 = ((bnd * 230 + T.tijd * 6) % (DB + 460)) - 300;
      var bg2 = s.createLinearGradient(bx2, 0, bx2 + 150, DH);
      bg2.addColorStop(0, "rgba(255,240,180,0.115)");
      bg2.addColorStop(0.55, "rgba(255,240,180,0.05)");
      bg2.addColorStop(1, "rgba(255,240,180,0)");
      s.fillStyle = bg2;
      s.beginPath();
      s.moveTo(bx2, -10); s.lineTo(bx2 + 80, -10);
      s.lineTo(bx2 + 250, DH + 10); s.lineTo(bx2 + 130, DH + 10);
      s.closePath(); s.fill();
    }
    s.restore();

    // stofjes die in het licht zweven
    // motjes in de lucht: per thema anders (stof, sneeuw, regen, mist of vuurvliegjes)
    var themaB = themaNu();
    for (var dm = 0; dm < T.moten.length; dm++) {
      var MO = T.moten[dm];
      if (themaB.weer === "mist") {
        var mg = s.createRadialGradient(MO.x, MO.y, 0, MO.x, MO.y, MO.r);
        mg.addColorStop(0, "rgba(255,255,255," + MO.a.toFixed(3) + ")");
        mg.addColorStop(1, "rgba(255,255,255,0)");
        s.fillStyle = mg;
        s.beginPath(); s.arc(MO.x, MO.y, MO.r, 0, 7); s.fill();
      } else if (themaB.weer === "regen") {
        s.strokeStyle = "rgba(214,230,246," + MO.a.toFixed(3) + ")";
        s.lineWidth = MO.r;
        s.beginPath();
        s.moveTo(MO.x, MO.y);
        s.lineTo(MO.x - MO.vx * 0.05, MO.y - MO.vy * 0.05);
        s.stroke();
      } else {
        s.globalAlpha = MO.a;
        stip(MO.x, MO.y, MO.r, themaB.weer === "sneeuw" ? "#ffffff"
          : (themaB.weer === "gloed" ? "#ffe9a8" : "#fff8d8"));
        s.globalAlpha = 1;
      }
    }

    // De regenboog na een flinke bui (v4.8): boven het bos, over het geheel heen.
    tekenRegenboog();

    // De schaduwwolf van de eindbaas: hoe meer schatten je vindt, hoe meer van de
    // schaduw oplost. In drie fases zie je hem verdwijnen.
    if (T.eindbaasActief) {
      var totaalSch = MISSIES[T.mi] ? MISSIES[T.mi].schatten : 1;
      var shade = Math.max(0, 1 - T.gedaan / Math.max(1, totaalSch));
      tekenEindbaasWolf(shade);
    }

    // warme kleurtoon over het geheel
    s.fillStyle = "rgba(255,198,110,0.055)";
    s.fillRect(0, 0, DB, DH);

    // Briltint: de gekozen bril geeft het beeld een eigen zweem.
    if (window.TammiInst && window.TammiInst.brilTint) {
      var btint = window.TammiInst.brilTint();
      if (btint) { s.fillStyle = btint; s.fillRect(0, 0, DB, DH); }
    }

    // Nacht-modus: donkerblauw waas over het bos als het na 21u of voor 7u is.
    // De Zonsondergang-vacht ziet 's avonds extra goed: het waas is dan veel lichter.
    if (window.TammiInst && window.TammiInst.nachtActief && window.TammiInst.nachtActief()) {
      s.fillStyle = "rgba(8,16,52," + (vachtIs("zonsondergang") ? "0,18" : "0,42") + ")";
      s.fillRect(0, 0, DB, DH);
      // Sterren in de nacht-modus: kleine lichtpuntjes boven in het beeld.
      if (!T._nachtSterren) {
        T._nachtSterren = [];
        for (var ns = 0; ns < 42; ns++) {
          T._nachtSterren.push({ x: Math.random() * DB, y: Math.random() * DH * 0.35,
            a: 0.3 + Math.random() * 0.5, r: 0.7 + Math.random() * 1.1 });
        }
      }
      for (var ns2 = 0; ns2 < T._nachtSterren.length; ns2++) {
        var nst = T._nachtSterren[ns2];
        s.globalAlpha = nst.a * (0.7 + 0.3 * Math.sin(performance.now() / 700 + ns2));
        stip(nst.x, nst.y, nst.r, "#e8f0ff");
      }
      s.globalAlpha = 1;
      // De Sterrenvacht laat schatten ook in het donker heel zwak oplichten.
      if (vachtIs("sterrenvacht")) {
        for (var sv = 0; sv < T.schatten.length; sv++) {
          var SV = T.schatten[sv];
          if (SV.op) continue;
          var gvx = SV.x - cx, gvy = SV.y - cy;
          if (gvx < -40 || gvx > DB + 40 || gvy < -40 || gvy > DH + 40) continue;
          var gvg = s.createRadialGradient(gvx, gvy, 0, gvx, gvy, 30);
          gvg.addColorStop(0, "rgba(196,222,255,0.22)");
          gvg.addColorStop(1, "rgba(196,222,255,0)");
          s.fillStyle = gvg;
          s.beginPath(); s.arc(gvx, gvy, 30, 0, 7); s.fill();
        }
      }
    }

    // en het licht en de kleur van dit hoofdstuk erover heen
    if (themaB.dekking > 0) {
      s.save();
      s.globalCompositeOperation = themaB.wijze;
      s.fillStyle = "rgba(" + themaB.tint + "," + themaB.dekking + ")";
      s.fillRect(0, 0, DB, DH);
      s.restore();
    }

    // v5.1: het licht van dit seizoen erover heen (kleur van de lucht en de zon).
    tekenSeizoenLicht();

    // Avondgloed: warme oranje-paarse gloed voor de laatste hoofdstukken.
    var hsAvond = MISSIES[T.mi] ? MISSIES[T.mi].hoofdstuk : 0;
    if (hsAvond >= HOOFDSTUKKEN.length - 5) {
      var agr = s.createLinearGradient(0, 0, 0, DH);
      agr.addColorStop(0, "rgba(200,80,150,0.08)");
      agr.addColorStop(0.4, "rgba(255,140,60,0.16)");
      agr.addColorStop(1, "rgba(180,60,80,0.10)");
      s.save();
      s.globalCompositeOperation = "screen";
      s.fillStyle = agr;
      s.fillRect(0, 0, DB, DH);
      s.restore();
    }

    // --- ronde 2: dag-weer en zicht ---
    // Diep bos of mist: kleiner zicht (donkere rand rond het midden). Met de
    // Schaduw-vacht is het zicht in de diep-bos-zone een stuk ruimer.
    var zichtExtra = 0;
    if (T.diep && inDiep(T.tammi.x, T.tammi.y)) zichtExtra = vachtIs("schaduw") ? 0.18 : 0.42;
    if (T.dagWeer === "mist") zichtExtra = Math.max(zichtExtra, 0.34);
    if (zichtExtra > 0) {
      var kz = s.createRadialGradient(DB / 2, DH / 2, DH * (0.34 - zichtExtra * 0.45),
                                      DB / 2, DH / 2, DH * 0.95);
      kz.addColorStop(0, "rgba(0,0,0,0)");
      kz.addColorStop(1, "rgba(6,14,8," + (Math.min(0.9, zichtExtra * 1.5)).toFixed(3) + ")");
      s.fillStyle = kz; s.fillRect(0, 0, DB, DH);
    }
    // sneeuw: witte gloed; regen: koele zweem.
    if (T.dagWeer === "sneeuw") { s.fillStyle = "rgba(240,246,255,0.10)"; s.fillRect(0, 0, DB, DH); }
    if (T.dagWeer === "regen") { s.fillStyle = "rgba(150,180,210,0.10)"; s.fillRect(0, 0, DB, DH); }
    // Winterevenement: een koude gloed en een lichte sneeuwval over het bos.
    if (T.winter) {
      s.fillStyle = "rgba(232,242,255,0.12)"; s.fillRect(0, 0, DB, DH);
      for (var ws = 0; ws < 40; ws++) {
        var wsy = (ws * 53 + T.tammi.loop * 40) % DH;
        var wsx = (ws * 97 + Math.sin(T.tammi.loop + ws) * 20) % DB;
        s.globalAlpha = 0.55;
        stip(wsx, wsy, 1.6, "#ffffff");
      }
      s.globalAlpha = 1;
    }
    // rook: een grijs waas dat het zicht belemmert.
    if (T.rook > 0) {
      var rookA = Math.min(1, T.rook) * 0.82;
      s.fillStyle = "rgba(158,158,156," + rookA.toFixed(3) + ")";
      s.fillRect(0, 0, DB, DH);
      tekst("Rook. Je ziet even niets.", DB / 2, DH * 0.5, 20, "rgba(60,60,60,0.92)", 800, "center");
    }

    // zachte verdonkering aan de randen, dat geeft het bos diepte
    var vg = s.createRadialGradient(DB / 2, DH / 2, DH * 0.34, DB / 2, DH / 2, DH * 0.9);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(8,18,6,0.34)");
    s.fillStyle = vg; s.fillRect(0, 0, DB, DH);

    // Donkere modus: de wereld is donker op een lichtcirkel rond Tammi na, met
    // zwak oplichtende schatten in de verte.
    if (donkerModus()) tekenDonker(cx, cy);

    // naargevoel van een vondst
    if (T.tint > 0) {
      s.fillStyle = "rgba(255,240,180," + (T.tint * 0.35).toFixed(3) + ")";
      s.fillRect(0, 0, DB, DH);
    }

    tekenHud();
    // De tekstballon van een personage zweeft boven het speelveld.
    tekenBallonWereld();
    if (T.stand === "gehaald") tekenGehaald();
    if (T.stand === "afgelopen") tekenAfgelopen();
    if (T.gepauzeerd && T.stand === "spelen") tekenPauze();
    // De vergrote kaart ligt als een doorschijnend venster over het speelveld.
    if (T.stand === "spelen" || T.stand === "gehaald") kaartTekenKnop();
    if (T.stand === "spelen" && T.kaartOpen) tekenKaartOverlay();
    // Het gastenboek bij de hut ligt als een kaart over het bos.
    if (T.stand === "spelen" && T.gastenboekOpen) tekenGastenboek();
  }

  function tekenHud() {
    var m = MISSIES[T.mi];
    // tijdstraf bovenaan
    var deel = Math.max(0, T.tijd / m.tijd);
    s.fillStyle = "rgba(20,26,18,0.35)";
    rond(DB / 2, 22, DB / 2 - 30, 7, 7); s.fill();
    s.fillStyle = deel > 0.35 ? "#7fd14f" : deel > 0.18 ? "#f0b429" : "#e2564a";
    rond(DB / 2, 22, (DB / 2 - 30) * deel, 7, 7); s.fill();

    // twee vakken bovenin, elk de helft van de breedte, en de schatten op een rij eronder
    var marge = 16, gat = 10;
    var vakB = (DB - 2 * marge - gat) / 2;
    var lx = marge, rx = marge + vakB + gat;
    var klein = vakB < 230;
    s.fillStyle = "rgba(18,24,16,0.55)";
    rond(lx + vakB / 2, 46, vakB / 2, 27, 12); s.fill();
    rond(rx + vakB / 2, 46, vakB / 2, 27, 12); s.fill();
    tekst(m.naam, lx + 10, 40, klein ? 14 : 17, "#f2f6ea", 700);
    tekst((m.baas ? "Grote schat " : "Schat ") + T.gedaan + " / " + m.schatten, lx + 10, 62, 13, "#cfe0bd", 500);
    tekst(T.rustig ? "rustig" : ("Tijd " + Math.ceil(T.tijd) + " s"), rx + 10, 40, klein ? 14 : 15, "#f2f6ea", 700);
    tekst("Punten " + T.score, rx + 10, 62, 13, "#cfe0bd", 500);

    var maat = Math.min(0.95, (DB - 64) / (m.schatten * 32));
    for (var i = 0; i < m.schatten; i++) {
      var op = i < T.gedaan;
      s.globalAlpha = op ? 1 : 0.42;
      tekenSchatVorm(36 + i * 32 * maat, 98, i % 3, 0.95 * maat, op);
      s.globalAlpha = 1;
    }

    // graafbalk bij het graven
    if (T.tammi.graaf > 0 && T.tammi.graaf < 1) {
      var bx = T.tammi.x, by = T.tammi.y - 56;
      s.save(); s.translate(-Math.max(0, Math.min(T.wereld.b - DB, T.cam.x)) + (T.schud > 0 ? Math.sin(T.schud * 40) * T.schud * 6 : 0),
                 -Math.max(0, Math.min(T.wereld.h - DH, T.cam.y)) + (T.schud > 0 ? Math.cos(T.schud * 33) * T.schud * 6 : 0));
      s.fillStyle = "rgba(0,0,0,0.35)"; rond(bx, by, 26, 6, 6); s.fill();
      s.fillStyle = "#e9c46a"; rond(bx, by, 26 * T.tammi.graaf, 6, 6); s.fill();
      s.restore();
    }

    // Kompas-indicator: kleine cirkel linksboven met pijl naar dichtstbijzijnde ongegraven schat
    if (T.stand === "spelen" && T.schatten.length > 0 &&
        window.TammiInst && window.TammiInst.kompas && window.TammiInst.kompas()) {
      var kDichtst = null, kAfst = 1e9;
      for (var ki = 0; ki < T.schatten.length; ki++) {
        if (!T.schatten[ki].op) {
          var kaf = afstand(T.tammi.x, T.tammi.y, T.schatten[ki].x, T.schatten[ki].y);
          if (kaf < kAfst) { kAfst = kaf; kDichtst = T.schatten[ki]; }
        }
      }
      if (kDichtst) {
        var kpx = 30, kpy = 80;
        s.fillStyle = "rgba(18,24,16,0.55)";
        s.beginPath(); s.arc(kpx, kpy, 16, 0, 7); s.fill();
        s.strokeStyle = "rgba(240,246,232,0.8)"; s.lineWidth = 1.5;
        s.beginPath(); s.arc(kpx, kpy, 16, 0, 7); s.stroke();
        var khoek = Math.atan2(kDichtst.y - T.tammi.y, kDichtst.x - T.tammi.x);
        s.save();
        s.translate(kpx, kpy);
        s.rotate(khoek);
        s.fillStyle = "#ffd166";
        s.beginPath(); s.moveTo(11, 0); s.lineTo(-6, -6); s.lineTo(-6, 6); s.closePath(); s.fill();
        s.strokeStyle = "rgba(90,60,10,0.5)"; s.lineWidth = 1; s.stroke();
        s.restore();
      }
    }

    // Zwaar terrein melding (onder de tijdsbalk, gecentreerd). Met het zwemvest
    // aan is er geen vertraging, en dat zeggen we er dan bij.
    if (zwaarNu()) {
      s.fillStyle = "rgba(18,24,16,0.55)";
      rond(DB / 2, 112, 56, 10, 8); s.fill();
      tekst("Zwaar terrein", DB / 2, 116, 11, "#f2c94c", 700, "center");
    } else if (T.zwaarTerrein && T.voorraad && (T.voorraad.zwemvest | 0) > 0) {
      s.fillStyle = "rgba(18,24,16,0.55)";
      rond(DB / 2, 112, 56, 10, 8); s.fill();
      tekst("Zwemvest aan", DB / 2, 116, 11, "#9fe0ff", 700, "center");
    }

    // Windwijzer: kleine pijl linksboven als wind actief is
    if (T.wind && T.wind.richting !== 0) {
      var wxpos = 30, wypos = T.zwaarTerrein ? 134 : 112;
      s.fillStyle = "rgba(18,24,16,0.55)";
      s.beginPath(); s.arc(wxpos, wypos, 12, 0, 7); s.fill();
      s.save();
      s.translate(wxpos, wypos);
      s.rotate(T.wind.richting === 1 ? 0 : Math.PI);
      s.fillStyle = T.wind.richting === 1 ? "#7fd14f" : "#e2564a";
      s.beginPath(); s.moveTo(9, 0); s.lineTo(-5, -5); s.lineTo(-5, 5); s.closePath(); s.fill();
      s.restore();
      tekst(T.wind.richting === 1 ? "+" : "-", wxpos, wypos + 4, 9, "#fff", 700, "center");
    }

    // --- ronde 2: hongerbalkje en het weer van vandaag (alleen tijdens spelen) ---
    if (T.stand === "spelen") {
      var hpx = 58, hpw = 108;
      s.fillStyle = "rgba(18,24,16,0.55)";
      rond(hpx + hpw / 2, 74, hpw / 2, 7, 7); s.fill();
      var hdl = Math.max(0, Math.min(1, T.honger / 100));
      s.fillStyle = T.honger > 70 ? "#e2564a" : (T.honger > 40 ? "#f0b429" : "#7fd14f");
      rond(hpx + hpw / 2, 74, (hpw / 2) * hdl, 7, 7); s.fill();
      // Links uitgelijnd met de weer-/sfeerregel eronder, zodat het één nette kolom is.
      tekst("Honger", 58, 94, 11, "#f2f6ea", 700, "left");
    }
    var weerKleur = T.dagWeer === "regen" ? "#9fc4e8" : T.dagWeer === "sneeuw" ? "#eaf1ff"
      : T.dagWeer === "mist" ? "#d8ded8" : T.dagWeer === "wind" ? "#cfe6c3" : "#e8f0d8";
    tekst("Weer: " + T.dagWeer, 58, 110, 12, weerKleur, 700, "left");
    // De sfeer van dit hoofdstuk en de grond onder Tammi's poten: zo zie je dat elk
    // hoofdstuk anders klinkt en op welke ondergrond ze loopt.
    var sfeerN = sfeerNu();
    tekst("Sfeer: " + sfeerN.naam, 58, 126, 11, "#cfe0bd", 700, "left");
    tekst("Grond: " + ondergrondNu(), 58, 142, 11, "#e8dcc0", 700, "left");
    if (T.dubbelTimer > 0) {
      tekst("Dubbel " + Math.ceil(T.dubbelTimer) + "s", 58, 158, 12, "#ffd166", 700, "left");
    }
    if (AANRAAK) {
      // De knoppen staan rechtsonder; de hint staat gecentreerd in de vrije
      // ruimte links ernaast (tekstPassend zet de tekst altijd gecentreerd).
      var ruimteLinks = knopGraaf.x - knopGraaf.r - 24;
      if (ruimteLinks > 110) {
        // Als je spullen bij je hebt, staan die linksonder; dan gaat de hint erboven.
        var hintY = spulKnoppen().length > 0 ? DH - 78 : DH - 14;
        tekstPassend("Sleep om te lopen", ruimteLinks / 2 + 6, hintY, 13, "rgba(240,246,232,0.92)", 600, ruimteLinks - 14);
      }
    } else if (DH >= 430) {
      tekstPassend("Pijltjes of WASD lopen  .  Shift snuffelen  .  E graven", DB / 2, DH - 6, 13, "rgba(240,246,232,0.85)", 500, DB - 16);
    }

    // Mayra's aanwijzer: een gouden pijl naar de dichtstbijzijnde schat
    if (T.hint > 0) {
      var dichtb = null, db2 = 1e9;
      for (var hb = 0; hb < T.schatten.length; hb++) {
        if (T.schatten[hb].op) continue;
        var ab = afstand(T.tammi.x, T.tammi.y, T.schatten[hb].x, T.schatten[hb].y);
        if (ab < db2) { db2 = ab; dichtb = T.schatten[hb]; }
      }
      if (dichtb) {
        s.globalAlpha = Math.min(1, T.hint / 2);
        s.save();
        s.translate(DB / 2, 136);
        s.rotate(Math.atan2(dichtb.y - T.tammi.y, dichtb.x - T.tammi.x));
        s.fillStyle = "#ffd166";
        s.beginPath(); s.moveTo(15, 0); s.lineTo(-9, -9); s.lineTo(-9, 9); s.closePath(); s.fill();
        s.strokeStyle = "rgba(90,60,10,0.6)"; s.lineWidth = 1.4; s.stroke();
        s.restore();
        tekst("Mayra wijst: " + Math.round(db2 / 10) + " stappen", DB / 2, 162, 13, "#fff6dc", 700, "center");
        s.globalAlpha = 1;
      }
    }

    // scherm: de knoppen onderaan en de spullen die je bij je hebt
    tekenKnoppen();
    tekenSpullen();
    // De "Plant hier"-knop als je een eikel bij je hebt.
    tekenPlantKnop();
    // Auto-opgeslagen-stand: klein teken rechtsboven dat je missie bewaard is.
    if (T.stand === "spelen" && T.bewaardKort > 0) {
      var blW = 78, blX = DB - blW / 2 - 12, blY = 118;
      s.globalAlpha = Math.min(1, T.bewaardKort);
      s.fillStyle = "rgba(18,24,16,0.62)";
      rond(blX, blY, blW / 2, 9, 8); s.fill();
      // Klein schijfje (diskette) als teken van opslaan, met paden getekend.
      s.fillStyle = "#9fe07a";
      rond(blX - blW / 2 + 12, blY, 6, 6, 1.5); s.fill();
      s.fillStyle = "#12301a";
      s.fillRect(blX - blW / 2 + 9.6, blY - 2.4, 4.8, 2.4);
      s.fillStyle = "#dff3d0";
      tekst("bewaard", blX + 6, blY + 4, 11, "#dff3d0", 700, "center");
      s.globalAlpha = 1;
    }
    if (T.meldingTijd > 0 && T.melding) {
      s.globalAlpha = Math.min(1, T.meldingTijd * 1.4);
      s.fillStyle = "rgba(18,24,16,0.72)";
      rond(DB / 2, DH * 0.62, Math.min(DB / 2 - 20, 160), 17, 10); s.fill();
      tekstPassend(T.melding, DB / 2, DH * 0.62 + 5, 14, "#ffe9a8", 700, DB - 50);
      s.globalAlpha = 1;
    }
    // Een uitlegkaartje bij een vondst in de wereld komt bovenop alles.
    tekenInfoKaart();
  }

  // Op een telefoon zijn deze twee knoppen de hele bediening, dus daar maken we
  // ze groot genoeg voor een duim. Op de computer zijn het hulpknopjes naast het
  // toetsenbord en blijven ze klein.
  var KR = AANRAAK
    ? (DH < 460 ? 38 : Math.min(48, Math.round(DB * 0.12)))
    : (DH < 440 ? 32 : 42);
  // Linkshandig-modus: GRAAF rechts, SNUFFEL links (gewisseld).
  var linksH = !!(window.TammiInst && window.TammiInst.links && window.TammiInst.links());
  var knopSnuffel = linksH
    ? { x: 14 + KR, y: DH - 14 - KR, r: KR }
    : { x: DB - 14 - KR, y: DH - 14 - KR, r: KR };
  var knopGraaf = linksH
    ? { x: Math.round(14 + KR * 3.05), y: Math.round(DH - 14 - KR * 0.86), r: Math.round(KR * 0.86) }
    : { x: Math.round(DB - 26 - KR * 3.05), y: Math.round(DH - 14 - KR * 0.86), r: Math.round(KR * 0.86) };
  function tekenKnoppen() {
    // Zachte donkere voet onderaan, zodat de knoppen en de hint leesbaar blijven
    // op een lichte bodem.
    var voet = s.createLinearGradient(0, DH - 130, 0, DH);
    voet.addColorStop(0, "rgba(8,16,8,0)");
    voet.addColorStop(1, "rgba(8,16,6,0.45)");
    s.fillStyle = voet;
    s.fillRect(0, DH - 130, DB, 130);

    for (var i = 0; i < 2; i++) {
      var k = i === 0 ? knopSnuffel : knopGraaf;
      var f = k.r / 42;                        // het teken groeit mee met de knop
      var aan = (i === 0 && T.tammi.snuffel) || (i === 1 && T.tammi.graaf > 0);
      s.fillStyle = aan ? "rgba(127,209,79,0.95)" : "rgba(18,24,16,0.62)";
      s.beginPath(); s.arc(k.x, k.y, k.r, 0, 7); s.fill();
      s.strokeStyle = "rgba(240,246,232,0.75)"; s.lineWidth = 2.5;
      s.beginPath(); s.arc(k.x, k.y, k.r, 0, 7); s.stroke();
      // klein teken boven het woord
      s.strokeStyle = "#fff"; s.lineWidth = 2 * f; s.lineCap = "round";
      if (i === 0) {
        // geurspoortjes die van de neus af waaien
        for (var g2 = -1; g2 <= 1; g2++) {
          s.beginPath();
          s.moveTo(k.x - 4 * f, k.y - 12 * f + g2 * 3 * f);
          s.quadraticCurveTo(k.x + 2 * f, k.y - 15 * f + g2 * 3 * f, k.x + 7 * f, k.y - 12 * f + g2 * 3 * f);
          s.stroke();
        }
        stip(k.x - 6 * f, k.y - 5 * f, 2.2 * f, "#fff");
      } else {
        // schepje
        s.beginPath(); s.moveTo(k.x, k.y - 19 * f); s.lineTo(k.x, k.y - 6 * f); s.stroke();
        s.beginPath(); s.moveTo(k.x - 6 * f, k.y - 5 * f); s.lineTo(k.x + 6 * f, k.y - 5 * f); s.stroke();
        s.beginPath(); s.moveTo(k.x - 5 * f, k.y - 19 * f); s.lineTo(k.x + 5 * f, k.y - 19 * f); s.stroke();
      }
      tekst(i === 0 ? "SNUFFEL" : "GRAAF", k.x, k.y + 18 * f, Math.max(11, Math.round(13 * f)), "#fff", 700, "center");
    }
    // stuurbesturing links (alleen zichtbaar tekenen als gebruikt)
    if (T.stuur && T.stuur.aan) {
      var sx = T.stuur.bx, sy = T.stuur.by;
      s.strokeStyle = "rgba(255,255,255,0.55)"; s.lineWidth = 2;
      s.beginPath(); s.arc(sx, sy, 44, 0, 7); s.stroke();
      s.fillStyle = "rgba(255,255,255,0.4)";
      s.beginPath(); s.arc(sx + T.stuur.dx * 34, sy + T.stuur.dy * 34, 18, 0, 7); s.fill();
    }
  }

  // ---------------------------------------------------------------- kaartvergroting
  // Tijdens een missie kun je rechtsboven een vergrote kaart van de wereld openen:
  // alle schatten als stipjes, Tammi als pijltje, en de rand van de wereld.
  // De kaartknop in de hoek. De hoogte schaalt mee met het scherm: op een kort
  // scherm botste de vaste plek (72) met de titel van het 'missie gehaald'-scherm.
  function kaartKnopRect() {
    var y = Math.max(10, Math.round(DH * 0.09)) - 16;
    return { x: DB - 28 - 16, y: y, b: 32, h: 32 };
  }
  function kaartKnopGeraakt(p) { return inTegel(kaartKnopRect(), p); }
  function kaartTekenKnop() {
    var k = kaartKnopRect();
    var cx = k.x + k.b / 2, cy = k.y + k.h / 2;
    s.fillStyle = T.kaartOpen ? "rgba(46,107,42,0.92)" : "rgba(18,24,16,0.62)";
    rond(cx, cy, k.b / 2, k.h / 2, 8); s.fill();
    s.strokeStyle = "rgba(240,246,232,0.8)"; s.lineWidth = 1.6;
    rond(cx, cy, k.b / 2, k.h / 2, 8); s.stroke();
    s.strokeStyle = "#fff"; s.lineWidth = 1.3; s.lineJoin = "round";
    s.beginPath();
    s.moveTo(cx - 8, cy + 5); s.lineTo(cx - 8, cy - 5); s.lineTo(cx - 1, cy - 2);
    s.lineTo(cx + 6, cy - 5); s.lineTo(cx + 6, cy + 5); s.lineTo(cx - 1, cy + 2); s.closePath();
    s.stroke();
    tekst("Kaart", cx, k.y + k.h + 11, 9, "#f2f6ea", 600, "center");
  }
  function tekenKaartOverlay() {
    var marge = 24;
    var pw = DB - 2 * marge, ph = Math.min(DH - 170, DB * 0.78);
    var px = marge, py = 118;
    s.fillStyle = "rgba(14,26,14,0.82)";
    rond(px + pw / 2, py + ph / 2, pw / 2, ph / 2, 14); s.fill();
    s.strokeStyle = "rgba(233,169,60,0.85)"; s.lineWidth = 2;
    rond(px + pw / 2, py + ph / 2, pw / 2, ph / 2, 14); s.stroke();
    var ipx = px + 12, ipy = py + 12, ipw = pw - 24, iph = ph - 24;
    var sch = Math.min(ipw / T.wereld.b, iph / T.wereld.h);
    var kw = T.wereld.b * sch, kh = T.wereld.h * sch;
    var ox = ipx + (ipw - kw) / 2, oy = ipy + (iph - kh) / 2;
    s.fillStyle = "#efe4c2"; s.fillRect(ox, oy, kw, kh);
    s.strokeStyle = "rgba(120,90,50,0.9)"; s.lineWidth = 2; s.strokeRect(ox, oy, kw, kh);
    for (var i = 0; i < T.schatten.length; i++) {
      var S = T.schatten[i];
      s.fillStyle = S.op ? "rgba(120,100,60,0.35)" : "#b8860b";
      s.beginPath(); s.arc(ox + S.x * sch, oy + S.y * sch, S.op ? 2 : 3.4, 0, 7); s.fill();
    }
    if (T.grot) { s.fillStyle = "#6b3fa0"; s.beginPath(); s.arc(ox + T.grot.x * sch, oy + T.grot.y * sch, 4, 0, 7); s.fill(); }
    if (T.ruine) { s.fillStyle = "#7a7a72"; s.fillRect(ox + T.ruine.x * sch - 3, oy + T.ruine.y * sch - 2, 6, 4); }
    if (T.munt && !T.munt.op) { s.fillStyle = "#e9c04c"; s.beginPath(); s.arc(ox + T.munt.x * sch, oy + T.munt.y * sch, 3, 0, 7); s.fill(); }
    if (T.eikel && !T.eikel.op) { s.fillStyle = "#c8923f"; s.beginPath(); s.arc(ox + T.eikel.x * sch, oy + T.eikel.y * sch, 3, 0, 7); s.fill(); }
    var tx = ox + T.tammi.x * sch, ty = oy + T.tammi.y * sch;
    s.save(); s.translate(tx, ty);
    s.fillStyle = "#d33a2a";
    s.beginPath(); s.moveTo(0, -7); s.lineTo(-5, 6); s.lineTo(0, 3); s.lineTo(5, 6); s.closePath(); s.fill();
    s.restore();
    tekstPassend("Dit is het bos. Stipjes zijn schatten.", DB / 2, py + ph + 18, 12, "#f2f6ea", 600, DB - 40);
    tekstPassend("Tik nogmaals op de kaart-knop om te sluiten.", DB / 2, py + ph + 34, 11, "#cfe0bd", 500, DB - 40);
  }

  // ---------------------------------------------------------------- spullen
  // De spullen die je in je zak hebt, staan als ronde knoppen linksonder.
  function spulKnoppen() {
    var soorten = spullenLijst(), uit = [];
    var r = Math.max(17, KR * 0.5);
    var y = DH - 16 - r;
    for (var i = 0; i < soorten.length; i++) {
      var s2 = soorten[i];
      var aantal = T.voorraad[s2.naam] | 0;
      if (aantal <= 0) continue;
      uit.push({ naam: s2.naam, titel: s2.titel, aantal: aantal,
        x: 16 + r + uit.length * (r * 2 + 8), y: y, r: r });
    }
    return uit;
  }
  // De "Plant hier"-knop: verschijnt tijdens het spelen als je een eikel bij je
  // hebt. Je plant dan een boom in het BOS zelf, op de plek waar Tammi staat.
  function plantKnopRect() {
    var b = Math.min(168, DB - 40), h = 30;
    return { x: (DB - b) / 2, y: Math.round(DH * 0.30), b: b, h: h };
  }
  function tekenPlantKnop() {
    if (T.stand !== "spelen" || T.gepauzeerd) return;
    if (!window.TammiExtra || !window.TammiExtra.eikels || window.TammiExtra.eikels() <= 0) return;
    var k = plantKnopRect();
    s.fillStyle = "rgba(46,107,42,0.90)";
    rond(k.x + k.b / 2, k.y + k.h / 2, k.b / 2, k.h / 2, 12); s.fill();
    s.strokeStyle = "rgba(240,246,232,0.85)"; s.lineWidth = 1.6;
    rond(k.x + k.b / 2, k.y + k.h / 2, k.b / 2, k.h / 2, 12); s.stroke();
    tekstPassend("Plant hier (eikel)", k.x + k.b / 2, k.y + k.h / 2 + 5, 13, "#fff", 700, k.b - 16);
  }
  // Een eikel in het bos planten op de plek waar Tammi staat. De boom blijft.
  function plantHier() {
    var X = window.TammiExtra || {};
    if (!X.bosboomZet || !X.gebruikEikel) return;
    if (!X.gebruikEikel()) { meldKort("Je hebt geen eikel om te planten."); klinkt("tik"); return; }
    var xPct = Math.round((T.tammi.x / T.wereld.b) * 100);
    var yPct = Math.round((T.tammi.y / T.wereld.h) * 100);
    X.bosboomZet(T.mi, xPct, yPct);
    var bobj = { x: T.tammi.x, y: T.tammi.y, stap: 0, dag: Math.floor(Date.now() / 86400000) };
    T.bosbomen.push(bobj);
    T.lagen.push({ y: T.tammi.y, bosboom: bobj });
    T.lagen.sort(function (a, b7) { return a.y - b7.y; });
    meldKort("Een eikel geplant! Deze boom blijft hier staan.");
    klinkt("vondst");
  }
  // Eén regel in het gastenboek schrijven (één regel per dag).
  function gastenboekSchrijf() {
    var X = window.TammiExtra || {};
    if (X.gastenboekVandaag && X.gastenboekVandaag()) { meldKort("Je hebt vandaag al geschreven."); klinkt("tik"); return; }
    var tekst = window.prompt("Wat wil je in het gastenboek schrijven?", "");
    if (tekst === null) return;
    tekst = String(tekst).trim().slice(0, 80);
    if (!tekst) return;
    var naam = (window.TammiInst && window.TammiInst.naamTammi) ? window.TammiInst.naamTammi() : "Tammi";
    if (X.gastenboekZet && X.gastenboekZet(tekst, naam)) { meldKort("Opgeschreven in het gastenboek!"); klinkt("vondst"); }
    else meldKort("Dat lukte niet.");
  }
  function meldKort(tekst) { T.melding = tekst; T.meldingTijd = 2.6; }
  // Uitrusting die passief werkt zolang je hem in je zak hebt: niet verbruiken.
  var PASSIEVE_SPULLEN = { regenpakje: 1, zwemvest: 1, sneeuwtasje: 1, spoorhond: 1, zaklamp: 1 };
  function gebruikSpul(soort) {
    if ((T.voorraad[soort] | 0) <= 0) return false;
    if (PASSIEVE_SPULLEN[soort]) {
      var sp = WINKEL ? WINKEL.vindSpul(soort) : null;
      meldKort(sp ? (sp.titel + " werkt vanzelf") : "Dit werkt vanzelf");
      klinkt("tik");
      return true;
    }
    if (VOORTGANG && VOORTGANG.gebruikSpul && !VOORTGANG.gebruikSpul(soort)) return false;
    T.voorraad[soort] = (T.voorraad[soort] | 0) - 1;
    if (soort === "bot") { var sec = spulWaardeVan("bot") || 30; T.tijd += sec; meldKort("+" + sec + " seconden"); }
    else if (soort === "kaars") {
      // Hoe lang de schatten oplichten hangt van het niveau van de kaars af.
      T.kaars = spulWaardeVan("kaars") || 12;
      meldKort("Alle schatten lichten " + Math.round(T.kaars) + " s op");
    }
    else if (soort === "schop") {
      T.schop = 20;
      meldKort("De schop graaft " + (spulWaardeVan("schop") || 2) + "x zo snel");
    }
    klinkt("vondst");
    return true;
  }
  function tekenSpullen() {
    var spullen = spulKnoppen();
    for (var i = 0; i < spullen.length; i++) {
      var k = spullen[i];
      s.fillStyle = "rgba(18,24,16,0.62)";
      s.beginPath(); s.arc(k.x, k.y, k.r, 0, 7); s.fill();
      s.strokeStyle = "rgba(233,169,60,0.9)"; s.lineWidth = 2;
      s.beginPath(); s.arc(k.x, k.y, k.r, 0, 7); s.stroke();
      tekst(k.titel.charAt(0), k.x, k.y + k.r * 0.30, Math.max(13, Math.round(k.r * 0.95)), "#ffe9a8", 800, "center");
      s.fillStyle = "#e9a93c";
      s.beginPath(); s.arc(k.x + k.r * 0.74, k.y - k.r * 0.74, Math.max(8, k.r * 0.36), 0, 7); s.fill();
      tekst(String(k.aantal), k.x + k.r * 0.74, k.y - k.r * 0.74 + 4, Math.max(9, Math.round(k.r * 0.4)), "#2a2119", 800, "center");
    }
  }

  // ---------------------------------------------------------------- het menu
  // Twee schermen: eerst de twintig hoofdstukken, daarna de vijfentwintig missies
  // van het gekozen hoofdstuk. Missies die nog dicht zitten kun je niet aantikken:
  // je moet een level halen voor je verder mag.
  function raster(aantal, kolommen, boven, onder) {
    var marge = Math.max(10, Math.round(DB * 0.035));
    var gat = Math.max(6, Math.round(DB * 0.02));
    var rijen = Math.ceil(aantal / kolommen);
    var b = (DB - 2 * marge - (kolommen - 1) * gat) / kolommen;
    var h = Math.min(b * 1.2, (onder - boven - (rijen - 1) * gat) / rijen);
    var uit = [];
    for (var i = 0; i < aantal; i++) {
      uit.push({
        i: i,
        x: marge + (i % kolommen) * (b + gat),
        y: boven + Math.floor(i / kolommen) * (h + gat),
        b: b, h: h
      });
    }
    return uit;
  }
  function rasterBoven() { return Math.round(DH * 0.20); }
  function rasterOnder() { return Math.round(DH * 0.90); }
  // Scrollbare rijlijst voor het startscherm
  function menuRijBoven() { return Math.round(DH * 0.285); }
  function menuRijOnder() { return Math.round(DH * 0.93); }
  function menuRijHoogte() { return Math.max(46, Math.round(DH * 0.072)); }
  function menuScrollMax() {
    return Math.max(0, HOOFDSTUKKEN.length * menuRijHoogte() - (menuRijOnder() - menuRijBoven()));
  }
  function hoofdstukRijen() {
    var boven = menuRijBoven(), rij = menuRijHoogte();
    var mx = 12, mb = DB - 24, scroll = Math.round(T.menuScroll || 0);
    return HOOFDSTUKKEN.map(function (naam, i) {
      return { x: mx, y: boven + i * rij - scroll, b: mb, h: rij - 3, i: i };
    }).filter(function (t) {
      return t.y + t.h > boven - rij && t.y < menuRijOnder() + rij;
    });
  }
  function hoofdstukTegels() { return hoofdstukRijen(); }
  function missieTegels() {
    // Op een kort scherm gebruikt de kop twee regels en zakt de terug-knop; het
    // rooster begint daar dan onder, anders valt het eerste missienummer erover.
    var boven = Math.max(rasterBoven(), terugKnop().y + terugKnop().h + 8);
    return raster(PER_HOOFDSTUK, 5, boven, rasterOnder());
  }
  function inTegel(t, p) {
    return p.x >= t.x && p.x <= t.x + t.b && p.y >= t.y && p.y <= t.y + t.h;
  }
  function inMenuRij(t, p) {
    // Rijen zijn alleen aantikbaar als ze volledig in het scrollvenster zitten.
    return inTegel(t, p) && t.y >= menuRijBoven() - 4 && t.y + t.h <= menuRijOnder() + 4;
  }
  // De knoppenrij bovenaan het startscherm: verder spelen (of doorgaan met een
  // bewaarde missie), de dagelijkse missie en de kast.
  function startKnoppen() {
    var marge = Math.max(10, Math.round(DB * 0.035));
    // De knoppenrij hangt onder de onderregel van de kop, niet aan een vaste
    // afstand vanaf de bovenkant: anders schuift hij op een kort scherm over de
    // onderregel heen.
    var y = Math.max(menuKopOnder() + 10, rasterBoven() - 48);
    var binnen = DB - 2 * marge;
    if (!VOORTGANG) {
      return { verder: { x: marge, y: y, b: binnen, h: 34 }, dag: null, kast: null };
    }
    var tussen = 8;
    var breed = binnen - 2 * tussen;
    var b1 = Math.round(breed * 0.50), b2 = Math.round(breed * 0.22);
    var b3 = breed - b1 - b2;
    return {
      verder: { x: marge, y: y, b: b1, h: 34 },
      dag:    { x: marge + b1 + tussen, y: y, b: b2, h: 34 },
      kast:   { x: marge + b1 + tussen + b2 + tussen, y: y, b: b3, h: 34 }
    };
  }
  function verderKnop() { return startKnoppen().verder; }
  function dagKnop() { return startKnoppen().dag; }
  function kastKnop() { return startKnoppen().kast; }
  function terugKnop() {
    // Onder de kop: op een smal scherm gebruikt de kop twee regels, en dan zou een
    // vaste plek onder de titel botsen.
    return { x: 14, y: Math.max(rasterBoven() - 38, menuKopOnder() + 8), b: 92, h: 32 };
  }
  function menuAchtergrond(hs) {
    var thema = themaVan(hs || 0);
    var bg = s.createLinearGradient(0, 0, 0, DH);
    bg.addColorStop(0, thema.kleur); bg.addColorStop(1, thema.kleur2);
    s.fillStyle = bg; s.fillRect(0, 0, DB, DH);
    for (var i = 0; i < 9; i++) {
      s.fillStyle = "rgba(60,110,60," + (0.06 + (i % 3) * 0.03) + ")";
      s.beginPath(); s.arc(60 + i * 110, DH - 30 - (i % 3) * 30, 90, Math.PI, 0); s.fill();
    }
  }
  var kopOnderRegels = 1;      // hoeveel regels de onderregel van de kop nodig had
  function menuKop(titel, onder, hs) {
    menuAchtergrond(hs);
    tekstPassend(titel, DB / 2, Math.round(DH * 0.075), Math.min(26, DH * 0.038), "#20401f", 800, DB - 20);
    kopOnderRegels = 1;
    if (onder) {
      // Past de onderregel niet op één regel, dan gaat hij over twee regels. Anders
      // zou een lange regel (hoofdstuk, sterren, weer) van een smal scherm lopen.
      var regels = wikkelRegels(onder, 13, 600, DB - 24).regels;
      if (regels.length > 1) {
        regels = wikkelRegels(onder, 11, 600, DB - 24).regels;
        if (regels.length > 2) regels = [regels[0], regels.slice(1).join(" ")];
        kopOnderRegels = regels.length;
      }
      var ky = Math.round(DH * 0.075) + Math.max(24, Math.round(DH * 0.038));
      for (var kr = 0; kr < regels.length; kr++) {
        tekstPassend(regels[kr], DB / 2, ky + kr * 15, kopOnderRegels > 1 ? 11 : 13,
          "#3c5a37", 600, DB - 24);
      }
    }
  }
  // De onderregel van de kop. De afstand schaalt mee met de schermhoogte, anders
  // schuift de regel op een kort scherm onder de knoppen.
  // De bovenkant van de secundaire balk. Schuift mee als de knoppenrij lager
  // uitkomt, zodat balk en knoppen elkaar nooit raken.
  function menuBalkBoven() {
    return Math.max(rasterBoven(), startKnoppen().verder.y + 34 + 6);
  }
  function menuKopOnder() {
    return Math.round(DH * 0.075) + Math.max(24, Math.round(DH * 0.038)) + (kopOnderRegels - 1) * 15;
  }
  function tekenKroon(x, y, maat, kleur) {
    s.fillStyle = kleur;
    s.beginPath();
    s.moveTo(x - maat, y + maat * 0.55);
    s.lineTo(x - maat, y - maat * 0.35);
    s.lineTo(x - maat * 0.42, y + maat * 0.16);
    s.lineTo(x, y - maat * 0.62);
    s.lineTo(x + maat * 0.42, y + maat * 0.16);
    s.lineTo(x + maat, y - maat * 0.35);
    s.lineTo(x + maat, y + maat * 0.55);
    s.closePath();
    s.fill();
  }
  function knopVlak(k, kleur, tekstKleur, label) {
    s.fillStyle = kleur;
    rond(k.x + k.b / 2, k.y + k.h / 2, k.b / 2, k.h / 2, 12); s.fill();
    tekstPassend(label, k.x + k.b / 2, k.y + k.h / 2 + 5, 15, tekstKleur, 700, k.b - 16);
  }
  function tegelVlak(t, vul, rand) {
    s.fillStyle = vul;
    rond(t.x + t.b / 2, t.y + t.h / 2, t.b / 2, t.h / 2, 12); s.fill();
    if (rand) {
      s.strokeStyle = rand; s.lineWidth = Math.max(2, t.b * 0.024);
      rond(t.x + t.b / 2, t.y + t.h / 2, t.b / 2, t.h / 2, 12); s.stroke();
    }
  }
  function tekenSlot(x, y, maat, kleur) {
    s.strokeStyle = kleur; s.lineWidth = Math.max(1.5, maat * 0.15);
    s.beginPath(); s.arc(x, y - maat * 0.16, maat * 0.30, Math.PI, 0); s.stroke();
    s.fillStyle = kleur;
    rond(x, y + maat * 0.20, maat * 0.40, maat * 0.30, 3); s.fill();
  }
  function tekenVink(x, y, maat, kleur) {
    s.strokeStyle = kleur; s.lineWidth = Math.max(2, maat * 0.18); s.lineCap = "round";
    s.beginPath();
    s.moveTo(x - maat * 0.32, y - maat * 0.02);
    s.lineTo(x - maat * 0.06, y + maat * 0.26);
    s.lineTo(x + maat * 0.34, y - maat * 0.28);
    s.stroke();
  }
  function sterVorm(x, y, maat) {
    s.beginPath();
    for (var i = 0; i < 10; i++) {
      var hoek = -Math.PI / 2 + i * Math.PI / 5;
      var r = (i % 2 === 0) ? maat : maat * 0.46;
      var px = x + Math.cos(hoek) * r, py = y + Math.sin(hoek) * r;
      if (i === 0) s.moveTo(px, py); else s.lineTo(px, py);
    }
    s.closePath();
  }
  // aantal sterren naast elkaar, waarvan de eerste "gehad" gevuld zijn.
  function tekenSterren(mx, my, gehad, maat) {
    var gat = maat * 2.4;
    var begin = mx - gat;
    for (var i = 0; i < 3; i++) {
      var x = begin + i * gat;
      sterVorm(x, my, maat);
      if (i < gehad) {
        s.fillStyle = "#e9a93c"; s.fill();
        s.strokeStyle = "rgba(140,95,10,0.6)"; s.lineWidth = 1; s.stroke();
      } else {
        s.fillStyle = "rgba(120,132,118,0.32)"; s.fill();
      }
    }
  }
  function getalKort(n) {
    if (n >= 1000) return (Math.round(n / 100) / 10).toFixed(1).replace(".", ",") + "k";
    return String(n);
  }

  // Deze twee worden ook vanaf het toetsenbord en vanaf een tik aangeroepen.
  function openHoofdstuk(hs) {
    if (hs < 0 || hs >= HOOFDSTUKKEN.length) return;
    if (!missieOpen(hs * PER_HOOFDSTUK)) { klinkt("tik"); return; }   // nog dicht
    klinkt("tik");
    T.menuScroll = 0;
    T.kiesHoofdstuk = hs;
    T.cursor = Math.max(0, Math.min(PER_HOOFDSTUK - 1, volgendeMissie() - hs * PER_HOOFDSTUK));
    // Tussenfilmpje: eerste keer dat de speler dit hoofdstuk opent
    if (window.TammiExtra && window.TammiExtra.introGezien && !window.TammiExtra.introGezien(hs)) {
      T.intro = { hs: hs };
      if (window.TammiExtra.markeerIntro) window.TammiExtra.markeerIntro(hs);
      T.stand = "intro";
    } else {
      T.stand = "missies";
    }
  }
  function kiesMissie(k) {
    var mi = T.kiesHoofdstuk * PER_HOOFDSTUK + k;
    klinkt("tik");
    if (!missieOpen(mi)) return;                      // nog dicht
    T.gekozen = mi;
    begin();
  }
  function startVolgende() {
    // Alle missies gehaald? Dan wacht de eindbaas.
    if (eindbaasToegankelijk()) { startEindbaas(); return; }
    if (T.bewaard && hervat(T.bewaard)) { klinkt("tik"); return; }
    T.gekozen = volgendeMissie();
    begin();
  }
  // De eindbaasmissie: de laatste wereld, maar nu met de grote schaduwwolf erbij.
  function startEindbaas() {
    T.gekozen = MISSIES.length - 1;
    klinkt("baas");
    begin();
    T.eindbaasActief = true;
    T.eindbaasWin = false;
  }
  // De dagelijkse missie: eentje die je al gehaald hebt, voor dubbele munten.
  function startDag() {
    if (!VOORTGANG || !REGELS || !REGELS.dagMissie || !REGELS.dagNummer) { klinkt("tik"); return; }
    var i = REGELS.dagMissie(REGELS.dagNummer(Date.now()), hoogsteGehaald(), MISSIES.length);
    if (i < 0) { klinkt("tik"); return; }
    T.gekozen = i;
    begin();
    T.dag = true;
    klinkt("tik");
  }
  function kanDag() {
    return !!(VOORTGANG && VOORTGANG.dagVandaag && VOORTGANG.dagVandaag() && hoogsteGehaald() >= 0);
  }

  // ---------------------------------------------------------------- bewaren
  // Een missie die nog bezig is, zodat je verder kunt waar je gebleven was.
  function snapschot() {
    if (T.stand !== "spelen") return null;
    var op = "";
    for (var i = 0; i < T.schatten.length; i++) op += T.schatten[i].op ? "1" : "0";
    return { i: T.mi, t: Math.round(T.tijd * 10) / 10, s: T.score, o: op };
  }
  function hervat(snap) {
    if (!snap || typeof snap.i !== "number") return false;
    if (snap.i < 0 || snap.i >= MISSIES.length || !missieOpen(snap.i)) return false;
    T.gekozen = snap.i;
    maakMissie(snap.i);
    T.tijd = Math.max(1, Number(snap.t) || 1);
    T.score = Math.max(0, snap.s | 0);
    var op = String(snap.o || ""), aantal = 0;
    for (var i = 0; i < T.schatten.length; i++) {
      if (op.charAt(i) === "1") { T.schatten[i].op = true; T.schatten[i].gat = 1; aantal++; }
    }
    T.gedaan = aantal;
    T.stand = "spelen";
    laatste = 0;
    T.bewaard = null;
    return true;
  }

  function tekenStart() {
    // v5.1: als het vandaag een feestdag is, onthoud dan dat je hem hebt meegemaakt
    // (voor het vinkje op de kalender). Eenmalig per sessie.
    if (!T.feestGemarkeerd && window.TammiExtra && window.TammiExtra.markeerFeestdagenBeleefd) {
      T.feestGemarkeerd = true;
      window.TammiExtra.markeerFeestdagenBeleefd(Date.now());
    }
    var gehaald = hoogsteGehaald() + 1;
    var onder = VOORTGANG
      ? gehaald + "/" + MISSIES.length + " missies  \u00b7  " + sterrenTotaal() + "\u2605"
      : "Kies een hoofdstuk om te spelen";
    // De dagreeks: hoeveel dagen je de dagmissie al achter elkaar speelt.
    var reeks = (VOORTGANG && VOORTGANG.reeks) ? VOORTGANG.reeks() : 0;
    var nodig = (REGELS && REGELS.REEKS_VOOR_VACHT) || 7;
    if (reeks > 0) onder += "  \u00b7  reeks " + reeks + (reeks >= nodig ? " \u2713" : "/" + nodig);
    // Het weer van vandaag staat ook in het menu.
    onder += "  \u00b7  weer " + dagWeerNu();
    // Is er iets te vieren? Dan staat dat in de onderregel, niet los over de
    // knoppen heen. De verjaardagsmodus (3 februari) blijft gewoon werken; daarnaast
    // is er de feestdagenlaag met de zes feestdagen van het jaar.
    if (feestNu()) onder += "  \u00b7  er is iets te vieren!";
    var feestTekst = feestMenuTekst();
    if (feestTekst) onder += "  \u00b7  " + feestTekst;
    menuKop("Tammi op missie", onder, T.cursor);

    // Seizoensversiering (slinger, sneeuw, tent). Die hoort achter de knoppen en
    // de rijen te vallen, dus tekenen we hem hier — vóór de knoppen.
    tekenMenuSeizoen();

    // Actieknoppen: Verder, Dag, Kast
    var knoppen = startKnoppen();
    knopVlak(knoppen.verder, "#2e6b2a", "#fff", VOORTGANG
      ? (eindbaasToegankelijk() ? "Eindbaas!"
        : (T.bewaard ? "Doorgaan: missie " + (T.bewaard.i + 1) : "Verder: missie " + (volgendeMissie() + 1)))
      : "Begin bij missie 1");
    if (VOORTGANG && knoppen.dag) {
      var dagKlaar = !kanDag();
      var dagLabel = dagKlaar ? "Dag \u2713" : (reeks > 1 ? "Dag \u00b7 " + reeks : "Dag");
      knopVlak(knoppen.dag, dagKlaar ? "rgba(255,255,255,0.75)" : "#e9a93c",
        dagKlaar ? "#7a8a76" : "#2a2119", dagLabel);
    }
    if (VOORTGANG && knoppen.kast) {
      knopVlak(knoppen.kast, "rgba(255,255,255,0.9)", "#2e6b2a", "\uD83D\uDCB0 " + muntenVan());
    }

    // Secundaire balk met de schermknoppen en de medailleteller.
    s.fillStyle = "rgba(52,90,44,0.10)";
    s.fillRect(0, menuBalkBoven(), DB, Math.max(0, menuRijBoven() - menuBalkBoven()));
    s.strokeStyle = "rgba(52,90,44,0.18)"; s.lineWidth = 1;
    s.beginPath();
    s.moveTo(0, menuRijBoven() - 0.5); s.lineTo(DB, menuRijBoven() - 0.5); s.stroke();

    if (VOORTGANG) {
      var skn = secundairKnoppen();
      for (var sbi = 0; sbi < skn.length; sbi++) {
        var sb = skn[sbi];
        tekstPassend(sb.label, sb.x + sb.b / 2, sb.y + sb.h / 2 + 4, Math.min(12, sb.h * 0.42),
          "#20401f", 700, sb.b - 3);
      }

      // Medailleteller rechts in de secundaire balk
      if (VOORTGANG.medaillesTotaal && VOORTGANG.medaillesTotaal() > 0) {
        var gehad = VOORTGANG.medaillesGehaald ? VOORTGANG.medaillesGehaald() : 0;
        var mk = medailleKnop();
        var myc = mk.y + mk.h / 2;
        tekenMedaille(mk.x + mk.b / 2, myc, Math.min(mk.b * 0.38, 12), true);
        tekst(gehad + "/" + VOORTGANG.medaillesTotaal(),
          mk.x + mk.b / 2, myc + 15, 10, "#20401f", 600, "center");
      }
    }

    // Canvas clipt naar het scrollvenster voor de hoofdstukrijen
    s.save();
    s.beginPath();
    s.rect(0, menuRijBoven(), DB, menuRijOnder() - menuRijBoven());
    s.clip();
    var rijen = hoofdstukRijen();
    for (var i = 0; i < rijen.length; i++) tekenHoofdstukRij(rijen[i]);
    s.restore();

    // Scroll-indicator (dunne balk rechts) als er meer rijen zijn dan passen
    var scrollMax = menuScrollMax();
    if (scrollMax > 0) {
      var vensterH = menuRijOnder() - menuRijBoven();
      var barH = Math.max(28, vensterH * vensterH / (vensterH + scrollMax));
      var barY = menuRijBoven() + (T.menuScroll / scrollMax) * (vensterH - barH);
      s.fillStyle = "rgba(52,90,44,0.35)";
      s.beginPath(); s.arc(DB - 4, barY + barH / 2, 3, 0, Math.PI * 2); s.fill();
      s.fillRect(DB - 5.5, barY, 3, barH);
    }

    tekstPassend(AANRAAK ? "tik een hoofdstuk aan" : "pijltjes kiezen, Enter openen",
      DB / 2, DH - 14, 13, "#3c5a37", 500, DB - 16);
  }
  // Versiering van het startscherm per seizoen en per feestdag. Alles met paden.
  // De versiering staat in de bovenrand en wordt vóór de knoppen getekend, zodat
  // ze nooit over de knoppen of de tekst heen valt.
  function tekenMenuSeizoen() {
    // Feestdag (ronde 7): een klein teken in de bovenrand als het vandaag feest is.
    // Het teken is puur versiering (geen tekst), dus het kan niets afdekken.
    var fv = feestVandaag();
    if (fv) {
      s.save();
      var fex = DB - 26, fey = Math.round(DH * 0.018) + 6;
      s.translate(fex, fey); s.scale(0.5, 0.5); s.translate(-fex, -fey);
      tekenFeestTeken(fex, fey);
      s.restore();
    }
    // Verjaardagsmodus: een slinger langs de bovenrand.
    if (feestNu()) {
      var kleuren = ["#ff5d8f", "#ffd166", "#7fd14f", "#5fa8e0"];
      var slingerH = Math.max(10, Math.round(DH * 0.020));
      var slingerTop = Math.round(DH * 0.004);
      for (var vlag = 0; vlag < 14; vlag++) {
        var vx = (vlag + 0.5) / 14 * DB;
        s.fillStyle = kleuren[vlag % kleuren.length];
        s.beginPath();
        s.moveTo(vx - 9, slingerTop);
        s.lineTo(vx + 9, slingerTop);
        s.lineTo(vx, slingerTop + slingerH);
        s.closePath(); s.fill();
      }
      s.strokeStyle = "rgba(120,80,60,0.5)"; s.lineWidth = 1.5;
      s.beginPath(); s.moveTo(0, slingerTop); s.lineTo(DB, slingerTop); s.stroke();
    }
    // Winter: een zachte sneeuwval over het menu en een klein boompje in de hoek.
    if (winterNu()) {
      for (var ws = 0; ws < 46; ws++) {
        var wsy = (ws * 61 + T.tammi.loop * 24) % DH;
        var wsx = (ws * 89 + Math.sin(ws) * 16) % DB;
        s.globalAlpha = 0.6;
        stip(wsx, wsy, 1.7, "#ffffff");
      }
      s.globalAlpha = 1;
      // Klein boompje in de linkeronderhoek, binnen de voetband zodat het geen
      // hoofdstukrij dekt.
      s.save();
      s.translate(32, DH - 6); s.scale(0.5, 0.5); s.translate(-32, -(DH - 6));
      tekenKerstboom(32, DH - 6);
      s.restore();
    }
    // Zomerkamp: een kleine tent in de rechteronderhoek.
    if (zomerkampNu()) {
      s.save();
      s.translate(DB - 34, DH - 6); s.scale(0.5, 0.5); s.translate(-(DB - 34), -(DH - 6));
      tekenTent(DB - 34, DH - 6);
      s.restore();
    }
  }

  function tekenHoofdstukRij(t) {
    var hs = t.i;
    var open = missieOpen(hs * PER_HOOFDSTUK);
    var gedaan = gehaaldIn(hs);
    var volledig = gedaan >= PER_HOOFDSTUK;

    // Achtergrond
    var achtergrond = open ? "rgba(255,255,255,0.90)" : "rgba(126,138,124,0.34)";
    s.fillStyle = achtergrond;
    rond(t.x + t.b / 2, t.y + t.h / 2, t.b / 2, t.h / 2, 8); s.fill();

    // Oranje rand als cursor op deze rij staat
    if (T.cursor === t.i) {
      s.strokeStyle = "#e9a93c"; s.lineWidth = 2.5;
      rond(t.x + t.b / 2, t.y + t.h / 2, t.b / 2, t.h / 2, 8); s.stroke();
    }

    // Cirkelbadge met hoofdstuknummer
    var cr = Math.min(t.h * 0.38, 20);
    var cx = t.x + cr + 10, cy = t.y + t.h / 2;
    s.beginPath(); s.arc(cx, cy, cr, 0, Math.PI * 2);
    s.fillStyle = open ? "#2e6b2a" : "rgba(58,72,56,0.60)"; s.fill();
    tekst(String(hs + 1), cx, cy + 5, Math.min(14, cr * 0.85), "#fff", 800, "center");

    // Naam (links, na badge)
    var naamX = t.x + cr * 2 + 18;
    var maxB = t.b - cr * 2 - 18 - 70; // ruimte rechts voor voortgang
    tekstPassend(HOOFDSTUKKEN[hs], naamX + maxB / 2, cy + 5,
      open ? 14 : 13,
      open ? "#20401f" : "rgba(50,64,48,0.80)",
      open ? 700 : 600, maxB);

    if (!open) {
      // Slotpictogram rechts
      tekenSlot(t.x + t.b - 20, cy, Math.min(t.h * 0.30, 14), "rgba(58,72,56,0.80)");
    } else if (VOORTGANG) {
      if (volledig) {
        // Groen vinkje rechts (drie lijnstukken, geen emoji)
        var vx = t.x + t.b - 26, vy = cy;
        s.strokeStyle = "#2e6b2a"; s.lineWidth = 2.5; s.lineCap = "round"; s.lineJoin = "round";
        s.beginPath();
        s.moveTo(vx - 9, vy);
        s.lineTo(vx - 3, vy + 7);
        s.lineTo(vx + 9, vy - 7);
        s.stroke();
      } else {
        // Dunne voortgangsbalk rechts (52px breed, 5px hoog)
        var bw = 52, bh = 5;
        var bx = t.x + t.b - bw - 10, by = cy - bh / 2;
        s.fillStyle = "rgba(46,107,42,0.18)";
        rond(bx + bw / 2, by + bh / 2, bw / 2, bh / 2, bh / 2); s.fill();
        if (gedaan > 0) {
          var deel = bw * (gedaan / PER_HOOFDSTUK);
          s.fillStyle = "#7fd14f";
          rond(bx + deel / 2, by + bh / 2, deel / 2, bh / 2, bh / 2); s.fill();
        }
      }
    }

    // Dunne scheidslijn onderaan
    s.strokeStyle = "rgba(52,90,44,0.10)"; s.lineWidth = 1;
    s.beginPath(); s.moveTo(t.x + 8, t.y + t.h + 1); s.lineTo(t.x + t.b - 8, t.y + t.h + 1); s.stroke();
  }

  function sterrenInHoofdstuk(hs) {
    if (!VOORTGANG || !VOORTGANG.sterrenVan) return 0;
    var som = 0;
    for (var i = 0; i < PER_HOOFDSTUK; i++) som += VOORTGANG.sterrenVan(hs * PER_HOOFDSTUK + i) | 0;
    return som;
  }

  function tekenMissies() {
    var hs = T.kiesHoofdstuk;
    var onder = "Hoofdstuk " + (hs + 1);
    if (VOORTGANG) {
      onder += "  .  " + gehaaldIn(hs) + " van " + PER_HOOFDSTUK + " gehaald";
      // Zoveel sterren kun je in dit hoofdstuk nog halen; dat is precies waar je
      // een oude missie voor terugzoekt.
      var nog = PER_HOOFDSTUK * 3 - sterrenInHoofdstuk(hs);
      if (nog > 0) onder += "  .  nog " + nog + " sterren";
    } else {
      onder += "  .  kies een missie";
    }
    // Het weer van vandaag staat ook op het missiescherm.
    onder += "  .  weer " + T.dagWeer;
    // De sfeer van dit hoofdstuk: zo weet je hoe het hier klinkt voor je begint.
    onder += "  .  sfeer " + sfeerVan(hs).naam;
    menuKop(HOOFDSTUKKEN[hs], onder, hs);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    var hk = hoofdstukKnoppen();
    knopVlak(hk.vorige, "rgba(255,255,255,0.88)", "#2e6b2a", "< vorige");
    knopVlak(hk.volgende, "rgba(255,255,255,0.88)", "#2e6b2a", "volgende >");

    var tegels = missieTegels();
    for (var i = 0; i < tegels.length; i++) tekenMissieTegel(tegels[i], hs);

    tekstPassend(AANRAAK ? "tik een open missie aan" : "pijltjes kiezen, Enter starten",
      DB / 2, DH - 14, 13, "#3c5a37", 500, DB - 16);
  }

  function tekenMissieTegel(t, hs) {
    var mi = hs * PER_HOOFDSTUK + t.i;
    var open = missieOpen(mi);
    var gedaan = mi <= hoogsteGehaald();
    var volgende = mi === volgendeMissie();
    var baas = (t.i === PER_HOOFDSTUK - 1);
    var rand = T.cursor === t.i ? "#e9a93c"
      : (volgende ? (baas ? "#e0a12c" : "#7fd14f") : (baas ? "rgba(200,150,40,0.65)" : "rgba(52,90,44,0.4)"));
    tegelVlak(t,
      gedaan ? "rgba(214,236,205,0.95)" : (open ? "rgba(255,255,255,0.9)" : "rgba(126,138,124,0.3)"),
      rand);
    var mx = t.x + t.b / 2, my = t.y + t.h / 2;
    var maat = Math.min(t.b, t.h);
    // De baas van het hoofdstuk draagt een kroontje in de hoek.
    if (baas) {
      tekenKroon(t.x + t.b - t.b * 0.19, t.y + t.b * 0.17, t.b * 0.11,
        open ? "#e0a12c" : "rgba(92,102,90,0.65)");
    }
    if (!open) {
      tekenSlot(mx, my - 3, maat * 0.42, "rgba(58,72,56,0.8)");
      tekst(String(mi + 1), mx, t.y + t.h - 8, 11, "rgba(50,64,48,0.85)", 600, "center");
      return;
    }
    if (gedaan) {
      var gehaaldSterren = sterrenVan(mi);
      var beste = besteScoreVan(mi);
      tekst(String(mi + 1), mx, t.y + maat * 0.30, Math.min(13, maat * 0.22), "#20401f", 700, "center");
      tekenSterren(mx, t.y + maat * 0.66, gehaaldSterren, Math.max(5, maat * 0.13));
      if (beste > 0 && t.h > 56) {
        tekst(getalKort(beste), mx, t.y + t.h - 6, 9, "#5a7755", 600, "center");
      }
    } else {
      tekst(String(mi + 1), mx, my + maat * 0.18, Math.min(26, maat * 0.46), "#20401f", 800, "center");
    }
  }

  // ---------------------------------------------------------------- de kast
  // ---------------------------------------------------------------- de medaillemuur
  // De knop zit in de hoek van het startscherm: daar is op elk scherm ruimte voor,
  // ook op een klein toestel, zonder dat het rooster moet wijken.
  // De medailleknop staat in de secundaire balk, rechts. Zijn plek moet gelijk
  // zijn aan waar hij getekend wordt, anders klopt de tikplek niet.
  function medailleKnop() {
    var boven = menuBalkBoven();
    var hoog = Math.max(26, menuRijBoven() - boven);
    var maat = Math.min(Math.max(30, Math.round(Math.min(DB, DH) * 0.085)), Math.max(22, Math.round(hoog - 2)));
    return { x: DB - Math.max(10, Math.round(DB * 0.035)) - maat,
      y: boven + (hoog - maat) / 2, b: maat, h: maat };
  }
  // De medaillemuur gaat over bladzijden: twaalf per keer (drie kolommen van vier),
  // zodat elke medaille groot genoeg is om de naam eronder te kunnen lezen.
  var MEDAILLES_PER_PAGINA = 12;
  function medaillePaginas() {
    var aantal = (VOORTGANG && VOORTGANG.medaillesTotaal) ? VOORTGANG.medaillesTotaal() : 0;
    return Math.max(1, Math.ceil(aantal / MEDAILLES_PER_PAGINA));
  }
  function medailleTegels() {
    var aantal = (VOORTGANG && VOORTGANG.medaillesTotaal) ? VOORTGANG.medaillesTotaal() : 0;
    if (!aantal) return [];
    var perPagina = MEDAILLES_PER_PAGINA;
    var pagina = Math.max(0, Math.min(medaillePaginas() - 1, T.medaillePagina | 0));
    var eerste = pagina * perPagina;
    var opDezePagina = Math.max(0, Math.min(perPagina, aantal - eerste));
    if (!opDezePagina) return [];
    // Het rooster begint onder de knoppen en houdt onderaan ruimte vrij voor de
    // bladzijdeknoppen.
    var boven = Math.max(rasterBoven(), terugKnop().y + terugKnop().h + 10);
    var onder = DH - 72;
    var tegels = raster(opDezePagina, 3, boven, onder);
    for (var i = 0; i < tegels.length; i++) tegels[i].nr = eerste + i;
    return tegels;
  }
  function medaillePaginaKnoppen() {
    var h = 30, y = DH - 62;
    var b = Math.min(110, Math.round(DB * 0.30));
    return {
      vorige: { x: 12, y: y, b: b, h: h },
      volgende: { x: DB - 12 - b, y: y, b: b, h: h }
    };
  }
  function medailleLijst() {
    return (VOORTGANG && VOORTGANG.medailleLijst) ? VOORTGANG.medailleLijst() : [];
  }
  // Een medaille is een schijf met een ster erin: goud als je hem gehaald hebt,
  // grauw als hij nog op je wacht.
  function tekenMedaille(x, y, maat, gehaald) {
    s.beginPath();
    s.arc(x, y, maat, 0, Math.PI * 2);
    s.fillStyle = gehaald ? "#e9a93c" : "rgba(126,138,124,0.34)";
    s.fill();
    s.strokeStyle = gehaald ? "#a8761a" : "rgba(96,108,94,0.5)";
    s.lineWidth = Math.max(1.5, maat * 0.13);
    s.stroke();
    s.beginPath();
    s.arc(x, y, maat * 0.68, 0, Math.PI * 2);
    s.strokeStyle = gehaald ? "rgba(168,118,26,0.55)" : "rgba(96,108,94,0.35)";
    s.lineWidth = Math.max(1, maat * 0.07);
    s.stroke();
    sterVorm(x, y + maat * 0.06, maat * 0.52);
    s.fillStyle = gehaald ? "rgba(255,248,222,0.95)" : "rgba(240,244,236,0.4)";
    s.fill();
  }
  // Vanaf de medaillemuur meteen naar een missie waar nog sterren te halen zijn.
  function sterrenJachtKnop() {
    return { x: DB - 14 - 104, y: rasterBoven() - 38, b: 104, h: 32 };
  }
  function zoekSterren() {
    var i = missieMetMinstesSterren();
    if (i < 0) { klinkt("tik"); return; }
    klinkt("tik");
    T.kiesHoofdstuk = Math.floor(i / PER_HOOFDSTUK);
    T.cursor = i - T.kiesHoofdstuk * PER_HOOFDSTUK;
    T.gekozen = i;
    begin();
  }

  function tekenMedailles() {
    var lijst = medailleLijst();
    var gehaald = 0;
    for (var i = 0; i < lijst.length; i++) if (lijst[i].gehaald) gehaald++;
    var paginas = medaillePaginas();
    var pagina = Math.max(0, Math.min(paginas - 1, T.medaillePagina | 0));
    T.medaillePagina = pagina;
    menuKop("Tammi's medailles", gehaald + " van " + lijst.length + " gehaald"
      + (paginas > 1 ? "  .  bladzijde " + (pagina + 1) + " van " + paginas : ""), T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    if (missieMetMinstesSterren() >= 0) {
      knopVlak(sterrenJachtKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "sterren zoeken");
    }

    var tegels = medailleTegels();
    for (var j = 0; j < tegels.length; j++) {
      var t = tegels[j], m = lijst[t.nr];
      if (!m) continue;
      var mx = t.x + t.b / 2;
      // De uitleg past vaak niet op één regel bij deze tegelbreedte; hij gaat over
      // hoogstens twee regels. De maat van de medaille volgt uit wat er overblijft.
      var uMaat = 10;
      var uRegels = wikkelRegels(m.uitleg || "", uMaat, 500, t.b - 8).regels.slice(0, 2);
      var regelsH = uRegels.length * 13;
      var datumH = m.datum ? 12 : 0;
      var tekstH = 16 + datumH + regelsH;           // titel + datum + de uitlegregels
      var maat = Math.min(t.b * 0.34, Math.max(9, (t.h - tekstH - 12) / 2), 40);
      var my = t.y + 4 + maat;
      tekenMedaille(mx, my, maat, m.gehaald);
      // Van onderaf opbouwen, zodat de titel, de datum en de uitleg altijd binnen de
      // tegel vallen.
      var onderkant = t.y + t.h - 6;
      for (var ur = uRegels.length - 1; ur >= 0; ur--) {
        tekstPassend(uRegels[ur], mx, onderkant, uMaat, "#5a7755", 500, t.b - 8);
        onderkant -= 13;
      }
      // Wanneer je de medaille haalde, klein onder de naam. Zonder datum "eerder".
      if (m.datum) {
        tekstPassend(m.datum, mx, onderkant, Math.min(10, Math.max(8, maat * 0.34)),
          "#8a6a12", 600, t.b - 6);
        onderkant -= 12;
      }
      tekstPassend(m.titel, mx, onderkant - 2, Math.min(13, Math.max(9, maat * 0.46)),
        m.gehaald ? "#20401f" : "#5c6a58", m.gehaald ? 700 : 500, t.b - 4);
    }
    if (!lijst.length) {
      tekstPassend("Nog geen medailles.", DB / 2, DH / 2, 14, "#3c5a37", 600, DB - 30);
    }

    // Bladzijdeknoppen onderaan.
    if (paginas > 1) {
      var pk = medaillePaginaKnoppen();
      knopVlak(pk.vorige, pagina > 0 ? "rgba(255,255,255,0.88)" : "rgba(255,255,255,0.45)",
        pagina > 0 ? "#2e6b2a" : "#9aa694", "< vorige");
      knopVlak(pk.volgende, pagina < paginas - 1 ? "rgba(255,255,255,0.88)" : "rgba(255,255,255,0.45)",
        pagina < paginas - 1 ? "#2e6b2a" : "#9aa694", "volgende >");
    }

    tekstPassend(AANRAAK ? "speel door om ze allemaal te halen" : "pijltjes bladeren, Escape gaat terug",
      DB / 2, DH - 14, 12, "#3c5a37", 500, DB - 16);
  }

  // Op het missiescherm kun je meteen een hoofdstuk verder of terug, zodat je een
  // oude missie kunt terugvinden zonder eerst naar het begin te gaan.
  function hoofdstukKnoppen() {
    var y = Math.max(rasterBoven() - 38, menuKopOnder() + 8);
    var b = 74, h = 32;
    var rechts = DB - 14;
    return {
      vorige: { x: rechts - 2 * b - 4, y: y, b: b, h: h },
      volgende: { x: rechts - b, y: y, b: b, h: h }
    };
  }
  function gaHoofdstuk(stap) {
    var hs = T.kiesHoofdstuk + stap;
    if (hs < 0 || hs >= HOOFDSTUKKEN.length || !missieOpen(hs * PER_HOOFDSTUK)) { klinkt("tik"); return; }
    klinkt("tik");
    T.kiesHoofdstuk = hs;
    T.cursor = Math.max(0, Math.min(PER_HOOFDSTUK - 1, volgendeMissie() - hs * PER_HOOFDSTUK));
  }

  // De missie met de minste sterren die je al gehaald hebt: daar valt nog wat te
  // winnen. Zo hoef je niet zelf door alle hoofdstukken te zoeken.
  function missieMetMinstesSterren() {
    if (!VOORTGANG || !VOORTGANG.sterrenVan) return -1;
    var hoogste = hoogsteGehaald(), beste = 4, keuze = -1;
    for (var i = 0; i <= hoogste && i < MISSIES.length; i++) {
      var st = VOORTGANG.sterrenVan(i) | 0;
      if (st < beste) { beste = st; keuze = i; }
      if (st === 0) break;              // eentje zonder sterren is altijd goed
    }
    return keuze;
  }

  function kastVachtTegels() {
    return raster(vachtenLijst().length, 3, Math.round(DH * 0.215), Math.round(DH * 0.545));
  }
  function kastSpulTegels() {
    return raster(spullenLijst().length, 3, Math.round(DH * 0.595), Math.round(DH * 0.905));
  }
  function kastCodeKnop() {
    var half = (DB - 24) / 2;
    return { x: 8, y: DH - 18, b: half, h: 16 };
  }
  // De knop naar de boswinkel (seizoensaanbod, dagaanbieding en bijzonderheden),
  // naast de code-knop onderaan zodat er geen tekst in de weg zit.
  function kastWinkelKnop() {
    var half = (DB - 24) / 2;
    return { x: 16 + half, y: DH - 18, b: half, h: 16 };
  }

  // ---------------------------------------------------------------- personages met een stem (ronde 9)
  // De personages praten met een tekstballon (met paden getekend, geen emoji). Staat
  // 'voorlezen' in het instellingenpaneel aan, dan spreekt de telefoon dezelfde tekst
  // uit via de Java-brug (window.TammiSpraak, net als de andere koppelingen tussen spel
  // en app). Het spel mag hier NOOIT op blijven hangen: lukt het voorlezen niet of staat
  // er geen Nederlandse stem op het toestel, dan blijft de ballon gewoon staan.
  function voorleesAan() {
    try { return !!(window.TammiInst && window.TammiInst.voorlezen && window.TammiInst.voorlezen()); }
    catch (e) { return false; }
  }
  function stopSpraak() {
    try { if (window.TammiSpraak && window.TammiSpraak.stop) window.TammiSpraak.stop(); }
    catch (e) { /* nooit laten hangen */ }
  }
  function spreekBallon(naam, tekst) {
    if (!voorleesAan()) return;
    var zin = String(tekst || "");
    if (!zin) return;
    try {
      if (window.TammiSpraak && window.TammiSpraak.spreek) window.TammiSpraak.spreek(naam + ". " + zin);
    } catch (e) { /* nooit laten hangen */ }
  }
  // Een ballon tonen bij het personage; de tekst wordt desgewenst voorgelezen.
  function toonBallon(sleutel, tekst, sec) {
    var X = window.TammiExtra;
    var p = (X && X.persoon) ? X.persoon(sleutel) : null;
    var naam = p ? p.naam : sleutel;
    T.ballon = { naam: naam, sleutel: sleutel, tekst: tekst, tijd: (sec || 5) };
    spreekBallon(naam, tekst);
  }
  function praatStop() {
    T.ballon = null;
    T.meeloper = null;
    T.meeloperTijd = 0;
    stopSpraak();
  }
  // Een ballon met een eigen naam (bijvoorbeeld Weetje) in plaats van een personage.
  function toonWeetjeBallon(tekst, sec) {
    T.ballon = { naam: "Weetje", sleutel: "", tekst: tekst, tijd: (sec || 9) };
    spreekBallon("Weetje", tekst);
  }
  // De naam van de speler invullen (de naam-herinnering). Zonder naam blijft het "Tammi".
  function naamVan() {
    try { return (window.TammiInst && window.TammiInst.naamTammi) ? window.TammiInst.naamTammi() : "Tammi"; }
    catch (e) { return "Tammi"; }
  }
  function personageZin(sleutel, i) {
    var X = window.TammiExtra;
    var zin = (X && X.persoonZin) ? X.persoonZin(sleutel, i) : "";
    return (X && X.metNaam) ? X.metNaam(zin, naamVan()) : zin;
  }
  // Een stukje uit het dagboek van de boswachter om onderweg te vertellen.
  function wachterVerhaal() {
    var X = window.TammiExtra;
    var lijnen = (X && X.wachterLijnen) ? X.wachterLijnen() : [];
    if (lijnen.length === 0) return "Ik schrijf alles op in mijn schriftje.";
    var kies = lijnen[Math.abs(Math.floor(T.tijd * 7 + T.mi)) % lijnen.length];
    return kies.tekst;
  }
  // Is het donker? Alleen dan praat de oude uil.
  function isDonker() {
    try {
      if (!window.TammiInst) return false;
      if (window.TammiInst.nachtActief && window.TammiInst.nachtActief()) return true;
      if (window.TammiInst.donkerSpel && window.TammiInst.donkerSpel()) return true;
    } catch (e) { /* stil */ }
    return false;
  }
  // De tekstballon: een rond kaartje met een staartje en de naam van wie er praat.
  // Getekend met paden. De tekst wikkelt en de kaart groeit mee met de tekst.
  function tekenBallon(cx, top, naam, zin, maxB) {
    if (!zin) return 0;
    var rand = Math.max(12, Math.round(maxB * 0.05));
    var w = wikkelRegels(zin, 13, 600, maxB - 2 * rand - 6);
    var regelhoogte = 17;
    var naamH = 22;
    var h = naamH + w.regels.length * regelhoogte + rand;
    // kaart
    s.fillStyle = "rgba(255,255,250,0.96)";
    rond(cx, top + h / 2, maxB / 2, h / 2, 12); s.fill();
    s.strokeStyle = "rgba(52,90,44,0.45)"; s.lineWidth = 2;
    rond(cx, top + h / 2, maxB / 2, h / 2, 12); s.stroke();
    // staartje onderaan (wijst naar beneden, naar wie praat)
    s.fillStyle = "rgba(255,255,250,0.96)";
    s.beginPath();
    s.moveTo(cx - 12, top + h - 1); s.lineTo(cx - 2, top + h + 13); s.lineTo(cx + 7, top + h - 1);
    s.closePath(); s.fill();
    // naam van wie er praat
    tekst(naam, cx, top + 16, 13, "#2e6b2a", 800, "center");
    // scheidslijntje
    s.strokeStyle = "rgba(52,90,44,0.28)"; s.lineWidth = 1;
    s.beginPath(); s.moveTo(cx - maxB / 2 + rand, top + naamH); s.lineTo(cx + maxB / 2 - rand, top + naamH); s.stroke();
    // de tekst, gecentreerd
    for (var i = 0; i < w.regels.length; i++) {
      tekst(w.regels[i], cx, top + naamH + (i + 1) * regelhoogte - 4, 13, "#20401f", 600, "center");
    }
    return h + 13;
  }
  function tekenBallonWereld() {
    if (!T.ballon || T.ballon.tijd <= 0) return;
    var maxB = Math.min(DB - 20, Math.max(200, DB * 0.86));
    tekenBallon(DB / 2, 136, T.ballon.naam, T.ballon.tekst, maxB);
  }
  // De boswachter die met Tammi meeloopt: een mens met een groene pet, een jas en
  // laarzen. Alles met paden.
  function tekenMeeloper() {
    if (!T.meeloper || T.meeloperTijd <= 0) return;
    s.save();
    s.globalAlpha = Math.min(1, T.meeloperTijd);
    s.translate(T.tammi.x - 58, T.tammi.y + 8);
    var loop = Math.sin(T.tammi.loop * 2);
    // benen + laarzen
    s.strokeStyle = "#4a3a25"; s.lineWidth = 5; s.lineCap = "round";
    s.beginPath(); s.moveTo(-5, -14); s.lineTo(-6 + loop * 3, 0); s.stroke();
    s.beginPath(); s.moveTo(5, -14); s.lineTo(6 - loop * 3, 0); s.stroke();
    s.fillStyle = "#2f2618";
    s.beginPath(); s.ellipse(-6 + loop * 3, 0, 4, 2.5, 0, 0, 7); s.fill();
    s.beginPath(); s.ellipse(6 - loop * 3, 0, 4, 2.5, 0, 0, 7); s.fill();
    // jas
    s.fillStyle = "#3f6b3a";
    rond(0, -26, 12, 15, 6); s.fill();
    s.fillStyle = "#35592f";
    rond(0, -26, 12, 15, 6); s.stroke();
    // arm
    s.strokeStyle = "#3f6b3a"; s.lineWidth = 5;
    s.beginPath(); s.moveTo(9, -32); s.lineTo(14 + loop * 2, -22); s.stroke();
    // hoofd
    s.fillStyle = "#e8b98a";
    s.beginPath(); s.arc(0, -46, 7, 0, 7); s.fill();
    // de pet (boswachterspet): rand + bol, met een klein embleem
    s.fillStyle = "#2e5230";
    s.beginPath(); s.ellipse(0, -50, 11, 3.4, 0, 0, 7); s.fill();
    s.fillStyle = "#356a38";
    s.beginPath(); s.arc(0, -53, 7, Math.PI, 0); s.fill();
    s.fillStyle = "#d9b23c";
    s.beginPath(); s.arc(0, -52, 1.8, 0, 7); s.fill();
    s.restore();
  }

  // ---------------------------------------------------------------- gastpersonages
  // Sven de eekhoorn, Boris de wasbeer en de Oude Uil verschijnen kort bij Tammi.
  function tekenBezoeker() {
    if (!T.bezoeker || T.bezoeker.tijd <= 0) return;
    var b = T.bezoeker;
    var alpha = Math.min(1, b.tijd);
    var tx = T.tammi.x, ty = T.tammi.y;
    var bx2 = (b.naam === "boris") ? tx - 62 : tx + 62;
    var by2 = (b.naam === "uil") ? ty - 80 : ty + 10;

    s.save();
    s.globalAlpha = alpha;
    s.translate(bx2, by2);

    if (b.naam === "sven") {
      // Eekhoorntje: kleine oranje/bruine eekhoorn
      s.fillStyle = "#c8682e"; s.beginPath(); s.ellipse(0, -18, 11, 9, 0, 0, 7); s.fill();
      s.beginPath(); s.arc(10, -28, 8, 0, 7); s.fill();
      s.fillStyle = "#a04e1e";
      s.beginPath(); s.moveTo(6, -35); s.lineTo(9, -42); s.lineTo(14, -35); s.closePath(); s.fill();
      s.beginPath(); s.moveTo(14, -34); s.lineTo(17, -41); s.lineTo(20, -34); s.closePath(); s.fill();
      s.fillStyle = "#1a0800"; s.beginPath(); s.arc(13, -29, 1.8, 0, 7); s.fill();
      s.fillStyle = "#6b1a0a"; s.beginPath(); s.arc(18, -27, 1.2, 0, 7); s.fill();
      s.strokeStyle = "#c8682e"; s.lineWidth = 4; s.lineCap = "round";
      s.beginPath(); s.moveTo(-8, -12); s.quadraticCurveTo(-24, -30, -18, -44); s.stroke();

    } else if (b.naam === "boris") {
      // Wasbeertje: grijs met zwart masker
      s.fillStyle = "#888"; s.beginPath(); s.ellipse(0, -18, 12, 9, 0, 0, 7); s.fill();
      s.beginPath(); s.arc(-10, -28, 9, 0, 7); s.fill();
      s.fillStyle = "#222";
      s.beginPath(); s.ellipse(-14, -29, 4, 3, 0.3, 0, 7); s.fill();
      s.beginPath(); s.ellipse(-7, -29, 4, 3, -0.3, 0, 7); s.fill();
      s.fillStyle = "#888";
      s.beginPath(); s.arc(-16, -36, 4, 0, 7); s.fill();
      s.beginPath(); s.arc(-5, -36, 4, 0, 7); s.fill();
      s.fillStyle = "#fff"; s.beginPath(); s.arc(-14, -29, 2, 0, 7); s.fill();
      s.beginPath(); s.arc(-7, -29, 2, 0, 7); s.fill();
      s.fillStyle = "#1a0800"; s.beginPath(); s.arc(-14, -29, 1, 0, 7); s.fill();
      s.beginPath(); s.arc(-7, -29, 1, 0, 7); s.fill();
      s.strokeStyle = "#888"; s.lineWidth = 4; s.lineCap = "round";
      s.beginPath(); s.moveTo(10, -10); s.quadraticCurveTo(26, -24, 20, -36); s.stroke();

    } else {
      // De Oude Uil: boven Tammi
      s.fillStyle = "#8B6914"; s.beginPath(); s.ellipse(0, -10, 12, 16, 0, 0, 7); s.fill();
      s.beginPath(); s.arc(0, -28, 12, 0, 7); s.fill();
      s.fillStyle = "#6B4E10";
      s.beginPath(); s.moveTo(-7, -38); s.lineTo(-10, -46); s.lineTo(-3, -40); s.closePath(); s.fill();
      s.beginPath(); s.moveTo(7, -38); s.lineTo(10, -46); s.lineTo(3, -40); s.closePath(); s.fill();
      s.fillStyle = "#fff"; s.beginPath(); s.arc(-5, -28, 5, 0, 7); s.fill();
      s.beginPath(); s.arc(5, -28, 5, 0, 7); s.fill();
      s.fillStyle = "#ff9900"; s.beginPath(); s.arc(-5, -28, 3.5, 0, 7); s.fill();
      s.beginPath(); s.arc(5, -28, 3.5, 0, 7); s.fill();
      s.fillStyle = "#1a0800"; s.beginPath(); s.arc(-5, -28, 2, 0, 7); s.fill();
      s.beginPath(); s.arc(5, -28, 2, 0, 7); s.fill();
      s.fillStyle = "#cc8800";
      s.beginPath(); s.moveTo(-2, -24); s.lineTo(2, -24); s.lineTo(0, -20); s.closePath(); s.fill();
      s.fillStyle = "#6B4E10";
      s.beginPath(); s.ellipse(-16, -10, 6, 14, -0.4, 0, 7); s.fill();
      s.beginPath(); s.ellipse(16, -10, 6, 14, 0.4, 0, 7); s.fill();
    }

    s.restore();
  }

  // ---------------------------------------------------------------- statistieken-scherm
  function statsKnop() {
    var h = Math.round(DH * 0.072) - 4;
    var y = rasterBoven() + 4;
    return { x: 12, y: y, b: 78, h: h };
  }
  function dagboekKnop() {
    var sk = statsKnop();
    return { x: sk.x + sk.b + 6, y: sk.y, b: 86, h: sk.h };
  }
  // De secundaire balk: de tekstknoppen onder de actieknoppen. Vijf stuks op één
  // rij — de vier meest gebruikte plus 'Meer' voor de rest. Zo blijft het menu
  // rustig in plaats van twee volle rijen vol kleine woorden.
  function secundairKnoppen() {
    var namen = [
      { label: "Stats", stand: "stats" },
      { label: "Dagboek", stand: "dagboek" },
      { label: "Kaart", stand: "kaart" },
      { label: "Meer", stand: "meer" }
    ];
    var boven = menuBalkBoven();
    var hoog = Math.max(26, menuRijBoven() - boven);
    // Rechts ruimte vrijhouden voor de medailleteller.
    var reserve = Math.max(34, Math.round(Math.min(DB, DH) * 0.085)) + 12;
    var marge = 6, tussen = 4;
    var perRij = namen.length;          // alles op één rij
    var b = (DB - reserve - 2 * marge - (perRij - 1) * tussen) / perRij;
    // Niet de hele balk hoog maken: een knop van ongeveer 40 punten leest prettig.
    var rijH = Math.min(hoog - 8, 40);
    var yKnop = boven + (hoog - rijH) / 2;
    var uit = [];
    for (var i = 0; i < namen.length; i++) {
      uit.push({ label: namen[i].label, stand: namen[i].stand,
        x: marge + i * (b + tussen), y: yKnop, b: b, h: rijH });
    }
    return uit;
  }
  // De rest van de schermen, achter 'Meer'. Elk een rij op een eigen scherm.
  function meerKnoppen() {
    var namen = [
      { label: "Sterrenkaart", stand: "sterrenkaart", uitleg: "je sterren per hoofdstuk" },
      { label: "Agenda", stand: "agenda", uitleg: "de dagmissie van elke weekdag" },
      { label: "Kalender", stand: "kalender", uitleg: "het jaar rond: feesten en seizoenen" },
      { label: "Vondstenkaart", stand: "vondstenkaart", uitleg: "waar je iets vond, met een speld" },
      { label: "Weerbericht", stand: "weer", uitleg: "het weer van vandaag en morgen" },
      { label: "Boekenplank", stand: "boeken", uitleg: "alle brieven en verhalen" },
      { label: "Bibliotheek", stand: "bieb", uitleg: "weetjes die je hebt gevonden" },
      { label: "Verhalen", stand: "verhalen", uitleg: "tien verhalen die met je meegroeien" },
      { label: "Training", stand: "training", uitleg: "je weekschema met oefeningen" },
      { label: "Tammi's huis", stand: "thuis", uitleg: "haar bed, kast en vondsten" },
      { label: "Bos-tuin", stand: "tuin", uitleg: "plant wat je vindt en zie het groeien" },
      { label: "Kleurplaten", stand: "kleurplaten", uitleg: "om te printen en in te kleuren" },
      { label: "Trofeeen", stand: "trofeeen", uitleg: "alles wat je hebt bereikt" },
      { label: "Sterrenhemel", stand: "sterrenhemel", uitleg: "vind acht sterrenbeelden" },
      { label: "Stenenkast", stand: "stenen", uitleg: "tien stenen en hun krasproef" },
      { label: "Oude kaart", stand: "oudekaart", uitleg: "de vijftig fragmenten bij elkaar" },
      { label: "Boswinkel", stand: "boswinkel", uitleg: "seizoensaanbod en dagaanbieding" },
      { label: "Herinneringen", stand: "herinneringen", uitleg: "je bomen, plankjes en het gastenboek" },
      { label: "Tijdlijn", stand: "tijdlijn", uitleg: "alles wat je deed, nieuwste bovenaan" },
      { label: "Mijn momenten", stand: "momenten", uitleg: "je mooiste gebeurtenissen als boekje" },
      { label: "Dieren", stand: "dieren", uitleg: "iedere dier dat je tegenkwam" },
      { label: "Wat mist er nog", stand: "watmist", uitleg: "wat je al hebt en nog moet vinden" },
      { label: "Brief aan jezelf", stand: "brief", uitleg: "schrijf naar je toekomstige zelf" }
    ];
    var marge = 12, tussen = 6;
    var boven = rasterBoven(), onder = rasterOnder();
    var h = (onder - boven - (namen.length - 1) * tussen) / namen.length;
    var uit = [];
    for (var i = 0; i < namen.length; i++) {
      uit.push({ label: namen[i].label, uitleg: namen[i].uitleg, stand: namen[i].stand,
        x: marge, y: boven + i * (h + tussen), b: DB - 2 * marge, h: h, i: i });
    }
    return uit;
  }
  function schattenboekKnop() {
    // Kleine knop rechtsonder in het statistiekenscherm
    return { x: DB - 14 - 130, y: rasterBoven() - 38, b: 130, h: 32 };
  }
  // De vijf knoppen in het statistiekenscherm, op één rij onder de terug-knop.
  function statsKnoppen() {
    var y = Math.max(rasterBoven() - 2, menuKopOnder() + 8), h = 26;
    var marge = Math.max(12, Math.round(DB * 0.05));
    var gat = 6, n = 5;
    var b = (DB - 2 * marge - (n - 1) * gat) / n;
    return [
      { naam: "schattenboek", label: "Schatten", x: marge, y: y, b: b, h: h },
      { naam: "fossielen", label: "Fossielen", x: marge + (b + gat), y: y, b: b, h: h },
      { naam: "vlinders", label: "Vlinders", x: marge + 2 * (b + gat), y: y, b: b, h: h },
      { naam: "records", label: "Records", x: marge + 3 * (b + gat), y: y, b: b, h: h },
      { naam: "certificaat", label: "Certificaat", x: marge + 4 * (b + gat), y: y, b: b, h: h }
    ];
  }
  function dagboekTabKnop(tab) {
    var boven = rasterBoven();
    var marge = 14, gat = 8, n = 4;
    var breedte = Math.round((DB - 2 * marge - (n - 1) * gat) / n);
    return { x: marge + tab * (breedte + gat), y: boven, b: breedte, h: 30 };
  }
  function dialoogKnopSnel() {
    return { x: DB / 2, y: DH / 2 + 78, b: 130, h: 30 };
  }
  function dialoogKnopVerken() {
    return { x: DB / 2, y: DH / 2 + 114, b: 130, h: 30 };
  }
  function bostijdTekst() {
    var secs = (VOORTGANG && VOORTGANG.bostijd) ? VOORTGANG.bostijd() : 0;
    var u = Math.floor(secs / 3600);
    var m2 = Math.floor((secs % 3600) / 60);
    return u + " uur " + m2 + " min";
  }
  // Het scherm achter 'Meer': de overige schermen, elk als een brede rij met een
  // korte uitleg. Zo blijft het startscherm zelf rustig.
  function tekenMeer() {
    menuKop("Meer", "de rest van het bos", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    var rijen = meerKnoppen();
    for (var i = 0; i < rijen.length; i++) {
      var r = rijen[i];
      tegelVlak(r, "rgba(255,255,255,0.92)", T.meerCursor === i ? "#e9a93c" : "rgba(52,90,44,0.35)");
      // Op een heel kort scherm passen elf rijen met twee regels niet; dan alleen
      // de naam, netjes gecentreerd in de rij.
      var metUitleg = r.h >= 30;
      tekstPassend(r.label, r.x + r.b / 2, r.y + r.h * (metUitleg ? 0.36 : 0.5),
        Math.min(14, Math.max(10, r.h * 0.30)), "#20401f", 700, r.b - 28);
      if (metUitleg) {
        tekstPassend(r.uitleg, r.x + r.b / 2, r.y + r.h * 0.76, Math.min(11, Math.max(9, r.h * 0.22)),
          "#5a7755", 500, r.b - 28);
      }
    }
    tekstPassend(AANRAAK ? "tik een scherm aan" : "pijltjes kiezen, Enter openen",
      DB / 2, DH - 14, 13, "#3c5a37", 500, DB - 16);
  }
  function tekenStats() {
    var gehaald = hoogsteGehaald() + 1;
    menuKop("Statistieken", gehaald + " missies gehaald", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    var s_obj = VOORTGANG ? VOORTGANG.stand() : {};
    var regels = [
      ["Gespeeld", bostijdTekst()],
      ["Missies", (s_obj.missies || 0) + " / " + MISSIES.length],
      ["Sterren", (s_obj.sterren || 0) + " / " + (MISSIES.length * 3)],
      ["Beste score", String(s_obj.beste || 0)],
      ["Langste reeks", (s_obj.besteReeks || 0) + " dagen"],
      ["Dagmissies", String(s_obj.dagmissies || 0)],
      ["Schatten", String(s_obj.schatten || 0)],
      ["Munten", String(s_obj.munten || 0)]
    ];
    if (window.TammiExtra && window.TammiExtra.boscijfer) {
      regels.push(["Boscijfer", String(window.TammiExtra.boscijfer())]);
    }
    if (window.TammiExtra && window.TammiExtra.geheimeMunten) {
      regels.push(["Geheime munten", String(window.TammiExtra.geheimeMunten())]);
    }
    if (window.TammiExtra && window.TammiExtra.eikels) {
      regels.push(["Mysterie-eikels", String(window.TammiExtra.eikels())]);
    }
    if (window.TammiExtra && window.TammiExtra.eieren) {
      regels.push(["Paaseieren", String(window.TammiExtra.eieren())]);
    }
    if (window.TammiExtra && window.TammiExtra.bladeren) {
      regels.push(["Bladeren gevangen", String(window.TammiExtra.bladeren())]);
    }
    // Speelouderdom: sinds wanneer speel je dit spel?
    if (VOORTGANG && VOORTGANG.speeldagen) {
      var sinds = VOORTGANG.eersteKeer ? datumKort(VOORTGANG.eersteKeer()) : "";
      var dagen = VOORTGANG.speeldagen();
      regels.push(["Speelt al", dagen + (dagen === 1 ? " dag" : " dagen") + (sinds ? " (sinds " + sinds + ")" : "")]);
    }
    // Punten voor het bos: het boompje groeit per 500 punten.
    if (window.TammiExtra && window.TammiExtra.bosboomStadium) {
      regels.push(["Bos-boompje", "stadium " + window.TammiExtra.bosboomStadium() + " / 5"]);
    }
    // De verzamelknoppen staan meteen onder de kop; de regels beginnen daaronder.
    // Zo kunnen ze op een kort scherm nooit over elkaar heen vallen.
    var skn = statsKnoppen();
    var knopOnder = skn.length ? (skn[0].y + skn[0].h) : Math.round(DH * 0.20);
    var beginy = Math.max(Math.round(DH * 0.25), knopOnder + 14);
    var onderkant = DH - 30;
    var gapY = Math.max(17, Math.min(38, Math.round((onderkant - beginy) / (regels.length || 1))));
    var linksX = Math.round(DB * 0.10);
    var rechtsX = Math.round(DB * 0.90);
    for (var ri = 0; ri < regels.length; ri++) {
      var ry = beginy + ri * gapY;
      s.fillStyle = "rgba(255,255,255,0.72)";
      rond(DB / 2, ry, DB / 2 - 16, gapY / 2 - 1, 7); s.fill();
      tekstLinksPassend(regels[ri][0], linksX, ry + 5, 13, "#20401f", 600, DB * 0.46);
      tekstRechtsPassend(regels[ri][1], rechtsX, ry + 5, 14, "#2e6b2a", 700, DB * 0.42);
    }
    tekstPassend(AANRAAK ? "tik Terug om verder te spelen" : "Escape gaat terug",
      DB / 2, DH - 14, 12, "#3c5a37", 500, DB - 16);
    // De verzamelknoppen onder de terug-knop: Schattenboek, Fossielen, Vlinders enz.
    for (var skk = 0; skk < skn.length; skk++) {
      var kb = skn[skk];
      s.fillStyle = "rgba(52,90,44,0.12)";
      rond(kb.x + kb.b / 2, kb.y + kb.h / 2, kb.b / 2, kb.h / 2, 10); s.fill();
      tekstPassend(kb.label, kb.x + kb.b / 2, kb.y + kb.h / 2 + 4, 12, "#2e6b2a", 600, kb.b - 6);
    }
    // Punten voor het bos: het boompje van Tammi, dat groeit met elk punt.
    if (window.TammiExtra && window.TammiExtra.bosboomStadium) {
      var bx = DB - 42, by = DH - 54;
      s.fillStyle = "rgba(255,255,255,0.72)";
      rond(bx - 4, by - 6, 40, 44, 8); s.fill();
      tekenBostboom(bx, by + 24, window.TammiExtra.bosboomStadium());
      tekstPassend("Het bos groeit mee", bx - 4, by + 42, 9, "#3c5a37", 600, 82);
    }
  }
  // De dagelijkse korting: hoort deze vacht of dit spul bij de aanbieding van vandaag?
  function kortingVoor(soort, naam) {
    if (!WINKEL || !WINKEL.dagAanbieding) return 0;
    var aan = WINKEL.dagAanbieding(dagNummerNu());
    if (aan && aan.soort === soort && aan.naam === naam) return aan.procent;
    return 0;
  }
  function kiesOfKoopVacht(vacht) {
    if (!vacht || !VOORTGANG) { klinkt("tik"); return; }
    if (vachtLijst().indexOf(vacht.naam) >= 0) {
      VOORTGANG.kiesVacht(vacht.naam);
      klinkt("tik");
      return;
    }
    var proc = kortingVoor("vacht", vacht.naam);
    klinkt((VOORTGANG.koopVacht && VOORTGANG.koopVacht(vacht.naam, proc)) ? "vondst" : "tik");
    if (VOORTGANG.kiesVacht) VOORTGANG.kiesVacht(vacht.naam);
  }
  function koopSpulBij(naam) {
    if (!VOORTGANG || !VOORTGANG.koopSpul) { klinkt("tik"); return; }
    klinkt(VOORTGANG.koopSpul(naam, kortingVoor("spul", naam)) ? "vondst" : "tik");
  }
  // Tik op een spul: verbeter hem als je hem al hebt en er nog een niveau bij kan,
  // anders koop je er een.
  function spulTik(naam) {
    var sp = WINKEL ? WINKEL.vindSpul(naam) : null;
    if (!sp) { klinkt("tik"); return; }
    var max = (WINKEL && WINKEL.MAX_SPUL_NIVEAU) || 3;
    var niv = VOORTGANG && VOORTGANG.spulNiveau ? VOORTGANG.spulNiveau(sp.naam) : 1;
    var bezit = (voorraadVan()[naam] | 0) > 0;
    if (bezit && niv < max && VOORTGANG && VOORTGANG.opwaardeerSpul) {
      klinkt(VOORTGANG.opwaardeerSpul(naam) ? "vondst" : "tik");
      return;
    }
    koopSpulBij(naam);
  }
  function tekenKast() {
    var ondK = muntenVan() + " munten";
    var aanK = (WINKEL && WINKEL.dagAanbieding) ? WINKEL.dagAanbieding(dagNummerNu()) : null;
    if (aanK) ondK += "  \u00b7  dagaanbieding: " + aanK.titel + " " + aanK.procent + "% eraf, tot middernacht";
    menuKop("Tammi's kast", ondK, T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    tekstPassend("Vachten", DB / 2, Math.round(DH * 0.195), 13, "#3c5a37", 700, DB - 30);
    tekstPassend("Spullen", DB / 2, Math.round(DH * 0.575), 13, "#3c5a37", 700, DB - 30);

    var lijst = vachtenLijst();
    var heb = vachtLijst();
    var gekozen = vachtNaam();
    var tegels = kastVachtTegels();
    for (var i = 0; i < tegels.length; i++) {
      var t = tegels[i], v = lijst[i];
      if (!v) continue;
      var bezit = heb.indexOf(v.naam) >= 0;
      var isGekozen = (v.naam === gekozen);
      var teKoop = !WINKEL || !WINKEL.teKoop || WINKEL.teKoop(v);
      var kan = bezit || (teKoop && v.prijs <= muntenVan());
      tegelVlak(t, bezit ? "rgba(255,255,255,0.94)" : "rgba(246,248,242,0.86)",
        isGekozen ? "#e9a93c" : (kan ? "rgba(52,90,44,0.45)" : "rgba(120,128,116,0.45)"));
      var mx = t.x + t.b / 2;
      var portret = vachtBeeld("tammi-front", v.naam);
      if (portret && portret.width) {
        var ph = Math.min(t.h * 0.32, 38);
        var pb = ph * (portret.width / portret.height);
        s.drawImage(portret, mx - pb / 2, t.y + Math.round(t.h * 0.06), pb, ph);
      }
      tekstPassend(v.titel, mx, t.y + t.h * 0.50, Math.min(11, Math.max(8, t.h * 0.15)),
        "#20401f", 700, t.b - 8);
      // De eigenschap van de vacht, klein onder de naam. Wat hier staat, gebeurt
      // ook echt in het spel.
      if (v.eigenschap && v.eigenschap.naam) {
        tekstPassend(v.eigenschap.naam, mx, t.y + t.h * 0.72, Math.min(9, Math.max(8, t.h * 0.12)),
          "#7a5a12", 600, t.b - 8);
      }
      // Een vacht die je niet kunt kopen vertelt hoe je hem verdient.
      var prijsTekst = isGekozen ? "gedragen"
        : (bezit ? "kies deze" : (teKoop ? v.prijs + " munten" : "reeks van 7 dagen"));
      s.font = "600 9px system-ui, Segoe UI, Roboto, sans-serif";
      if (s.measureText(prijsTekst).width <= t.b - 10) {
        tekstPassend(prijsTekst, mx, t.y + t.h * 0.94, Math.min(10, Math.max(8, t.h * 0.12)),
          isGekozen ? "#8a6a12" : (bezit ? "#2e6b2a" : (teKoop ? "#4c6a47" : "#8a6a12")), 600, t.b - 8);
      }
    }

    var spullen = spullenLijst();
    var voorraad = voorraadVan();
    var stegels = kastSpulTegels();
    var maxNiveau = (WINKEL && WINKEL.MAX_SPUL_NIVEAU) || 3;
    for (var j = 0; j < stegels.length; j++) {
      var st = stegels[j], sp = spullen[j];
      if (!sp) continue;
      var betaalbaar = sp.prijs <= muntenVan();
      tegelVlak(st, "rgba(255,255,255,0.94)", betaalbaar ? "rgba(52,90,44,0.45)" : "rgba(120,128,116,0.45)");
      var sx = st.x + st.b / 2;
      // De regels staan op verhoudingen van de tegel, zodat er nooit iets over
      // elkaar heen valt — ook niet als er veel spullen zijn.
      var mkTitel = Math.min(12, Math.max(8, st.h * 0.16));
      var mkUitleg = Math.min(9, Math.max(8, st.h * 0.12));
      var mkNiveau = Math.min(9, Math.max(8, st.h * 0.12));
      var niv = VOORTGANG && VOORTGANG.spulNiveau ? VOORTGANG.spulNiveau(sp.naam) : 1;
      var aantal = voorraad[sp.naam] | 0;
      var bezit = aantal > 0;
      var verbeterbaar = bezit && niv < maxNiveau;
      tekstPassend(sp.titel, sx, st.y + st.h * 0.20, mkTitel, "#20401f", 700, st.b - 8);
      // De uitleg hangt van het niveau af en past op één regel in de tegel.
      var uitleg = (WINKEL && WINKEL.spulUitleg) ? WINKEL.spulUitleg(sp.naam, niv) : sp.uitleg;
      s.font = "500 9px system-ui, Segoe UI, Roboto, sans-serif";
      if (s.measureText(uitleg).width <= st.b - 8) {
        tekstPassend(uitleg, sx, st.y + st.h * 0.42, mkUitleg, "#5a7755", 500, st.b - 8);
      }
      var niveauRegel = "niveau " + niv + " van " + maxNiveau + (aantal > 0 ? "  .  " + aantal : "");
      if (s.measureText(niveauRegel).width <= st.b - 6) {
        tekstPassend(niveauRegel, sx, st.y + st.h * 0.64, mkNiveau, "#4c6a47", 600, st.b - 6);
      }
      // De onderste strook is de actieknop: verbeteren als het kan, anders kopen.
      var stripY = st.y + st.h * 0.72, stripH = st.h * 0.26;
      var upgradePrijs = (WINKEL && WINKEL.opwaardeerPrijs) ? WINKEL.opwaardeerPrijs(sp) : Math.round(sp.prijs * 0.6);
      var knopTekst = verbeterbaar ? ("verbeter " + upgradePrijs) : ("koop " + sp.prijs);
      var knopKleur = verbeterbaar ? "#e9a93c" : (betaalbaar ? "rgba(52,90,44,0.55)" : "rgba(120,128,116,0.42)");
      s.fillStyle = knopKleur;
      rond(sx, stripY + stripH / 2, st.b * 0.44, stripH / 2, 7); s.fill();
      tekstPassend(knopTekst, sx, stripY + stripH * 0.70, Math.min(10, Math.max(8, stripH * 0.62)),
        verbeterbaar ? "#3a2a08" : "#ffffff", 700, st.b - 16);
    }

    tekstPassend(AANRAAK ? "tik om te kopen of te verbeteren" : "tik om te kopen of te verbeteren; Escape gaat terug",
      DB / 2, DH - 30, 13, "#3c5a37", 500, DB - 16);
    // Twee kleine knoppen onderaan: naar de boswinkel en een code invoeren.
    var winkelKnop = kastWinkelKnop();
    s.fillStyle = "rgba(52,90,44,0.16)";
    rond(winkelKnop.x + winkelKnop.b / 2, winkelKnop.y + winkelKnop.h / 2, winkelKnop.b / 2, winkelKnop.h / 2, 10); s.fill();
    tekstPassend("Boswinkel", winkelKnop.x + winkelKnop.b / 2, winkelKnop.y + winkelKnop.h / 2 + 4, 12, "#2e6b2a", 700, winkelKnop.b - 8);
    var codeKnop = kastCodeKnop();
    s.fillStyle = "rgba(52,90,44,0.12)";
    rond(codeKnop.x + codeKnop.b / 2, codeKnop.y + codeKnop.h / 2, codeKnop.b / 2, codeKnop.h / 2, 10); s.fill();
    tekstPassend("Code invoeren", codeKnop.x + codeKnop.b / 2, codeKnop.y + codeKnop.h / 2 + 4, 12, "#2e6b2a", 600, codeKnop.b - 8);
  }

  // ---------------------------------------------------------------- vergeten ruïne
  // Korte verhaaltjes die bij het openen van de vergeten ruïne tevoorschijn komen.
  var RUINE_VERHALEN = [
    "Op een steen staat een teken: een pootafdruk van heel lang geleden.",
    "Wie hier woonde, liet een klein bordje achter met een naam die vervaagd is.",
    "Tussen de stenen ligt een oude munt. Iemand verloor hem haastig.",
    "Een kind heeft hier ooit een hartje in de steen gekrast.",
    "De muur viel, maar het mos houdt de stenen nog bij elkaar.",
    "Eronder lag een schat, vergeten door iedereen behalve het bos."
  ];

  // ---------------------------------------------------------------- intro-zinnen (30 stuks, één per hoofdstuk)
  var INTRO_ZINNEN = [
    "Het bos ruikt naar aarde en mos. Tammi's eerste stappen, haar neus al op zoek.",
    "Varens zo hoog als Tammi zelf. De schatten liggen hier diep verborgen.",
    "Grote keien blokkeren het pad. Tammi klautert er soepel overheen.",
    "Dennenappels kraken onder de poten. Hier ruikt alles naar hars en terpentijn.",
    "Watergeluiden van alle kanten. De schatten liggen soms vlak bij de oever.",
    "De vogels zingen dat het klinkt. Maar Tammi is volledig gefocust op de schatten.",
    "Vliegenzwammen en eekhoorns overal. En ergens onder de grond: schatten.",
    "De eik is honderden jaren oud. Zijn wortels verbergen allerlei geheimen.",
    "Mist trekt over de vlakte. Tammi snuffelt harder dan ooit tevoren.",
    "Dit is het midden van alles. Hier zijn de schatten het diepst begraven.",
    "Pas op voor het drijfzand! Maar de schatten wachten geduldig op Tammi.",
    "Witte stammen, zilverachtig licht. Tammi's poten worden nat van de dauw.",
    "De kloof is diep en steil. Maar een goede speurneus vindt alles.",
    "Het is altijd half donker hier. Tammi's ogen zijn groot en scherp.",
    "Een lange rij eiken leidt je naar de schatten. Volg je neus.",
    "Kraaien kijken toe hoe Tammi graaft. Ze weten precies waar de schatten zijn.",
    "Zand stuift in alle richtingen. De schatten zijn hier zwaar begraven.",
    "Het dal vult zich met mist. Alleen Tammi's neus wijst de weg.",
    "De wind giert over de vlakte. Tammi houdt haar snuit laag bij de grond.",
    "Hier zijn ooit wolven geweest. Nu is Tammi de jager in dit bos.",
    "Treurwilgen hangen over het pad. Hun takken raken de vochtige grond.",
    "Eikels, modder, en ergens: schatten. Dit is Tammi's favoriete terrein.",
    "IJskoud water borrelt op uit de bron. De kou maakt het graven lastiger.",
    "De vos heeft hier zijn hol. Maar de schatten zijn van Tammi.",
    "Wind en heidevelden zo ver het oog reikt. En overal schatten.",
    "Regen, overal regen. Maar een natte neus werkt ook prima.",
    "Mysterieuze stenen staan in een kring. Oudere tijden bewaren de geheimen.",
    "De uilen kijken toe. Tammi graaft, zij bewaken de nacht.",
    "Grijs zand, grijs licht. Maar de schatten glanzen in het donker.",
    "Het allerlaatste hoofdstuk. Tammi is klaar voor de grote finale."
  ];

  // ---------------------------------------------------------------- tekenDagboek (+ avontuurlogboek tabblad)
  function tekenDagboek() {
    menuKop("Tammi's dagboek", "", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");

    // Tabbladen (vier stuks)
    var tabNamen = ["Dagboek", "Logboek", "Woorden", "Notities"];
    for (var tb = 0; tb < 4; tb++) {
      var tt = dagboekTabKnop(tb);
      s.fillStyle = T.dagboekTab === tb ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.55)";
      rond(tt.x + tt.b / 2, tt.y + tt.h / 2, tt.b / 2, tt.h / 2, 8); s.fill();
      tekstPassend(tabNamen[tb], tt.x + tt.b / 2, tt.y + tt.h / 2 + 4, 12, "#2e6b2a", T.dagboekTab === tb ? 700 : 500, tt.b - 6);
    }

    var inhoudBoven = rasterBoven() + 42;

    if (T.dagboekTab === 0) {
      // Dagboek: dagelijkse zin + boscijfer + bostijd
      var dagNr = Math.floor(Date.now() / 86400000);
      var dagZin = (window.TammiExtra && window.TammiExtra.dagboekZin)
        ? window.TammiExtra.dagboekZin(dagNr) : "";
      var ciferWaarde = (window.TammiExtra && window.TammiExtra.boscijfer && VOORTGANG)
        ? window.TammiExtra.boscijfer(VOORTGANG.stand(), VOORTGANG.medaillesTotaal ? VOORTGANG.medaillesTotaal() : 0) : 0;

      // Dagboekkaart
      s.fillStyle = "rgba(255,255,255,0.88)";
      rond(DB / 2, inhoudBoven + 56, DB / 2 - 16, 54, 14); s.fill();
      tekstPassend("Tammi schrijft vandaag:", DB / 2, inhoudBoven + 16, 11, "#5a7755", 500, DB - 36);
      tekstGewikkeld("\u201c" + dagZin + "\u201d", DB / 2, inhoudBoven + 44, 12, "#20401f", 600, DB - 64, 17);

      // Boscijfer en bostijd
      var bostijd = (VOORTGANG && VOORTGANG.bostijd) ? VOORTGANG.bostijd() : 0;
      var uren = Math.floor(bostijd / 3600);
      var mins = Math.floor((bostijd % 3600) / 60);
      var rijY = inhoudBoven + 126;
      var gapY = 36;
      var gegevens = [
        ["Boscijfer", ciferWaarde + " / 100"],
        ["Tijd in het bos", uren + " uur " + mins + " min"],
        ["Missies gehaald", String((VOORTGANG ? VOORTGANG.hoogste + 1 : 0))]
      ];
      for (var gi = 0; gi < gegevens.length; gi++) {
        s.fillStyle = "rgba(255,255,255,0.72)";
        rond(DB / 2, rijY + gi * gapY, DB / 2 - 16, gapY / 2 - 1, 7); s.fill();
        tekst(gegevens[gi][0], Math.round(DB * 0.10), rijY + gi * gapY + 5, 13, "#20401f", 600);
        tekst(gegevens[gi][1], Math.round(DB * 0.90), rijY + gi * gapY + 5, 14, "#2e6b2a", 700, "right");
      }

      // Het geheugen van het bos: welke keuzes Tammi maakte en wat daarvan te merken
      // is. Zo komt een keuze uit een eerder hoofdstuk zichtbaar terug.
      var geheugen = (window.TammiExtra && window.TammiExtra.geheugenRegels)
        ? window.TammiExtra.geheugenRegels() : [];
      if (geheugen.length > 0) {
        var gy = rijY + gegevens.length * gapY + 10;
        var g = geheugen[0];
        var kort = "Je koos: " + g.keuze + ". " + (g.gevolg || "");
        s.fillStyle = "rgba(255,255,255,0.72)";
        rond(DB / 2, gy + 34, DB / 2 - 16, 38, 12); s.fill();
        tekstPassend("Het geheugen van het bos", DB / 2, gy + 12, 11, "#6a4a12", 700, DB - 44);
        tekstGewikkeld(kort, DB / 2, gy + 36, 10, "#20401f", 500, DB - 60, 13);
      }
    } else if (T.dagboekTab === 1) {
      // Avontuurlogboek: laatste 10 vermeldingen
      var logboek = (window.TammiExtra && window.TammiExtra.avontuurlogboek)
        ? window.TammiExtra.avontuurlogboek() : [];
      var logMet = logboek.filter(function (l) { return !!l.datum; });
      var logY = inhoudBoven + 8;
      var logGap = Math.min(36, (DH * 0.70) / 10);
      if (logMet.length === 0) {
        tekstPassend("Nog geen avonturen vastgelegd. Speel meer missies!", DB / 2, DH / 2, 14, "#5a7755", 500, DB - 36);
      } else {
        var toon = logMet.slice(0, 10);
        for (var li = 0; li < toon.length; li++) {
          s.fillStyle = "rgba(255,255,255,0.72)";
          rond(DB / 2, logY + li * logGap, DB / 2 - 16, logGap / 2 - 2, 7); s.fill();
          tekst(toon[li].label, Math.round(DB * 0.08), logY + li * logGap + 5, 12, "#20401f", 600);
          if (toon[li].datum) tekst(toon[li].datum, Math.round(DB * 0.92), logY + li * logGap + 5, 11, "#5a7755", 500, "right");
        }
      }
    } else if (T.dagboekTab === 2) {
      tekenWoordstempels(inhoudBoven);
    } else {
      tekenNotities(inhoudBoven);
    }
    tekstPassend(T.dagboekTab === 2
      ? (AANRAAK ? "tik een woord aan voor de betekenis" : "pijltjes kiezen, Enter voor de betekenis")
      : (AANRAAK ? "tik Terug om verder te spelen" : "Escape gaat terug"),
      DB / 2, DH - 14, 12, "#3c5a37", 500, DB - 16);
    tekenInfoKaart();
  }

  // Tammi's woordstempels: een raster van boswoorden; gevonden of nog '?????'.
  function woordTegels(boven) {
    var X = window.TammiExtra;
    var woorden = (X && X.WOORDSTEMPELS) ? X.WOORDSTEMPELS : [];
    var kol = 5;
    var marge = 16, gat = 6;
    var cel = (DB - 2 * marge - (kol - 1) * gat) / kol;
    var top = boven + 8;
    var rijen = Math.ceil(woorden.length / kol);
    var ch = Math.min(cel * 0.72, (DH * 0.80 - top - (rijen - 1) * gat) / Math.max(1, rijen));
    var uit = [];
    for (var i = 0; i < woorden.length; i++) {
      uit.push({ i: i, naam: woorden[i],
        x: marge + (i % kol) * (cel + gat),
        y: top + Math.floor(i / kol) * (ch + gat), b: cel, h: ch });
    }
    return uit;
  }
  function tekenWoordstempels(boven) {
    var X = window.TammiExtra;
    var woorden = (X && X.WOORDSTEMPELS) ? X.WOORDSTEMPELS : [];
    var heb = (X && X.woordstempels) ? X.woordstempels() : [];
    if (woorden.length === 0) return;
    tekstPassend(heb.length + " van " + woorden.length + " woorden gestempeld", DB / 2, boven - 4, 11, "#5a7755", 500, DB - 24);
    var tegels = woordTegels(boven);
    for (var ti = 0; ti < tegels.length; ti++) {
      var t = tegels[ti];
      var heeft = heb.indexOf(t.i) >= 0;
      s.fillStyle = heeft ? "rgba(255,255,255,0.95)" : "rgba(210,214,206,0.6)";
      rond(t.x + t.b / 2, t.y + t.h / 2, t.b / 2, t.h / 2, 6); s.fill();
      s.strokeStyle = heeft ? "rgba(52,90,44,0.5)" : "rgba(120,128,116,0.4)"; s.lineWidth = 1.3;
      rond(t.x + t.b / 2, t.y + t.h / 2, t.b / 2, t.h / 2, 6); s.stroke();
      tekstPassend(heeft ? t.naam : "?????", t.x + t.b / 2, t.y + t.h / 2 + 4,
        Math.min(13, t.b * 0.34), heeft ? "#20401f" : "#8a908a", heeft ? 700 : 500, t.b - 6);
    }
  }

  // Tammi's handgetekende notities op ruitjespapier, na elke tachtig missies één.
  function tekenNotities(boven) {
    var X = window.TammiExtra;
    var notities = (X && X.NOTITIES) ? X.NOTITIES : [];
    var vrij = Math.min(notities.length, Math.floor((hoogsteGehaald() + 1) / 80));
    tekstPassend(vrij + " van " + notities.length + " briefjes vrijgespeeld", DB / 2, boven - 4, 11, "#5a7755", 500, DB - 24);
    var kaartB = DB / 2 - 16, kaartH = DH * 0.60;
    var ky = boven + kaartH / 2 + 8;
    s.fillStyle = "#fdfbf3";
    rond(DB / 2, ky, kaartB, kaartH / 2, 10); s.fill();
    s.strokeStyle = "rgba(150,180,210,0.28)"; s.lineWidth = 1;
    for (var gx = DB / 2 - kaartB + 12; gx < DB / 2 + kaartB; gx += 16) {
      s.beginPath(); s.moveTo(gx, ky - kaartH / 2 + 6); s.lineTo(gx, ky + kaartH / 2 - 6); s.stroke();
    }
    for (var gy = ky - kaartH / 2 + 14; gy < ky + kaartH / 2; gy += 16) {
      s.beginPath(); s.moveTo(DB / 2 - kaartB + 6, gy); s.lineTo(DB / 2 + kaartB - 6, gy); s.stroke();
    }
    if (vrij === 0) {
      tekstPassend("Nog geen notities. Haal tachtig missies voor Tammi's eerste briefje.",
        DB / 2, ky, 13, "#5a7755", 500, kaartB * 2 - 30);
    } else {
      var toon = Math.min(3, vrij);
      var begin = Math.max(0, vrij - toon);
      var regelY = ky - kaartH / 2 + 40;
      for (var ni = begin; ni < vrij; ni++) {
        tekstPassend("\u201c" + notities[ni] + "\u201d", DB / 2, regelY, 12, "#2c3a24", 600, kaartB * 2 - 40);
        regelY += 58;
      }
    }
  }

  // ---------------------------------------------------------------- tekenSchattenboek
  function tekenSchattenboek() {
    menuKop("Schattenboek", "Hoeveel schatten van elk soort gevonden", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");

    var data = (window.TammiExtra && window.TammiExtra.schattenboek)
      ? window.TammiExtra.schattenboek() : [];
    var labels = { bot: "Botten", bal: "Ballen", speelgoed: "Speelgoed" };
    var kleuren = { bot: "#a0522d", bal: "#4a90d9", speelgoed: "#e9a93c" };
    var kolommen = data.length;
    var marge = Math.max(14, Math.round(DB * 0.05));
    var gat = Math.max(8, Math.round(DB * 0.025));
    var breed = (DB - 2 * marge - (kolommen - 1) * gat) / Math.max(1, kolommen);
    var topY = Math.round(DH * 0.28);
    var hoogte = Math.round(DH * 0.45);

    for (var si = 0; si < data.length; si++) {
      var kx = marge + si * (breed + gat);
      var ky = topY;
      s.fillStyle = "rgba(255,255,255,0.88)";
      rond(kx + breed / 2, ky + hoogte / 2, breed / 2, hoogte / 2, 12); s.fill();
      var kleur = kleuren[data[si].naam] || "#3c5a37";
      s.fillStyle = kleur;
      s.beginPath();
      s.ellipse(kx + breed / 2, ky + 36, breed * 0.22, breed * 0.22, 0, 0, Math.PI * 2); s.fill();
      tekstPassend(labels[data[si].naam] || data[si].naam, kx + breed / 2, ky + 72, 14, "#20401f", 700, breed - 12);
      tekst(String(data[si].aantal), kx + breed / 2, ky + hoogte * 0.60, 36, kleur, 800, "center");
      tekstPassend("gevonden", kx + breed / 2, ky + hoogte * 0.78, 12, "#5a7755", 500, breed - 12);
    }
    var totaal = data.reduce(function (t, d) { return t + d.aantal; }, 0);
    tekstPassend("Totaal: " + totaal + " schatten gevonden", DB / 2, DH - 36, 14, "#20401f", 700, DB - 32);
    tekstPassend(AANRAAK ? "tik Terug om terug te gaan" : "Escape gaat terug",
      DB / 2, DH - 16, 11, "#3c5a37", 500, DB - 16);
  }

  // ---------------------------------------------------------------- tekenKaart (kaartfragmenten)
  function tekenKaart() {
    var X = window.TammiExtra;
    var gevonden = (X && X.kaartfragmenten) ? X.kaartfragmenten() : [];
    menuKop("De kaart van het bos", gevonden.length + " van 50 fragmenten", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");

    var kol = 10, rij = 5;
    var marge = Math.max(12, Math.round(DB * 0.05));
    var gat = Math.max(4, Math.round(DB * 0.012));
    var cel = (DB - 2 * marge - (kol - 1) * gat) / kol;
    var top = Math.round(DH * 0.24);
    var ch = Math.min(cel * 1.15, (DH * 0.86 - top - (rij - 1) * gat) / rij);
    for (var i = 0; i < 50; i++) {
      var cx = marge + (i % kol) * (cel + gat);
      var cy = top + Math.floor(i / kol) * (ch + gat);
      var heeft = gevonden.indexOf(i) >= 0;
      s.fillStyle = heeft ? "#e9dcb4" : "rgba(180,186,176,0.55)";
      rond(cx + cel / 2, cy + ch / 2, cel / 2, ch / 2, 6); s.fill();
      s.strokeStyle = heeft ? "rgba(150,120,60,0.85)" : "rgba(120,128,116,0.5)"; s.lineWidth = 1.5;
      rond(cx + cel / 2, cy + ch / 2, cel / 2, ch / 2, 6); s.stroke();
      tekst(heeft ? String(i + 1) : "?", cx + cel / 2, cy + ch / 2 + 5, Math.min(15, cel * 0.5),
        heeft ? "#6a4a12" : "#7a827a", 700, "center");
    }
    tekstPassend("Elke twintigste missie laat een perkamentstuk achter.", DB / 2, DH - 66, 12, "#3c5a37", 500, DB - 24);
    knopVlak(kaartBewonerKnop(), "rgba(255,255,255,0.92)", "#2e6b2a", "Bewoners van het bos");
    tekstPassend(AANRAAK ? "tik Terug om terug te gaan" : "Escape gaat terug", DB / 2, DH - 12, 11, "#5a7755", 500, DB - 16);
  }
  // De knop op de kaart die naar de bewoners leidt.
  function kaartBewonerKnop() {
    var b = Math.min(220, DB - 40);
    return { x: (DB - b) / 2, y: DH - 58, b: b, h: 32 };
  }

  // ---------------------------------------------------------------- bewoners van het bos
  // Elk personage woont ergens in het bos; hier staat waar, met zijn kleine verzoek.
  function bewonerLijst() {
    var X = window.TammiExtra || {};
    var orde = ["sven", "boris", "mayra", "uil", "boswachter", "vlek"];
    var uit = [];
    for (var i = 0; i < orde.length; i++) {
      var p = X.persoon ? X.persoon(orde[i]) : null;
      if (!p) continue;
      uit.push({ sleutel: orde[i], naam: p.naam, woon: p.woon });
    }
    // v5.2.0: Willem, de afzender van de brieven, verschijnt pas als je de laatste
    // brief gelezen hebt. Dan is hij echt in het bos te vinden.
    if (X.onbekendeAfzenderBekend && X.onbekendeAfzenderBekend()) {
      var w = X.persoon ? X.persoon("willem") : null;
      if (w) uit.push({ sleutel: "willem", naam: w.naam, woon: w.woon });
    }
    return uit;
  }
  function bewonersRijen() {
    var lijst = bewonerLijst();
    var boven = Math.max(rasterBoven() + 6, terugKnop().y + terugKnop().h + 8);
    var onder = DH - 26;
    var marge = 12, tussen = 6;
    var h = Math.min(82, (onder - boven - (lijst.length - 1) * tussen) / Math.max(1, lijst.length));
    var uit = [];
    for (var i = 0; i < lijst.length; i++) {
      uit.push({ x: marge, y: boven + i * (h + tussen), b: DB - 2 * marge, h: h, sleutel: lijst[i].sleutel });
    }
    return uit;
  }
  function bewonerVerzoek(sleutel) {
    var X = window.TammiExtra || {};
    var alle = X.VERZOEKEN || [];
    for (var v = 0; v < alle.length; v++) if (alle[v].wie === sleutel) return alle[v];
    return null;
  }
  function tekenBewoners() {
    var X = window.TammiExtra || {};
    menuKop("Bewoners van het bos", "ieder dier woont ergens", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    var rijen = bewonersRijen();
    for (var i = 0; i < rijen.length; i++) {
      var t = rijen[i];
      var p = X.persoon(rijen[i].sleutel);
      var verzoek = bewonerVerzoek(rijen[i].sleutel);
      var gedaan = !!(verzoek && X.verzoekGedaan && X.verzoekGedaan(verzoek.id));
      var aanvaard = !!(verzoek && X.verzoekAanvaard && X.verzoekAanvaard(verzoek.id));
      var klaar = !!(verzoek && X.verzoekKlaar && X.verzoekKlaar(verzoek.id));
      var rand = gedaan ? "rgba(52,90,44,0.55)" : "rgba(52,90,44,0.25)";
      tegelVlak(t, gedaan ? "rgba(214,236,205,0.94)" : "rgba(255,255,255,0.9)", rand);
      var maxB = t.b - 20, midX = t.x + t.b / 2;
      tekst(p.naam, midX, t.y + t.h * 0.30 + 4, Math.min(15, Math.max(11, t.h * 0.24)), "#20401f", 800, "center");
      tekstPassend("Hier woont " + p.naam + " " + p.woon, midX, t.y + t.h * 0.58 + 4, Math.min(12, Math.max(10, t.h * 0.19)), "#5a7755", 500, maxB);
      var regel = "tik om te groeten", kleur = "#3c5a37";
      if (verzoek) {
        if (gedaan) { regel = "verzoek gedaan — dank je wel"; kleur = "#2e6b2a"; }
        else if (!aanvaard) { regel = "klusje: tik om te doen"; }
        else if (klaar) { regel = "klaar! tik voor je beloning"; kleur = "#b07a1c"; }
        else { try { regel = "bezig: " + verzoek.voortgang(X); } catch (e) { regel = "bezig"; } }
      } else if (rijen[i].sleutel === "boswachter") {
        regel = "tik voor zijn dagboek";
      }
      tekstPassend(regel, midX, t.y + t.h * 0.83 + 3, Math.min(11, Math.max(10, t.h * 0.17)), kleur, 600, maxB);
    }
    tekstPassend(AANRAAK ? "tik een bewoner aan" : "Escape gaat terug", DB / 2, DH - 12, 11, "#5a7755", 500, DB - 16);
  }
  function bewonerTik(sleutel) {
    var X = window.TammiExtra || {};
    var p = X.persoon ? X.persoon(sleutel) : null;
    if (sleutel === "boswachter") { klinkt("tik"); T.stand = "boswacht"; return; }
    var verzoek = bewonerVerzoek(sleutel);
    if (!verzoek) {
      var zin = personageZin(sleutel, Math.floor(Date.now() / 60000));
      meldKort((p ? p.naam + ": " : "") + zin);
      klinkt("tik");
      return;
    }
    if (X.verzoekGedaan(verzoek.id)) { meldKort("Dat verzoek is al gedaan. Dank je wel!"); klinkt("tik"); return; }
    if (!X.verzoekAanvaard(verzoek.id)) {
      X.aanvaardVerzoek(verzoek.id);
      meldKort(p.naam + ": " + verzoek.vraag);
      klinkt("tik");
      return;
    }
    if (X.verzoekKlaar(verzoek.id)) {
      X.rondVerzoekAf(verzoek.id);
      if (verzoek.munten && VOORTGANG && VOORTGANG.zetMunten) VOORTGANG.zetMunten(verzoek.munten);
      meldKort(p.naam + ": " + verzoek.beloon + " (+" + verzoek.munten + " munten)");
      klinkt("medaille");
      if (X.markeerWachter) X.markeerWachter(verzoek.id === "vlek-bessen" ? "vlek" : "boris");
      return;
    }
    try { meldKort(p.naam + ": nog bezig — " + verzoek.voortgang(X)); } catch (e) { meldKort(p.naam + ": nog bezig."); }
    klinkt("tik");
  }

  // ---------------------------------------------------------------- dagboek van de boswachter
  // Het schrift van de boswachter. De volledige versie met bladeren staat ook op de
  // boekenplank; hier zie je de regels die er al in staan.
  function tekenBoswacht() {
    var X = window.TammiExtra || {};
    var lijnen = (X.wachterLijnen ? X.wachterLijnen() : []);
    menuKop("Het dagboek van de boswachter", lijnen.length + " regels geschreven", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    // Een schrift-papier als achtergrond.
    var boven = Math.max(rasterBoven() + 6, terugKnop().y + terugKnop().h + 8);
    var kaart = { x: 16, y: boven, b: DB - 32, h: DH - 30 - boven };
    s.fillStyle = "#fdfbf3";
    rond(kaart.x + kaart.b / 2, kaart.y + kaart.h / 2, kaart.b / 2, kaart.h / 2, 10); s.fill();
    s.strokeStyle = "rgba(150,180,210,0.3)"; s.lineWidth = 1;
    for (var gy = kaart.y + 16; gy < kaart.y + kaart.h - 6; gy += 18) {
      s.beginPath(); s.moveTo(kaart.x + 8, gy); s.lineTo(kaart.x + kaart.b - 8, gy); s.stroke();
    }
    var y = kaart.y + 26;
    for (var i = 0; i < lijnen.length; i++) {
      var n = tekstGewikkeld(lijnen[i].tekst, DB / 2, y, 12, "#20401f", 500, kaart.b - 36, 15);
      y += n * 15 + 12;
      if (y > kaart.y + kaart.h - 14) break;
    }
    tekstPassend(AANRAAK ? "de hele tekst staat op de boekenplank · tik Terug" : "de hele tekst staat op de boekenplank · Escape gaat terug",
      DB / 2, DH - 12, 10, "#5a7755", 500, DB - 16);
  }


  // ---------------------------------------------------------------- tekenSterrenkaart
  function tekenSterrenkaart() {
    var maxSter = MISSIES.length * 3;
    menuKop("Sterrenkaart", sterrenTotaal() + " van " + maxSter + " sterren", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");

    var kol = 10, rij = 5;
    var marge = Math.max(12, Math.round(DB * 0.05));
    var gat = Math.max(4, Math.round(DB * 0.012));
    var cel = (DB - 2 * marge - (kol - 1) * gat) / kol;
    var top = Math.round(DH * 0.24);
    var ch = Math.min(cel * 1.15, (DH * 0.86 - top - (rij - 1) * gat) / rij);
    for (var i = 0; i < HOOFDSTUKKEN.length; i++) {
      var cx = marge + (i % kol) * (cel + gat);
      var cy = top + Math.floor(i / kol) * (ch + gat);
      var st = sterrenInHoofdstuk(i);
      var vol = st / (PER_HOOFDSTUK * 3);
      var kleur = st <= 0 ? "rgba(180,186,176,0.55)"
        : vol < 1 / 3 ? "#cfe8b8"
        : vol < 2 / 3 ? "#7fd14f"
        : "#2e6b2a";
      s.fillStyle = kleur;
      rond(cx + cel / 2, cy + ch / 2, cel / 2, ch / 2, 6); s.fill();
      s.strokeStyle = "rgba(40,74,36,0.4)"; s.lineWidth = 1.5;
      rond(cx + cel / 2, cy + ch / 2, cel / 2, ch / 2, 6); s.stroke();
      var tekstKleur = vol >= 2 / 3 ? "#fff" : (st <= 0 ? "#7a827a" : "#20401f");
      tekst(String(i + 1), cx + cel / 2, cy + ch / 2 + 5, Math.min(15, cel * 0.5), tekstKleur, 700, "center");
      if (vol >= 2 / 3) {
        sterVorm(cx + cel / 2, cy + ch * 0.26, Math.min(5, cel * 0.16));
        s.fillStyle = "rgba(255,248,222,0.95)"; s.fill();
      }
    }
    tekstPassend("Hoe voller een vakje, hoe meer sterren.", DB / 2, DH - 28, 12, "#3c5a37", 500, DB - 24);
    tekstPassend(AANRAAK ? "tik Terug om terug te gaan" : "Escape gaat terug", DB / 2, DH - 12, 11, "#5a7755", 500, DB - 16);
  }

  // ---------------------------------------------------------------- tekenAgenda (kaart-agenda)
  function tekenAgenda() {
    menuKop("Kaart-agenda", "Welke dagmissie er per dag is", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");

    var dagen = ["maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag", "zondag"];
    var hoogste = hoogsteGehaald();
    var vandaag = (REGELS && REGELS.dagNummer) ? REGELS.dagNummer(Date.now()) : 0;
    var jsDag = new Date().getDay();                 // 0=zondag .. 6=zaterdag
    var naarMaandag = (jsDag + 6) % 7;               // maandag = 0
    var maandag = vandaag - naarMaandag;

    var top = Math.round(DH * 0.25);
    var gap = Math.min(40, Math.round((DH * 0.68) / 7));
    for (var d = 0; d < 7; d++) {
      var dag = maandag + d;
      var mi = (REGELS && REGELS.dagMissie) ? REGELS.dagMissie(dag, hoogste, MISSIES.length) : -1;
      var isVandaag = (dag === vandaag);
      var ry = top + d * gap;
      s.fillStyle = isVandaag ? "rgba(233,169,60,0.85)" : "rgba(255,255,255,0.72)";
      rond(DB / 2, ry, DB / 2 - 16, gap / 2 - 2, 8); s.fill();
      var tekstKleur = isVandaag ? "#2a2119" : "#20401f";
      tekst(dagen[d], Math.round(DB * 0.10), ry + 5, isVandaag ? 15 : 13, tekstKleur, isVandaag ? 800 : 600);
      var rechts = mi >= 0 ? ("missie " + (mi + 1)) : "nog geen dagmissie";
      tekst(rechts, Math.round(DB * 0.90), ry + 5, 13, isVandaag ? "#2a2119" : "#2e6b2a", 700, "right");
    }
    tekstPassend("Vandaag is goud gekleurd.", DB / 2, DH - 12, 11, "#5a7755", 500, DB - 16);
  }

  // ---------------------------------------------------------------- tekenKalender (v5.1)
  // Een echte kalendertekening: het hele jaar met de twaalf maanden als vakken, elk in
  // de kleur van zijn seizoen, met de feestdagen erin. Daaronder elke feestdag met de
  // datum, de naam, een korte uitleg en een vinkje of je hem al meemaakte.
  var KAL_MAANDEN = ["jan", "feb", "mrt", "apr", "mei", "jun",
                     "jul", "aug", "sep", "okt", "nov", "dec"];
  var KAL_SEIZOEN_TINT = {
    lente: "rgba(178,210,150,0.66)", zomer: "rgba(238,208,120,0.66)",
    herfst: "rgba(224,164,96,0.66)", winter: "rgba(176,200,228,0.66)"
  };
  function kalenderFeesten() {
    var X = window.TammiExtra || {};
    var jaar = new Date().getFullYear();
    var lijst = X.FEESTDAGEN || [];
    var uit = [];
    for (var i = 0; i < lijst.length; i++) {
      var f = lijst[i];
      var maand = f.maand, dag = f.dag;
      if (maand < 0) { var p = (X.paasDatum ? X.paasDatum(jaar) : { maand: 4, dag: 1 }); maand = p.maand; dag = p.dag; }
      uit.push({ naam: f.naam, maand: maand, dag: dag, uitleg: f.uitleg,
        beleefd: !!(X.feestdagBeleefd && X.feestdagBeleefd(f.naam)) });
    }
    return uit;
  }
  function tekenKalender() {
    var X = window.TammiExtra || {};
    menuKop("Kalender", "het jaar rond: feesten en seizoenen", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    var feesten = kalenderFeesten();
    var marge = Math.max(12, Math.round(DB * 0.04));
    var top = Math.max(terugKnop().y + terugKnop().h + 8, menuKopOnder() + 12);

    // Bovenaan: welke feestdag het eerst komt en hoeveel dagen het nog duurt.
    var vlg = X.volgendeFeest ? X.volgendeFeest(Date.now()) : null;
    var vandaagFeest = X.feestOpDag ? X.feestOpDag(Date.now()) : null;
    var regel = vandaagFeest ? ("Vandaag: " + vandaagFeest.naam + "!")
      : (vlg ? ("Eerstvolgende: " + vlg.naam + " over " + vlg.dagen + (vlg.dagen === 1 ? " dag" : " dagen")) : "");
    tekstPassend(regel, DB / 2, top + 6, Math.min(14, Math.max(10, DH * 0.026)), "#2e6b2a", 700, DB - 2 * marge);

    // Het kalenderrooster: twaalf maandvakken, elk in de kleur van zijn seizoen.
    var gridTop = top + 22;
    var listOnder = DH - 12;
    var gridOnder = Math.round(gridTop + (listOnder - gridTop) * 0.44);
    var kol = 4, rij = 3, gat = 5;
    var bw = (DB - 2 * marge - (kol - 1) * gat) / kol;
    var bh = (gridOnder - gridTop - (rij - 1) * gat) / rij;
    for (var i = 0; i < 12; i++) {
      var mk = i % kol, mr = Math.floor(i / kol);
      var bx = marge + mk * (bw + gat), by = gridTop + mr * (bh + gat);
      var mnd = i + 1;
      var seiz = (X.seizoenVan) ? X.seizoenVan(i) : "zomer";
      s.fillStyle = KAL_SEIZOEN_TINT[seiz] || "rgba(200,200,200,0.6)";
      rond(bx + bw / 2, by + bh / 2, bw / 2, bh / 2, 6); s.fill();
      s.strokeStyle = "rgba(40,60,36,0.40)"; s.lineWidth = 1;
      rond(bx + bw / 2, by + bh / 2, bw / 2, bh / 2, 6); s.stroke();
      tekstPassend(KAL_MAANDEN[i], bx + bw / 2, by + bh * 0.26,
        Math.min(12, Math.max(9, bh * 0.24)), "#20401f", 700, bw - 6);
      var fm = [];
      for (var fi = 0; fi < feesten.length; fi++) if (feesten[fi].maand === mnd) fm.push(feesten[fi]);
      for (var q = 0; q < fm.length; q++) {
        var lbl = fm[q].dag + " " + fm[q].naam.slice(0, 5);
        tekstPassend(lbl, bx + bw / 2, by + bh * (0.56 + q * 0.26),
          Math.min(10, Math.max(9, bh * 0.20)), fm[q].beleefd ? "#1e5a1c" : "#8a4a12", 600, bw - 4);
      }
    }

    // De zes feestdagen onder elkaar: naam, datum, korte uitleg en een vinkje
    // (groen rondje met een vinkje als je hem al meemaakte, grijs als het nog moet).
    var listTop = gridOnder + 8;
    var rH = (listOnder - listTop) / Math.max(1, feesten.length);
    for (var h = 0; h < feesten.length; h++) {
      var f2 = feesten[h];
      var ry = listTop + h * rH;
      var lMaat = Math.min(13, Math.max(10, rH * 0.32));
      var lMaat2 = Math.min(10, Math.max(9, rH * 0.22));
      var rr = Math.max(5, rH * 0.13);
      var ckx = marge + 2 + rr, cky = ry + rH * 0.32;
      s.beginPath(); s.arc(ckx, cky, rr, 0, 7);
      s.fillStyle = f2.beleefd ? "#2e6b2a" : "rgba(168,176,158,0.55)"; s.fill();
      s.strokeStyle = f2.beleefd ? "#1e5a1c" : "rgba(120,128,116,0.7)"; s.lineWidth = 1.4; s.stroke();
      if (f2.beleefd) {
        s.strokeStyle = "#fff"; s.lineWidth = 1.8; s.beginPath();
        s.moveTo(ckx - rr * 0.45, cky); s.lineTo(ckx - rr * 0.08, cky + rr * 0.42);
        s.lineTo(ckx + rr * 0.5, cky - rr * 0.42); s.stroke();
      }
      var naamX = ckx + rr + 6;
      tekstLinksPassend(f2.naam, naamX, ry + rH * 0.36, lMaat, "#20401f", 700, DB - marge - naamX - 82);
      tekstRechtsPassend(f2.dag + " " + KAL_MAANDEN[f2.maand - 1], DB - marge - 2, ry + rH * 0.36,
        lMaat2, "#5a7755", 600, 78);
      var uw = DB - 2 * marge - 4;
      var uRegels = wikkelRegels(f2.uitleg, lMaat2, 500, uw).regels;
      tekstLinksPassend(uRegels[0] || "", marge + 2, ry + rH * 0.74, lMaat2, "#5a7755", 500, uw);
    }
  }

  // ---------------------------------------------------------------- tekenBieb (bosboek-bibliotheek)
  function seizoenLabel(s) {
    return s === "lente" ? "Lente" : s === "zomer" ? "Zomer" : s === "herfst" ? "Herfst" : "Winter";
  }
  // De plank met de vier seizoensgedichten. Het gedicht van het huidige seizoen staat
  // vooraan (de lijst komt zo uit extra.js). Geeft de tegels en de band terug.
  function biebGedichtTegels() {
    var X = window.TammiExtra || {};
    var lijst = X.gedichtenLijst ? X.gedichtenLijst(seizoenHuidig()) : [];
    var marge = Math.max(12, Math.round(DB * 0.04));
    var gat = 8;
    var n = Math.max(1, lijst.length);
    var b = (DB - 2 * marge - (n - 1) * gat) / n;
    var y = Math.max(terugKnop().y + terugKnop().h + 8, rasterBoven());
    var h = 58;
    var uit = [];
    for (var i = 0; i < lijst.length; i++) {
      uit.push({ x: marge + i * (b + gat), y: y, b: b, h: h, gedicht: lijst[i], nr: i });
    }
    return { tegels: uit, y: y, h: h };
  }
  function gedichtKaart() {
    var marge = 20;
    var b = DB - 2 * marge, h = Math.min(DH - 120, 420);
    return { x: marge, y: (DH - h) / 2, b: b, h: h };
  }
  function gedichtSluitKnop() {
    var k = gedichtKaart();
    var bb = Math.min(120, k.b - 60);
    return { x: k.x + (k.b - bb) / 2, y: k.y + k.h - 42, b: bb, h: 30 };
  }
  // Een gedicht dat je in de bieb hebt opengeslagen.
  function tekenGedichtLees() {
    if (T.gedichtLees == null) return;
    var X = window.TammiExtra || {};
    var lijst = X.gedichtenLijst ? X.gedichtenLijst(seizoenHuidig()) : [];
    var i = Math.max(0, Math.min(lijst.length - 1, T.gedichtLees | 0));
    var gd = lijst[i];
    if (!gd) return;
    var k = gedichtKaart();
    s.fillStyle = "rgba(14,20,12,0.6)"; s.fillRect(0, 0, DB, DH);
    s.fillStyle = "rgba(255,252,242,0.98)";
    rond(k.x + k.b / 2, k.y + k.h / 2, k.b / 2, k.h / 2, 14); s.fill();
    s.strokeStyle = "#c9a13a"; s.lineWidth = 2;
    rond(k.x + k.b / 2, k.y + k.h / 2, k.b / 2, k.h / 2, 14); s.stroke();
    tekstPassend(gd.titel, k.x + k.b / 2, k.y + 34, 17, "#8a6a12", 800, k.b - 28);
    tekstPassend(seizoenLabel(gd.seizoen) + "-gedicht", k.x + k.b / 2, k.y + 54, 11, "#9a8a6a", 500, k.b - 24);
    var ly = k.y + 88, regH = 20;
    for (var r = 0; r < gd.regels.length; r++) {
      tekstPassend(gd.regels[r], k.x + k.b / 2, ly + r * regH, 14, "#3a2a12", 500, k.b - 40);
    }
    knopVlak(gedichtSluitKnop(), "#8a5a34", "#fff", "Sluiten");
  }
  function tekenBieb() {
    var X = window.TammiExtra;
    var lijst = (X && X.WEETJES) ? X.WEETJES : [];
    var heb = (X && X.bieb) ? X.bieb() : [];
    var seiz = seizoenHuidig();
    var gedichten = (X && X.gedichtenLijst) ? X.gedichtenLijst(seiz) : [];
    var gelezenG = (X && X.gedichtenGelezen) ? X.gedichtenGelezen() : [];
    menuKop("Bosboek-bibliotheek", heb.length + " van " + lijst.length + " boeken · " + gelezenG.length + " van " + gedichten.length + " gedichten", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");

    // De gedichtenplank: het gedicht van het huidige seizoen staat vooraan.
    var plank = biebGedichtTegels();
    for (var g = 0; g < plank.tegels.length; g++) {
      var t = plank.tegels[g], gd = t.gedicht;
      var isNu = gd.seizoen === seiz;
      var gelezen = gelezenG.indexOf(gd.seizoen) >= 0;
      tegelVlak(t, gelezen ? "rgba(214,236,205,0.94)" : (isNu ? "rgba(255,248,224,0.96)" : "rgba(255,255,255,0.92)"),
        isNu ? "rgba(201,161,58,0.7)" : "rgba(52,90,44,0.3)");
      var bx = t.x + t.b / 2, bw = Math.min(18, t.b * 0.32);
      s.fillStyle = gd.seizoen === "lente" ? "#e39ab5" : gd.seizoen === "zomer" ? "#d9a83c" : gd.seizoen === "herfst" ? "#c06a2a" : "#6f9bc4";
      rond(bx, t.y + t.h * 0.34, bw, bw * 0.6, 3); s.fill();
      s.strokeStyle = "rgba(40,30,15,0.35)"; s.lineWidth = 1;
      rond(bx, t.y + t.h * 0.34, bw, bw * 0.6, 3); s.stroke();
      tekstPassend(seizoenLabel(gd.seizoen), bx, t.y + t.h * 0.66, Math.min(12, Math.max(9, t.h * 0.2)), "#20401f", 700, t.b - 8);
      tekstPassend(gelezen ? "✓ gelezen" : (isNu ? "nu · tik" : "tik om te lezen"), bx, t.y + t.h * 0.88,
        Math.min(10, Math.max(8, t.h * 0.15)), gelezen ? "#2e6b2a" : "#6a8a62", 500, t.b - 6);
    }

    // De weetjes-boeken eronder, op een plank.
    var kol = 6;
    var marge = Math.max(14, Math.round(DB * 0.06));
    var gat = Math.max(6, Math.round(DB * 0.02));
    var cel = (DB - 2 * marge - (kol - 1) * gat) / kol;
    var top = plank.y + plank.h + 12;
    var onderkant = Math.round(DH * 0.84);
    var rijen = Math.ceil(lijst.length / kol);
    var bh = Math.min(cel * 2.0, (onderkant - top - (rijen - 1) * gat) / Math.max(1, rijen));
    var kleuren = ["#8b5a2b", "#a0522d", "#6b7a3a", "#4a6e8a", "#8a4a6a", "#7a6a2a"];
    for (var i = 0; i < lijst.length; i++) {
      var cx = marge + (i % kol) * (cel + gat);
      var cy = top + Math.floor(i / kol) * (bh + gat);
      var heeft = heb.indexOf(i) >= 0;
      s.fillStyle = heeft ? kleuren[i % kleuren.length] : "rgba(150,156,146,0.45)";
      rond(cx + cel / 2, cy + bh / 2, cel / 2, bh / 2, 4); s.fill();
      s.strokeStyle = heeft ? "rgba(40,30,15,0.5)" : "rgba(110,116,106,0.4)"; s.lineWidth = 1.5;
      rond(cx + cel / 2, cy + bh / 2, cel / 2, bh / 2, 4); s.stroke();
      if (heeft) {
        tekst("W" + (i + 1), cx + cel / 2, cy + bh * 0.34, Math.min(12, cel * 0.5), "#fff6dc", 700, "center");
        s.strokeStyle = "rgba(233,169,60,0.8)"; s.lineWidth = 1.5;
        s.beginPath(); s.moveTo(cx + 4, cy + bh * 0.6); s.lineTo(cx + cel - 4, cy + bh * 0.6); s.stroke();
        s.beginPath(); s.moveTo(cx + 4, cy + bh * 0.75); s.lineTo(cx + cel - 4, cy + bh * 0.75); s.stroke();
      } else {
        tekst("?", cx + cel / 2, cy + bh / 2 + 5, Math.min(15, cel * 0.5), "#7a827a", 700, "center");
      }
    }
    // De laatst gevonden boeken als leesbare zinnen eronder
    var laatsteTekst = "";
    if (heb.length > 0) laatsteTekst = lijst[heb[heb.length - 1]];
    if (laatsteTekst) tekstPassend("Laatst gelezen: " + laatsteTekst, DB / 2, DH - 24, 11, "#3c5a37", 500, DB - 24);
    tekstPassend(AANRAAK ? "tik een gedicht of lees missies uit voor boeken" : "Escape gaat terug", DB / 2, DH - 10, 11, "#5a7755", 500, DB - 16);
    // Een opengeslagen gedicht dekt het scherm af.
    tekenGedichtLees();
  }

  // ================================================================
  // Ronde 10 (v4.2): uitlegkaartjes bij de vondsten.
  // Een klein kaartje met de naam, een tekeningetje en een korte uitleg. Het
  // verschijnt als je iets in een verzameling aantikt én als je het in de wereld
  // vindt. De kaart wordt om de tekst heen gerekend, zodat lange uitleg past.
  // ================================================================
  function infoKaart() {
    var pop = T.infoKaart || {};
    var kaartB = Math.min(DB - 32, 340);
    var metBeeld = !!pop.soort;
    var inhoud = pop.tekst || "";
    var w = wikkelRegels(inhoud, 12, 500, kaartB - 44);
    var regelH = Math.max(15, Math.round(w.maat * 1.42));
    var kopH = metBeeld ? 74 : 52;
    var voetH = 58;
    var kaartH = Math.min(kopH + w.regels.length * regelH + voetH, DH - 40);
    return { kaartB: kaartB, kaartH: kaartH, topY: (DH - kaartH) / 2, w: w,
      regelH: regelH, kopH: kopH, metBeeld: metBeeld };
  }
  function infoSluitKnop() {
    var k = infoKaart();
    return { x: DB / 2, y: k.topY + k.kaartH - 28, b: Math.min(120, k.kaartB - 60), h: 30 };
  }
  // Tekeningetje bij een kaartje. Alles met paden (de app werkt offline).
  function tekenInfoBeeld(soort, naam, x, y, maat) {
    var m = maat || 15;
    s.save(); s.translate(x, y);
    if (soort === "fossiel") {
      s.strokeStyle = "#8a6a30"; s.lineWidth = 2.2; s.beginPath();
      for (var a = 0; a < 14; a++) { var rr = m * 0.10 + a * m * 0.055; s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      s.stroke();
    } else if (soort === "vlinder") {
      var X = window.TammiExtra || {};
      var idx = (X.VLINDERS ? X.VLINDERS.indexOf(naam) : 0); if (idx < 0) idx = 0;
      var kleur = KLEUR_VLINDER[idx % KLEUR_VLINDER.length];
      s.fillStyle = kleur;
      s.strokeStyle = "rgba(60,45,25,0.45)"; s.lineWidth = 1.2;
      s.beginPath(); s.ellipse(-m * 0.6, -m * 0.25, m * 0.55, m * 0.75, -0.6, 0, Math.PI * 2); s.fill(); s.stroke();
      s.beginPath(); s.ellipse(m * 0.6, -m * 0.25, m * 0.55, m * 0.75, 0.6, 0, Math.PI * 2); s.fill(); s.stroke();
      s.fillStyle = "rgba(40,30,20,0.9)";
      s.beginPath(); s.ellipse(0, 0, m * 0.12, m * 0.72, 0, 0, Math.PI * 2); s.fill();
    } else if (soort === "veer" || soort === "vogel") {
      var Xv = window.TammiExtra || {};
      var vogel = Xv.vindVeer ? Xv.vindVeer(naam) : null;
      var vk = (vogel && vogel.kleur) || "#8a9aa6";
      // veer
      s.fillStyle = vk;
      s.beginPath(); s.moveTo(0, -m); s.quadraticCurveTo(m * 0.6, -m * 0.1, 0, m); s.quadraticCurveTo(-m * 0.35, -m * 0.1, 0, -m); s.fill();
      s.strokeStyle = "rgba(255,255,255,0.7)"; s.lineWidth = 1.2;
      s.beginPath(); s.moveTo(0, -m * 0.8); s.lineTo(0, m * 0.8); s.stroke();
      // vogeltje ernaast
      s.fillStyle = vk;
      s.beginPath(); s.arc(m * 1.2, -m * 0.5, m * 0.5, 0, Math.PI * 2); s.fill();
      s.beginPath(); s.moveTo(m * 1.6, -m * 0.5); s.lineTo(m * 2.2, -m * 0.3); s.lineTo(m * 1.6, -m * 0.1); s.closePath(); s.fill();
      s.fillStyle = "#e9a93c"; s.beginPath(); s.arc(m * 1.4, -m * 0.62, m * 0.10, 0, Math.PI * 2); s.fill();
    } else if (soort === "eikel") {
      s.fillStyle = "#7a5230"; s.beginPath(); s.ellipse(0, -m * 0.5, m * 0.7, m * 0.4, 0, 0, Math.PI * 2); s.fill();
      s.fillStyle = "#c8923f"; s.beginPath(); s.ellipse(0, m * 0.2, m * 0.65, m * 0.8, 0, 0, Math.PI * 2); s.fill();
    } else if (soort === "munt") {
      s.fillStyle = "#e9c04c"; s.beginPath(); s.ellipse(0, 0, m, m, 0, 0, Math.PI * 2); s.fill();
      s.strokeStyle = "#a8761a"; s.lineWidth = 1.6; s.beginPath(); s.ellipse(0, 0, m, m, 0, 0, Math.PI * 2); s.stroke();
      // Een molentje op de munt (uit de tijd van de molen), met paden getekend.
      s.strokeStyle = "#8a6a1a"; s.lineWidth = Math.max(1, m * 0.12);
      for (var wm = 0; wm < 4; wm++) {
        var wa = wm * Math.PI / 2 + Math.PI / 4;
        s.beginPath(); s.moveTo(0, 0); s.lineTo(Math.cos(wa) * m * 0.62, Math.sin(wa) * m * 0.62); s.stroke();
      }
      s.fillStyle = "#8a6a1a"; s.beginPath(); s.arc(0, 0, Math.max(1, m * 0.14), 0, Math.PI * 2); s.fill();
    }
    s.restore();
  }
  function tekenInfoKaart() {
    if (!T.infoKaart) return;
    var pop = T.infoKaart;
    s.fillStyle = "rgba(10,18,10,0.66)"; s.fillRect(0, 0, DB, DH);
    var k = infoKaart();
    s.fillStyle = "#f2efe0";
    rond(DB / 2, DH / 2, k.kaartB / 2, k.kaartH / 2, 18); s.fill();
    s.strokeStyle = pop.kleur || "#2e6b2a"; s.lineWidth = 3;
    rond(DB / 2, DH / 2, k.kaartB / 2, k.kaartH / 2, 18); s.stroke();
    if (k.metBeeld) {
      tekenInfoBeeld(pop.soort, pop.naam, DB / 2, k.topY + 30, 15);
      tekstPassend(pop.titel || "", DB / 2, k.topY + 62, 15, "#6a4a12", 800, k.kaartB - 24);
    } else {
      tekstPassend(pop.titel || "", DB / 2, k.topY + 32, 16, "#6a4a12", 800, k.kaartB - 24);
    }
    s.textAlign = "center"; s.textBaseline = "alphabetic";
    s.font = "500 " + k.w.maat + "px system-ui, Segoe UI, Roboto, sans-serif";
    for (var r = 0; r < k.w.regels.length; r++) {
      s.fillStyle = "#20401f";
      s.fillText(k.w.regels[r], DB / 2, k.topY + k.kopH + 14 + r * k.regelH);
    }
    var sb = infoSluitKnop();
    s.fillStyle = "rgba(52,90,44,0.15)";
    rond(sb.x, sb.y, sb.b / 2, sb.h / 2, 12); s.fill();
    tekst("Sluiten", sb.x, sb.y + 5, 13, "#2e6b2a", 700, "center");
  }
  // Het kaartje openen bij een vondst (soort bepaalt het tekeningetje).
  function toonInfo(titel, tekst, opties) {
    opties = opties || {};
    T.infoKaart = { titel: titel, tekst: tekst, kleur: opties.kleur || "#2e6b2a",
      soort: opties.soort || null, naam: opties.naam || null };
  }
  function toonFossielKaart(naam) {
    var X = window.TammiExtra || {};
    var uitleg = X.fossielKaart ? X.fossielKaart(naam) : "";
    toonInfo(naam.charAt(0).toUpperCase() + naam.slice(1), uitleg, { soort: "fossiel", naam: naam, kleur: "#8a6a30" });
  }
  function toonVlinderKaart(naam) {
    var X = window.TammiExtra || {};
    var mnd = X.vlinderMaanden ? X.vlinderMaanden(naam) : "";
    toonInfo(naam.charAt(0).toUpperCase() + naam.slice(1), "Vliegt van " + mnd + ".", { soort: "vlinder", naam: naam, kleur: "#c06ab0" });
  }
  function toonWoordKaart(woord) {
    var X = window.TammiExtra || {};
    var uitleg = X.woordBetekenis ? X.woordBetekenis(woord) : "";
    toonInfo(woord.charAt(0).toUpperCase() + woord.slice(1), uitleg, { kleur: "#2e6b2a" });
  }
  function toonEikelKaart(naam) {
    var X = window.TammiExtra || {};
    var e = X.vindEikel ? X.vindEikel(naam) : null;
    toonInfo("Eikel van de " + naam, e ? ("De " + naam + " " + e.uitleg + ".") : "", { soort: "eikel", naam: naam, kleur: "#8a6a30" });
  }
  function toonVeerKaart(naam) {
    var X = window.TammiExtra || {};
    var v = X.vindVeer ? X.vindVeer(naam) : null;
    toonInfo("Veer van de " + naam, v ? ("De " + naam + " is " + v.uitleg + ".") : "", { soort: "veer", naam: naam, kleur: "#4a6e8a" });
  }
  function toonMuntKaart(naam) {
    var X = window.TammiExtra || {};
    var m = X.vindMunt ? X.vindMunt(naam) : null;
    toonInfo(m ? (m.naam + " (" + m.jaar + ")") : naam, m ? ("Munt uit " + m.jaar + ": " + m.regel + ".") : "", { soort: "munt", naam: naam, kleur: "#a8761a" });
  }

  // ---------------------------------------------------------------- tekenFossielen (fossielenalbum)
  function fossielTegels() {
    var X = window.TammiExtra;
    var soorten = (X && X.FOSSIELEN) ? X.FOSSIELEN : [];
    var kol = 4, rijen = 2;
    var marge = Math.max(14, Math.round(DB * 0.05));
    var gat = Math.max(8, Math.round(DB * 0.03));
    var cel = (DB - 2 * marge - (kol - 1) * gat) / kol;
    var top = Math.round(DH * 0.27);
    var ch = Math.min(cel * 1.25, (DH * 0.60 - (rijen - 1) * gat) / rijen);
    var uit = [];
    for (var i = 0; i < soorten.length; i++) {
      uit.push({ i: i, naam: soorten[i],
        x: marge + (i % kol) * (cel + gat),
        y: top + Math.floor(i / kol) * (ch + gat), b: cel, h: ch });
    }
    return uit;
  }
  function tekenFossielen() {
    var X = window.TammiExtra;
    var data = (X && X.fossielen) ? X.fossielen() : {};
    var totaal = 0;
    for (var k in data) if (Object.prototype.hasOwnProperty.call(data, k)) totaal += data[k] | 0;
    menuKop("Fossielenalbum", totaal + " fossielen gevonden", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    var tegels = fossielTegels();
    for (var ti = 0; ti < tegels.length; ti++) {
      var t = tegels[ti];
      var naam = t.naam;
      var aantal = data[naam] | 0;
      s.fillStyle = aantal > 0 ? "rgba(255,255,255,0.92)" : "rgba(210,214,206,0.6)";
      rond(t.x + t.b / 2, t.y + t.h / 2, t.b / 2, t.h / 2, 10); s.fill();
      s.strokeStyle = aantal > 0 ? "rgba(150,120,60,0.7)" : "rgba(120,128,116,0.4)"; s.lineWidth = 1.5;
      rond(t.x + t.b / 2, t.y + t.h / 2, t.b / 2, t.h / 2, 10); s.stroke();
      if (aantal > 0) tekenInfoBeeld("fossiel", naam, t.x + t.b / 2, t.y + t.h * 0.34, Math.min(t.b * 0.28, t.h * 0.22));
      else tekst("?", t.x + t.b / 2, t.y + t.h * 0.40, Math.min(15, t.b * 0.5), "#7a827a", 700, "center");
      tekstPassend(aantal > 0 ? naam : "?????", t.x + t.b / 2, t.y + t.h * 0.70, Math.min(11, t.b * 0.24), aantal > 0 ? "#20401f" : "#7a827a", 600, t.b - 6);
      tekst(String(aantal), t.x + t.b / 2, t.y + t.h - 6, Math.min(16, t.b * 0.34), aantal > 0 ? "#2e6b2a" : "#8a908a", 800, "center");
    }
    tekstPassend(AANRAAK ? "tik een fossiel aan voor het naamkaartje" : "pijltjes kiezen, Enter voor het kaartje",
      DB / 2, DH - 12, 11, "#5a7755", 500, DB - 16);
    tekenInfoKaart();
  }

  // ---------------------------------------------------------------- tekenVlinders (vlindercollectie)
  function vlinderTegels() {
    var X = window.TammiExtra;
    var soorten = (X && X.VLINDERS) ? X.VLINDERS : [];
    var kol = 4, rijen = 2;
    var marge = Math.max(14, Math.round(DB * 0.05));
    var gat = Math.max(8, Math.round(DB * 0.03));
    var cel = (DB - 2 * marge - (kol - 1) * gat) / kol;
    var top = Math.round(DH * 0.27);
    var ch = Math.min(cel * 1.25, (DH * 0.60 - (rijen - 1) * gat) / rijen);
    var uit = [];
    for (var i = 0; i < soorten.length; i++) {
      uit.push({ i: i, naam: soorten[i],
        x: marge + (i % kol) * (cel + gat),
        y: top + Math.floor(i / kol) * (ch + gat), b: cel, h: ch });
    }
    return uit;
  }
  function tekenVlinders() {
    var X = window.TammiExtra;
    var soorten = (X && X.VLINDERS) ? X.VLINDERS : [];
    var heb = (X && X.vlinders) ? X.vlinders() : [];
    menuKop("Vlindercollectie", heb.length + " van " + soorten.length + " vlinders", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    var tegels = vlinderTegels();
    for (var ti = 0; ti < tegels.length; ti++) {
      var t = tegels[ti];
      var naam = t.naam;
      var heeft = heb.indexOf(naam) >= 0;
      s.fillStyle = heeft ? "rgba(255,255,255,0.92)" : "rgba(210,214,206,0.6)";
      rond(t.x + t.b / 2, t.y + t.h / 2, t.b / 2, t.h / 2, 10); s.fill();
      s.strokeStyle = heeft ? "rgba(150,120,60,0.7)" : "rgba(120,128,116,0.4)"; s.lineWidth = 1.5;
      rond(t.x + t.b / 2, t.y + t.h / 2, t.b / 2, t.h / 2, 10); s.stroke();
      if (heeft) {
        var kleur = KLEUR_VLINDER[ti.i % KLEUR_VLINDER.length];
        var bxc = t.x + t.b / 2, byc = t.y + t.h * 0.30;
        s.fillStyle = kleur;
        s.strokeStyle = "rgba(60,45,25,0.45)"; s.lineWidth = 1.2;
        s.beginPath(); s.ellipse(bxc - t.b * 0.15, byc, t.b * 0.15, t.b * 0.22, -0.5, 0, Math.PI * 2); s.fill(); s.stroke();
        s.beginPath(); s.ellipse(bxc + t.b * 0.15, byc, t.b * 0.15, t.b * 0.22, 0.5, 0, Math.PI * 2); s.fill(); s.stroke();
        s.fillStyle = "rgba(40,30,20,0.9)";
        s.beginPath(); s.ellipse(bxc, byc, 1.8, t.b * 0.18, 0, 0, Math.PI * 2); s.fill();
      } else {
        tekst("?", t.x + t.b / 2, t.y + t.h * 0.40, Math.min(15, t.b * 0.5), "#7a827a", 700, "center");
      }
      tekstPassend(heeft ? naam : "?????", t.x + t.b / 2, t.y + t.h * 0.68, Math.min(10, t.b * 0.22),
        heeft ? "#20401f" : "#8a908a", 600, t.b - 4);
      if (heeft) {
        var kort = (X && X.vlinderKort) ? X.vlinderKort(naam) : "";
        tekstPassend(kort, t.x + t.b / 2, t.y + t.h * 0.88, Math.min(9, t.b * 0.19), "#a8761c", 600, t.b - 4);
      }
    }
    tekstPassend(AANRAAK ? "tik een vlinder aan voor zijn vliegmaanden" : "pijltjes kiezen, Enter voor de maanden",
      DB / 2, DH - 12, 11, "#5a7755", 500, DB - 16);
    tekenInfoKaart();
  }

  // ================================================================
  // Ronde 10 (v4.2): de oude kaart, de eikels, de veren en de munten.
  // ================================================================

  // Een raster voor een kleine verzameling (eikels, veren). Geeft de tegelvakken
  // terug zodat tekenen én tikken dezelfde plekken gebruiken.
  function collectieTegels(soorten, kol, rijen) {
    kol = kol || 4; rijen = rijen || 2;
    var marge = Math.max(14, Math.round(DB * 0.05));
    var gat = Math.max(8, Math.round(DB * 0.03));
    var cel = (DB - 2 * marge - (kol - 1) * gat) / kol;
    var top = Math.round(DH * 0.27);
    var ch = Math.min(cel * 1.15, (DH * 0.60 - (rijen - 1) * gat) / rijen);
    var uit = [];
    for (var i = 0; i < soorten.length; i++) {
      var nm = (typeof soorten[i] === "string") ? soorten[i] : soorten[i].naam;
      uit.push({ i: i, naam: nm,
        x: marge + (i % kol) * (cel + gat),
        y: top + Math.floor(i / kol) * (ch + gat), b: cel, h: ch });
    }
    return uit;
  }

  // --- de oude kaart: de vijftig fragmenten vormen samen een kaart van het bos ---
  function oudeKaartVlak() {
    var kol = 10, rij = 5, gat = 2;
    var marge = 14;
    var top = Math.max(rasterBoven() + 6, terugKnop().y + terugKnop().h + 8);
    var onder = DH - 82;
    var celb = (DB - 2 * marge - (kol - 1) * gat) / kol;
    var celh = Math.min(celb, (onder - top - (rij - 1) * gat) / rij);
    var gw = kol * celb + (kol - 1) * gat;
    var gh = rij * celh + (rij - 1) * gat;
    var gx = Math.round((DB - gw) / 2), gy = Math.round(top + Math.max(0, (onder - top - gh) / 2));
    return { kol: kol, rij: rij, gat: gat, celb: celb, celh: celh, gx: gx, gy: gy, gw: gw, gh: gh };
  }
  // De kaart zelf, getekend over het hele vlak; per gevonden vakje wordt een stuk
  // ervan zichtbaar (met een uitsnede).
  function tekenOudeKaartInhoud(gx, gy, gw, gh) {
    s.fillStyle = "#e9dcb4"; s.fillRect(gx, gy, gw, gh);
    // rivier van boven naar beneden
    s.strokeStyle = "#8fb7c8"; s.lineWidth = Math.max(3, gw * 0.018);
    s.beginPath();
    s.moveTo(gx + gw * 0.18, gy);
    s.bezierCurveTo(gx + gw * 0.40, gy + gh * 0.35, gx + gw * 0.08, gy + gh * 0.62, gx + gw * 0.42, gy + gh);
    s.stroke();
    // paden (stippellijn)
    s.strokeStyle = "rgba(150,110,60,0.9)"; s.lineWidth = Math.max(1.4, gw * 0.006);
    if (s.setLineDash) s.setLineDash([5, 4]);
    s.beginPath();
    s.moveTo(gx + gw * 0.06, gy + gh * 0.72);
    s.lineTo(gx + gw * 0.5, gy + gh * 0.5);
    s.lineTo(gx + gw * 0.88, gy + gh * 0.78);
    s.stroke();
    if (s.setLineDash) s.setLineDash([]);
    // bomen
    var bomen = [[0.30, 0.24], [0.36, 0.30], [0.55, 0.20], [0.62, 0.28],
      [0.60, 0.64], [0.72, 0.56], [0.20, 0.80], [0.82, 0.30], [0.46, 0.86], [0.68, 0.86]];
    for (var b = 0; b < bomen.length; b++) {
      var bx = gx + gw * bomen[b][0], by = gy + gh * bomen[b][1];
      s.fillStyle = "#3f7a34";
      s.beginPath(); s.arc(bx, by, gh * 0.045, 0, Math.PI * 2); s.fill();
      s.fillStyle = "rgba(40,80,30,0.6)";
      s.beginPath(); s.arc(bx, by, gh * 0.02, 0, Math.PI * 2); s.fill();
    }
    // heuvels (bogen onderaan links)
    s.strokeStyle = "rgba(150,120,70,0.7)"; s.lineWidth = Math.max(1.2, gw * 0.004);
    for (var hb = 0; hb < 3; hb++) {
      s.beginPath();
      s.arc(gx + gw * (0.12 + hb * 0.10), gy + gh * 0.92, gh * 0.06, Math.PI, 0);
      s.stroke();
    }
    // een vijver
    s.fillStyle = "rgba(120,170,190,0.7)";
    s.beginPath(); s.ellipse(gx + gw * 0.70, gy + gh * 0.74, gw * 0.07, gh * 0.10, 0, 0, Math.PI * 2); s.fill();
    // het kruisje waar de schat begraven ligt
    var xx = gx + gw * 0.50, yy = gy + gh * 0.44, xe = gh * 0.05;
    s.strokeStyle = "#8a2b1a"; s.lineWidth = Math.max(2, gw * 0.007);
    s.beginPath();
    s.moveTo(xx - xe, yy - xe); s.lineTo(xx + xe, yy + xe);
    s.moveTo(xx + xe, yy - xe); s.lineTo(xx - xe, yy + xe);
    s.stroke();
    // de titel van de kaart
    s.fillStyle = "rgba(90,60,20,0.75)";
    s.font = "700 " + Math.max(9, gh * 0.045) + "px system-ui, sans-serif";
    s.textAlign = "left"; s.textBaseline = "alphabetic";
    s.fillText("Het woud", gx + gw * 0.04, gy + gh * 0.10);
  }
  function tekenOudeKaart() {
    var X = window.TammiExtra || {};
    var gevonden = (X.kaartfragmenten ? X.kaartfragmenten() : []);
    var heel = gevonden.length >= 50;
    menuKop("De oude kaart", gevonden.length + " van 50 stukjes teruggevonden", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    var v = oudeKaartVlak();
    // het perkament onder de vakjes
    s.fillStyle = "#d8cba0";
    rond(v.gx + v.gw / 2, v.gy + v.gh / 2, v.gw / 2 + 4, v.gh / 2 + 4, 8); s.fill();
    for (var i = 0; i < 50; i++) {
      var cx = v.gx + (i % v.kol) * (v.celb + v.gat);
      var cy = v.gy + Math.floor(i / v.kol) * (v.celh + v.gat);
      var heeft = gevonden.indexOf(i) >= 0;
      if (heeft) {
        s.save();
        s.beginPath(); s.rect(cx, cy, v.celb, v.celh); s.clip();
        tekenOudeKaartInhoud(v.gx, v.gy, v.gw, v.gh);
        s.restore();
      } else {
        s.fillStyle = "rgba(120,124,116,0.55)";
        s.fillRect(cx, cy, v.celb, v.celh);
        tekst("?", cx + v.celb / 2, cy + v.celh / 2 + 4, Math.min(14, v.celb * 0.5), "rgba(255,255,255,0.7)", 700, "center");
      }
    }
    // de rand van de kaart met de vakjes eroverheen
    s.strokeStyle = "rgba(150,120,60,0.85)"; s.lineWidth = 2;
    s.strokeRect(v.gx, v.gy, v.gw, v.gh);
    s.strokeStyle = "rgba(120,96,44,0.35)"; s.lineWidth = 1;
    for (var g2 = 1; g2 < v.kol; g2++) { s.beginPath(); s.moveTo(v.gx + g2 * (v.celb + v.gat) - v.gat / 2, v.gy); s.lineTo(v.gx + g2 * (v.celb + v.gat) - v.gat / 2, v.gy + v.gh); s.stroke(); }
    for (var g3 = 1; g3 < v.rij; g3++) { s.beginPath(); s.moveTo(v.gx, v.gy + g3 * (v.celh + v.gat) - v.gat / 2); s.lineTo(v.gx + v.gw, v.gy + g3 * (v.celh + v.gat) - v.gat / 2); s.stroke(); }
    var uitleg = heel
      ? "Alle vijftig stukjes zijn terug. De kaart is compleet: het pad, de beek, het bos en het rode kruisje waar de schat begraven ligt."
      : "Elke twintigste missie vind je een stukje perkament. Bij elkaar vormen ze de oude kaart van het bos.";
    tekstGewikkeld(uitleg, DB / 2, v.gy + v.gh + 18, 11, "#3c5a37", 600, DB - 24, 14);
    tekenInfoKaart();
  }

  // --- eikels: elke eikel hoort bij een boomsoort ---
  function tekenEikels() {
    var X = window.TammiExtra || {};
    var soorten = X.EIKELS || [];
    var heb = (X.eikelbomen ? X.eikelbomen() : []);
    menuKop("Eikels", heb.length + " van " + soorten.length + " bomen", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    var tegels = collectieTegels(soorten, 4, 2);
    for (var ti = 0; ti < tegels.length; ti++) {
      var t = tegels[ti];
      var heeft = heb.indexOf(t.naam) >= 0;
      s.fillStyle = heeft ? "rgba(255,255,255,0.92)" : "rgba(210,214,206,0.6)";
      rond(t.x + t.b / 2, t.y + t.h / 2, t.b / 2, t.h / 2, 10); s.fill();
      s.strokeStyle = heeft ? "rgba(150,120,60,0.7)" : "rgba(120,128,116,0.4)"; s.lineWidth = 1.5;
      rond(t.x + t.b / 2, t.y + t.h / 2, t.b / 2, t.h / 2, 10); s.stroke();
      if (heeft) {
        tekenInfoBeeld("eikel", t.naam, t.x + t.b / 2, t.y + t.h * 0.36, Math.min(t.b * 0.24, t.h * 0.20));
        tekstPassend(t.naam, t.x + t.b / 2, t.y + t.h * 0.74, Math.min(11, t.b * 0.24), "#20401f", 700, t.b - 6);
      } else {
        tekst("?", t.x + t.b / 2, t.y + t.h * 0.55, Math.min(18, t.b * 0.5), "#7a827a", 700, "center");
      }
    }
    tekstPassend(AANRAAK ? "tik een eikel aan om zijn boom te leren kennen" : "pijltjes kiezen, Enter voor de boom",
      DB / 2, DH - 12, 11, "#5a7755", 500, DB - 16);
    tekenInfoKaart();
  }

  // --- veren: een veer van elke vogel ---
  function tekenVederkast() {
    var X = window.TammiExtra || {};
    var soorten = X.VEREN || [];
    var heb = (X.veren ? X.veren() : []);
    menuKop("Veren", heb.length + " van " + soorten.length + " vogels", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    var tegels = collectieTegels(soorten, 3, 2);
    for (var ti = 0; ti < tegels.length; ti++) {
      var t = tegels[ti];
      var heeft = heb.indexOf(t.naam) >= 0;
      s.fillStyle = heeft ? "rgba(255,255,255,0.92)" : "rgba(210,214,206,0.6)";
      rond(t.x + t.b / 2, t.y + t.h / 2, t.b / 2, t.h / 2, 10); s.fill();
      s.strokeStyle = heeft ? "rgba(70,110,138,0.6)" : "rgba(120,128,116,0.4)"; s.lineWidth = 1.5;
      rond(t.x + t.b / 2, t.y + t.h / 2, t.b / 2, t.h / 2, 10); s.stroke();
      if (heeft) {
        tekenInfoBeeld("veer", t.naam, t.x + t.b / 2 - t.b * 0.12, t.y + t.h * 0.36, Math.min(t.b * 0.16, t.h * 0.20));
        tekstPassend(t.naam, t.x + t.b / 2, t.y + t.h * 0.76, Math.min(12, t.b * 0.24), "#20401f", 700, t.b - 6);
      } else {
        tekst("?", t.x + t.b / 2, t.y + t.h * 0.55, Math.min(18, t.b * 0.4), "#7a827a", 700, "center");
      }
    }
    tekstPassend(AANRAAK ? "tik een veer aan om de vogel te zien" : "pijltjes kiezen, Enter voor de vogel",
      DB / 2, DH - 12, 11, "#5a7755", 500, DB - 16);
    tekenInfoKaart();
  }

  // --- munten: de oude munten uit de tijd van de molen ---
  function muntRijen() {
    var X = window.TammiExtra || {};
    var soorten = X.MUNTEN || [];
    var top = Math.max(rasterBoven() + 6, terugKnop().y + terugKnop().h + 10);
    var onder = DH - 30;
    var marge = 14, gat = 6;
    var h = (onder - top - (soorten.length - 1) * gat) / Math.max(1, soorten.length);
    var uit = [];
    for (var i = 0; i < soorten.length; i++) {
      uit.push({ i: i, naam: soorten[i].naam, munt: soorten[i],
        x: marge, y: top + i * (h + gat), b: DB - 2 * marge, h: h });
    }
    return uit;
  }
  function tekenMunten() {
    var X = window.TammiExtra || {};
    var heb = (X.oudeMunten ? X.oudeMunten() : []);
    var totaal = (X.MUNTEN ? X.MUNTEN.length : 5);
    menuKop("Oude munten", heb.length + " van " + totaal + " munten", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    var rijen = muntRijen();
    for (var i = 0; i < rijen.length; i++) {
      var r = rijen[i], m = r.munt;
      var heeft = heb.indexOf(m.naam) >= 0;
      tegelVlak(r, heeft ? "rgba(255,255,255,0.92)" : "rgba(210,214,206,0.6)",
        heeft ? "rgba(168,118,26,0.6)" : "rgba(120,128,116,0.4)");
      if (heeft) {
        tekenInfoBeeld("munt", m.naam, r.x + 30, r.y + r.h / 2, Math.min(r.h * 0.34, 14));
        tekstLinksPassend(m.naam, r.x + 56, r.y + r.h * 0.40, Math.min(15, Math.max(11, r.h * 0.28)), "#20401f", 700, r.b * 0.5);
        tekstRechtsPassend("uit " + m.jaar, r.x + r.b - 12, r.y + r.h * 0.40, Math.min(14, Math.max(10, r.h * 0.26)), "#a8761c", 700, r.b * 0.4);
        tekstPassend(m.regel, r.x + r.b / 2, r.y + r.h * 0.78, Math.min(11, Math.max(9, r.h * 0.20)), "#5a7755", 500, r.b - 24);
      } else {
        tekst("?", r.x + 30, r.y + r.h / 2 + 5, Math.min(20, r.h * 0.4), "#7a827a", 700, "center");
        tekstPassend("nog niet gevonden", r.x + r.b / 2 + 20, r.y + r.h / 2 + 4, 12, "#8a908a", 500, r.b - 70);
      }
    }
    tekstPassend(AANRAAK ? "tik een munt aan voor het jaartal" : "pijltjes kiezen, Enter voor het jaartal",
      DB / 2, DH - 12, 11, "#5a7755", 500, DB - 16);
    tekenInfoKaart();
  }
  // ================================================================
  // Ronde 7: de stenenkast, de sterrenhemel en de boswinkel.
  // ================================================================

  // --- stenenkast: tien stenen in een raster, gevonden of nog niet ---
  function steenTegels() {
    var X = window.TammiExtra || {};
    var L = X.STENEN || [];
    var kol = 5, rijen = 2;
    var marge = Math.max(12, Math.round(DB * 0.045));
    var gat = Math.max(6, Math.round(DB * 0.02));
    var cel = (DB - 2 * marge - (kol - 1) * gat) / kol;
    var top = Math.max(rasterBoven() + 6, terugKnop().y + terugKnop().h + 6);
    var ch = Math.min(cel * 1.35, (DH * 0.80 - top - (rijen - 1) * gat) / rijen);
    var uit = [];
    for (var i = 0; i < L.length; i++) {
      uit.push({ i: i, naam: L[i].naam,
        x: marge + (i % kol) * (cel + gat),
        y: top + Math.floor(i / kol) * (ch + gat), b: cel, h: ch });
    }
    return uit;
  }
  function tekenStenen() {
    var X = window.TammiExtra || {};
    var heb = (X.stenen ? X.stenen() : []);
    var kras = (X.stenenKras ? X.stenenKras() : []);
    menuKop("Stenenkast", heb.length + " van 10 stenen", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    var tegels = steenTegels();
    for (var i = 0; i < tegels.length; i++) {
      var t = tegels[i];
      var heeft = heb.indexOf(t.naam) >= 0;
      var gedaan = kras.indexOf(t.naam) >= 0;
      tegelVlak(t, heeft ? "rgba(255,255,255,0.94)" : "rgba(210,214,206,0.6)",
        heeft ? "rgba(52,90,44,0.5)" : "rgba(120,128,116,0.4)");
      if (heeft) {
        tekenSteen(t.naam, t.x + t.b / 2, t.y + t.h * 0.40, Math.min(t.b * 0.36, t.h * 0.30));
        tekstPassend(t.naam, t.x + t.b / 2, t.y + t.h * 0.80, Math.min(11, Math.max(8, t.h * 0.16)),
          "#20401f", 700, t.b - 6);
        if (gedaan) {
          tekstPassend("streep gezien", t.x + t.b / 2, t.y + t.h * 0.95,
            Math.min(9, Math.max(7, t.h * 0.12)), "#a8761c", 600, t.b - 6);
        }
      } else {
        tekstPassend("?", t.x + t.b / 2, t.y + t.h * 0.62, Math.min(20, t.b * 0.5),
          "#7a827a", 700, t.b - 6);
      }
    }
    tekstPassend(AANRAAK ? "tik een gevonden steen aan voor de krasproef"
      : "pijltjes kiezen, Enter voor de krasproef", DB / 2, DH - 16, 13, "#3c5a37", 500, DB - 16);
    tekenKras();
  }

  // De krasproef: een kaartje met de steen, een ruw vlak en de uitkomst.
  function krasKaart() {
    var b = Math.min(DB - 36, 300), h = Math.min(DH - 90, 330);
    return { x: (DB - b) / 2, y: (DH - h) / 2, b: b, h: h };
  }
  function krasVlak() {
    var k = krasKaart();
    return { x: k.x + 20, y: k.y + k.h * 0.46, b: k.b - 40, h: k.h * 0.34 };
  }
  function krasSluitKnop() {
    var k = krasKaart();
    return { x: (DB - 130) / 2, y: k.y + k.h - 34, b: 130, h: 30 };
  }
  function tekenKras() {
    if (!T.steenKras) return;
    var X = window.TammiExtra || {};
    var steen = (X.vindSteen ? X.vindSteen(T.steenKras) : null);
    if (!steen) { T.steenKras = null; return; }
    s.fillStyle = "rgba(12,20,12,0.62)"; s.fillRect(0, 0, DB, DH);
    var k = krasKaart();
    s.fillStyle = "#f4f1e6";
    rond(DB / 2, k.y + k.h / 2, k.b / 2, k.h / 2, 16); s.fill();
    tekstPassend("Krasproef", DB / 2, k.y + k.h * 0.12, Math.min(20, k.h * 0.09), "#20401f", 800, k.b - 24);
    tekenSteen(steen.naam, DB / 2, k.y + k.h * 0.27, Math.min(k.b * 0.16, k.h * 0.10));
    tekstPassend(steen.naam + " (" + steen.vindplaats + ")", DB / 2, k.y + k.h * 0.40,
      Math.min(13, k.h * 0.06), "#3c5a37", 600, k.b - 24);
    // het ruwe vlak (een krassteen)
    var v = krasVlak();
    s.fillStyle = "#b9b2a2";
    rond(v.x + v.b / 2, v.y + v.h / 2, v.b / 2, v.h / 2, 8); s.fill();
    s.strokeStyle = "rgba(120,110,90,0.7)"; s.lineWidth = 2;
    rond(v.x + v.b / 2, v.y + v.h / 2, v.b / 2, v.h / 2, 8); s.stroke();
    // korreltjes op het ruwe vlak
    s.fillStyle = "rgba(150,142,124,0.7)";
    for (var cc = 0; cc < 24; cc++) {
      s.beginPath(); s.arc(v.x + 8 + (cc * 37 % Math.max(1, v.b - 16)), v.y + 8 + (cc * 53 % Math.max(1, v.h - 16)), 1.2, 0, 7); s.fill();
    }
    // de streken die je getrokken hebt
    var gedaan = T.krasStreken.length > 0;
    for (var ks = 0; ks < T.krasStreken.length; ks++) {
      var sy = v.y + v.h * (0.25 + 0.5 * ((ks % 3) / 2));
      s.strokeStyle = steen.kras || "rgba(120,120,110,0.0)";
      if (steen.kras) {
        s.lineWidth = 4; s.lineCap = "round";
        s.beginPath(); s.moveTo(v.x + 10, sy - 6); s.lineTo(v.x + v.b - 10, sy + 6); s.stroke();
      } else {
        s.strokeStyle = "rgba(120,120,110,0.5)"; s.lineWidth = 1.5;
        s.setLineDash && s.setLineDash([4, 4]);
        s.beginPath(); s.moveTo(v.x + 10, sy); s.lineTo(v.x + v.b - 10, sy); s.stroke();
        s.setLineDash && s.setLineDash([]);
      }
    }
    var uKleur = "#3c5a37";
    var uTekst = gedaan ? (steen.kras ? ("Er komt " + steen.krasTekst + ".") : ("Er komt geen streep: " + steen.krasTekst + "."))
      : "Wrijf de steen over het ruwe vlak.";
    tekstGewikkeld(uTekst, DB / 2, k.y + k.h * 0.86, Math.min(12, k.h * 0.055), uKleur, 600, k.b - 40, 15);
    var sk = krasSluitKnop();
    knopVlak(sk, "rgba(52,90,44,0.14)", "#2e6b2a", "sluiten");
  }
  // Doe de krasproef (bij de eerste streek): onthoud dat je hem deed.
  function krasDoe() {
    if (!T.steenKras) return;
    T.krasStreken.push(1);
    if (window.TammiExtra && window.TammiExtra.zetSteenKras) window.TammiExtra.zetSteenKras(T.steenKras);
    klinkt("vondst");
  }

  // --- sterrenhemel: acht sterrenbeelden met de sterren in hun eigen vak ---
  function sterrenLijst() {
    return (window.TammiExtra && window.TammiExtra.STERRENBEELDEN) ? window.TammiExtra.STERRENBEELDEN : [];
  }
  function sterrenVakken() {
    var L = sterrenLijst();
    var kol = 2, rijen = 4;
    var marge = Math.max(10, Math.round(DB * 0.04));
    var gat = Math.max(6, Math.round(DB * 0.02));
    var celb = (DB - 2 * marge - (kol - 1) * gat) / kol;
    var top = Math.max(rasterBoven() + 4, terugKnop().y + terugKnop().h + 4);
    var onder = DH - 64;
    var celh = (onder - top - (rijen - 1) * gat) / rijen;
    var uit = [];
    for (var i = 0; i < L.length; i++) {
      uit.push({ i: i, beeld: L[i],
        x: marge + (i % kol) * (celb + gat),
        y: top + Math.floor(i / kol) * (celh + gat), b: celb, h: celh });
    }
    return uit;
  }
  function sterPlek(cel, si) {
    var pad = Math.min(cel.b, cel.h) * 0.16;
    var st = cel.beeld.sterren[si];
    return { x: cel.x + pad + st.x * (cel.b - 2 * pad), y: cel.y + pad + st.y * (cel.h - 2 * pad) };
  }
  function tekenSterrenVak(cel) {
    var L = sterrenLijst();
    var gevonden = (window.TammiExtra && window.TammiExtra.sterrenbeelden) ? window.TammiExtra.sterrenbeelden() : [];
    var isGevonden = gevonden.indexOf(cel.beeld.naam) >= 0;
    var isToon = (T.sterToon === cel.beeld.naam);
    s.save();
    s.fillStyle = isGevonden ? "rgba(40,58,102,0.6)" : "rgba(24,34,62,0.5)";
    rond(cel.x + cel.b / 2, cel.y + cel.h / 2, cel.b / 2, cel.h / 2, 10); s.fill();
    s.strokeStyle = isToon ? "#e9c05c" : (isGevonden ? "rgba(140,180,240,0.6)" : "rgba(90,110,150,0.5)");
    s.lineWidth = isToon ? 2 : 1.2;
    rond(cel.x + cel.b / 2, cel.y + cel.h / 2, cel.b / 2, cel.h / 2, 10); s.stroke();
    // de lijnen van het beeld (alleen als het gevonden is), of vaag als schets
    s.lineWidth = isGevonden ? 1.6 : 1;
    s.strokeStyle = isGevonden ? "rgba(150,190,250,0.9)" : "rgba(110,130,170,0.3)";
    var lijn = cel.beeld.lijn || [];
    for (var l = 0; l < lijn.length; l++) {
      var p0 = sterPlek(cel, lijn[l][0]), p1 = sterPlek(cel, lijn[l][1]);
      s.beginPath(); s.moveTo(p0.x, p0.y); s.lineTo(p1.x, p1.y); s.stroke();
    }
    // de sterren. Ongevonden: zwakke puntjes; gevonden: heldere sterren.
    var bereikt = T.sterVoortgang[cel.beeld.naam] | 0;
    for (var si = 0; si < cel.beeld.sterren.length; si++) {
      var pp = sterPlek(cel, si);
      var helder = isGevonden ? "#fdf6da" : "#9fb0d8";
      var r = isGevonden ? 2.6 : 1.8;
      if (!isGevonden && si < bereikt) helder = "#f0d890";
      s.fillStyle = helder;
      s.beginPath(); s.arc(pp.x, pp.y, r, 0, 7); s.fill();
    }
    if (isGevonden) {
      tekstPassend(cel.beeld.naam, cel.x + cel.b / 2, cel.y + cel.h - 6,
        Math.min(12, Math.max(9, cel.h * 0.14)), "#e9c05c", 700, cel.b - 10);
    } else {
      tekstPassend("?", cel.x + cel.b - 14, cel.y + 16, 13, "rgba(180,200,240,0.7)", 700, 18);
    }
    s.restore();
  }
  function tekenSterrenhemel() {
    var X = window.TammiExtra || {};
    var gevonden = (X.sterrenbeelden ? X.sterrenbeelden() : []);
    // Nachtelijke achtergrond
    var bg = s.createLinearGradient(0, 0, 0, DH);
    bg.addColorStop(0, "#0b1533"); bg.addColorStop(1, "#20304f");
    s.fillStyle = bg; s.fillRect(0, 0, DB, DH);
    // losse sterretjes op de achtergrond
    s.fillStyle = "rgba(255,255,255,0.5)";
    for (var zt = 0; zt < 40; zt++) {
      s.globalAlpha = 0.3 + (zt % 3) * 0.2;
      s.beginPath(); s.arc((zt * 89 % Math.max(1, DB)), (zt * 61 % Math.max(1, Math.round(DH * 0.9))), 1, 0, 7); s.fill();
    }
    s.globalAlpha = 1;
    tekstPassend("Sterrenhemel", DB / 2, Math.round(DH * 0.075), Math.min(26, DH * 0.038), "#eef3ff", 800, DB - 20);
    tekstPassend(gevonden.length + " van 8 sterrenbeelden gevonden", DB / 2,
      Math.round(DH * 0.075) + Math.max(20, Math.round(DH * 0.030)), 12, "rgba(200,215,245,0.9)", 600, DB - 20);
    knopVlak(terugKnop(), "rgba(255,255,255,0.16)", "#eef3ff", "< terug");
    var vakken = sterrenVakken();
    for (var i = 0; i < vakken.length; i++) tekenSterrenVak(vakken[i]);
    // informatieband onderaan
    var bandY = DH - 58;
    var info = "";
    if (T.sterToon) {
      var b = sterrenLijst().filter(function (x) { return x.naam === T.sterToon; })[0];
      if (b) info = b.uitleg;
    } else if (T.sterActief) {
      info = T.sterActief + ": " + (T.sterVoortgang[T.sterActief] | 0) + " sterren aangeraakt. Raak de sterren in de vorm van het beeld aan.";
    } else {
      info = AANRAAK ? "tik de sterren van een beeld in de juiste vorm aan"
        : "pijltjes kiezen, Enter kiest; raak de sterren in de vorm aan";
    }
    var regels = wikkelRegels(info, 12, 600, DB - 32).regels;
    for (var r = 0; r < regels.length; r++) {
      tekstPassend(regels[r], DB / 2, bandY + r * 15, 12, "rgba(214,226,250,0.95)", 600, DB - 32);
    }
  }
  // Raak een ster aan: volg de sterren van dat beeld in de juiste volgorde.
  function sterTik(p) {
    var vakken = sterrenVakken();
    var gevonden = (window.TammiExtra && window.TammiExtra.sterrenbeelden) ? window.TammiExtra.sterrenbeelden() : [];
    for (var vi = 0; vi < vakken.length; vi++) {
      var cel = vakken[vi];
      for (var si = 0; si < cel.beeld.sterren.length; si++) {
        var sp = sterPlek(cel, si);
        if (afstand(p.x, p.y, sp.x, sp.y) < 18) {
          var naam = cel.beeld.naam;
          if (gevonden.indexOf(naam) >= 0) { T.sterToon = naam; T.sterActief = null; klinkt("tik"); return; }
          var verwacht = (cel.beeld.volgorde || [])[(T.sterVoortgang[naam] | 0)];
          if (T.sterActief && T.sterActief !== naam) T.sterVoortgang[T.sterActief] = 0;
          T.sterActief = naam;
          if (si === verwacht) {
            T.sterVoortgang[naam] = (T.sterVoortgang[naam] | 0) + 1;
            klinkt("tik");
            if (T.sterVoortgang[naam] >= (cel.beeld.volgorde || []).length) {
              if (window.TammiExtra && window.TammiExtra.voegSterrenbeeldToe) window.TammiExtra.voegSterrenbeeldToe(naam);
              T.sterToon = naam; T.sterActief = null;
              klinkt("vondst");
              meldKort("Sterrenbeeld gevonden: " + naam + "!");
            }
          } else {
            T.sterVoortgang[naam] = 0;
            klinkt("tik");
          }
          return;
        }
      }
    }
  }

  // --- de boswinkel: seizoensaanbod, dagaanbieding en bijzonderheden ---
  function boswinkelRijen() {
    var marge = Math.max(12, Math.round(DB * 0.035));
    var top = Math.max(rasterBoven() + 6, terugKnop().y + terugKnop().h + 6);
    var onder = DH - 22;
    var gat = 8;
    var n = 5;
    var h = (onder - top - (n - 1) * gat) / n;
    var uit = [];
    var X = window.TammiExtra || {};
    var dag = (WINKEL && WINKEL.dagAanbieding) ? WINKEL.dagAanbieding(dagNummerNu()) : null;
    var seiz = (WINKEL && WINKEL.seizoenSpulVoor) ? WINKEL.seizoenSpulVoor(seizoenVan()) : null;
    var bijz = (WINKEL && WINKEL.BIJZONDERHEDEN) ? WINKEL.BIJZONDERHEDEN : [];
    function rij(i, soort, item) {
      return { soort: soort, item: item, i: i, x: marge, y: top + i * (h + gat), b: DB - 2 * marge, h: h };
    }
    uit.push(rij(0, "dag", dag));
    uit.push(rij(1, "seizoen", seiz));
    for (var b = 0; b < 3; b++) uit.push(rij(2 + b, "bijzonder", bijz[b] || null));
    return uit;
  }
  function tekenBoswinkel() {
    var X = window.TammiExtra || {};
    menuKop("Boswinkel", muntenVan() + " munten te besteden", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    var rijen = boswinkelRijen();
    for (var i = 0; i < rijen.length; i++) {
      var r = rijen[i], item = r.item;
      var label, prijsTekst, uitleg, actiefKleur = "rgba(246,248,242,0.9)", randKleur = "rgba(52,90,44,0.45)";
      if (r.soort === "dag") {
        if (item) {
          var deal = item;
          var heeftDeal = (deal.soort === "vacht")
            ? (vachtLijst().indexOf(deal.naam) >= 0)
            : (voorraadVan()[deal.naam] | 0) > 0;
          label = "Dagaanbieding: " + deal.titel;
          prijsTekst = heeftDeal ? "in bezit" : (deal.kortingPrijs + " munten");
          uitleg = heeftDeal ? "vandaag " + deal.procent + "% korting (al van jou)"
            : ("nu " + deal.kortingPrijs + " munten, was " + deal.prijs + " (" + deal.procent + "% eraf, tot middernacht)");
          actiefKleur = "rgba(255,246,224,0.95)"; randKleur = "#e9a93c";
        } else { label = "Dagaanbieding"; uitleg = "vandaag geen aanbieding"; prijsTekst = ""; }
      } else if (r.soort === "seizoen") {
        if (item) {
          var bezitS = heeftSeizoensspul(item.naam);
          label = item.titel + " (" + item.seizoen + ")";
          prijsTekst = bezitS ? "in bezit" : (item.prijs + " munten");
          uitleg = bezitS ? item.uitleg : (item.uitleg + " - alleen in de " + item.seizoen + " te koop");
          randKleur = "rgba(52,90,44,0.45)";
        } else { label = "Seizoensaanbod"; uitleg = "dit seizoen is er niets"; prijsTekst = ""; }
      } else {
        if (item) {
          var bezitB = heeftBijzonderheid(item.naam);
          var vrij = (WINKEL && WINKEL.eisVoldaan) ? WINKEL.eisVoldaan(item.eis, (VOORTGANG && VOORTGANG.stand ? VOORTGANG.stand() : {})) : false;
          label = item.titel;
          prijsTekst = bezitB ? "in bezit" : (vrij ? (item.prijs + " munten") : "nog niet vrij");
          uitleg = bezitB ? item.uitleg
            : (vrij ? item.uitleg : ("Bijzonderheid. Vereist: " + (WINKEL.eisTekst ? WINKEL.eisTekst(item.eis, (VOORTGANG && VOORTGANG.stand ? VOORTGANG.stand() : {})) : "een prestatie") + "."));
          randKleur = bezitB ? "rgba(52,90,44,0.5)" : (vrij ? "rgba(52,90,44,0.45)" : "rgba(120,128,116,0.4)");
          if (!bezitB && !vrij) actiefKleur = "rgba(226,226,220,0.72)";
        } else { label = "Bijzonderheid"; uitleg = ""; prijsTekst = ""; }
      }
      tegelVlak(r, actiefKleur, randKleur);
      tekstLinksPassend(label, r.x + 12, r.y + r.h * 0.34, Math.min(14, Math.max(10, r.h * 0.26)), "#20401f", 700, r.b * 0.56);
      if (prijsTekst) tekstRechtsPassend(prijsTekst, r.x + r.b - 12, r.y + r.h * 0.34,
        Math.min(14, Math.max(10, r.h * 0.24)), "#2e6b2a", 700, r.b * 0.40);
      var uRegels = wikkelRegels(uitleg, Math.min(11, Math.max(9, r.h * 0.18)), 500, r.b - 24).regels.slice(0, 2);
      for (var ur = 0; ur < uRegels.length; ur++) {
        tekstLinksPassend(uRegels[ur], r.x + 12, r.y + r.h * 0.64 + ur * (r.h * 0.22),
          Math.min(11, Math.max(9, r.h * 0.18)), "#5a7755", 500, r.b - 24);
      }
    }
    tekstPassend(AANRAAK ? "tik om te kopen" : "Escape gaat terug", DB / 2, DH - 10, 12, "#3c5a37", 500, DB - 16);
  }
  function winkelTik(p) {
    var rijen = boswinkelRijen();
    for (var i = 0; i < rijen.length; i++) {
      var r = rijen[i];
      if (!inTegel(r, p) || !r.item) continue;
      var item = r.item;
      if (r.soort === "dag") {
        if (item.soort === "vacht") {
          if (vachtLijst().indexOf(item.naam) >= 0) { meldKort("Die vacht heb je al."); klinkt("tik"); return; }
          klinkt((VOORTGANG && VOORTGANG.koopVacht && VOORTGANG.koopVacht(item.naam, item.procent)) ? "vondst" : "tik");
        } else {
          klinkt((VOORTGANG && VOORTGANG.koopSpul && VOORTGANG.koopSpul(item.naam, item.procent)) ? "vondst" : "tik");
        }
        return;
      }
      if (r.soort === "seizoen") {
        if (heeftSeizoensspul(item.naam)) { meldKort("Die heb je al."); klinkt("tik"); return; }
        if (item.seizoen !== seizoenVan()) { meldKort(item.titel + " is alleen in de " + item.seizoen + " te koop."); klinkt("tik"); return; }
        klinkt((VOORTGANG && VOORTGANG.koopSeizoensspul && VOORTGANG.koopSeizoensspul(item.naam)) ? "vondst" : "tik");
        return;
      }
      if (r.soort === "bijzonder") {
        if (heeftBijzonderheid(item.naam)) { meldKort("Die heb je al."); klinkt("tik"); return; }
        var stand2 = (VOORTGANG && VOORTGANG.stand) ? VOORTGANG.stand() : {};
        if (!(WINKEL && WINKEL.eisVoldaan && WINKEL.eisVoldaan(item.eis, stand2))) {
          meldKort("Nog niet vrij: " + (WINKEL.eisTekst ? WINKEL.eisTekst(item.eis, stand2) : "haal meer missies."));
          klinkt("tik"); return;
        }
        klinkt((VOORTGANG && VOORTGANG.koopBijzonderheid && VOORTGANG.koopBijzonderheid(item.naam, stand2)) ? "vondst" : "tik");
        return;
      }
    }
  }

  // ---------------------------------------------------------------- tekenIntro (tussenfilmpje)
  function tekenIntro() {
    if (!T.intro) return;
    var hs = T.intro.hs;
    menuAchtergrond(hs);
    // Volle achtergrond met sfeeroverlay
    s.fillStyle = "rgba(10,24,10,0.45)"; s.fillRect(0, 0, DB, DH);
    // Hoofdstuknummer en naam
    tekst("Hoofdstuk " + (hs + 1), DB / 2, DH * 0.22, 16, "rgba(255,255,255,0.75)", 600, "center");
    var hoofdstukNaam = (typeof HOOFDSTUKKEN !== "undefined") ? (HOOFDSTUKKEN[hs] || "") : "";
    tekstPassend(hoofdstukNaam, DB / 2, DH * 0.34, Math.min(34, DH * 0.05), "#f2f6ea", 800, DB - 36);
    // Intro-zin
    var introZin = INTRO_ZINNEN[Math.min(hs, INTRO_ZINNEN.length - 1)] || "";
    // Decoratieve lijn
    s.strokeStyle = "rgba(255,255,255,0.35)"; s.lineWidth = 1.5;
    s.beginPath(); s.moveTo(DB * 0.15, DH * 0.45); s.lineTo(DB * 0.85, DH * 0.45); s.stroke();
    tekstPassend(introZin, DB / 2, DH * 0.60, 14, "rgba(255,255,255,0.90)", 500, DB - 48);
    // De sfeer van dit hoofdstuk: naam én wat je hoort, zodat het meteen duidelijk is
    // dat elk hoofdstuk anders klinkt.
    var sfeerI = sfeerVan(hs);
    tekstPassend("Sfeer: " + sfeerI.naam, DB / 2, DH * 0.72, 13, "#ffe9a8", 700, DB - 40);
    var geluidI = sfeerGeluid(sfeerI);
    if (geluidI) tekstPassend(geluidI, DB / 2, DH * 0.72 + 16, 11, "rgba(255,255,255,0.8)", 500, DB - 40);
    // Tik-hint onderaan
    s.fillStyle = "rgba(255,255,255,0.25)";
    rond(DB / 2, DH * 0.85, 80, 16, 14); s.fill();
    tekstPassend(AANRAAK ? "Tik om te beginnen" : "Druk op Enter om te beginnen",
      DB / 2, DH * 0.85 + 5, 13, "#fff", 600, DB - 36);
  }

  function tekenGehaald() {
    // Het einde-van-een-hoofdstuk-scherm komt in plaats van het gewone gehaald-scherm.
    if (T.hoofdstukEinde) { tekenHoofdstukEinde(); return; }
    s.fillStyle = "rgba(14,26,14,0.55)"; s.fillRect(0, 0, DB, DH);
    s.fillStyle = "#f2f6ea";
    // Het vak is ruim genoeg voor alle regels én de knop eronder; anders valt de
    // laatste regel (munten, medaille of het weetje) buiten het vak of achter de knop.
    var vakBreed = Math.min(150, DB / 2 - 16);
    rond(DB / 2, DH / 2 - 6, vakBreed, 156, 16); s.fill();
    var laatste = T.mi >= MISSIES.length - 1;
    tekst(T.eindbaasWin ? "Eindbaas verslagen!" : (laatste ? "Alle missies gehaald!" : "Missie gehaald!"), DB / 2, DH / 2 - 132, 28, "#20401f", 800, "center");
    // de sterren voor deze missie
    var sterren = sterrenVoor(MISSIES[T.mi], T.tijd);
    if (sterren > 0) tekenSterren(DB / 2, DH / 2 - 98, sterren, 13);
    tekstPassend("Schatten " + T.gedaan + " / " + MISSIES[T.mi].schatten + "   .   Punten " + T.score,
      DB / 2, DH / 2 - 68, 17, "#3c5a37", 600, vakBreed * 2 - 20);
    var beste = Math.max(besteScoreVan(T.mi), T.score);
    if (beste > 0) tekstPassend("Beste score voor deze missie: " + beste, DB / 2, DH / 2 - 44, 12, "#5a7755", 600, vakBreed * 2 - 20);
    // De regels onder elkaar: tijd, munten, dan wat er bijzonders gebeurde. Ze
    // schuiven mee zodat er nooit iets over elkaar heen valt.
    var regelY = DH / 2 - 22;
    if (T.tijdsBonus && T.tijdsBonus > 0) { tekst("Tijdsbonus +" + T.tijdsBonus, DB / 2, regelY, 14, "#a8761c", 800, "center"); regelY += 21; }
    if (T.verdient > 0) { tekst("+" + T.verdient + " munten", DB / 2, regelY, 14, "#a8761c", 800, "center"); regelY += 21; }
    // Wat er deze missie bijzonders gebeurde: een record, de reeks, een medaille.
    var nieuw = (T.nieuweMedailles || []).slice(0, 2);
    var extra = [];
    if (T.record) extra.push("nieuw record");
    if (T.reeks && T.reeks.verlengd) extra.push("reeks " + T.reeks.reeks + " dagen");
    if (T.reeks && T.reeks.vacht) extra.push("sterrenvacht verdiend");
    for (var nm = 0; nm < nieuw.length; nm++) extra.push("medaille: " + nieuw[nm].titel);
    if (extra.length) {
      tekstPassend(extra.join("  .  "), DB / 2, regelY, 12, "#8a6a12", 700, 240);
      regelY += 18;
    }

    var dialoog = T.dialoogActief && T.dialoogKeuze === null;

    // 2. Weetje kaartje: willekeurig bosfeitje na elke missie. Niet tijdens de
    // dialoogkeuze: dan is er geen ruimte en vraagt de keuze alle aandacht.
    if (!dialoog && window.TammiExtra && window.TammiExtra.WEETJES && window.TammiExtra.WEETJES.length > 0) {
      var weetjeLijst = window.TammiExtra.WEETJES;
      var weetjeTekst = weetjeLijst[T.mi % weetjeLijst.length];
      // Het kaartje zakt mee als er al veel regels boven staan, zodat het de
      // munten- of medaillerregel nooit overlapt.
      var wY = Math.max(DH / 2 + 48, regelY + 22);
      var wBreed = vakBreed - 12;
      // Het weetje is een lange zin: die past niet op één regel bij 9 punten
      // (kleiner krimpen kan niet). Daarom wordt het kaartje om de regelwrapping
      // heen gerekend en de tekst over meerdere regels gezet.
      var wTekst = "Wist je dat: " + weetjeTekst;
      var wBinnen = wBreed * 2 - 24;
      var wregels = wikkelRegels(wTekst, 9, 500, wBinnen).regels;
      var wRegelH = 12;
      var wHoog = Math.max(20, wregels.length * wRegelH + 8);
      var wMidden = wY + (wHoog - 20) / 2;
      s.fillStyle = "rgba(240,248,232,0.95)";
      rond(DB / 2, wMidden, wBreed, wHoog / 2, 10); s.fill();
      s.strokeStyle = "rgba(52,90,44,0.3)"; s.lineWidth = 1;
      rond(DB / 2, wMidden, wBreed, wHoog / 2, 10); s.stroke();
      s.textAlign = "center"; s.textBaseline = "alphabetic";
      s.font = "500 9px system-ui, Segoe UI, Roboto, sans-serif";
      for (var wi = 0; wi < wregels.length; wi++) {
        s.fillStyle = "#3c5a37";
        s.fillText(wregels[wi], DB / 2, wMidden - wHoog / 2 + 14 + wi * wRegelH);
      }
    }

    // 4. Oorkonde popup (als hoofdstuk voltooid) — boven het vak, zodat hij niets dekt
    if (T.oorkonde) {
      var oY = DH / 2 - 178;
      s.fillStyle = "rgba(233,169,60,0.95)";
      rond(DB / 2, oY, 140, 30, 14); s.fill();
      s.strokeStyle = "#a8761a"; s.lineWidth = 2;
      rond(DB / 2, oY, 140, 30, 14); s.stroke();
      tekst("Oorkonde!", DB / 2, oY - 14, 16, "#2a2119", 800, "center");
      tekstPassend("Hoofdstuk " + T.oorkonde.naam + " voltooid!", DB / 2, oY + 4, 11, "#2a2119", 700, 264);
    }

    // 6. Dialoogkeuze (bij elke 50e missie)
    if (dialoog) {
      var ds = dialoogKnopSnel(), dv = dialoogKnopVerken();
      tekst("Maak een keuze:", DB / 2, DH / 2 + 44, 12, "#3c5a37", 600, "center");
      s.fillStyle = "#2e6b2a";
      rond(ds.x, ds.y, ds.b / 2, ds.h / 2, 12); s.fill();
      tekstPassend("Snel verder  +5 munten", ds.x, ds.y + 5, 14, "#fff", 700, ds.b - 20);
      s.fillStyle = "#4a6e28";
      rond(dv.x, dv.y, dv.b / 2, dv.h / 2, 12); s.fill();
      tekstPassend("Verken het bos  +1 ster", dv.x, dv.y + 5, 14, "#fff", 700, dv.b - 20);
    } else {
      s.fillStyle = "#2e6b2a";
      rond(DB / 2, DH / 2 + 108, 140, 24, 13); s.fill();
      tekst(T.eindbaasWin ? "Terug naar het menu" : (laatste ? "Afronden" : "Volgende missie"), DB / 2, DH / 2 + 116, 18, "#fff", 700, "center");
    }

    // 3. Geheime brief popup (bovenop de rest)
    if (T.briefPopup) {
      s.fillStyle = "rgba(10,18,10,0.65)"; s.fillRect(0, 0, DB, DH);
      // Ook hier het kaartje om de tekst heen, zodat een lange brief past.
      var bB = Math.min(DB - 32, 340);
      var bw = wikkelRegels(T.briefPopup.tekst || "", 12, 500, bB - 44);
      var bRegelH = Math.max(15, Math.round(bw.maat * 1.42));
      var bH = Math.min(54 + bw.regels.length * bRegelH + 58, DH - 48);
      var bTop = (DH - bH) / 2;
      s.fillStyle = "#f2efe0";
      rond(DB / 2, DH / 2, bB / 2, bH / 2, 18); s.fill();
      s.strokeStyle = "#8a6a12"; s.lineWidth = 2.5;
      rond(DB / 2, DH / 2, bB / 2, bH / 2, 18); s.stroke();
      tekstPassend("Geheime brief!", DB / 2, bTop + 30, 17, "#6a4a12", 800, bB - 24);
      s.textAlign = "center"; s.textBaseline = "alphabetic";
      s.font = "500 " + bw.maat + "px system-ui, Segoe UI, Roboto, sans-serif";
      for (var br = 0; br < bw.regels.length; br++) {
        s.fillStyle = "#20401f";
        s.fillText(bw.regels[br], DB / 2, bTop + 68 + br * bRegelH);
      }
      var sbY = bTop + bH - 30;
      s.fillStyle = "rgba(52,90,44,0.15)";
      rond(DB / 2, sbY, Math.min(90, bB / 2 - 30), 16, 12); s.fill();
      tekst("Sluiten", DB / 2, sbY + 6, 13, "#2e6b2a", 700, "center");
    }

    // 5. Verhaal- en keuzepopups (bovenop de rest, net als de geheime brief).
    if (!T.briefPopup && T.verhaalWacht && T.verhaalWacht.length) tekenVerhaalPopup(T.verhaalWacht[0]);

    // 6. Reekstrofee bij een mijlpaal in de dagreeks (bovenop alles).
    if (T.reeksTrofee > 0) tekenReeksTrofee();
  }

  // Een verhaal- of keuzepopup. Een droom heeft een eigen sfeer (paarse lucht);
  // een gewone scene gebruikt de kleur van het seizoen van dit moment.
  //
  // Het kaartje wordt om de tekst heen gerekend: eerst wordt bepaald in hoeveel
  // regels de tekst past, daarna volgt de hoogte van het kaartje. Zo kan een lange
  // scene nooit meer van het scherm lopen of achter het kaartje verdwijnen.
  function tekenVerhaalPopup(pop) {
    if (!pop) return;
    var droom = pop.soort === "droom";
    var seizoen = pop.seizoen || ((window.TammiExtra && window.TammiExtra.seizoenNu) ? window.TammiExtra.seizoenNu() : "lente");
    var kleur = (window.TammiExtra && window.TammiExtra.SEIZOEN_KLEUR && window.TammiExtra.SEIZOEN_KLEUR[seizoen]) || "#6aa32e";
    var tweedeling = pop.soort === "tweedeling";

    if (droom) {
      // Paarse lucht met zachte gloed en zwevende sterretjes.
      var dl = s.createLinearGradient(0, 0, 0, DH);
      dl.addColorStop(0, "#2a1c4d"); dl.addColorStop(1, "#4a2c6e");
      s.fillStyle = dl; s.fillRect(0, 0, DB, DH);
      s.fillStyle = "rgba(255,240,200,0.85)";
      var t0 = (performance.now ? performance.now() : Date.now()) / 1000;
      for (var k = 0; k < 26; k++) {
        var stx = ((k * 131) % DB), sty = 40 + ((k * 197) % Math.max(60, DH - 120));
        var tw = 0.6 + 0.4 * Math.abs(Math.sin(t0 + k));
        s.globalAlpha = 0.5 * tw;
        s.beginPath(); s.arc(stx, sty, 1.6 + (k % 3) * 0.5, 0, 7); s.fill();
      }
      s.globalAlpha = 1;
    } else {
      s.fillStyle = "rgba(10,18,10,0.65)"; s.fillRect(0, 0, DB, DH);
    }

    // Kaartformaat uit de tekst (dezelfde berekening als bij het tikken).
    var k = verhaalKaart(pop);
    var kaartB = k.kaartB, kaartH = k.kaartH, topY = k.topY, w = k.w, regelH = k.regelH, kopH = k.kopH;

    s.fillStyle = droom ? "rgba(255,255,255,0.10)" : "#f2efe0";
    rond(DB / 2, DH / 2, kaartB / 2, kaartH / 2, 18); s.fill();
    s.strokeStyle = kleur; s.lineWidth = 3;
    rond(DB / 2, DH / 2, kaartB / 2, kaartH / 2, 18); s.stroke();

    tekstPassend(pop.titel || "Verhaal", DB / 2, topY + 28, 16, "#6a4a12", 800, kaartB - 24);
    // Seizoensregel: laat het seizoen zien in kleur en tekst.
    var seinZin = (window.TammiExtra && window.TammiExtra.SEIZOEN_ZIN && window.TammiExtra.SEIZOEN_ZIN[seizoen]) || "";
    if (seinZin) tekstPassend(seinZin, DB / 2, topY + 48, 11, kleur, 700, kaartB - 28);

    // De inhoud, netjes binnen het kaartje.
    s.textAlign = "center"; s.textBaseline = "alphabetic";
    s.font = (tweedeling ? 600 : 500) + " " + w.maat + "px system-ui, Segoe UI, Roboto, sans-serif";
    for (var r = 0; r < w.regels.length; r++) {
      s.fillStyle = "#20401f";
      s.fillText(w.regels[r], DB / 2, topY + kopH + 14 + r * regelH);
    }

    if (tweedeling) {
      var ka = tweedelingKnopA(k), kb = tweedelingKnopB(k);
      var oa = (pop.opties && pop.opties[0]) ? pop.opties[0].label : "Optie A";
      var ob = (pop.opties && pop.opties[1]) ? pop.opties[1].label : "Optie B";
      s.fillStyle = "#2e6b2a"; rond(ka.x, ka.y, ka.b / 2, ka.h / 2, 12); s.fill();
      tekstPassend(oa, ka.x, ka.y + 5, 14, "#fff", 700, ka.b - 20);
      s.fillStyle = "#4a6e28"; rond(kb.x, kb.y, kb.b / 2, kb.h / 2, 12); s.fill();
      tekstPassend(ob, kb.x, kb.y + 5, 14, "#fff", 700, kb.b - 20);
    } else {
      var knoppY = topY + kaartH - 32;
      s.fillStyle = "rgba(52,90,44,0.15)";
      rond(DB / 2, knoppY, Math.min(100, kaartB / 2 - 30), 16, 12); s.fill();
      tekst(pop.laatste ? "Sluiten" : "Volgende", DB / 2, knoppY + 6, 13, "#2e6b2a", 700, "center");
    }
  }
  // De reekstrofee: een gouden trofee met vonken, bij een mijlpaal in de dagreeks.
  function tekenReeksTrofee() {
    var p = T.reeksTrofee;
    tekst("Reeksmijlpaal!", DB / 2, DH / 2 - 78, 20, "#e9a93c", 800, "center");
    tekst(p + " dagen op rij", DB / 2, DH / 2 - 54, 15, "#fff6dc", 700, "center");
    var cx = DB / 2, cy = DH / 2 + 6, maat = 34;
    // De beker: bekerlijf, voet en twee oren, met paden getekend.
    s.fillStyle = "#e9c46a"; s.strokeStyle = "#a8761a"; s.lineWidth = 2;
    s.beginPath();
    s.moveTo(cx - maat * 0.6, cy - maat * 0.8);
    s.lineTo(cx + maat * 0.6, cy - maat * 0.8);
    s.lineTo(cx + maat * 0.34, cy + maat * 0.3);
    s.lineTo(cx - maat * 0.34, cy + maat * 0.3);
    s.closePath(); s.fill(); s.stroke();
    s.fillRect(cx - maat * 0.1, cy + maat * 0.3, maat * 0.2, maat * 0.4);
    s.fillRect(cx - maat * 0.5, cy + maat * 0.7, maat, maat * 0.18);
    s.beginPath(); s.arc(cx - maat * 0.66, cy - maat * 0.34, maat * 0.22, Math.PI * 0.5, Math.PI * 1.5); s.stroke();
    s.beginPath(); s.arc(cx + maat * 0.66, cy - maat * 0.34, maat * 0.22, Math.PI * 1.5, Math.PI * 0.5); s.stroke();
    // Vonken die rond de beker spatten.
    var tt = (performance.now ? performance.now() : Date.now()) / 900;
    for (var v = 0; v < 16; v++) {
      var hoek = v / 16 * Math.PI * 2 + tt;
      var rr = maat * (1.1 + 0.4 * Math.abs(Math.sin(tt * 2 + v)));
      s.fillStyle = v % 2 ? "#fff3b0" : "#ffd166";
      s.globalAlpha = 0.6 + 0.4 * Math.abs(Math.sin(tt + v));
      s.beginPath(); s.arc(cx + Math.cos(hoek) * rr, cy + Math.sin(hoek) * rr * 0.8, 2.2, 0, 7); s.fill();
    }
    s.globalAlpha = 1;
    s.fillStyle = "rgba(52,90,44,0.15)";
    rond(DB / 2, DH / 2 + 118, 110, 15, 12); s.fill();
    tekst(AANRAAK ? "tik om verder te gaan" : "Enter om verder te gaan", DB / 2, DH / 2 + 123, 12, "#2e6b2a", 700, "center");
  }
  // De kaart van een verhaal- of keuzepopup: dezelfde rekenregel voor het tekenen
  // en voor het tikken, zodat de knoppen precies onder de vinger liggen.
  function verhaalKaart(pop) {
    var tweedeling = pop.soort === "tweedeling";
    var kaartB = Math.min(DB - 32, 340);
    var inhoud = tweedeling ? (pop.vraag || "") : (pop.tekst || "");
    var w = wikkelRegels(inhoud, 12, tweedeling ? 600 : 500, kaartB - 44);
    var regelH = Math.max(15, Math.round(w.maat * 1.42));
    var kopH = 54;
    var voetH = tweedeling ? 104 : 58;
    var kaartH = Math.min(kopH + w.regels.length * regelH + voetH, DH - 48);
    return { kaartB: kaartB, kaartH: kaartH, topY: (DH - kaartH) / 2, w: w, regelH: regelH,
      kopH: kopH, tweedeling: tweedeling };
  }
  // Let op: inKnop rekent met het MIDDEN van de knop, dus x en y zijn het midden.
  function tweedelingKnopA(k) {
    var b = Math.min(240, DB - 80);
    return { x: DB / 2, y: k.topY + k.kaartH - 80, b: b, h: 32 };
  }
  function tweedelingKnopB(k) {
    var b = Math.min(240, DB - 80);
    return { x: DB / 2, y: k.topY + k.kaartH - 38, b: b, h: 32 };
  }
  function kiesTweedeling(pop, welke) {
    if (!window.TammiExtra || !window.TammiExtra.zetTweedeling) { klinkt("tik"); return; }
    var opt = pop.opties && pop.opties[welke];
    if (opt) window.TammiExtra.zetTweedeling(pop.moment, opt.sleutel);
    T.verhaalWacht.shift();
    klinkt("tik");
  }

  // Het einde-van-een-hoofdstuk-scherm: naam, sterren en een afsluitende zin.
  function tekenHoofdstukEinde() {
    var he = T.hoofdstukEinde;
    if (!he) return;
    s.fillStyle = "rgba(10,20,12,0.72)"; s.fillRect(0, 0, DB, DH);
    s.fillStyle = "#f3efe0";
    rond(DB / 2, DH / 2 - 6, Math.min(160, DB / 2 - 12), 156, 18); s.fill();
    s.strokeStyle = "#8a6a12"; s.lineWidth = 2.5;
    rond(DB / 2, DH / 2 - 6, Math.min(160, DB / 2 - 12), 156, 18); s.stroke();
    tekst("Hoofdstuk voltooid!", DB / 2, DH / 2 - 130, 22, "#6a4a12", 800, "center");
    tekstPassend(he.naam || "", DB / 2, DH / 2 - 100, 20, "#20401f", 800, 280);
    var rest = he.sterren;
    tekenSterren(DB / 2, DH / 2 - 58, Math.min(3, Math.ceil(rest / Math.max(1, he.max / 3))), 12);
    tekst(he.sterren + " van " + he.max + " sterren", DB / 2, DH / 2 - 32, 15, "#3c5a37", 600, "center");
    // De afsluitende zin, netjes binnen het vak.
    tekstPassend(he.zin || "", DB / 2, DH / 2 + 6, 13, "#20401f", 500, 276);
    s.fillStyle = "rgba(52,90,44,0.15)";
    rond(DB / 2, DH / 2 + 96, 120, 16, 12); s.fill();
    tekst("Volgende missie", DB / 2, DH / 2 + 102, 13, "#2e6b2a", 700, "center");
  }

  // De eigen kaart van Tammi's boom: groeit van kiemplant tot grote boom.
  function tekenBostboom(x, y, stadium) {
    var st = Math.max(0, Math.min(5, stadium | 0));
    s.fillStyle = "rgba(90,60,30,0.9)";
    if (st === 0) {
      // kiemplantje: twee kleine blaadjes
      s.fillStyle = "#6aa32e";
      s.beginPath(); s.ellipse ? s.ellipse(x - 4, y - 4, 4, 2.4, -0.6, 0, 7) : s.arc(x - 4, y - 4, 3, 0, 7); s.fill();
      s.beginPath(); s.ellipse ? s.ellipse(x + 4, y - 4, 4, 2.4, 0.6, 0, 7) : s.arc(x + 4, y - 4, 3, 0, 7); s.fill();
      s.fillStyle = "#5a7a3a"; s.fillRect(x - 1, y - 4, 2, 6);
      return;
    }
    // stam wordt hoger met elk stadium, kroon breder.
    var stamH = 6 + st * 4, kroonR = 5 + st * 4.4;
    s.fillStyle = "#7a5230";
    s.fillRect(x - st * 0.7 - 1, y - stamH, 2 + st * 1.4, stamH);
    s.fillStyle = st >= 5 ? "#3f7a2c" : "#5aa23a";
    s.beginPath(); s.arc(x, y - stamH - kroonR * 0.4, kroonR, 0, 7); s.fill();
    s.fillStyle = st >= 5 ? "#4c9038" : "#6ab644";
    s.beginPath(); s.arc(x - kroonR * 0.5, y - stamH - kroonR * 0.1, kroonR * 0.7, 0, 7); s.fill();
    s.beginPath(); s.arc(x + kroonR * 0.5, y - stamH - kroonR * 0.2, kroonR * 0.66, 0, 7); s.fill();
  }
  function datumKort(ms) {
    try {
      var d = new Date(ms);
      return d.getDate() + "-" + (d.getMonth() + 1) + "-" + d.getFullYear();
    } catch (e) { return "?"; }
  }
  // Het persoonlijke-recordenscherm.
  function tekenRecords() {
    menuKop("Persoonlijke records", "jouw beste prestaties", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    var R = (window.TammiExtra && window.TammiExtra.records) ? window.TammiExtra.records() : {};
    var st = VOORTGANG ? VOORTGANG.stand() : {};
    // Het beste hoofdstuk: het hoofdstuk met de meeste sterren (live berekend).
    var besteHs = -1, besteSterren = -1;
    if (VOORTGANG && VOORTGANG.sterrenVan) {
      for (var hs = 0; hs < HOOFDSTUKKEN.length; hs++) {
        var som = 0;
        for (var k = 0; k < PER_HOOFDSTUK; k++) som += VOORTGANG.sterrenVan(hs * PER_HOOFDSTUK + k) | 0;
        if (som > besteSterren) { besteSterren = som; besteHs = hs; }
      }
    }
    var regels = [
      ["Hoogste score", (R.hoogsteScore || 0) + (R.hoogsteMissie ? " (missie " + R.hoogsteMissie + ")" : "")],
      ["Snelste missie", R.snelsteSeconden ? (R.snelsteSeconden + " s (missie " + R.snelsteMissie + ")") : "-"],
      ["Meeste schatten", R.meesteSchatten ? (R.meesteSchatten + " (missie " + R.schattenMissie + ")") : "-"],
      ["Langste reeks", (st.besteReeks || 0) + " dagen"],
      ["Beste hoofdstuk", (besteHs >= 0 && besteSterren > 0) ? (HOOFDSTUKKEN[besteHs] + " (" + besteSterren + " sterren)") : "-"],
    ];
    var beginy = Math.round(DH * 0.28);
    var gapY = Math.min(44, Math.round((DH * 0.62) / regels.length));
    var linksX = Math.round(DB * 0.08), rechtsX = Math.round(DB * 0.92);
    for (var i = 0; i < regels.length; i++) {
      var ry = beginy + i * gapY;
      s.fillStyle = "rgba(255,255,255,0.72)";
      rond(DB / 2, ry, DB / 2 - 12, gapY / 2 - 1, 7); s.fill();
      tekst(regels[i][0], linksX, ry + 5, 13, "#20401f", 600);
      tekstPassend(regels[i][1], rechtsX, ry + 5, 13, "#2e6b2a", 700, DB * 0.5);
    }
    tekstPassend(AANRAAK ? "tik Terug om verder te spelen" : "Escape gaat terug",
      DB / 2, DH - 14, 12, "#3c5a37", 500, DB - 16);
  }
  function certificaatOpslaanKnop() {
    var b = Math.min(240, DB - 40);
    return { x: (DB - b) / 2, y: DH - 52, b: b, h: 34 };
  }
  function tekenCertificaat() {
    menuAchtergrond(T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    // Het certificaat zelf: een gouden kader met de tekst erin.
    s.fillStyle = "rgba(255,250,235,0.97)";
    rond(DB / 2, DH / 2 - 20, Math.min(DB / 2 - 18, 300) / 2, 118, 14); s.fill();
    s.strokeStyle = "#c9a13a"; s.lineWidth = 4;
    rond(DB / 2, DH / 2 - 20, Math.min(DB / 2 - 18, 300) / 2, 118, 14); s.stroke();
    s.strokeStyle = "rgba(201,161,58,0.5)"; s.lineWidth = 1.5;
    rond(DB / 2, DH / 2 - 20, Math.min(DB / 2 - 18, 300) / 2 - 6, 118 - 6, 12); s.stroke();
    var naamBos = (window.TammiInst && window.TammiInst.naamBos) ? window.TammiInst.naamBos() : "het bos";
    var st = VOORTGANG ? VOORTGANG.stand() : {};
    var totaal = MISSIES.length;
    tekst("Certificaat", DB / 2, DH / 2 - 118, 18, "#8a6a12", 800, "center");
    tekstPassend("Tammi en " + naamBos, DB / 2, DH / 2 - 76, 16, "#20401f", 800, Math.min(DB - 60, 300));
    tekstPassend("hebben alle " + totaal + " missies gehaald.", DB / 2, DH / 2 - 48, 14, "#3c5a37", 600, Math.min(DB - 60, 300));
    tekstPassend("Sterren: " + (st.sterren || 0) + " van " + (totaal * 3), DB / 2, DH / 2 - 18, 13, "#5a7755", 600, Math.min(DB - 60, 300));
    tekstPassend("Behaald op " + datumKort(Date.now()), DB / 2, DH / 2 + 24, 12, "#8a6a12", 600, Math.min(DB - 60, 300));
    // Kroontje als versiering
    tekenKroon(DB / 2, DH / 2 - 20, 12, "rgba(201,161,58,0.6)");
    var knop = certificaatOpslaanKnop();
    knopVlak(knop, "#2e6b2a", "#fff", "Opslaan als afbeelding");
    if (T.certBoodschap) tekstPassend(T.certBoodschap, DB / 2, DH / 2 + 92, 12, "#2e6b2a", 700, DB - 24);
    tekstPassend("De afbeelding komt in je downloads te staan.", DB / 2, DH - 16, 11, "#3c5a37", 500, DB - 16);
  }
  // Bewaart het certificaat als PNG via een download-link (a-tag met download).
  function bewaarCertificaat() {
    try {
      var url = doek.toDataURL("image/png");
      var a = document.createElement("a");
      a.href = url;
      a.download = "tammi-certificaat.png";
      document.body.appendChild(a);
      a.click();
      if (a.parentNode) a.parentNode.removeChild(a);
      T.certBoodschap = "Opgeslagen als tammi-certificaat.png";
      klinkt("vondst");
    } catch (e) {
      T.certBoodschap = "Opslaan lukte niet op dit toestel.";
      klinkt("tik");
    }
  }

  // ================================================================ ronde 4
  // Tammi's huis, de bos-tuin, de kleurplaten en de trofeeenkast.

  // ---------------------------------------------------------------- Tammi's huis
  // Het huis heeft plekken: een bed en een kast die er altijd staan, en zes
  // plekken die je met munten inricht. Elk plekje laat zien wat er staat.
  function thuisKnoppen() {
    var marge = 16, gat = 8, y = DH - 46, h = 32;
    var b = (DB - 2 * marge - gat) / 2;
    return {
      uitrusten: { x: marge, y: y, b: b, h: h },
      inrichten: { x: marge + b + gat, y: y, b: b, h: h }
    };
  }
  function thuisUitrustenKnop() { return thuisKnoppen().uitrusten; }
  function thuisInrichtenKnop() { return thuisKnoppen().inrichten; }
  function vindMeubel(naam) {
    var X = window.TammiExtra;
    if (!X || !X.HUIS_MEUBELS) return null;
    for (var i = 0; i < X.HUIS_MEUBELS.length; i++) if (X.HUIS_MEUBELS[i].naam === naam) return X.HUIS_MEUBELS[i];
    return null;
  }
  function naamVanHetBos() {
    try {
      if (window.TammiInst && window.TammiInst.naamBos) { var n = window.TammiInst.naamBos(); if (n) return n; }
    } catch (e) { /* niets */ }
    return "Tammi";
  }
  function huisKamerTop() { return Math.max(rasterBoven() + 4, terugKnop().y + terugKnop().h + 6); }
  function huisKamerOnder() { return Math.round(DH * 0.585); }
  // v5.1: de bovenrand van de kamer is de muur. Daar hangen het houten vachtrek en de
  // foto van je beste missie. De plekken (meubels) beginnen eronder.
  function thuisMuurOnder() {
    var top = huisKamerTop(), onder = huisKamerOnder();
    return top + Math.round((onder - top) * 0.32);
  }
  // De plekken in het huis als een raster van vier kolommen en twee rijen.
  function huisKamerTegels() {
    var top = thuisMuurOnder() + 6, onder = huisKamerOnder();
    var marge = 14, gat = 8, kol = 4, rij = 2;
    var bw = (DB - 2 * marge - (kol - 1) * gat) / kol;
    var bh = (onder - top - (rij - 1) * gat) / rij;
    var volgorde = ["bed", "kast", "raam", "kachel", "lamp", "poef", "deurmat", "prikbord"];
    var uit = [];
    for (var i = 0; i < volgorde.length; i++) {
      var kolom = i % kol, lijn = Math.floor(i / kol);
      uit.push({ naam: volgorde[i], x: marge + kolom * (bw + gat), y: top + lijn * (bh + gat),
        b: bw, h: bh, cx: marge + kolom * (bw + gat) + bw / 2, cy: top + lijn * (bh + gat) + bh / 2 });
    }
    return uit;
  }
  // ---------------------------------------------------------------- het gastenboek (v4.3)
  function gastenboekKaart() {
    var marge = 18;
    var b = DB - 2 * marge, h = Math.min(DH - 140, 400);
    return { x: marge, y: (DH - h) / 2, b: b, h: h };
  }
  function gastenboekSluitKnop() {
    var k = gastenboekKaart();
    return { x: k.x + 14, y: k.y + k.h - 44, b: Math.min(110, k.b - 28), h: 32 };
  }
  function gastenboekSchrijfKnop() {
    var k = gastenboekKaart();
    var b = Math.min(200, k.b - 28);
    return { x: k.x + k.b - 14 - b, y: k.y + k.h - 44, b: b, h: 32 };
  }
  function tekenGastenboek() {
    var k = gastenboekKaart();
    s.fillStyle = "rgba(14,20,12,0.55)"; s.fillRect(0, 0, DB, DH);
    s.fillStyle = "rgba(247,240,224,0.98)";
    rond(k.x + k.b / 2, k.y + k.h / 2, k.b / 2, k.h / 2, 14); s.fill();
    s.strokeStyle = "#b09a6a"; s.lineWidth = 2;
    rond(k.x + k.b / 2, k.y + k.h / 2, k.b / 2, k.h / 2, 14); s.stroke();
    var X = window.TammiExtra || {};
    var regels = X.gastenboek ? X.gastenboek() : [];
    tekstPassend("Gastenboek", k.x + k.b / 2, k.y + 30, 18, "#4a3418", 800, k.b - 24);
    tekstPassend(regels.length + (regels.length === 1 ? " regel" : " regels") + " in totaal",
      k.x + k.b / 2, k.y + 50, 12, "#7a5a10", 600, k.b - 24);
    var boven = k.y + 64, onder = gastenboekSluitKnop().y - 8;
    var maxN = Math.max(1, Math.floor((onder - boven) / 30));
    var toon = regels.slice(Math.max(0, regels.length - maxN));
    if (toon.length === 0) {
      tekstPassend("Nog geen regels. Schrijf de eerste!", k.x + k.b / 2, (boven + onder) / 2, 13, "#7a6a4a", 600, k.b - 30);
    }
    for (var i = 0; i < toon.length; i++) {
      var ry = boven + i * 30;
      var r = toon[i];
      var eigen = (window.TammiInst && window.TammiInst.naamTammi) ? (r.naam === window.TammiInst.naamTammi()) : false;
      tekstLinksPassend(r.naam + (eigen ? " (jij)" : "") + ":", k.x + 16, ry + 12, 11, eigen ? "#2e6b2a" : "#5a7755", 700, 90);
      var dat = X.dagTekst ? X.dagTekst(r.dag) : "";
      tekstRechtsPassend(dat, k.x + k.b - 14, ry + 12, 9, "#9a8a6a", 500, 80);
      tekstLinksPassend(r.tekst.slice(0, 44), k.x + 16, ry + 26, 12, "#3a2a12", 500, k.b - 30);
    }
    var vandaag = X.gastenboekVandaag ? X.gastenboekVandaag() : false;
    knopVlak(gastenboekSluitKnop(), "#8a5a34", "#fff", "Sluiten");
    knopVlak(gastenboekSchrijfKnop(), vandaag ? "rgba(200,210,190,0.9)" : "#2e6b2a",
      vandaag ? "#7a8a76" : "#fff", vandaag ? "Al geschreven" : "Schrijf een regel");
  }
  // ---------------------------------------------------------------- de herinneringen (v4.3)
  // Eén overzicht van alles wat blijft: je bomen in het bos, de plankjes bij de
  // oude eik, het standbeeld en het gastenboek.
  function tekenHerinneringen() {
    var X = window.TammiExtra || {};
    var bomen = X.bosbomen ? X.bosbomen() : [];
    var gb = X.gastenboek ? X.gastenboek() : [];
    var pl = X.plankjes ? X.plankjes() : [];
    var sd = X.standbeeld ? X.standbeeld() : null;
    var stappen = ["zaadje", "spruit", "plant", "boom", "grote boom"];
    menuKop("Herinneringen", "wat het bos onthoudt", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    var x = 16, b = DB - 32;
    var top = Math.max(rasterBoven(), terugKnop().y + terugKnop().h + 10, menuKopOnder() + 10);
    // Alle regels eerst op een rij: een kop (groot) of een regel (klein).
    var regels = [];
    regels.push({ kop: true, tekst: "Bomen die ik in het bos plantte (" + bomen.length + ")" });
    var toonBomen = bomen.slice(Math.max(0, bomen.length - 5));
    if (toonBomen.length === 0) regels.push({ tekst: "Nog geen. Plant een eikel in het bos met 'Plant hier'.", zwak: true });
    for (var i = 0; i < toonBomen.length; i++) {
      var bo = toonBomen[i];
      var stap = X.bosboomStap ? X.bosboomStap(bo, Date.now(), 0) : 0;
      regels.push({ tekst: "Missie " + (bo.mi + 1) + " · " + (stappen[stap] || "") + " · " + (X.dagTekst ? X.dagTekst(bo.dag) : "") });
    }
    regels.push({ kop: true, tekst: "Plankjes bij de oude eik (" + pl.length + ")" });
    if (pl.length === 0) regels.push({ tekst: "Nog geen. Haal honderd missies voor het eerste plankje.", zwak: true });
    for (var p2 = 0; p2 < Math.min(pl.length, 3); p2++) {
      regels.push({ tekst: pl[p2].naam + " · " + (X.dagTekst ? X.dagTekst(pl[p2].dag) : "") });
    }
    regels.push({ kop: true, tekst: "Standbeeld van Tammi" });
    regels.push({ tekst: sd ? ("staat er sinds " + (X.dagTekst ? X.dagTekst(sd.dag) : "")) : "nog niet (na 500 missies)", zwak: true });
    regels.push({ kop: true, tekst: "Gastenboek bij de hut (" + gb.length + ")" });
    var toonG = gb.slice(Math.max(0, gb.length - 3));
    if (toonG.length === 0) regels.push({ tekst: "Tik op de hut om een regel achter te laten.", zwak: true });
    for (var g = 0; g < toonG.length; g++) {
      regels.push({ tekst: toonG[g].naam.slice(0, 10) + ": " + toonG[g].tekst.slice(0, 40) });
    }
    // Alleen de regels die binnen het scherm passen tekenen.
    var maxY = DH - 12;
    var y = top;
    for (var r = 0; r < regels.length; r++) {
      var rg = regels[r];
      var maat = rg.kop ? 14 : 12;
      var stap2 = rg.kop ? 20 : 17;
      if (y + maat * 0.3 > maxY) break;
      tekstLinksPassend(rg.tekst, x, y, maat, rg.kop ? "#20401f" : (rg.zwak ? "#5a7755" : "#3c5a37"), rg.kop ? 800 : 500, b);
      y += stap2;
    }
  }
  // ================================================================ ronde 12 (v4.4)
  // Vijf overzichten die je verhaal vertellen: je tijdlijn, je mooiste momenten,
  // alle dieren, wat je nog mist en een brief aan je toekomstige zelf.

  // ---------------------------------------------------------------- de tijdlijn
  // Een klein teken per soort, helemaal met paden (geen emoji).
  function tekenTijdlijnIcoon(soort, x, y) {
    s.save(); s.translate(x, y);
    if (soort === "medaille") { s.fillStyle = "#d9b23c"; s.beginPath(); s.arc(0, 0, 5, 0, 7); s.fill(); s.fillStyle = "#b8891f"; s.beginPath(); s.arc(0, 0, 2.4, 0, 7); s.fill(); }
    else if (soort === "mijlpaal") { s.fillStyle = "#e0a83c"; sterVorm(0, 0, 5); s.fill(); }
    else if (soort === "plankje") { s.fillStyle = "#a9793f"; rond(0, 0, 5, 3, 1); s.fill(); }
    else if (soort === "boom") { s.fillStyle = "#5a4630"; s.fillRect(-0.8, -1, 1.6, 5); s.fillStyle = "#3f7a3a"; s.beginPath(); s.moveTo(0, -7); s.lineTo(5.5, 1); s.lineTo(-5.5, 1); s.closePath(); s.fill(); }
    else if (soort === "standbeeld") { s.fillStyle = "#9a9a9a"; s.fillRect(-2, -5, 4, 8); s.beginPath(); s.arc(0, -7, 2.6, 0, 7); s.fill(); }
    else if (soort === "gastenboek") { s.strokeStyle = "#7a6a4a"; s.lineWidth = 1.4; s.strokeRect(-5, -5, 10, 10); s.beginPath(); s.moveTo(-3, -1); s.lineTo(3, -1); s.moveTo(-3, 2); s.lineTo(3, 2); s.stroke(); }
    else if (soort === "tuin") { s.strokeStyle = "#3f7a3a"; s.lineWidth = 1.6; s.beginPath(); s.moveTo(0, 5); s.lineTo(0, -2); s.stroke(); s.beginPath(); s.moveTo(0, 0); s.quadraticCurveTo(5, -4, 6, -7); s.stroke(); s.beginPath(); s.moveTo(0, 2); s.quadraticCurveTo(-5, -1, -6, -4); s.stroke(); }
    else if (soort === "verzoek") { s.fillStyle = "#a9793f"; s.beginPath(); s.arc(-3, 0, 2, 0, 7); s.fill(); s.beginPath(); s.arc(3, 0, 2, 0, 7); s.fill(); s.beginPath(); s.arc(0, -3, 2, 0, 7); s.fill(); }
    else if (soort === "brief") { s.fillStyle = "#f4ecd2"; s.fillRect(-5, -4, 10, 8); s.strokeStyle = "#9a8a5a"; s.lineWidth = 1; s.strokeRect(-5, -4, 10, 8); s.beginPath(); s.moveTo(-5, -4); s.lineTo(0, 1); s.lineTo(5, -4); s.stroke(); }
    else { s.fillStyle = "#5a7755"; s.beginPath(); s.arc(0, 0, 4, 0, 7); s.fill(); }
    s.restore();
  }
  function tekenTijdlijn() {
    var X = window.TammiExtra || {};
    var med = (window.TammiVoortgang && window.TammiVoortgang.medailleLijst) ? window.TammiVoortgang.medailleLijst() : [];
    var lijst = X.tijdlijn ? X.tijdlijn({ medailles: med }) : [];
    menuKop("Tijdlijn", lijst.length ? (lijst.length + (lijst.length === 1 ? " gebeurtenis" : " gebeurtenissen")) : "nog niets gebeurd", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    var x = 16, b = DB - 32;
    var top = Math.max(rasterBoven(), terugKnop().y + terugKnop().h + 10, menuKopOnder() + 10);
    if (lijst.length === 0) {
      tekstGewikkeld("Nog niets gebeurd. Ga op missie en haal je eerste schat; dan begint hier je verhaal.",
        DB / 2, top + 30, 14, "#3c5a37", 600, b, 20);
      return;
    }
    var maxY = DH - 26, stap = 20, y = top, getoond = 0;
    for (var i = 0; i < lijst.length; i++) {
      if (y + 12 > maxY) break;
      tekenTijdlijnIcoon(lijst[i].soort, x + 5, y - 4);
      tekstLinksPassend(lijst[i].tekst + " · " + lijst[i].datumTekst, x + 20, y, 12, "#3c5a37", 500, b - 20);
      y += stap; getoond++;
    }
    if (getoond < lijst.length) {
      tekstPassend("nog " + (lijst.length - getoond) + " verder terug", DB / 2, DH - 12, 11, "#5a7755", 500, DB - 16);
    } else {
      tekstPassend(AANRAAK ? "nieuwste bovenaan · tik Terug" : "nieuwste bovenaan · Escape gaat terug", DB / 2, DH - 12, 11, "#5a7755", 500, DB - 16);
    }
  }

  // ---------------------------------------------------------------- je mooiste momenten
  function momentPaginas() {
    var X = window.TammiExtra || {};
    var m = X.momenten ? X.momenten(VOORTGANG ? VOORTGANG.stand() : {}, X.records ? X.records() : {}) : [];
    return m.length || 1;
  }
  function momentenLijst() {
    var X = window.TammiExtra || {};
    return X.momenten ? X.momenten(VOORTGANG ? VOORTGANG.stand() : {}, X.records ? X.records() : {}) : [];
  }
  function momentPaginaKnop(richting) {
    var y = DH - 46, h = 28, b = 90;
    var marge = 16;
    if (richting === "vorige") return { x: marge, y: y, b: b, h: h };
    return { x: DB - marge - b, y: y, b: b, h: h };
  }
  function tekenMomenten() {
    var lijst = momentenLijst();
    var pag = Math.max(0, Math.min(lijst.length - 1, T.momentPagina | 0));
    menuKop("Mijn mooiste momenten", (pag + 1) + " van " + lijst.length, T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    if (!lijst.length) { tekstGewikkeld("Er zijn nog geen momenten.", DB / 2, DH / 2, 14, "#3c5a37", 600, DB - 40, 20); return; }
    var m = lijst[pag];
    // Een bladzijde: een kaartje met titel, het getal, de datum en een zin.
    var kaart = { x: 18, y: Math.max(rasterBoven(), menuKopOnder() + 14), b: DB - 36, h: Math.min(DH - 130, 320) };
    s.fillStyle = "rgba(255,252,242,0.96)";
    rond(kaart.x + kaart.b / 2, kaart.y + kaart.h / 2, kaart.b / 2, kaart.h / 2, 14); s.fill();
    s.strokeStyle = "rgba(201,161,58,0.6)"; s.lineWidth = 2;
    rond(kaart.x + kaart.b / 2, kaart.y + kaart.h / 2, kaart.b / 2, kaart.h / 2, 14); s.stroke();
    var midX = kaart.x + kaart.b / 2;
    tekstPassend(m.titel, midX, kaart.y + 30, 17, "#8a6a12", 800, kaart.b - 24);
    if (m.waarde) {
      tekstPassend(m.waarde, midX, kaart.y + 72, 22, "#20401f", 800, kaart.b - 28);
      if (m.datum) tekstPassend("op " + m.datum, midX, kaart.y + 96, 12, "#8a6a12", 600, kaart.b - 24);
      else tekstPassend("datum niet bewaard", midX, kaart.y + 96, 11, "#9a8a6a", 500, kaart.b - 24);
      tekstGewikkeld(m.zin, midX, kaart.y + 132, 13, "#3c5a37", 500, kaart.b - 32, 19);
    } else {
      // Een lege bladzijde met een hint wat je moet doen.
      s.strokeStyle = "rgba(150,150,150,0.5)"; s.lineWidth = 1.4; s.setLineDash && s.setLineDash([5, 5]);
      rond(midX, kaart.y + 110, kaart.b / 2 - 18, 42, 8); s.stroke();
      s.setLineDash && s.setLineDash([]);
      tekstPassend("nog niet gebeurd", midX, kaart.y + 88, 14, "#9a8a6a", 700, kaart.b - 24);
      tekstGewikkeld(m.hint, midX, kaart.y + 140, 13, "#5a7755", 500, kaart.b - 32, 19);
    }
    // Bladzijdeknoppen.
    if (pag > 0) knopVlak(momentPaginaKnop("vorige"), "rgba(255,255,255,0.92)", "#2e6b2a", "< vorige");
    if (pag < lijst.length - 1) knopVlak(momentPaginaKnop("volgende"), "rgba(255,255,255,0.92)", "#2e6b2a", "volgende >");
    tekstPassend(AANRAAK ? "tik een pijltje om te bladeren" : "pijltjes bladeren, Escape gaat terug", DB / 2, DH - 12, 11, "#5a7755", 500, DB - 16);
  }

  // ---------------------------------------------------------------- alle dieren
  var DIEREN_PER_PAGINA = 4;
  function dierenLijst() {
    var X = window.TammiExtra || {};
    var st = VOORTGANG ? VOORTGANG.stand() : {};
    // De stand kent niet alle seinen; vul ze hier aan uit wat het spel al weet.
    var s = {
      aantal: st.aantal | 0, perHoofdstuk: st.perHoofdstuk || PER_HOOFDSTUK,
      missies: st.missies | 0, bazen: st.bazen | 0, eindbaas: !!st.eindbaas,
      hoofdstukken: HOOFDSTUKKEN.length,
      hs: Math.floor(hoogsteGehaald() / PER_HOOFDSTUK),
      vlinders: (X.vlinders ? X.vlinders().length : 0),
      wachter: (X.wachterLijnen ? Math.max(0, X.wachterLijnen().length - 2) : 0),
      vlek: !!((X.verzoekGedaan && X.verzoekGedaan("vlek-bessen")) ||
        (X.verhaalGezien && X.verhaalGezien("tammi.verhaal.pup", 0)))
    };
    return X.dieren ? X.dieren(s) : [];
  }
  function dierenPaginas() { return Math.max(1, Math.ceil(dierenLijst().length / DIEREN_PER_PAGINA)); }
  function dierenRijen() {
    var alle = dierenLijst();
    var pag = Math.max(0, Math.min(dierenPaginas() - 1, T.dierenPagina | 0));
    var deel = alle.slice(pag * DIEREN_PER_PAGINA, pag * DIEREN_PER_PAGINA + DIEREN_PER_PAGINA);
    var boven = Math.max(rasterBoven() + 6, terugKnop().y + terugKnop().h + 8);
    var onder = DH - 46;
    var marge = 12, tussen = 6;
    var h = Math.min(120, (onder - boven - (deel.length - 1) * tussen) / Math.max(1, deel.length));
    var uit = [];
    for (var i = 0; i < deel.length; i++) {
      uit.push({ x: marge, y: boven + i * (h + tussen), b: DB - 2 * marge, h: h, dier: deel[i], nr: pag * DIEREN_PER_PAGINA + i });
    }
    return uit;
  }
  function dierenPaginaKnoppen() {
    var y = DH - 46, h = 28, b = 96, marge = 14;
    return { vorige: { x: marge, y: y, b: b, h: h }, volgende: { x: DB - marge - b, y: y, b: b, h: h } };
  }
  function tekenDieren() {
    var alle = dierenLijst();
    var gezien = 0;
    for (var g = 0; g < alle.length; g++) if (alle[g].gezien) gezien++;
    menuKop("Dieren van het bos", gezien + " van " + alle.length + " gezien", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    var rijen = dierenRijen();
    for (var i = 0; i < rijen.length; i++) {
      var t = rijen[i], d = t.dier;
      tegelVlak(t, d.gezien ? "rgba(255,255,255,0.92)" : "rgba(232,232,226,0.9)",
        d.gezien ? "rgba(52,90,44,0.35)" : "rgba(120,120,110,0.3)");
      // Het portret links, de tekst rechts daarvan.
      tekenDierPortret(d, t.x + 30, t.y + t.h / 2, d.gezien);
      var tekstX = t.x + 54, tekstB = t.b - 62;
      var vrij = tekstB / 5.2;   // ongeveer het aantal tekens dat op één regel past
      tekstLinksPassend(d.gezien ? d.naam : "? ? ?", tekstX, t.y + t.h * 0.22,
        Math.min(16, Math.max(12, t.h * 0.20)), d.gezien ? "#20401f" : "#8a8a80", 800, tekstB);
      if (d.gezien) {
        tekstLinksPassend("hier: " + d.waar, tekstX, t.y + t.h * 0.42,
          Math.min(12, Math.max(9, t.h * 0.15)), "#5a7755", 500, tekstB);
        tekstLinksPassend(d.keer > 0 ? ("je zag hem " + d.keer + " keer") : "je zag hem in het bos",
          tekstX, t.y + t.h * 0.62, Math.min(12, Math.max(9, t.h * 0.15)), "#6a8a62", 500, tekstB);
        tekstLinksPassend(beperk(d.weetje, Math.round(vrij)), tekstX, t.y + t.h * 0.82,
          Math.min(11, Math.max(9, t.h * 0.14)), "#7a9a72", 500, tekstB);
      } else {
        tekstLinksPassend("Nog niet gezien.", tekstX, t.y + t.h * 0.46,
          Math.min(12, Math.max(9, t.h * 0.16)), "#7a7a70", 500, tekstB);
        tekstLinksPassend("Waar zou hij wonen?", tekstX, t.y + t.h * 0.70,
          Math.min(12, Math.max(9, t.h * 0.16)), "#8a8a80", 500, tekstB);
      }
    }
    if (dierenPaginas() > 1) {
      var k = dierenPaginaKnoppen();
      if ((T.dierenPagina | 0) > 0) knopVlak(k.vorige, "rgba(255,255,255,0.92)", "#2e6b2a", "< vorige");
      if ((T.dierenPagina | 0) < dierenPaginas() - 1) knopVlak(k.volgende, "rgba(255,255,255,0.92)", "#2e6b2a", "volgende >");
    }
    tekstPassend(AANRAAK ? "tik een dier aan voor zijn weetje" : "Escape gaat terug", DB / 2, DH - 10, 10, "#5a7755", 500, DB - 16);
  }
  // Kort een tekst in tot hij ongeveer op één regel past.
  function beperk(t, max) {
    var s2 = String(t || "");
    if (s2.length <= max) return s2;
    var knip = s2.slice(0, Math.max(1, max - 1));
    var sp = knip.lastIndexOf(" ");
    if (sp > max * 0.5) knip = knip.slice(0, sp);
    return knip + "…";
  }
  // Een klein portret van het dier met paden; gezien in kleur, anders vaag grijs.
  function tekenDierPortret(d, x, y, helder) {
    s.save(); s.translate(x, y);
    s.globalAlpha = helder ? 1 : 0.32;
    var vacht = helder ? "#b07a3c" : "#9a9a92";
    if (d.soort === "eekhoorn") { s.fillStyle = vacht; s.beginPath(); s.ellipse(0, 2, 10, 7, 0, 0, 7); s.fill(); s.beginPath(); s.arc(7, -6, 6, 0, 7); s.fill(); s.beginPath(); s.moveTo(6, -11); s.lineTo(9, -16); s.lineTo(12, -11); s.closePath(); s.fill(); s.beginPath(); s.arc(-9, 0, 5, 0, 7); s.fill(); }
    else if (d.soort === "wasbeer") { s.fillStyle = vacht; s.beginPath(); s.ellipse(0, 2, 11, 7, 0, 0, 7); s.fill(); s.beginPath(); s.arc(-7, -6, 6, 0, 7); s.fill(); s.fillStyle = helder ? "#333" : "#777"; s.beginPath(); s.ellipse(-9, -6, 3, 2, 0, 0, 7); s.fill(); s.beginPath(); s.ellipse(-4, -6, 3, 2, 0, 0, 7); s.fill(); }
    else if (d.soort === "uil") { s.fillStyle = vacht; s.beginPath(); s.ellipse(0, 2, 9, 11, 0, 0, 7); s.fill(); s.beginPath(); s.arc(0, -9, 8, 0, 7); s.fill(); s.fillStyle = helder ? "#ffcc55" : "#c9c9bf"; s.beginPath(); s.arc(-3, -9, 2.6, 0, 7); s.fill(); s.beginPath(); s.arc(3, -9, 2.6, 0, 7); s.fill(); }
    else if (d.soort === "wolf") { s.fillStyle = helder ? "#8a8f96" : "#9a9a92"; s.beginPath(); s.ellipse(0, 3, 12, 7, 0, 0, 7); s.fill(); s.beginPath(); s.arc(-9, -4, 6, 0, 7); s.fill(); s.beginPath(); s.moveTo(-13, -8); s.lineTo(-12, -14); s.lineTo(-8, -9); s.closePath(); s.fill(); s.beginPath(); s.moveTo(-6, -9); s.lineTo(-5, -15); s.lineTo(-2, -9); s.closePath(); s.fill(); }
    else if (d.soort === "das") { s.fillStyle = helder ? "#4a4640" : "#9a9a92"; s.beginPath(); s.ellipse(0, 2, 12, 7, 0, 0, 7); s.fill(); s.beginPath(); s.arc(-9, -3, 6, 0, 7); s.fill(); s.fillStyle = "#f2f2ee"; s.fillRect(-14, -6, 3, 6); s.fillRect(-7, -6, 3, 6); }
    else if (d.soort === "hondenjong") { s.fillStyle = vacht; s.beginPath(); s.ellipse(0, 3, 10, 6, 0, 0, 7); s.fill(); s.beginPath(); s.arc(7, -3, 6, 0, 7); s.fill(); s.beginPath(); s.moveTo(3, -8); s.lineTo(2, -13); s.lineTo(6, -8); s.closePath(); s.fill(); }
    else if (d.soort === "vlinder") { s.fillStyle = helder ? "#c06ab0" : "#aaa39a"; s.beginPath(); s.ellipse(-6, 0, 6, 8, -0.3, 0, 7); s.fill(); s.beginPath(); s.ellipse(6, 0, 6, 8, 0.3, 0, 7); s.fill(); s.strokeStyle = "#3a3a34"; s.lineWidth = 1.6; s.beginPath(); s.moveTo(0, -8); s.lineTo(0, 8); s.stroke(); }
    else if (d.soort === "vogel") { s.fillStyle = vacht; s.beginPath(); s.ellipse(0, 1, 8, 6, 0, 0, 7); s.fill(); s.beginPath(); s.arc(7, -3, 5, 0, 7); s.fill(); s.beginPath(); s.moveTo(9, -3); s.lineTo(13, -2); s.lineTo(9, -1); s.closePath(); s.fill(); }
    else if (d.soort === "kever") { s.fillStyle = helder ? "#3b2f1e" : "#8a8a82"; s.beginPath(); s.ellipse(0, 0, 6, 8, 0, 0, 7); s.fill(); s.beginPath(); s.arc(0, -9, 4, 0, 7); s.fill(); }
    // De vijf dieren met een eigen leven (v4.5).
    else if (d.soort === "haas") { s.fillStyle = helder ? "#bea983" : "#9a9a92"; s.beginPath(); s.ellipse(0, 3, 10, 7, 0, 0, 7); s.fill(); s.beginPath(); s.arc(7, -3, 6, 0, 7); s.fill(); s.beginPath(); s.ellipse(4, -10, 2.4, 6, -0.1, 0, 7); s.fill(); s.beginPath(); s.ellipse(8, -10, 2.4, 6, 0.2, 0, 7); s.fill(); }
    else if (d.soort === "specht") { s.fillStyle = helder ? "#2c2c30" : "#9a9a92"; s.beginPath(); s.ellipse(0, 2, 7, 10, 0, 0, 7); s.fill(); s.beginPath(); s.arc(3, -10, 5, 0, 7); s.fill(); s.fillStyle = helder ? "#c0392b" : "#b6b6ad"; s.beginPath(); s.arc(3, -13, 4, Math.PI, Math.PI * 2); s.fill(); }
    else if (d.soort === "vossenjong") { s.fillStyle = helder ? "#cf6f2c" : "#9a9a92"; s.beginPath(); s.ellipse(0, 3, 11, 7, 0, 0, 7); s.fill(); s.beginPath(); s.arc(8, -3, 6, 0, 7); s.fill(); s.beginPath(); s.moveTo(5, -8); s.lineTo(4, -14); s.lineTo(9, -9); s.closePath(); s.fill(); s.beginPath(); s.moveTo(10, -9); s.lineTo(11, -15); s.lineTo(14, -9); s.closePath(); s.fill(); }
    else if (d.soort === "reiger") { s.fillStyle = helder ? "#a7b2ba" : "#9a9a92"; s.beginPath(); s.ellipse(0, 5, 9, 6, 0, 0, 7); s.fill(); s.beginPath(); s.ellipse(3, -8, 5, 8, 0.2, 0, 7); s.fill(); s.beginPath(); s.arc(5, -15, 4, 0, 7); s.fill(); s.fillStyle = helder ? "#e0a83c" : "#b6b6ad"; s.beginPath(); s.moveTo(8, -15); s.lineTo(16, -14); s.lineTo(8, -13); s.closePath(); s.fill(); }
    else if (d.soort === "eend") { s.fillStyle = helder ? "#8a6b4a" : "#9a9a92"; s.beginPath(); s.ellipse(0, 3, 10, 7, 0, 0, 7); s.fill(); s.beginPath(); s.arc(7, -5, 5, 0, 7); s.fill(); s.fillStyle = helder ? "#3c5a3a" : "#8a8a82"; s.beginPath(); s.arc(7, -6, 4, 0, 7); s.fill(); s.fillStyle = helder ? "#e8a13c" : "#b6b6ad"; s.beginPath(); s.moveTo(11, -4); s.lineTo(16, -3); s.lineTo(11, -2); s.closePath(); s.fill(); }
    // v4.9: het eigen dier per seizoen.
    else if (d.soort === "lam") { s.fillStyle = helder ? "#f2efe6" : "#9a9a92"; s.beginPath(); s.ellipse(0, 3, 10, 7, 0, 0, 7); s.fill(); s.fillStyle = helder ? "#2c2620" : "#8a8a82"; s.beginPath(); s.arc(8, -3, 5, 0, 7); s.fill(); s.fillStyle = helder ? "#e8e4da" : "#b6b6ad"; s.beginPath(); s.ellipse(6, -8, 2, 3.4, -0.5, 0, 7); s.fill(); s.beginPath(); s.ellipse(11, -8, 2, 3.4, 0.5, 0, 7); s.fill(); }
    else if (d.soort === "libelle") { s.fillStyle = helder ? "rgba(190,225,235,0.75)" : "#b6b6ad"; s.beginPath(); s.ellipse(-6, -2, 5, 9, -0.3, 0, 7); s.fill(); s.beginPath(); s.ellipse(6, -2, 5, 9, 0.3, 0, 7); s.fill(); s.fillStyle = helder ? "#3a7a8a" : "#9a9a92"; s.beginPath(); s.ellipse(0, 0, 2.4, 10, 0, 0, 7); s.fill(); s.beginPath(); s.arc(0, -11, 3.4, 0, 7); s.fill(); }
    else if (d.soort === "egel") { s.fillStyle = helder ? "#7a5836" : "#9a9a92"; s.beginPath(); s.ellipse(0, 1, 11, 8, 0, 0, 7); s.fill(); s.strokeStyle = helder ? "#4a3620" : "#7a7a72"; s.lineWidth = 1.2; for (var egA = 0; egA < 7; egA++) { var ega = Math.PI + (egA / 6) * Math.PI; s.beginPath(); s.moveTo(Math.cos(ega) * 9, Math.sin(ega) * 6); s.lineTo(Math.cos(ega) * 13, Math.sin(ega) * 10); s.stroke(); } s.fillStyle = helder ? "#c9a878" : "#b6b6ad"; s.beginPath(); s.arc(9, 1, 3.4, 0, 7); s.fill(); }
    else if (d.soort === "roodborst") { s.fillStyle = helder ? "#8a6a44" : "#9a9a92"; s.beginPath(); s.ellipse(0, 2, 9, 7, 0, 0, 7); s.fill(); s.fillStyle = helder ? "#e0602c" : "#b6b6ad"; s.beginPath(); s.ellipse(2, 3, 5, 5, 0, 0, 7); s.fill(); s.fillStyle = helder ? "#5a4630" : "#8a8a82"; s.beginPath(); s.arc(5, -5, 5, 0, 7); s.fill(); s.fillStyle = helder ? "#e0a83c" : "#b6b6ad"; s.beginPath(); s.moveTo(9, -5); s.lineTo(13, -4); s.lineTo(9, -3); s.closePath(); s.fill(); }
    else { s.fillStyle = vacht; s.beginPath(); s.arc(0, 0, 8, 0, 7); s.fill(); s.beginPath(); s.arc(0, -10, 5, 0, 7); s.fill(); }
    s.globalAlpha = 1;
    s.restore();
  }

  // ---------------------------------------------------------------- wat mist er nog
  function watMistRijen() {
    var X = window.TammiExtra || {};
    var v = X.verzamelingen ? X.verzamelingen() : [];
    var boven = Math.max(rasterBoven() + 6, terugKnop().y + terugKnop().h + 8);
    var onder = DH - 26;
    var marge = 12, tussen = 6;
    var h = Math.min(64, (onder - boven - (v.length - 1) * tussen) / Math.max(1, v.length));
    var uit = [];
    for (var i = 0; i < v.length; i++) {
      uit.push({ x: marge, y: boven + i * (h + tussen), b: DB - 2 * marge, h: h, verz: v[i] });
    }
    return uit;
  }
  function tekenWatMist() {
    var X = window.TammiExtra || {};
    var tot = X.verzamelTotaal ? X.verzamelTotaal() : { heb: 0, totaal: 0 };
    menuKop("Wat mist er nog", "je hebt " + tot.heb + " van " + tot.totaal + " dingen", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    var rijen = watMistRijen();
    for (var i = 0; i < rijen.length; i++) {
      var t = rijen[i], v = t.verz;
      var klaar = v.heb >= v.totaal;
      tegelVlak(t, klaar ? "rgba(214,236,205,0.94)" : "rgba(255,255,255,0.92)",
        klaar ? "rgba(52,90,44,0.55)" : "rgba(52,90,44,0.25)");
      var maxB = t.b - 24, midX = t.x + t.b / 2;
      var titel = v.naam + " — " + v.heb + " van " + v.totaal;
      tekstPassend(titel, midX, t.y + t.h * 0.36, Math.min(14, Math.max(10, t.h * 0.26)),
        klaar ? "#2e6b2a" : "#20401f", 700, maxB);
      var mistTekst;
      if (klaar) mistTekst = "compleet — alle " + v.totaal + " gevonden";
      else if (v.mist && v.mist.length) {
        var paar = v.mist.slice(0, 2).join(", ");
        mistTekst = "nog te vinden: " + paar + (v.mist.length > 2 ? " en " + (v.mist.length - 2) + " meer" : "");
      } else mistTekst = "nog " + (v.totaal - v.heb) + " te vinden";
      mistTekst = beperk(mistTekst, Math.floor(maxB / 5.0));
      tekstPassend(mistTekst, midX, t.y + t.h * 0.72, Math.min(11, Math.max(9, t.h * 0.20)), "#5a7755", 500, maxB);
    }
    tekstPassend(AANRAAK ? "tik een verzameling aan om hem te openen" : "Escape gaat terug", DB / 2, DH - 12, 11, "#5a7755", 500, DB - 16);
  }

  // ---------------------------------------------------------------- een brief aan jezelf
  function briefRijen() {
    var X = window.TammiExtra || {};
    var br = X.brieven ? X.brieven() : [];
    var boven = Math.max(rasterBoven() + 6, terugKnop().y + terugKnop().h + 8);
    var onder = briefSchrijfKnop().y - 10;
    var marge = 12, tussen = 6, n = Math.max(1, br.length);
    var h = Math.min(54, (onder - boven - (n - 1) * tussen) / n);
    var uit = [];
    for (var i = 0; i < br.length; i++) {
      uit.push({ x: marge, y: boven + i * (h + tussen), b: DB - 2 * marge, h: h, brief: br[i], nr: i + 1 });
    }
    return uit;
  }
  function briefSchrijfKnop() {
    var b = Math.min(240, DB - 40);
    return { x: (DB - b) / 2, y: DH - 50, b: b, h: 34 };
  }
  function briefSluitKnop() {
    var k = briefKaart();
    return { x: k.x + k.b / 2 - 55, y: k.y + k.h - 42, b: 110, h: 30 };
  }
  function briefKaart() {
    var marge = 18;
    var b = DB - 2 * marge, h = Math.min(DH - 140, 380);
    return { x: marge, y: (DH - h) / 2, b: b, h: h };
  }
  function tekenBriefLees() {
    var X = window.TammiExtra || {};
    var br = X.brieven ? X.brieven() : [];
    var i = T.briefLees | 0;
    var k = briefKaart();
    s.fillStyle = "rgba(14,20,12,0.55)"; s.fillRect(0, 0, DB, DH);
    s.fillStyle = "rgba(255,252,242,0.98)";
    rond(k.x + k.b / 2, k.y + k.h / 2, k.b / 2, k.h / 2, 14); s.fill();
    s.strokeStyle = "#c9a13a"; s.lineWidth = 2;
    rond(k.x + k.b / 2, k.y + k.h / 2, k.b / 2, k.h / 2, 14); s.stroke();
    tekstPassend("Brief aan jezelf", k.x + k.b / 2, k.y + 30, 16, "#8a6a12", 800, k.b - 24);
    var brie = br[i];
    if (brie) {
      tekstPassend("geschreven " + (X.dagTekst ? X.dagTekst(brie.dag) : ""), k.x + k.b / 2, k.y + 52, 11, "#9a8a6a", 500, k.b - 24);
      tekstGewikkeld(brie.tekst, k.x + k.b / 2, k.y + 84, 14, "#3a2a12", 500, k.b - 40, 20);
    }
    knopVlak(briefSluitKnop(), "#8a5a34", "#fff", "Sluiten");
  }
  function tekenBrief() {
    var X = window.TammiExtra || {};
    var br = X.brieven ? X.brieven() : [];
    var geschreven = X.brievenGeschreven ? X.brievenGeschreven() : br.length;
    var gelezen = X.brievenGelezen ? X.brievenGelezen() : 0;
    menuKop("Brief aan jezelf", geschreven + " geschreven · " + gelezen + " gelezen", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    var rijen = briefRijen();
    if (br.length === 0) {
      var top = Math.max(rasterBoven(), menuKopOnder() + 14);
      tekstGewikkeld("Schrijf een brief aan je toekomstige zelf. Hij wordt bewaard en je mag hem pas na dertig dagen lezen.",
        DB / 2, top + 24, 14, "#3c5a37", 600, DB - 40, 20);
    }
    var nu = Date.now();
    for (var i = 0; i < rijen.length; i++) {
      var t = rijen[i], brie = t.brief;
      var leesbaar = X.briefLeesbaar ? X.briefLeesbaar(brie, nu) : false;
      tegelVlak(t, brie.gelezen ? "rgba(214,236,205,0.94)" : (leesbaar ? "rgba(255,248,224,0.96)" : "rgba(255,255,255,0.9)"),
        leesbaar ? "rgba(201,161,58,0.55)" : "rgba(52,90,44,0.25)");
      var maxB = t.b - 24, midX = t.x + t.b / 2;
      tekstPassend("Brief " + t.nr + " · " + (X.dagTekst ? X.dagTekst(brie.dag) : ""), midX, t.y + t.h * 0.36,
        Math.min(13, Math.max(10, t.h * 0.24)), "#20401f", 700, maxB);
      var regel;
      if (brie.gelezen) regel = "gelezen";
      else if (leesbaar) regel = "klaar om te lezen — tik om te openen";
      else { var dg = X.briefDagenTeGaan ? X.briefDagenTeGaan(brie, nu) : 0; regel = "nog " + dg + (dg === 1 ? " dag" : " dagen") + " wachten"; }
      tekstPassend(regel, midX, t.y + t.h * 0.72, Math.min(12, Math.max(9, t.h * 0.20)),
        leesbaar && !brie.gelezen ? "#b07a1c" : "#5a7755", 600, maxB);
    }
    knopVlak(briefSchrijfKnop(), "#2e6b2a", "#fff", "Schrijf een brief");
    tekstPassend(AANRAAK ? "de brief gaat pas open na de wachttijd" : "Escape gaat terug", DB / 2, DH - 10, 10, "#5a7755", 500, DB - 16);
    if (T.briefLees !== null && T.briefLees !== undefined) tekenBriefLees();
  }

  // ================================================================ v5.1: je eigen plek
  // Aan de muur van Tammi's huis hangen het houten vachtrek (een haakje per vacht) en de
  // foto van je beste missie. De kast heeft laden die je echt kunt opendoen.
  function tekenThuisMuur(X) {
    var top = huisKamerTop(), onder = thuisMuurOnder();
    var marge = 12, gat = 10;
    var b = DB - 2 * marge;
    var rekB = Math.round((b - gat) * 0.58);
    tekenVachtRek(X, marge, top + 2, rekB, onder - top - 2);
    tekenBesteMissieFoto(X, marge + rekB + gat, top + 2, b - rekB - gat, onder - top - 2);
  }
  // Het houten rek met een haakje voor elke vacht. De vachten die je bezit hangen eraan
  // in hun eigen kleur; de vachten die je nog mist hebben een leeg haakje met een ?.
  function tekenVachtRek(X, x, y, b, h) {
    var balk = Math.max(3, h * 0.08);
    s.fillStyle = "rgba(178,140,96,0.28)";
    rond(x + b / 2, y + h / 2, b / 2, h / 2, 10); s.fill();
    s.fillStyle = "#8a5a34";
    s.fillRect(x, y + 2, b, balk);
    s.fillRect(x, y + 2, Math.max(3, b * 0.02), h * 0.9);
    s.fillRect(x + b - Math.max(3, b * 0.02), y + 2, Math.max(3, b * 0.02), h * 0.9);
    var lijst = vachtenLijst();
    var heb = vachtLijst();
    var n = Math.max(1, lijst.length);
    var perRow = Math.max(1, Math.min(n, Math.floor(b / 22)));
    var rows = Math.ceil(n / perRow);
    var rowH = (h - balk - 16) / rows;
    for (var i = 0; i < lijst.length; i++) {
      var v = lijst[i];
      var row = Math.floor(i / perRow), k = i % perRow;
      var inRij = Math.min(perRow, lijst.length - row * perRow);
      var cw = b / inRij;
      var cx = x + k * cw + cw / 2;
      var cy = y + balk + 3 + row * rowH;
      var bezit = heb.indexOf(v.naam) >= 0;
      s.strokeStyle = "#6a4a28"; s.lineWidth = 2;
      s.beginPath(); s.moveTo(cx, cy); s.lineTo(cx, cy + Math.max(3, rowH * 0.12)); s.stroke();
      if (bezit) {
        var jy = cy + Math.max(3, rowH * 0.12);
        s.fillStyle = "rgba(" + v.kleur + ",0.96)";
        s.beginPath();
        s.moveTo(cx - cw * 0.32, jy);
        s.lineTo(cx + cw * 0.32, jy);
        s.lineTo(cx + cw * 0.22, jy + rowH * 0.6);
        s.lineTo(cx - cw * 0.22, jy + rowH * 0.6);
        s.closePath(); s.fill();
        s.strokeStyle = "rgba(60,40,20,0.55)"; s.lineWidth = 1; s.stroke();
        s.fillStyle = "rgba(60,40,20,0.28)";
        s.beginPath(); s.moveTo(cx, jy); s.lineTo(cx - cw * 0.14, jy + rowH * 0.18);
        s.lineTo(cx + cw * 0.14, jy + rowH * 0.18); s.closePath(); s.fill();
      } else {
        tekstPassend("?", cx, cy + rowH * 0.5, Math.min(16, Math.max(10, rowH * 0.5)),
          "rgba(110,100,86,0.9)", 700, cw - 4);
      }
    }
    tekstPassend(heb.length + " van " + lijst.length + " vachten", x + b / 2, y + h - 2,
      Math.min(11, Math.max(9, h * 0.12)), "#4a3418", 700, b);
  }
  // Het getekende fotolijstje met je beste missie: missienummer, score en datum.
  function tekenBesteMissieFoto(X, x, y, b, h) {
    s.fillStyle = "#c69a63";
    rond(x + b / 2, y + h / 2, b / 2, h / 2, 5); s.fill();
    s.strokeStyle = "#7a5230"; s.lineWidth = 2;
    rond(x + b / 2, y + h / 2, b / 2, h / 2, 5); s.stroke();
    var bx = x + 5, by = y + 5, bb = b - 10, bh = h - 10;
    var capH = Math.max(24, bh * 0.40);
    var sceneH = bh - capH;
    s.fillStyle = "#bfe0f2"; s.fillRect(bx, by, bb, sceneH);
    s.fillStyle = "#f6d24a";
    s.beginPath(); s.arc(bx + bb * 0.74, by + sceneH * 0.26, Math.min(bb, sceneH) * 0.12, 0, 7); s.fill();
    s.fillStyle = "#5f9a44";
    s.beginPath(); s.moveTo(bx, by + sceneH); s.lineTo(bx + bb * 0.32, by + sceneH * 0.28);
    s.lineTo(bx + bb * 0.62, by + sceneH); s.closePath(); s.fill();
    s.fillStyle = "#3f7a34";
    s.beginPath(); s.moveTo(bx + bb * 0.36, by + sceneH); s.lineTo(bx + bb * 0.68, by + sceneH * 0.42);
    s.lineTo(bx + bb, by + sceneH); s.closePath(); s.fill();
    s.fillStyle = "#7cae54"; s.fillRect(bx, by + sceneH * 0.78, bb, sceneH * 0.22);
    s.fillStyle = "#f0e6d0"; s.fillRect(bx, by + sceneH, bb, capH);
    var beste = X.besteMissie ? X.besteMissie() : null;
    if (T.fotoNieuw && (performance.now() - T.fotoNieuwTijd) < 9000) {
      s.strokeStyle = "#e9a93c"; s.lineWidth = 3;
      rond(x + b / 2, y + h / 2, b / 2 - 1, h / 2 - 1, 5); s.stroke();
      tekstPassend("nieuw!", x + b / 2, y - 3, Math.min(12, Math.max(9, h * 0.13)), "#c8741a", 800, b);
    } else if (T.fotoNieuw) { T.fotoNieuw = false; }
    if (beste) {
      var cMaat = Math.min(11, Math.max(9, capH * 0.34));
      tekstPassend("missie " + beste.missie + "  \u00b7  score " + beste.score,
        bx + bb / 2, by + sceneH + capH * 0.42, cMaat, "#4a3418", 700, bb - 6);
      tekstPassend(beste.datum, bx + bb / 2, by + sceneH + capH * 0.82, cMaat, "#7a6a4a", 500, bb - 6);
    } else {
      tekstPassend("nog geen beste missie", bx + bb / 2, by + sceneH + capH * 0.62,
        Math.min(10, Math.max(9, capH * 0.3)), "#7a6a4a", 600, bb - 6);
    }
  }
  // De kast met laden: elke la toont wat erin ligt (fossielen, munten, veren,
  // kaartfragmenten). Je kunt ze openen en sluiten.
  function laLijst() {
    var X = window.TammiExtra || {};
    var foss = (X.fossielen ? X.fossielen() : {});
    var fosNamen = [];
    for (var k in foss) if (Object.prototype.hasOwnProperty.call(foss, k) && (foss[k] | 0) > 0) fosNamen.push(k);
    return [
      { naam: "Fossielen", soort: "fossiel", heb: fosNamen.length, tot: (X.FOSSIELEN ? X.FOSSIELEN.length : 8) },
      { naam: "Munten", soort: "munt", heb: (X.oudeMunten ? X.oudeMunten().length : 0), tot: (X.MUNTEN ? X.MUNTEN.length : 5) },
      { naam: "Veren", soort: "veer", heb: (X.veren ? X.veren().length : 0), tot: (X.VEREN ? X.VEREN.length : 6) },
      { naam: "Kaartfragmenten", soort: "kaart", heb: (X.kaartfragmenten ? X.kaartfragmenten().length : 0), tot: 50 }
    ];
  }
  function laKastKaart() {
    var marge = 18, b = DB - 2 * marge, h = Math.min(DH - 150, 430);
    return { x: marge, y: (DH - h) / 2, b: b, h: h };
  }
  function laSluitKnop() {
    var k = laKastKaart();
    var bb = Math.min(120, k.b - 60);
    return { x: k.x + (k.b - bb) / 2, y: k.y + k.h - 40, b: bb, h: 30 };
  }
  function laRijen() {
    var k = laKastKaart();
    var n = laLijst().length;
    var kopH = 42, voetH = 46, gat = 6;
    var top = k.y + kopH, onder = k.y + k.h - voetH;
    var h = (onder - top - (n - 1) * gat) / n;
    var uit = [];
    for (var i = 0; i < n; i++) uit.push({ x: k.x + 12, y: top + i * (h + gat), b: k.b - 24, h: h, i: i });
    return uit;
  }
  function tekenLaden(X) {
    if (!T.ladenOpen) return;
    s.fillStyle = "rgba(14,20,12,0.55)"; s.fillRect(0, 0, DB, DH);
    var k = laKastKaart();
    s.fillStyle = "rgba(247,240,224,0.98)";
    rond(k.x + k.b / 2, k.y + k.h / 2, k.b / 2, k.h / 2, 14); s.fill();
    s.strokeStyle = "#8a5a34"; s.lineWidth = 2;
    rond(k.x + k.b / 2, k.y + k.h / 2, k.b / 2, k.h / 2, 14); s.stroke();
    tekstPassend("De laden van de kast", k.x + k.b / 2, k.y + 26, 16, "#4a3418", 800, k.b - 30);
    var rijen = laRijen(), lijst = laLijst();
    for (var i = 0; i < rijen.length; i++) {
      var r = rijen[i], la = lijst[i];
      var open = (T.laOpen === i);
      s.fillStyle = open ? "rgba(233,224,202,0.98)" : "rgba(198,154,99,0.95)";
      rond(r.x + r.b / 2, r.y + r.h / 2, r.b / 2, r.h / 2, 8); s.fill();
      s.strokeStyle = "#7a5230"; s.lineWidth = 2;
      rond(r.x + r.b / 2, r.y + r.h / 2, r.b / 2, r.h / 2, 8); s.stroke();
      s.fillStyle = "#6a4a28";
      rond(r.x + 30, r.y + r.h / 2, 16, Math.max(2, r.h * 0.08), 3); s.fill();
      tekstLinksPassend(la.naam, r.x + 56, r.y + r.h * 0.44, Math.min(13, Math.max(9, r.h * 0.30)),
        "#3a2a12", 700, r.b * 0.52);
      tekstRechtsPassend(la.heb + " van " + la.tot, r.x + r.b - 12, r.y + r.h * 0.44,
        Math.min(11, Math.max(9, r.h * 0.24)), "#5a4a32", 600, r.b * 0.4);
      if (open) {
        var nn = Math.min(la.heb, 8);
        var iy = r.y + r.h * 0.76;
        var stap = (r.b - 70) / Math.max(1, nn);
        for (var q = 0; q < nn; q++) {
          tekenPlankIcoon(la.soort, r.x + 46 + stap * (q + 0.5), iy, Math.min(9, r.h * 0.16));
        }
        if (la.heb === 0) tekstLinksPassend("nog niets in dit laatje", r.x + 46, iy + 3, 9, "#7a6a4a", 500, r.b - 60);
      }
    }
    knopVlak(laSluitKnop(), "#8a5a34", "#fff", "Sluiten");
  }
  function tekenThuis() {
    var X = window.TammiExtra || {};
    menuKop("Tammi's huis", "richt je eigen plekje in", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    if (T.certBoodschap) tekstPassend(T.certBoodschap, DB / 2, rasterBoven() - 12, 12, "#2e6b2a", 700, DB - 24);
    // De kamer als zachte achtergrond met een vloer onderin.
    var top = huisKamerTop(), onder = huisKamerOnder();
    s.fillStyle = "rgba(178,140,96,0.22)";
    rond(DB / 2, (top + onder) / 2, DB / 2 - 6, (onder - top) / 2 + 4, 16); s.fill();
    s.fillStyle = "rgba(150,110,70,0.30)";
    rond(DB / 2, onder - 9, DB / 2 - 8, 11, 8); s.fill();
    // Aan de muur: het vachtrek en de foto van je beste missie.
    tekenThuisMuur(X);
    var tegels = huisKamerTegels();
    for (var i = 0; i < tegels.length; i++) tekenHuisTegel(tegels[i], X);
    tekenHuisPlanken(X);
    // knoppen
    var rustKlaar = !!(X.uitgerustVandaag && X.uitgerustVandaag());
    knopVlak(thuisUitrustenKnop(), rustKlaar ? "rgba(255,255,255,0.75)" : "#2e6b2a",
      rustKlaar ? "#7a8a76" : "#fff", rustKlaar ? "Al uitgerust" : "Uitrusten +20");
    knopVlak(thuisInrichtenKnop(), "#8a5a34", "#fff", "Inrichten");
    // De geopende kast met laden ligt over het scherm.
    tekenLaden(X);
  }
  function tekenHuisTegel(t, X) {
    var isVast = (t.naam === "bed" || t.naam === "kast");
    var aanwezig = isVast || !!(X.huisBezit && X.huisBezit(t.naam));
    var meubel = vindMeubel(t.naam);
    var titel = t.naam === "bed" ? "Bed" : t.naam === "kast" ? "Kast" : (meubel ? meubel.titel : t.naam);
    tegelVlak(t, aanwezig ? "rgba(255,255,255,0.92)" : "rgba(238,234,226,0.72)",
      aanwezig ? "rgba(52,90,44,0.45)" : "rgba(120,128,116,0.45)");
    tekenMeubelIcon(t, aanwezig, X);
    tekstPassend(titel, t.cx, t.y + t.h * 0.70, Math.min(12, Math.max(9, t.h * 0.15)),
      aanwezig ? "#20401f" : "#5a7755", 700, t.b - 8);
    if (!isVast) {
      var regel = aanwezig ? (t.naam === "lamp" ? (X.lampAan && X.lampAan() ? "brandt" : "uit") : "in huis")
        : (meubel ? meubel.prijs + " munten" : "");
      if (regel) tekstPassend(regel, t.cx, t.y + t.h * 0.93, Math.min(10, Math.max(8, t.h * 0.12)),
        aanwezig ? "#2e6b2a" : "#7a5a12", 600, t.b - 8);
    }
  }
  function tekenMeubelIcon(t, aanwezig, X) {
    var cx = t.cx, cy = t.y + t.h * 0.38;
    var maat = Math.min(t.b, t.h) * 0.30;
    s.save();
    if (!aanwezig) s.globalAlpha = 0.30;
    // Alles met paden, geen plaatjes (de app is volledig offline).
    if (t.naam === "bed") {
      s.fillStyle = "#8a5a34"; s.fillRect(cx - maat, cy + maat * 0.5, maat * 2, maat * 0.16);
      s.fillStyle = "#b9d3ef"; rond(cx, cy, maat, maat * 0.5, 6); s.fill();
      s.fillStyle = "#eaf1fa"; rond(cx - maat * 0.55, cy - maat * 0.22, maat * 0.32, maat * 0.26, 4); s.fill();
    } else if (t.naam === "kast") {
      s.fillStyle = "#a9784a"; rond(cx, cy, maat * 0.8, maat * 0.9, 6); s.fill();
      s.strokeStyle = "#7a5230"; s.lineWidth = 2; rond(cx, cy, maat * 0.8, maat * 0.9, 6); s.stroke();
      s.beginPath(); s.moveTo(cx, cy - maat * 0.9); s.lineTo(cx, cy + maat * 0.9); s.stroke();
      var v = WINKEL ? WINKEL.vindVacht(vachtNaam()) : null;
      s.fillStyle = "rgba(" + (v ? v.kleur : "200,200,200") + ",0.95)";
      s.beginPath(); s.arc(cx - maat * 0.34, cy, maat * 0.16, 0, 7); s.fill();
      s.beginPath(); s.arc(cx + maat * 0.34, cy, maat * 0.16, 0, 7); s.fill();
    } else if (t.naam === "raam") {
      var w = T.dagWeer || "droog";
      var lucht = w === "regen" ? "#8fa8c0" : w === "sneeuw" ? "#d8e6f4" : w === "mist" ? "#c8cec8" : "#bfe3f2";
      s.fillStyle = "#a9784a"; rond(cx, cy, maat * 0.95, maat * 0.85, 5); s.fill();
      s.fillStyle = lucht; s.fillRect(cx - maat * 0.75, cy - maat * 0.65, maat * 1.5, maat * 1.3);
      s.fillStyle = "#3f8a34"; s.beginPath(); s.arc(cx + maat * 0.4, cy + maat * 0.2, maat * 0.34, 0, 7); s.fill();
      s.fillStyle = "#8a5a34"; s.fillRect(cx + maat * 0.34, cy + maat * 0.2, maat * 0.12, maat * 0.5);
      if (w === "regen" || w === "mist") { s.strokeStyle = "#dbe6f0"; s.lineWidth = 1.5;
        s.beginPath(); s.moveTo(cx - maat * 0.5, cy - maat * 0.3); s.lineTo(cx - maat * 0.6, cy + maat * 0.1);
        s.moveTo(cx - maat * 0.2, cy - maat * 0.3); s.lineTo(cx - maat * 0.3, cy + maat * 0.1); s.stroke(); }
      else { s.fillStyle = "#f3d24a"; s.beginPath(); s.arc(cx - maat * 0.45, cy - maat * 0.4, maat * 0.2, 0, 7); s.fill(); }
      s.strokeStyle = "#7a5230"; s.lineWidth = 2;
      s.beginPath(); s.moveTo(cx, cy - maat * 0.85); s.lineTo(cx, cy + maat * 0.85);
      s.moveTo(cx - maat * 0.95, cy); s.lineTo(cx + maat * 0.95, cy); s.stroke();
    } else if (t.naam === "kachel") {
      var winter = (X && X.seizoenNu) ? (X.seizoenNu() === "winter") : false;
      s.fillStyle = "#5a5f63"; rond(cx, cy, maat * 0.7, maat * 0.8, 6); s.fill();
      s.fillStyle = "#3a3f43"; s.fillRect(cx - maat * 0.7, cy + maat * 0.7, maat * 1.4, maat * 0.16);
      s.fillStyle = "#22262a"; rond(cx, cy + maat * 0.15, maat * 0.34, maat * 0.3, 4); s.fill();
      if (winter) { s.fillStyle = "#f29a2e"; s.beginPath(); s.arc(cx, cy + maat * 0.15, maat * 0.2, 0, 7); s.fill();
        s.fillStyle = "#f6d34a"; s.beginPath(); s.arc(cx, cy + maat * 0.22, maat * 0.1, 0, 7); s.fill(); }
      s.fillStyle = "#8a5a34"; s.fillRect(cx - maat * 0.4, cy - maat * 0.95, maat * 0.8, maat * 0.14);
    } else if (t.naam === "lamp") {
      s.strokeStyle = "#6a6a6a"; s.lineWidth = 2;
      s.beginPath(); s.moveTo(cx, cy - maat * 0.95); s.lineTo(cx, cy - maat * 0.4); s.stroke();
      var aan = !!(X && X.lampAan && X.lampAan());
      if (aan) { var gl = s.createRadialGradient(cx, cy, 0, cx, cy, maat * 1.3);
        gl.addColorStop(0, "rgba(255,236,150,0.75)"); gl.addColorStop(1, "rgba(255,236,150,0)");
        s.fillStyle = gl; s.beginPath(); s.arc(cx, cy, maat * 1.3, 0, 7); s.fill(); }
      s.fillStyle = aan ? "#f6d34a" : "#c9b58a";
      s.beginPath(); s.moveTo(cx - maat * 0.5, cy + maat * 0.1); s.lineTo(cx + maat * 0.5, cy + maat * 0.1);
      s.lineTo(cx + maat * 0.35, cy - maat * 0.4); s.lineTo(cx - maat * 0.35, cy - maat * 0.4);
      s.closePath(); s.fill();
    } else if (t.naam === "poef") {
      s.fillStyle = "#b5704a"; rond(cx, cy + maat * 0.2, maat * 0.85, maat * 0.5, 12); s.fill();
      s.fillStyle = "#8f5533"; rond(cx, cy + maat * 0.5, maat * 0.85, maat * 0.16, 8); s.fill();
      // Tammi die erop ligt te sluimeren.
      s.fillStyle = "rgba(214,170,120,0.95)"; rond(cx, cy - maat * 0.25, maat * 0.6, maat * 0.28, 10); s.fill();
      s.fillStyle = "rgba(214,170,120,0.95)"; s.beginPath(); s.arc(cx + maat * 0.6, cy - maat * 0.35, maat * 0.2, 0, 7); s.fill();
      s.fillStyle = "#3a2a1a"; s.beginPath(); s.arc(cx + maat * 0.6, cy - maat * 0.42, maat * 0.05, 0, 7); s.fill();
    } else if (t.naam === "deurmat") {
      s.fillStyle = "#a98a5a"; rond(cx, cy, maat * 0.95, maat * 0.6, 5); s.fill();
      s.strokeStyle = "#7a5a30"; s.lineWidth = 1.4;
      for (var l = -1; l <= 1; l++) { s.beginPath(); s.moveTo(cx - maat * 0.85, cy + l * maat * 0.18); s.lineTo(cx + maat * 0.85, cy + l * maat * 0.18); s.stroke(); }
      tekstPassend(naamVanHetBos(), cx, cy + maat * 0.1, Math.max(7, maat * 0.32), "#4a3418", 700, maat * 1.7);
    } else if (t.naam === "prikbord") {
      s.fillStyle = "#c69a63"; rond(cx, cy, maat * 0.9, maat * 0.75, 4); s.fill();
      s.strokeStyle = "#8a6a3a"; s.lineWidth = 2; rond(cx, cy, maat * 0.9, maat * 0.75, 4); s.stroke();
      var briefKleur = ["#f4e07a", "#9fd8f0", "#f0b0c0"];
      for (var pp = 0; pp < 3; pp++) {
        s.fillStyle = briefKleur[pp % briefKleur.length];
        s.fillRect(cx - maat * 0.55 + pp * maat * 0.42, cy - maat * 0.3, maat * 0.34, maat * 0.5);
      }
    }
    s.restore();
  }
  // De vier plankjes met de verzamelingen onder het huis.
  // De plankjes met de verzamelingen onder het huis. Elke plank heeft een naam,
  // een teller, een voortgangsstrook en kleine tekeningetjes. Je kunt erop tikken
  // om de verzameling te openen.
  function huisPlankenLijst() {
    var X = window.TammiExtra || {};
    var kaart = (X.kaartfragmenten ? X.kaartfragmenten() : []);
    var foss = (X.fossielen ? X.fossielen() : {});
    var vl = (X.vlinders ? X.vlinders() : []);
    var wo = (X.woordstempels ? X.woordstempels() : []);
    var fosNamen = Object.keys(foss).filter(function (n) { return (foss[n] | 0) > 0; });
    var F = X.FOSSIELEN || [], V = X.VLINDERS || [], E = X.EIKELS || [], VE = X.VEREN || [], M = X.MUNTEN || [];
    function idx(lijst, naam) { for (var i = 0; i < lijst.length; i++) if (lijst[i].naam === naam) return i; return -1; }
    var eik = (X.eikelbomen ? X.eikelbomen() : []).map(function (n) { return idx(E, n); });
    var vrn = (X.veren ? X.veren() : []).map(function (n) { return idx(VE, n); });
    var mun = (X.oudeMunten ? X.oudeMunten() : []).map(function (n) { return idx(M, n); });
    var rijen = [
      { naam: "Kaartfragmenten", heb: kaart.length, tot: 50, soort: "kaart", stand: "oudekaart", gevonden: kaart },
      { naam: "Fossielen", heb: fosNamen.length, tot: F.length || 8, soort: "fossiel", stand: "fossielen",
        gevonden: fosNamen.map(function (n) { return F.indexOf(n); }) },
      { naam: "Vlinders", heb: vl.length, tot: V.length || 8, soort: "vlinder", stand: "vlinders",
        gevonden: vl.map(function (n) { return V.indexOf(n); }) },
      { naam: "Woordstempels", heb: wo.length, tot: (X.WOORDSTEMPELS ? X.WOORDSTEMPELS.length : 40), soort: "woord", stand: "dagboek", gevonden: wo },
      { naam: "Stenen", heb: (X.stenen ? X.stenen().length : 0),
        tot: (X.STENEN ? X.STENEN.length : 10), soort: "steen", stand: "stenen",
        gevonden: (X.stenen ? X.stenen().map(function (n) {
          var L = X.STENEN || []; for (var si = 0; si < L.length; si++) if (L[si].naam === n) return si; return -1;
        }).filter(function (i) { return i >= 0; }) : []) },
      { naam: "Eikels", heb: eik.filter(function (i) { return i >= 0; }).length, tot: E.length || 8, soort: "eikel", stand: "eikels",
        gevonden: eik.filter(function (i) { return i >= 0; }) },
      { naam: "Veren", heb: vrn.filter(function (i) { return i >= 0; }).length, tot: VE.length || 6, soort: "veer", stand: "veren",
        gevonden: vrn.filter(function (i) { return i >= 0; }) },
      { naam: "Munten", heb: mun.filter(function (i) { return i >= 0; }).length, tot: M.length || 5, soort: "munt", stand: "munten",
        gevonden: mun.filter(function (i) { return i >= 0; }) }
    ];
    var top = huisKamerOnder() + 4, onder = DH - 54;
    var h = (onder - top) / rijen.length;
    for (var i = 0; i < rijen.length; i++) { rijen[i].y = top + i * h; rijen[i].h = h; }
    return rijen;
  }
  function tekenHuisPlanken(X) {
    var rijen = huisPlankenLijst();
    for (var i = 0; i < rijen.length; i++) tekenHuisPlank(rijen[i], rijen[i].y, rijen[i].h);
  }
  function tekenHuisPlank(r, y, h) {
    var marge = 16, breedte = DB - 2 * marge;
    tekstLinksPassend(r.naam, marge, y + h * 0.28, Math.min(13, Math.max(10, h * 0.30)), "#20401f", 700, breedte * 0.56);
    tekstRechtsPassend(r.heb + " van " + r.tot, DB - marge, y + h * 0.28, Math.min(12, Math.max(9, h * 0.26)), "#2e6b2a", 700, breedte * 0.36);
    // dunne voortgangsstrook: gevuld is gevonden, leeg mis je nog.
    var stripY = y + h * 0.46, stripH = Math.max(4, h * 0.10);
    var seg = breedte / r.tot;
    for (var k = 0; k < r.tot; k++) {
      var gevonden = r.gevonden.indexOf(k) >= 0;
      s.fillStyle = gevonden ? "#2e6b2a" : "rgba(120,128,116,0.30)";
      s.fillRect(marge + k * seg, stripY, Math.max(1, seg - 1), stripH);
    }
    // de gevonden exemplaren als kleine tekeningetjes.
    var MAXDRAW = Math.max(6, Math.floor(breedte / 22));
    var n = Math.min(r.heb, MAXDRAW);
    var geteld = 0, xx = marge + 6;
    var stapje = breedte / (n || 1);
    for (var g = 0; g < r.tot && geteld < n; g++) {
      if (r.gevonden.indexOf(g) < 0) continue;
      tekenPlankIcoon(r.soort, xx + stapje * (geteld + 0.5), y + h * 0.78, Math.min(stapje * 0.3, h * 0.16, 9));
      geteld++;
    }
    if (r.heb > n) tekstRechtsPassend("+" + (r.heb - n), DB - marge, y + h * 0.82,
      Math.min(11, Math.max(9, h * 0.22)), "#3c5a37", 600, breedte * 0.3);
    s.fillStyle = "#c69a63";
    s.fillRect(marge - 4, y + h * 0.90, breedte + 8, 4);
  }
  function tekenPlankIcoon(soort, x, y, maat) {
    if (soort === "kaart") tekenVondstIcoon("Kaart", x, y, maat);
    else if (soort === "fossiel") tekenVondstIcoon("Fossielen", x, y, maat);
    else if (soort === "vlinder") tekenVondstIcoon("Vlinders", x, y, maat);
    else if (soort === "eikel") {
      s.fillStyle = "#7a5230"; s.beginPath(); s.ellipse(x, y - maat * 0.4, maat * 0.7, maat * 0.4, 0, 0, 7); s.fill();
      s.fillStyle = "#c8923f"; s.beginPath(); s.ellipse(x, y + maat * 0.2, maat * 0.6, maat * 0.75, 0, 0, 7); s.fill();
    } else if (soort === "veer") {
      s.fillStyle = "#7fa8d8";
      s.beginPath(); s.moveTo(x, y - maat); s.quadraticCurveTo(x + maat * 0.7, y - maat * 0.1, x, y + maat);
      s.quadraticCurveTo(x - maat * 0.4, y - maat * 0.1, x, y - maat); s.fill();
      s.strokeStyle = "rgba(255,255,255,0.7)"; s.lineWidth = 1;
      s.beginPath(); s.moveTo(x, y - maat * 0.7); s.lineTo(x, y + maat * 0.7); s.stroke();
    } else if (soort === "munt") {
      s.fillStyle = "#e9c04c"; s.beginPath(); s.arc(x, y, maat, 0, 7); s.fill();
      s.strokeStyle = "#a8761a"; s.lineWidth = 1.2; s.beginPath(); s.arc(x, y, maat, 0, 7); s.stroke();
    } else if (soort === "steen") {
      s.fillStyle = "#8f8b82";
      s.beginPath(); s.ellipse(x, y, maat, maat * 0.72, 0.1, 0, 7); s.fill();
      s.fillStyle = "rgba(255,255,255,0.4)";
      s.beginPath(); s.ellipse(x - maat * 0.25, y - maat * 0.2, maat * 0.4, maat * 0.24, 0.3, 0, 7); s.fill();
    } else {
      s.fillStyle = "#8a9a6a"; s.beginPath(); s.arc(x, y, maat * 0.9, 0, 7); s.fill();
      s.fillStyle = "#eaf1da"; s.fillRect(x - maat * 0.5, y - maat * 0.18, maat, maat * 0.36);
    }
  }
  function tekenVondstIcoon(soort, x, y, maat) {
    s.save(); s.translate(x, y);
    if (soort === "Kaart") {
      s.fillStyle = "#efe4c8"; s.fillRect(-maat * 0.8, -maat, maat * 1.6, maat * 1.6);
      s.strokeStyle = "#b09a6a"; s.lineWidth = 1.4; s.strokeRect(-maat * 0.8, -maat, maat * 1.6, maat * 1.6);
      s.beginPath(); s.moveTo(-maat * 0.8, 0); s.lineTo(maat * 0.8, 0); s.stroke();
    } else if (soort === "Fossielen") {
      s.strokeStyle = "#8a6a3a"; s.lineWidth = 2;
      s.beginPath(); for (var a = 0; a <= 6; a += 0.4) { var rr = maat * 0.9 * a / 6; s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } s.stroke();
    } else if (soort === "Vlinders") {
      s.fillStyle = "#e08ac0";
      s.beginPath(); s.ellipse(-maat * 0.5, -maat * 0.3, maat * 0.5, maat * 0.7, -0.6, 0, 7); s.fill();
      s.beginPath(); s.ellipse(maat * 0.5, -maat * 0.3, maat * 0.5, maat * 0.7, 0.6, 0, 7); s.fill();
      s.strokeStyle = "#3a2a1a"; s.lineWidth = 1.4; s.beginPath(); s.moveTo(0, -maat); s.lineTo(0, maat * 0.7); s.stroke();
    } else {
      s.fillStyle = "#8a9a6a"; s.beginPath(); s.arc(0, 0, maat * 0.9, 0, 7); s.fill();
      s.fillStyle = "#eaf1da"; s.fillRect(-maat * 0.5, -4, maat, 8);
    }
    s.restore();
  }

  // ---------------------------------------------------------------- inrichten (de meubelwinkel)
  function inrichtRijen() {
    var X = window.TammiExtra || {};
    var lijst = X.HUIS_MEUBELS || [];
    var top = Math.max(rasterBoven() + 6, terugKnop().y + terugKnop().h + 6);
    var onder = DH - 30;
    var marge = 14, gat = 8;
    var h = (onder - top - (lijst.length - 1) * gat) / Math.max(1, lijst.length);
    return lijst.map(function (m, i) {
      return { meubel: m, x: marge, y: top + i * (h + gat), b: DB - 2 * marge, h: h, i: i };
    });
  }
  function tekenInrichten() {
    var X = window.TammiExtra || {};
    menuKop("Inrichten", muntenVan() + " munten te besteden", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    if (T.certBoodschap) tekstPassend(T.certBoodschap, DB / 2, rasterBoven() - 12, 12, "#2e6b2a", 700, DB - 24);
    var rijen = inrichtRijen();
    for (var i = 0; i < rijen.length; i++) {
      var r = rijen[i], m = r.meubel;
      var bezit = !!(X.huisBezit && X.huisBezit(m.naam));
      tegelVlak(r, bezit ? "rgba(255,255,255,0.94)" : "rgba(246,248,242,0.9)",
        bezit ? "#2e6b2a" : (muntenVan() >= m.prijs ? "rgba(52,90,44,0.45)" : "rgba(120,128,116,0.45)"));
      tekstLinksPassend(m.titel, r.x + 12, r.y + r.h * 0.34, Math.min(15, Math.max(11, r.h * 0.30)), "#20401f", 700, r.b * 0.52);
      var prijs = bezit ? "in huis" : (m.prijs + " munten");
      tekstRechtsPassend(prijs, r.x + r.b - 12, r.y + r.h * 0.34, Math.min(14, Math.max(10, r.h * 0.28)),
        bezit ? "#2e6b2a" : (muntenVan() >= m.prijs ? "#2e6b2a" : "#8a6a12"), 700, r.b * 0.42);
      // De uitleg links uitgelijnd over hoogstens twee regels, zodat niets van het scherm loopt.
      var uMaat = Math.min(11, Math.max(9, r.h * 0.20));
      var uRegels = wikkelRegels(m.plek + " - " + m.uitleg, uMaat, 500, r.b - 24).regels.slice(0, 2);
      var uY = r.y + r.h * 0.64;
      for (var ur = 0; ur < uRegels.length; ur++) {
        tekstLinksPassend(uRegels[ur], r.x + 12, uY + ur * (r.h * 0.22), uMaat, "#5a7755", 500, r.b - 24);
      }
    }
    tekstPassend(AANRAAK ? "tik een meubel aan om het te kopen" : "Escape gaat terug naar huis",
      DB / 2, DH - 12, 12, "#3c5a37", 500, DB - 16);
  }
  function koopOfKiesMeubel(m) {
    var X = window.TammiExtra || {};
    if (!m) { klinkt("tik"); return; }
    if (X.huisBezit && X.huisBezit(m.naam)) { T.certBoodschap = m.titel + " staat al in huis."; klinkt("tik"); return; }
    if (muntenVan() < m.prijs) { T.certBoodschap = "Te weinig munten voor " + m.titel + "."; klinkt("tik"); return; }
    if (VOORTGANG && VOORTGANG.koopMeubel && VOORTGANG.koopMeubel(m.prijs)) {
      if (X.zetMeubelGekocht) X.zetMeubelGekocht(m.naam);
      T.certBoodschap = m.titel + " gekocht en neergezet!";
      klinkt("munt");
    } else { klinkt("tik"); }
  }

  // ---------------------------------------------------------------- vondstenkaart
  function vondstenKaartVak() {
    var marge = 16;
    var top = Math.max(rasterBoven() + 6, terugKnop().y + terugKnop().h + 6);
    var kaartH = Math.round((DH - top - 20) * 0.58);
    return { x: marge, y: top, b: DB - 2 * marge, h: kaartH };
  }
  function tekenBosKaartDecor(v) {
    var bomenX = [0.15, 0.32, 0.55, 0.72, 0.88];
    for (var i = 0; i < bomenX.length; i++) {
      var bx = v.x + bomenX[i] * v.b, by = v.y + v.h * (0.16 + (i % 2) * 0.68);
      s.fillStyle = "rgba(60,120,60,0.55)"; s.beginPath(); s.arc(bx, by, 9, 0, 7); s.fill();
      s.fillStyle = "rgba(90,60,30,0.5)"; s.fillRect(bx - 1.5, by, 3, 8);
    }
    s.fillStyle = "rgba(120,180,220,0.5)";
    s.beginPath(); s.ellipse(v.x + v.b * 0.5, v.y + v.h * 0.5, v.b * 0.16, v.h * 0.09, 0, 0, 7); s.fill();
  }
  function tekenSpeld(x, y, aantal) {
    s.strokeStyle = "#6a4a12"; s.lineWidth = 2;
    s.beginPath(); s.moveTo(x, y - 6); s.lineTo(x, y + 12); s.stroke();
    s.fillStyle = aantal > 1 ? "#fff" : "#d23c3c";
    s.beginPath(); s.arc(x, y - 9, 6, 0, 7); s.fill();
    s.strokeStyle = "#b02a2a"; s.lineWidth = 1.2;
    s.beginPath(); s.arc(x, y - 9, 6, 0, 7); s.stroke();
    if (aantal > 1) tekst(String(aantal), x, y - 6, 8, "#b02a2a", 800, "center");
  }
  function vondstSamenvatting(p) {
    var delen = [];
    for (var k in p.soorten) if (Object.prototype.hasOwnProperty.call(p.soorten, k)) delen.push(k + " x" + p.soorten[k]);
    var uit = delen.slice(0, 2).join(", ");
    if (delen.length > 2) uit += ", +" + (delen.length - 2);
    return uit;
  }
  function tekenVondstLijst(plekken, top, onder) {
    if (plekken.length === 0) return;
    var marge = 16, n = Math.min(plekken.length, 6);
    var h = (onder - top) / Math.max(1, n);
    for (var i = 0; i < n; i++) {
      var p = plekken[i], ry = top + i * h;
      s.fillStyle = "rgba(255,255,255,0.72)";
      rond(DB / 2, ry + h / 2, DB / 2 - marge, h / 2 - 1, 7); s.fill();
      tekstLinksPassend("Plek " + p.nr, marge + 10, ry + h * 0.5 + 4, Math.min(13, Math.max(10, h * 0.44)), "#20401f", 600, DB * 0.30);
      tekstRechtsPassend(vondstSamenvatting(p), DB - marge - 10, ry + h * 0.5 + 4, Math.min(12, Math.max(9, h * 0.40)), "#2e6b2a", 600, DB * 0.58);
    }
    if (plekken.length > n) tekstPassend("en nog " + (plekken.length - n) + " plekken", DB / 2, Math.min(onder + 12, DH - 4), 10, "#3c5a37", 500, DB - 24);
  }
  function tekenVondstenkaart() {
    var X = window.TammiExtra || {};
    var plekken = (X.vondstPlekken ? X.vondstPlekken() : []);
    var totaal = (X.vondsten ? X.vondsten().length : 0);
    menuKop("Vondstenkaart", totaal + (totaal === 1 ? " vondst" : " vondsten") + " in het bos", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    var v = vondstenKaartVak();
    s.fillStyle = "rgba(176,212,156,0.92)";
    rond(v.x + v.b / 2, v.y + v.h / 2, v.b / 2, v.h / 2, 16); s.fill();
    s.strokeStyle = "rgba(52,90,44,0.5)"; s.lineWidth = 2;
    rond(v.x + v.b / 2, v.y + v.h / 2, v.b / 2, v.h / 2, 16); s.stroke();
    tekenBosKaartDecor(v);
    if (plekken.length === 0) {
      tekstGewikkeld("Hier komen je vondsten te staan. Graaf schatten op in het bos; elke plek krijgt dan een speld.",
        v.x + v.b / 2, v.y + v.h / 2 - 8, 13, "#20401f", 600, v.b - 44, 18);
    } else {
      for (var i = 0; i < plekken.length; i++) {
        var p = plekken[i];
        var px = v.x + 16 + (p.x / 100) * (v.b - 32);
        var py = v.y + 16 + (p.y / 100) * (v.h - 32);
        tekenSpeld(px, py, p.aantal);
      }
    }
    tekenVondstLijst(plekken, v.y + v.h + 8, DH - 18);
    tekstPassend(AANRAAK ? "tik Terug om terug te gaan" : "Escape gaat terug", DB / 2, DH - 6, 11, "#5a7755", 500, DB - 16);
  }

  // ---------------------------------------------------------------- weerbericht
  var WEER_BETEKENIS = {
    droog: "je ziet goed en graaft rustig",
    regen: "in de regen zie je minder ver",
    mist: "in de mist zie je bijna niets",
    sneeuw: "in de sneeuw glijd je eerder uit",
    wind: "de wind duwt je een kant op"
  };
  function gevoelTekst(seiz, weer) {
    var basis = seiz === "lente" ? "fris" : seiz === "zomer" ? "warm" : seiz === "herfst" ? "koel" : "koud";
    if (weer === "regen") return "nat en " + basis;
    if (weer === "sneeuw") return "koud en wit";
    if (weer === "wind") return basis + " en waaierig";
    if (weer === "mist") return basis + " en nevelig";
    return basis + " en helder";
  }
  function weerVoorDag(offset) {
    if (!REGELS || !REGELS.dagNummer || !REGELS.dagWeer) return "droog";
    return REGELS.dagWeer(REGELS.dagNummer(Date.now()) + offset);
  }
  function tekenWeerIcoon(soort, x, y, maat) {
    s.save(); s.translate(x, y);
    if (soort === "droog") {
      s.fillStyle = "#f3c53a"; s.beginPath(); s.arc(0, 0, maat * 0.6, 0, 7); s.fill();
      s.strokeStyle = "#f3c53a"; s.lineWidth = 2;
      for (var i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2;
        s.beginPath(); s.moveTo(Math.cos(a) * maat * 0.72, Math.sin(a) * maat * 0.72);
        s.lineTo(Math.cos(a) * maat, Math.sin(a) * maat); s.stroke(); }
    } else if (soort === "wind") {
      s.strokeStyle = "#9fc4e8"; s.lineWidth = 2.2;
      for (var k = -1; k <= 1; k++) { s.beginPath(); s.moveTo(-maat, k * maat * 0.5);
        s.quadraticCurveTo(maat * 0.3, k * maat * 0.5 - maat * 0.4, maat, k * maat * 0.5); s.stroke(); }
    } else {
      // wolk met regen, sneeuw of mist
      s.fillStyle = "#c8d2dc"; s.beginPath(); s.arc(-maat * 0.3, 0, maat * 0.45, 0, 7); s.fill();
      s.beginPath(); s.arc(maat * 0.25, -maat * 0.1, maat * 0.5, 0, 7); s.fill();
      s.beginPath(); s.arc(0, maat * 0.1, maat * 0.42, 0, 7); s.fill();
      if (soort === "regen") { s.strokeStyle = "#6ea3d8"; s.lineWidth = 1.6;
        for (var r = -1; r <= 1; r++) { s.beginPath(); s.moveTo(r * maat * 0.34, maat * 0.4); s.lineTo(r * maat * 0.34 - 2, maat * 0.75); s.stroke(); } }
      else if (soort === "sneeuw") { s.fillStyle = "#eef4ff";
        for (var sn = -1; sn <= 1; sn++) { s.beginPath(); s.arc(sn * maat * 0.34, maat * 0.55, 2, 0, 7); s.fill(); } }
      else { s.strokeStyle = "#d8ded8"; s.lineWidth = 1.6;
        for (var m2 = -1; m2 <= 1; m2++) { s.beginPath(); s.moveTo(-maat * 0.5, maat * (0.35 + m2 * 0.2));
          s.lineTo(maat * 0.5, maat * (0.35 + m2 * 0.2)); s.stroke(); } }
    }
    s.restore();
  }
  function tekenWeer() {
    var seiz = (window.TammiExtra && window.TammiExtra.seizoenNu) ? window.TammiExtra.seizoenNu() : "zomer";
    var weer = T.dagWeer || "droog";
    menuKop("Weerbericht", "het is " + seiz + " in het bos", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    var top = Math.max(rasterBoven() + 6, terugKnop().y + terugKnop().h + 6);
    var kaartH = Math.round((DH - top) * 0.32);
    s.fillStyle = "rgba(255,255,255,0.92)";
    rond(DB / 2, top + kaartH / 2, DB / 2 - 16, kaartH / 2, 16); s.fill();
    tekenWeerIcoon(weer, 48, top + kaartH * 0.42, 22);
    tekstLinksPassend("Vandaag in het bos", 84, top + kaartH * 0.26, 14, "#3c5a37", 600, DB * 0.5);
    tekstLinksPassend(weer, 84, top + kaartH * 0.55, 24, "#20401f", 800, DB * 0.5);
    tekstLinksPassend("zo voelt het: " + gevoelTekst(seiz, weer), 84, top + kaartH * 0.82, 12, "#5a7755", 500, DB * 0.6);
    var betY = top + kaartH + 20;
    tekstPassend("Wat het betekent: " + WEER_BETEKENIS[weer], DB / 2, betY + 12, 13, "#2e6b2a", 600, DB - 30);
    var ftop = betY + 30;
    var labels = ["morgen", "overmorgen", "over drie dagen"];
    var fh = Math.min(48, (DH - ftop - 16) / 3 - 6);
    for (var i = 0; i < 3; i++) {
      var w = weerVoorDag(i + 1), ry = ftop + i * (fh + 6);
      s.fillStyle = "rgba(255,255,255,0.72)";
      rond(DB / 2, ry + fh / 2, DB / 2 - 16, fh / 2 - 1, 10); s.fill();
      tekenWeerIcoon(w, 40, ry + fh / 2, Math.min(fh * 0.32, 15));
      tekstLinksPassend(labels[i] + ": " + w, 66, ry + fh * 0.42, Math.min(14, Math.max(11, fh * 0.30)), "#20401f", 700, DB * 0.52);
      tekstLinksPassend(WEER_BETEKENIS[w], 66, ry + fh * 0.78, Math.min(11, Math.max(9, fh * 0.23)), "#5a7755", 500, DB - 80);
    }
    tekstPassend(AANRAAK ? "tik Terug om terug te gaan" : "Escape gaat terug", DB / 2, DH - 8, 11, "#5a7755", 500, DB - 16);
  }

  // ---------------------------------------------------------------- boekenplank
  function boekenTegels(boeken) {
    var gevonden = boeken.filter(function (b) { return b.gevonden; });
    var marge = 16, gat = 8, kol = 4;
    var top = Math.max(rasterBoven() + 6, terugKnop().y + terugKnop().h + 6);
    var onder = DH - 26;
    var b = (DB - 2 * marge - (kol - 1) * gat) / kol;
    var rijen = Math.max(1, Math.ceil(gevonden.length / kol));
    var h = Math.min(b * 1.7, (onder - top - (rijen - 1) * gat) / rijen);
    var uit = [];
    for (var i = 0; i < gevonden.length; i++) {
      var kx = marge + (i % kol) * (b + gat), ky = top + Math.floor(i / kol) * (h + gat);
      uit.push({ boek: gevonden[i], x: kx, y: ky, b: b, h: h, cx: kx + b / 2, cy: ky + h / 2 });
    }
    return uit;
  }
  function openBoek(bk) {
    var X = window.TammiExtra || {};
    if (!bk || !bk.gevonden) { klinkt("tik"); return; }
    var sc = (bk.scenes && bk.scenes.length) ? bk.scenes : [bk.tekst || ""];
    T.boekOpen = { boek: true, titel: bk.titel, scenes: sc, i: 0 };
    if (X.markeerBoekGelezen) X.markeerBoekGelezen(bk.id);
    klinkt("tik");
  }
  function volgendeBoekBlad() {
    if (!T.boekOpen) return;
    var sc = T.boekOpen.scenes || [];
    if (T.boekOpen.i < sc.length - 1) T.boekOpen.i++;
    else T.boekOpen = null;
    klinkt("tik");
  }
  function tekenBoeken() {
    var X = window.TammiExtra || {};
    var boeken = (X.boekenLijst ? X.boekenLijst(verhaalStand()) : []);
    var gelezen = (X.boekenGelezen ? X.boekenGelezen() : []);
    var gevonden = boeken.filter(function (b) { return b.gevonden; });
    menuKop("Boekenplank", gelezen.length + " van " + boeken.length + " gelezen", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    if (gevonden.length === 0) {
      tekstGewikkeld("Je boekenplank is nog leeg. Speel missies, vind een brief en lees de verhalen van het bos; ze komen hier allemaal te staan.",
        DB / 2, DH * 0.46, 14, "#20401f", 600, DB - 60, 20);
      tekstPassend(AANRAAK ? "tik Terug om terug te gaan" : "Escape gaat terug", DB / 2, DH - 12, 11, "#5a7755", 500, DB - 16);
      if (T.boekOpen) tekenVerhaalPopup(T.boekOpen);
      return;
    }
    var tegels = boekenTegels(boeken);
    var kleuren = ["#8b5a2b", "#a0522d", "#6b7a3a", "#4a6e8a", "#8a4a6a", "#7a6a2a"];
    for (var i = 0; i < tegels.length; i++) {
      var t = tegels[i], bk = t.boek;
      var isGelezen = gelezen.indexOf(bk.id) >= 0;
      s.fillStyle = kleuren[i % kleuren.length];
      rond(t.cx, t.cy, t.b / 2, t.h / 2, 4); s.fill();
      s.strokeStyle = "rgba(40,30,15,0.5)"; s.lineWidth = 1.5;
      rond(t.cx, t.cy, t.b / 2, t.h / 2, 4); s.stroke();
      s.strokeStyle = "rgba(233,169,60,0.8)"; s.lineWidth = 1.5;
      s.beginPath(); s.moveTo(t.x + 4, t.y + t.h * 0.14); s.lineTo(t.x + t.b - 4, t.y + t.h * 0.14); s.stroke();
      var regelH = Math.max(9, Math.min(11, t.b * 0.16));
      tekstGewikkeld(bk.kort || bk.titel, t.cx, t.y + t.h * 0.42, Math.min(11, Math.max(8, t.b * 0.15)), "#fff6dc", 700, t.b - 10, regelH);
      if (isGelezen) tekenVink(t.x + t.b - 10, t.y + t.h - 12, 8, "#fff6dc");
      else tekst("nieuw", t.cx, t.y + t.h - 8, 8, "rgba(255,246,220,0.85)", 600, "center");
    }
    tekstPassend(AANRAAK ? "tik een boek aan om te lezen" : "Escape gaat terug", DB / 2, DH - 12, 11, "#5a7755", 500, DB - 16);
    if (T.boekOpen) {
      var sc = T.boekOpen.scenes || [], i2 = T.boekOpen.i | 0;
      var laatste = i2 >= sc.length - 1;
      tekenVerhaalPopup({ soort: "scene", boek: true,
        titel: T.boekOpen.titel + (sc.length > 1 ? " (" + (i2 + 1) + "/" + sc.length + ")" : ""),
        tekst: sc[i2] || "", laatste: laatste });
    }
  }

  // ================================================================
  // v5.2.0: het scherm 'Verhalen' — vijf doorlopende verhaallijnen.
  // Alles wat het verhaal bewaart en ontgrendelt komt uit extra.js; hier wordt
  // het getekend en bediend. Een nieuw stuk open je met een tik; de stukken die
  // nog op slot zitten laten eerlijk zien waarom.
  // ================================================================
  function verhaalStand() {
    var st = (VOORTGANG && VOORTGANG.stand) ? VOORTGANG.stand() : {};
    var X = window.TammiExtra || {};
    st.dagen = (X.dagenInHetBos) ? X.dagenInHetBos() : 0;
    st.maand = new Date().getMonth();
    // v5.3.0: voor de legende en het diepe verhaal tellen de fossielen en de
    // kaartfragmenten mee, naast de stenen die de stand al levert.
    st.fossielen = (X.fossielSoorten) ? X.fossielSoorten() : (st.fossielen | 0);
    st.kaartfragmenten = (X.kaartfragmenten) ? X.kaartfragmenten().length : (st.kaartfragmenten | 0);
    st.jaar = (X.jaarVan) ? X.jaarVan(Date.now()) : new Date().getFullYear();
    return st;
  }
  function verhaalLijnen() {
    return [
      { id: "jaar", naam: "Een jaarverhaal", uitleg: "twaalf stukken, één voor elke maand" },
      { id: "seizoen", naam: "De seizoenen", uitleg: "een verhaal per seizoen, alleen in dat seizoen" },
      { id: "wolf", naam: "De wolf", uitleg: "wie de eindbaas is en waarom hij zo doet" },
      { id: "keuze", naam: "Het keuzeverhaal", uitleg: "vijf stukken, jij bepaalt de afloop" },
      { id: "brieven", naam: "Brieven van een onbekende", uitleg: "tien brieven onder de deur van de hut" },
      { id: "legende", naam: "De legende", uitleg: "zeven stukjes over de oude eik en de bewaker" },
      { id: "diepte", naam: "Het diepe verhaal", uitleg: "de laatste bladzijde wacht op al je fossielen" },
      { id: "dier", naam: "Een dier opvoeden", uitleg: "geef het een naam en zie het groeien" },
      { id: "seizoengevolg", naam: "Wat je deed, komt terug", uitleg: "je keuze in een seizoen, een jaar later" },
      { id: "slot", naam: "Het laatste blad", uitleg: "het slot van alle verhalen" }
    ];
  }
  function verhaalStatusTekst(id, st) {
    var X = window.TammiExtra || {};
    if (id === "jaar") {
      var n = X.jaarGelezen ? X.jaarGelezen().length : 0;
      return n + " van 12 gelezen" + (X.jaarVerhaalVolledig && X.jaarVerhaalVolledig(st.maand) ? " · compleet" : "");
    }
    if (id === "seizoen") {
      var s = seizoenHuidig();
      var g = X.seizoensverhaalGelezen ? X.seizoensverhaalGelezen(s) : 0;
      return seizoenLabel(s) + " · " + g + " van 5 gelezen";
    }
    if (id === "wolf") {
      var w = X.wolfGelezen ? X.wolfGelezen().length : 0;
      return w + " van 5 gelezen";
    }
    if (id === "keuze") {
      var kz = X.keuzeVerhaal ? X.keuzeVerhaal() : {};
      var klaar = 0;
      var lv = X.KEUZEVERHAAL || [];
      for (var i = 0; i < lv.length; i++) if (kz[String(lv[i].i)]) klaar++;
      if (klaar >= lv.length && X.keuzeVerhaalAfloop) return "afloop: " + X.keuzeVerhaalAfloop().titel;
      return klaar + " van 5 keuzes gemaakt";
    }
    if (id === "brieven") {
      var b = X.onbekendeBrievenGelezen ? X.onbekendeBrievenGelezen().length : 0;
      return b + " van 10 gelezen" + (X.onbekendeAfzenderBekend && X.onbekendeAfzenderBekend() ? " · " + X.ONBEKENDE_AFZENDER.naam : "");
    }
    if (id === "legende") {
      var lg = X.legendeGelezen ? X.legendeGelezen().length : 0;
      return lg + " van 7 stukjes" + (lg >= 7 ? " · compleet" : "");
    }
    if (id === "diepte") {
      var on = X.diepteOntbreekt ? X.diepteOntbreekt(st) : { heb: 0, nodig: 8 };
      return (X.diepteOpen && X.diepteOpen(st)) ? "alle fossielen · laatste bladzijde open"
        : "nog " + (on.nodig - on.heb) + " van " + on.nodig + " fossielen";
    }
    if (id === "dier") {
      var h = X.huisdier ? X.huisdier() : null;
      if (!h) return "nog geen dier gevonden";
      var hstap = X.huisdierStap ? X.huisdierStap(st) : 0;
      var info = X.huisdierStapInfo ? X.huisdierStapInfo(hstap) : { titel: "" };
      return h.naam + " · " + info.titel;
    }
    if (id === "seizoengevolg") {
      var sz = seizoenHuidig();
      var jaar = st.jaar || new Date().getFullYear();
      var eerder = X.seizoensGevolg ? X.seizoensGevolg(sz, jaar) : null;
      return seizoenLabel(sz) + (eerder ? " · gevolg uit " + eerder.jaar : " · maak je keuze");
    }
    if (id === "slot") {
      if (X.slotOpen && X.slotOpen()) return "alles gelezen · tik om te openen";
      var ont = X.slotOntbreekt ? X.slotOntbreekt().length : 5;
      return ont + " van 5 voorwaarden te gaan";
    }
    return "";
  }
  function verhaalRijGebied() {
    return {
      boven: Math.max(rasterBoven() + 6, terugKnop().y + terugKnop().h + 8),
      onder: rasterOnder()
    };
  }
  function verhaalLijstRijen() {
    var g = verhaalRijGebied();
    var lijnen = verhaalLijnen();
    var marge = 12, tussen = 6, h = 60;
    var uit = [];
    var y0 = g.boven - Math.round(T.verhaalScroll || 0);
    for (var i = 0; i < lijnen.length; i++) {
      uit.push({ x: marge, y: y0 + i * (h + tussen), b: DB - 2 * marge, h: h, id: lijnen[i].id });
    }
    return uit;
  }
  function verhaalLijstTotaalHoogte() {
    var n = verhaalLijnen().length, h = 60, tussen = 6;
    return n * h + (n - 1) * tussen;
  }
  function verhaalScrollMax() {
    var g = verhaalRijGebied();
    return Math.max(0, verhaalLijstTotaalHoogte() - (g.onder - g.boven));
  }
  function verhaalDetailTerug() {
    return { x: 12, y: Math.max(rasterBoven(), terugKnop().y + terugKnop().h) + 6, b: DB - 24, h: 26 };
  }
  // De stukken van een verhaallijn, elk met hun toestand (open? gelezen?), klaar
  // om te tekenen. De vorm is voor alle vijf de verhaallijnen gelijk.
  function verhaalStukkenVan(id, st) {
    var X = window.TammiExtra || {};
    var uit = [];
    if (id === "jaar") {
      var jaar = X.jaarStukken ? X.jaarStukken(st.maand) : [];
      for (var i = 0; i < jaar.length; i++) {
        uit.push({ i: jaar[i].i, titel: jaar[i].titel, open: jaar[i].open, gelezen: jaar[i].gelezen, sub: "jaar" });
      }
    } else if (id === "seizoen") {
      var seiz = ["lente", "zomer", "herfst", "winter"];
      for (var s = 0; s < seiz.length; s++) {
        var ver = X.seizoensverhaal ? X.seizoensverhaal(seiz[s]) : null;
        if (!ver) continue;
        var openS = X.seizoensverhaalLeesbaar ? X.seizoensverhaalLeesbaar(seiz[s]) : false;
        var gl = X.seizoensverhaalGelezen ? X.seizoensverhaalGelezen(seiz[s]) : 0;
        uit.push({ i: s, seiz: seiz[s], titel: seizoenLabel(seiz[s]) + " · " + ver.titel,
          open: openS, gelezen: gl >= 5, deel: gl, sub: "seizoen",
          eis: openS ? "" : "nog niet te lezen" });
      }
    } else if (id === "wolf") {
      var w = X.wolfStukken ? X.wolfStukken(st) : [];
      for (var wi = 0; wi < w.length; wi++) {
        uit.push({ i: w[wi].i, titel: w[wi].titel, open: w[wi].open, gelezen: w[wi].gelezen,
          eis: w[wi].eis, sub: "wolf" });
      }
    } else if (id === "keuze") {
      var lv = X.KEUZEVERHAAL || [];
      var kz = X.keuzeVerhaal ? X.keuzeVerhaal() : {};
      for (var ki = 0; ki < lv.length; ki++) {
        uit.push({ i: lv[ki].i, titel: (ki + 1) + ". " + lv[ki].titel, open: true,
          gelezen: !!kz[String(lv[ki].i)], sub: "keuze", kies: true });
      }
    } else if (id === "brieven") {
      var b = X.onbekendeBriefStukken ? X.onbekendeBriefStukken(st) : [];
      for (var bi = 0; bi < b.length; bi++) {
        uit.push({ i: b[bi].i, titel: "Brief " + (bi + 1), open: b[bi].leesbaar,
          gelezen: b[bi].gelezen, eis: b[bi].eis, sub: "brieven" });
      }
    }
    return uit;
  }
  function verhaalStukTegels(id, st) {
    return stukTegelsVoor(verhaalStukkenVan(id, st));
  }
  // Een raster van tegels voor een lijst stukken, van onder de terug-knop tot aan de
  // onderrand. Met `onderMarge` kun je ruimte vrijlaten voor een voetregel.
  function stukTegelsVoor(list, onderMarge) {
    var terug = verhaalDetailTerug();
    var boven = terug.y + terug.h + 8;
    var onder = rasterOnder() - (onderMarge || 0);
    var n = Math.max(1, list.length);
    var kol = n > 6 ? 2 : 1;
    var rijen = Math.ceil(n / kol);
    var marge = 12, gat = 6;
    var b = (DB - 2 * marge - (kol - 1) * gat) / kol;
    var h = Math.max(30, (onder - boven - (rijen - 1) * gat) / rijen);
    var uit = [];
    for (var i = 0; i < n; i++) {
      var cx = marge + (i % kol) * (b + gat);
      var cy = boven + Math.floor(i / kol) * (h + gat);
      uit.push({ x: cx, y: cy, b: b, h: h, stuk: list[i] });
    }
    return uit;
  }
  // Een titel in een tegel: wikkel hem en krimp de letters tot het hele blok in
  // de beschikbare hoogte past. Zo loopt een lange maandtitel nooit over de
  // regel eronder.
  function verhaalWikkelKrimp(tekst, maxB, maxH, maxMaat) {
    var maat = Math.min(maxMaat, Math.max(9, Math.round(maxH * 0.5)));
    var w, lh;
    for (;;) {
      w = wikkelRegels(tekst, maat, 800, maxB);
      lh = Math.max(10, Math.round(w.maat * 1.2));
      if (w.regels.length * lh <= maxH || w.maat <= 9) break;
      maat -= 1;
      if (maat < 9) break;
    }
    return { regels: w.regels, maat: w.maat, lh: lh };
  }
  function tekenVerhaalTegel(t) {
    var st = t.stuk;
    var rand = st.gelezen ? "rgba(52,90,44,0.55)" : (st.open ? "rgba(52,90,44,0.28)" : "rgba(110,116,106,0.35)");
    tegelVlak(t, st.gelezen ? "rgba(214,236,205,0.94)" : (st.open ? "rgba(255,255,255,0.92)" : "rgba(228,230,224,0.72)"), rand);
    var cx = t.x + t.b / 2, maxB = t.b - 16;
    var pad = Math.max(5, t.h * 0.10);
    var statusMaat = Math.min(11, Math.max(9, t.h * 0.18));
    var statusTop = t.y + t.h - pad - statusMaat * 1.4;
    var titelRuimte = Math.max(12, statusTop - (t.y + pad));
    var w = verhaalWikkelKrimp(st.titel, maxB, titelRuimte, 14);
    var blokH = w.regels.length * w.lh;
    var startY = t.y + pad + Math.max(0, (titelRuimte - blokH) / 2) + w.maat;
    s.textAlign = "center"; s.textBaseline = "alphabetic";
    s.font = "800 " + w.maat + "px system-ui, Segoe UI, Roboto, sans-serif";
    for (var r = 0; r < w.regels.length; r++) {
      s.fillStyle = st.open ? "#20401f" : "#7a827a";
      s.fillText(w.regels[r], cx, startY + r * w.lh);
    }
    var regel, kleur;
    if (!st.open) { regel = st.eis || "nog niet te lezen"; kleur = "#8a8f86"; }
    else if (st.sub === "seizoen") { regel = st.gelezen ? "✓ gelezen" : (st.deel > 0 ? st.deel + " van 5 gelezen" : "tik om te lezen"); kleur = st.gelezen ? "#2e6b2a" : "#3c5a37"; }
    else if (st.gelezen) { regel = st.sub === "keuze" ? "✓ gekozen" : "✓ gelezen"; kleur = "#2e6b2a"; }
    else { regel = st.sub === "keuze" ? "tik om te lezen en te kiezen" : "tik om te lezen"; kleur = "#3c5a37"; }
    tekstPassend(regel, cx, t.y + t.h - pad, statusMaat, kleur, 500, maxB);
  }
  // Het verhaal dat je opent, om te lezen. Elke verhaallijn levert dezelfde vorm:
  // een titel en een reeks bladzijden. Bij het keuzeverhaal hoort bij een stuk een
  // keuze; pas als je gekozen hebt, ga je verder.
  function openVerhaalReader(id, param) {
    var X = window.TammiExtra || {};
    var bl = null;
    if (id === "jaar") {
      var jv = X.JAARVERHAAL || [];
      var stuk = jv[param | 0];
      if (!stuk) { klinkt("tik"); return; }
      bl = { id: "jaar", titel: stuk.titel, scenes: [{ tekst: stuk.tekst }], i: 0 };
    } else if (id === "seizoen") {
      var ver = X.seizoensverhaal ? X.seizoensverhaal(param) : null;
      if (!ver) { klinkt("tik"); return; }
      bl = { id: "seizoen", seiz: param, titel: ver.titel + " (" + seizoenLabel(param) + ")",
        scenes: ver.stukjes.map(function (tx) { return { tekst: tx }; }), i: 0 };
    } else if (id === "wolf") {
      var wv = X.WOLF_VERHAAL || [];
      var ws = wv[param | 0];
      if (!ws) { klinkt("tik"); return; }
      bl = { id: "wolf", titel: ws.titel, scenes: [{ tekst: ws.tekst }], i: 0 };
    } else if (id === "keuze") {
      var lv = X.KEUZEVERHAAL || [];
      var scenes = [];
      for (var i = 0; i < lv.length; i++) {
        scenes.push({ tekst: lv[i].tekst, vraag: lv[i].vraag, opties: lv[i].opties, moment: lv[i].i });
      }
      bl = { id: "keuze", titel: "Het keuzeverhaal", scenes: scenes, i: param | 0 };
    } else if (id === "brieven") {
      var bv = X.ONBEKENDE_BRIEVEN || [];
      var bs = bv[param | 0];
      if (!bs) { klinkt("tik"); return; }
      bl = { id: "brieven", titel: "Brief " + ((param | 0) + 1) + " van een onbekende", scenes: [{ tekst: bs.tekst }], i: 0 };
    } else if (id === "legende") {
      var lg = X.LEGENDE || [];
      var ls = lg[param | 0];
      if (!ls) { klinkt("tik"); return; }
      bl = { id: "legende", stuk: param | 0, titel: ls.titel, scenes: [{ tekst: "(" + ls.bron + ") " + ls.tekst }], i: 0 };
    } else if (id === "diepte") {
      var dv = X.DIEPTE_VERHAAL || [];
      var ds = dv[param | 0];
      if (!ds) { klinkt("tik"); return; }
      bl = { id: "diepte", stuk: param | 0, titel: ds.titel, scenes: [{ tekst: ds.tekst }], i: 0 };
    } else if (id === "dier") {
      var hv = X.HUISDIER_STAPPEN || [];
      var hl = hv[param | 0];
      if (!hl) { klinkt("tik"); return; }
      bl = { id: "dier", titel: X.huisdierNaam ? X.huisdierNaam() : "Je dier", scenes: [{ tekst: hl.zin + " (" + hl.reactie + ")" }], i: 0 };
    }
    if (!bl) { klinkt("tik"); return; }
    T.verhaalLees = bl;
    klinkt("tik");
  }
  // Onthoud welk stuk je gelezen hebt (het keuzeverhaal bewaart zijn keuzes apart).
  function markeerVerhaalStuk(bl, i) {
    var X = window.TammiExtra || {};
    if (!bl) return;
    if (bl.id === "jaar" && X.markeerJaarGelezen) X.markeerJaarGelezen(i);
    else if (bl.id === "seizoen" && X.markeerSeizoensStukGelezen) X.markeerSeizoensStukGelezen(bl.seiz, i);
    else if (bl.id === "wolf" && X.markeerWolfGelezen) X.markeerWolfGelezen(i);
    else if (bl.id === "brieven" && X.markeerOnbekendeBrief) X.markeerOnbekendeBrief(i);
    else if (bl.id === "legende" && X.markeerLegendeGelezen) X.markeerLegendeGelezen(bl.stuk);
    else if (bl.id === "diepte" && X.markeerDiepteGelezen) X.markeerDiepteGelezen(bl.stuk);
  }
  function verhaalKeuzeGemaakt(sc) {
    var X = window.TammiExtra || {};
    if (!sc || !sc.opties) return true;
    var kz = X.keuzeVerhaal ? X.keuzeVerhaal() : {};
    return !!kz[String(sc.moment)];
  }
  function verhaalLeesVooruit(bl) {
    var X = window.TammiExtra || {};
    markeerVerhaalStuk(bl, bl.i);
    // Het keuzeverhaal: na het laatste stuk komt de afloop erbij, als je klaar bent.
    // Daarachter nog één blad met wat het bos ervan onthoudt: de afloop komt zo ook
    // als zin van een personage terug.
    if (bl.id === "keuze" && bl.i >= bl.scenes.length - 1) {
      if (!bl.afloopToe && X.keuzeVerhaalCompleet && X.keuzeVerhaalCompleet()) {
        var af = X.keuzeVerhaalAfloop();
        bl.scenes.push({ tekst: af.tekst });
        var bz = X.keuzeVerhaalBoszin ? X.keuzeVerhaalBoszin(af.sleutel) : "";
        if (bz) bl.scenes.push({ tekst: bz });
        bl.afloopToe = true;
        bl.i++;
        klinkt("tik");
        return;
      }
      T.verhaalLees = null;
      klinkt("tik");
      return;
    }
    if (bl.i < bl.scenes.length - 1) { bl.i++; klinkt("tik"); return; }
    T.verhaalLees = null;
    klinkt("tik");
  }
  function kiesVerhaalKeuze(bl, welke) {
    var X = window.TammiExtra || {};
    var sc = bl && bl.scenes ? bl.scenes[bl.i] : null;
    if (!sc || !sc.opties) return;
    var opt = sc.opties[welke];
    if (opt && X.zetKeuzeVerhaal) X.zetKeuzeVerhaal(sc.moment, opt.sleutel);
    markeerVerhaalStuk(bl, bl.i);
    if (bl.i < bl.scenes.length - 1) bl.i++;
    klinkt("tik");
  }
  function tekenVerhaalLees() {
    var bl = T.verhaalLees;
    if (!bl) return;
    var sc = bl.scenes[bl.i];
    if (!sc) { T.verhaalLees = null; return; }
    markeerVerhaalStuk(bl, bl.i);
    var meerBladen = bl.scenes.length > 1;
    var kop = bl.titel + (meerBladen ? " (" + (bl.i + 1) + "/" + bl.scenes.length + ")" : "");
    if (sc.opties && !verhaalKeuzeGemaakt(sc)) {
      tekenVerhaalPopup({ soort: "tweedeling", titel: kop, vraag: sc.vraag, opties: sc.opties });
    } else {
      tekenVerhaalPopup({ soort: "scene", titel: kop, tekst: sc.tekst,
        laatste: bl.i >= bl.scenes.length - 1 });
    }
  }
  // De bediening van het leesvenster: eerst de keuzeknoppen, anders verder bladeren.
  function verhaalLeesTik(p) {
    var bl = T.verhaalLees;
    if (!bl) return false;
    var sc = bl.scenes[bl.i];
    if (!sc) { T.verhaalLees = null; return true; }
    if (sc.opties && !verhaalKeuzeGemaakt(sc)) {
      var k = verhaalKaart({ soort: "tweedeling", vraag: sc.vraag });
      if (inKnop(tweedelingKnopA(k), p)) { kiesVerhaalKeuze(bl, 0); return true; }
      if (inKnop(tweedelingKnopB(k), p)) { kiesVerhaalKeuze(bl, 1); return true; }
      return true;   // de rest van het scherm ligt onder het kaartje
    }
    verhaalLeesVooruit(bl);
    return true;
  }
  function tekenVerhalen() {
    var X = window.TammiExtra || {};
    var st = verhaalStand();
    menuKop("Verhalen van het bos", "tien verhalen die met je meegroeien", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    if (T.verhaalOpen == null) {
      // Een scrollbare lijst: de rij-actie volgt pas op pointerup, zodat een veegje
      // niet meteen een verhaal opent (zie de pointerdown/move/up hieronder).
      var g = verhaalRijGebied();
      var lijnen = verhaalLijnen();
      var rijen = verhaalLijstRijen();
      s.save();
      s.beginPath(); s.rect(0, g.boven, DB, g.onder - g.boven); s.clip();
      for (var i = 0; i < rijen.length; i++) {
        var t = rijen[i];
        if (t.y + t.h < g.boven || t.y > g.onder) continue;
        tegelVlak(t, "rgba(255,255,255,0.92)", "rgba(52,90,44,0.28)");
        tekstPassend(lijnen[i].naam, t.x + t.b / 2, t.y + t.h * 0.36, Math.min(16, Math.max(12, t.h * 0.28)), "#20401f", 800, t.b - 20);
        tekstPassend(lijnen[i].uitleg, t.x + t.b / 2, t.y + t.h * 0.60, Math.min(11, Math.max(9, t.h * 0.19)), "#5a7755", 500, t.b - 20);
        tekstPassend(verhaalStatusTekst(t.id, st), t.x + t.b / 2, t.y + t.h * 0.84, Math.min(11, Math.max(9, t.h * 0.19)), "#3c5a37", 600, t.b - 20);
      }
      s.restore();
      var sm = verhaalScrollMax();
      if (sm > 0) {
        var vensterH = g.onder - g.boven;
        var barH = Math.max(28, vensterH * vensterH / (vensterH + sm));
        var barY = g.boven + ((T.verhaalScroll || 0) / sm) * (vensterH - barH);
        s.fillStyle = "rgba(46,107,42,0.35)";
        rond(DB - 5, barY + barH / 2, 2.5, barH / 2, 3); s.fill();
      }
      tekstPassend(AANRAAK ? "tik een verhaal aan" : "kies een verhaal", DB / 2, DH - 12, 11, "#5a7755", 500, DB - 16);
    } else {
      var id = verhaalLijnen()[T.verhaalOpen];
      var terug = verhaalDetailTerug();
      knopVlak(terug, "rgba(52,90,44,0.12)", "#20401f", "‹ de verhalen");
      if (id.id === "legende") tekenLegendeDetail(st);
      else if (id.id === "diepte") tekenDiepteDetail(st);
      else if (id.id === "dier") tekenDierDetail(st);
      else if (id.id === "seizoengevolg") tekenSeizoengevolgDetail(st);
      else if (id.id === "slot") tekenSlotDetail(st);
      else {
        var tegels = verhaalStukTegels(id.id, st);
        for (var k = 0; k < tegels.length; k++) tekenVerhaalTegel(tegels[k]);
      }
      var eigenVoettekst = (id.id === "dier" || id.id === "seizoengevolg" || id.id === "slot" ||
        id.id === "legende" || id.id === "diepte");
      if (!eigenVoettekst) tekstPassend(AANRAAK ? "tik een stuk aan" : "Escape gaat terug", DB / 2, DH - 12, 11, "#5a7755", 500, DB - 16);
    }
    tekenVerhaalLees();
    if (T.dierNaamInvoer) tekenDierNaamInvoer();
  }

  // ---------------------------------------------------------------- v5.3.0: de vijf nieuwe verhalen
  // Elke nieuwe verhaallijn heeft een eigen detailscherm. De stukken komen uit
  // extra.js; hier wordt het getekend en bediend.

  // -------- de legende: zeven stukjes, gevonden in boeken en op stenen --------
  function tekenLegendeDetail(st) {
    var X = window.TammiExtra || {};
    var stukken = X.legendeStukken ? X.legendeStukken(st) : [];
    var tegels = stukTegelsVoor(stukken, 18);
    for (var i = 0; i < tegels.length; i++) tekenVerhaalTegel(tegels[i]);
    var n = X.legendeGelezen ? X.legendeGelezen().length : 0;
    tekstPassend(n >= 7 ? "De zeven stukjes samen vertellen één verhaal." :
      "Samen vertelt de legende één verhaal.",
      DB / 2, DH - 12, 11, "#3c5a37", 600, DB - 16);
  }
  function legendeTik(p, st) {
    var X = window.TammiExtra || {};
    var stukken = X.legendeStukken ? X.legendeStukken(st) : [];
    var tegels = stukTegelsVoor(stukken, 18);
    for (var i = 0; i < tegels.length; i++) {
      if (inTegel(tegels[i], p)) {
        var sk = tegels[i].stuk;
        if (!sk.open) { meldKort("Nog niet gevonden: " + sk.eis + "."); klinkt("tik"); return; }
        openVerhaalReader("legende", sk.i);
        return;
      }
    }
  }

  // -------- het diepe verhaal: laatste bladzijde pas met alle fossielen --------
  function tekenDiepteDetail(st) {
    var X = window.TammiExtra || {};
    var bladen = X.diepteBladen ? X.diepteBladen(st) : [];
    var tegels = stukTegelsVoor(bladen, 18);
    for (var i = 0; i < tegels.length; i++) tekenVerhaalTegel(tegels[i]);
    var on = X.diepteOntbreekt ? X.diepteOntbreekt(st) : { tekst: "" };
    var open = X.diepteOpen && X.diepteOpen(st);
    tekstPassend(on.tekst, DB / 2, DH - 12, 11, open ? "#2e6b2a" : "#8a8f86", 600, DB - 16);
  }
  function diepteTik(p, st) {
    var X = window.TammiExtra || {};
    var bladen = X.diepteBladen ? X.diepteBladen(st) : [];
    var tegels = stukTegelsVoor(bladen, 18);
    for (var i = 0; i < tegels.length; i++) {
      if (inTegel(tegels[i], p)) {
        var bd = tegels[i].stuk;
        if (!bd.open) { meldKort("De laatste bladzijde opent pas met alle fossielen."); klinkt("tik"); return; }
        openVerhaalReader("diepte", bd.i);
        return;
      }
    }
  }

  // -------- het dier dat je opvoedt --------
  function dierVak() {
    var terug = verhaalDetailTerug();
    var boven = terug.y + terug.h + 10;
    var onder = rasterOnder();
    return { boven: boven, onder: onder, midX: DB / 2, midY: boven + (onder - boven) * 0.40 };
  }
  function dierVindKnop() {
    var v = dierVak();
    var b = Math.min(230, DB - 60), h = 42;
    return { x: (DB - b) / 2, y: v.midY + 36, b: b, h: h };
  }
  // Een jonge hond, met paden getekend. Het dier groeit zichtbaar met de stap:
  // de pup is klein en speels, de volwassen hond groot en rustig.
  function tekenHond(x, y, maat, stap) {
    var schaal = 0.60 + (stap | 0) * 0.14;   // pup 0.60, halfwas 0.74, bijna 0.88, volwassen 1.02
    var m = maat * schaal;
    var bruin = stap >= 2 ? "#8a5a30" : "#9a6a3a";
    var donker = "#6a4423";
    s.save(); s.translate(x, y);
    // schaduw
    s.fillStyle = "rgba(0,0,0,0.12)";
    s.beginPath(); s.ellipse(0, m * 0.72, m * 0.9, m * 0.16, 0, 0, 7); s.fill();
    // poten
    s.fillStyle = donker;
    s.fillRect(-m * 0.55, m * 0.28, m * 0.16, m * 0.44);
    s.fillRect(-m * 0.18, m * 0.30, m * 0.16, m * 0.42);
    s.fillRect(m * 0.16, m * 0.30, m * 0.16, m * 0.42);
    s.fillRect(m * 0.5, m * 0.28, m * 0.16, m * 0.44);
    // lijf
    s.fillStyle = bruin;
    s.beginPath(); s.ellipse(0, m * 0.05, m * 0.72, m * 0.42, 0, 0, 7); s.fill();
    // staart
    s.strokeStyle = bruin; s.lineWidth = Math.max(3, m * 0.10); s.lineCap = "round";
    s.beginPath(); s.moveTo(-m * 0.66, m * 0.0); s.quadraticCurveTo(-m * 1.0, -m * 0.2, -m * 0.9, -m * 0.55); s.stroke();
    // kop
    s.fillStyle = bruin;
    s.beginPath(); s.arc(m * 0.62, -m * 0.30, m * 0.38, 0, 7); s.fill();
    // snuit
    s.fillStyle = donker;
    s.beginPath(); s.ellipse(m * 0.9, -m * 0.20, m * 0.2, m * 0.15, 0, 0, 7); s.fill();
    // oren
    s.fillStyle = donker;
    s.beginPath(); s.moveTo(m * 0.42, -m * 0.5); s.lineTo(m * 0.34, -m * 0.86); s.lineTo(m * 0.6, -m * 0.62); s.closePath(); s.fill();
    s.beginPath(); s.moveTo(m * 0.8, -m * 0.55); s.lineTo(m * 0.92, -m * 0.88); s.lineTo(m * 0.66, -m * 0.66); s.closePath(); s.fill();
    // oog
    s.fillStyle = "#20130a";
    s.beginPath(); s.arc(m * 0.72, -m * 0.34, m * 0.06, 0, 7); s.fill();
    // neus
    s.fillStyle = "#20130a";
    s.beginPath(); s.arc(m * 1.02, -m * 0.22, m * 0.05, 0, 7); s.fill();
    // halsband (vanaf halfwas)
    if ((stap | 0) >= 1) { s.strokeStyle = "#c0392b"; s.lineWidth = Math.max(2, m * 0.07); s.beginPath(); s.arc(m * 0.34, -m * 0.02, m * 0.2, 0, 7); s.stroke(); }
    s.restore();
  }
  function tekenDierDetail(st) {
    var X = window.TammiExtra || {};
    var v = dierVak();
    var h = X.huisdier ? X.huisdier() : null;
    if (!h) {
      tekstPassend("Een dier opvoeden", DB / 2, v.boven + 8, 18, "#20401f", 800, DB - 30);
      tekstGewikkeld("Bij de beek zit een jong hondje alleen in het riet. Het kijkt je aan en durft niet dichterbij te komen. Als je het oppakt, mag je het een naam geven.",
        DB / 2, v.boven + 34, 14, "#20401f", 600, DB - 40, 20);
      knopVlak(dierVindKnop(), "#2e6b2a", "#fff", "Vind het hondje");
      tekstPassend(AANRAAK ? "tik om het hondje te vinden" : "vind het hondje", DB / 2, DH - 12, 11, "#5a7755", 500, DB - 16);
      return;
    }
    var stap = X.huisdierStap ? X.huisdierStap(st) : 0;
    var info = X.huisdierStapInfo ? X.huisdierStapInfo(stap) : { titel: "", reactie: "", zin: "" };
    tekstPassend(h.naam, DB / 2, v.boven + 10, 20, "#20401f", 800, DB - 30);
    tekstPassend(info.titel + " · " + info.reactie, DB / 2, v.boven + 32, 13, "#2e6b2a", 700, DB - 30);
    tekenHond(v.midX, v.midY, Math.min(DB * 0.30, (v.onder - v.boven) * 0.30), stap);
    // Van onderaf opbouwen, zodat de regels elkaar nooit raken: groei onderaan,
    // daarboven de zin van het personage (gewikkeld), en bovenaan de reactie.
    var stat = (X.huisdierVolwassen && X.huisdierVolwassen(st))
      ? "Volwassen: loopt met je mee door het bos"
      : "nog " + (X.huisdierTotVolgende ? X.huisdierTotVolgende(st) : 0) + " missies tot de volgende groeistap";
    var gez = X.huisdierGezinZin ? X.huisdierGezinZin(h.naam) : "";
    var regi = wikkelRegels(info.zin, 13, 600, DB - 44).regels;
    var yb = v.onder - 20;
    tekstPassend(stat, DB / 2, yb, 12, "#2e6b2a", 700, DB - 30); yb -= 22;
    if (gez) {
      var gz = wikkelRegels(gez, 12, 600, DB - 36).regels;
      for (var gi = gz.length - 1; gi >= 0; gi--) { tekstPassend(gz[gi], DB / 2, yb, 12, "#6a4a12", 600, DB - 36); yb -= 16; }
      yb -= 6;
    }
    for (var ri = regi.length - 1; ri >= 0; ri--) { tekstPassend(regi[ri], DB / 2, yb, 13, "#3c5a37", 600, DB - 36); yb -= 17; }
    tekstPassend(AANRAAK ? "tik op je dier om te zien wat het doet" : "Escape gaat terug", DB / 2, DH - 12, 11, "#5a7755", 500, DB - 16);
  }
  function dierTik(p, st) {
    var X = window.TammiExtra || {};
    var h = X.huisdier ? X.huisdier() : null;
    if (!h) {
      if (inTegel(dierVindKnop(), p)) { klinkt("vondst"); T.dierNaamInvoer = { tekst: "" }; return; }
      return;
    }
    var v = dierVak();
    // Tik op het dier zelf: laat zien wat het doet.
    if (p.y >= v.boven && p.y <= v.midY + (v.onder - v.boven) * 0.30) {
      openVerhaalReader("dier", X.huisdierStap ? X.huisdierStap(st) : 0);
    }
  }
  function dierNaamKlaar() {
    var X = window.TammiExtra || {};
    var nm = ((T.dierNaamInvoer && T.dierNaamInvoer.tekst) || "").trim();
    if (!nm) { meldKort("Typ eerst een naam voor je hondje."); return; }
    var st = verhaalStand();
    if (X.adopteerDier) X.adopteerDier(nm, st.missies || 0);
    T.dierNaamInvoer = null;
    klinkt("vondst");
    meldKort("Je hondje heet nu " + nm + ".");
  }
  function tekenDierNaamInvoer() {
    s.fillStyle = "rgba(10,18,10,0.55)"; s.fillRect(0, 0, DB, DH);
    var b = Math.min(DB - 40, 320), h = 150;
    var cx = DB / 2, cy = DH / 2;
    s.fillStyle = "#f2efe0"; rond(cx, cy, b / 2, h / 2, 16); s.fill();
    s.strokeStyle = "#2e6b2a"; s.lineWidth = 3; rond(cx, cy, b / 2, h / 2, 16); s.stroke();
    tekstPassend("Geef je hondje een naam", cx, cy - h / 2 + 26, 15, "#20401f", 800, b - 24);
    var vb = b - 60, vh = 34, vx = cx - vb / 2, vy = cy - 8;
    s.fillStyle = "#ffffff"; rond(cx, vy + vh / 2, vb / 2, vh / 2, 8); s.fill();
    s.strokeStyle = "rgba(52,90,44,0.5)"; s.lineWidth = 1.5; rond(cx, vy + vh / 2, vb / 2, vh / 2, 8); s.stroke();
    var tekst = (T.dierNaamInvoer && T.dierNaamInvoer.tekst) || "";
    s.textAlign = "center"; s.textBaseline = "alphabetic";
    s.fillStyle = tekst ? "#20401f" : "#9aa39a";
    s.font = "700 17px system-ui, Segoe UI, Roboto, sans-serif";
    var caret = (Math.floor(Date.now() / 500) % 2) ? "|" : "";
    s.fillText((tekst || "typ een naam") + caret, cx, vy + vh / 2 + 6);
    tekstPassend("Enter is klaar · Escape stopt", cx, cy + h / 2 - 16, 11, "#5a7755", 600, b - 24);
  }

  // -------- een verhaal dat terugkomt in een volgend seizoen --------
  function seizoenKeuzeKnoppen() {
    var b = Math.min(280, DB - 60), hh = 42;
    var y0 = DH * 0.44;
    return [
      { x: (DB - b) / 2, y: y0, b: b, h: hh },
      { x: (DB - b) / 2, y: y0 + hh + 10, b: b, h: hh }
    ];
  }
  function tekenSeizoengevolgDetail(st) {
    var X = window.TammiExtra || {};
    var seiz = seizoenHuidig();
    var jaar = st.jaar || new Date().getFullYear();
    var kz = X.seizoenKeuze ? X.seizoenKeuze(seiz) : null;
    var terug = verhaalDetailTerug();
    var boven = terug.y + terug.h + 12;
    tekstPassend(seizoenLabel(seiz) + ", " + jaar, DB / 2, boven + 8, 18, "#20401f", 800, DB - 30);
    if (!kz) { tekstPassend("Er is nu geen seizoenskeuze te maken.", DB / 2, boven + 40, 13, "#5a7755", 600, DB - 30); return; }
    var vr = wikkelRegels(kz.vraag, 14, 600, DB - 36).regels;
    for (var i = 0; i < vr.length; i++) tekstPassend(vr[i], DB / 2, boven + 34 + i * 18, 14, "#3c5a37", 600, DB - 36);
    var gedaan = X.seizoensKeuzeGedaan ? X.seizoensKeuzeGedaan(seiz, jaar) : null;
    var knoppen = seizoenKeuzeKnoppen();
    if (gedaan) {
      var lab = gedaan;
      for (var o = 0; o < kz.opties.length; o++) if (kz.opties[o].sleutel === gedaan) lab = kz.opties[o].label;
      tekstGewikkeld("Deze keer koos je: " + lab + ". Volgend jaar zie je wat dat heeft gedaan.",
        DB / 2, knoppen[0].y, 14, "#2e6b2a", 700, DB - 36, 19);
    } else {
      for (var k = 0; k < knoppen.length; k++) knopVlak(knoppen[k], "#2e6b2a", "#fff", kz.opties[k].label);
    }
    // Het gevolg uit een vorig jaar, of de uitleg dat het nog komt.
    var gv = X.seizoensGevolg ? X.seizoensGevolg(seiz, jaar) : null;
    var gy = DH - 104;
    if (gv && gv.tekst) {
      s.fillStyle = "rgba(52,90,44,0.12)";
      rond(DB / 2, gy + 26, Math.min(DB / 2 - 12, 250), 40, 12); s.fill();
      tekstPassend("Vorig jaar (" + gv.jaar + ")", DB / 2, gy + 8, 12, "#2e6b2a", 700, DB - 30);
      var gr = wikkelRegels(gv.tekst, 12, 600, DB - 48).regels;
      for (var q = 0; q < gr.length; q++) tekstPassend(gr[q], DB / 2, gy + 26 + q * 15, 12, "#20401f", 600, DB - 40);
    } else {
      tekstGewikkeld("Wat je dit seizoen doet, komt terug als hetzelfde seizoen volgend jaar weer begint.",
        DB / 2, gy + 20, 12, "#5a7755", 600, DB - 36, 16);
    }
    tekstPassend(AANRAAK ? "tik je keuze aan" : "kies met de pijltjes", DB / 2, DH - 12, 11, "#5a7755", 500, DB - 16);
  }
  function seizoengevolgTik(p, st) {
    var X = window.TammiExtra || {};
    var seiz = seizoenHuidig();
    var jaar = st.jaar || new Date().getFullYear();
    var kz = X.seizoenKeuze ? X.seizoenKeuze(seiz) : null;
    if (!kz) return;
    if (X.seizoensKeuzeGedaan && X.seizoensKeuzeGedaan(seiz, jaar)) return;
    var knoppen = seizoenKeuzeKnoppen();
    for (var i = 0; i < knoppen.length; i++) {
      if (inTegel(knoppen[i], p)) {
        if (X.bewaarSeizoensKeuze) X.bewaarSeizoensKeuze(seiz, kz.opties[i].sleutel, jaar);
        meldKort("Je koos: " + kz.opties[i].label + ".");
        klinkt("vondst");
        return;
      }
    }
  }

  // -------- het slot: 'Het laatste blad' --------
  function tekenSlotDetail(st) {
    var X = window.TammiExtra || {};
    var terug = verhaalDetailTerug();
    var boven = terug.y + terug.h + 12;
    var onder = rasterOnder();
    if (X.slotOpen && X.slotOpen()) {
      var blik = X.slotTerugblik ? X.slotTerugblik(st) : {};
      var naam = (window.TammiInst && window.TammiInst.naamTammi) ? window.TammiInst.naamTammi() : "Tammi";
      tekstPassend("Het laatste blad", DB / 2, boven + 12, 22, "#20401f", 800, DB - 30);
      var regels = [];
      regels.push(naam + ", je hebt de hele verhalenlijn bij elkaar gelezen. Alles wat het bos bewaart, komt hier samen.");
      if (blik.keuzeAfloop) regels.push("Je keuzeverhaal eindigde als '" + blik.keuzeAfloop + "'. Dolf draagt die afloop nog elke dag mee in het bos.");
      if (blik.huisdierNaam) regels.push("Je dier " + blik.huisdierNaam + " groeide naast je op en loopt nu met je mee door het bos.");
      for (var i = 0; i < (blik.seizoenskeuzes || []).length; i++) {
        var sk = blik.seizoenskeuzes[i];
        regels.push("In " + sk.seizoen + " " + sk.jaar + " koos je: " + sk.label + ".");
      }
      var y = boven + 40;
      for (var r = 0; r < regels.length && y < onder - 24; r++) {
        var w = wikkelRegels(regels[r], 13, 600, DB - 34);
        for (var wl = 0; wl < w.regels.length && y < onder - 24; wl++) { tekstPassend(w.regels[wl], DB / 2, y, 13, "#20401f", 600, DB - 34); y += 17; }
        y += 6;
      }
      // bewaar de afloop ook als een blijvend teken
      var slot = X.legendeCompleet && X.legendeCompleet() ? "De eik waakt nog. Net als de bewaker die niemand begreep." : "Het bos bewaart alles wat je het gaf.";
      tekstPassend(slot, DB / 2, onder + 4 < DH - 16 ? onder + 4 : DH - 26, 11, "#3c5a37", 600, DB - 20);
      return;
    }
    tekstPassend("Het laatste blad", DB / 2, boven + 8, 20, "#20401f", 800, DB - 30);
    var inleid = "Dit slot opent als je de hele verhalenlijn hebt gelezen. Dit ontbreekt nog:";
    var inl = wikkelRegels(inleid, 13, 600, DB - 36);
    var iy = boven + 30;
    for (var ii = 0; ii < inl.regels.length; ii++) { tekstPassend(inl.regels[ii], DB / 2, iy, 13, "#3c5a37", 600, DB - 36); iy += 17; }
    var vs = X.slotVoorwaarden ? X.slotVoorwaarden() : [];
    var ry = iy + 16;
    for (var v = 0; v < vs.length; v++) {
      var vak = { x: 20, y: ry - 10, b: 20, h: 20 };
      s.fillStyle = vs[v].klaar ? "rgba(46,107,42,0.85)" : "rgba(120,124,116,0.30)";
      rond(vak.x + vak.b / 2, vak.y + vak.h / 2, vak.b / 2, vak.h / 2, 5); s.fill();
      if (vs[v].klaar) tekenVink(vak.x + vak.b / 2, vak.y + vak.h / 2, 16, "#fff");
      tekstLinksPassend(vs[v].tekst, 52, ry + 4, 14, vs[v].klaar ? "#2e6b2a" : "#5a5f58", 600, DB - 70);
      ry += 30;
    }
    tekstPassend(AANRAAK ? "lees verder en kom terug" : "Escape gaat terug", DB / 2, DH - 12, 11, "#5a7755", 500, DB - 16);
  }

  // ---------------------------------------------------------------- bos-tuin
  function tuinPlantKnoppen() {
    var marge = 18, gat = 8, n = 3, y = DH - 46, h = 30;
    var b = (DB - 2 * marge - (n - 1) * gat) / n;
    return [
      { soort: "eikel", label: "Eikel", x: marge, y: y, b: b, h: h },
      { soort: "bes", label: "Bes", x: marge + (b + gat), y: y, b: b, h: h },
      { soort: "zaadje", label: "Zaadje", x: marge + 2 * (b + gat), y: y, b: b, h: h }
    ];
  }
  function tekenTuin() {
    // Het seizoen bepaalt hoe de planten eruitzien; de Bosgroen-vacht laat ze een
    // dag sneller groeien.
    var seiz = (window.TammiExtra && window.TammiExtra.seizoenNu) ? window.TammiExtra.seizoenNu() : "zomer";
    var dagBonus = vachtIs("bos") ? 1 : 0;
    var tuin = (window.TammiExtra && window.TammiExtra.tuinMetStadium) ? window.TammiExtra.tuinMetStadium(Date.now(), dagBonus) : [];
    menuKop("Tuin", tuin.length + " planten · het is " + seiz, T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    if (T.certBoodschap) tekstPassend(T.certBoodschap, DB / 2, rasterBoven() - 12, 12, "#2e6b2a", 700, DB - 24);
    // raster met plekken
    var kol = 4, rij = 3, totaal = kol * rij;
    var boven = rasterBoven() + 6, onder = tuinPlantKnoppen()[0].y - 12;
    var marge = 16, gat = 8;
    var bw = (DB - 2 * marge - (kol - 1) * gat) / kol;
    var bh = (onder - boven - (rij - 1) * gat) / rij;
    for (var s2 = 0; s2 < totaal; s2++) {
      var cx = marge + (s2 % kol) * (bw + gat) + bw / 2;
      var cy = boven + Math.floor(s2 / kol) * (bh + gat) + bh / 2;
      rond(cx, cy, bw / 2, bh / 2, 10);
      s.fillStyle = "rgba(120,90,55,0.32)"; s.fill();
      s.strokeStyle = "rgba(90,70,45,0.35)"; s.lineWidth = 1.5;
      rond(cx, cy, bw / 2, bh / 2, 10); s.stroke();
      if (tuin[s2]) tekenTuinPlant(tuin[s2].soort, tuin[s2].stap, cx, cy + bh / 2 - 8, Math.min(bw, bh) * 0.36, seiz);
    }
    if (tuin.length === 0) tekstPassend("Je tuin is nog leeg. Plant iets dat je vindt!",
      DB / 2, boven + 24, 13, "#3c5a37", 600, DB - 30);
    // plantknoppen
    var pkn = tuinPlantKnoppen();
    for (var pk = 0; pk < pkn.length; pk++) {
      knopVlak(pkn[pk], "rgba(255,255,255,0.9)", "#2e6b2a", "Plant " + pkn[pk].label);
    }
  }
  // Een plant in zijn seizoenskleed: in de lente bloesem, in de zomer vol blad en
  // vruchten, in de herfst verkleurend blad, in de winter kaal met sneeuw.
  function tekenTuinPlant(soort, stap, x, y, maat, seiz) {
    var s3 = seiz || ((window.TammiExtra && window.TammiExtra.seizoenNu) ? window.TammiExtra.seizoenNu() : "zomer");
    s.save(); s.translate(x, y);
    if (stap <= 0) {
      // zaadje
      s.fillStyle = soort === "bes" ? "#c0392b" : (soort === "zaadje" ? "#d8c070" : "#8a5a2b");
      s.beginPath(); s.ellipse(0, -4, maat * 0.34, maat * 0.46, 0, 0, 7); s.fill();
      if (s3 === "winter") { s.fillStyle = "rgba(255,255,255,0.85)"; s.beginPath(); s.ellipse(0, -maat * 0.5, maat * 0.5, maat * 0.16, 0, 0, 7); s.fill(); }
    } else if (stap === 1) {
      // spruit
      s.strokeStyle = s3 === "herfst" ? "#8a6a2a" : "#5a8a3a"; s.lineWidth = 2.4;
      s.beginPath(); s.moveTo(0, 0); s.lineTo(0, -maat * 0.9); s.stroke();
      s.fillStyle = s3 === "herfst" ? "#c8791f" : (s3 === "winter" ? "#7f9a6a" : "#7fbf4a");
      s.beginPath(); s.ellipse(-maat * 0.34, -maat * 0.8, maat * 0.36, maat * 0.2, -0.5, 0, 7); s.fill();
      s.beginPath(); s.ellipse(maat * 0.34, -maat * 0.7, maat * 0.36, maat * 0.2, 0.5, 0, 7); s.fill();
      if (s3 === "lente") { s.fillStyle = "#f4b6d0"; s.beginPath(); s.arc(0, -maat * 0.95, maat * 0.16, 0, 7); s.fill(); }
    } else if (stap === 2) {
      // plant
      s.strokeStyle = s3 === "winter" ? "#6a5228" : "#5a8a3a"; s.lineWidth = 2.8;
      s.beginPath(); s.moveTo(0, 0); s.lineTo(0, -maat * 1.5); s.stroke();
      var bladK = s3 === "herfst" ? "#c8791f" : (s3 === "winter" ? "#7f9a6a" : (s3 === "lente" ? "#8ecb52" : "#6aa83a"));
      s.fillStyle = bladK;
      for (var l = 0; l < 3; l++) {
        s.beginPath(); s.ellipse(-maat * 0.4, -maat * (0.5 + l * 0.4), maat * 0.42, maat * 0.22, -0.5, 0, 7); s.fill();
        s.beginPath(); s.ellipse(maat * 0.4, -maat * (0.6 + l * 0.4), maat * 0.42, maat * 0.22, 0.5, 0, 7); s.fill();
      }
      if (s3 === "lente") { s.fillStyle = "#f4b6d0"; s.beginPath(); s.arc(-maat * 0.3, -maat * 1.3, maat * 0.2, 0, 7); s.fill(); s.beginPath(); s.arc(maat * 0.3, -maat * 1.2, maat * 0.18, 0, 7); s.fill(); }
      if (s3 === "zomer") { s.fillStyle = "#d94b3a"; s.beginPath(); s.arc(maat * 0.3, -maat * 0.9, maat * 0.16, 0, 7); s.fill(); }
      if (s3 === "winter") { s.fillStyle = "rgba(255,255,255,0.85)"; s.beginPath(); s.ellipse(0, -maat * 1.45, maat * 0.5, maat * 0.14, 0, 0, 7); s.fill(); }
    } else {
      // boom of grote boom
      var hoog = stap >= 4 ? 2.2 : 1.6;
      s.fillStyle = "#8a5a34"; s.fillRect(-maat * 0.16, -maat * hoog * 0.5, maat * 0.32, maat * hoog * 0.5);
      if (s3 === "winter") {
        // kaal: alleen takken, met sneeuw erop
        s.strokeStyle = "#6a4a28"; s.lineWidth = Math.max(2, maat * 0.13);
        s.beginPath(); s.moveTo(0, -maat * hoog * 0.5); s.lineTo(-maat * 0.7, -maat * hoog * 0.85); s.moveTo(0, -maat * hoog * 0.5); s.lineTo(maat * 0.7, -maat * hoog * 0.85); s.moveTo(0, -maat * hoog * 0.5); s.lineTo(0, -maat * hoog * 1.0); s.stroke();
        s.fillStyle = "rgba(255,255,255,0.9)";
        rond(0, -maat * hoog * 0.9, maat * 0.7, maat * 0.16, 4); s.fill();
      } else {
        var kroon = s3 === "herfst" ? "#c8701f" : (s3 === "lente" ? "#5fae3a" : "#3f8a34");
        s.fillStyle = kroon;
        s.beginPath(); s.arc(0, -maat * hoog * 0.7, maat * (stap >= 4 ? 1.0 : 0.8), 0, 7); s.fill();
        s.fillStyle = s3 === "herfst" ? "#d99a24" : (s3 === "lente" ? "#7fbf4a" : "#5aa844");
        s.beginPath(); s.arc(-maat * 0.4, -maat * hoog * 0.6, maat * 0.5, 0, 7); s.fill();
        s.beginPath(); s.arc(maat * 0.4, -maat * hoog * 0.62, maat * 0.5, 0, 7); s.fill();
        if (s3 === "lente") {
          // bloesem
          s.fillStyle = "#f4b6d0";
          for (var bl = 0; bl < 6; bl++) {
            var ba = bl / 6 * Math.PI * 2;
            s.beginPath(); s.arc(Math.cos(ba) * maat * 0.7, -maat * hoog * 0.7 + Math.sin(ba) * maat * 0.6, maat * 0.16, 0, 7); s.fill();
          }
        }
        if (s3 === "zomer") {
          // vruchten
          s.fillStyle = "#d94b3a";
          s.beginPath(); s.arc(-maat * 0.35, -maat * hoog * 0.55, maat * 0.14, 0, 7); s.fill();
          s.beginPath(); s.arc(maat * 0.3, -maat * hoog * 0.72, maat * 0.14, 0, 7); s.fill();
          s.beginPath(); s.arc(maat * 0.1, -maat * hoog * 0.45, maat * 0.12, 0, 7); s.fill();
        }
      }
    }
    s.restore();
  }

  // ---------------------------------------------------------------- kleurplaten
  var kleurKeuze = 0;
  function kleurKeuzeKnoppen() {
    var marge = 12, gat = 6, n = 6, y = rasterBoven() + 2, h = 26;
    var b = (DB - 2 * marge - (n - 1) * gat) / n;
    var namen = ["Tammi", "Schat", "Boom", "Vlinder", "Eekhoorn", "Huisje"];
    var uit = [];
    for (var i = 0; i < n; i++) uit.push({ i: i, label: namen[i], x: marge + i * (b + gat), y: y, b: b, h: h });
    return uit;
  }
  function kleurOpslaanKnop() {
    var b = Math.min(240, DB - 40);
    return { x: (DB - b) / 2, y: DH - 50, b: b, h: 34 };
  }
  function tekenKleurplaten() {
    menuKop("Kleurplaten", "zes platen om in te kleuren", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    var kkn = kleurKeuzeKnoppen();
    for (var k2 = 0; k2 < kkn.length; k2++) {
      var kb = kkn[k2];
      s.fillStyle = kb.i === kleurKeuze ? "rgba(46,107,42,0.85)" : "rgba(52,90,44,0.12)";
      rond(kb.x + kb.b / 2, kb.y + kb.h / 2, kb.b / 2, kb.h / 2, 10); s.fill();
      tekstPassend(kb.label, kb.x + kb.b / 2, kb.y + kb.h / 2 + 4, 11,
        kb.i === kleurKeuze ? "#fff" : "#2e6b2a", 600, kb.b - 6);
    }
    // de gekozen plaat, groot, met zwarte lijnen op wit
    var pv = kleurKeuzeKnoppen()[0];
    var vakTop = pv.y + pv.h + 8;
    var vakBot = kleurOpslaanKnop().y - 16;
    var pcx = DB / 2, pcy = (vakTop + vakBot) / 2;
    var pmaat = Math.min(DB - 40, vakBot - vakTop) * 0.42;
    s.fillStyle = "rgba(255,255,255,0.96)";
    rond(pcx, pcy, Math.min(DB / 2 - 16, (vakBot - vakTop) / 2), (vakBot - vakTop) / 2, 12); s.fill();
    tekenKleurplaat(kleurKeuze, pcx, pcy, pmaat);
    var knop = kleurOpslaanKnop();
    knopVlak(knop, "#2e6b2a", "#fff", "Opslaan als afbeelding");
    if (T.certBoodschap) tekstPassend(T.certBoodschap, DB / 2, knop.y + 26, 12, "#2e6b2a", 700, DB - 24);
  }
  // Zes eenvoudige kleurplaten, helemaal met paden getekend (geen plaatjes).
  function tekenKleurplaat(nr, x, y, maat) {
    s.save(); s.translate(x, y);
    s.strokeStyle = "#1a1a1a"; s.lineWidth = Math.max(2, maat * 0.05);
    s.lineCap = "round";
    var m = maat;
    if (nr === 0) {
      // Tammi: hondje
      s.beginPath(); s.ellipse(-m * 0.1, 0, m * 0.7, m * 0.45, 0, 0, 7); s.stroke();
      s.beginPath(); s.arc(m * 0.62, -m * 0.28, m * 0.3, 0, 7); s.stroke();
      s.beginPath(); s.moveTo(m * 0.85, -m * 0.42); s.lineTo(m * 1.05, -m * 0.15); s.stroke();
      s.beginPath(); s.arc(m * 0.68, -m * 0.3, m * 0.04, 0, 7); s.stroke();
      s.beginPath(); s.ellipse(m * 0.4, -m * 0.52, m * 0.12, m * 0.2, -0.4, 0, 7); s.stroke();
      s.beginPath(); s.moveTo(-m * 0.6, -m * 0.2); s.quadraticCurveTo(-m * 0.95, -m * 0.5, -m * 0.85, -m * 0.7); s.stroke();
    } else if (nr === 1) {
      // schatkist
      s.strokeRect(-m * 0.7, -m * 0.1, m * 1.4, m * 0.7);
      s.beginPath(); s.moveTo(-m * 0.7, -m * 0.1); s.quadraticCurveTo(0, -m * 0.8, m * 0.7, -m * 0.1); s.stroke();
      s.beginPath(); s.moveTo(0, -m * 0.6); s.lineTo(0, m * 0.6); s.stroke();
      s.beginPath(); s.arc(0, m * 0.15, m * 0.1, 0, 7); s.stroke();
    } else if (nr === 2) {
      // boom
      s.strokeRect(-m * 0.12, m * 0.1, m * 0.24, m * 0.6);
      s.beginPath(); s.moveTo(-m * 0.6, m * 0.1); s.lineTo(0, -m * 0.8); s.lineTo(m * 0.6, m * 0.1); s.closePath(); s.stroke();
      s.beginPath(); s.moveTo(-m * 0.45, -m * 0.15); s.lineTo(0, -m * 0.9); s.lineTo(m * 0.45, -m * 0.15); s.stroke();
    } else if (nr === 3) {
      // vlinder
      s.beginPath(); s.ellipse(-m * 0.4, -m * 0.2, m * 0.34, m * 0.5, -0.5, 0, 7); s.stroke();
      s.beginPath(); s.ellipse(m * 0.4, -m * 0.2, m * 0.34, m * 0.5, 0.5, 0, 7); s.stroke();
      s.beginPath(); s.ellipse(-m * 0.32, m * 0.4, m * 0.24, m * 0.34, -0.5, 0, 7); s.stroke();
      s.beginPath(); s.ellipse(m * 0.32, m * 0.4, m * 0.24, m * 0.34, 0.5, 0, 7); s.stroke();
      s.beginPath(); s.moveTo(0, -m * 0.7); s.lineTo(0, m * 0.7); s.stroke();
      s.beginPath(); s.moveTo(0, -m * 0.7); s.lineTo(-m * 0.25, -m * 0.95); s.stroke();
      s.beginPath(); s.moveTo(0, -m * 0.7); s.lineTo(m * 0.25, -m * 0.95); s.stroke();
    } else if (nr === 4) {
      // eekhoorn
      s.beginPath(); s.arc(0, 0, m * 0.4, 0, 7); s.stroke();
      s.beginPath(); s.arc(m * 0.05, -m * 0.6, m * 0.24, 0, 7); s.stroke();
      s.beginPath(); s.moveTo(-m * 0.25, -m * 0.72); s.lineTo(-m * 0.32, -m * 0.95); s.lineTo(-m * 0.06, -m * 0.8); s.stroke();
      s.beginPath(); s.arc(m * 0.2, -m * 0.62, m * 0.05, 0, 7); s.stroke();
      s.beginPath(); s.moveTo(-m * 0.4, 0); s.quadraticCurveTo(-m * 1.0, -m * 0.3, -m * 0.55, -m * 0.75); s.stroke();
    } else {
      // huisje
      s.strokeRect(-m * 0.55, -m * 0.1, m * 1.1, m * 0.7);
      s.beginPath(); s.moveTo(-m * 0.7, -m * 0.1); s.lineTo(0, -m * 0.75); s.lineTo(m * 0.7, -m * 0.1); s.stroke();
      s.strokeRect(-m * 0.16, m * 0.25, m * 0.32, m * 0.35);
      s.strokeRect(m * 0.22, m * 0.02, m * 0.2, m * 0.2);
    }
    s.restore();
  }
  function bewaarKleurplaat() {
    try {
      var url = doek.toDataURL("image/png");
      var a = document.createElement("a");
      a.href = url;
      a.download = "tammi-kleurplaat.png";
      document.body.appendChild(a);
      a.click();
      if (a.parentNode) a.parentNode.removeChild(a);
      T.certBoodschap = "Opgeslagen als tammi-kleurplaat.png";
      klinkt("vondst");
    } catch (e) {
      T.certBoodschap = "Opslaan lukte niet op dit toestel.";
      klinkt("tik");
    }
  }

  // ---------------------------------------------------------------- trofeeenkast
  // Een kast met een eigen plankje per soort. Elke plank heeft een houten rand en
  // de trofee van die soort staat erop, in plaats van een lange lijst.
  var TROFEE_ORDE = ["records", "reeksen", "perfecte-hoofdstukken", "eindbaas", "bosboom", "eieren"];
  function tekenTrofeeen() {
    var stand = VOORTGANG ? VOORTGANG.stand() : {};
    var lijst = (window.TammiExtra && window.TammiExtra.trofeeLijst) ? window.TammiExtra.trofeeLijst(stand) : [];
    var gehaald = 0;
    for (var g = 0; g < lijst.length; g++) if (lijst[g].gehaald) gehaald++;
    menuKop("Trofeeen", gehaald + " van " + lijst.length + " trofeeen", T.kiesHoofdstuk);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    if (!lijst.length) { tekstPassend("Nog geen trofeeen.", DB / 2, DH / 2, 14, "#3c5a37", 600, DB - 30); return; }

    // Zet de trofeeën in een vaste volgorde, zodat elke soort zijn eigen plank houdt.
    var planks = [];
    for (var o = 0; o < TROFEE_ORDE.length; o++) {
      for (var q = 0; q < lijst.length; q++) if (lijst[q].naam === TROFEE_ORDE[o]) planks.push(lijst[q]);
    }
    for (var q2 = 0; q2 < lijst.length; q2++) {
      if (TROFEE_ORDE.indexOf(lijst[q2].naam) < 0) planks.push(lijst[q2]);
    }

    var boven = Math.max(rasterBoven() + 4, terugKnop().y + terugKnop().h + 8);
    var onder = DH - 34;
    var n = planks.length;
    var bandH = (onder - boven) / n;
    for (var i = 0; i < n; i++) {
      var tr = planks[i];
      var y0 = boven + i * bandH;
      var boardY = y0 + bandH - 9;
      // De houten plank met een rand.
      var bx0 = 20, bx1 = DB - 20, plankH = 7;
      s.fillStyle = "#c69a63";
      rond((bx0 + bx1) / 2, boardY, (bx1 - bx0) / 2, plankH / 2, 3); s.fill();
      s.strokeStyle = "#8a5f2e"; s.lineWidth = 1.4;
      rond((bx0 + bx1) / 2, boardY, (bx1 - bx0) / 2, plankH / 2, 3); s.stroke();
      // De trofee rust op de plank.
      var maat = Math.min(bandH * 0.30, 20);
      tekenTrofeeIcoon(tr.naam, 58, boardY - maat - 3, maat, tr.gehaald);
      // Titel en uitleg rechts naast de trofee.
      var kleur = tr.gehaald ? "#20401f" : "#8a8a86";
      var tm = (100 + DB - 16) / 2;
      tekstPassend(tr.titel, tm, y0 + bandH * 0.40, Math.min(15, Math.max(11, bandH * 0.20)),
        kleur, 700, DB - 110);
      tekstPassend(tr.uitleg, tm, y0 + bandH * 0.64, Math.min(11, Math.max(9, bandH * 0.14)),
        tr.gehaald ? "#3c5a37" : "#9a9a96", 500, DB - 110);
    }
    tekstGewikkeld("Verdien ze met records, reeksen, perfecte hoofdstukken en de eindbaas.",
      DB / 2, DH - 26, 11, "#3c5a37", 500, DB - 24, 15);
  }
  function tekenTrofeeIcoon(naam, x, y, maat, gehaald) {
    s.save(); s.translate(x, y);
    var kleur = gehaald ? "#e9a93c" : "rgba(126,138,124,0.5)";
    var rand = gehaald ? "#a8761a" : "rgba(90,100,88,0.6)";
    if (naam === "eindbaas") {
      // wolfskop
      s.fillStyle = kleur;
      s.beginPath(); s.moveTo(-maat, -maat * 0.4); s.lineTo(-maat * 0.5, -maat); s.lineTo(0, -maat * 0.4);
      s.lineTo(maat * 0.5, -maat); s.lineTo(maat, -maat * 0.4);
      s.lineTo(maat * 0.5, maat * 0.7); s.lineTo(-maat * 0.5, maat * 0.7); s.closePath(); s.fill();
    } else if (naam === "records" || naam === "reeksen") {
      // ster-medaille
      s.fillStyle = kleur; s.beginPath(); s.arc(0, 0, maat, 0, 7); s.fill();
      s.fillStyle = rand; sterVorm(0, 0, maat * 0.6); s.fill();
    } else if (naam === "perfecte-hoofdstukken") {
      // kroon
      tekenKroon(0, 0, maat * 0.9, kleur);
    } else if (naam === "bosboom") {
      tekenTuinPlant("eikel", 4, 0, maat * 0.6, maat * 0.7);
    } else {
      // ei
      s.fillStyle = kleur;
      s.beginPath(); s.ellipse(0, 0, maat * 0.7, maat * 0.95, 0, 0, 7); s.fill();
    }
    s.strokeStyle = rand; s.lineWidth = 2; s.beginPath(); s.arc(0, 0, maat + 3, 0, 7); s.stroke();
    s.restore();
  }

  function tekenAfgelopen() {
    s.fillStyle = "rgba(40,14,14,0.55)"; s.fillRect(0, 0, DB, DH);
    s.fillStyle = "#f6eeea";
    rond(DB / 2, DH / 2 - 10, 125, 92, 16); s.fill();
    tekst("De tijd is om", DB / 2, DH / 2 - 52, 30, "#7a2020", 800, "center");
    tekst("Je vond " + T.gedaan + " van de " + MISSIES[T.mi].schatten + " schatten.", DB / 2, DH / 2 - 14, 18, "#5b3a3a", 600, "center");
    s.fillStyle = "#8c2f2f";
    rond(DB / 2, DH / 2 + 46, 130, 24, 13); s.fill();
    tekst("Opnieuw", DB / 2, DH / 2 + 54, 18, "#fff", 700, "center");
  }

  // ---------------------------------------------------------------- pauze
  function pauzeDoorgaanKnop() {
    return { x: DB / 2, y: DH / 2 + 2, b: Math.min(200, DB - 60), h: 32 };
  }
  function pauzeMenuKnop() {
    return { x: DB / 2, y: DH / 2 + 40, b: Math.min(200, DB - 60), h: 26 };
  }
  // Het deuntje van het hoofdstuk is apart uit te zetten: je kunt de hond willen
  // horen zonder muziek eronder.
  function pauzeMuziekKnop() {
    return { x: DB / 2, y: DH / 2 + 72, b: Math.min(200, DB - 60), h: 26 };
  }
  function tekenPauze() {
    s.fillStyle = "rgba(10,16,10,0.58)";
    s.fillRect(0, 0, DB, DH);
    s.fillStyle = "#f2f6ea";
    rond(DB / 2, DH / 2, Math.min(140, (DB - 24) / 2), 92, 18); s.fill();
    tekst("Gepauzeerd", DB / 2, DH / 2 - 56, 26, "#20401f", 800, "center");
    tekst("De klok staat stil", DB / 2, DH / 2 - 32, 14, "#3c5a37", 500, "center");
    var d = pauzeDoorgaanKnop();
    s.fillStyle = "#2e6b2a";
    rond(d.x, d.y, d.b / 2, d.h / 2, 14); s.fill();
    tekst("Doorgaan", d.x, d.y + 6, 18, "#fff", 700, "center");
    var m2 = pauzeMenuKnop();
    s.fillStyle = "rgba(52,90,44,0.12)";
    rond(m2.x, m2.y, m2.b / 2, m2.h / 2, 12); s.fill();
    tekst("Naar het menu", m2.x, m2.y + 5, 14, "#2e6b2a", 600, "center");
    var mz = pauzeMuziekKnop();
    var muziek = muziekAan();
    s.fillStyle = "rgba(52,90,44,0.12)";
    rond(mz.x, mz.y, mz.b / 2, mz.h / 2, 12); s.fill();
    tekst(muziek ? "Muziek uit" : "Muziek aan", mz.x, mz.y + 5, 14, "#2e6b2a", 600, "center");
  }
  function inKnop(knop, p) {
    return p.x >= knop.x - knop.b / 2 && p.x <= knop.x + knop.b / 2 &&
           p.y >= knop.y - knop.h / 2 && p.y <= knop.y + knop.h / 2;
  }

  // ---------------------------------------------------------------- spelbesturing
  var laatste = 0;
  function stap(nu) {
    var dt = Math.min(0.05, (nu - laatste) / 1000 || 0);
    laatste = nu;
    // Gepauzeerd: de klok staat stil, maar het beeld blijft staan.
    if (T.gepauzeerd && klaarMetLaden) { teken(); requestAnimationFrame(stap); return; }
    if (!klaarMetLaden) {
      s.setTransform(DPR, 0, 0, DPR, 0, 0);
      s.clearRect(0, 0, DB, DH);
      var lb = s.createLinearGradient(0, 0, 0, DH);
      lb.addColorStop(0, "#eaf6e2"); lb.addColorStop(1, "#cfe6c3");
      s.fillStyle = lb; s.fillRect(0, 0, DB, DH);
      var geladen = BEELDNAMEN.length - teLaden;
      tekst("Het bos wordt klaargezet ...", DB / 2, DH / 2 - 36, 20, "#20401f", 700, "center");
      tekst(geladen + " van " + BEELDNAMEN.length + " beelden geladen", DB / 2, DH / 2 - 10, 14, "#3c6038", 400, "center");
      var kortMap = beeldMap.length > 50 ? "..." + beeldMap.slice(-47) : beeldMap;
      tekst(kortMap, DB / 2, DH / 2 + 8, 10, "#5a7a50", 400, "center");
      var dbg = window._tammiDebug || {};
      tekst("ingebakken:" + (dbg.vooraf || 0) + " ok:" + beeldenOk + " fout:" + beeldenFout, DB / 2, DH / 2 + 22, 10, "#aa4444", 400, "center");
      var bw = DB * 0.55, bh = 8, bx2 = DB / 2 - bw / 2, by2 = DH / 2 + 32;
      s.fillStyle = "rgba(80,120,70,0.25)"; s.fillRect(bx2, by2, bw, bh);
      s.fillStyle = "#4a9040"; s.fillRect(bx2, by2, bw * (geladen / BEELDNAMEN.length), bh);
      // Na 5 seconden een noodknop tonen zodat je altijd door kunt
      if (performance.now() - beeldLaadStart > 5000) {
        s.fillStyle = "#2e6b2a"; s.beginPath();
        s.roundRect ? s.roundRect(DB / 2 - 72, DH / 2 + 48, 144, 32, 10) : s.rect(DB / 2 - 72, DH / 2 + 48, 144, 32);
        s.fill();
        tekst("Speel toch", DB / 2, DH / 2 + 70, 15, "#fff", 700, "center");
      }
      requestAnimationFrame(stap);
      return;
    }
    // Eén fout in een beeld mag de tekenlus niet stilzetten: zonder dit vangnet
    // stopt het spel voorgoed zodra er ergens iets misgaat (het doek blijft dan
    // leeg en er komt nooit meer een beeld). De volgende tik gebeurt alsnog.
    try {
      if (T.stand === "spelen" || T.stand === "gehaald") spelStap(dt);
      werkBij(dt);
      teken();
      T.tekenfout = null;
    } catch (e) {
      T.tekenfout = String((e && e.message) || e);
      if (window.console && console.error) console.error("tekenfout:", T.tekenfout);
    }
    requestAnimationFrame(stap);
  }

  var stappen = 0;
  function spelStap(dt) {
    stappen++;
    // De "bewaard"-stand zakt vanzelf weg.
    if (T.bewaardKort > 0) T.bewaardKort = Math.max(0, T.bewaardKort - dt);
    if (T.stand === "gehaald") return;
    var t = T.tammi;

    // richting
    var dx = 0, dy = 0;
    if (toetsen["arrowleft"] || toetsen["a"]) dx -= 1;
    if (toetsen["arrowright"] || toetsen["d"]) dx += 1;
    if (toetsen["arrowup"] || toetsen["w"]) dy -= 1;
    if (toetsen["arrowdown"] || toetsen["s"]) dy += 1;
    if (T.stuur && T.stuur.aan) { dx += T.stuur.dx; dy += T.stuur.dy; }
    var len = Math.sqrt(dx * dx + dy * dy);
    var snuffel = !!(toetsen["shift"] || toetsen[" "] || (T.stuur && T.stuur.snuffel));
    var graag = !!(toetsen["e"] || (T.stuur && T.stuur.graaf));
    t.snuffel = snuffel && len < 0.1;

    if (len > 0.1) {
      dx /= len; dy /= len;
      var windFactor = T.wind ? (T.wind.richting === 1 ? 1.10 : (T.wind.richting === -1 ? 0.85 : 1.0)) : 1.0;
      var vaart = (zwaarNu() ? Math.round(232 * 0.7) : 232) * windFactor;
      // Regenpakje: in de regen loopt Tammi sneller (20 / 35 / 50 procent).
      if (themaNu().weer === "regen" && T.voorraad && (T.voorraad.regenpakje | 0) > 0) {
        vaart *= (spulWaardeVan("regenpakje") || 1.2);
      }
      // Regenlaarzen (seizoensspul): in de regen loopt Tammi een kwart sneller.
      if (themaNu().weer === "regen" && seizoensActief("regenlaarzen")) vaart *= 1.25;
      // Sneeuw vertraagt Tammi met twintig procent, behalve met de Sneeuw-vacht of
      // de Warme sjaal (seizoensspul van de winter).
      if (themaNu().weer === "sneeuw" && !vachtIs("sneeuw") && !seizoensActief("sjaal")) vaart *= 0.8;
      // Zonnehoedje (seizoensspul): in de zomer loopt Tammi vijftien procent sneller.
      if (seizoensActief("zonnehoedje")) vaart *= 1.15;
      // Zwemvest: op zwaar terrein geen vertraging (zwaarNu) en op een hoger niveau
      // zelfs een beetje sneller.
      if (T.zwaarTerrein && T.voorraad && (T.voorraad.zwemvest | 0) > 0) {
        vaart *= (spulWaardeVan("zwemvest") || 1);
      }
      // Honger boven zeventig: Tammi loopt vijftien procent langzamer.
      if (T.honger > 70) vaart *= 0.85;
      var nx = t.x + dx * vaart * dt, ny = t.y + dy * vaart * dt;
      // Labyrint: hagen houden Tammi tegen (per as proberen, zodat ze glijdt).
      if (T.muren.length === 0) { t.x = nx; t.y = ny; }
      else {
        if (muurVrij(nx, t.y)) t.x = nx;
        if (muurVrij(t.x, ny)) t.y = ny;
      }
      t.hoek = Math.atan2(dy, dx) + Math.PI / 2;
      if (dx > 0.08) t.kijk = 1; else if (dx < -0.08) t.kijk = -1;
      t.vaart = vaart;
      t.loop += dt * 9;
      t.graaf = 0;
      // Voetstappen: elke ~34 pixels een stap, in het geluid van de ondergrond. Op de
      // zandgrond en in de sneeuw iets vaker, want dat kraakt en sist duidelijker.
      T.stapTeller = (T.stapTeller || 0) + vaart * dt;
      var og = ondergrondNu();
      var stapAfstand = (og === "sneeuw" || og === "bladeren") ? 26 : 34;
      if (T.stapTeller >= stapAfstand) {
        T.stapTeller = 0;
        if (GELUID && GELUID.stap) GELUID.stap(og);
        T.voetsporen.push({ x: t.x, y: t.y + 6, hoek: t.hoek, leven: 1, kleur: ondergrondKleur(og) });
        if (T.voetsporen.length > 44) T.voetsporen.shift();
        // In de winter zie je bij elke stap een klein ademwolkje uit Tammi's bekje.
        if (regelsAdemWolken(seizoenHuidig())) {
          var aRicht = t.kijk || 1;
          T.adem.push({ x: t.x + aRicht * 20, y: t.y - 54,
            vx: aRicht * tussen(Math.random, 6, 16), vy: tussen(Math.random, -18, -8),
            leven: 1, maat: tussen(Math.random, 2.6, 4) });
          if (T.adem.length > 60) T.adem.shift();
        }
      }
      // Je gelopen route onthouden (een handvol punten). Speel je deze missie later
      // opnieuw, dan zie je je eigen voetstappen van de vorige keer terug.
      if (!T.route) T.route = [];
      T.routeTeller = (T.routeTeller || 0) + vaart * dt;
      if (T.routeTeller >= 120 && T.route.length < 10) {
        T.routeTeller = 0;
        T.route.push({ x: Math.round((t.x / T.wereld.b) * 100), y: Math.round((t.y / T.wereld.h) * 100) });
      }
    } else {
      t.vaart = 0;
      t.loop += dt * 1.6;
    }
    // De pootafdrukken vervagen langzaam.
    for (var vs = T.voetsporen.length - 1; vs >= 0; vs--) {
      T.voetsporen[vs].leven -= dt * 0.22;
      if (T.voetsporen[vs].leven <= 0) T.voetsporen.splice(vs, 1);
    }
    t.x = Math.max(16, Math.min(T.wereld.b - 16, t.x));
    t.y = Math.max(16, Math.min(T.wereld.h - 16, t.y));

    // camera volgt met vertraging
    T.cam.x += (t.x - DB / 2 - T.cam.x) * Math.min(1, dt * 6);
    T.cam.y += (t.y - DH / 2 - T.cam.y) * Math.min(1, dt * 6);

    // Geheime munt oppakken (loop erover of tik erop).
    if (T.munt && !T.munt.op && afstand(t.x, t.y, T.munt.x, T.munt.y) < 36) {
      T.munt.op = true;
      if (window.TammiExtra && window.TammiExtra.voegGeheimeMuntToe) window.TammiExtra.voegGeheimeMuntToe();
      if (VOORTGANG && VOORTGANG.zetMunten) VOORTGANG.zetMunten(25);
      T.score += 50;
      meldKort("Geheime munt! +25 munten");
      klinkt("munt");
      for (var mvo = 0; mvo < 12; mvo++) {
        var mva = mvo / 12 * Math.PI * 2;
        T.vonken.push({ x: T.munt.x, y: T.munt.y - 6,
          vx: Math.cos(mva) * tussen(Math.random, 40, 120),
          vy: Math.sin(mva) * tussen(Math.random, 40, 120) - 30,
          r: tussen(Math.random, 1.4, 2.6), kleur: "#ffd166", leven: 1 });
      }
    }

    // Mysterieuze eikel oppakken: een weetje te zien plus één ster voor deze missie.
    if (T.eikel && !T.eikel.op && afstand(t.x, t.y, T.eikel.x, T.eikel.y) < 36) {
      T.eikel.op = true;
      if (window.TammiExtra && window.TammiExtra.voegEikelToe) window.TammiExtra.voegEikelToe();
      // Van welke boomsoort komt deze eikel? Bewaar de boom en toon het kaartje.
      var eikBoomNaam = null;
      if (window.TammiExtra && window.TammiExtra.EIKELS && window.TammiExtra.EIKELS.length > 0) {
        var eikL = window.TammiExtra.EIKELS;
        eikBoomNaam = eikL[Math.floor(Math.random() * eikL.length) % eikL.length].naam;
        if (window.TammiExtra.voegEikelBoomToe) window.TammiExtra.voegEikelBoomToe(eikBoomNaam);
      }
      T.eikelSterBonus = 1;
      T.dialoogSterBonus = (T.dialoogSterBonus | 0) + 1;
      var ekWeetje = (window.TammiExtra && window.TammiExtra.weetje) ? window.TammiExtra.weetje(T.mi) : "Een geheim van het bos.";
      meldKort("Mysterieuze eikel! " + ekWeetje);
      if (eikBoomNaam) toonEikelKaart(eikBoomNaam);
      klinkt("vondst");
      for (var evo = 0; evo < 12; evo++) {
        var eva = evo / 12 * Math.PI * 2;
        T.vonken.push({ x: T.eikel.x, y: T.eikel.y - 6,
          vx: Math.cos(eva) * tussen(Math.random, 40, 120),
          vy: Math.sin(eva) * tussen(Math.random, 40, 120) - 30,
          r: tussen(Math.random, 1.4, 2.6), kleur: "#cfe0a0", leven: 1 });
      }
    }

    // Boris' knikker oppakken: hij glimt en is van Boris (die hem kwijt was).
    if (T.knikker && !T.knikker.op && afstand(t.x, t.y, T.knikker.x, T.knikker.y) < 36) {
      T.knikker.op = true;
      if (window.TammiExtra && window.TammiExtra.vindKnikker) window.TammiExtra.vindKnikker();
      if (window.TammiExtra && window.TammiExtra.markeerWachter) window.TammiExtra.markeerWachter("knikker");
      meldKort("Een glimmende knikker! Die is van Boris.");
      klinkt("vondst");
      for (var kvo = 0; kvo < 12; kvo++) {
        var kva = kvo / 12 * Math.PI * 2;
        T.vonken.push({ x: T.knikker.x, y: T.knikker.y - 6,
          vx: Math.cos(kva) * tussen(Math.random, 40, 120),
          vy: Math.sin(kva) * tussen(Math.random, 40, 120) - 30,
          r: tussen(Math.random, 1.4, 2.6), kleur: "#bfeef6", leven: 1 });
      }
    }

    // Vlinders vangen: raak ze aan (loop erdoorheen of tik erop).
    if (T.vlinders.length > 0) {
      var vlLijst3 = (window.TammiExtra && window.TammiExtra.VLINDERS) ? window.TammiExtra.VLINDERS : [];
      // Met het Vlindernet (seizoensspul van de lente) vang je vlinders van verderaf.
      var vangAfstand = seizoensActief("vlindernet") ? 68 : 42;
      for (var vi = T.vlinders.length - 1; vi >= 0; vi--) {
        var vl = T.vlinders[vi];
        var vp = vlinderPlek(vl);
        if (afstand(t.x, t.y, vp.x, vp.y) < vangAfstand) {
          var vnaam = vlLijst3[vl.soort % (vlLijst3.length || 1)] || "vlinder";
          if (window.TammiExtra && window.TammiExtra.voegVlinderToe) window.TammiExtra.voegVlinderToe(vnaam);
          meldKort("Vlinder gevangen: " + vnaam);
          klinkt("vondst");
          T.score += 60;
          T.vlinders.splice(vi, 1);
        }
      }
    }

    // Stenen oprapen (ronde 7): loop over een steen heen om hem te vinden.
    if (T.stenenWereld.length > 0) {
      for (var sti = 0; sti < T.stenenWereld.length; sti++) {
        var STN = T.stenenWereld[sti];
        if (STN.op) continue;
        if (afstand(t.x, t.y, STN.x, STN.y) < 38) {
          STN.op = true;
          var nieuwSten = (window.TammiExtra && window.TammiExtra.voegSteenToe) ? window.TammiExtra.voegSteenToe(STN.naam) : false;
          var stenW = (window.TammiExtra && window.TammiExtra.vindSteen) ? window.TammiExtra.vindSteen(STN.naam) : null;
          meldKort(nieuwSten ? ("Nieuwe steen gevonden: " + STN.naam + "! " + (stenW ? stenW.weetje : ""))
            : (STN.naam + " al in je verzameling."));
          klinkt("vondst");
          T.score += 40;
          for (var svo = 0; svo < 10; svo++) {
            var sva = svo / 10 * Math.PI * 2;
            T.vonken.push({ x: STN.x, y: STN.y - 4,
              vx: Math.cos(sva) * tussen(Math.random, 40, 110),
              vy: Math.sin(sva) * tussen(Math.random, 40, 110) - 30,
              r: tussen(Math.random, 1.4, 2.6), kleur: "#d8d8d0", leven: 1 });
          }
        }
      }
    }

    // Veren oprapen (v4.2): loop over de veer heen; je ziet meteen van welke vogel.
    if (T.verenWereld.length > 0) {
      for (var vei = 0; vei < T.verenWereld.length; vei++) {
        var VEE = T.verenWereld[vei];
        if (VEE.op) continue;
        if (afstand(t.x, t.y, VEE.x, VEE.y) < 36) {
          VEE.op = true;
          var nieuwVeer = (window.TammiExtra && window.TammiExtra.voegVeerToe) ? window.TammiExtra.voegVeerToe(VEE.naam) : false;
          var vv = (window.TammiExtra && window.TammiExtra.vindVeer) ? window.TammiExtra.vindVeer(VEE.naam) : null;
          meldKort(nieuwVeer ? ("Nieuwe veer: van de " + VEE.naam + "!")
            : ("Weer een veer van de " + VEE.naam + "."));
          if (nieuwVeer) toonVeerKaart(VEE.naam);
          klinkt("vondst");
          T.score += 45;
          for (var vvo = 0; vvo < 10; vvo++) {
            var vva = vvo / 10 * Math.PI * 2;
            T.vonken.push({ x: VEE.x, y: VEE.y - 4,
              vx: Math.cos(vva) * tussen(Math.random, 40, 110),
              vy: Math.sin(vva) * tussen(Math.random, 40, 110) - 30,
              r: tussen(Math.random, 1.4, 2.6), kleur: "#cfe0ff", leven: 1 });
          }
        }
      }
    }

    // Oude munten oprapen (v4.2): uit de tijd van de molen, met een jaartal.
    if (T.muntenWereld.length > 0) {
      for (var omi = 0; omi < T.muntenWereld.length; omi++) {
        var OM = T.muntenWereld[omi];
        if (OM.op) continue;
        if (afstand(t.x, t.y, OM.x, OM.y) < 36) {
          OM.op = true;
          var nieuwMunt = (window.TammiExtra && window.TammiExtra.voegOudeMuntToe) ? window.TammiExtra.voegOudeMuntToe(OM.naam) : false;
          var mw = (window.TammiExtra && window.TammiExtra.vindMunt) ? window.TammiExtra.vindMunt(OM.naam) : null;
          meldKort(nieuwMunt ? ("Een oude munt: " + OM.naam + " uit " + (mw ? mw.jaar : "") + "!")
            : ("Nog een " + OM.naam + "."));
          if (nieuwMunt) toonMuntKaart(OM.naam);
          klinkt("munt");
          T.score += 50;
          for (var omo = 0; omo < 10; omo++) {
            var oma = omo / 10 * Math.PI * 2;
            T.vonken.push({ x: OM.x, y: OM.y - 4,
              vx: Math.cos(oma) * tussen(Math.random, 40, 110),
              vy: Math.sin(oma) * tussen(Math.random, 40, 110) - 30,
              r: tussen(Math.random, 1.4, 2.6), kleur: "#f0ce78", leven: 1 });
          }
        }
      }
    }

    // --- ronde 4: paaseieren rapen en bladeren vangen ---
    // Paaseieren: raap ze op door eroverheen te lopen.
    if (T.eieren.length > 0) {
      for (var eik = T.eieren.length - 1; eik >= 0; eik--) {
        var EI = T.eieren[eik];
        if (EI.op) continue;
        if (afstand(t.x, t.y, EI.x, EI.y) < 40) {
          EI.op = true;
          if (window.TammiExtra && window.TammiExtra.voegEiToe) window.TammiExtra.voegEiToe();
          T.score += 30;
          meldKort("Paasei gevonden! +30 punten");
          klinkt("munt");
          for (var evo2 = 0; evo2 < 10; evo2++) {
            var eva2 = evo2 / 10 * Math.PI * 2;
            T.vonken.push({ x: EI.x, y: EI.y - 4,
              vx: Math.cos(eva2) * tussen(Math.random, 40, 110),
              vy: Math.sin(eva2) * tussen(Math.random, 40, 110) - 30,
              r: tussen(Math.random, 1.4, 2.6), kleur: "#fff3d6", leven: 1 });
          }
          T.eieren.splice(eik, 1);
        }
      }
    }
    // Bladerenjacht: in het najaar waaien er extra bladeren. Vang er vijftien in
    // één missie voor bonuspunten.
    if (T.bladerjacht) {
      for (var bj = 0; bj < T.bladeren.length; bj++) {
        var BD = T.bladeren[bj];
        if (BD.gepakt) continue;
        if (afstand(t.x, t.y, BD.x, BD.y) < 22) {
          BD.gepakt = true;
          T.bladerenGevangen++;
          if (window.TammiExtra && window.TammiExtra.voegBladerenToe) window.TammiExtra.voegBladerenToe(1);
          if (T.bladerenGevangen >= 15 && !T.bladBonus) {
            T.bladBonus = true;
            T.score += 300;
            klinkt("medaille");
            meldKort("Bladerenjacht gehaald! Vijftien bladeren, +300 punten");
          }
        }
      }
    }

    // --- ronde 2: spelmechanieken ---
    // Honger: loopt langzaam op over de missietijd.
    var hongerTempo = 100 / Math.max(30, MISSIES[T.mi].tijd);
    T.honger = Math.min(100, T.honger + dt * hongerTempo * (zwaarNu() ? 1.3 : 1));

    // Bessenstruiken: opeten laat de honger flink zakken.
    if (T.bessen.length > 0) {
      for (var bi = T.bessen.length - 1; bi >= 0; bi--) {
        var BES = T.bessen[bi];
        if (BES.op) continue;
        if (afstand(t.x, t.y, BES.x, BES.y) < 40) {
          BES.op = true;
          T.honger = Math.max(0, T.honger - 35);
          if (window.TammiExtra && window.TammiExtra.voegBesToe) window.TammiExtra.voegBesToe();
          meldKort("Bessen gegeten. De honger zakt.");
          klinkt("vondst");
          T.bessen.splice(bi, 1);
        }
      }
    }

    // Regenboogbel: aanraken geeft twintig seconden dubbele punten.
    if (T.bel && !T.bel.op && afstand(t.x, t.y, T.bel.x, T.bel.y) < 40) {
      T.bel.op = true;
      T.dubbelTimer = 20;
      klinkt("munt");
      meldKort("Regenboogbel! Twintig seconden dubbele punten.");
    }
    if (T.dubbelTimer > 0) T.dubbelTimer = Math.max(0, T.dubbelTimer - dt);

    // Rookbom-tegenstander: loopt rond en gooit af en toe een rookwolk.
    if (T.rook > 0) T.rook = Math.max(0, T.rook - dt);
    if (T.das) {
      var das = T.das;
      das.x += das.richting * 42 * dt;
      if (das.x < 120) das.richting = 1;
      if (das.x > T.wereld.b - 120) das.richting = -1;
      // Hij raakt Tammi aan: dan verdwijnt hij.
      if (afstand(t.x, t.y, das.x, das.y) < 44) {
        T.score += 120;
        meldKort("Je jaagt de das weg! +120 punten.");
        klinkt("vondst");
        T.das = null;
      } else {
        das.timer -= dt;
        if (das.timer <= 0 && das.worpen < 3) {
          das.worpen++;
          das.timer = tussen(Math.random, 4, 7);
          T.rook = 2;
          T.score += 0;
          klinkt("graven");
          for (var rv2 = 0; rv2 < 16; rv2++) {
            var ra = rv2 / 16 * Math.PI * 2;
            T.vonken.push({ x: das.x, y: das.y, vx: Math.cos(ra) * tussen(Math.random, 30, 90),
              vy: Math.sin(ra) * tussen(Math.random, 30, 90), r: tussen(Math.random, 2, 4),
              kleur: "#9a9a9a", leven: 1 });
          }
        }
        if (das.worpen >= 3) T.das = null;
      }
    }

    // Tammi stil? Voor de reiger telt hoe lang ze muisstil blijft staan.
    if (t.vaart > 0.1) T.stil = 0; else T.stil = (T.stil || 0) + dt;
    // De vijf dieren met een eigen leven (v4.5).
    dierenStap(dt);
    // De vijf natuurverschijnselen (v4.6).
    natuurVerschijnselenStap(dt);
    // De zes sfeerdetails (v4.7): afschudden, hijgen, drijfbladeren, muggen,
    // ademwolkjes en het vuurgeknetter.
    sfeerDetailsStap(dt);
    // De zes nieuwe sfeerdetails (v4.8): vlinder op de neus, nadruppelen, moddersporen,
    // bijen, sneeuw die smelt en de regenboog na een flinke bui.
    sfeerDetails2Stap(dt);
    // v4.9: het jaar rond — bloesem, vallende eikels, wuivend gras en het ijs op de plas.
    seizoenVerdiepingStap(dt);
    // v5.0: de omgeving klinkt mee (regen, wind, kerkklok, dieren in de buurt).
    bosKlankStap(dt);
    // v5.0: in de vroege ochtend komt de muziek na een poosje langzaam terug.
    if (T.ochtendStilte > 0) {
      T.ochtendStilte = Math.max(0, T.ochtendStilte - dt);
      if (T.ochtendStilte === 0) { startMissieMuziek(); meldKort("De muziek komt weer op gang."); }
    }

    // Natuur: bladeren dwarrelen, pluisjes zweven, kevers schieten weg, vogel vliegt.
    for (var bli = 0; bli < T.bladeren.length; bli++) {
      var BL = T.bladeren[bli];
      var windX = T.dagWeer === "wind" ? 66 : 1;
      BL.x += BL.vx * windX * dt; BL.y += BL.vy * dt; BL.rot += BL.rotv * dt;
      if (BL.y > T.wereld.h - 40) { BL.y = 40; BL.x = tussen(Math.random, 100, T.wereld.b - 100); }
      if (BL.x < 40) BL.x = T.wereld.b - 40; if (BL.x > T.wereld.b - 40) BL.x = 40;
    }
    for (var pi = 0; pi < T.pluisjes.length; pi++) {
      var PL = T.pluisjes[pi];
      PL.x += PL.vx * dt; PL.y += PL.vy * dt;
      if (PL.y < 30) { PL.y = T.wereld.h - 30; PL.x = tussen(Math.random, 100, T.wereld.b - 100); }
    }
    for (var ki = 0; ki < T.kevers.length; ki++) {
      var KV = T.kevers[ki];
      if (KV.weg > 0) { KV.weg = Math.max(0, KV.weg - dt); continue; }
      // Kever loopt; komt Tammi dichtbij, dan schiet hij weg.
      if (afstand(t.x, t.y, KV.x, KV.y) < 90) {
        KV.weg = 1;
        KV.hoek = Math.atan2(KV.y - t.y, KV.x - t.x);
      } else {
        KV.hoek += tussen(Math.random, -0.6, 0.6);
        KV.x += Math.cos(KV.hoek) * KV.basis * dt;
        KV.y += Math.sin(KV.hoek) * KV.basis * dt;
      }
    }
    if (T.vogel) {
      if (!T.vogel.aktief) {
        T.vogel.timer -= dt;
        if (T.vogel.timer <= 0) {
          T.vogel.aktief = true;
          T.vogel.vx = tussen(Math.random, 60, 130) * (Math.random() < 0.5 ? -1 : 1);
          T.vogel.x = T.vogel.vx > 0 ? -30 : T.wereld.b + 30;
          T.vogel.y = tussen(Math.random, 60, 200);
        }
      } else {
        T.vogel.x += T.vogel.vx * dt;
        if (T.vogel.x < -50 || T.vogel.x > T.wereld.b + 50) {
          T.vogel.aktief = false; T.vogel.timer = tussen(Math.random, 6, 16);
        }
      }
    }

    // tijd
    T.tijd -= dt;
    if (T.tijd <= 0) {
      T.tijd = 0;
      // In rustige modus gaat de missie nooit af op de tijd: de klok loopt wel mee
      // (voor de sterren), maar je speelt rustig door tot je alle schatten hebt.
      if (!T.rustig) {
        T.stand = "afgelopen";
        klinkt("afgelopen");
        eindeMissie();
        Speelhal.klaar({ score: T.totaal + T.score, tijdMs: 0, zetten: T.gedaan, gewonnen: false, detail: "Tijd om in " + MISSIES[T.mi].naam });
        return;
      }
    }

    // graven
    if (graag && t.vaart === 0) {
      // In de sneeuw met het sneeuwtasje vindt Tammi schatten eerder; op niveau 2
      // en 3 nog wat eerder (72 / 84 / 96).
      var graafBereik = 52;
      if (themaNu().weer === "sneeuw" && T.voorraad && (T.voorraad.sneeuwtasje | 0) > 0) {
        graafBereik = Math.round(spulWaardeVan("sneeuwtasje")) || 72;
      }
      var doel = null, dd = 1e9;
      for (var i = 0; i < T.schatten.length; i++) {
        var S = T.schatten[i];
        if (S.op) continue;
        var af = afstand(t.x, t.y, S.x, S.y);
        if (af < graafBereik && af < dd) { dd = af; doel = S; }
      }
      if (doel) {
        // Een grote schat graaft bijna twee keer zo lang; met de schop erbij juist
        // snel (2x / 2,5x / 3x, afhankelijk van het niveau van de schop).
        var schopF = (T.schop > 0) ? (spulWaardeVan("schop") || 2) : 1;
        // De Gouden schep (bijzonderheid) graaft altijd drie keer zo snel.
        if (heeftBijzonderheid("goudenschep")) schopF = Math.max(schopF, 3);
        var graafTempo = (doel.groot ? 0.47 : 0.85) * schopF;
        t.graaf += dt * graafTempo;
        if (stappen % 3 === 0) {
          T.kluiten.push({ x: doel.x + tussen(Math.random, -12, 12), y: doel.y + tussen(Math.random, -8, 8),
            vx: tussen(Math.random, -40, 40), vy: tussen(Math.random, -90, -30),
            r: tussen(Math.random, 1.6, 3.6), k: kies(Math.random, ["132,96,52", "158,118,68", "110,80,44"]), leven: 1 });
        }
        doel.gat = Math.min(1, doel.gat + dt * graafTempo);
        if (t.graaf >= 0.5 && t.graaf < 0.5 + dt * 0.85 * 2) klinkt("graven");
        if (t.graaf >= 1) {
          doel.op = true;
          klinkt("vondst");
          T.gedaan++;
          // Bijhouden in schattenboek
          if (window.TammiExtra && window.TammiExtra.schatGevonden) window.TammiExtra.schatGevonden(doel.soort | 0);
          // De plek van de vondst bewaren voor de vondstenkaart.
          if (window.TammiExtra && window.TammiExtra.voegVondst) {
            var sN = (window.TammiExtra.SCHAT_SOORTEN || [])[doel.soort | 0] || "schat";
            window.TammiExtra.voegVondst(doel.x, doel.y, T.wereld.b, T.wereld.h, sN);
          }
          // Fossielen: bij het graven van een schat is er een kans van één op tien
          // op een fossiel. Welk type is willekeurig maar eerlijk verdeeld.
          if (window.TammiExtra && window.TammiExtra.FOSSIELEN && window.TammiExtra.voegFossielToe && Math.random() < 1 / 10) {
            var fLijst = window.TammiExtra.FOSSIELEN;
            var fNaam = fLijst[Math.floor(Math.random() * fLijst.length)];
            window.TammiExtra.voegFossielToe(fNaam);
            if (window.TammiExtra.voegVondst) window.TammiExtra.voegVondst(doel.x, doel.y, T.wereld.b, T.wereld.h, "fossiel " + fNaam);
            meldKort("Fossiel gevonden: " + fNaam + "!");
            toonFossielKaart(fNaam);
          }
          // Combinatieketen: schatten snel achter elkaar vinden geeft een ketenbonus.
          // De keten loopt mee zolang je binnen vier seconden graaft; anders begint hij opnieuw.
          var nu2 = performance.now ? performance.now() : Date.now();
          if (!T.comboTijd) T.comboTijd = 0;
          if (!T.comboN) T.comboN = 0;
          if (nu2 - T.comboTijd < 4000) {
            T.comboN++;
          } else {
            T.comboN = 1;
          }
          T.comboTijd = nu2;
          var comboVerst = Math.min(T.comboN, 5);
          var punten = ((doel.groot ? 250 : 100) + Math.round(T.tijd)) * comboVerst;
          // Diep-bos-zone: schatten in de donkere strook zijn dubbel zoveel waard.
          if (inDiep(doel.x, doel.y)) punten *= 2;
          // Regenboogbel: twintig seconden dubbele punten per schat.
          if (T.dubbelTimer > 0) punten *= 2;
          T.score += punten;
          Speelhal.bezig(T.totaal + T.score);
          T.schud = 0.35; T.tint = 0.6;
          // Combo-melding als er echt een reeks was.
          if (T.comboN >= 2) meldKort("Combo \xd7" + comboVerst + "!");
          for (var v = 0; v < 26; v++) {
            var a = v / 26 * Math.PI * 2;
            T.vonken.push({ x: doel.x, y: doel.y, vx: Math.cos(a) * tussen(Math.random, 60, 190),
              vy: Math.sin(a) * tussen(Math.random, 60, 190) - 40, r: tussen(Math.random, 1.6, 3.4),
              kleur: kies(Math.random, ["#fff3b0", "#ffd166", "#a8e06a", "#ffffff"]), leven: 1 });
          }
          t.graaf = 0;
          if (T.gedaan >= MISSIES[T.mi].schatten) {
            var rest = Math.round(T.tijd);
          // Tijdsbonus: voor elke seconde over geef je 2 punten. Dat staat al in de basis-
          // berekening; hier maken we het zichtbaar als aparte bonus.
          T.tijdsBonus = rest * 2;
          T.score += T.tijdsBonus;
            T.stand = "gehaald";
            klinkt("gehaald");
            eindeMissie();
            // Eindbaas verslagen: onthoud het voor de trofee en de medaille.
            if (T.eindbaasActief) {
              T.eindbaasWin = true;
              if (VOORTGANG && VOORTGANG.markeerEindbaas) VOORTGANG.markeerEindbaas();
            }
            // Deze missie is gehaald: de volgende gaat open, en sterren, score en
            // munten worden onthouden.
            var gehaaldSterren = sterrenVoor(MISSIES[T.mi], T.tijd);
            T.verdient = 0;
            T.nieuweMedailles = [];
            T.reeks = null;
            var besteVoor = VOORTGANG && VOORTGANG.besteScoreVan ? VOORTGANG.besteScoreVan(T.mi) : 0;
            if (VOORTGANG) {
              VOORTGANG.gehaald(T.mi, gehaaldSterren, T.score);
              if (VOORTGANG.beloon) {
                var groteSchatten = MISSIES[T.mi].baas ? T.gedaan : 0;
                T.verdient = VOORTGANG.beloon(T.gedaan, groteSchatten, gehaaldSterren, !!T.dag);
                // De Goud-vacht geeft vijf procent meer munten bij elke missie.
                if (vachtIs("goud") && T.verdient > 0) {
                  var goudBonus = Math.round(T.verdient * 0.05);
                  if (goudBonus > 0 && VOORTGANG.zetMunten) {
                    VOORTGANG.zetMunten(goudBonus);
                    T.verdient += goudBonus;
                  }
                }
              }
              if (T.dag && VOORTGANG.dagGehaald) T.reeks = VOORTGANG.dagGehaald();
              if (VOORTGANG.nieuweMedailles) T.nieuweMedailles = VOORTGANG.nieuweMedailles();
            }
            // Hoofdstuk-einde: check of alle missies van het hoofdstuk nu gehaald zijn.
            // Dan tonen we het eigen afsluitende scherm (en de oorkonde erbovenop).
            var oorkHs = Math.floor(T.mi / PER_HOOFDSTUK);
            var oorkStart = oorkHs * PER_HOOFDSTUK;
            var allesDone = true;
            var hsSterren = 0;
            if (VOORTGANG && VOORTGANG.sterrenVan) {
              for (var oi = 0; oi < PER_HOOFDSTUK; oi++) {
                var ost = VOORTGANG.sterrenVan(oorkStart + oi) | 0;
                hsSterren += ost;
                if (ost === 0) allesDone = false;
              }
            } else { allesDone = false; }
            if (allesDone) {
              var zinLijst = (window.TammiExtra && window.TammiExtra.EINDE_ZINNEN) ? window.TammiExtra.EINDE_ZINNEN : [];
              T.hoofdstukEinde = { hs: oorkHs, naam: HOOFDSTUKKEN[oorkHs], sterren: hsSterren,
                max: PER_HOOFDSTUK * 3, zin: zinLijst[oorkHs] || "Goed gedaan!" };
              if (window.TammiExtra && window.TammiExtra.oorkondGezien &&
                  !window.TammiExtra.oorkondGezien(oorkHs)) {
                T.oorkonde = { hs: oorkHs, naam: HOOFDSTUKKEN[oorkHs] };
                window.TammiExtra.markeerOorkonde(oorkHs);
              }
            }
            // Geheime brief: check of er een brief verschijnt na deze missie
            if (window.TammiExtra && window.TammiExtra.briefVoor) {
              var brief = window.TammiExtra.briefVoor(T.mi);
              if (brief && !window.TammiExtra.briefGezien(brief.na)) {
                T.briefPopup = brief;
                window.TammiExtra.markeerBriefGezien(brief.na);
              }
            }
            // Verhaallijnen: welke nieuwe scenes zijn er nu vrij? En de keuzemomenten.
            if (window.TammiExtra) {
              if (window.TammiExtra.verhaalVoor) {
                var vsc = window.TammiExtra.verhaalVoor(T.mi);
                for (var vsi = 0; vsi < vsc.length; vsi++) T.verhaalWacht.push(vsc[vsi]);
              }
              if (window.TammiExtra.tweedelingVoor) {
                var twk = window.TammiExtra.tweedelingVoor(T.mi);
                for (var twi = 0; twi < twk.length; twi++) T.verhaalWacht.push(twk[twi]);
              }
              // v5.2.0: een brief van de onbekende. Komt er één vrij (op je missies
              // of doordat er tijd overheen is), dan lees je hem meteen, op volgorde.
              if (window.TammiExtra.onbekendeBriefVoor && window.TammiExtra.markeerOnbekendeBrief) {
                var vstN = verhaalStand();
                vstN.missies = Math.max(vstN.missies || 0, (T.mi | 0) + 1);
                var nbr = window.TammiExtra.onbekendeBriefVoor(vstN);
                if (nbr) {
                  T.verhaalWacht.push({ soort: "brief", titel: "Brief van een onbekende", tekst: nbr.tekst });
                  window.TammiExtra.markeerOnbekendeBrief(nbr.i);
                }
              }
              // Persoonlijke records en het boompje voor het bos bijwerken.
              // v5.1: is dit de nieuwe beste missie? Dan wordt de foto aan de muur
              // in Tammi's huis vervangen, en dat laten we even zien.
              var besteGlobVoor = (window.TammiExtra.records ? window.TammiExtra.records().hoogsteScore : 0);
              if (window.TammiExtra.werkRecordsBij) window.TammiExtra.werkRecordsBij(T.mi + 1, T.score, Math.round(T.tijd), T.gedaan, Date.now());
              var besteGlobNa = (window.TammiExtra.records ? window.TammiExtra.records().hoogsteScore : 0);
              if (besteGlobNa > besteGlobVoor) { T.fotoNieuw = true; T.fotoNieuwTijd = performance.now(); }
              if (window.TammiExtra.voegBosboomPunten) window.TammiExtra.voegBosboomPunten(T.score);
            }
            // --- ronde 11: het bos onthoudt deze missie (v4.3) ---
            // Je gelopen route bewaren, zodat je hem de volgende keer terugziet.
            if (window.TammiExtra && window.TammiExtra.routeBewaar) {
              window.TammiExtra.routeBewaar(T.mi, T.route || []);
            }
            // Mijlpalen: na honderd missies (of alle bazen) verschijnt er een plankje
            // met je naam bij de oude eik; na een grote mijlpaal het standbeeld.
            if (window.TammiExtra && window.TammiExtra.nieuweMijlpalen) {
              var bazenTeller = 0;
              if (VOORTGANG && VOORTGANG.sterrenVan) {
                for (var bzj = 0; bzj < MISSIES.length; bzj++) {
                  if ((bzj % PER_HOOFDSTUK) === PER_HOOFDSTUK - 1 && (VOORTGANG.sterrenVan(bzj) | 0) > 0) bazenTeller++;
                }
              }
              var standH = { missies: hoogsteGehaald() + 1, bazen: bazenTeller, hoofdstukken: HOOFDSTUKKEN.length };
              var nieuwPlankje = window.TammiExtra.nieuweMijlpalen(standH);
              for (var nmi = 0; nmi < nieuwPlankje.length; nmi++) {
                window.TammiExtra.plankjeZet(nieuwPlankje[nmi].id, naamVan());
              }
              if (nieuwPlankje.length) {
                meldKort("Een plankje met je naam bij de oude eik!");
                if (GELUID && GELUID.speelMijlpaal) GELUID.speelMijlpaal("plankje");
              }
            }
            if (window.TammiExtra && window.TammiExtra.standbeeldZet &&
                (hoogsteGehaald() + 1) >= (window.TammiExtra.STANDBEELD_MISSIES || 500)) {
              if (window.TammiExtra.standbeeldZet()) {
                meldKort("Er staat nu een standbeeld van Tammi in het bos!");
                T.standbeeldNieuw = true;
                if (GELUID && GELUID.speelMijlpaal) GELUID.speelMijlpaal("standbeeld");
              }
            }
            // Reekstrofee: een mijlpaal in de dagelijkse reeks wordt gevierd.
            if (T.reeks && T.reeks.verlengd) {
              var rml = T.reeks.reeks;
              if (rml === 7 || rml === 20 || rml === 50 || rml === 100) { T.reeksTrofee = rml; klinkt("medaille"); }
            }
            // Verzamelingen bijwerken: kaartfragment (elke 20e missie), woordstempel
            // (elke 25e missie) en het bosboek (elk weetje dat je een keer gezien hebt).
            var X = window.TammiExtra;
            if (X) {
              if (((T.mi + 1) % 20) === 0 && X.voegKaartfragmentToe) {
                X.voegKaartfragmentToe(Math.floor(T.mi / PER_HOOFDSTUK));
              }
              if (((T.mi + 1) % 25) === 0 && X.voegWoordstempelToe && X.WOORDSTEMPELS) {
                X.voegWoordstempelToe(Math.floor(T.mi / 25) % X.WOORDSTEMPELS.length);
              }
              if (X.WEETJES && X.voegBiebToe) X.voegBiebToe(T.mi % X.WEETJES.length);
            }
            // Elk hoogtepunt heeft zijn eigen klank en zijn eigen trilling.
            if (T.verdient > 0) klinkt("munt");
            if (besteVoor > 0 && T.score > besteVoor) { T.record = true; klinkt("record"); }
            if (T.reeks && T.reeks.verlengd) klinkt("reeks");
            if (T.nieuweMedailles.length) klinkt("medaille");
            // v5.0: drie sterren in één missie heeft zijn eigen herkenbare geluidje.
            if (gehaaldSterren === 3 && GELUID && GELUID.speelMijlpaal) GELUID.speelMijlpaal("driesters");
            if (T.mi >= MISSIES.length - 1) {
              T.totaal += T.score;
              Speelhal.klaar({ score: T.totaal, tijdMs: 0, zetten: 0, gewonnen: true,
                detail: "Alle missies gehaald met " + T.totaal + " punten" });
            }
          }
        }
      } else {
        t.graaf = 0;
      }
    } else {
      t.graaf = 0;
    }

    // Wisselende wind: wissel richting elke 3 minuten
    if (T.wind) {
      T.wind.timer -= dt;
      if (T.wind.timer <= 0) {
        T.wind.timer = 180;
        var w_r = Math.random();
        T.wind.richting = w_r < 0.33 ? -1 : (w_r < 0.67 ? 0 : 1);
      }
    }

    // Geheime grot: Tammi kan de grot openen door er naast te graven
    if (T.grot && !T.grotOpen && graag && afstand(t.x, t.y, T.grot.x, T.grot.y) < 72) {
      T.grotOpen = true;
      T.gedaan++;
      T.score += 300;
      klinkt("vondst");
      meldKort("Geheime grot! Bonusschat gevonden!");
      if (window.TammiExtra && window.TammiExtra.schatGevonden) window.TammiExtra.schatGevonden(2);
      for (var gvo = 0; gvo < 14; gvo++) {
        var gva = gvo / 14 * Math.PI * 2;
        T.vonken.push({ x: T.grot.x, y: T.grot.y,
          vx: Math.cos(gva) * tussen(Math.random, 50, 140),
          vy: Math.sin(gva) * tussen(Math.random, 50, 140) - 30,
          r: tussen(Math.random, 1.4, 2.8),
          kleur: "#9b59b6", leven: 1 });
      }
    }

    // Vergeten ruïne: graaf naast de omgevallen muur voor een extra schat en een
    // stukje verhaal.
    if (T.ruine && !T.ruineOpen && graag && afstand(t.x, t.y, T.ruine.x, T.ruine.y) < 76) {
      T.ruineOpen = true;
      T.gedaan++;
      T.score += 350;
      klinkt("vondst");
      meldKort("Vergeten ruïne! " + RUINE_VERHALEN[T.mi % RUINE_VERHALEN.length]);
      if (window.TammiExtra && window.TammiExtra.schatGevonden) window.TammiExtra.schatGevonden(0);
      for (var rvo = 0; rvo < 16; rvo++) {
        var rva = rvo / 16 * Math.PI * 2;
        T.vonken.push({ x: T.ruine.x, y: T.ruine.y,
          vx: Math.cos(rva) * tussen(Math.random, 50, 150),
          vy: Math.sin(rva) * tussen(Math.random, 50, 150) - 30,
          r: tussen(Math.random, 1.4, 2.8),
          kleur: "#d8d2c0", leven: 1 });
      }
    }

    // snuffelsporen. In de sneeuw met het sneeuwtasje laat Tammi er twee keer zo
    // veel achter.
    var sneeuwTas = themaNu().weer === "sneeuw" && T.voorraad && (T.voorraad.sneeuwtasje | 0) > 0;
    if (t.snuffel && stappen % (sneeuwTas ? 2 : 4) === 0) {
      var dichtst = null, d3 = 1e9;
      for (var k = 0; k < T.schatten.length; k++) {
        if (T.schatten[k].op) continue;
        var a2 = afstand(t.x, t.y, T.schatten[k].x, T.schatten[k].y);
        if (a2 < d3) { d3 = a2; dichtst = T.schatten[k]; }
      }
      if (dichtst) {
        var hoek = Math.atan2(dichtst.y - t.y, dichtst.x - t.x);
        var wijd = Math.min(1, d3 / geurReikwijdte());
        T.sporen.push({ x: t.x + Math.cos(hoek) * 30, y: t.y + Math.sin(hoek) * 30,
          vx: Math.cos(hoek) * (40 + (1 - wijd) * 90), vy: Math.sin(hoek) * (40 + (1 - wijd) * 90),
          r: 2 + (1 - wijd) * 2.4, leven: 1,
          kleur: wijd < 0.35 ? "#ffd166" : wijd < 0.7 ? "#cfe0bd" : "#cfe0ff" });
      }
    }
    // Mayra loopt altijd achter Tammi aan
    if (T.meisje) {
      var doel_x = t.x - (t.kijk || 1) * 58;
      var doel_y = t.y + 10;
      var dx_m = doel_x - T.meisje.x, dy_m = doel_y - T.meisje.y;
      var tempo = 1 - Math.pow(0.04, dt);
      T.meisje.x += dx_m * tempo;
      T.meisje.y += dy_m * tempo;
      for (var li = 0; li < T.lagen.length; li++) {
        if (T.lagen[li].meisje) { T.lagen[li].y = T.meisje.y; break; }
      }
    }
    // Mayra tegenkomen: weggelaten (ze loopt al mee van het begin)
    if (T.meisje && T.meisje.praat > 0) T.meisje.praat = Math.max(0, T.meisje.praat - dt);
  }

  function werkBij(dt) {
    var i;
    for (i = T.vonken.length - 1; i >= 0; i--) {
      var V = T.vonken[i];
      V.x += V.vx * dt; V.y += V.vy * dt; V.vy += 320 * dt;
      V.leven -= dt * 1.1;
      if (V.leven <= 0) T.vonken.splice(i, 1);
    }
    for (i = T.kluiten.length - 1; i >= 0; i--) {
      var K = T.kluiten[i];
      K.x += K.vx * dt; K.y += K.vy * dt; K.vy += 420 * dt;
      K.leven -= dt * 0.9;
      if (K.leven <= 0) T.kluiten.splice(i, 1);
    }
    for (i = T.sporen.length - 1; i >= 0; i--) {
      var SP = T.sporen[i];
      SP.x += SP.vx * dt; SP.y += SP.vy * dt;
      SP.leven -= dt * 1.3;
      if (SP.leven <= 0) T.sporen.splice(i, 1);
    }
    if (T.vonken.length > 260) T.vonken.splice(0, T.vonken.length - 260);
    if (T.kluiten.length > 160) T.kluiten.splice(0, T.kluiten.length - 160);
    if (T.sporen.length > 120) T.sporen.splice(0, T.sporen.length - 120);
    for (i = 0; i < T.moten.length; i++) {
      var MO2 = T.moten[i];
      MO2.x += MO2.vx * dt; MO2.y += MO2.vy * dt;
      if (MO2.y < -6) { MO2.y = DH + 6; MO2.x = Math.random() * DB; }
      if (MO2.x < -6) MO2.x = DB + 6;
      if (MO2.x > DB + 6) MO2.x = -6;
    }
    if (T.hint > 0) T.hint = Math.max(0, T.hint - dt);
    if (T.kaars > 0) T.kaars = Math.max(0, T.kaars - dt);
    if (T.schop > 0) T.schop = Math.max(0, T.schop - dt);
    if (T.meldingTijd > 0) T.meldingTijd = Math.max(0, T.meldingTijd - dt);
    if (T.schud > 0) T.schud = Math.max(0, T.schud - dt * 1.2);
    if (T.tint > 0) T.tint = Math.max(0, T.tint - dt * 1.1);
    // Gastpersonage aftellen
    if (T.bezoeker && T.bezoeker.tijd > 0) T.bezoeker.tijd = Math.max(0, T.bezoeker.tijd - dt);
    // Tekstballon aftellen; is de tijd om, dan verdwijnt hij en stopt het voorlezen.
    if (T.ballon && T.ballon.tijd > 0) {
      T.ballon.tijd = Math.max(0, T.ballon.tijd - dt);
      if (T.ballon.tijd <= 0) { T.ballon = null; stopSpraak(); }
    }
    // De meeloper (de boswachter) gaat na een tijdje weer verder.
    if (T.meeloperTijd > 0) T.meeloperTijd = Math.max(0, T.meeloperTijd - dt);
  }

  // ---------------------------------------------------------------- aanraking
  var stuur = null;
  function doekPunt(e) {
    var r = doek.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (DB / r.width), y: (e.clientY - r.top) * (DH / r.height) };
  }
  function knopGeraakt(k, p) { return afstand(k.x, k.y, p.x, p.y) < k.r + 12; }
  // Gepauzeerd: alleen de twee knoppen van het pauzescherm doen iets.
  function pauzeAanraak(p) {
    if (inKnop(pauzeDoorgaanKnop(), p)) {
      T.gepauzeerd = false;
      klinkt("tik");
      return true;
    }
    if (inKnop(pauzeMuziekKnop(), p)) {
      if (VOORTGANG && VOORTGANG.zetMuziek) VOORTGANG.zetMuziek(!muziekAan());
      // Meteen horen wat je gekozen hebt.
      if (muziekAan()) startMissieMuziek();
      else if (GELUID && GELUID.stopMelodie) { GELUID.stopMelodie(); if (GELUID.stopBaasMuziek) GELUID.stopBaasMuziek(); }
      klinkt("tik");
      return true;
    }
    if (inKnop(pauzeMenuKnop(), p)) {
      bewaarBezig();
      T.gepauzeerd = false;
      T.stand = "start";
      eindeMissie();
      klinkt("tik");
      return true;
    }
    // Overal elders tikken gaat verder waar je was.
    T.gepauzeerd = false;
    klinkt("tik");
    return true;
  }
  function bewaarBezig() {
    if (VOORTGANG && VOORTGANG.bewaarBezig) VOORTGANG.bewaarBezig(snapschot());
  }

  doek.addEventListener("pointerdown", function (e) {
    doek.setPointerCapture && doek.setPointerCapture(e.pointerId);
    var p = doekPunt(e);
    // Laadscherm: "Speel toch"-knop
    if (!klaarMetLaden) {
      if (performance.now() - beeldLaadStart > 5000) { zetKlaar(); }
      return;
    }
    // Een uitlegkaartje staat open: een tik sluit het (waar je ook tikt).
    if (T.infoKaart) { klinkt("tik"); T.infoKaart = null; return; }
    // Je typt een naam voor je dier: het scherm eronder is even op slot.
    if (T.dierNaamInvoer) return;
    if (T.stand === "start") {
      var knoppen = startKnoppen();
      if (inTegel(knoppen.verder, p)) { startVolgende(); return; }
      if (knoppen.dag && inTegel(knoppen.dag, p)) { startDag(); return; }
      if (VOORTGANG && knoppen.kast && inTegel(knoppen.kast, p)) { klinkt("tik"); T.stand = "kast"; return; }
      if (VOORTGANG) {
        var sk2 = secundairKnoppen();
        for (var si2 = 0; si2 < sk2.length; si2++) {
          if (inTegel(sk2[si2], p)) { klinkt("tik"); T.certBoodschap = ""; T.stand = sk2[si2].stand; return; }
        }
      }
      if (VOORTGANG && VOORTGANG.medaillesTotaal && VOORTGANG.medaillesTotaal() > 0 &&
          inTegel(medailleKnop(), p)) { klinkt("tik"); T.medaillePagina = 0; T.stand = "medailles"; return; }
      // Scroll registreren als de aanraak in het scrollvenster valt
      if (p.y >= menuRijBoven() && p.y <= menuRijOnder()) {
        T.menuSleep = { y: p.y, start: T.menuScroll, bewogen: false };
      }
      // De aangeraakte rij onthouden; pas openen bij pointerup als er niet
      // gescrold is (anders opent elk veegje meteen een hoofdstuk).
      var ht = hoofdstukTegels();
      for (var i = 0; i < ht.length; i++) {
        if (inMenuRij(ht[i], p)) { T.menuTik = ht[i].i; return; }
      }
      T.menuTik = null;
      return;
    }
    if (T.stand === "medailles") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "start"; return; }
      if (missieMetMinstesSterren() >= 0 && inTegel(sterrenJachtKnop(), p)) { zoekSterren(); return; }
      if (medaillePaginas() > 1) {
        var pk2 = medaillePaginaKnoppen();
        if (inTegel(pk2.vorige, p)) { klinkt("tik"); T.medaillePagina = Math.max(0, T.medaillePagina - 1); return; }
        if (inTegel(pk2.volgende, p)) { klinkt("tik"); T.medaillePagina = Math.min(medaillePaginas() - 1, T.medaillePagina + 1); return; }
      }
      return;
    }
    if (T.stand === "meer") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "start"; return; }
      var mkr = meerKnoppen();
      for (var mki = 0; mki < mkr.length; mki++) {
        if (inTegel(mkr[mki], p)) { klinkt("tik"); T.meerCursor = mki; T.stand = mkr[mki].stand; return; }
      }
      return;
    }
    if (T.stand === "stats") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "start"; return; }
      var stk = statsKnoppen();
      for (var sti = 0; sti < stk.length; sti++) {
        if (inTegel(stk[sti], p)) { klinkt("tik"); T.stand = stk[sti].naam; return; }
      }
      return;
    }
    if (T.stand === "dagboek") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "start"; return; }
      for (var dtb = 0; dtb < 4; dtb++) {
        if (inTegel(dagboekTabKnop(dtb), p)) { klinkt("tik"); T.dagboekTab = dtb; return; }
      }
      // Woorden-tab: tik op een gevonden woord voor de betekenis.
      if (T.dagboekTab === 2) {
        var wts = woordTegels(rasterBoven() + 42);
        var Xd = window.TammiExtra || {};
        var hebw = Xd.woordstempels ? Xd.woordstempels() : [];
        for (var wti = 0; wti < wts.length; wti++) {
          if (!inTegel(wts[wti], p)) continue;
          klinkt("tik");
          if (hebw.indexOf(wts[wti].i) >= 0) toonWoordKaart(wts[wti].naam);
          else meldKort("Dit woord heb je nog niet gevonden.");
          return;
        }
      }
      return;
    }
    if (T.stand === "schattenboek") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "stats"; return; }
      return;
    }
    if (T.stand === "kaart" || T.stand === "sterrenkaart" || T.stand === "agenda" || T.stand === "bieb") {
      // Een gedicht staat open: een tik sluit het weer.
      if (T.stand === "bieb" && T.gedichtLees != null) { klinkt("tik"); T.gedichtLees = null; return; }
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "start"; return; }
      if (T.stand === "kaart" && inTegel(kaartBewonerKnop(), p)) { klinkt("tik"); T.stand = "bewoners"; return; }
      if (T.stand === "bieb") {
        var plankG = biebGedichtTegels();
        for (var pg = 0; pg < plankG.tegels.length; pg++) {
          if (inTegel(plankG.tegels[pg], p)) {
            klinkt("tik");
            T.gedichtLees = plankG.tegels[pg].nr;
            var Xgb = window.TammiExtra || {};
            if (Xgb.markeerGedichtGelezen) Xgb.markeerGedichtGelezen(plankG.tegels[pg].gedicht.seizoen);
            return;
          }
        }
      }
      return;
    }
    if (T.stand === "fossielen" || T.stand === "vlinders") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "stats"; return; }
      // Tik op een gevonden vondst: laat het naamkaartje zien.
      var vt = (T.stand === "fossielen") ? fossielTegels() : vlinderTegels();
      var vind = (T.stand === "fossielen")
        ? ((window.TammiExtra && window.TammiExtra.fossielen) ? window.TammiExtra.fossielen() : {})
        : ((window.TammiExtra && window.TammiExtra.vlinders) ? window.TammiExtra.vlinders() : []);
      for (var vti = 0; vti < vt.length; vti++) {
        if (!inTegel(vt[vti], p)) continue;
        var hebJij = (T.stand === "fossielen") ? ((vind[vt[vti].naam] | 0) > 0) : (vind.indexOf(vt[vti].naam) >= 0);
        klinkt("tik");
        if (hebJij) { if (T.stand === "fossielen") toonFossielKaart(vt[vti].naam); else toonVlinderKaart(vt[vti].naam); }
        return;
      }
      return;
    }
    if (T.stand === "oudekaart" || T.stand === "eikels" || T.stand === "veren" || T.stand === "munten") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "start"; return; }
      if (T.stand === "eikels") {
        var et = collectieTegels((window.TammiExtra && window.TammiExtra.EIKELS) || [], 4, 2);
        var hei = (window.TammiExtra && window.TammiExtra.eikelbomen) ? window.TammiExtra.eikelbomen() : [];
        for (var ei2 = 0; ei2 < et.length; ei2++) {
          if (inTegel(et[ei2], p)) {
            klinkt("tik");
            if (hei.indexOf(et[ei2].naam) >= 0) toonEikelKaart(et[ei2].naam);
            else meldKort("Deze eikel heb je nog niet gevonden.");
            return;
          }
        }
      } else if (T.stand === "veren") {
        var vet = collectieTegels((window.TammiExtra && window.TammiExtra.VEREN) || [], 3, 2);
        var hev = (window.TammiExtra && window.TammiExtra.veren) ? window.TammiExtra.veren() : [];
        for (var vi2 = 0; vi2 < vet.length; vi2++) {
          if (inTegel(vet[vi2], p)) {
            klinkt("tik");
            if (hev.indexOf(vet[vi2].naam) >= 0) toonVeerKaart(vet[vi2].naam);
            else meldKort("Deze veer heb je nog niet gevonden.");
            return;
          }
        }
      } else if (T.stand === "munten") {
        var mt2 = muntRijen();
        var hem = (window.TammiExtra && window.TammiExtra.oudeMunten) ? window.TammiExtra.oudeMunten() : [];
        for (var mi2 = 0; mi2 < mt2.length; mi2++) {
          if (inTegel(mt2[mi2], p)) {
            klinkt("tik");
            if (hem.indexOf(mt2[mi2].naam) >= 0) toonMuntKaart(mt2[mi2].naam);
            else meldKort("Deze munt heb je nog niet gevonden.");
            return;
          }
        }
      }
      return;
    }
    if (T.stand === "records") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "stats"; return; }
      return;
    }
    if (T.stand === "certificaat") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "stats"; return; }
      if (inTegel(certificaatOpslaanKnop(), p)) { bewaarCertificaat(); return; }
      return;
    }
    if (T.stand === "thuis") {
      // De kast met laden ligt open: een tik opent of sluit een la.
      if (T.ladenOpen) {
        if (inTegel(laSluitKnop(), p)) { klinkt("tik"); T.ladenOpen = false; T.laOpen = -1; return; }
        var lrij = laRijen();
        for (var lri = 0; lri < lrij.length; lri++) {
          if (inTegel(lrij[lri], p)) { klinkt("tik"); T.laOpen = (T.laOpen === lri) ? -1 : lri; return; }
        }
        T.ladenOpen = false; T.laOpen = -1; klinkt("tik"); return;
      }
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "start"; return; }
      if (inTegel(thuisUitrustenKnop(), p)) {
        klinkt("tik");
        if (window.TammiExtra && window.TammiExtra.uitgerustVandaag && !window.TammiExtra.uitgerustVandaag()) {
          window.TammiExtra.markeerUitgerust();
          if (VOORTGANG && VOORTGANG.zetMunten) VOORTGANG.zetMunten(20);
          T.certBoodschap = "Uitgerust! +20 munten";
          klinkt("munt");
        } else {
          T.certBoodschap = "Je hebt vandaag al uitgerust.";
        }
        return;
      }
      if (inTegel(thuisInrichtenKnop(), p)) { klinkt("tik"); T.certBoodschap = ""; T.stand = "inrichten"; return; }
      // Tik op een plek: de lamp gaat aan of uit, de rest opent de inrichtlijst.
      var htegels = huisKamerTegels();
      var Xth = window.TammiExtra || {};
      for (var hti = 0; hti < htegels.length; hti++) {
        if (!inTegel(htegels[hti], p)) continue;
        var hnaam = htegels[hti].naam;
        if (hnaam === "lamp" && Xth.huisBezit && Xth.huisBezit("lamp")) {
          if (Xth.zetLamp) Xth.zetLamp(!(Xth.lampAan && Xth.lampAan()));
          klinkt("tik"); return;
        }
        if (hnaam === "bed") { klinkt("tik"); return; }
        if (hnaam === "kast") { klinkt("tik"); T.ladenOpen = true; T.laOpen = -1; return; }
        klinkt("tik"); T.certBoodschap = ""; T.stand = "inrichten"; return;
      }
      // Tik op een plank: open de verzameling die erop staat.
      var planken = huisPlankenLijst();
      for (var pli = 0; pli < planken.length; pli++) {
        var pl = planken[pli];
        if (p.y >= pl.y && p.y <= pl.y + pl.h && pl.stand) {
          klinkt("tik"); T.certBoodschap = "";
          if (pl.stand === "dagboek") { T.dagboekTab = 2; }
          T.stand = pl.stand;
          return;
        }
      }
      return;
    }
    if (T.stand === "inrichten") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.certBoodschap = ""; T.stand = "thuis"; return; }
      var irij = inrichtRijen();
      for (var iri = 0; iri < irij.length; iri++) {
        if (inTegel(irij[iri], p)) { koopOfKiesMeubel(irij[iri].meubel); return; }
      }
      return;
    }
    if (T.stand === "vondstenkaart") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "start"; return; }
      return;
    }
    if (T.stand === "weer") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "start"; return; }
      return;
    }
    if (T.stand === "stenen") {
      // De krasproef staat open: kras op het ruwe vlak, of sluit.
      if (T.steenKras) {
        var skn = krasSluitKnop();
        if (inTegel(skn, p)) { klinkt("tik"); T.steenKras = null; T.krasStreken = []; return; }
        var kv = krasVlak();
        if (inTegel(kv, p)) { krasDoe(); return; }
        return;
      }
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "start"; return; }
      var Xst = window.TammiExtra || {};
      var hebSt = (Xst.stenen ? Xst.stenen() : []);
      var stt2 = steenTegels();
      for (var sti2 = 0; sti2 < stt2.length; sti2++) {
        if (inTegel(stt2[sti2], p)) {
          if (hebSt.indexOf(stt2[sti2].naam) >= 0) { klinkt("tik"); T.steenKras = stt2[sti2].naam; T.krasStreken = []; }
          else { klinkt("tik"); meldKort("Deze steen heb je nog niet gevonden."); }
          return;
        }
      }
      return;
    }
    if (T.stand === "sterrenhemel") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "start"; return; }
      sterTik(p);
      return;
    }
    if (T.stand === "boswinkel") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "kast"; return; }
      winkelTik(p);
      return;
    }
    if (T.stand === "bewoners") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "start"; return; }
      var brj = bewonersRijen();
      for (var bri = 0; bri < brj.length; bri++) {
        if (inTegel(brj[bri], p)) { T.bewonerCursor = bri; bewonerTik(brj[bri].sleutel); return; }
      }
      return;
    }
    if (T.stand === "boswacht") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "bewoners"; return; }
      return;
    }
    if (T.stand === "herinneringen") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "meer"; return; }
      return;
    }
    if (T.stand === "kalender") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "meer"; return; }
      return;
    }
    if (T.stand === "tijdlijn") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "meer"; return; }
      return;
    }
    if (T.stand === "momenten") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "meer"; return; }
      if (inTegel(momentPaginaKnop("vorige"), p)) { klinkt("tik"); T.momentPagina = Math.max(0, (T.momentPagina | 0) - 1); return; }
      if (inTegel(momentPaginaKnop("volgende"), p)) { klinkt("tik"); T.momentPagina = Math.min(momentPaginas() - 1, (T.momentPagina | 0) + 1); return; }
      return;
    }
    if (T.stand === "dieren") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "meer"; return; }
      if (dierenPaginas() > 1) {
        var dk = dierenPaginaKnoppen();
        if (inTegel(dk.vorige, p)) { klinkt("tik"); T.dierenPagina = Math.max(0, (T.dierenPagina | 0) - 1); return; }
        if (inTegel(dk.volgende, p)) { klinkt("tik"); T.dierenPagina = Math.min(dierenPaginas() - 1, (T.dierenPagina | 0) + 1); return; }
      }
      var dr = dierenRijen();
      for (var dri = 0; dri < dr.length; dri++) {
        if (inTegel(dr[dri], p)) {
          klinkt("tik");
          var dd = dr[dri].dier;
          meldKort(dd.gezien ? (dd.naam + ": " + dd.weetje) : "Je hebt dit dier nog niet gezien. Waar zou hij wonen?");
          return;
        }
      }
      return;
    }
    if (T.stand === "watmist") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "meer"; return; }
      var wr = watMistRijen();
      for (var wri = 0; wri < wr.length; wri++) {
        if (inTegel(wr[wri], p)) {
          klinkt("tik");
          var sc = wr[wri].verz.scherm;
          if (sc === "dagboek") T.dagboekTab = 2;
          T.stand = sc;
          return;
        }
      }
      return;
    }
    if (T.stand === "brief") {
      if (T.briefLees !== null && T.briefLees !== undefined) {
        if (inTegel(briefSluitKnop(), p)) { klinkt("tik"); T.briefLees = null; return; }
        return;
      }
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.briefLees = null; T.stand = "meer"; return; }
      if (inTegel(briefSchrijfKnop(), p)) {
        klinkt("tik");
        var ing = window.prompt("Schrijf een korte brief aan je toekomstige zelf:", "");
        if (ing && window.TammiExtra && window.TammiExtra.schrijfBrief) {
          window.TammiExtra.schrijfBrief(ing, window.TammiExtra.BRIEF_WACHT || 30, Date.now());
          meldKort("Je brief is bewaard. Je mag hem lezen na " + (window.TammiExtra.BRIEF_WACHT || 30) + " dagen.");
          klinkt("munt");
        }
        return;
      }
      var brij = briefRijen();
      for (var bri2 = 0; bri2 < brij.length; bri2++) {
        if (inTegel(brij[bri2], p)) {
          var bb = brij[bri2].brief;
          var mag = window.TammiExtra && window.TammiExtra.briefLeesbaar && window.TammiExtra.briefLeesbaar(bb, Date.now());
          klinkt("tik");
          if (mag) {
            T.briefLees = brij[bri2].nr - 1;
            if (window.TammiExtra.markeerBriefGelezen) window.TammiExtra.markeerBriefGelezen(brij[bri2].nr - 1, Date.now());
          } else {
            meldKort("Deze brief is nog niet aangekomen. Nog even wachten.");
          }
          return;
        }
      }
      return;
    }
    if (T.stand === "boeken") {
      if (T.boekOpen) { volgendeBoekBlad(); return; }
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "start"; return; }
      var Xbk = window.TammiExtra || {};
      var bks = (Xbk.boekenLijst ? Xbk.boekenLijst(verhaalStand()) : []);
      var bt = boekenTegels(bks);
      for (var bti = 0; bti < bt.length; bti++) {
        if (inTegel(bt[bti], p)) { openBoek(bt[bti].boek); return; }
      }
      return;
    }
    if (T.stand === "verhalen") {
      if (verhaalLeesTik(p)) return;
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "meer"; return; }
      if (T.verhaalOpen != null) {
        if (inTegel(verhaalDetailTerug(), p)) { klinkt("tik"); T.verhaalOpen = null; return; }
        var stv = verhaalStand();
        var idv = verhaalLijnen()[T.verhaalOpen];
        if (idv.id === "legende") { legendeTik(p, stv); return; }
        if (idv.id === "diepte") { diepteTik(p, stv); return; }
        if (idv.id === "dier") { dierTik(p, stv); return; }
        if (idv.id === "seizoengevolg") { seizoengevolgTik(p, stv); return; }
        if (idv.id === "slot") { return; }
        var tegv = verhaalStukTegels(idv.id, stv);
        for (var vti = 0; vti < tegv.length; vti++) {
          if (inTegel(tegv[vti], p)) {
            var stuk = tegv[vti].stuk;
            if (!stuk.open) {
              meldKort(idv.id === "seizoen" ? "Dit verhaal is alleen in zijn eigen seizoen te lezen." : "Dit stuk is nog niet te lezen.");
              klinkt("tik");
              return;
            }
            openVerhaalReader(stuk.sub, stuk.seiz != null ? stuk.seiz : stuk.i);
            return;
          }
        }
        return;
      }
      // De scrollbare lijst: onthoud de start en de aangeraakte rij; open pas op
      // pointerup, en alleen als er niet gescrold is.
      var vg = verhaalRijGebied();
      if (p.y >= vg.boven && p.y <= vg.onder) T.verhaalSleep = { y: p.y, start: T.verhaalScroll || 0, bewogen: false };
      var vrl = verhaalLijstRijen();
      T.verhaalTik = null;
      for (var vli = 0; vli < vrl.length; vli++) {
        if (inTegel(vrl[vli], p) && vrl[vli].y >= vg.boven - 4 && vrl[vli].y + vrl[vli].h <= vg.onder + 4) { T.verhaalTik = vli; break; }
      }
      return;
    }
    if (T.stand === "tuin") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "start"; return; }
      var pkn2 = tuinPlantKnoppen();
      for (var pki = 0; pki < pkn2.length; pki++) {
        if (inTegel(pkn2[pki], p)) {
          var gelukt = !!(window.TammiExtra && window.TammiExtra.plantZet && window.TammiExtra.plantZet(pkn2[pki].soort));
          if (gelukt) { T.certBoodschap = "Geplant: " + pkn2[pki].label; klinkt("vondst"); }
          else { T.certBoodschap = "Vandaag al geplant, of de tuin is vol."; klinkt("tik"); }
          return;
        }
      }
      return;
    }
    if (T.stand === "kleurplaten") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.certBoodschap = ""; T.stand = "start"; return; }
      var kkn2 = kleurKeuzeKnoppen();
      for (var kki = 0; kki < kkn2.length; kki++) {
        if (inTegel(kkn2[kki], p)) { kleurKeuze = kkn2[kki].i; T.certBoodschap = ""; klinkt("tik"); return; }
      }
      if (inTegel(kleurOpslaanKnop(), p)) { bewaarKleurplaat(); return; }
      return;
    }
    if (T.stand === "trofeeen") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "start"; return; }
      return;
    }
    if (T.stand === "intro") {
      klinkt("tik"); T.stand = "missies"; return;
    }
    if (T.stand === "training") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "start"; return; }
      var trk = trainingRijen();
      for (var ti = 0; ti < trk.length; ti++) {
        if (inTegel(trk[ti], p)) { trainingTik(ti); return; }
      }
      return;
    }
    if (T.stand === "kast") {
      if (inTegel(terugKnop(), p)) { klinkt("tik"); T.stand = "start"; return; }
      if (inTegel(kastWinkelKnop(), p)) { klinkt("tik"); T.stand = "boswinkel"; return; }
      // Code invoeren via een native prompt (werkt in WebView)
      if (inTegel(kastCodeKnop(), p)) {
        klinkt("tik");
        var ingevoerd = window.prompt("Voer een actiecode in:", "");
        if (ingevoerd && VOORTGANG && VOORTGANG.losCodes) {
          var uitkomst = VOORTGANG.losCodes(ingevoerd);
          meldKort(uitkomst.tekst);
          if (uitkomst.ok) klinkt("medaille"); else klinkt("tik");
        }
        return;
      }
      var vt = kastVachtTegels();
      for (var v = 0; v < vt.length; v++) {
        if (inTegel(vt[v], p)) { kiesOfKoopVacht(vachtenLijst()[v]); return; }
      }
      var stt = kastSpulTegels();
      for (var w = 0; w < stt.length; w++) {
        if (inTegel(stt[w], p)) { spulTik(spullenLijst()[w].naam); return; }
      }
      return;
    }
    if (T.stand === "missies") {
      if (inTegel(terugKnop(), p)) { T.stand = "start"; return; }
      var hk = hoofdstukKnoppen();
      if (inTegel(hk.vorige, p)) { gaHoofdstuk(-1); return; }
      if (inTegel(hk.volgende, p)) { gaHoofdstuk(1); return; }
      var mt = missieTegels();
      for (var j = 0; j < mt.length; j++) {
        if (inTegel(mt[j], p)) { kiesMissie(mt[j].i); return; }
      }
      return;
    }
    if (T.gepauzeerd && T.stand === "spelen") { pauzeAanraak(p); return; }
    if (T.stand === "gehaald") {
      // Einde-van-een-hoofdstuk-scherm: eerst lezen, dan pas verder.
      if (T.hoofdstukEinde) { T.hoofdstukEinde = null; klinkt("tik"); return; }
      // Brief popup: eerst sluiten voordat je naar volgende gaat
      if (T.briefPopup) { T.briefPopup = null; klinkt("tik"); return; }
      // Verhaal- en keuzepopups uit de wachtrij
      if (T.verhaalWacht && T.verhaalWacht.length) {
        var vw = T.verhaalWacht[0];
        if (vw.soort === "tweedeling") {
          if (inKnop(tweedelingKnopA(verhaalKaart(vw)), p)) { kiesTweedeling(vw, 0); return; }
          if (inKnop(tweedelingKnopB(verhaalKaart(vw)), p)) { kiesTweedeling(vw, 1); return; }
          return;
        }
        T.verhaalWacht.shift(); klinkt("tik"); return;
      }
      // Dialoogkeuze: kies een optie
      if (T.dialoogActief && T.dialoogKeuze === null) {
        if (inKnop(dialoogKnopSnel(), p)) { T.dialoogKeuze = "snel"; klinkt("tik"); volgende(); return; }
        if (inKnop(dialoogKnopVerken(), p)) { T.dialoogKeuze = "verken"; klinkt("tik"); volgende(); return; }
        return;
      }
      volgende(); return;
    }
    if (T.stand === "afgelopen") { window.spelOpnieuw(); return; }
    // Het gastenboek bij de hut staat open: tik sluit of schrijft.
    if (T.stand === "spelen" && T.gastenboekOpen) {
      if (inTegel(gastenboekSluitKnop(), p)) { T.gastenboekOpen = false; klinkt("tik"); return; }
      if (inTegel(gastenboekSchrijfKnop(), p)) { gastenboekSchrijf(); return; }
      T.gastenboekOpen = false; klinkt("tik"); return;
    }
    // De vergrote kaart: tik op de knop opent, nog een tik (of ergens anders)
    // sluit hem weer.
    if (T.stand === "spelen" && T.kaartOpen) {
      if (kaartKnopGeraakt(p)) { T.kaartOpen = false; klinkt("tik"); return; }
      T.kaartOpen = false; klinkt("tik"); return;
    }
    if (T.stand === "spelen" && kaartKnopGeraakt(p)) { T.kaartOpen = true; klinkt("tik"); return; }
    // De "Plant hier"-knop: plant een eikel in het bos op de plek van Tammi.
    if (T.stand === "spelen" && window.TammiExtra && window.TammiExtra.eikels &&
        window.TammiExtra.eikels() > 0 && inTegel(plantKnopRect(), p)) { plantHier(); return; }
    // Tik op de hut voor het gastenboek bij de hut.
    if (T.hut) {
      var cxh = Math.max(0, Math.min(T.wereld.b - DB, T.cam.x));
      var cyh = Math.max(0, Math.min(T.wereld.h - DH, T.cam.y));
      if (afstand(T.hut.x - cxh, (T.hut.y - 30) - cyh, p.x, p.y) < 48) {
        T.gastenboekOpen = true; T.herinnerCursor = 0; klinkt("tik"); return;
      }
    }
    // Tik op de sneeuwpop voor een winterweetje.
    if (T.sneeuwpop) {
      var cxv2 = Math.max(0, Math.min(T.wereld.b - DB, T.cam.x));
      var cyv2 = Math.max(0, Math.min(T.wereld.h - DH, T.cam.y));
      if (afstand(T.sneeuwpop.x - cxv2, T.sneeuwpop.y - cyv2, p.x, p.y) < 34) {
        var sneeuwWeetje = (window.TammiExtra && window.TammiExtra.weetje) ? window.TammiExtra.weetje(T.mi + 3) : "Sneeuw dempt het geluid in het bos.";
        meldKort("Sneeuwpop: " + sneeuwWeetje);
        klinkt("vondst");
        return;
      }
    }
    // Tik op een vlinder om hem te vangen.
    if (T.vlinders.length > 0) {
      var cxv = Math.max(0, Math.min(T.wereld.b - DB, T.cam.x));
      var cyv = Math.max(0, Math.min(T.wereld.h - DH, T.cam.y));
      for (var vbi = T.vlinders.length - 1; vbi >= 0; vbi--) {
        var vp2 = vlinderPlek(T.vlinders[vbi]);
        if (afstand(vp2.x - cxv, vp2.y - cyv, p.x, p.y) < 30) {
          var vn2 = (window.TammiExtra && window.TammiExtra.VLINDERS) ? window.TammiExtra.VLINDERS[T.vlinders[vbi].soort] : "vlinder";
          if (window.TammiExtra && window.TammiExtra.voegVlinderToe) window.TammiExtra.voegVlinderToe(vn2);
          if (window.TammiExtra && window.TammiExtra.voegVondst) window.TammiExtra.voegVondst(vp2.x, vp2.y, T.wereld.b, T.wereld.h, "vlinder " + vn2);
          meldKort("Vlinder gevangen: " + vn2);
          klinkt("vondst");
          T.vlinders.splice(vbi, 1);
          return;
        }
      }
    }
    // Tik op het feestteken in de wereld voor een korte uitleg.
    if (T.feestPlek) {
      var cxv2 = Math.max(0, Math.min(T.wereld.b - DB, T.cam.x));
      var cyv2 = Math.max(0, Math.min(T.wereld.h - DH, T.cam.y));
      if (afstand(T.feestPlek.x - cxv2, T.feestPlek.y - cyv2, p.x, p.y) < 34) {
        var fv2 = feestVandaag();
        if (fv2) {
          meldKort("Vandaag is het " + fv2.naam + ". " + fv2.uitleg);
          klinkt("vondst");
          // v5.0: een feestdag is een mijlpaal — een eigen herkenbaar geluidje.
          if (GELUID && GELUID.speelMijlpaal) GELUID.speelMijlpaal("feestdag");
        }
        return;
      }
    }
    // Natuurverschijnselen (v4.6): tik op een paddenstoel van de heksenkring, op een
    // mossteen, op een nestje of op een dier dat op zijn schuilplaats zit.
    var cxN = Math.max(0, Math.min(T.wereld.b - DB, T.cam.x));
    var cyN = Math.max(0, Math.min(T.wereld.h - DH, T.cam.y));
    if (T.heksenkring) {
      for (var hkt = 0; hkt < T.heksenkring.paddenstoelen.length; hkt++) {
        var hkp = T.heksenkring.paddenstoelen[hkt];
        if (afstand(hkp.x - cxN, hkp.y - cyN, p.x, p.y) < 26) {
          toonWeetjeBallon(heksenkringUitleg(), 9);
          klinkt("vondst");
          return;
        }
      }
    }
    if (T.mosStenen) {
      for (var mst = 0; mst < T.mosStenen.length; mst++) {
        var mso = T.mosStenen[mst];
        if (afstand(mso.x - cxN, mso.y - cyN, p.x, p.y) < 30) {
          var stapN = mso.stap | 0;
          meldKort(stapN <= 0 ? "Nog geen mos op deze steen. Kom later nog eens terug."
            : ("Mos op deze steen: " + stapN + " van 4. Het wordt elke keer een beetje dikker."));
          klinkt("tik");
          return;
        }
      }
    }
    if (T.nesten) {
      var seizN = (window.TammiExtra && window.TammiExtra.seizoenNu) ? window.TammiExtra.seizoenNu() : "zomer";
      var lentN = (REGELS && REGELS.nestBewoond) ? REGELS.nestBewoond(seizN) : (seizN === "lente");
      for (var nst2 = 0; nst2 < T.nesten.length; nst2++) {
        var nso = T.nesten[nst2];
        if (afstand(nso.x - cxN, nso.y - cyN, p.x, p.y) < 34) {
          if (!lentN) meldKort("Het nestje is leeg. In de lente komen de jongen uit.");
          else if ((nso.stap | 0) <= 0) meldKort("Het nestje is nog leeg. Kom binnenkort nog eens terug.");
          else { meldKort("Er zitten " + nso.stap + " jonge vogels in het nestje."); if (GELUID && GELUID.piep) GELUID.piep(nso.stap); }
          klinkt("tik");
          return;
        }
      }
    }
    // Dieren op hun schuilplaats: tik erop en ze zeggen iets over de regen.
    var dierenTik = [];
    if (T.haas) dierenTik.push({ o: T.haas, d: "haas" });
    if (T.specht) dierenTik.push({ o: T.specht, d: "specht" });
    if (T.vos) dierenTik.push({ o: T.vos, d: "vos" });
    if (T.reiger) dierenTik.push({ o: T.reiger, d: "reiger" });
    if (T.eenden && T.eenden.staat !== "klaar") dierenTik.push({ o: T.eenden.kop, d: "eenden" });
    if (T.sven) dierenTik.push({ o: T.sven, d: "sven" });
    for (var dt2 = 0; dt2 < dierenTik.length; dt2++) {
      var dd2 = dierenTik[dt2];
      if (!dd2.o.schuil) continue;
      if (afstand(dd2.o.x - cxN, dd2.o.y - cyN, p.x, p.y) < 44) {
        toonBallon(dd2.d, regelsSchuilZin(dd2.d), 5);
        klinkt("tik");
        return;
      }
    }
    // Het eigen dier van dit seizoen (v4.9): tik erop en het zegt een korte zin.
    if (T.seizoenDier) {
      var sdT = T.seizoenDier;
      if (afstand(sdT.x - cxN, sdT.y - cyN, p.x, p.y) < 46) {
        toonBallon(sdT.soort, sdT.zin, 6);
        if (!sdT.herkend) {
          sdT.herkend = true;
          var Xd3 = window.TammiExtra || {};
          if (Xd3.markeerDier) Xd3.markeerDier(sdT.soort, sdT.waar);
        }
        klinkt("tik");
        return;
      }
    }
    var spulK = spulKnoppen();
    for (var sk = 0; sk < spulK.length; sk++) {
      if (knopGeraakt(spulK[sk], p)) { gebruikSpul(spulK[sk].naam); return; }
    }
    if (knopGeraakt(knopSnuffel, p)) { T.stuur = { aan: false, snuffel: true }; return; }
    if (knopGeraakt(knopGraaf, p)) { T.stuur = { aan: false, graaf: true }; return; }
    T.stuur = { aan: true, bx: p.x, by: p.y, dx: 0, dy: 0, id: e.pointerId };
  });
  doek.addEventListener("pointermove", function (e) {
    if (T.stand === "start" && T.menuSleep) {
      var dy = T.menuSleep.y - doekPunt(e).y;
      if (Math.abs(dy) > 6) T.menuSleep.bewogen = true;
      if (T.menuSleep.bewogen) {
        T.menuScroll = Math.max(0, Math.min(menuScrollMax(), T.menuSleep.start + dy));
        return;  // geen game-stuur terwijl we scrollen
      }
    }
    if (T.stand === "verhalen" && T.verhaalSleep) {
      var vdy = T.verhaalSleep.y - doekPunt(e).y;
      if (Math.abs(vdy) > 6) T.verhaalSleep.bewogen = true;
      if (T.verhaalSleep.bewogen) {
        T.verhaalScroll = Math.max(0, Math.min(verhaalScrollMax(), T.verhaalSleep.start + vdy));
        return;
      }
    }
    if (!T.stuur || !T.stuur.aan || T.stuur.id !== e.pointerId) return;
    var p = doekPunt(e);
    var dx = p.x - T.stuur.bx, dy = p.y - T.stuur.by;
    var l = Math.sqrt(dx * dx + dy * dy) || 1;
    var m = Math.min(1, l / 44);
    T.stuur.dx = dx / l * m; T.stuur.dy = dy / l * m;
  });
  doek.addEventListener("pointerup", function () {
    // Een tik (geen veeg) in het menu opent het aangeraakte hoofdstuk.
    if (T.stand === "start" && T.menuTik != null && T.menuSleep && !T.menuSleep.bewogen) {
      var hs = T.menuTik;
      T.menuSleep = null; T.menuTik = null; T.stuur = null;
      openHoofdstuk(hs);
      return;
    }
    // Een tik in de verhalenlijst opent het aangeraakte verhaal.
    if (T.stand === "verhalen" && T.verhaalTik != null && T.verhaalSleep && !T.verhaalSleep.bewogen) {
      var vi = T.verhaalTik;
      T.verhaalSleep = null; T.verhaalTik = null; T.stuur = null;
      klinkt("tik");
      T.verhaalOpen = vi;
      return;
    }
    T.menuSleep = null;
    T.menuTik = null;
    T.verhaalSleep = null;
    T.verhaalTik = null;
    T.stuur = null;
  });
  doek.addEventListener("pointercancel", function () { T.menuSleep = null; T.menuTik = null; T.verhaalSleep = null; T.verhaalTik = null; T.stuur = null; });
  doek.addEventListener("contextmenu", function (e) { e.preventDefault(); });

  // ---------------------------------------------------------------- start/verder
  // Terwijl je speelt blijft het scherm aan en loopt het deuntje van dit hoofdstuk.
  // Buiten een missie gaat het deuntje uit en mag het scherm gewoon uitvallen.
  function muziekAan() {
    return !!(VOORTGANG && VOORTGANG.muziekAan && VOORTGANG.muziekAan());
  }
  function beginMissie() {
    if (window.TammiScherm) window.TammiScherm.aan(true);
    var hs = Math.floor(T.mi / PER_HOOFDSTUK);
    var sfeer = sfeerVan(hs);
    // v5.0: het deuntje krijgt de klank van het weer van nu (regen lager, zon helderder,
    // onweer met spanning). Zo verandert de muziek met het weer.
    if (GELUID && GELUID.zetWeerMuziek) GELUID.zetWeerMuziek(huidigWeerCode());
    // v5.0: in de vroege ochtend is het eerst even stil — alleen vogels, nog geen muziek.
    // Na een poosje komt de muziek langzaam terug (de teller loopt in spelStap mee).
    var ochtend = !!(GELUID && GELUID.isOchtend && GELUID.isOchtend(uurNu()));
    if (ochtend && muziekAan()) {
      if (GELUID && GELUID.startAchtergrond) GELUID.startAchtergrond("vogels");
      T.ochtendStilte = (GELUID.ochtendStilteSeconden ? GELUID.ochtendStilteSeconden() : 18);
    } else {
      T.ochtendStilte = 0;
      startMissieMuziek();
      // De omgeving (vogels, water, wind of stilte) van deze sfeer loopt mee.
      if (GELUID && GELUID.startAchtergrond && bosgeluidAan()) GELUID.startAchtergrond(sfeer.achtergrond);
    }
  }
  // De muziek van de missie die je speelt: een eigen deuntje per hoofdstuk, of — bij
  // een baas — het eigen baasdeuntje. De eindbaas krijgt zijn bijzondere deuntje.
  function startMissieMuziek() {
    var hs = Math.floor(T.mi / PER_HOOFDSTUK);
    var isEind = (T.mi === MISSIES.length - 1);
    var isBaas = isEind || !!(MISSIES[T.mi] && MISSIES[T.mi].baas);
    if (isBaas) {
      if (GELUID && GELUID.startBaasMuziek && muziekAan()) GELUID.startBaasMuziek(isEind ? "eind" : (hs % 4));
    } else if (GELUID && GELUID.startMelodie && muziekAan()) {
      GELUID.startMelodie(hs);
    }
  }
  function eindeMissie() {
    // Onthoud hoe lang deze missie duurde (v4.7): een lange of juist heel snelle
    // missie laat Tammi even buiten adem hijgen aan het begin van de volgende.
    var mh = MISSIES[T.mi];
    if (mh && mh.tijd > 0) {
      laatsteMissieGebruikt = Math.max(0, mh.tijd - T.tijd);
      laatsteMissieTotaal = mh.tijd;
      T.hijg = regelsHijgNaMissie(laatsteMissieGebruikt, laatsteMissieTotaal) ? HIJG_DUUR : 0;
    }
    if (GELUID && GELUID.stopMelodie) GELUID.stopMelodie();
    if (GELUID && GELUID.stopBosgeluid) GELUID.stopBosgeluid();
    if (GELUID && GELUID.stopBaasMuziek) GELUID.stopBaasMuziek();
    // v5.0: zet de ochtendstilte-teller terug, zodat een volgende missie schoon begint.
    T.ochtendStilte = 0;
    // Stop het voorlezen en haal de ballon weg als je de missie verlaat of naar het
    // menu teruggaat.
    praatStop();
    if (window.TammiScherm) window.TammiScherm.aan(false);
  }
  function begin() {
    if (!klaarMetLaden) return;
    T.score = 0; T.totaal = 0;
    // Een nieuwe missie begint schoon: een oude bewaarde missie vervalt.
    if (VOORTGANG && VOORTGANG.wisBezig) VOORTGANG.wisBezig();
    T.bewaard = null;
    maakMissie(T.gekozen);
    // De baas van een hoofdstuk kondigt zich aan, zodat je weet dat er iets staat
    // te gebeuren.
    if (MISSIES[T.mi] && MISSIES[T.mi].baas) klinkt("baas");
    beginMissie();
  }
  function volgende() {
    // Net de eindbaas verslagen: terug naar het menu in plaats van door te gaan.
    if (T.eindbaasWin) { T.eindbaasWin = false; T.eindbaasActief = false; T.stand = "start"; return; }
    if (T.mi >= MISSIES.length - 1) { window.spelOpnieuw(); return; }
    // Dialoogkeuze verwerken: 'snel' → +5 munten, 'verken' → ster bonus voor volgende missie
    if (T.dialoogKeuze === "snel" && VOORTGANG && VOORTGANG.beloon) {
      if (VOORTGANG.zetMunten) VOORTGANG.zetMunten(5);
    }
    var volgendeSterBonus = (T.dialoogKeuze === "verken") ? 1 : 0;
    var bewaard = T.totaal + T.score;
    if (VOORTGANG && VOORTGANG.wisBezig) VOORTGANG.wisBezig();
    maakMissie(T.mi + 1);
    T.totaal = bewaard;
    T.score = 0;
    T.dialoogSterBonus = volgendeSterBonus;
    Speelhal.bezig(T.totaal);
  }

  // ================================================================ ronde 2
  // Trainingsschema en de natuur.

  // ---------------------------------------------------------------- training
  function trainingLijst() {
    return (window.TammiExtra && window.TammiExtra.TRAINING) ? window.TammiExtra.TRAINING : [];
  }
  function trainingRijen() {
    var boven = rasterBoven() + 8;
    var h = Math.max(30, Math.min(44, Math.round((DH - boven - 70) / 7)));
    var marge = Math.max(12, Math.round(DB * 0.05));
    var b = DB - 2 * marge;
    var uit = [];
    for (var i = 0; i < 7; i++) uit.push({ x: marge, y: boven + i * (h + 4), b: b, h: h });
    return uit;
  }
  function trainingTik(dag) {
    if (!window.TammiExtra || !window.TammiExtra.trainingVinkje) return;
    if (window.TammiExtra.trainingVinkje(dag)) klinkt("vondst");
    else klinkt("tik");
  }
  function tekenTraining() {
    var gehaald = (window.TammiExtra && window.TammiExtra.trainingDezeWeek) ? window.TammiExtra.trainingDezeWeek() : 0;
    menuKop("Trainingsschema", gehaald + " van 7 deze week", T.cursor);
    knopVlak(terugKnop(), "rgba(255,255,255,0.88)", "#2e6b2a", "< terug");
    var lijst = trainingLijst();
    var rijen = trainingRijen();
    var vandaag = (window.TammiExtra && window.TammiExtra.weekdagVan) ? window.TammiExtra.weekdagVan() : 0;
    for (var i = 0; i < rijen.length; i++) {
      var t = rijen[i];
      var gedaan = (window.TammiExtra && window.TammiExtra.trainingGehaald) ? window.TammiExtra.trainingGehaald(i) : false;
      var isVandaag = (i === vandaag);
      tegelVlak(t, gedaan ? "rgba(214,236,205,0.96)" : (isVandaag ? "rgba(255,247,225,0.96)" : "rgba(255,255,255,0.88)"),
        isVandaag ? "#e9a93c" : "rgba(52,90,44,0.28)");
      var d = lijst[i] || { dag: "dag " + (i + 1), oefening: "" };
      // De oefening krijgt een eigen breedte, zodat hij nooit over het vinkje of
      // het woord 'vandaag' heen loopt.
      var ruimteEinde = (isVandaag ? 76 : 34);
      tekstLinksPassend(d.dag, t.x + 14, t.y + t.h / 2 + 5, Math.min(15, t.h * 0.42), "#20401f", 800, 96);
      tekstLinksPassend(d.oefening, t.x + 118, t.y + t.h / 2 + 5, Math.min(13, t.h * 0.36), "#3c5a37", 500,
        t.b - 118 - ruimteEinde);
      if (gedaan) tekenVink(t.x + t.b - 24, t.y + t.h / 2, t.h * 0.34, "#2e6b2a");
      if (isVandaag) tekst("vandaag", t.x + t.b - 52, t.y + t.h / 2 + 5, 11, "#b07a1c", 700, "center");
    }
    tekstPassend(AANRAAK ? "tik een dag aan om een vinkje te zetten" : "toets 1-7 zet een vinkje, Escape gaat terug",
      DB / 2, DH - 12, 12, "#3c5a37", 500, DB - 16);
  }

  window.spelOpnieuw = function () {
    T.score = 0; T.totaal = 0;
    T.stand = "start";
    T.gepauzeerd = false;
    T.cursor = Math.floor(volgendeMissie() / PER_HOOFDSTUK);
    laatste = 0;
    eindeMissie();
  };

  // Alleen voor het maken van beeldmateriaal (opnamen en schermafbeeldingen):
  // hiermee kan een script de stand uitlezen. Het spel zelf gebruikt dit niet.
  window.TammiOpname = {
    stand: function () { return T; },
    // De plekken van de bediening op het startscherm, zodat een proef kan
    // controleren dat knoppen, balk en teller elkaar niet raken.
    indeling: function () {
      return {
        kopOnder: menuKopOnder(),
        balkBoven: menuBalkBoven(),
        rijenBoven: menuRijBoven(),
        actie: startKnoppen(),
        secundair: secundairKnoppen(),
        medaille: medailleKnop(),
        breedte: DB, hoogte: DH
      };
    },
    schatten: function () { return T.schatten; },
    missie: function () { return MISSIES[T.mi]; },
    missies: function () { return MISSIES.length; },
    perHoofdstuk: function () { return PER_HOOFDSTUK; },
    hoofdstukken: function () { return HOOFDSTUKKEN.length; },
    klaar: function () { return klaarMetLaden; },
    open: function (i) { return missieOpen(i); },
    kast: function () { return { munten: muntenVan(), vacht: vachtNaam(), voorraad: voorraadVan(), knoppen: spulKnoppen() }; },
    bewaar: function () { return snapschot(); },
    hervat: function (snap) { return hervat(snap); },
    pauze: function (aan) { T.gepauzeerd = !!aan; return T.gepauzeerd; },
    gepauzeerd: function () { return T.gepauzeerd; },
    dag: function () {
      if (!REGELS || !REGELS.dagMissie) return { vandaag: false, missie: -1 };
      return { vandaag: kanDag(),
        missie: REGELS.dagMissie(REGELS.dagNummer(Date.now()), hoogsteGehaald(), MISSIES.length) };
    },
    menu: function () { return { stand: T.stand, cursor: T.cursor, hoofdstuk: T.kiesHoofdstuk }; },
    naar: function (stand) { T.stand = stand; return T.stand; },
    weer: function () { return T.dagWeer; },
    // Personages met een eigen stem (ronde 9): de ballon, het voorlezen en de naam.
    ballon: function () { return T.ballon; },
    praat: function (sleutel, tekst, sec) { toonBallon(sleutel, tekst, sec); return T.ballon; },
    voorleesAan: function () { return voorleesAan(); },
    stopPraat: function () { praatStop(); return true; },
    naamVan: function () { return naamVan(); },
    // Ronde 11: het bos dat zich herinnert (v4.3). De proef kan hiermee natrekken
    // dat de boom, het plankje, de oude voetstappen, het gastenboek en het
    // standbeeld BLIJVEN bestaan.
    bosbomen: function () { return (window.TammiExtra && window.TammiExtra.bosbomen) ? window.TammiExtra.bosbomen() : []; },
    bosbomenVoor: function (mi) { return (window.TammiExtra && window.TammiExtra.bosbomenVoor) ? window.TammiExtra.bosbomenVoor(mi) : []; },
    plankjes: function () { return (window.TammiExtra && window.TammiExtra.plankjes) ? window.TammiExtra.plankjes() : []; },
    gastenboek: function () { return (window.TammiExtra && window.TammiExtra.gastenboek) ? window.TammiExtra.gastenboek() : []; },
    standbeeldVan: function () { return (window.TammiExtra && window.TammiExtra.standbeeld) ? window.TammiExtra.standbeeld() : null; },
    oudeRoute: function () { return T.oudeRoute || []; },
    personageZin: function (sleutel, i) { return personageZin(sleutel, i); },
    bewoners: function () { return bewonerLijst(); },
    isDonker: function () { return isDonker(); },
    // De schil meldt hiermee dat de missie zojuist bewaard is (auto-opslaanstand).
    bewaard: function () { T.bewaardKort = 2.2; return true; },
    zet: function (n) { T.gekozen = Math.max(0, Math.min(MISSIES.length - 1, n | 0)); },
    // De zes sfeerdetails (v4.7): de proef kan de stap aandrijven en de omstandigheden
    // natrekken (plas, drijvende bladeren, muggen, adem en het afschudden).
    detailStap: function (dt) { sfeerDetailsStap(typeof dt === "number" ? dt : 0.1); return true; },
    muggenStart: function () { muggenStart(); return T.muggen.length; },
    muggenActief: function (seizoen, uur) { return regelsMuggenActief(seizoen, uur, true); },
    hijg: function () { return T.hijg; },
    schud: function () { return T.schudWater; },
    plas: function () { return T.plas; },
    drijfBladeren: function () { return T.drijfBladeren; },
    adem: function () { return T.adem; },
    // De zes nieuwe sfeerdetails (v4.8): de proef kan de stap aandrijven en de
    // omstandigheden natrekken (vlinder op de neus, druppels, modder, bijen, sneeuw
    // en de regenboog).
    detail2Stap: function (dt) { sfeerDetails2Stap(typeof dt === "number" ? dt : 0.1); return true; },
    vlinderNeus: function () { return T.vlinderNeus; },
    bijen: function () { return T.bijen; },
    bijenStart: function () { bijenStart(); return T.bijen.length; },
    bloemen: function () { return T.bloemen; },
    bladDruppels: function () { return T.bladDruppels; },
    modderSporen: function () { return T.modderSporen; },
    sneeuwLaag: function () { return T.sneeuwLaag; },
    sneeuwSmeltDruppels: function () { return T.sneeuwSmeltDruppels; },
    regenboog: function () { return T.regenboog; },
    start: function (n) {
      if (typeof n === "number") T.gekozen = Math.max(0, Math.min(MISSIES.length - 1, n | 0));
      begin();
    }
  };

  T.cursor = Math.floor(volgendeMissie() / PER_HOOFDSTUK);
  T.kiesHoofdstuk = T.cursor;
  laatste = performance.now();
  requestAnimationFrame(stap);
})();
