// Extra inhoud voor Tammi op missie: dagboek, weetjes, avontuurlogboek,
// ster-galerie, boscijfer, geheime brief en meer.
(function () {
  "use strict";

  // ---------------------------------------------------------------- weetjes over het bos
  var WEETJES = [
    "De egel slaagt er soms in om meer dan 200 insecten per nacht te vangen.",
    "Een vliegenzwam kan tien jaar oud worden — de hoed groeit elk jaar opnieuw.",
    "Tammi heeft een reukzin die minstens 10.000 keer beter is dan die van een mens.",
    "Mos kan droogte overleven door gewoon in rust te wachten, soms wel tien jaar.",
    "Eikels met een kleine plek kiemen het best; boswachters sorteren ze voor het planten.",
    "Een dennenappel is een zaadbeschermknop: bij warm weer gaat hij open, bij regen dicht.",
    "De ree legt elke dag een route van tien kilometer af, altijd via dezelfde paden.",
    "Een berk kan in één dag meer dan 200 liter water uit de grond halen.",
    "Vossenpootmos groeit maar 1 millimeter per jaar — een oud mos is echt oud.",
    "Tammi's voorouders, de wolf, kan geuren opsporen op 2,5 kilometer afstand.",
    "De meeste paddenstoelen groeien in de nacht, als de lucht vochtig is.",
    "Een eik leeft gemiddeld 500 jaar; de oudste Nederlandse eik is meer dan 700 jaar oud.",
    "Bosgrond is een levende spons: hij houdt tien keer zijn eigen gewicht aan water vast.",
    "Varens zijn een van de oudste planten op aarde — ze bestaan al 360 miljoen jaar.",
    "Een mus eet elke dag de helft van zijn lichaamsgewicht aan zaadjes.",
    "De bladluis produceert zoete honingdauw; mieren houden er lustig van.",
    "In één hectare bos wonen meer dan 2000 soorten insecten.",
    "Bomen sturen suikers via hun wortels naar buurplanten die in de schaduw staan.",
    "Een blad valt pas als de boom er actief een kurkstopper voor groeit.",
    "De zwarte specht maakt holen die ook later door uilen en vleermuizen gebruikt worden.",
    "Regenwormen verslepen soms hun lichaamsgewicht aan aarde in één nacht.",
    "Slijmzwammen zijn geen schimmels — ze zijn verwant aan amoeben.",
    "De bosgrond van een oud loofbos bevat meer leven dan de oceaan.",
    "Beuk-kiemen gebruiken hun eerste blad als zonnepaneel en hun tweede al als echte bladeren.",
    "De geur van natte aarde heet 'petrichor' — hij komt van een stofje dat bacteriën aanmaken.",
    "Een hermelijn is in de zomer bruin maar wordt in de winter spierwit.",
    "De gewone vliegenzwam bevat muscarine, maar de geur trekt vliegen aan die de sporen verspreiden.",
    "Eikenmijten kunnen duizend eieren per dag leggen als ze genoeg blaadjes vinden.",
    "In Nederland leven meer dan 5000 soorten paddenstoelen.",
    "Tammi's soort kan de hartslag van een mens al horen op tien meter afstand.",
  ];

  // ---------------------------------------------------------------- dagboek zinnen
  // Één zin per dag; gekozen op dagnummer (deterministisch).
  var DAGBOEK = [
    "Vandaag vond ik een schat bij de grote eik — de geur leidde me precies de goede kant op.",
    "Het rook vandaag naar paddenstoelen. Ik heb er zeven gevonden en één aangestaard.",
    "De wind stond verkeerd maar ik heb toch alle schatten gevonden. Trots!",
    "Er lag een slak op mijn favoriete steen. Ik heb hem vriendelijk opzijgeschoven.",
    "Vandaag liep Mayra mee. Ze weet altijd precies waar de schatten verstopt zijn.",
    "Ik rook een vos, maar ik zag hem niet. De volgende keer misschien.",
    "Het bos was stil vandaag. Alleen de wind en mijn poten op de bladeren.",
    "Ik heb een schat gevonden vlak bij een beek! Het water rook zo fris.",
    "Vandaag graafde ik zo snel dat de modder in mijn bril spoot. Moest hem afvegen.",
    "De zon stond laag en scheen door de bomen. Mooi. Maar schatten zoek je ook in de schaduw.",
    "Er zat een pad op het graafpad. Ik heb eromheen gelopen.",
    "Vandaag heb ik een schat gevonden die zo diep zat dat ik tot mijn schouders in de grond stond.",
    "Het mos was nat van de dauw. Mijn poten ruiken nu naar aarde en gras.",
    "Vandaag drie sterren op de moeilijkste missie! Ik ga morgen weer.",
    "Er vloog een roofvogel over. Ik keek omhoog en miste bijna de schat.",
    "De bessen aan de struik waren rijp. Ik heb er één geproefd — wrang.",
    "Vandaag liep ik een nieuw gedeelte van het bos in. Zo veel geuren!",
    "De schatten roken vandaag een beetje muf. Misschien lang begraven geweest.",
    "Ik heb drie keer de weg kwijtgemaakt. Maar uiteindelijk alles gevonden.",
    "Er lag een dood blad precies boven de schat. Mooi verborgen, maar niet voor mijn neus.",
    "Vandaag graafde ik mee met de regen — lekker zacht in de grond.",
    "Ik heb een eekhoorntje gevolgd. Hij wist niets van de schat, maar hij was wel grappig.",
    "De geur van vers hout na de storm. Ik heb er even van genoten voor ik verder ging.",
    "Vandaag heb ik een dagrecord gebroken! De schatten lagen precies op mijn route.",
    "Er was een mist over het bos. Alles leek stil. Ik heb gesnuffeld en gevonden.",
    "De bodem was bevroren. Harder graven, maar het lukte.",
    "Vandaag heeft een mus naast me zitten zingen terwijl ik zocht. Fijn gezelschap.",
    "Ik heb een vliegenzwam van dichtbij bekeken. Prachtig, maar ik heb hem laten staan.",
    "De grond rook naar regen die nog niet gevallen was. Even later kletsnat.",
    "Vandaag gevonden: de allerlaatste schat op het allerlaatste moment. Hart klopte snel.",
  ];

  // ---------------------------------------------------------------- avontuurlogboek
  var LOGBOEK_SLEUTELS = {
    EERSTE_SCHAT:     "tammi.log.eerste-schat",
    EERSTE_3STERREN:  "tammi.log.eerste-3sterren",
    EERSTE_WOLF:      "tammi.log.eerste-wolf",
    EERSTE_REEKS_7:   "tammi.log.eerste-reeks7",
    EERSTE_MEDAILLE:  "tammi.log.eerste-medaille",
    EERSTE_HOOFDSTUK: "tammi.log.eerste-hst",
    EERSTE_VACHT:     "tammi.log.eerste-vacht",
    EERSTE_500:       "tammi.log.missie500",
    EERSTE_MAYRA:     "tammi.log.eerste-mayra",
    EERSTE_COMBO:     "tammi.log.eerste-combo",
  };
  var LOGBOEK_LABELS = {
    EERSTE_SCHAT:     "Eerste schat opgegraven",
    EERSTE_3STERREN:  "Eerste 3-sterrenmissie",
    EERSTE_WOLF:      "Eerste baas verslagen",
    EERSTE_REEKS_7:   "Eerste reeks van 7 dagen",
    EERSTE_MEDAILLE:  "Eerste medaille",
    EERSTE_HOOFDSTUK: "Eerste hoofdstuk voltooid",
    EERSTE_VACHT:     "Eerste vacht gekocht",
    EERSTE_500:       "Missie 500 gehaald",
    EERSTE_MAYRA:     "Eerste keer Mayra's hulp",
    EERSTE_COMBO:     "Eerste combinatie van 3",
  };

  function logDatum(sleutel) {
    try { return localStorage.getItem(sleutel); } catch (e) { return null; }
  }
  function logMark(sleutel) {
    if (logDatum(sleutel)) return false;
    try { localStorage.setItem(sleutel, new Date().toLocaleDateString("nl-NL")); return true; }
    catch (e) { return false; }
  }
  function logboek() {
    var uit = [];
    for (var k in LOGBOEK_SLEUTELS) {
      if (!Object.prototype.hasOwnProperty.call(LOGBOEK_SLEUTELS, k)) continue;
      var datum = logDatum(LOGBOEK_SLEUTELS[k]);
      uit.push({ naam: k, label: LOGBOEK_LABELS[k], datum: datum });
    }
    return uit;
  }

  // ---------------------------------------------------------------- ster-galerie
  function sterGalerie(uitslagen, hoogste, totaal) {
    var uit = [];
    for (var i = 0; i < totaal; i++) {
      try {
        var ruw = uitslagen ? uitslagen[String(i)] : null;
        var s = (ruw && typeof ruw[0] === "number") ? ruw[0] : 0;
        var open = i <= hoogste + 1;
        uit.push({ i: i, sterren: s, open: open });
      } catch (e) {
        uit.push({ i: i, sterren: 0, open: false });
      }
    }
    return uit;
  }

  // ---------------------------------------------------------------- boscijfer (0-100)
  // Weging: missies 30%, sterren 25%, reeks 15%, medailles 15%, boscijfer 15%
  function boscijfer(stand, medaillesTotaal) {
    if (!stand) return 0;
    var mis  = stand.aantal > 0 ? Math.min(1, stand.missies / stand.aantal) : 0;
    var ster = stand.aantal > 0 ? Math.min(1, stand.sterren / (stand.aantal * 3)) : 0;
    var reeks = Math.min(1, (stand.besteReeks || 0) / 30);
    var med  = medaillesTotaal > 0 ? Math.min(1, (stand.medaillesGehaald || 0) / medaillesTotaal) : 0;
    var var_ = stand.vachten > 0 ? Math.min(1, stand.vachten / 8) : 0;
    return Math.round((mis * 30 + ster * 25 + reeks * 15 + med * 15 + var_ * 15));
  }

  // ---------------------------------------------------------------- dagboek
  function dagboekZin(dagNummer) {
    return DAGBOEK[((dagNummer | 0) % DAGBOEK.length + DAGBOEK.length) % DAGBOEK.length];
  }

  // ---------------------------------------------------------------- weetje
  function weetje(missieNummer) {
    return WEETJES[((missieNummer | 0) % WEETJES.length + WEETJES.length) % WEETJES.length];
  }

  // ---------------------------------------------------------------- geheime brief
  // Na missie 250 (index 249) verschijnt er een brief van een onbekende.
  var BRIEVEN = [
    { na: 249, tekst: "Lieve Tammi, ik weet wie jij bent. Ik heb lang op je gewacht. Zoek me op bij de oudste boom. — Een vriend." },
    { na: 499, tekst: "Tammi, je bent verder gekomen dan iedereen. De oudste boom heeft iets voor je bewaard. Kom gauw. — Een vriend." },
    { na: 749, tekst: "Je hebt het bos helemaal doorzocht. Gefeliciteerd, Tammi. Het bos zal je nooit vergeten. — Het bos zelf." },
  ];
  function briefVoor(missieIndex) {
    for (var i = BRIEVEN.length - 1; i >= 0; i--) {
      if (missieIndex >= BRIEVEN[i].na) return BRIEVEN[i];
    }
    return null;
  }
  var S_BRIEVEN_GEZIEN = "tammi.brieven-gezien";
  function briefGezien(na) {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_BRIEVEN_GEZIEN) || "[]");
      return lijst.indexOf(na) >= 0;
    } catch (e) { return false; }
  }
  function markeerBriefGezien(na) {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_BRIEVEN_GEZIEN) || "[]");
      if (lijst.indexOf(na) < 0) { lijst.push(na); localStorage.setItem(S_BRIEVEN_GEZIEN, JSON.stringify(lijst)); }
    } catch (e) { /* niets */ }
  }

  // ---------------------------------------------------------------- boswoorden (woordstempels)
  // Veertig Nederlandse boswoorden. In elke 25e missie vind je er één als stempel.
  var WOORDSTEMPELS = [
    "eik", "mos", "beek", "dauw", "varen", "den", "blad", "das", "spoor", "nevel",
    "wolf", "eikel", "holte", "struik", "kluit", "rijs", "veen", "heide", "kim", "lot",
    "vacht", "tak", "noot", "burcht", "adder", "vlinder", "humus", "loo", "geruis", "wortel",
    "knoest", "zode", "dop", "twijg", "vlier", "braam", "sluier", "ruis", "zoom", "groen"
  ];

  // ---------------------------------------------------------------- fossielen (acht soorten)
  var FOSSIELEN = [
    "ammoniet", "belemniet", "haaientand", "zeelilie",
    "trilobiet", "voetspoor", "dennenappel", "barnsteen"
  ];

  // ---------------------------------------------------------------- vlinders (acht soorten)
  var VLINDERS = [
    "citroenvlinder", "dagpauwoog", "atalanta", "kleine vos",
    "koolwitje", "gehakkelde aurelia", "bont zandoogje", "oranjetipje"
  ];

  // ---------------------------------------------------------------- Tammi's notities (vijfentwintig)
  // Korte briefjes die vrijkomen na elke tachtig gehaalde missies (80, 160, ...).
  var NOTITIES = [
    "Vandaag voor het eerst een spoor gevonden dat niet van mij was. Van wie wel?",
    "De oude eik ruikt naar honing als de zon erop staat. Ik ga daar vaker langs.",
    "Mayra zei dat ik te snel graaf. Maar de schat wou eruit!",
    "Ik heb een veer gevonden. Van een uil, denk ik. Bewaard tussen mijn bladeren.",
    "Het mos is zachter na de regen. Mijn poten zakken er bijna in weg.",
    "Vandaag geen haast. Gewoon gelopen en geluisterd naar de vogels.",
    "Er lag ijs op de plas. Ik heb mijn neus erop gedrukt en het kraakte.",
    "Een vlinder bleef op mijn snuit zitten. Ik durfde niet te niezen.",
    "Het bos is 's nachts niet stil. Er is altijd wel iets dat ritselt.",
    "Ik heb geleerd: graaf nooit waar mieren wonen. Ze zijn snel boos.",
    "De beek stond hoog vandaag. Ik heb er met mijn poten in gestaan, lekker koel.",
    "Een dennenappel op mijn kop viel. Ik schrok, toen lachte ik.",
    "Sven vertelde dat hij noten verstopt. Ik heb niets gevraagd, maar wel geroken.",
    "Vandaag een fossiel gevonden. Zo oud! Ouder dan de oudste boom hier.",
    "Mijn beste truc: snuffel laag, graaf hoog. Werkt bijna altijd.",
    "Het regende de hele dag. Ik rook de schatten door het water heen.",
    "Ik heb een gat gegraven en er weer dichtgemaakt. Soms is graven leuk op zich.",
    "Boris was in de buurt. Ik deed alsof ik hem niet zag. Hij deed hetzelfde.",
    "Als ik moe ben leg ik mijn snuit op de koele aarde. Dan gaat het weer.",
    "Vandaag alle schatten gevonden op één dag. Dat was een goede dag.",
    "Ik hou van de geur van net gevallen bladeren. Bruin en knapperig.",
    "Er groeit een paddenstoel op mijn lievelingssteen. Ik loop eromheen nu.",
    "De sterren boven het bos zijn mooier dan overdag de zon.",
    "Ik heb een kaartfragment gevonden. Een klein stukje perkament, ruikt oud.",
    "Morgen ga ik weer. Het bos wacht altijd op mij.",
  ];

  // ---------------------------------------------------------------- verzamelingen (localStorage)
  // Kaartfragmenten: een lijst met hoofdstuknummers (0-49).
  var S_KAART = "tammi.kaartfragmenten";
  function kaartfragmenten() {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_KAART) || "[]");
      if (Object.prototype.toString.call(lijst) !== "[object Array]") return [];
      return lijst.filter(function (n) { return typeof n === "number" && n >= 0 && n < 50; });
    } catch (e) { return []; }
  }
  function voegKaartfragmentToe(hs) {
    var hs2 = hs | 0;
    if (hs2 < 0 || hs2 >= 50) return false;
    try {
      var lijst = kaartfragmenten();
      if (lijst.indexOf(hs2) >= 0) return false;
      lijst.push(hs2);
      localStorage.setItem(S_KAART, JSON.stringify(lijst));
      return true;
    } catch (e) { return false; }
  }

  // Geheime munten: hoeveel je er gevonden hebt.
  var S_MUNTEN = "tammi.geheimeMunten";
  function geheimeMunten() {
    try { var n = parseInt(localStorage.getItem(S_MUNTEN), 10); return isFinite(n) && n >= 0 ? n : 0; }
    catch (e) { return 0; }
  }
  function voegGeheimeMuntToe() {
    var n = geheimeMunten() + 1;
    try { localStorage.setItem(S_MUNTEN, String(n)); } catch (e) { /* niets */ }
    return n;
  }

  // Mysterieuze eikels.
  var S_EIKELS = "tammi.eikels";
  function eikels() {
    try { var n = parseInt(localStorage.getItem(S_EIKELS), 10); return isFinite(n) && n >= 0 ? n : 0; }
    catch (e) { return 0; }
  }
  function voegEikelToe() {
    var n = eikels() + 1;
    try { localStorage.setItem(S_EIKELS, String(n)); } catch (e) { /* niets */ }
    return n;
  }

  // Woordstempels: een lijst met woordindices.
  var S_WOORDEN = "tammi.woordstempels";
  function woordstempels() {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_WOORDEN) || "[]");
      if (Object.prototype.toString.call(lijst) !== "[object Array]") return [];
      return lijst.filter(function (n) { return typeof n === "number" && n >= 0 && n < WOORDSTEMPELS.length; });
    } catch (e) { return []; }
  }
  function voegWoordstempelToe(idx) {
    var i2 = idx | 0;
    if (i2 < 0 || i2 >= WOORDSTEMPELS.length) return false;
    try {
      var lijst = woordstempels();
      if (lijst.indexOf(i2) >= 0) return false;
      lijst.push(i2);
      localStorage.setItem(S_WOORDEN, JSON.stringify(lijst));
      return true;
    } catch (e) { return false; }
  }

  // Fossielen: per soort een aantal.
  var S_FOSSIELEN = "tammi.fossielen";
  function fossielen() {
    var uit = {};
    try {
      var data = JSON.parse(localStorage.getItem(S_FOSSIELEN) || "{}");
      if (!data || typeof data !== "object") data = {};
      for (var i = 0; i < FOSSIELEN.length; i++) uit[FOSSIELEN[i]] = data[FOSSIELEN[i]] | 0;
    } catch (e) {
      for (var j = 0; j < FOSSIELEN.length; j++) uit[FOSSIELEN[j]] = 0;
    }
    return uit;
  }
  function voegFossielToe(naam) {
    if (FOSSIELEN.indexOf(naam) < 0) return false;
    try {
      var data = JSON.parse(localStorage.getItem(S_FOSSIELEN) || "{}");
      if (!data || typeof data !== "object") data = {};
      data[naam] = (data[naam] | 0) + 1;
      localStorage.setItem(S_FOSSIELEN, JSON.stringify(data));
      return true;
    } catch (e) { return false; }
  }

  // Vlinders: een lijst met soortnamen.
  var S_VLINDERS = "tammi.vlinders";
  function vlinders() {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_VLINDERS) || "[]");
      if (Object.prototype.toString.call(lijst) !== "[object Array]") return [];
      return lijst.filter(function (n) { return VLINDERS.indexOf(n) >= 0; });
    } catch (e) { return []; }
  }
  function voegVlinderToe(naam) {
    if (VLINDERS.indexOf(naam) < 0) return false;
    try {
      var lijst = vlinders();
      if (lijst.indexOf(naam) >= 0) return false;
      lijst.push(naam);
      localStorage.setItem(S_VLINDERS, JSON.stringify(lijst));
      return true;
    } catch (e) { return false; }
  }

  // Bosboek-bibliotheek: welke weetjes (op index) je al gezien hebt.
  var S_BIEB = "tammi.bieb";
  function bieb() {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_BIEB) || "[]");
      if (Object.prototype.toString.call(lijst) !== "[object Array]") return [];
      return lijst.filter(function (n) { return typeof n === "number" && n >= 0 && n < WEETJES.length; });
    } catch (e) { return []; }
  }
  function voegBiebToe(idx) {
    var i2 = idx | 0;
    if (i2 < 0 || i2 >= WEETJES.length) return false;
    try {
      var lijst = bieb();
      if (lijst.indexOf(i2) >= 0) return false;
      lijst.push(i2);
      localStorage.setItem(S_BIEB, JSON.stringify(lijst));
      return true;
    } catch (e) { return false; }
  }

  // ---------------------------------------------------------------- combinatie-teller
  // De combobonus loopt in het spel; hier alleen de label-teruggave.
  function comboLabel(n) {
    if (n <= 1) return "";
    return "Combo \xd7" + Math.min(n, 5);
  }

  // ---------------------------------------------------------------- oorkonden (hoofdstuk-voltooiing)
  var S_OORKONDEN = "tammi.oorkonden";
  function oorkondGezien(hs) {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_OORKONDEN) || "[]");
      return lijst.indexOf(hs | 0) >= 0;
    } catch (e) { return false; }
  }
  function markeerOorkonde(hs) {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_OORKONDEN) || "[]");
      if (lijst.indexOf(hs | 0) < 0) { lijst.push(hs | 0); localStorage.setItem(S_OORKONDEN, JSON.stringify(lijst)); }
    } catch (e) { /* niets */ }
  }

  // ---------------------------------------------------------------- hoofdstuk-intro's (tussenfilmpje)
  var S_INTROS = "tammi.intros";
  function introGezien(hs) {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_INTROS) || "[]");
      return lijst.indexOf(hs | 0) >= 0;
    } catch (e) { return false; }
  }
  function markeerIntro(hs) {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_INTROS) || "[]");
      if (lijst.indexOf(hs | 0) < 0) { lijst.push(hs | 0); localStorage.setItem(S_INTROS, JSON.stringify(lijst)); }
    } catch (e) { /* niets */ }
  }

  // ---------------------------------------------------------------- schattenboek
  var S_SCHATTENBOEK = "tammi.schattenboek";
  var SCHAT_SOORTEN = ["bot", "bal", "speelgoed"];
  function schatGevonden(soort) {
    try {
      var data = JSON.parse(localStorage.getItem(S_SCHATTENBOEK) || "{}");
      var naam = SCHAT_SOORTEN[soort | 0] || "bot";
      data[naam] = (data[naam] | 0) + 1;
      localStorage.setItem(S_SCHATTENBOEK, JSON.stringify(data));
    } catch (e) { /* niets */ }
  }
  function schattenboek() {
    try {
      var data = JSON.parse(localStorage.getItem(S_SCHATTENBOEK) || "{}");
      return SCHAT_SOORTEN.map(function (naam) { return { naam: naam, aantal: data[naam] | 0 }; });
    } catch (e) { return SCHAT_SOORTEN.map(function (naam) { return { naam: naam, aantal: 0 }; }); }
  }

  // ---------------------------------------------------------------- trainingsschema
  // Een weekschema met zeven dagen, elk met een oefening. Haal je de oefening van
  // een dag, dan zet je een vinkje. Per week wordt bijgehouden hoeveel dagen al
  // gedaan zijn. Opgeslagen onder tammi.training.
  var TRAINING = [
    { dag: "maandag", oefening: "Graaf tien schatten" },
    { dag: "dinsdag", oefening: "Haal een missie met drie sterren" },
    { dag: "woensdag", oefening: "Raap de mysterieuze eikel op" },
    { dag: "donderdag", oefening: "Haal twee missies" },
    { dag: "vrijdag", oefening: "Vang een vlinder" },
    { dag: "zaterdag", oefening: "Versla een baas" },
    { dag: "zondag", oefening: "Speel de dagmissie" }
  ];
  var S_TRAINING = "tammi.training";
  function training() {
    try {
      var data = JSON.parse(localStorage.getItem(S_TRAINING) || "{}");
      if (!data || typeof data !== "object") return {};
      return data;
    } catch (e) { return {}; }
  }
  // Weeknummer sinds het begin (elke zeven dagen een nieuwe week).
  function weekNummer(nu) { return Math.floor(((nu || 0) / 86400000) / 7); }
  function weekSleutel(nu) { return "w" + weekNummer(nu); }
  // Welke weekdag is het vandaag? Maandag = 0, zondag = 6.
  function weekdagVan(nu) {
    var d = new Date(typeof nu === "number" ? nu : Date.now()).getDay();
    return (d + 6) % 7;
  }
  function trainingGehaald(dag, nu) {
    var d = dag | 0;
    if (d < 0 || d > 6) return false;
    return !!training()[weekSleutel(nu) + "-" + d];
  }
  function trainingVinkje(dag, nu) {
    var d = dag | 0;
    if (d < 0 || d > 6) return false;
    try {
      var data = training();
      var sleutel = weekSleutel(nu) + "-" + d;
      if (data[sleutel]) return false;
      data[sleutel] = 1;
      localStorage.setItem(S_TRAINING, JSON.stringify(data));
      return true;
    } catch (e) { return false; }
  }
  function trainingDezeWeek(nu) {
    var data = training();
    var wk = weekSleutel(nu);
    var uit = 0;
    for (var d = 0; d < 7; d++) if (data[wk + "-" + d]) uit++;
    return uit;
  }

  window.TammiExtra = {
    weetje: weetje,
    dagboekZin: dagboekZin,
    avontuurlogboek: logboek,
    logMark: logMark,
    LOGBOEK_SLEUTELS: LOGBOEK_SLEUTELS,
    sterGalerie: sterGalerie,
    boscijfer: boscijfer,
    briefVoor: briefVoor,
    briefGezien: briefGezien,
    markeerBriefGezien: markeerBriefGezien,
    comboLabel: comboLabel,
    WEETJES: WEETJES,
    DAGBOEK: DAGBOEK,
    GEHEIME_BRIEVEN: BRIEVEN,
    oorkondGezien: oorkondGezien,
    markeerOorkonde: markeerOorkonde,
    introGezien: introGezien,
    markeerIntro: markeerIntro,
    schatGevonden: schatGevonden,
    schattenboek: schattenboek,
    // Verzamelingen (ronde 1: verzamelen, kaarten, uitrusting)
    WOORDSTEMPELS: WOORDSTEMPELS,
    FOSSIELEN: FOSSIELEN,
    VLINDERS: VLINDERS,
    NOTITIES: NOTITIES,
    kaartfragmenten: kaartfragmenten,
    voegKaartfragmentToe: voegKaartfragmentToe,
    geheimeMunten: geheimeMunten,
    voegGeheimeMuntToe: voegGeheimeMuntToe,
    eikels: eikels,
    voegEikelToe: voegEikelToe,
    woordstempels: woordstempels,
    voegWoordstempelToe: voegWoordstempelToe,
    fossielen: fossielen,
    voegFossielToe: voegFossielToe,
    vlinders: vlinders,
    voegVlinderToe: voegVlinderToe,
    bieb: bieb,
    voegBiebToe: voegBiebToe,
    // Trainingsschema (ronde 2)
    TRAINING: TRAINING,
    training: training,
    trainingGehaald: trainingGehaald,
    trainingVinkje: trainingVinkje,
    trainingDezeWeek: trainingDezeWeek,
    weekdagVan: weekdagVan,
    weekSleutel: weekSleutel,
  };
})();
