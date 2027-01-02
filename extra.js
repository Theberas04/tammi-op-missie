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

  // ---------------------------------------------------------------- kaartjes bij de vondsten (v4.2)
  // Elk fossiel krijgt een naamkaartje: hoe het heet, wat het vroeger was en hoe
  // oud het ongeveer is. De namenlijst hierboven blijft de sleutel; hier staat de
  // uitleg erbij, zodat een tik op het fossiel het kaartje kan tonen.
  var FOSSIEL_KAART = {
    ammoniet: "een inktvis met een huisje, ongeveer 200 miljoen jaar oud",
    belemniet: "de inwendige schelp van een inktvis, ongeveer 100 miljoen jaar oud",
    haaientand: "de tand van een oerhaai, ongeveer 50 miljoen jaar oud",
    zeelilie: "een zeedier dat op een steel stond, ongeveer 300 miljoen jaar oud",
    trilobiet: "een uitgestorven zeekreeftje, ongeveer 400 miljoen jaar oud",
    voetspoor: "de afdruk van een oerwezen in de modder, ongeveer 250 miljoen jaar oud",
    dennenappel: "de kegel van een oerdem, ongeveer 90 miljoen jaar oud",
    barnsteen: "versteend hars met een insect erin, ongeveer 40 miljoen jaar oud"
  };
  function fossielKaart(naam) { return FOSSIEL_KAART[naam] || ""; }

  // Elke vlinder vliegt alleen in zijn eigen maanden. De periode staat als lijst
  // met maandnummers (0 = januari) zodat het spel kan uitrekenen of hij nú vliegt;
  // de leesbare tekst staat eronder voor de verzameling.
  var VLINDER_PERIODE = {
    citroenvlinder: [2, 3, 4, 5],
    oranjetipje: [3, 4],
    dagpauwoog: [0, 1, 5, 6, 7, 8, 11],
    koolwitje: [4, 5, 6, 7, 8],
    "kleine vos": [5, 6, 7],
    atalanta: [6, 7, 8, 9],
    "gehakkelde aurelia": [7, 8, 9],
    "bont zandoogje": [5, 6]
  };
  var VLINDER_MAANDEN = {
    citroenvlinder: "maart tot juni",
    oranjetipje: "april tot mei",
    dagpauwoog: "juni tot september, en op warme winterdagen",
    koolwitje: "mei tot september",
    "kleine vos": "juni tot augustus",
    atalanta: "juli tot oktober",
    "gehakkelde aurelia": "augustus tot oktober",
    "bont zandoogje": "juni tot juli"
  };
  // Korte versie voor in de kleine tegels van de verzameling.
  var VLINDER_KORT = {
    citroenvlinder: "mrt-jun",
    oranjetipje: "apr-mei",
    dagpauwoog: "jun-sep + winter",
    koolwitje: "mei-sep",
    "kleine vos": "jun-aug",
    atalanta: "jul-okt",
    "gehakkelde aurelia": "aug-okt",
    "bont zandoogje": "jun-jul"
  };
  function vlinderMaanden(naam) { return VLINDER_MAANDEN[naam] || ""; }
  function vlinderKort(naam) { return VLINDER_KORT[naam] || ""; }
  function vlinderVliegt(naam, maand) {
    var p = VLINDER_PERIODE[naam];
    if (!p) return true;
    var m = (((maand | 0) % 12) + 12) % 12;
    return p.indexOf(m) >= 0;
  }
  // De vlinders die in een bepaalde maand te vinden zijn.
  function vlindersInMaand(maand) {
    var uit = [];
    for (var i = 0; i < VLINDERS.length; i++) if (vlinderVliegt(VLINDERS[i], maand)) uit.push(VLINDERS[i]);
    return uit;
  }

  // Bij elk van de veertig woordstempels een korte uitleg in één zin.
  var WOORD_BETEKENIS = {
    eik: "een grote loofboom met eikels als vruchten.",
    mos: "een zacht, groen plantje dat op stenen en schors groeit.",
    beek: "een klein, stromend watertje in het bos.",
    dauw: "kleine druppeltjes water die 's nachts op de bladeren komen.",
    varen: "een plant met grote veervormige bladeren, zonder bloemen.",
    den: "een naaldboom met kegels, zoals de grove den.",
    blad: "het platte groene deel van een plant of boom.",
    das: "een groot, schuw dier dat in een burcht onder de grond woont.",
    spoor: "een afdruk of geur die een dier achterlaat.",
    nevel: "een dunne mist die laag boven de grond hangt.",
    wolf: "een wild roofdier dat in een roedel jaagt.",
    eikel: "de noot van de eik, met een dopje erop.",
    holte: "een lege ruimte in een boom of in de grond.",
    struik: "een kleine, lage plant met veel takken.",
    kluit: "een brok aarde die aan elkaar kleeft.",
    rijs: "een bosje dunne, buigzame takken.",
    veen: "natte grond van halfvergane planten.",
    heide: "een open vlakte met lage paarse struikjes.",
    kim: "de lijn waar het land de lucht raakt.",
    lot: "wat er met je gaat gebeuren; je toekomst.",
    vacht: "de harige huid van een dier.",
    tak: "een houtig deel van een boom of struik.",
    noot: "een harde vrucht met een eetbare kern.",
    burcht: "het hol of nest waar een dier woont.",
    adder: "een giftige slang met een zigzagpatroon op de rug.",
    vlinder: "een insect met grote, kleurige vleugels.",
    humus: "de donkere, vruchtbare laag van vergane bladeren.",
    loo: "een oud woord voor een licht bos of een open plek.",
    geruis: "een zacht, aanhoudend geluid, zoals de wind in de bladeren.",
    wortel: "het deel van een plant dat onder de grond water opzuigt.",
    knoest: "een harde, verdikte plek in het hout van een boom.",
    zode: "een stuk gras met de aarde er nog aan.",
    dop: "het harde omhulsel van een noot of een zaadje.",
    twijg: "een dun, jong takje.",
    vlier: "een struik met witte bloemen en kleine zwarte bessen.",
    braam: "een doornstruik met eetbare zwarte vruchten.",
    sluier: "een dun doek of een dunne nevel die iets bedekt.",
    ruis: "een zwak suizend geluid, zoals van de wind.",
    zoom: "de rand ergens van, of de rand van het bos.",
    groen: "de kleur van bladeren en gras."
  };
  function woordBetekenis(woord) { return WOORD_BETEKENIS[woord] || ""; }

  // De eikels die Tammi vindt, horen elk bij een boomsoort. Bij het oprapen zie je
  // van welke boom hij komt, met een korte beschrijving van die boom.
  var EIKELS = [
    { naam: "zomereik", uitleg: "kan wel vijfhonderd jaar oud worden" },
    { naam: "beuk", uitleg: "heeft gladde grijze schors en eetbare beukennootjes" },
    { naam: "berk", uitleg: "heeft witte schors met zwarte strepen" },
    { naam: "grove den", uitleg: "een naaldboom die wel driehonderd jaar kan worden" },
    { naam: "esdoorn", uitleg: "herken je aan zaden met wieken die rondtollen" },
    { naam: "linde", uitleg: "ruikt in de zomer naar honing door zijn bloemen" },
    { naam: "wilg", uitleg: "groeit graag met de voeten in het water" },
    { naam: "tamme kastanje", uitleg: "geeft glimmende kastanjes in een stekelige bolster" }
  ];
  function vindEikel(naam) {
    for (var i = 0; i < EIKELS.length; i++) if (EIKELS[i].naam === naam) return EIKELS[i];
    return null;
  }

  // Zes veren, elk van een vogel die je in het spel ziet.
  var VEREN = [
    { naam: "houtduif", uitleg: "een grijze duif met een witte halsvlek die in de bomen koert", kleur: "#aab4bd" },
    { naam: "ekster", uitleg: "een zwart-witte vogel met een lange staart", kleur: "#2b2f36" },
    { naam: "roodborst", uitleg: "een kleine bruine vogel met een oranjerode borst", kleur: "#d1622f" },
    { naam: "gaai", uitleg: "een roze-bruine vogel met een blauw vleugeltje", kleur: "#7fa8d8" },
    { naam: "specht", uitleg: "een zwart-witte vogel met een rode pet die op hout tikt", kleur: "#c0392b" },
    { naam: "uil", uitleg: "de oude uil van het bos die in de schemering jaagt", kleur: "#8a6a3a" }
  ];
  function vindVeer(naam) {
    for (var i = 0; i < VEREN.length; i++) if (VEREN[i].naam === naam) return VEREN[i];
    return null;
  }

  // De oude munten uit de tijd van de molen: elk met een jaartal en een regel over
  // die tijd.
  var MUNTEN = [
    { naam: "duit", jaar: "1739", regel: "een klein koperen muntje, het dagloon van een molenaar" },
    { naam: "stuiver", jaar: "1785", regel: "hiermee kocht men een brood in het dorp" },
    { naam: "gulden", jaar: "1840", regel: "een zilveren munt uit de tijd van paard en wagen" },
    { naam: "driegulden", jaar: "1872", regel: "geslagen toen een koning het land bestuurde" },
    { naam: "rijksdaalder", jaar: "1917", regel: "deze munt betaalde de molenaar het graan" }
  ];
  function vindMunt(naam) {
    for (var i = 0; i < MUNTEN.length; i++) if (MUNTEN[i].naam === naam) return MUNTEN[i];
    return null;
  }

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
  // Hoeveel verschillende fossielsoorten je al hebt gevonden (elk met minstens één).
  function fossielSoorten() {
    var f = fossielen(), n = 0;
    for (var k in f) if (Object.prototype.hasOwnProperty.call(f, k) && (f[k] | 0) > 0) n++;
    return n;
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

  // ---------------------------------------------------------------- eikelbomen, veren en oude munten (v4.2)
  // Van welke boomsoort de gevonden eikels komen (lijst met namen).
  var S_EIKELBOMEN = "tammi.eikelbomen";
  function eikelbomen() {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_EIKELBOMEN) || "[]");
      if (Object.prototype.toString.call(lijst) !== "[object Array]") return [];
      return lijst.filter(function (n) { return !!vindEikel(n); });
    } catch (e) { return []; }
  }
  function voegEikelBoomToe(naam) {
    if (!vindEikel(naam)) return false;
    try {
      var lijst = eikelbomen();
      if (lijst.indexOf(naam) >= 0) return false;
      lijst.push(naam);
      localStorage.setItem(S_EIKELBOMEN, JSON.stringify(lijst));
      return true;
    } catch (e) { return false; }
  }

  // Veren: een lijst met vogelnamen.
  var S_VEREN = "tammi.veren";
  function veren() {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_VEREN) || "[]");
      if (Object.prototype.toString.call(lijst) !== "[object Array]") return [];
      return lijst.filter(function (n) { return !!vindVeer(n); });
    } catch (e) { return []; }
  }
  function voegVeerToe(naam) {
    if (!vindVeer(naam)) return false;
    try {
      var lijst = veren();
      if (lijst.indexOf(naam) >= 0) return false;
      lijst.push(naam);
      localStorage.setItem(S_VEREN, JSON.stringify(lijst));
      return true;
    } catch (e) { return false; }
  }

  // Oude munten: een lijst met muntnamen.
  var S_OUDE_MUNTEN = "tammi.oudeMunten";
  function oudeMunten() {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_OUDE_MUNTEN) || "[]");
      if (Object.prototype.toString.call(lijst) !== "[object Array]") return [];
      return lijst.filter(function (n) { return !!vindMunt(n); });
    } catch (e) { return []; }
  }
  function voegOudeMuntToe(naam) {
    if (!vindMunt(naam)) return false;
    try {
      var lijst = oudeMunten();
      if (lijst.indexOf(naam) >= 0) return false;
      lijst.push(naam);
      localStorage.setItem(S_OUDE_MUNTEN, JSON.stringify(lijst));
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

  // ================================================================ ronde 3: verhaal en beloningen

  // ---------------------------------------------------------------- seizoenen
  // Het seizoen hangt af van de maand. Alles wat met seizoen te maken heeft
  // (de verhaalkleur en de seizoensbadge) komt hier vandaan.
  var SEIZOENEN = ["lente", "zomer", "herfst", "winter"];
  function seizoenVan(maand) {
    var m = (((maand | 0) % 12) + 12) % 12;
    if (m >= 2 && m <= 4) return "lente";
    if (m >= 5 && m <= 7) return "zomer";
    if (m >= 8 && m <= 10) return "herfst";
    return "winter";
  }
  function seizoenNu(nu) {
    var d = new Date(typeof nu === "number" ? nu : Date.now());
    return seizoenVan(d.getMonth());
  }
  var SEIZOEN_KLEUR = { lente: "#6aa32e", zomer: "#d99a24", herfst: "#c06a2a", winter: "#5f8fc4" };
  var SEIZOEN_ZIN = {
    lente: "Het bos staat in knop en de vogels zingen weer.",
    zomer: "De zon staat hoog en iets zoemt tussen de bloemen.",
    herfst: "Bladeren dwarrelen neer in rood en goud.",
    winter: "Een dun laagje rijp ligt op het mos.",
  };

  // ---------------------------------------------------------------- verhaallijnen
  // Elk verhaal is een reeks korte scenes. Stuk voor stuk kom je ze tegen als je
  // ver genoeg bent met missies. De tekst staat hier zodat hij na te rekenen is.
  var VERHALEN = [
    {
      naam: "De kikkerprins", sleutel: "tammi.verhaal.kikkerprins",
      scenes: [
        { n: 100, tekst: "Bij de oude plas zat een kikker. Elke keer als Tammi voorbij kwam, sprong hij een stukje mee. Hij leek iets te willen zeggen." },
        { n: 250, tekst: "De kikker zat nu elke dag op dezelfde steen. Tammi blafte vriendelijk en de kikker knikte terug. Een kikker die knikt, dat is niet gewoon." },
        { n: 400, tekst: "De kikker wees met zijn poot naar een eik vol mos. Daar, leek hij te zeggen. Tammi snuffelde en vond een klein gouden kroontje." },
        { n: 550, tekst: "Tammi legde het kroontje bij de kikker neer. Even gebeurde er niets. Toen glimlachte de kikker, heel even." },
        { n: 700, tekst: "De kikker vertelde dat hij ooit een prins was, maar dat hij niet terug wilde. Het bos is fijner dan een paleis, zei hij zacht." },
        { n: 850, tekst: "Voor het laatst zat de kikker op zijn steen. Zoek jij je schatten, Tammi, ik zoek mijn rust. Twee goede dingen. Toen sprong hij het riet in." },
      ]
    },
    {
      naam: "Tammi's droom", sleutel: "tammi.verhaal.droom", dromerig: true,
      scenes: [
        { n: 200, tekst: "Tammi droomde van een paarse lucht vol zachte sterren. Ze liep en de grond veerde zacht mee, als dik mos." },
        { n: 400, tekst: "In de droom gaf de maan licht en de sterren fluisterden namen van plekken die Tammi nog moest vinden." },
        { n: 600, tekst: "Tammi droomde dat alle schatten van het bos tegelijk oplichtten. Elk plekje glinsterde. Ze wist niet waar ze eerst moest kijken." },
        { n: 800, tekst: "De droom werd stil. Een zachte stem zei dat het bos van iedereen is die er goed voor zorgt." },
        { n: 1000, tekst: "Tammi werd wakker met sterren in haar kop. De echte lucht was grijs, maar ze voelde zich warm." },
      ]
    },
    {
      naam: "De slechterik onthult zich", sleutel: "tammi.verhaal.sjacherik",
      scenes: [
        { n: 1200, tekst: "Er liep een vos door het bos die niet van plan was te spelen. Overal waar hij kwam, verdorde het mos een beetje." },
        { n: 1300, tekst: "De vos bleek geheime plekken te kennen die Tammi nog nooit geroken had. Hij was sluw, maar hij wist veel." },
        { n: 1400, tekst: "Bij de grootste eik zei de vos: Jij en ik verschillen minder dan je denkt. Tammi gromde zachtjes.",
          tekstKies: { vertrouw: "De vos hield woord en deelde zijn plekken met Tammi. Misschien was hij niet helemaal slecht.", hoede: "Tammi vertrouwde de vos niet. Ze hield hem in de gaten, elke stap." } },
        { n: 1500, tekst: "De vos probeerde Tammi weg te lokken van een schat. Zijn glimlach verraadde hem." },
        { n: 1600, tekst: "Tammi stond stevig op haar poten. Het bos is geen plek om te stelen, blafte ze. De vos deed een stap terug." },
        { n: 1700, tekst: "De vos verdween tussen de struiken. Het bos zou zijn voetstappen nog lang onthouden.",
          tekstKies: { volg: "Omdat Tammi hem ooit volgde, kende ze nu zijn schuilplaats. Ze wist waar hij terug zou komen.", eigen: "Tammi ging altijd haar eigen weg. De vos zou haar niet meer verrassen." } },
      ]
    },
    {
      naam: "Verloren pup", sleutel: "tammi.verhaal.pup",
      scenes: [
        { n: 300, tekst: "Onder een stronk zat een klein hondje te bibberen. Het had een witte vlek op zijn kop. Tammi rook dat hij verdwaald was." },
        { n: 450, tekst: "De pup heette Vlek en liep met Tammi mee. Elke keer als Tammi snuffelde deed Vlek het ook, maar dan precies de verkeerde kant op." },
        { n: 600, tekst: "Vlek huilde zachtjes. Tammi volgde het spoor van een grote hond die langs de beek liep, helemaal naar het noorden." },
        { n: 750, tekst: "Bij de beek stond een grote teef. Vlek sprong in haar richting. Tammi keek tevreden toe en zwaaide met haar staart." },
      ]
    },
    {
      naam: "De bosmoeder", sleutel: "tammi.verhaal.bosmoeder",
      scenes: [
        { n: 500, tekst: "De oudste boom van dit deel van het bos had een gezicht in de schors. Kom gerust dichterbij, leek de stam te zeggen." },
        { n: 650, tekst: "De Bosmoeder vertelde: Wie rustig snuffelt, vindt meer dan wie haast heeft. Tammi probeerde het en het klopte." },
        { n: 800, tekst: "De Bosmoeder wees met een tak. Kijk naar de schaduw van een steen. Daar verstoppen de mensen hun schatten." },
        { n: 950, tekst: "De Bosmoeder zuchtte: Elk jaar verlies ik mijn bladeren, maar ik geef nooit op. Tammi vond dat een mooie gedachte." },
        { n: 1100, tekst: "Voor ze verder ging gaf de Bosmoeder Tammi een stukje schors. Voor als je de weg kwijt bent. Tammi bewaarde het goed." },
      ]
    },
    {
      naam: "Hertengeheim", sleutel: "tammi.verhaal.hert",
      scenes: [
        { n: 900, tekst: "Tussen de bomen stond een wit hert. Het keek Tammi aan, liep een paar stappen weg en bleef toen staan." },
        { n: 1050, tekst: "Het hert wachtte altijd tot Tammi bij was. Zo wees het de weg naar plekken waar de geur sterker hing." },
        { n: 1200, tekst: "Bij een open plek bleef het hert staan. Tammi snuffelde en vond een schat die ze anders nooit gezien had." },
        { n: 1350, tekst: "Het witte hert verdween in de mist. Tammi wist nu: als je goed oplet, wijst het bos je altijd de weg." },
      ]
    },
    {
      naam: "De gevallen beuk", sleutel: "tammi.verhaal.beuk",
      scenes: [
        { n: 150, tekst: "Er lag een grote beuk over het pad, omgevallen in de storm. Tammi kroop eronderdoor om te kijken wat erachter zat." },
        { n: 300, tekst: "In de stam van de beuk zaten kleine gaatjes. Er woonden kevers in. Tammi liet ze rustig zitten en liep verder." },
        { n: 450, tekst: "Achter de beuk lag een schat die de boom al die jaren had bewaakt. Nu was hij voor Tammi." },
      ]
    },
    {
      naam: "Mysterie van de lege schat", sleutel: "tammi.verhaal.leeg",
      scenes: [
        { n: 600, tekst: "Tammi vond een kist. Haar poten trilden van plezier. Maar toen ze hem opende, was hij helemaal leeg." },
        { n: 750, tekst: "Er lag alleen een klein veertje in de kist. Iemand was Tammi voor geweest, en niet lang geleden." },
        { n: 900, tekst: "Tammi volgde het spoor van het veertje. Het rook oud, maar ook een beetje naar de das met de rookbommen." },
        { n: 1050, tekst: "Bij een hol vond Tammi de lege kist terug, netjes opgeruimd. Er lag een briefje in: Sorry, volgende keer samen." },
      ]
    },
    {
      naam: "De bos-legende", sleutel: "tammi.verhaal.legende",
      scenes: [
        { n: 1000, tekst: "Oude bomen fluisteren over een zoeker die ooit het hele bos doorkruiste. Niemand wist wie het was geweest." },
        { n: 1100, tekst: "De legende zegt dat de zoeker een schat verborg op de plek waar alle paden samenkomen." },
        { n: 1200, tekst: "Tammi zocht de plek waar de paden samenkwamen. Daar vond ze een steen met een klein teken erin gekrast." },
        { n: 1300, tekst: "Het teken leek op een pootafdruk. Tammi legde haar eigen poot ernaast. Hij paste precies." },
        { n: 1400, tekst: "Toen wist Tammi het: de zoeker van de legende was familie van haar. Ze was niet de eerste, maar wel de dapperste." },
      ]
    },
    {
      naam: "Brief van de vorige zoeker", sleutel: "tammi.verhaal.zoeker", brieven: true,
      scenes: [
        { n: 400, tekst: "Aan een boom hing een briefje. Als je dit leest, ben je net zo ver als ik was. Groetjes, de vorige zoeker." },
        { n: 700, tekst: "De vorige zoeker schreef: Graaf nooit in de regen bij de beek, de modder zuigt je poten vast. Tammi grinnikte." },
        { n: 1000, tekst: "Een derde brief hing aan een den. Het bos is groot, maar je neus is groter. Vertrouw hem." },
        { n: 1300, tekst: "Brief vier was kort: Pas op voor de vos. Hij lacht als hij iets van plan is." },
        { n: 1600, tekst: "De laatste brief zei: Ik ben nu aan de andere kant van het bos. Het is er mooi. Zoek jij verder? Groet, de zoeker." },
      ]
    },
    {
      naam: "De bosboswachter spreekt", sleutel: "tammi.verhaal.wachter", tips: true,
      scenes: [
        { n: 100, tekst: "Probeer eens te snuffelen bij de dikke bomen; daar verstoppen mensen graag iets." },
        { n: 200, tekst: "Graaf rustig. Een lange tik werkt beter dan tien korte." },
        { n: 300, tekst: "De dagelijkse missie geeft dubbele munten. Sla hem niet over." },
        { n: 400, tekst: "Zeven dagen achter elkaar de dagmissie geeft je de sterrenvacht." },
        { n: 500, tekst: "Kijk naar de schaduw van een rots; daar ligt vaak een schat." },
        { n: 600, tekst: "In het diepe bos zijn de schatten dubbel zoveel punten waard." },
        { n: 700, tekst: "Als de regenboogbel rinkelt, verdien je tijdelijk dubbele punten." },
        { n: 800, tekst: "Houd je honger in het oog en eet bessen langs het pad." },
        { n: 900, tekst: "Vind je schatten kort na elkaar, dan krijg je een combinatiebonus." },
        { n: 1000, tekst: "De zaklamp laat je kaars langer branden. Handig in het donker." },
        { n: 1100, tekst: "De spoorhond rekt je geur. Zo ruik je schatten van ver." },
        { n: 1200, tekst: "Een baasmissie vraagt geduld. Neem de tijd voor de grote schatten." },
        { n: 1300, tekst: "Bewaar je munten voor de boswachterspet; hij staat Tammi goed." },
        { n: 1400, tekst: "Vlinders zijn zeldzaam. Tik ze aan als je er een ziet." },
        { n: 1500, tekst: "Elk hoofdstuk heeft zijn eigen deuntje. Luister maar eens goed." },
      ]
    },
    {
      naam: "De gewonde eekhoorn", sleutel: "tammi.verhaal.eekhoorn",
      scenes: [
        { n: 500, tekst: "Bij de beek zat een jonge eekhoorn met een zere poot. Hij keek Tammi hulpeloos aan en wees naar de overkant." },
        { n: 900, tekst: "De eekhoorn liet Tammi de plek zien waar hij woonde: hoog in een oude eik, achter een dikke tak.",
          tekstKies: { naarHuis: "Omdat Tammi hem ooit naar huis bracht, kende ze zijn hol nu goed. Er lag nog een vergeten schat verborgen.", eerstSchat: "Omdat Tammi die dag eerst de schat pakte, bleef de eekhoorn wat op zijn hoede. Toch hielp hij haar zoeken." } },
        { n: 1300, tekst: "Vanaf de tak keek de eekhoorn toe hoe Tammi groef. Met zijn poot wees hij een plek aan die ze zelf nooit gezien zou hebben.",
          tekstKies: { samen: "De eekhoorn zocht elke missie met haar mee. Samen vonden ze twee keer zo snel een schat.", alleen: "Tammi zocht graag alleen. De eekhoorn wachtte geduldig in zijn eik tot ze terugkwam met een volle buidel." } },
      ]
    },
  ];

  // De opslagsleutel per verhaal houdt bij welke stukken je al gezien hebt.
  function verhaalGezien(sleutel, idx) {
    try {
      var lijst = JSON.parse(localStorage.getItem(sleutel) || "[]");
      return Object.prototype.toString.call(lijst) === "[object Array]" && lijst.indexOf(idx | 0) >= 0;
    } catch (e) { return false; }
  }
  function markeerVerhaalGezien(sleutel, idx) {
    try {
      var lijst = JSON.parse(localStorage.getItem(sleutel) || "[]");
      if (Object.prototype.toString.call(lijst) !== "[object Array]") lijst = [];
      if (lijst.indexOf(idx | 0) < 0) { lijst.push(idx | 0); localStorage.setItem(sleutel, JSON.stringify(lijst)); }
    } catch (e) { /* niets */ }
  }
  // De tweedeling-keuzes (missie 700, 1100, 1500) worden apart bewaard.
  var S_TWEEDELING = "tammi.tweedeling";
  function tweedeling() {
    try {
      var data = JSON.parse(localStorage.getItem(S_TWEEDELING) || "{}");
      return (data && typeof data === "object") ? data : {};
    } catch (e) { return {}; }
  }
  function zetTweedeling(moment, keuze) {
    try {
      var data = tweedeling();
      data[String(moment)] = keuze;
      localStorage.setItem(S_TWEEDELING, JSON.stringify(data));
      return true;
    } catch (e) { return false; }
  }
  // Op zes momenten moet Tammi kiezen, verdeeld over twee verhalen. De keuze wordt
  // bewaard en komt later zichtbaar terug: in een volgende scene én in het geheugen
  // van het bos (een scherm én het decor van de wereld).
  var TWEEDELING = [
    { moment: 0, n: 700, verhaal: "De vos", vraag: "Op het pad zit een jonge vos hulpeloos te kijken. Wat doet Tammi?",
      opties: [{ sleutel: "help", label: "help de vos" }, { sleutel: "jaag", label: "jaag hem weg" }] },
    { moment: 1, n: 1100, verhaal: "De vos", vraag: "De vos biedt aan zijn geheime plekken te delen. Wat doet Tammi?",
      opties: [{ sleutel: "vertrouw", label: "vertrouw de vos" }, { sleutel: "hoede", label: "blijf op je hoede" }] },
    { moment: 2, n: 1500, verhaal: "De vos", vraag: "De vos wil Tammi de weg wijzen. Volgt ze hem?",
      opties: [{ sleutel: "volg", label: "volg de vos" }, { sleutel: "eigen", label: "ga je eigen weg" }] },
    { moment: 3, n: 500, verhaal: "De gewonde eekhoorn", vraag: "Bij de beek zit een jonge eekhoorn met een zere poot. Wat doet Tammi?",
      opties: [{ sleutel: "naarHuis", label: "breng hem naar huis" }, { sleutel: "eerstSchat", label: "pak eerst de schat" }] },
    { moment: 4, n: 900, verhaal: "De gewonde eekhoorn", vraag: "De eekhoorn is weer beter en biedt aan mee te zoeken. Wat doet Tammi?",
      opties: [{ sleutel: "samen", label: "zoek samen verder" }, { sleutel: "alleen", label: "zoek liever alleen" }] }
  ];
  function kiesTekst(scene, keuzes) {
    if (scene && scene.tekstKies && keuzes) {
      for (var m in scene.tekstKies) {
        if (Object.prototype.hasOwnProperty.call(scene.tekstKies, m)) {
          for (var i = 0; i < TWEEDELING.length; i++) {
            var opt = TWEEDELING[i].opties;
            if ((opt[0].sleutel === m && keuzes[String(TWEEDELING[i].moment)] === m) ||
                (opt[1].sleutel === m && keuzes[String(TWEEDELING[i].moment)] === m)) {
              return scene.tekstKies[m];
            }
          }
        }
      }
    }
    return scene.tekst;
  }

  // De scenes die nu vrij zijn: eentje per verhaal op zijn hoogst, zodat je niet
  // in één keer alles te lezen krijgt. Markeert ze meteen als gezien.
  function verhaalVoor(missieIndex) {
    var idx = missieIndex | 0;
    var keuzes = tweedeling();
    var uit = [];
    for (var v = 0; v < VERHALEN.length; v++) {
      var ver = VERHALEN[v];
      for (var i = 0; i < ver.scenes.length; i++) {
        var sc = ver.scenes[i];
        if ((sc.n - 1) > idx) continue;
        if (verhaalGezien(ver.sleutel, i)) continue;
        markeerVerhaalGezien(ver.sleutel, i);
        var droom = !!ver.dromerig;
        uit.push({
          soort: droom ? "droom" : "verhaal",
          titel: ver.naam,
          tekst: kiesTekst(sc, keuzes),
          seizoen: seizoenNu()
        });
        break; // één stuk per verhaal per keer
      }
    }
    return uit;
  }
  // De twist-momenten die nu aan de beurt zijn (nog niet gekozen).
  function tweedelingVoor(missieIndex) {
    var idx = missieIndex | 0;
    var keuzes = tweedeling();
    var uit = [];
    for (var i = 0; i < TWEEDELING.length; i++) {
      var t = TWEEDELING[i];
      if ((t.n - 1) <= idx && !Object.prototype.hasOwnProperty.call(keuzes, String(t.moment))) {
        uit.push({ soort: "tweedeling", moment: t.moment, titel: "Een keuze", vraag: t.vraag, opties: t.opties });
      }
    }
    return uit;
  }

  // ---------------------------------------------------------------- geheugen van het bos
  // Welke keuzes Tammi maakte en wat daarvan te merken is. Klein en eerlijk: per
  // gemaakte keuze één regel met het gevolg. Dit laat het spel op een scherm zien
  // (het weerbericht) én bepaalt welk decor in de wereld verschijnt.
  var GEHEUGEN_GEVOLG = {
    "0:help": "De vos is een vriend van het bos geworden en laat zich af en toe zien.",
    "0:jaag": "De vos blijft schuw en sluipt nog altijd door de struiken.",
    "1:vertrouw": "Tammi kent de geheime plekken van de vos.",
    "1:hoede": "Tammi houdt de vos in de gaten, elke stap.",
    "2:volg": "Tammi kent de schuilplaats van de vos.",
    "2:eigen": "Tammi gaat altijd haar eigen weg.",
    "3:naarHuis": "De gewonde eekhoorn is Tammi dankbaar en woont in de oude eik.",
    "3:eerstSchat": "De eekhoorn is voorzichtig, maar helpt af en toe.",
    "4:samen": "De eekhoorn zoekt elke missie met Tammi mee.",
    "4:alleen": "De eekhoorn wacht geduldig in zijn eik."
  };
  function geheugenRegels() {
    var keuzes = tweedeling();
    var uit = [];
    for (var i = 0; i < TWEEDELING.length; i++) {
      var t = TWEEDELING[i];
      var gekozen = keuzes[String(t.moment)];
      if (!gekozen) continue;
      var opt = null;
      for (var o = 0; o < t.opties.length; o++) if (t.opties[o].sleutel === gekozen) opt = t.opties[o];
      uit.push({
        verhaal: t.verhaal || "Het bos",
        vraag: t.vraag,
        keuze: opt ? opt.label : gekozen,
        gevolg: GEHEUGEN_GEVOLG[t.moment + ":" + gekozen] || ""
      });
    }
    return uit;
  }
  // Voor het decor in de wereld: hoe staat het met de vos en met de eekhoorn?
  function geheugenVos() {
    var k = tweedeling();
    if (k["0"] === "help") return "vriend";
    if (k["0"] === "jaag") return "wild";
    return null;
  }
  function geheugenEekhoorn() {
    var k = tweedeling();
    if (k["3"] === "naarHuis") return "dankbaar";
    if (k["3"] === "eerstSchat") return "voorzichtig";
    return null;
  }
  // De actiecode TAMMI-VERHAAL zet alles open.
  function ontgrendelVerhaal() {
    for (var v = 0; v < VERHALEN.length; v++) {
      var ver = VERHALEN[v];
      for (var i = 0; i < ver.scenes.length; i++) markeerVerhaalGezien(ver.sleutel, i);
    }
    try {
      var brieven = [];
      var br = window.TammiExtra && window.TammiExtra.GEHEIME_BRIEVEN;
      if (br) for (var b = 0; b < br.length; b++) brieven.push(br[b].na);
      localStorage.setItem("tammi.brieven-gezien", JSON.stringify(brieven));
    } catch (e) { /* niets */ }
    return true;
  }

  // ---------------------------------------------------------------- geboortedag
  var GEBOORTEDAG_CADEAU = 25;
  var GEBOORTEDAG = "Vandaag is het feest: Tammi is jarig of jij bent jarig! Het bos stuurt je een kleine verrassing.";
  function ddmm(nu) {
    var d = new Date(typeof nu === "number" ? nu : Date.now());
    var m = d.getMonth() + 1;
    return (d.getDate() < 10 ? "0" : "") + d.getDate() + "-" + (m < 10 ? "0" : "") + m;
  }
  function geboorteVandaag(nu, eigenVerjaardag) {
    var vandaag = ddmm(nu);
    if (vandaag === "03-02") return true;                       // Tammi's verjaardag
    return !!(eigenVerjaardag && eigenVerjaardag === vandaag);  // jouw verjaardag uit de instellingen
  }

  // ---------------------------------------------------------------- de vijftig afsluitzinnen
  // Eén zin per hoofdstuk, voor het einde-van-een-hoofdstuk-scherm.
  var EINDE_ZINNEN = [
    "Het mosbos groet je en laat je verdergaan.",
    "De varenvallei ruist nog lang na als je wegloopt.",
    "De rotsenpas was ruw, maar jij was sterker.",
    "Het dennenscherm sluit zich zacht achter je.",
    "De beekzoom kabbelde, jij zocht en je vond.",
    "Het nachtegalenbos zong je hele tocht mee.",
    "De paddestoelenkring liet je even rondkijken.",
    "De oude eik knipoogde en jij ging verder.",
    "De nevelvlakte gaf bijna niets prijs, maar jij vond het toch.",
    "Het hart van het woud heeft je leren kennen.",
    "De moerasweide was zompig, jouw poten bleven stevig.",
    "Het berkenbos wapperde je uit met witte blaadjes.",
    "De steile kloof kon je niet tegenhouden.",
    "Het schemerwoud was donker, jouw neus wees de weg.",
    "De eikenlaan strekte zich uit als een lang verhaal.",
    "Het kraaienwoud hield je gezelschap met zijn geroep.",
    "De zandduinen gloeiden, jij groef door.",
    "Het mistdal verborg veel, maar niet voor jou.",
    "De stormvlakte raasde en jij bleef rustig.",
    "Op de wolvenheuvel voelde je je thuis.",
    "De wilgenweide boog mee met de wind, jij ook.",
    "Het eikendal gaf je de eikels en de schatten.",
    "De koude bron verfriste je bij elke stap.",
    "Het vossenbos leerde je slim te zijn.",
    "De hoge heide lag open voor je uitgestrekt.",
    "Het regenwoud drupte op je rug, jij lachte.",
    "De stenenkring stond stil en jij liep door.",
    "Het uilenbos wachtte tot de schemer voor het geheim.",
    "De grijze duinen gaven je een mooi uitzicht.",
    "De einder kwam dichterbij met elke schat.",
    "Het wilgenbroek was nat, jouw neus bleef scherp.",
    "De blauwe heuvels lagen te glimmen in de verte.",
    "Het sparrenwoud ruisde een lied voor je.",
    "Het klaterdal speelde watermuziek terwijl jij zocht.",
    "Het varenwoud was oud en groen, net als jij werd.",
    "De kale vlakte verstopte weinig, jij vond het alsnog.",
    "Het dennenmeer spiegelde je trots.",
    "De zandverstuiving joeg de stof op, jij bleef staan.",
    "Het dichte struikgewas gaf je een doorbraak.",
    "De rotswanden kraakten en jij groef verder.",
    "Het schemerdal was zacht paars, bijna als een droom.",
    "De wilde weide bruiste van het leven.",
    "Het nestenbos zat vol kleine geheimen.",
    "De koude toendra was streng, maar jij warm.",
    "Het hoge woud gaf je de wijde blik.",
    "De steenwoestijn was dor, jouw vondsten des te mooier.",
    "Het laatste licht zette alles in goud.",
    "De verre verten riepen en jij antwoordde.",
    "Het einde van het bos is eigenlijk een begin.",
    "De grote stilte wacht op iemand zoals jij. En dan verder.",
  ];

  // ---------------------------------------------------------------- punten voor het bos (boompje)
  // Elk punt dat je haalt laat je eigen boompje groeien: per 500 punten een stadium.
  var S_BOSBOOM = "tammi.bosboom";
  function bosboomPunten() {
    try { var n = parseInt(localStorage.getItem(S_BOSBOOM), 10); return isFinite(n) && n >= 0 ? n : 0; }
    catch (e) { return 0; }
  }
  function voegBosboomPunten(n) {
    var bij = Math.max(0, n | 0);
    if (!bij) return bosboomPunten();
    var nieuw = bosboomPunten() + bij;
    try { localStorage.setItem(S_BOSBOOM, String(nieuw)); } catch (e) { /* niets */ }
    return nieuw;
  }
  function bosboomStadium() {
    return Math.min(5, Math.floor(bosboomPunten() / 500));
  }

  // ---------------------------------------------------------------- persoonlijke records
  var S_RECORDS = "tammi.records";
  function records() {
    try {
      var data = JSON.parse(localStorage.getItem(S_RECORDS) || "{}");
      if (!data || typeof data !== "object") data = {};
      return {
        hoogsteScore: data.hoogsteScore | 0,
        hoogsteMissie: data.hoogsteMissie | 0,
        hoogsteDatum: data.hoogsteDatum || "",
        snelsteSeconden: data.snelsteSeconden | 0,
        snelsteMissie: data.snelsteMissie | 0,
        meesteSchatten: data.meesteSchatten | 0,
        schattenMissie: data.schattenMissie | 0,
      };
    } catch (e) {
      return { hoogsteScore: 0, hoogsteMissie: 0, hoogsteDatum: "", snelsteSeconden: 0, snelsteMissie: 0, meesteSchatten: 0, schattenMissie: 0 };
    }
  }
  function bewaarRecords(data) {
    try { localStorage.setItem(S_RECORDS, JSON.stringify(data)); } catch (e) { /* niets */ }
  }
  // Werkt de records bij met de uitslag van deze missie (1-gebaseerde nummers).
  // `nu` is optioneel: het dagnummer dat bij de beste missie bewaard wordt (voor de
  // foto aan de muur in Tammi's huis).
  function werkRecordsBij(missieNr, score, seconden, schatten, nu) {
    var r = records();
    var veranderd = false;
    if ((score | 0) > r.hoogsteScore) {
      r.hoogsteScore = score | 0;
      r.hoogsteMissie = missieNr | 0;
      r.hoogsteDatum = dagTekst(Math.floor((typeof nu === "number" ? nu : Date.now()) / 86400000));
      veranderd = true;
    }
    if ((seconden | 0) > 0 && (r.snelsteSeconden === 0 || (seconden | 0) < r.snelsteSeconden)) {
      r.snelsteSeconden = seconden | 0; r.snelsteMissie = missieNr | 0; veranderd = true;
    }
    if ((schatten | 0) > r.meesteSchatten) { r.meesteSchatten = schatten | 0; r.schattenMissie = missieNr | 0; veranderd = true; }
    if (veranderd) bewaarRecords(r);
    return r;
  }
  // Je beste missie: de missie met de hoogste score, met het nummer en de datum. Voor
  // de foto aan de muur. Speel je later een betere missie, dan verandert deze.
  function besteMissie() {
    var r = records();
    if (r.hoogsteScore <= 0 || r.hoogsteMissie <= 0) return null;
    return { missie: r.hoogsteMissie, score: r.hoogsteScore, datum: r.hoogsteDatum || "eerder" };
  }

  // ---------------------------------------------------------------- seizoenen (ronde 4)
  // De maand van vandaag bepaalt welk evenement er loopt: winter in december,
  // lente in maart/april, zomer in juni/juli/augustus, herfst in september tot
  // november. Zo kan een gewone proef met een vaste datum natrekken wat er hoort
  // te gebeuren.
  function maandIndex(nu) { return new Date(typeof nu === "number" ? nu : Date.now()).getMonth(); }
  function isWinter(nu) { return seizoenVan(maandIndex(nu)) === "winter"; }
  function isLente(nu) { return seizoenVan(maandIndex(nu)) === "lente"; }
  function isZomer(nu) { return seizoenVan(maandIndex(nu)) === "zomer"; }
  function isHerfst(nu) { return seizoenVan(maandIndex(nu)) === "herfst"; }
  // December: het winterevenement met sneeuw en de sneeuwpop.
  function isDecember(nu) { return maandIndex(nu) === 11; }
  // Maart of april: de paaseieren liggen in het bos.
  function isPaastijd(nu) { var m = maandIndex(nu); return m === 2 || m === 3; }
  // Juni, juli of augustus: het zomerkamp.
  function isZomerkamp(nu) { var m = maandIndex(nu); return m === 5 || m === 6 || m === 7; }
  // September tot en met november: de bladerenjacht.
  function isBladerjacht(nu) { var m = maandIndex(nu); return m >= 8 && m <= 10; }
  // De verjaardagsmodus: Tammi's verjaardag (3 februari) of jouw eigen datum.
  function verjaardagsmodus(nu, eigenVerjaardag) { return geboorteVandaag(nu, eigenVerjaardag); }

  // ---------------------------------------------------------------- v4.9: het jaar rond
  // Elk seizoen heeft zijn eigen uiterlijk in de wereld: bloesem in de lente, hoog gras
  // en hooi in de zomer, vallende eikels in de herfst en een dichtgevroren plas in de
  // winter. De pure regels staan hier (niet in spel.js) zodat een gewone proef zonder
  // browser kan natrekken dat elk uiterlijk ALLEEN in zijn eigen seizoen voorkomt.
  var SEIZOEN_UITZICHT = {
    // Roze en witte bloesem op de takken: alleen in de lente.
    bloesem: function (seizoen) { return seizoen === "lente"; },
    // Hoog gras met aren en hooibalen op de open plek: alleen in de zomer.
    hoogGras: function (seizoen) { return seizoen === "zomer"; },
    hooi: function (seizoen) { return seizoen === "zomer"; },
    // Eikels die uit de bomen vallen en op de grond tikken: alleen in de herfst.
    eikelsVallen: function (seizoen) { return seizoen === "herfst"; },
    // De plas ligt dicht: alleen in de winter kun je eroverheen glijden.
    dichtePlas: function (seizoen) { return seizoen === "winter"; }
  };
  // Het dier dat ELK seizoen zijn eigen gezicht geeft. In de andere seizoenen zie je
  // hem niet. Elk dier zit op een vaste plek in zijn seizoen, met een korte zin.
  var SEIZOEN_DIER = {
    lente: { naam: "Het lammetje", soort: "lam", plek: "in de lentewei",
      zin: "Het lammetje dartelt door de wei en blijft dicht bij zijn moeder.",
      weetje: "springt al uren na de geboorte rond en blijft toch bij de kudde." },
    zomer: { naam: "De libelle", soort: "libelle", plek: "boven de plas",
      zin: "De libelle schiet met glinsterende vleugels over het water.",
      weetje: "kan met zijn vier vleugels stil in de lucht blijven hangen." },
    herfst: { naam: "De egel", soort: "egel", plek: "bij de eikels",
      zin: "De egel prikt eikels aan zijn stekels en draagt ze naar zijn hol.",
      weetje: "rolt zich bij gevaar op tot een stekelige bal." },
    winter: { naam: "Het roodborstje", soort: "roodborst", plek: "op de besneeuwde tak",
      zin: "Het roodborstje houdt je gezelschap in de kou.",
      weetje: "zingt zelfs in de winter, als de meeste andere vogels zwijgen." }
  };
  function seizoenDier(seizoen) { return SEIZOEN_DIER[seizoen] || SEIZOEN_DIER.zomer; }

  // ---------------------------------------------------------------- v5.1: het licht per seizoen
  // Het licht in de wereld verschilt per seizoen: in de winter staat de zon laag en
  // bleek met lange schaduwen, in de zomer hoog en fel met korte schaduwen, in de
  // lente zacht en in de herfst goudkleurig. De lucht- en schaduwkleuren horen erbij.
  // De getallen staan hier (niet in spel.js) zodat een gewone proef kan natrekken dat
  // elk seizoen echt een ander licht heeft. zonHoogte loopt van 0 (laag) naar 1 (hoog);
  // schaduwLengte groeit als de zon lager staat; schaduwRichting schuift de schaduw op.
  var SEIZOEN_LICHT = {
    lente: {
      naam: "Lente", uitleg: "zacht en gelijkmatig licht",
      zonHoogte: 0.60, schaduwLengte: 1.15, schaduwRichting: 0.55, schaduwSterkte: 0.20,
      schaduwKleur: [30, 52, 26], lucht: [214, 236, 202], luchtSterkte: 0.15,
      gloed: [255, 244, 214], gloedSterkte: 0.05
    },
    zomer: {
      naam: "Zomer", uitleg: "hoog en fel licht",
      zonHoogte: 0.95, schaduwLengte: 0.55, schaduwRichting: 0.0, schaduwSterkte: 0.26,
      schaduwKleur: [26, 40, 18], lucht: [255, 246, 206], luchtSterkte: 0.13,
      gloed: [255, 236, 168], gloedSterkte: 0.11
    },
    herfst: {
      naam: "Herfst", uitleg: "goudkleurig licht",
      zonHoogte: 0.45, schaduwLengte: 1.45, schaduwRichting: -0.7, schaduwSterkte: 0.24,
      schaduwKleur: [58, 38, 14], lucht: [246, 214, 150], luchtSterkte: 0.19,
      gloed: [255, 196, 110], gloedSterkte: 0.10
    },
    winter: {
      naam: "Winter", uitleg: "laag en bleek licht met lange schaduwen",
      zonHoogte: 0.18, schaduwLengte: 2.00, schaduwRichting: -1.0, schaduwSterkte: 0.30,
      schaduwKleur: [40, 52, 70], lucht: [212, 226, 242], luchtSterkte: 0.22,
      gloed: [220, 232, 246], gloedSterkte: 0.06
    }
  };
  function seizoenLicht(seizoen) { return SEIZOEN_LICHT[seizoen] || SEIZOEN_LICHT.zomer; }
  // De volgorde van de gedichten: het gedicht van het huidige seizoen staat vooraan.
  function gedichtenOrde(seizoen) {
    var s = SEIZOENEN.indexOf(seizoen) >= 0 ? seizoen : "zomer";
    var orde = [s];
    for (var i = 0; i < SEIZOENEN.length; i++) {
      if (SEIZOENEN[i] !== s) orde.push(SEIZOENEN[i]);
    }
    return orde;
  }

  // ---------------------------------------------------------------- gedichten per seizoen
  // Vier korte gedichten (vier tot acht regels) over het jaar. Ze staan in de bieb.
  var GEDICHTEN = [
    { seizoen: "lente", titel: "De takken worden roze", regels: [
      "De takken worden roze,",
      "de wind waait zacht en teer.",
      "Een bloesemblad laat los,",
      "het dwarrelt naar ons neer.",
      "De vogels zijn terug,",
      "ze bouwen met veel moed.",
      "Het bos wordt weer wakker,",
      "en alles ruikt zo zoet."
    ] },
    { seizoen: "zomer", titel: "Hoog gras en lange dagen", regels: [
      "Het gras staat hoog en wuift,",
      "de aren buigen mee.",
      "De zon blijft lang en warm,",
      "de libelle zweeft over de zee.",
      "De hooibalen liggen,",
      "gedroogd in het gele licht.",
      "De dagen zijn het langst nu,",
      "met een zoemend vergezicht."
    ] },
    { seizoen: "herfst", titel: "Eikels die tikken", regels: [
      "De eikels laten los,",
      "ze tikken op de grond.",
      "De bladeren kleuren rood,",
      "de wind draait in het rond.",
      "De egel prikt en draagt,",
      "hij maakt zijn hol weer vol.",
      "Het bos wordt stil en rijp,",
      "als een diepe, warme rol."
    ] },
    { seizoen: "winter", titel: "De plas ligt dicht", regels: [
      "De plas ligt stil en dicht,",
      "een spiegel van wit ijs.",
      "Je glijdt er voorzichtig overheen,",
      "het kraakt onder je wijs.",
      "Het roodborstje waakt,",
      "tussen de kale takken.",
      "De wereld houdt even adem,",
      "voor de lente zal ontwaken."
    ] }
  ];
  // Welke gedichten je al gelezen hebt (op seizoen).
  var S_GEDICHTEN = "tammi.gedichten";
  function gedichtenGelezen() {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_GEDICHTEN) || "[]");
      if (Object.prototype.toString.call(lijst) !== "[object Array]") return [];
      return lijst.filter(function (n) { return SEIZOENEN.indexOf(n) >= 0; });
    } catch (e) { return []; }
  }
  function gedichtGelezen(seizoen) { return gedichtenGelezen().indexOf(seizoen) >= 0; }
  function markeerGedichtGelezen(seizoen) {
    if (SEIZOENEN.indexOf(seizoen) < 0) return false;
    try {
      var lijst = gedichtenGelezen();
      if (lijst.indexOf(seizoen) >= 0) return false;
      lijst.push(seizoen);
      localStorage.setItem(S_GEDICHTEN, JSON.stringify(lijst));
      return true;
    } catch (e) { return false; }
  }
  // De gedichten in leesorde: het gedicht van het huidige seizoen eerst.
  function gedichtenLijst(seizoen) {
    var orde = gedichtenOrde(seizoen);
    return orde.map(function (s) {
      var g = null;
      for (var i = 0; i < GEDICHTEN.length; i++) if (GEDICHTEN[i].seizoen === s) g = GEDICHTEN[i];
      return g;
    }).filter(function (g) { return !!g; });
  }

  // ---------------------------------------------------------------- paaseieren
  // Tijdens het paasseizoen liggen er soms eieren verstopt in een missie. Elke
  // geraapt ei telt mee in één doorlopende teller.
  var S_EIEREN = "tammi.eieren";
  function eieren() {
    try { var n = parseInt(localStorage.getItem(S_EIEREN), 10); return isFinite(n) && n >= 0 ? n : 0; }
    catch (e) { return 0; }
  }
  function voegEiToe() {
    var n = eieren() + 1;
    try { localStorage.setItem(S_EIEREN, String(n)); } catch (e) { /* geen opslag */ }
    return n;
  }

  // ---------------------------------------------------------------- bladerenjacht
  // In het najaar waaien er extra bladeren rond. Hoeveel je er in totaal gevangen
  // hebt, staat in één teller.
  var S_BLADEREN = "tammi.bladeren";
  function bladeren() {
    try { var n = parseInt(localStorage.getItem(S_BLADEREN), 10); return isFinite(n) && n >= 0 ? n : 0; }
    catch (e) { return 0; }
  }
  function voegBladerenToe(aantal) {
    var bij = Math.max(0, aantal | 0);
    var n = bladeren() + bij;
    try { localStorage.setItem(S_BLADEREN, String(n)); } catch (e) { /* geen opslag */ }
    return n;
  }

  // ---------------------------------------------------------------- bos-tuin
  // Je plant wat je vindt (eikel, bes of zaadje). Elke plant groeit per dag één
  // stap: zaadje, spruit, plant, boom, grote boom. Bijgehouden onder tammi.tuin.
  var S_TUIN = "tammi.tuin";
  var TUIN_SOORTEN = ["eikel", "bes", "zaadje"];
  var TUIN_STADIA = ["zaadje", "spruit", "plant", "boom", "grote boom"];
  var TUIN_MAX = 12;
  function tuin() {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_TUIN) || "[]");
      if (Object.prototype.toString.call(lijst) !== "[object Array]") return [];
      return lijst.filter(function (p) {
        return p && TUIN_SOORTEN.indexOf(p.soort) >= 0 && typeof p.dag === "number";
      }).map(function (p) { return { soort: p.soort, dag: p.dag | 0 }; });
    } catch (e) { return []; }
  }
  function tuinBewaar(lijst) {
    try { localStorage.setItem(S_TUIN, JSON.stringify(lijst)); } catch (e) { /* geen opslag */ }
    return lijst;
  }
  function plantZet(soort, nu) {
    if (TUIN_SOORTEN.indexOf(soort) < 0) return false;
    var lijst = tuin();
    if (lijst.length >= TUIN_MAX) return false;
    var dag = Math.floor((nu || Date.now()) / 86400000);
    if (lijst.some(function (p) { return p.dag === dag; })) return false;  // één plant per dag
    lijst.push({ soort: soort, dag: dag });
    tuinBewaar(lijst);
    return true;
  }
  // In welk groeistadium staat deze plant vandaag? (0 zaadje t/m 4 grote boom)
  // De Bosgroen-vacht laat planten een dag sneller groeien: dan komt er één dag
  // bij het aantal gegroeide dagen.
  function tuinStap(plant, nu, dagBonus) {
    if (!plant || typeof plant.dag !== "number") return 0;
    var bonus = Math.max(0, (dagBonus | 0));
    var dagen = Math.floor((nu || Date.now()) / 86400000) - plant.dag + bonus;
    return Math.max(0, Math.min(TUIN_STADIA.length - 1, dagen | 0));
  }
  // De hele tuin met het stadium van vandaag erbij.
  function tuinMetStadium(nu, dagBonus) {
    return tuin().map(function (p) { return { soort: p.soort, stap: tuinStap(p, nu, dagBonus), dag: p.dag }; });
  }

  // ---------------------------------------------------------------- thuis uitrusten
  // In Tammi's huis mag je één keer per dag uitrusten voor twintig munten.
  var S_Uitgerust = "tammi.uitgerust";
  function uitgerustVandaag(nu) {
    try {
      var dag = String(Math.floor((nu || Date.now()) / 86400000));
      return localStorage.getItem(S_Uitgerust) === dag;
    } catch (e) { return false; }
  }
  function markeerUitgerust(nu) {
    try { localStorage.setItem(S_Uitgerust, String(Math.floor((nu || Date.now()) / 86400000))); }
    catch (e) { /* geen opslag */ }
    return true;
  }

  // ---------------------------------------------------------------- trofeeenkast
  // Alle trofeeën bij elkaar, met een korte uitleg. Wat je nog niet hebt, staat
  // grijs. De stand komt van de schil; een gewone proef kan de grenzen narekenen.
  function trofeeLijst(stand) {
    var s = stand || {};
    return [
      { naam: "eindbaas", titel: "Eindbaas verslagen", uitleg: "versloeg de schaduwwolf",
        plank: "Eindbaas", gehaald: !!s.eindbaas },
      { naam: "records", titel: "Records", uitleg: "zette een record neer",
        plank: "Records", gehaald: (s.beste | 0) > 0 },
      { naam: "reeksen", titel: "Reeksen", uitleg: "zeven dagen op rij",
        plank: "Reeksen", gehaald: (s.besteReeks | 0) >= 7 },
      { naam: "perfecte-hoofdstukken", titel: "Perfecte hoofdstukken", uitleg: "elk hoofdstuk 3 sterren",
        plank: "Perfecte hoofdstukken", gehaald: (s.perfecteHoofdstukken | 0) >= 1 },
      { naam: "bosboom", titel: "De bosboom", uitleg: "liet de bosboom groeien",
        plank: "De bosboom", gehaald: (s.bosboom | 0) >= 5 },
      { naam: "eieren", titel: "Eierenzoeker", uitleg: "vond tien paaseieren",
        plank: "Eieren", gehaald: (s.eieren | 0) >= 10 }
    ];
  }

  // ---------------------------------------------------------------- ronde 6: je eigen plek
  // Tammi's huis inrichten: meubels en spullen die je met munten koopt en die
  // blijvend in huis staan (tammi.huis). Elk meubel hoort bij een plek in huis.
  var HUIS_MEUBELS = [
    { naam: "raam", titel: "Raam", prijs: 80, plek: "in de muur",
      uitleg: "Met uitzicht op het bos en het weer." },
    { naam: "kachel", titel: "Kachel", prijs: 120, plek: "in de hoek",
      uitleg: "Brandt in de winter en maakt het huis warm." },
    { naam: "lamp", titel: "Lamp", prijs: 60, plek: "aan het plafond",
      uitleg: "Steek hem aan als het donker wordt." },
    { naam: "poef", titel: "Poef", prijs: 90, plek: "op de vloer",
      uitleg: "Tammi gaat erop liggen als je even niets doet." },
    { naam: "deurmat", titel: "Deurmat", prijs: 40, plek: "bij de deur",
      uitleg: "Met je eigen naam erop geweven." },
    { naam: "prikbord", titel: "Prikbord", prijs: 70, plek: "aan de wand",
      uitleg: "Prik je mooiste vondsten op." }
  ];
  var S_HUIS = "tammi.huis";
  function huis() {
    try {
      var data = JSON.parse(localStorage.getItem(S_HUIS) || "{}");
      if (!data || typeof data !== "object" || Object.prototype.toString.call(data) === "[object Array]") data = {};
      if (!data.gekocht || typeof data.gekocht !== "object" || Object.prototype.toString.call(data.gekocht) === "[object Array]") data.gekocht = {};
      return data;
    } catch (e) { return { gekocht: {} }; }
  }
  function huisBezit(naam) { return !!huis().gekocht[naam]; }
  function zetMeubelGekocht(naam) {
    try {
      var data = huis();
      data.gekocht[naam] = true;
      localStorage.setItem(S_HUIS, JSON.stringify(data));
      return true;
    } catch (e) { return false; }
  }
  function lampAan() { return !!huis().lampAan; }
  function zetLamp(aan) {
    try {
      var data = huis();
      data.lampAan = !!aan;
      localStorage.setItem(S_HUIS, JSON.stringify(data));
      return true;
    } catch (e) { return false; }
  }

  // Vondsten op de kaart: elke vondst met de plek waar je hem deed. De plek wordt
  // als percentage van het bos bewaard, zodat alle missies op één kaart passen.
  var S_VONDSTEN = "tammi.vondsten";
  var MAX_VONDSTEN = 240;
  function vondsten() {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_VONDSTEN) || "[]");
      if (Object.prototype.toString.call(lijst) !== "[object Array]") return [];
      return lijst.filter(function (v) {
        return v && typeof v.x === "number" && typeof v.y === "number" && v.x >= 0 && v.x <= 100 && v.y >= 0 && v.y <= 100;
      });
    } catch (e) { return []; }
  }
  function voegVondst(x, y, wereldB, wereldH, soort) {
    var b = wereldB > 0 ? wereldB : 1, h = wereldH > 0 ? wereldH : 1;
    var nx = Math.max(0, Math.min(100, Math.round((x / b) * 100)));
    var ny = Math.max(0, Math.min(100, Math.round((y / h) * 100)));
    try {
      var lijst = vondsten();
      lijst.push({ x: nx, y: ny, soort: String(soort || "schat").slice(0, 24) });
      if (lijst.length > MAX_VONDSTEN) lijst = lijst.slice(lijst.length - MAX_VONDSTEN);
      localStorage.setItem(S_VONDSTEN, JSON.stringify(lijst));
      return true;
    } catch (e) { return false; }
  }
  // De vondsten gebundeld per plek (een raster van ongeveer twaalf procent), met
  // een nummer per plek in volgorde van ontdekking. Zo zie je op de kaart waar je
  // veel vond en wat je er vond.
  function vondstPlekken() {
    var lijst = vondsten();
    var cellen = {}, orde = [];
    for (var i = 0; i < lijst.length; i++) {
      var v = lijst[i];
      var cx = Math.round(v.x / 12), cy = Math.round(v.y / 12);
      var sleutel = cx + "," + cy;
      if (!cellen[sleutel]) {
        cellen[sleutel] = { x: v.x, y: v.y, aantal: 0, soorten: {}, sleutel: sleutel };
        orde.push(sleutel);
      }
      cellen[sleutel].aantal++;
      cellen[sleutel].soorten[v.soort] = (cellen[sleutel].soorten[v.soort] | 0) + 1;
    }
    return orde.map(function (k, i) {
      var c = cellen[k];
      c.nr = i + 1;
      return c;
    });
  }

  // Boekenplank: alle brieven en verhalen op één plek. Wat je gelezen hebt, krijgt
  // een vinkje (tammi.boeken-gelezen).
  var S_BOEKEN = "tammi.boeken-gelezen";
  function boekenGelezen() {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_BOEKEN) || "[]");
      if (Object.prototype.toString.call(lijst) !== "[object Array]") return [];
      return lijst.filter(function (n) { return typeof n === "string"; });
    } catch (e) { return []; }
  }
  function markeerBoekGelezen(id) {
    try {
      var lijst = boekenGelezen();
      if (lijst.indexOf(id) < 0) { lijst.push(id); localStorage.setItem(S_BOEKEN, JSON.stringify(lijst)); }
      return true;
    } catch (e) { return false; }
  }
  // De boeken: de drie geheime brieven en alle verhalen. Elk met een titel; de
  // tekst wordt uit de al gelezen stukken opgebouwd. Een boek verschijnt pas als
  // je het in het spel bent tegengekomen (een gevonden brief of gezien verhaal).
  function boekenLijst(stand) {
    var uit = [];
    // Het dagboek van de boswachter staat altijd op de plank; het groeit stukje bij stukje.
    uit.push({ id: "dagboek-boswachter", soort: "dagboek",
      titel: "Het dagboek van de boswachter", kort: "Dagboek",
      tekst: wachterTekst().join(" "), scenes: wachterTekst(), gevonden: true });
    for (var i = 0; i < BRIEVEN.length; i++) {
      uit.push({ id: "brief-" + BRIEVEN[i].na, soort: "brief",
        titel: "Brief van een vriend " + (i + 1), tekst: BRIEVEN[i].tekst,
        scenes: [BRIEVEN[i].tekst], gevonden: briefGezien(BRIEVEN[i].na) });
    }
    for (var v = 0; v < VERHALEN.length; v++) {
      var ver = VERHALEN[v], gezien = false, teksten = [];
      for (var s = 0; s < ver.scenes.length; s++) {
        if (verhaalGezien(ver.sleutel, s)) { gezien = true; teksten.push(ver.scenes[s].tekst); }
      }
      uit.push({ id: "verhaal-" + ver.sleutel, soort: "verhaal", titel: ver.naam,
        tekst: teksten.join(" "), scenes: teksten, gevonden: gezien });
    }
    // v5.2.0: de vijf doorlopende verhaallijnen horen ook op de boekenplank, zodra
    // je er stukken van gelezen hebt. De stand komt van buitenaf (de schil weet je
    // missies en de eindbaas); zonder stand slaan we ze over.
    if (stand) {
      var jg = jaarGelezen(), jteksten = [];
      for (var ji = 0; ji < JAARVERHAAL.length; ji++) if (jg.indexOf(ji) >= 0) jteksten.push(JAARVERHAAL[ji].tekst);
      if (jteksten.length) uit.push({ id: "verhaal-jaar", soort: "verhaal", titel: "Een jaarverhaal",
        kort: "Jaarverhaal", tekst: jteksten.join(" "), scenes: jteksten, gevonden: true });
      var snu = seizoenNu();
      var sv = SEIZOENSVERHALEN[snu], steksten = [];
      if (sv) for (var si = 0; si < sv.stukjes.length; si++) if (seizoensStukGelezen(snu, si)) steksten.push(sv.stukjes[si]);
      if (steksten.length) uit.push({ id: "verhaal-seizoen", soort: "verhaal", titel: sv.titel,
        kort: "Seizoen", tekst: steksten.join(" "), scenes: steksten, gevonden: true });
      var wg = wolfGelezen(), wteksten = [];
      for (var wi = 0; wi < WOLF_VERHAAL.length; wi++) if (wg.indexOf(wi) >= 0) wteksten.push(WOLF_VERHAAL[wi].tekst);
      if (wteksten.length) uit.push({ id: "verhaal-wolf", soort: "verhaal", titel: "De wolf",
        kort: "De wolf", tekst: wteksten.join(" "), scenes: wteksten, gevonden: true });
      if (keuzeVerhaalCompleet()) {
        var kteksten = [];
        for (var ki = 0; ki < KEUZEVERHAAL.length; ki++) kteksten.push(KEUZEVERHAAL[ki].tekst);
        kteksten.push(keuzeVerhaalAfloop().tekst);
        uit.push({ id: "verhaal-keuze", soort: "verhaal", titel: "Het keuzeverhaal",
          kort: "Keuzeverhaal", tekst: kteksten.join(" "), scenes: kteksten, gevonden: true });
      }
      var bg = onbekendeBrievenGelezen(), bteksten = [];
      for (var bi = 0; bi < ONBEKENDE_BRIEVEN.length; bi++) if (bg.indexOf(bi) >= 0) bteksten.push(ONBEKENDE_BRIEVEN[bi].tekst);
      if (bteksten.length) uit.push({ id: "verhaal-brieven", soort: "verhaal", titel: "Brieven van een onbekende",
        kort: "Brieven", tekst: bteksten.join(" "), scenes: bteksten, gevonden: true });
      // v5.3.0: de legende en het diepe verhaal horen er ook op, zodra je stukken las.
      var lgf = legendeGelezen(), lteksten = [];
      for (var li = 0; li < LEGENDE.length; li++) if (lgf.indexOf(li) >= 0) lteksten.push(LEGENDE[li].tekst);
      if (lteksten.length) uit.push({ id: "verhaal-legende", soort: "verhaal", titel: "De legende",
        kort: "Legende", tekst: lteksten.join(" "), scenes: lteksten, gevonden: true });
      var dp = diepteGelezen(), dteksten = [];
      for (var di = 0; di < DIEPTE_VERHAAL.length; di++) if (dp.indexOf(di) >= 0) dteksten.push(DIEPTE_VERHAAL[di].tekst);
      if (dteksten.length) uit.push({ id: "verhaal-diepte", soort: "verhaal", titel: "Het diepe verhaal",
        kort: "Diepte", tekst: dteksten.join(" "), scenes: dteksten, gevonden: true });
    }
    return uit;
  }

  // ---------------------------------------------------------------- stenen (ronde 7: tien stenen)
  // Tien stenen en mineralen die je in het bos vindt. Elke steen heeft een eigen
  // tekening (in spel.js), een vindplaats en een waar weetje. Met de krasproef kras
  // je de steen over een ruw vlak: laat hij een streep achter, en welke kleur? Zo
  // herken je de steen. `kras` is de kleur van de streep; null betekent: geen streep.
  var STENEN = [
    { naam: "vuursteen", vindplaats: "op de open plek", kras: "#c9c9c0",
      krasTekst: "een lichte grijze streep", hardheid: 7,
      weetje: "Vuursteen: hiermee maakten ze vroeger vuur." },
    { naam: "kwarts", vindplaats: "bij de beek", kras: "#f6f6ee",
      krasTekst: "een zuiver witte streep", hardheid: 7,
      weetje: "Kwarts: de wijzer van een oude klok tikte met een klein kwartskristal." },
    { naam: "glimmer", vindplaats: "in de grot", kras: null,
      krasTekst: "geen streep, alleen glinsterende schilfertjes", hardheid: 2,
      weetje: "Glimmer (mica): het glinstert en laat zich in dunne plakjes afschilferen." },
    { naam: "graniet", vindplaats: "op de open plek", kras: "#d6d2c8",
      krasTekst: "een grijs-witte streep", hardheid: 6,
      weetje: "Graniet: keihard gesteente dat uit korrels van andere steensoorten bestaat." },
    { naam: "leisteen", vindplaats: "bij de beek", kras: "#6a6a64",
      krasTekst: "een donkergrijze streep", hardheid: 3,
      weetje: "Leisteen: hiervan werden vroeger daken gemaakt, in dunne platen." },
    { naam: "kalksteen", vindplaats: "in de grot", kras: "#f2efe6",
      krasTekst: "een witte streep", hardheid: 3,
      weetje: "Kalksteen: het bestaat uit de resten van kleine zeedieren van heel lang geleden." },
    { naam: "basalt", vindplaats: "op de open plek", kras: "#8a9488",
      krasTekst: "een grijsgroene streep", hardheid: 6,
      weetje: "Basalt: dit stolt uit lava en is meestal donker en fijn van korrel." },
    { naam: "zandsteen", vindplaats: "bij de beek", kras: "#e8e0bd",
      krasTekst: "een geelwitte streep", hardheid: 6,
      weetje: "Zandsteen: het bestaat uit samengeperst zand en voelt korrelig aan." },
    { naam: "obsidiaan", vindplaats: "in de grot", kras: null,
      krasTekst: "geen streep, want het is glasachtig glad", hardheid: 5,
      weetje: "Obsidiaan: gestolde lava die zo glad is als glas, met scherpe randjes." },
    { naam: "barnsteen", vindplaats: "bij de beek", kras: "#efe6c8",
      krasTekst: "een lichtgele streep", hardheid: 2,
      weetje: "Barnsteen: geen echt gesteente, maar versteend hars van heel oude bomen." }
  ];
  var S_STENEN = "tammi.stenen";
  function stenen() {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_STENEN) || "[]");
      if (Object.prototype.toString.call(lijst) !== "[object Array]") return [];
      return lijst.filter(function (n) {
        return STENEN.some(function (st) { return st.naam === n; });
      });
    } catch (e) { return []; }
  }
  function voegSteenToe(naam) {
    if (!STENEN.some(function (st) { return st.naam === naam; })) return false;
    try {
      var lijst = stenen();
      if (lijst.indexOf(naam) >= 0) return false;
      lijst.push(naam);
      localStorage.setItem(S_STENEN, JSON.stringify(lijst));
      return true;
    } catch (e) { return false; }
  }
  function vindSteen(naam) {
    for (var i = 0; i < STENEN.length; i++) if (STENEN[i].naam === naam) return STENEN[i];
    return null;
  }
  // De stenen waarvan je de krasproef al gedaan hebt.
  var S_STENEN_KRAS = "tammi.stenen-kras";
  function stenenKras() {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_STENEN_KRAS) || "[]");
      if (Object.prototype.toString.call(lijst) !== "[object Array]") return [];
      return lijst.filter(function (n) { return typeof n === "string"; });
    } catch (e) { return []; }
  }
  function zetSteenKras(naam) {
    if (!vindSteen(naam)) return false;
    try {
      var lijst = stenenKras();
      if (lijst.indexOf(naam) >= 0) return true;
      lijst.push(naam);
      localStorage.setItem(S_STENEN_KRAS, JSON.stringify(lijst));
      return true;
    } catch (e) { return false; }
  }

  // ---------------------------------------------------------------- sterrenbeelden (acht)
  // Acht herkenbare sterrenbeelden met Nederlandse namen. Elk beeld heeft sterren
  // (met een plek tussen 0 en 1 binnen zijn eigen vak), de lijnen die het beeld
  // vormen (als paren indices) en de volgorde waarin je de sterren moet aanraken.
  // De uitleg is eenvoudig maar klopt: de genoemde sterren en hun beeld zijn echt.
  var STERRENBEELDEN = [
    { naam: "Grote Beer",
      uitleg: "Zeven heldere sterren die samen een steelpan vormen. In Nederland zie je hem het hele jaar door.",
      sterren: [
        { x: 0.12, y: 0.42 }, { x: 0.24, y: 0.30 }, { x: 0.40, y: 0.30 }, { x: 0.52, y: 0.44 },
        { x: 0.68, y: 0.38 }, { x: 0.82, y: 0.26 }, { x: 0.92, y: 0.34 }
      ],
      lijn: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]],
      volgorde: [0, 1, 2, 3, 4, 5, 6] },
    { naam: "Kleine Beer",
      uitleg: "Een kleinere steelpan, vlak bij de Grote Beer. De ster aan het einde van de steel heet de Poolster.",
      sterren: [
        { x: 0.20, y: 0.48 }, { x: 0.34, y: 0.38 }, { x: 0.50, y: 0.40 }, { x: 0.60, y: 0.52 },
        { x: 0.72, y: 0.44 }, { x: 0.82, y: 0.32 }, { x: 0.88, y: 0.42 }
      ],
      lijn: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]],
      volgorde: [0, 1, 2, 3, 4, 5, 6] },
    { naam: "Orion",
      uitleg: "Een jager met drie sterren op een rij als zijn gordel. In de winter staat hij hoog aan de hemel.",
      sterren: [
        { x: 0.24, y: 0.20 }, { x: 0.76, y: 0.22 }, { x: 0.62, y: 0.46 }, { x: 0.50, y: 0.48 },
        { x: 0.38, y: 0.50 }, { x: 0.24, y: 0.82 }, { x: 0.74, y: 0.80 }
      ],
      lijn: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]],
      volgorde: [0, 1, 2, 3, 4, 5, 6] },
    { naam: "Cassiopeia",
      uitleg: "Vijf sterren in de vorm van een W. Je vindt haar het hele jaar door, dicht bij de Poolster.",
      sterren: [
        { x: 0.12, y: 0.68 }, { x: 0.32, y: 0.30 }, { x: 0.50, y: 0.64 }, { x: 0.70, y: 0.26 }, { x: 0.90, y: 0.60 }
      ],
      lijn: [[0, 1], [1, 2], [2, 3], [3, 4]],
      volgorde: [0, 1, 2, 3, 4] },
    { naam: "Zwaan",
      uitleg: "Een kruis van sterren dat langs de Melkweg lijkt te vliegen. De helderste ster heet Deneb.",
      sterren: [
        { x: 0.50, y: 0.10 }, { x: 0.50, y: 0.48 }, { x: 0.50, y: 0.86 }, { x: 0.16, y: 0.42 }, { x: 0.84, y: 0.46 }
      ],
      lijn: [[0, 1], [1, 3], [1, 4], [1, 2]],
      volgorde: [0, 1, 3, 4, 2] },
    { naam: "Lier",
      uitleg: "Een klein sterrenbeeld met de heldere ster Wega. In de zomer staat het hoog aan de hemel.",
      sterren: [
        { x: 0.50, y: 0.12 }, { x: 0.32, y: 0.48 }, { x: 0.64, y: 0.44 },
        { x: 0.36, y: 0.82 }, { x: 0.68, y: 0.78 }
      ],
      lijn: [[0, 1], [0, 2], [1, 3], [3, 4], [4, 2]],
      volgorde: [0, 1, 3, 4, 2] },
    { naam: "Tweeling",
      uitleg: "Twee heldere sterren als de hoofden van een tweeling, met daaronder hun lichamen.",
      sterren: [
        { x: 0.30, y: 0.16 }, { x: 0.72, y: 0.16 }, { x: 0.30, y: 0.52 },
        { x: 0.72, y: 0.52 }, { x: 0.22, y: 0.86 }, { x: 0.80, y: 0.86 }
      ],
      lijn: [[0, 2], [2, 4], [1, 3], [3, 5], [0, 1]],
      volgorde: [0, 1, 3, 2, 4, 5] },
    { naam: "Stier",
      uitleg: "Een sterrenbeeld met twee lange horens. De heldere ster Aldebaran is het oog van de stier.",
      sterren: [
        { x: 0.16, y: 0.16 }, { x: 0.50, y: 0.42 }, { x: 0.86, y: 0.14 },
        { x: 0.34, y: 0.62 }, { x: 0.54, y: 0.84 }, { x: 0.70, y: 0.60 }
      ],
      lijn: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 1]],
      volgorde: [0, 1, 2, 3, 4, 5] }
  ];
  var S_STERRENBEELDEN = "tammi.sterrenbeelden";
  function sterrenbeelden() {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_STERRENBEELDEN) || "[]");
      if (Object.prototype.toString.call(lijst) !== "[object Array]") return [];
      return lijst.filter(function (n) {
        return STERRENBEELDEN.some(function (b) { return b.naam === n; });
      });
    } catch (e) { return []; }
  }
  function voegSterrenbeeldToe(naam) {
    if (!STERRENBEELDEN.some(function (b) { return b.naam === naam; })) return false;
    try {
      var lijst = sterrenbeelden();
      if (lijst.indexOf(naam) >= 0) return false;
      lijst.push(naam);
      localStorage.setItem(S_STERRENBEELDEN, JSON.stringify(lijst));
      return true;
    } catch (e) { return false; }
  }
  function vindSterrenbeeld(naam) {
    for (var i = 0; i < STERRENBEELDEN.length; i++) if (STERRENBEELDEN[i].naam === naam) return STERRENBEELDEN[i];
    return null;
  }

  // ---------------------------------------------------------------- feestdagen (zes)
  // Zes feestdagen met een vaste datum, behalve Pasen: dat valt elk jaar op een
  // andere dag. De paasdatum wordt hier echt uitgerekend (de formule van Gauss),
  // zodat hij voor elk jaar klopt. Elke feestdag geeft één keer per jaar een cadeau.
  var FEESTDAGEN = [
    { naam: "Sinterklaas", maand: 12, dag: 5, teken: "pepernoot",
      uitleg: "5 december: de dag dat Sinterklaas cadeautjes brengt." },
    { naam: "Kerst", maand: 12, dag: 25, teken: "kerstboom",
      uitleg: "25 december: het kerstfeest, met lichtjes en een boom." },
    { naam: "Nieuwjaar", maand: 1, dag: 1, teken: "nieuwjaar",
      uitleg: "1 januari: het begin van een nieuw jaar." },
    { naam: "Pasen", maand: -1, dag: -1, teken: "ei",
      uitleg: "Pasen valt elk jaar op een andere dag in maart of april." },
    { naam: "Zomerfeest", maand: 6, dag: 21, teken: "zon",
      uitleg: "21 juni: de langste dag van het jaar, het begin van de zomer." },
    { naam: "Herfstfeest", maand: 9, dag: 21, teken: "blad",
      uitleg: "21 september: de dagen worden weer even lang als de nachten, het begin van de herfst." }
  ];
  // De paasdatum volgens de formule van Gauss (Meeus/Jones/Butcher). Geeft {maand, dag}.
  function paasDatum(jaar) {
    var y = jaar | 0;
    var a = y % 19, b = Math.floor(y / 100), c = y % 100;
    var d = Math.floor(b / 4), e = b % 4;
    var f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    var h = (19 * a + b - d - g + 15) % 30;
    var i = Math.floor(c / 4), k = c % 4;
    var l = (32 + 2 * e + 2 * i - h - k) % 7;
    var m = Math.floor((a + 11 * h + 22 * l) / 451);
    var maand = Math.floor((h + l - 7 * m + 114) / 31);
    var dag = ((h + l - 7 * m + 114) % 31) + 1;
    return { maand: maand, dag: dag };
  }
  function feestOpDag(nu) {
    var d = new Date(typeof nu === "number" ? nu : Date.now());
    var m = d.getMonth() + 1, dag = d.getDate();
    for (var i = 0; i < FEESTDAGEN.length; i++) {
      var f = FEESTDAGEN[i];
      var fm = f.maand, fd = f.dag;
      if (fm < 0) { var p = paasDatum(d.getFullYear()); fm = p.maand; fd = p.dag; }
      if (m === fm && dag === fd) return f;
    }
    return null;
  }
  // Het eerstvolgende feest ná vandaag, met hoeveel dagen het nog duurt.
  function volgendeFeest(nu) {
    var vandaag = typeof nu === "number" ? nu : Date.now();
    var d0 = new Date(vandaag);
    d0.setHours(0, 0, 0, 0);
    var jaar = d0.getFullYear();
    var beste = null;
    for (var i = 0; i < FEESTDAGEN.length; i++) {
      var f = FEESTDAGEN[i];
      for (var j = 0; j <= 1; j++) {
        var yj = jaar + j, fm = f.maand, fd = f.dag;
        if (fm < 0) { var p = paasDatum(yj); fm = p.maand; fd = p.dag; }
        var datum = new Date(yj, fm - 1, fd);
        datum.setHours(0, 0, 0, 0);
        var dagen = Math.round((datum.getTime() - d0.getTime()) / 86400000);
        if (dagen > 0 && (beste === null || dagen < beste.dagen)) {
          beste = { naam: f.naam, dagen: dagen, uitleg: f.uitleg };
        }
      }
    }
    return beste;
  }

  // ---------------------------------------------------------------- v5.1: welke feesten je meemaakte
  // Voor de kalender: hou per feestdag bij of je hem al hebt meegemaakt (dus op die
  // dag echt in het spel was). De datum erbij komt in dezelfde vorm als dagTekst.
  var FEEST_BELEEFD = "tammi.feestdagen-beleefd";
  function feestdagenBeleefd() {
    try {
      var data = JSON.parse(localStorage.getItem(FEEST_BELEEFD) || "{}");
      return (data && typeof data === "object") ? data : {};
    } catch (e) { return {}; }
  }
  function feestdagBeleefd(naam) { return !!feestdagenBeleefd()[naam]; }
  // Kijkt of het vandaag feest is en onthoudt dat (één keer per feestdag). Geeft de map terug.
  function markeerFeestdagenBeleefd(nu) {
    var vandaag = typeof nu === "number" ? nu : Date.now();
    var opDag = feestOpDag(vandaag);
    if (!opDag) return feestdagenBeleefd();
    var map = feestdagenBeleefd();
    if (!map[opDag.naam]) {
      map[opDag.naam] = dagTekst(Math.floor(vandaag / 86400000));
      try { localStorage.setItem(FEEST_BELEEFD, JSON.stringify(map)); } catch (e) { /* niets */ }
    }
    return map;
  }

  // ---------------------------------------------------------------- personages (ronde 9)
  // Elk personage heeft een eigen stem. De zinnen staan hier als losse regels, zodat ze
  // later door ingesproken stemmen vervangen kunnen worden zonder de tekenfunctie te
  // raken. "{naam}" en het woord "Tammi" worden door de naam van de speler vervangen
  // (zie metNaam), zodat de personages de speler af en toe bij naam noemen.
  // Sven praat kort en druk, Boris over glimmende dingen, de oude uil rustig en langzaam
  // (alleen als het donker is), Mayra vriendelijk en wetend, de boswachter bedachtzaam.
  var PERSONAGES = {
    sven: {
      naam: "Sven",
      woon: "in de hoge eik",
      zin: [
        "Hé Tammi! Ik heb drie eikels verstopt. Vind jij ze?",
        "Die dikke boom daar? Daar zit altijd wat onder.",
        "Je bent al ver! Ik zie je bijna elke dag.",
        "Wacht even, ik rook net iets lekkers. Jij ook?",
        "Ik moet nog twee nootjes begraven, maar jij mag eerst!"
      ]
    },
    boris: {
      naam: "Boris",
      woon: "in de holte onder de beuk",
      zin: [
        "Kijk, dit lepeltje glimt. Mijn hele hol ligt vol glimmende dingen.",
        "Glimmend water vind ik het mooist. Nog mooier dan munten.",
        "Ssst... ik hoorde een munt rollen. Of was dat mijn maag?",
        "Alles wat glimt bewaar ik. Jij toch ook?",
        "Ruik je dat? Nee? Nou, ik ruik glinster."
      ]
    },
    uil: {
      naam: "De oude uil",
      woon: "in de holle stam",
      alleenDonker: true,
      zin: [
        "Zoek niet te ver, Tammi. Kijk eens onder je poten.",
        "Als het donker is, hoor je meer dan je ziet.",
        "Rustig maar. Het bos haast zich nooit.",
        "Ik zie jou wel, ook als jij mij niet ziet."
      ]
    },
    mayra: {
      naam: "Mayra",
      woon: "op het bospad",
      zin: [
        "Goedemorgen, Tammi. Alweer een missie — jij houdt van doorwerken.",
        "Het is stil in het bos vandaag. Mooi stil.",
        "Kijk daar, tussen de varens. Ik denk dat er iets ligt.",
        "Dag {naam}, de eik bij de plas heeft op je gewacht."
      ]
    },
    boswachter: {
      naam: "De boswachter",
      woon: "in de wachthut",
      zin: [
        "Een bos groeit langzaam, maar één dag kan al veel veranderen.",
        "Ik tel de bomen niet. Ik kijk of ze gelukkig staan.",
        "Loop maar rustig door. Ik houd het pad in het oog."
      ]
    },
    vlek: {
      naam: "Vlek",
      woon: "onder de oude stronk",
      zin: [
        "Ik voel me een beetje warm, Tammi.",
        "Blijf je even bij me zitten? Dat helpt al."
      ]
    },
    willem: {
      naam: "Willem",
      woon: "bij de oude wachthut",
      zin: [
        "Goedemorgen. Ik ben Willem. Ik was hier boswachter lang voor jou.",
        "Vroeger liep ik elke dag het hele bos door. Nu lukt dat niet meer zo goed.",
        "Je zorgt goed voor mijn bos. Dat had ik eerlijk niet durven hopen.",
        "Als je ooit een oude man bij de hut ziet staan, dan ben ik dat. Zwaai maar."
      ]
    }
  };
  function persoon(sleutel) { return PERSONAGES[sleutel] || null; }
  function persoonZinnen(sleutel) { var p = PERSONAGES[sleutel]; return p ? p.zin.slice() : []; }
  function persoonZin(sleutel, i) {
    var p = PERSONAGES[sleutel];
    if (!p || p.zin.length === 0) return "";
    var n = ((i | 0) % p.zin.length + p.zin.length) % p.zin.length;
    return p.zin[n];
  }
  // De naam van de speler invullen: "{naam}" wordt de naam, en ook het woord "Tammi"
  // wordt vervangen zodat de personages de speler bij naam noemen. Zonder naam blijft
  // het "Tammi".
  function metNaam(tekst, naam) {
    var n = (naam && String(naam).trim()) || "Tammi";
    return String(tekst || "").replace(/\{naam\}/g, n).replace(/Tammi/g, n);
  }

  // ---------------------------------------------------------------- dagboek van de boswachter
  // Een schrift dat stukje bij stukje mag worden gelezen. Twee regels staan er altijd
  // in; de rest komt erbij als je iets bijzonders meemaakt. Elke regel begint met de
  // datum waarop hij geschreven is.
  var WACHTER_DAGBOEK = [
    { id: "start1", altijd: true, tekst: "12 april. Vandaag zag ik een hond de beek oversteken. Ze keek niet eens bang." },
    { id: "start2", altijd: true, tekst: "3 mei. Het mos groeit harder dan vorig jaar. Ik denk dat de regen daar iets mee te maken heeft." },
    { id: "eerste-schat", tekst: "18 mei. Er groef iemand bij de grote eik. Keurig dichtgemaakt. Netjes werk." },
    { id: "eerste-baas", tekst: "2 juni. Ik hoorde iets groots hijgen in het diepe bos. Het liep weg toen ik floot." },
    { id: "mayra", tekst: "9 juni. Dat meisje Mayra loopt weer mee. Ze weet meer van de paden dan ik." },
    { id: "reeks", tekst: "21 juni. Zeven dagen op een rij in het bos. Zulk doorzettingsvermogen zie ik zelden." },
    { id: "hoofdstuk", tekst: "5 juli. Een heel hoofdstuk afgerond. Ik heb een nieuw paaltje gezet bij het pad." },
    { id: "vacht", tekst: "14 juli. Iemand draagt nu een andere vacht. Het staat goed, als ik eerlijk ben." },
    { id: "uil", tekst: "30 juli. De oude uil zat weer op zijn tak. Hij zei niets, maar knikte." },
    { id: "sven", tekst: "8 augustus. Sven heeft weer eikels verstopt. Hij is druk, maar het is een goed dier." },
    { id: "boris", tekst: "17 augustus. Boris liet me zijn glimmende verzameling zien. Prachtig, al snap ik er niets van." },
    { id: "steen", tekst: "2 september. Er lag een nieuwe steen op het pad. Iemand raapt ze op en legt ze terug. Fijn." },
    { id: "vlinder", tekst: "11 september. De vlinders zijn laat dit jaar. Ik heb er zeven geteld bij de beek." },
    { id: "vlek", tekst: "26 september. Vlek hoestte. Gelukkig kwam er iemand met bessen langs. Hij knapt al op." },
    { id: "knikker", tekst: "3 oktober. Boris zocht zijn knikker bij de beek. Volgens mij ligt hij er nog." }
  ];
  var S_WACHTER = "tammi.wachter-dagboek";
  function wachterGezien(id) {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_WACHTER) || "{}");
      return !!(lijst && typeof lijst === "object" && lijst[id]);
    } catch (e) { return false; }
  }
  function markeerWachter(id) {
    var regel = null;
    for (var i = 0; i < WACHTER_DAGBOEK.length; i++) if (WACHTER_DAGBOEK[i].id === id) regel = WACHTER_DAGBOEK[i];
    if (!regel) return false;
    try {
      var lijst = JSON.parse(localStorage.getItem(S_WACHTER) || "{}");
      if (!lijst || typeof lijst !== "object") lijst = {};
      if (lijst[id]) return false;
      var d = new Date();
      lijst[id] = d.getDate() + "-" + (d.getMonth() + 1) + "-" + d.getFullYear();
      localStorage.setItem(S_WACHTER, JSON.stringify(lijst));
      return true;
    } catch (e) { return false; }
  }
  // De regels die je al mag lezen: de twee vaste regels plus alles wat je meemaakte.
  function wachterLijnen() {
    var uit = [];
    for (var i = 0; i < WACHTER_DAGBOEK.length; i++) {
      var r = WACHTER_DAGBOEK[i];
      if (r.altijd || wachterGezien(r.id)) uit.push({ id: r.id, tekst: r.tekst, datum: wachterGezien(r.id) || null });
    }
    return uit;
  }
  function wachterTekst() {
    return wachterLijnen().map(function (r) { return r.tekst; });
  }

  // ---------------------------------------------------------------- Boris' knikker
  // Een zeldzaam vondstje bij de beek, net als de geheime munt. Raap je hem op, dan
  // kan Boris' verzoek worden afgerond.
  var S_KNIKKER = "tammi.knikker";
  function heeftKnikker() { try { return localStorage.getItem(S_KNIKKER) === "1"; } catch (e) { return false; } }
  function vindKnikker() { try { localStorage.setItem(S_KNIKKER, "1"); return true; } catch (e) { return false; } }

  // ---------------------------------------------------------------- geplukte bessen (voor Vlek)
  var S_BESSEN = "tammi.bessen";
  function geplukteBessen() { try { return parseInt(localStorage.getItem(S_BESSEN) || "0", 10) || 0; } catch (e) { return 0; } }
  function voegBesToe() { try { localStorage.setItem(S_BESSEN, String(geplukteBessen() + 1)); return true; } catch (e) { return false; } }

  // ---------------------------------------------------------------- verzoeken van de personages
  // Elk verzoek (een klein klusje) hoort bij een personage. `klaar` beoordeelt of het
  // gedaan is, `voortgang` toont hoe ver je bent. Doe je niets, dan gebeurt er niets —
  // er staat geen straf op.
  var VERZOEKEN = [
    { id: "sven-eikels", wie: "sven",
      vraag: "Wil jij drie eikels voor me zoeken? Ik heb er honger van gekregen.",
      klaar: function (api) { return api.eikels() >= 3; },
      voortgang: function (api) { return Math.min(3, api.eikels()) + " van 3 eikels"; },
      beloon: "Drie eikels! Jij bent de snelste van het bos. Hier, voor jou.",
      munten: 40, weetje: "Eekhoorns verstoppen duizenden eikels per jaar en vinden er maar een paar terug." },
    { id: "boris-knikker", wie: "boris",
      vraag: "Ik ben mijn glimmende knikker kwijt. Kun je kijken bij de beek?",
      klaar: function (api) { return api.heeftKnikker(); },
      voortgang: function (api) { return api.heeftKnikker() ? "gevonden bij de beek" : "nog niet gevonden"; },
      beloon: "Mijn knikker! Kijk hoe hij glimt in het licht. Neem deze munt.",
      munten: 30, weetje: "Wasberen wassen hun eten niet echt; ze voelen er liever mee onder water." },
    { id: "vlek-bessen", wie: "vlek",
      vraag: "Vlek hoest. Breng hem drie bessen en blijf even bij hem zitten.",
      klaar: function (api) { return api.geplukteBessen() >= 3; },
      voortgang: function (api) { return Math.min(3, api.geplukteBessen()) + " van 3 bessen"; },
      beloon: "Dank je, Tammi. Ik voel me alweer beter. Neem dit maar.",
      munten: 35, weetje: "Bessen geven veel vitaminen; een ziek dier knapt er vaak van op." }
  ];
  var S_VERZOEK = "tammi.verzoeken";
  var S_VERZOEK_DATUM = "tammi.verzoek-datum";
  function verzoekStatus() {
    try {
      var m = JSON.parse(localStorage.getItem(S_VERZOEK) || "{}");
      return m && typeof m === "object" ? m : {};
    } catch (e) { return {}; }
  }
  function verzoekAanvaard(id) { return !!verzoekStatus()[id]; }
  function aanvaardVerzoek(id) {
    var bestaat = VERZOEKEN.some(function (v) { return v.id === id; });
    if (!bestaat) return false;
    var m = verzoekStatus();
    m[id] = "aanvaard";
    try { localStorage.setItem(S_VERZOEK, JSON.stringify(m)); return true; } catch (e) { return false; }
  }
  function verzoekKlaar(id) {
    var api = window.TammiExtra || {};
    var v = null;
    for (var i = 0; i < VERZOEKEN.length; i++) if (VERZOEKEN[i].id === id) v = VERZOEKEN[i];
    if (!v || !verzoekAanvaard(id)) return false;
    try { return !!v.klaar(api); } catch (e) { return false; }
  }
  function verzoekGedaan(id) { return verzoekStatus()[id] === "gedaan"; }
  function rondVerzoekAf(id) {
    if (!verzoekKlaar(id) || verzoekGedaan(id)) return false;
    var m = verzoekStatus();
    m[id] = "gedaan";
    try {
      localStorage.setItem(S_VERZOEK, JSON.stringify(m));
      // De datum van vandaag erbij, zodat het verzoek op de tijdlijn kan staan.
      var dat = {};
      try { dat = JSON.parse(localStorage.getItem(S_VERZOEK_DATUM) || "{}") || {}; } catch (e2) { dat = {}; }
      dat[id] = Math.floor(Date.now() / 86400000);
      localStorage.setItem(S_VERZOEK_DATUM, JSON.stringify(dat));
      return true;
    } catch (e) { return false; }
  }
  // De dag waarop een verzoek gedaan is (of null).
  function verzoekDatum(id) {
    try {
      var dat = JSON.parse(localStorage.getItem(S_VERZOEK_DATUM) || "{}");
      if (dat && typeof dat[id] === "number") return dat[id] | 0;
    } catch (e) { /* niets */ }
    return null;
  }
  // Welke verzoeken zijn gedaan, met de datum erbij.
  function verzoekenGedaan() {
    var uit = [];
    for (var i = 0; i < VERZOEKEN.length; i++) {
      var v = VERZOEKEN[i];
      if (!verzoekGedaan(v.id)) continue;
      var p = persoon(v.wie);
      uit.push({ id: v.id, wie: v.wie, naam: (p && p.naam) || v.wie, datum: verzoekDatum(v.id) });
    }
    return uit;
  }

  // ------------------------------------------------ het bos dat zich herinnert (v4.3)
  // Vijf dingen die BLIJVEN staan en die je later terugziet:
  //   1. een boom die je in het BOS zelf plant (met de datum en groeistappen),
  //   2. een plankje met je naam bij de oude eik na een mijlpaal,
  //   3. je oude voetstappen van een vorige keer,
  //   4. een gastenboek bij de hut,
  //   5. een stenen standbeeld van Tammi na een grote mijlpaal.
  // Alles onder een eigen opslagsleutel, zodat een gewone proef kan natrekken dat
  // het bewaard blijft en nooit vals verhoogt.

  // ---- 1. bomen die je in het bos plantt ----
  // Elke boom: de missie (index), de plek als percentage van de wereld (zodat hij
  // in elke missiegrootte op dezelfde plek staat) en de dag waarop je hem plantte.
  var S_BOSBOMEN = "tammi.bosbomen";
  var MAX_BOSBOMEN = 120;
  function bosbomen() {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_BOSBOMEN) || "[]");
      if (Object.prototype.toString.call(lijst) !== "[object Array]") return [];
      return lijst.filter(function (b) {
        return b && typeof b.mi === "number" && typeof b.x === "number" &&
          typeof b.y === "number" && typeof b.dag === "number";
      }).map(function (b) {
        return { mi: b.mi | 0, x: Math.max(0, Math.min(100, b.x)), y: Math.max(0, Math.min(100, b.y)), dag: b.dag | 0 };
      });
    } catch (e) { return []; }
  }
  function bosbomenBewaar(lijst) {
    try { localStorage.setItem(S_BOSBOMEN, JSON.stringify(lijst)); } catch (e) { /* geen opslag */ }
    return lijst;
  }
  function bosboomZet(mi, xPct, yPct, nu) {
    var lijst = bosbomen();
    if (lijst.length >= MAX_BOSBOMEN) lijst = lijst.slice(lijst.length - MAX_BOSBOMEN + 1);
    lijst.push({ mi: mi | 0, x: Math.max(0, Math.min(100, Math.round(xPct))),
      y: Math.max(0, Math.min(100, Math.round(yPct))),
      dag: Math.floor((nu || Date.now()) / 86400000) });
    bosbomenBewaar(lijst);
    return true;
  }
  // De bomen die je in deze missie hebt geplant (zelfde missie, zelfde plek).
  function bosbomenVoor(mi) {
    return bosbomen().filter(function (b) { return b.mi === (mi | 0); });
  }
  // In welk groeistadium staat deze bosboom vandaag? (0 zaadje t/m 4 grote boom)
  function bosboomStap(boom, nu, dagBonus) {
    if (!boom || typeof boom.dag !== "number") return 0;
    var bonus = Math.max(0, dagBonus | 0);
    var dagen = Math.floor((nu || Date.now()) / 86400000) - boom.dag + bonus;
    return Math.max(0, Math.min(4, dagen | 0));
  }
  // Eén eikel uit je zak halen, om hem in het bos te planten.
  function gebruikEikel() {
    var n = eikels();
    if (n <= 0) return false;
    try { localStorage.setItem(S_EIKELS, String(n - 1)); return true; } catch (e) { return false; }
  }

  // ---- 2. plankjes bij de oude eik na een mijlpaal ----
  // Elke mijlpaal heeft een eigen id; je krijgt per mijlpaal één plankje, met de
  // naam uit de instellingen en de datum. Meerdere mijlpalen = plankjes op een rij.
  var S_PLANKJES = "tammi.plankjes";
  function plankjes() {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_PLANKJES) || "[]");
      if (Object.prototype.toString.call(lijst) !== "[object Array]") return [];
      return lijst.filter(function (p) {
        return p && typeof p.mijlpaal === "string" && typeof p.dag === "number";
      }).map(function (p) {
        return { mijlpaal: p.mijlpaal, naam: String(p.naam || "Tammi").slice(0, 20), dag: p.dag | 0 };
      });
    } catch (e) { return []; }
  }
  function plankjeGedaan(id) {
    return plankjes().some(function (p) { return p.mijlpaal === id; });
  }
  function plankjeZet(id, naam, nu) {
    if (plankjeGedaan(id)) return false;
    var lijst = plankjes();
    lijst.push({ mijlpaal: id, naam: String(naam || "Tammi").slice(0, 20),
      dag: Math.floor((nu || Date.now()) / 86400000) });
    try { localStorage.setItem(S_PLANKJES, JSON.stringify(lijst)); return true; } catch (e) { return false; }
  }
  // De mijlpalen voor een plankje. s = { missies, bazen, hoofdstukken }.
  var MIJLPALEN = [
    { id: "honderd", titel: "honderd missies", eis: function (s) { return (s.missies | 0) >= 100; } },
    { id: "bazen", titel: "elke baas verslagen", eis: function (s) { return (s.bazen | 0) > 0 && (s.bazen | 0) >= (s.hoofdstukken | 0); } },
    { id: "duizend", titel: "duizend missies", eis: function (s) { return (s.missies | 0) >= 1000; } }
  ];
  // Welke mijlpalen zijn nu gehaald en nog niet op een plankje gezet?
  function nieuweMijlpalen(s) {
    var uit = [];
    var st = s || {};
    for (var i = 0; i < MIJLPALEN.length; i++) {
      var m = MIJLPALEN[i];
      var gehaald = false;
      try { gehaald = !!m.eis(st); } catch (e) { gehaald = false; }
      if (gehaald && !plankjeGedaan(m.id)) uit.push({ id: m.id, titel: m.titel });
    }
    return uit;
  }

  // ---- 3. je oude voetstappen (de gelopen route per missie) ----
  // Per missie een handvol punten, als percentage van de wereld.
  var S_ROUTES = "tammi.routes";
  var MAX_ROUTE = 10;
  function routes() {
    try {
      var m = JSON.parse(localStorage.getItem(S_ROUTES) || "{}");
      if (!m || typeof m !== "object" || Object.prototype.toString.call(m) === "[object Array]") return {};
      return m;
    } catch (e) { return {}; }
  }
  function routeBewaar(mi, punten) {
    var m = routes();
    var schoon = [];
    var lijst = (Object.prototype.toString.call(punten) === "[object Array]") ? punten : [];
    for (var i = 0; i < lijst.length && schoon.length < MAX_ROUTE; i++) {
      var p = lijst[i];
      if (p && typeof p.x === "number" && typeof p.y === "number") {
        schoon.push({ x: Math.max(0, Math.min(100, Math.round(p.x))), y: Math.max(0, Math.min(100, Math.round(p.y))) });
      }
    }
    m[mi | 0] = schoon;
    try { localStorage.setItem(S_ROUTES, JSON.stringify(m)); return true; } catch (e) { return false; }
  }
  function routeVoor(mi) {
    var r = routes()[mi | 0];
    return (Object.prototype.toString.call(r) === "[object Array]") ? r : [];
  }

  // ---- 4. gastenboek bij de hut ----
  // Elke dag mag je één regel achterlaten. Alle regels blijven bewaard.
  var S_GASTENBOEK = "tammi.gastenboek";
  var S_GASTENBOEK_DAG = "tammi.gastenboek-dag";
  var MAX_GASTENBOEK = 200;
  function gastenboek() {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_GASTENBOEK) || "[]");
      if (Object.prototype.toString.call(lijst) !== "[object Array]") return [];
      return lijst.filter(function (r) {
        return r && typeof r.tekst === "string" && typeof r.dag === "number";
      }).map(function (r) {
        return { naam: String(r.naam || "Tammi").slice(0, 20), tekst: String(r.tekst).slice(0, 80), dag: r.dag | 0 };
      });
    } catch (e) { return []; }
  }
  function gastenboekTotaal() { return gastenboek().length; }
  function gastenboekVandaag(nu) {
    try { return localStorage.getItem(S_GASTENBOEK_DAG) === String(Math.floor((nu || Date.now()) / 86400000)); }
    catch (e) { return false; }
  }
  function gastenboekZet(tekst, naam, nu) {
    var t = String(tekst || "").trim();
    if (!t) return false;
    if (gastenboekVandaag(nu)) return false;   // één regel per dag
    var dag = Math.floor((nu || Date.now()) / 86400000);
    var lijst = gastenboek();
    lijst.push({ naam: String(naam || "Tammi").slice(0, 20), tekst: t.slice(0, 80), dag: dag });
    if (lijst.length > MAX_GASTENBOEK) lijst = lijst.slice(lijst.length - MAX_GASTENBOEK);
    try {
      localStorage.setItem(S_GASTENBOEK, JSON.stringify(lijst));
      localStorage.setItem(S_GASTENBOEK_DAG, String(dag));
      return true;
    } catch (e) { return false; }
  }

  // ---- 5. het standbeeld van Tammi ----
  var S_STANDBEELD = "tammi.standbeeld";
  var STANDBEELD_MISSIES = 500;
  function standbeeld() {
    try {
      var n = parseInt(localStorage.getItem(S_STANDBEELD), 10);
      return isFinite(n) && n >= 0 ? { dag: n } : null;
    } catch (e) { return null; }
  }
  function standbeeldZet(nu) {
    if (standbeeld()) return false;
    try { localStorage.setItem(S_STANDBEELD, String(Math.floor((nu || Date.now()) / 86400000))); return true; }
    catch (e) { return false; }
  }

  // Een dagnummer netjes als DD-MM-JJJJ voor op een plankje of een plaatje.
  function dagTekst(dag) {
    var d = new Date((dag | 0) * 86400000);
    var dd = d.getDate(), mm = d.getMonth() + 1, jj = d.getFullYear();
    return (dd < 10 ? "0" : "") + dd + "-" + (mm < 10 ? "0" : "") + mm + "-" + jj;
  }

  // ============================================================== v4.4
  // Vijf overzichten die je verhaal vertellen. De regels staan hier (zonder
  // opslaglogica of tekenwerk), zodat een gewone proef ze kan natrekken.

  // ---------------------------------------------------------------- wat mist er nog
  // Alle verzamelingen met hun naam, het scherm waar ze wonen en wat je al hebt
  // en nog mist. Waar de dingen een eigen naam hebben, staat de naam erbij; de
  // kaartfragmenten dragen geen eigen naam, die tellen we alleen.
  function zonder(lijst, alle) {
    return alle.filter(function (n) { return lijst.indexOf(n) < 0; });
  }
  function verzamelingen() {
    var uit = [];
    var kf = kaartfragmenten();
    uit.push({ naam: "Kaartfragmenten", scherm: "oudekaart", heb: kf.length, totaal: 50, mist: [] });
    var fos = fossielen();
    var fosHeb = FOSSIELEN.filter(function (n) { return (fos[n] | 0) > 0; });
    uit.push({ naam: "Fossielen", scherm: "fossielen", heb: fosHeb.length, totaal: FOSSIELEN.length,
      mist: FOSSIELEN.filter(function (n) { return (fos[n] | 0) <= 0; }) });
    var vl = vlinders();
    uit.push({ naam: "Vlinders", scherm: "vlinders", heb: vl.length, totaal: VLINDERS.length,
      mist: zonder(vl, VLINDERS) });
    var ws = woordstempels();
    var wsNamen = ws.map(function (i) { return WOORDSTEMPELS[i]; });
    uit.push({ naam: "Woordstempels", scherm: "dagboek", heb: ws.length, totaal: WOORDSTEMPELS.length,
      mist: zonder(wsNamen, WOORDSTEMPELS) });
    var st = stenen();
    uit.push({ naam: "Stenen", scherm: "stenen", heb: st.length, totaal: STENEN.length,
      mist: zonder(st, STENEN.map(function (s) { return s.naam; })) });
    var sb = sterrenbeelden();
    uit.push({ naam: "Sterrenbeelden", scherm: "sterrenhemel", heb: sb.length, totaal: STERRENBEELDEN.length,
      mist: zonder(sb, STERRENBEELDEN.map(function (b) { return b.naam; })) });
    var ve = veren();
    uit.push({ naam: "Veren", scherm: "veren", heb: ve.length, totaal: VEREN.length,
      mist: zonder(ve, VEREN.map(function (v) { return v.naam; })) });
    var mu = oudeMunten();
    uit.push({ naam: "Munten", scherm: "munten", heb: mu.length, totaal: MUNTEN.length,
      mist: zonder(mu, MUNTEN.map(function (m) { return m.naam; })) });
    var ei = eikelbomen();
    uit.push({ naam: "Eikels", scherm: "eikels", heb: ei.length, totaal: EIKELS.length,
      mist: zonder(ei, EIKELS.map(function (e) { return e.naam; })) });
    return uit;
  }
  // Het totaal van alle verzamelingen bij elkaar: hoeveel je hebt van hoeveel.
  function verzamelTotaal() {
    var v = verzamelingen(), heb = 0, tot = 0;
    for (var i = 0; i < v.length; i++) { heb += Math.min(v[i].heb, v[i].totaal) | 0; tot += v[i].totaal | 0; }
    return { heb: heb, totaal: tot };
  }

  // ---------------------------------------------------------------- alle dieren
  // De vijf dieren met een eigen leven (haas, specht, vossenjong, reiger, eenden)
  // houd je bij in de opslag: waar je ze tegenkwam en hoe vaak je ze zag. Dat leest
  // het scherm 'Dieren' terug, zodat het zich vult met echte ontmoetingen.
  var S_DIEREN = "tammi.dieren";
  var S_VOS = "tammi.vos-stappen";
  function dierenOntmoetingen() {
    try {
      var d = JSON.parse(localStorage.getItem(S_DIEREN) || "{}");
      return (d && typeof d === "object") ? d : {};
    } catch (e) { return {}; }
  }
  function dierOntmoeting(soort) {
    var d = dierenOntmoetingen();
    return d[soort] || null;
  }
  function markeerDier(soort, waar) {
    try {
      var d = dierenOntmoetingen();
      var e = d[soort] || { keer: 0, waar: "" };
      e.keer = (e.keer | 0) + 1;
      if (waar) e.waar = String(waar);
      d[soort] = e;
      localStorage.setItem(S_DIEREN, JSON.stringify(d));
      return true;
    } catch (e) { return false; }
  }
  // Hoe vaak je het vossenjong al rustig liet volgen (0..4). Elke stap brengt hem
  // dichterbij. Wordt in de opslag bewaard, zodat hij je blijft herkennen.
  function vosStappen() {
    try {
      var n = parseInt(localStorage.getItem(S_VOS), 10);
      return (isFinite(n) && n > 0) ? Math.min(4, n) : 0;
    } catch (e) { return 0; }
  }
  function vosStapOmhoog() {
    try {
      var n = vosStappen();
      if (n < 4) localStorage.setItem(S_VOS, String(n + 1));
      return vosStappen();
    } catch (e) { return 0; }
  }

  // ---------------------------------------------------------------- de vijf natuurverschijnselen (v4.6)
  // 2. Mos op de stenen bij de beek: per steen bewaren we hoe ver het mos is (0..4).
  // Het groeit een stapje elke keer dat je langs de steen komt, en blijft bewaard als
  // je het spel later opnieuw opent.
  var S_MOS = "tammi.mos-stenen";
  function mosAlles() {
    try {
      var m = JSON.parse(localStorage.getItem(S_MOS) || "{}");
      return (m && typeof m === "object" && Object.prototype.toString.call(m) !== "[object Array]") ? m : {};
    } catch (e) { return {}; }
  }
  function mosStapVan(sleutel) {
    var m = mosAlles();
    var v = m[String(sleutel)];
    return (isFinite(v) && v > 0) ? Math.min(4, v | 0) : 0;
  }
  function mosGroeiEen(sleutel) {
    try {
      var m = mosAlles();
      var v = Math.min(4, ((m[String(sleutel)] | 0) + 1));
      m[String(sleutel)] = v;
      localStorage.setItem(S_MOS, JSON.stringify(m));
      return v;
    } catch (e) { return 0; }
  }

  // 4. Nestjes in de lente: per nest bewaren we hoe ver de jongen zijn (0..4).
  var S_NEST = "tammi.nesten";
  function nestenAlles() {
    try {
      var m = JSON.parse(localStorage.getItem(S_NEST) || "{}");
      return (m && typeof m === "object" && Object.prototype.toString.call(m) !== "[object Array]") ? m : {};
    } catch (e) { return {}; }
  }
  function nestStapVan(sleutel) {
    var m = nestenAlles();
    var v = m[String(sleutel)];
    return (isFinite(v) && v > 0) ? Math.min(4, v | 0) : 0;
  }
  function nestGroeiEen(sleutel) {
    try {
      var m = nestenAlles();
      var v = Math.min(4, ((m[String(sleutel)] | 0) + 1));
      m[String(sleutel)] = v;
      localStorage.setItem(S_NEST, JSON.stringify(m));
      return v;
    } catch (e) { return 0; }
  }

  // De dieren die echt in het spel voorkomen. Elke rij weet waar je hem tegenkwam
  // en hoe vaak je hem zag; dat leiden we af uit wat er al in de opslag staat
  // (missies, bazen, verhalen), nooit uit iets dat we verzinnen.
  var DIEREN = [
    // --- de vijf dieren met een eigen leven (v4.5) ---
    // Deze dieren houd je bij in de opslag: waar je ze tegenkwam en hoe vaak.
    { naam: "De haas", soort: "haas",
      woon: function () { var o = dierOntmoeting("haas"); return (o && o.waar) ? o.waar : "bij de zandhoop"; },
      waar: function () { var o = dierOntmoeting("haas"); return (o && o.waar) ? o.waar : "bij de zandhoop"; },
      weetje: "graaft geen hol; hij slaapt in een kuiltje in het gras, een 'leger'.",
      ziet: function () { return !!dierOntmoeting("haas"); },
      keer: function () { var o = dierOntmoeting("haas"); return o ? (o.keer | 0) : 0; } },
    { naam: "De specht", soort: "specht",
      woon: function () { var o = dierOntmoeting("specht"); return (o && o.waar) ? o.waar : "in een oude stam"; },
      waar: function () { var o = dierOntmoeting("specht"); return (o && o.waar) ? o.waar : "in een oude stam"; },
      weetje: "tikt wel tien keer per seconde tegen de bast en hoort de larve eronder bewegen.",
      ziet: function () { return !!dierOntmoeting("specht"); },
      keer: function () { var o = dierOntmoeting("specht"); return o ? (o.keer | 0) : 0; } },
    { naam: "Het vossenjong", soort: "vossenjong",
      woon: function () { var o = dierOntmoeting("vossenjong"); return (o && o.waar) ? o.waar : "in de burcht"; },
      waar: function () { var o = dierOntmoeting("vossenjong"); return (o && o.waar) ? o.waar : "op het bospad"; },
      weetje: "blijft het eerste jaar bij de burcht en leert jagen door zijn ouders na te doen.",
      ziet: function () { return !!dierOntmoeting("vossenjong"); },
      keer: function () { var o = dierOntmoeting("vossenjong"); return o ? (o.keer | 0) : 0; } },
    { naam: "De reiger", soort: "reiger",
      woon: function () { var o = dierOntmoeting("reiger"); return (o && o.waar) ? o.waar : "bij het water"; },
      waar: function () { var o = dierOntmoeting("reiger"); return (o && o.waar) ? o.waar : "bij het water"; },
      weetje: "staat soms een half uur roerloos in het water voor hij toeslaat.",
      ziet: function () { return !!dierOntmoeting("reiger"); },
      keer: function () { var o = dierOntmoeting("reiger"); return o ? (o.keer | 0) : 0; } },
    { naam: "Het eendenfamilie", soort: "eend",
      woon: function () { var o = dierOntmoeting("eenden"); return (o && o.waar) ? o.waar : "bij de plas"; },
      waar: function () { var o = dierOntmoeting("eenden"); return (o && o.waar) ? o.waar : "op het pad"; },
      weetje: "loopt in een rij omdat de moeder de weg weet en de kleintjes precies volgen.",
      ziet: function () { return !!dierOntmoeting("eenden"); },
      keer: function () { var o = dierOntmoeting("eenden"); return o ? (o.keer | 0) : 0; } },
    { naam: "Sven", soort: "eekhoorn", woon: "in de hoge eik",
      waar: "elke vijftiende missie",
      weetje: "verstopt duizenden eikels per jaar en vindt er maar een paar terug.",
      ziet: function (s) { return (s.missies | 0) >= 15; },
      keer: function (s) { return Math.floor((s.missies | 0) / 15); } },
    { naam: "Boris", soort: "wasbeer", woon: "in de holte onder de beuk",
      waar: "elke vijfentwintigste missie",
      weetje: "wast zijn eten niet echt; hij voelt er liever mee onder water.",
      ziet: function (s) { return (s.missies | 0) >= 25; },
      keer: function (s) { return Math.floor((s.missies | 0) / 25); } },
    { naam: "De oude uil", soort: "uil", woon: "in de holle stam",
      waar: "bij elke baasmissie, in de schemer",
      weetje: "jaagt in de schemer en hoort in het donker meer dan hij ziet.",
      ziet: function (s) { return (s.bazen | 0) >= 1; },
      keer: function (s) { return s.bazen | 0; } },
    { naam: "Vlek", soort: "hondenjong", woon: "bij de beek",
      waar: "in het verhaal van de pup",
      weetje: "liep met Tammi mee en snuffelde altijd de andere kant op.",
      ziet: function (s) { return !!s.vlek; },
      keer: function (s) { return s.vlek ? 1 : 0; } },
    { naam: "Mayra", soort: "meisje", woon: "op het bospad",
      waar: "vanaf een vijfde van het spel",
      weetje: "kent de paden en weet waar de schatten verstopt zijn.",
      ziet: function (s) { return (s.aantal | 0) > 0 && (s.missies | 0) >= Math.ceil((s.aantal | 0) * 0.2); },
      keer: function (s) { return Math.floor((s.missies | 0) / 5); } },
    { naam: "De boswachter", soort: "mens", woon: "in de wachthut",
      waar: "in de wachthut",
      weetje: "telt de bomen niet; hij kijkt of ze gelukkig staan.",
      ziet: function (s) { return !!s.wachter; },
      keer: function (s) { return s.wachter | 0; } },
    { naam: "De das", soort: "das", woon: "in het diepe bos",
      waar: "in de laatste hoofdstukken",
      weetje: "graaft een burcht met vele kamers en gangen onder de grond.",
      ziet: function (s) { return (s.hoofdstukken | 0) > 0 && (s.hs | 0) >= (s.hoofdstukken | 0) - 10; },
      keer: function (s) { return Math.max(0, Math.floor((s.missies | 0) / 8)); } },
    { naam: "De wolf", soort: "wolf", woon: "in het diepste bos",
      waar: "als eindbaas",
      weetje: "jaagt in een roedel en loopt wel zestig kilometer per dag.",
      ziet: function (s) { return !!s.eindbaas; },
      keer: function (s) { return Math.max(0, Math.floor((s.bazen | 0) / 4)); } },
    { naam: "De vlinders", soort: "vlinder", woon: "bij de beek",
      waar: "bij de beek, in de zomer",
      weetje: "vliegen elk in hun eigen maanden; het eerst de citroenvlinder.",
      ziet: function (s) { return (s.vlinders | 0) >= 1; },
      keer: function (s) { return s.vlinders | 0; } },
    { naam: "De mus", soort: "vogel", woon: "in de struiken",
      waar: "overal langs het pad",
      weetje: "eet elke dag de helft van zijn gewicht aan zaadjes.",
      ziet: function (s) { return (s.missies | 0) >= 1; },
      keer: function (s) { return (s.missies | 0); } },
    { naam: "De kever", soort: "kever", woon: "op de bladeren",
      waar: "tussen de bladeren",
      weetje: "is een van de talrijkste dieren; er zijn wel een miljoen soorten.",
      ziet: function (s) { return (s.missies | 0) >= 1; },
      keer: function (s) { return (s.missies | 0) * 2; } },
    // --- v4.9: elk seizoen zijn eigen dier ---
    // Deze vier zie je alleen in hun eigen seizoen. Ze verschijnen in dit scherm zodra
    // je ze een keer hebt aangetikt (via markeerDier), net als de vijf andere dieren.
    { naam: "Het lammetje", soort: "lam", woon: "in de lentewei",
      waar: "in de lente, bij de bloesemboom",
      weetje: "springt al uren na de geboorte rond en blijft toch bij de kudde.",
      ziet: function () { return !!dierOntmoeting("lam"); },
      keer: function () { var o = dierOntmoeting("lam"); return o ? (o.keer | 0) : 0; } },
    { naam: "De libelle", soort: "libelle", woon: "boven de plas",
      waar: "in de zomer, boven het water",
      weetje: "kan met zijn vier vleugels stil in de lucht blijven hangen.",
      ziet: function () { return !!dierOntmoeting("libelle"); },
      keer: function () { var o = dierOntmoeting("libelle"); return o ? (o.keer | 0) : 0; } },
    { naam: "De egel", soort: "egel", woon: "bij de eikels",
      waar: "in de herfst, bij de eiken",
      weetje: "rolt zich bij gevaar op tot een stekelige bal.",
      ziet: function () { return !!dierOntmoeting("egel"); },
      keer: function () { var o = dierOntmoeting("egel"); return o ? (o.keer | 0) : 0; } },
    { naam: "Het roodborstje", soort: "roodborst", woon: "op de besneeuwde tak",
      waar: "in de winter, dicht bij het pad",
      weetje: "zingt zelfs in de winter, als de meeste andere vogels zwijgen.",
      ziet: function () { return !!dierOntmoeting("roodborst"); },
      keer: function () { var o = dierOntmoeting("roodborst"); return o ? (o.keer | 0) : 0; } }
  ];
  // De hele dierenlijst met wat je al gezien hebt. s = stand van het spel.
  function dieren(s) {
    var st = s || {};
    return DIEREN.map(function (d) {
      var gezien = false, keer = 0;
      try { gezien = !!d.ziet(st); } catch (e) { gezien = false; }
      try { keer = gezien ? (d.keer(st) | 0) : 0; } catch (e) { keer = 0; }
      function veld(x) { try { return (typeof x === "function") ? x(st) : x; } catch (e) { return x; } }
      return { naam: veld(d.naam), soort: veld(d.soort), woon: veld(d.woon), waar: veld(d.waar),
        weetje: veld(d.weetje), gezien: gezien, keer: keer };
    });
  }
  function dierenGezien(s) {
    var d = dieren(s), n = 0;
    for (var i = 0; i < d.length; i++) if (d[i].gezien) n++;
    return n;
  }

  // ---------------------------------------------------------------- je mooiste momenten
  // Een boekje met je beste gebeurtenissen. Elk moment heeft een getal, een datum
  // (als die bekend is) en een korte zin. Wat nog niet gebeurd is, houdt een lege
  // bladzijde met een hint.
  function momenten(s, r) {
    var st = s || {}, rec = r || {};
    function log(k) { return logDatum(LOGBOEK_SLEUTELS[k]); }
    var uit = [];
    uit.push({ titel: "Je eerste schat", waarde: log("EERSTE_SCHAT") ? "de eerste opgraving" : null,
      datum: log("EERSTE_SCHAT"), zin: "De eerste schat die je opgroef, helemaal van jou.",
      hint: "Haal je eerste missie om je eerste schat te vinden." });
    uit.push({ titel: "Je snelste missie", waarde: (rec.snelsteSeconden | 0) > 0 ? rec.snelsteSeconden + " seconden" : null,
      datum: "", zin: "Zo snel had je nog nooit een missie gehaald.",
      hint: "Haal een missie zo snel als je kunt." });
    uit.push({ titel: "Je eerste drie sterren", waarde: log("EERSTE_3STERREN") ? "3 sterren" : null,
      datum: log("EERSTE_3STERREN"), zin: "De eerste missie waarop je alle drie de sterren pakte.",
      hint: "Haal een missie ruim binnen de tijd voor drie sterren." });
    uit.push({ titel: "Je langste reeks", waarde: (st.besteReeks | 0) > 0 ? st.besteReeks + " dagen" : null,
      datum: "", zin: "Zoveel dagen op rij speelde je zonder een dag over te slaan.",
      hint: "Speel zeven dagen achter elkaar voor een reeks." });
    uit.push({ titel: "Je hoogste score", waarde: (rec.hoogsteScore | 0) > 0 ? rec.hoogsteScore + " punten" : null,
      datum: "", zin: "Je beste ronde ooit in het bos.",
      hint: "Graaf veel schatten in één missie." });
    uit.push({ titel: "De meeste schatten in één missie", waarde: (rec.meesteSchatten | 0) > 0 ? rec.meesteSchatten + " schatten" : null,
      datum: "", zin: "Toen groef je er meer op dan ooit tevoren.",
      hint: "Zoek alle schatten van een missie." });
    uit.push({ titel: "Je eerste hoofdstuk", waarde: log("EERSTE_HOOFDSTUK") ? "een heel hoofdstuk" : null,
      datum: log("EERSTE_HOOFDSTUK"), zin: "Een heel hoofdstuk haalde je helemaal af.",
      hint: "Haal elk cijfer van een hoofdstuk." });
    uit.push({ titel: "Je eerste medaille", waarde: log("EERSTE_MEDAILLE") ? "je eerste medaille" : null,
      datum: log("EERSTE_MEDAILLE"), zin: "De eerste medaille op je muur.",
      hint: "Haal je eerste missie voor je eerste medaille." });
    return uit;
  }

  // ---------------------------------------------------------------- een brief aan jezelf
  // Je schrijft een brief aan je toekomstige zelf. Hij is pas te lezen als de
  // datum is aangebroken (standaard na dertig dagen). Zo blijft het een echte
  // brief naar de toekomst.
  var S_BRIEVEN = "tammi.brieven";
  var BRIEF_WACHT = 30;
  function brieven() {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_BRIEVEN) || "[]");
      if (Object.prototype.toString.call(lijst) !== "[object Array]") return [];
      return lijst.filter(function (b) {
        return b && typeof b.tekst === "string" && typeof b.dag === "number";
      }).map(function (b) {
        return { tekst: String(b.tekst).slice(0, 200), dag: b.dag | 0,
          dagen: (b.dagen | 0) || BRIEF_WACHT, gelezen: !!b.gelezen };
      });
    } catch (e) { return []; }
  }
  function brievenBewaar(l) {
    try { localStorage.setItem(S_BRIEVEN, JSON.stringify(l)); } catch (e) { /* geen opslag */ }
    return l;
  }
  function schrijfBrief(tekst, wachtdagen, nu) {
    var t = String(tekst || "").trim();
    if (!t) return false;
    var w = wachtdagen || BRIEF_WACHT;
    var dagen = Math.max(1, w | 0);
    var lijst = brieven();
    lijst.push({ tekst: t.slice(0, 200), dag: Math.floor((nu || Date.now()) / 86400000),
      dagen: dagen, gelezen: false });
    brievenBewaar(lijst);
    return true;
  }
  function briefLeesbaar(brief, nu) {
    if (!brief) return false;
    var vandaag = Math.floor((nu || Date.now()) / 86400000);
    return vandaag >= (brief.dag | 0) + (brief.dagen | 0);
  }
  function briefDagenTeGaan(brief, nu) {
    if (!brief) return 0;
    var vandaag = Math.floor((nu || Date.now()) / 86400000);
    return Math.max(0, (brief.dag | 0) + (brief.dagen | 0) - vandaag);
  }
  function markeerBriefGelezen(i, nu) {
    var lijst = brieven();
    if (i < 0 || i >= lijst.length) return false;
    lijst[i].gelezen = true;
    brievenBewaar(lijst);
    return true;
  }
  function brievenGeschreven() { return brieven().length; }
  function brievenGelezen() {
    var l = brieven(), n = 0;
    for (var i = 0; i < l.length; i++) if (l[i].gelezen) n++;
    return n;
  }

  // ---------------------------------------------------------------- een tijdlijn van alles
  // Alles wat je deed, nieuwste bovenaan. We gebruiken alleen wat er echt in de
  // opslag staat; er wordt niets verzonnen. Medailles komen van buitenaf mee (die
  // staan in de schil), de rest halen we hier op.
  function dagNaarMs(dag) { return (dag | 0) * 86400000; }
  // "dd-mm-jjjj" terug naar milliseconden; lukt het niet, dan 0.
  function tekstNaarMs(tekst) {
    var m = /^(\d{1,2})-(\d{1,2})-(\d{4})$/.exec(String(tekst || ""));
    if (!m) return 0;
    return new Date(parseInt(m[3], 10), parseInt(m[2], 10) - 1, parseInt(m[1], 10)).getTime();
  }
  function tijdlijn(bron) {
    var b = bron || {};
    var uit = [];
    function zet(soort, tekst, ms) {
      if (!ms) return;
      uit.push({ soort: soort, tekst: tekst, ms: ms, datumTekst: dagTekst(Math.floor(ms / 86400000)) });
    }
    // Mijlpalen uit het avontuurlogboek (hebben al een datum).
    var lb = logboek();
    for (var i = 0; i < lb.length; i++) {
      if (!lb[i].datum) continue;
      zet("mijlpaal", lb[i].label, tekstNaarMs(lb[i].datum));
    }
    // Medailles met hun datum (komen van de schil).
    var med = b.medailles || [];
    for (var mi = 0; mi < med.length; mi++) {
      if (!med[mi] || !med[mi].gehaald || !med[mi].datum || med[mi].datum === "eerder") continue;
      zet("medaille", "medaille: " + med[mi].titel, tekstNaarMs(med[mi].datum));
    }
    // Plankjes bij de oude eik.
    var pl = plankjes();
    for (var pi = 0; pi < pl.length; pi++) zet("plankje", "een plankje bij de oude eik", dagNaarMs(pl[pi].dag));
    // Bomen die je in het bos plantte.
    var bo = bosbomen();
    for (var bi = 0; bi < bo.length; bi++) zet("boom", "een boom geplant in missie " + (bo[bi].mi + 1), dagNaarMs(bo[bi].dag));
    // Het standbeeld.
    var sd = standbeeld();
    if (sd) zet("standbeeld", "een standbeeld van Tammi onthuld", dagNaarMs(sd.dag));
    // Regels in het gastenboek.
    var gb = gastenboek();
    for (var gi = 0; gi < gb.length; gi++) zet("gastenboek", "een regel in het gastenboek", dagNaarMs(gb[gi].dag));
    // Planten in de tuin.
    var tu = tuin();
    for (var ti = 0; ti < tu.length; ti++) zet("tuin", "een " + tu[ti].soort + " geplant in de tuin", dagNaarMs(tu[ti].dag));
    // Verzoeken van de dieren.
    var vz = verzoekenGedaan();
    for (var vi = 0; vi < vz.length; vi++) if (vz[vi].datum !== null) zet("verzoek", "een verzoek van " + vz[vi].naam + " gedaan", dagNaarMs(vz[vi].datum));
    // Brieven aan je toekomstige zelf.
    var br = brieven();
    for (var ri = 0; ri < br.length; ri++) zet("brief", "een brief aan je toekomstige zelf geschreven", dagNaarMs(br[ri].dag));
    uit.sort(function (x, y) { return y.ms - x.ms; });
    return uit;
  }

  // ================================================================
  // v5.2.0: vijf doorlopende verhaallijnen die zich over meerdere bezoeken
  // uitstrekken. Alle gegevens en ontgrendel-regels staan hier, zodat de proeven
  // ze zonder browser kunnen narekenen; het tekenen gebeurt in spel.js.
  // ================================================================

  // ---------------------------------------------------------------- 1. een jaarverhaal
  // Twaalf stukken, één per maand. Stuk i (0 = januari) is pas te lezen in maand i
  // of later, dus het verhaal loopt met het echte jaar mee en is in december
  // compleet. Welke stukken je gelezen hebt, staat in tammi.jaarverhaal.
  var JAARVERHAAL = [
    { maand: 0, titel: "Januari: een eikel in de kou",
      tekst: "Het bos lag onder een dik pak sneeuw. Tammi groef bij de oude eik en vond in de kou een eikeltje dat nog niet was opgegeten. Ze legde het in de warme holte van een stronk, voor later." },
    { maand: 1, titel: "Februari: vochtig en stil",
      tekst: "In februari dooide het even. Het eikeltje in de stronk voelde vochtig aan. Tammi wist niet waarom ze het bewaarde, maar ze kwam elke dag even kijken." },
    { maand: 2, titel: "Maart: water onder de sneeuw",
      tekst: "Begin maart hoorde Tammi iets nieuws: water dat onder de sneeuw wegstroomde. Het eikeltje begon te zwellen. Zou er echt iets uit komen?" },
    { maand: 3, titel: "April: het eerste puntje groen",
      tekst: "In april stak er een klein groen puntje uit het dopje van het eikeltje. Een worteltje kreeg grip in de aarde. Tammi blafte zachtjes van plezier: alles begint klein." },
    { maand: 4, titel: "Mei: bloesem en hommels",
      tekst: "Mei bracht bloesem en hommels. Het jonge scheutje had twee kleine blaadjes. Tammi verborg het een beetje achter een varen, zodat de konijnen het niet zouden vinden." },
    { maand: 5, titel: "Juni: water uit de beek",
      tekst: "In juni was de scheut een handlange plant geworden. Tammi sleepte water uit de beek in haar bek om hem te drenken. De dagen waren lang en het groen groeide hard." },
    { maand: 6, titel: "Juli: heet en vol gezoem",
      tekst: "Juli was heet en alles zoemde. De kleine eik stond stevig in de zon. Tammi zag het nu al: hier wordt ooit een echte boom van, ook al duurt het nog jaren." },
    { maand: 7, titel: "Augustus: gebogen maar niet gebroken",
      tekst: "In augustus woedde er een korte storm. Tammi hield haar adem in bij de kleine eik. Hij boog helemaal door, maar brak niet. Toen de wind ging liggen, stond hij er nog." },
    { maand: 8, titel: "September: rood en goud",
      tekst: "September kleurde de takken rood en goud. De blaadjes van de kleine eik verkleurden mee. Tammi leerde dat je moet loslaten om verder te kunnen." },
    { maand: 9, titel: "Oktober: kaal maar dikker",
      tekst: "In oktober vielen de blaadjes. De kleine eik stond kaal, maar Tammi zag dat de stam al dikker was dan in de lente. Groeien gaat ook door als je het niet ziet." },
    { maand: 10, titel: "November: mist en verhalen",
      tekst: "November bracht mist. Tammi zat naast de kleine eik en vertelde hem over al haar missies. Ze wist dat hij het niet kon verstaan, maar het voelde goed om het te zeggen." },
    { maand: 11, titel: "December: een jaar later",
      tekst: "In december viel de eerste sneeuw op de takjes. Een jaar geleden vond Tammi hier een eikeltje; nu stond er een jonge boom. Toen begreep ze het hele verhaal: het bos bewaart wat je het geeft. En volgend voorjaar begint het weer opnieuw." }
  ];
  var S_JAAR = "tammi.jaarverhaal";
  function jaarVerhaalLengte() { return JAARVERHAAL.length; }
  // Stuk i mag pas in maand i (0 = januari) of later gelezen worden.
  function jaarStukOpen(i, maand) {
    var m = (((maand | 0) % 12) + 12) % 12;
    return (i | 0) >= 0 && (i | 0) <= m;
  }
  function jaarGelezen() {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_JAAR) || "[]");
      if (Object.prototype.toString.call(lijst) !== "[object Array]") return [];
      return lijst.filter(function (n) { return (n | 0) >= 0 && (n | 0) < JAARVERHAAL.length; });
    } catch (e) { return []; }
  }
  function markeerJaarGelezen(i) {
    i = i | 0;
    if (i < 0 || i >= JAARVERHAAL.length) return false;
    try {
      var lijst = jaarGelezen();
      if (lijst.indexOf(i) < 0) { lijst.push(i); localStorage.setItem(S_JAAR, JSON.stringify(lijst)); }
      return true;
    } catch (e) { return false; }
  }
  function jaarVerhaalVolledig(maand) { return (((maand | 0) % 12) + 12) % 12 >= JAARVERHAAL.length - 1; }
  // De stukken met hun toestand (open? gelezen?) voor de gegeven maand.
  function jaarStukken(maand) {
    var g = jaarGelezen();
    return JAARVERHAAL.map(function (s, i) {
      return { i: i, maand: s.maand, titel: s.titel, tekst: s.tekst,
        open: jaarStukOpen(i, maand), gelezen: g.indexOf(i) >= 0 };
    });
  }

  // ---------------------------------------------------------------- 2. een verhaallijn per seizoen
  // Vier verhalen van vijf korte stukjes. Elk verhaal is alleen in zijn eigen
  // seizoen te lezen; buiten het seizoen zie je alleen de titel met 'nog niet te
  // lezen'. Welke stukjes je las, staat per seizoen in tammi.seizoensverhaal.
  var SEIZOENSVERHALEN = {
    lente: {
      titel: "Klein begint het", zin: "over groei en jong leven",
      stukjes: [
        "De eerste lammetjes dartelen in de wei naast het bos. Hun pootjes zijn nog wiebelig en alles is nieuw voor hen.",
        "In de oude eik zitten drie pasgeboren eekhoorns. Sven leert ze waar de lekkerste nootjes groeien.",
        "Onder een omgevallen tak ligt een nest vol eieren. Tammi loopt er met een grote boog omheen; jong leven wil rust.",
        "De wilgenkatjes hangen vol geel stuifmeel. De bijen vliegen af en aan en het hele bos gonst van nieuw leven.",
        "Een jonge berk krijgt zijn eerste blaadjes. Alles in het bos groeit nu, zachtjes en zeker, de zomer tegemoet."
      ]
    },
    zomer: {
      titel: "De dorst van het bos", zin: "over de warmte en het water",
      stukjes: [
        "De zon staat hoog en de beek is lauw geworden. Tammi drinkt langzaam en laat de warmte van zich af glijden.",
        "De plas ligt vol grote groene bladeren waar kikkers op zitten te wachten. Libellen schieten over het water heen en weer.",
        "Het hoge gras staat vol aren. Een ree zoekt de schaduw op onder de dikke bomen en blijft daar de hele middag.",
        "Aan het eind van de dag kleurt de lucht rood. Tammi zoekt de beek op; water is in de zomer het kostbaarste van het bos.",
        "Er komt onweer aan. De eerste druppels vallen op de bladeren en alles ruikt meteen naar natte aarde. Het bos drinkt."
      ]
    },
    herfst: {
      titel: "Wat je loslaat, wat je bewaart", zin: "over loslaten en verzamelen",
      stukjes: [
        "De bladeren kleuren en laten los. Tammi loopt door een tapijt van rood en goud dat ritselt onder haar poten.",
        "De eekhoorns verstoppen eikels voor de winter. Sven is er druk mee en verstopt er meer dan hij ooit terugvindt.",
        "De egels leggen een warm bed van bladeren in hun hol. Alles wat te veel is wordt losgelaten; alles wat nodig is wordt bewaard.",
        "De paddenstoelen komen tevoorschijn op het donkere, vochtige mos. Tammi ruikt de aarde en weet: het bos maakt zich klaar voor rust.",
        "De laatste bessen hangen aan de struiken. Tammi plukt er een paar en laat de rest voor de vogels. Geven en nemen gaan samen."
      ]
    },
    winter: {
      titel: "Stilte en warmte binnen", zin: "over stilte en warmte binnen",
      stukjes: [
        "De eerste sneeuw valt en dempt elk geluid. Tammi's poten laten zachte sporen achter in het wit.",
        "De plas ligt dicht onder een glaslaag ijs. Tammi glijdt voorzichtig; diep onder haar poten slaapt het water.",
        "In de hut brandt een kleine lamp. De warmte binnen voelt het kostbaarst als het buiten stil en koud is.",
        "Een roodborstje waakt tussen de kale takken. Het blijft de hele winter, dapper en klein, als een teken van leven.",
        "Alles slaapt nu, rustig en diep. Toch weet Tammi: onder de sneeuw wacht het bos op het licht van de lente."
      ]
    }
  };
  var S_SEIZOENSVERHAAL = "tammi.seizoensverhaal-gelezen";
  function seizoensverhaal(seiz) { return SEIZOENSVERHALEN[seiz] || null; }
  // Een seizoensverhaal is alleen te lezen in zijn eigen seizoen.
  function seizoensverhaalLeesbaar(seiz, nu) {
    return SEIZOENEN.indexOf(seiz) >= 0 && seizoenNu(nu) === seiz;
  }
  function seizoensStukGelezen(seiz, i) {
    if (SEIZOENEN.indexOf(seiz) < 0) return false;
    try {
      var m = JSON.parse(localStorage.getItem(S_SEIZOENSVERHAAL) || "{}");
      if (!m || typeof m !== "object") return false;
      return !!(m[seiz] && m[seiz].indexOf(i | 0) >= 0);
    } catch (e) { return false; }
  }
  function markeerSeizoensStukGelezen(seiz, i) {
    if (SEIZOENEN.indexOf(seiz) < 0) return false;
    var ver = SEIZOENSVERHALEN[seiz];
    if (!ver || (i | 0) < 0 || (i | 0) >= ver.stukjes.length) return false;
    try {
      var m = JSON.parse(localStorage.getItem(S_SEIZOENSVERHAAL) || "{}");
      if (!m || typeof m !== "object") m = {};
      if (!m[seiz] || Object.prototype.toString.call(m[seiz]) !== "[object Array]") m[seiz] = [];
      if (m[seiz].indexOf(i | 0) < 0) { m[seiz].push(i | 0); localStorage.setItem(S_SEIZOENSVERHAAL, JSON.stringify(m)); }
      return true;
    } catch (e) { return false; }
  }
  function seizoensverhaalGelezen(seiz) {
    var ver = SEIZOENSVERHALEN[seiz];
    if (!ver) return 0;
    var n = 0;
    for (var i = 0; i < ver.stukjes.length; i++) if (seizoensStukGelezen(seiz, i)) n++;
    return n;
  }

  // ---------------------------------------------------------------- 3. de wolf leert kennen
  // De eindbaas krijgt een achtergrondverhaal in vijf stukjes. Vier stukjes komen
  // vrij bij een aantal verslagen baasmissies; het laatste stuk pas als de eindbaas
  // verslagen is. Het praat hem niet goed, het maakt hem begrijpelijk.
  var WOLF_DREMPELS = [10, 20, 30, 40];
  var WOLF_VERHAAL = [
    { titel: "De roedel in het diepe bos", eis: "versla 10 baasmissies",
      tekst: "De wolf liep hier al lang voor Tammi. Zijn roedel woonde in het diepe bos, waar de bomen zo dicht bij elkaar staan dat het zelfs op klaarlichte dag donker is. Hij leerde jagen omdat er geen keus was: honger wacht niet." },
    { titel: "Toen het bos kleiner werd", eis: "versla 20 baasmissies",
      tekst: "Op een dag kwamen de mensen en kapten ze het diepe bos, stukje bij stukje, tot zijn roedel nergens meer heen kon. De wolf bleef alleen achter in een bos dat steeds kleiner werd om hem heen." },
    { titel: "Waken over wat overblijft", eis: "versla 30 baasmissies",
      tekst: "Nu bewaakt hij het laatste stuk bos dat hem nog rest. Hij jaagt op schatten, want alles wat glimt ruikt naar mensen en mensen brachten het ongeluk. Dat is geen excuus, maar het is wel zijn reden." },
    { titel: "Bang en moe", eis: "versla 40 baasmissies",
      tekst: "De wolf is niet slecht uit het hart. Hij is bang en moe, en wie bang en moe is doet domme dingen. Hij gromt tegen iedereen die dichterbij komt dan hij nog verdragen kan." },
    { titel: "De bewaker die niemand begreep", eis: "versla de eindbaas", eindbaas: true,
      tekst: "Toen Tammi hem versloeg, stond de wolf stil en keek voor het eerst niet weg. Misschien was hij nooit de schurk, alleen de bewaker die niemand begreep. Tammi liet hem gaan. Het bos is van iedereen, ook van hen die er bang zijn." }
  ];
  var S_WOLF = "tammi.wolfverhaal";
  function wolfVerhaalLengte() { return WOLF_VERHAAL.length; }
  function wolfStukOpen(i, stand) {
    i = i | 0;
    if (i < 0 || i >= WOLF_VERHAAL.length) return false;
    var st = stand || {};
    if (i === WOLF_VERHAAL.length - 1) return !!st.eindbaas;
    return (st.bazen | 0) >= WOLF_DREMPELS[i];
  }
  function wolfGelezen() {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_WOLF) || "[]");
      if (Object.prototype.toString.call(lijst) !== "[object Array]") return [];
      return lijst.filter(function (n) { return (n | 0) >= 0 && (n | 0) < WOLF_VERHAAL.length; });
    } catch (e) { return []; }
  }
  function markeerWolfGelezen(i) {
    i = i | 0;
    if (i < 0 || i >= WOLF_VERHAAL.length) return false;
    try {
      var lijst = wolfGelezen();
      if (lijst.indexOf(i) < 0) { lijst.push(i); localStorage.setItem(S_WOLF, JSON.stringify(lijst)); }
      return true;
    } catch (e) { return false; }
  }
  function wolfStukken(stand) {
    var g = wolfGelezen();
    return WOLF_VERHAAL.map(function (s, i) {
      return { i: i, titel: s.titel, tekst: s.tekst, eis: s.eis,
        open: wolfStukOpen(i, stand), gelezen: g.indexOf(i) >= 0 };
    });
  }

  // ---------------------------------------------------------------- 4. een keuzeverhaal
  // Vijf stukjes, bij elk stuk een keuze uit twee. Je keuzes bepalen de afloop;
  // er zijn drie mogelijke aflopen. Bewaard in tammi.keuzeverhaal.
  var KEUZEVERHAAL = [
    { i: 0, titel: "Bij de oude molen", tekst: "Tammi hoort een zacht gejank bij de oude molen. Onder de kap zit een magere hond met hangoren; hij heeft honger en durft niet dichterbij te komen.",
      vraag: "Wat doet Tammi?", opties: [
        { sleutel: "deel", label: "deel je eten", warm: true },
        { sleutel: "door", label: "loop door", warm: false }] },
    { i: 1, titel: "De hond volgt", tekst: "De hond kwijlt even bij het eten en blijft daarna op een afstandje achter Tammi aan lopen. Hij stopt pas als Tammi stopt.",
      vraag: "De hond volgt Tammi al de hele dag. Wat doet Tammi?", opties: [
        { sleutel: "noem", label: "noem hem Dolf en laat hem blijven", warm: true },
        { sleutel: "jaag", label: "jaag hem terug naar de molen", warm: false }] },
    { i: 2, titel: "Kwijt in het diepe bos", tekst: "In het diepe bos raakt Dolf de weg kwijt. Als Tammi zich omdraait, is hij verdwenen tussen de varens. Ze hoort hem nergens meer.",
      vraag: "Dolf is verdwenen. Wat doet Tammi?", opties: [
        { sleutel: "zoek", label: "zoek hem de hele nacht", warm: true },
        { sleutel: "wacht", label: "ga naar huis en wacht", warm: false }] },
    { i: 3, titel: "Iets onder de oude eik", tekst: "Bij de oude eik graaft Dolf opeens enthousiast. Zijn poten vliegen door de aarde; er komt iets glimmends tevoorschijn onder de wortels.",
      vraag: "Dolf graaft een schat op. Wat doet Tammi?", opties: [
        { sleutel: "deelSchat", label: "deel de vondst met Dolf", warm: true },
        { sleutel: "jouwSchat", label: "houd de schat voor jezelf", warm: false }] },
    { i: 4, titel: "De molenaar komt terug", tekst: "Bij de molen staat een oude man die om zich heen kijkt. Hij vertelt dat hij zijn hond kwijt is sinds de storm, en dat hij hem al weken zoekt.",
      vraag: "De molenaar zoekt zijn hond. Wat doet Tammi?", opties: [
        { sleutel: "terug", label: "breng Dolf terug naar de molenaar", warm: true },
        { sleutel: "hou", label: "houd Dolf bij je", warm: false }] }
  ];
  var S_KEUZE = "tammi.keuzeverhaal";
  function keuzeVerhaalLengte() { return KEUZEVERHAAL.length; }
  function keuzeVerhaal() {
    try {
      var data = JSON.parse(localStorage.getItem(S_KEUZE) || "{}");
      return (data && typeof data === "object") ? data : {};
    } catch (e) { return {}; }
  }
  function zetKeuzeVerhaal(moment, sleutel) {
    try {
      var data = keuzeVerhaal();
      data[String(moment)] = sleutel;
      localStorage.setItem(S_KEUZE, JSON.stringify(data));
      return true;
    } catch (e) { return false; }
  }
  function keuzeVerhaalStuk(i) {
    for (var k = 0; k < KEUZEVERHAAL.length; k++) if (KEUZEVERHAAL[k].i === (i | 0)) return KEUZEVERHAAL[k];
    return null;
  }
  // Hoeveel warme (vriendelijke) keuzes er gemaakt zijn. Onbekende keuzes tellen
  // niet mee; zo kan een half gespeeld verhaal geen afloop forceren.
  function keuzeWarmAantal(keuzes) {
    var kz = keuzes || keuzeVerhaal();
    var n = 0;
    for (var k = 0; k < KEUZEVERHAAL.length; k++) {
      var st = KEUZEVERHAAL[k];
      var gekozen = kz[String(st.i)];
      if (!gekozen) continue;
      for (var o = 0; o < st.opties.length; o++) {
        if (st.opties[o].sleutel === gekozen && st.opties[o].warm) n++;
      }
    }
    return n;
  }
  function keuzeVerhaalCompleet() {
    var kz = keuzeVerhaal();
    for (var k = 0; k < KEUZEVERHAAL.length; k++) {
      if (!kz[String(KEUZEVERHAAL[k].i)]) return false;
    }
    return true;
  }
  // De drie aflopen. Het aantal warme keuzes bepaalt welke: veel warm is de
  // bosvriend, in het midden de zoeker, weinig warm de eenzame.
  var KEUZE_AFLOPEN = [
    { sleutel: "vriend", van: 4, titel: "De bosvriend",
      tekst: "Dolf kwam elke dag terug naar het bos, ook al woonde hij bij de molenaar. Hij hoorde bij twee plekken tegelijk en dat was precies goed." },
    { sleutel: "zoeker", van: 2, titel: "De zoeker",
      tekst: "Dolf kwam af en toe langs als hij kon ontsnappen. Niet elke dag, maar vaak genoeg om Tammi te laten glimlachen." },
    { sleutel: "eenzaam", van: 0, titel: "De eenzame",
      tekst: "Dolf bleef bij Tammi, maar hij keek altijd even om naar de molen. Tammi merkte dat iets hem trok, en dat ze hem niet helemaal kon vasthouden." }
  ];
  function keuzeVerhaalAfloop(keuzes) {
    var warm = keuzeWarmAantal(keuzes);
    for (var k = 0; k < KEUZE_AFLOPEN.length; k++) {
      if (warm >= KEUZE_AFLOPEN[k].van) return KEUZE_AFLOPEN[k];
    }
    return KEUZE_AFLOPEN[KEUZE_AFLOPEN.length - 1];
  }
  // De afloop komt terug in het bos: een zin die een personage of het bos zelf zegt.
  var KEUZE_BOSZIN = {
    vriend: "Mayra zegt: 'Ik zag Dolf vandaag weer bij de molen en ook bij het bos. Die hond heeft er gewoon een plek bij gekregen.'",
    zoeker: "Mayra zegt: 'Dolf was hier gisteren even. Hij rende meteen door naar de molen, maar hij keek nog wel om.'",
    eenzaam: "Mayra zegt: 'Dolf blijft nu bij jou, hè? Toch keek hij net naar de molen. Ik denk dat je iets van hem vraagt dat hij niet kan geven.'"
  };
  function keuzeVerhaalBoszin(sleutel) { return KEUZE_BOSZIN[sleutel] || ""; }

  // ---------------------------------------------------------------- 5. brieven van een onbekende
  // Tien brieven worden onder de deur van de hut geschoven. Elke brief komt pas
  // als je iets gedaan hebt (missies) of als er tijd overheen is (dagen). Je leest
  // ze op volgorde; de laatste onthult de afzender. Daarna is hij in het bos te
  // vinden. Bewaard in tammi.onbekende-brieven.
  var ONBEKENDE_AFZENDER = {
    naam: "Willem",
    woon: "bij de oude wachthut",
    zin: [
      "Goedemorgen. Ik ben Willem. Ik was hier boswachter lang voor jou.",
      "Vroeger liep ik elke dag het hele bos door. Nu lukt dat niet meer zo goed.",
      "Je zorgt goed voor mijn bos. Dat had ik eerlijk niet durven hopen.",
      "Als je ooit een oude man bij de hut ziet staan, dan ben ik dat. Zwaai maar."
    ]
  };
  var ONBEKENDE_BRIEVEN = [
    { i: 0, missies: 1, dagen: 1,
      tekst: "Aan de bewoner van de hut. Ik heb deze brief onder je deur geschoven, want ik durf je nog niet recht aan te kijken. Ik ken dit bos hier langer dan jij denkt. — W." },
    { i: 1, missies: 3, dagen: 2,
      tekst: "Je groef bij de grote eik, en netjes ook. Dat deed ik vroeger ook, altijd op dezelfde plek. Ik zie dat je leert. — W." },
    { i: 2, missies: 6, dagen: 4,
      tekst: "Let op de kleine eik bij de beek. Ik heb hem ooit geplant, lang voor jou. Ik zie zelf wel of hij nog groeit; je hoeft me niets te antwoorden. — W." },
    { i: 3, missies: 10, dagen: 6,
      tekst: "Ik hoor dat je de wolf niet uit de weg gaat. Wees voorzichtig met hem. Ik weet dingen van dat dier die ik je nog niet kan vertellen. — W." },
    { i: 4, missies: 15, dagen: 9,
      tekst: "Er was een tijd dat ik elke ochtend met de boswachter meeliep. Toen werd ik te oud en te stijf voor het pad. Sindsdien woon ik hier vlakbij, ongezien. — W." },
    { i: 5, missies: 21, dagen: 12,
      tekst: "Het dagboek van de boswachter ken je nu een beetje. Sommige regels daarin schreef ik zelf, al staat mijn naam er niet onder. Ik hoop dat de nieuwe regels van jou zijn. — W." },
    { i: 6, missies: 28, dagen: 16,
      tekst: "Je hebt het standbeeld bij de oude eik gezien. Ik heb lang getwijfeld of het bos zo'n eerbetoon wel wil. Het bos heeft beslist: het staat er, en het klopt. — W." },
    { i: 7, missies: 36, dagen: 20,
      tekst: "Vraag je je af wie ik ben? Nog even geduld. Ik wil eerst zeker weten dat het bos bij jou in goede handen is. Tot nu toe denk ik: ja. — W." },
    { i: 8, missies: 45, dagen: 26,
      tekst: "Morgen kom ik langs. Niet om iets te vragen, alleen om te kijken of je bent wie ik denk dat je bent. Als er een oude man bij de wachthut staat, ben ik dat. — W." },
    { i: 9, missies: 60, dagen: 35,
      tekst: "Hier ben ik dan: de oude Willem. Ik was hier boswachter lang voor jou en ik ben nooit echt weggegaan. Dank dat je voor mijn bos zorgt. Vanaf vandaag vind je me bij de wachthut, elke morgen. — Willem." }
  ];
  var S_ONBEKENDE = "tammi.onbekende-brieven";
  // De afzender is bekend zodra de laatste brief gelezen is.
  function onbekendeAfzenderBekend() {
    return onbekendeBrievenGelezen().indexOf(ONBEKENDE_BRIEVEN.length - 1) >= 0;
  }
  function onbekendeBriefOntgrendeld(i, stand) {
    var b = ONBEKENDE_BRIEVEN[i | 0];
    if (!b) return false;
    var st = stand || {};
    var mis = (st.missies | 0) >= (b.missies | 0);
    var dag = (st.dagen | 0) >= (b.dagen | 0);
    return mis || dag;
  }
  function onbekendeBrievenGelezen() {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_ONBEKENDE) || "[]");
      if (Object.prototype.toString.call(lijst) !== "[object Array]") return [];
      return lijst.filter(function (n) { return (n | 0) >= 0 && (n | 0) < ONBEKENDE_BRIEVEN.length; });
    } catch (e) { return []; }
  }
  function markeerOnbekendeBrief(i) {
    i = i | 0;
    if (i < 0 || i >= ONBEKENDE_BRIEVEN.length) return false;
    try {
      var lijst = onbekendeBrievenGelezen();
      if (lijst.indexOf(i) < 0) { lijst.push(i); localStorage.setItem(S_ONBEKENDE, JSON.stringify(lijst)); }
      return true;
    } catch (e) { return false; }
  }
  // Een brief is te lezen als hij ontgrendeld is én alle vorige al gelezen zijn.
  function onbekendeBriefLeesbaar(i, stand) {
    i = i | 0;
    if (!onbekendeBriefOntgrendeld(i, stand)) return false;
    var g = onbekendeBrievenGelezen();
    for (var k = 0; k < i; k++) if (g.indexOf(k) < 0) return false;
    return true;
  }
  // De eerste brief die nu te lezen is en nog niet gelezen is (in volgorde).
  function onbekendeBriefVoor(stand) {
    var g = onbekendeBrievenGelezen();
    for (var i = 0; i < ONBEKENDE_BRIEVEN.length; i++) {
      if (g.indexOf(i) < 0 && onbekendeBriefLeesbaar(i, stand)) return ONBEKENDE_BRIEVEN[i];
    }
    return null;
  }
  function onbekendeBriefStukken(stand) {
    var g = onbekendeBrievenGelezen();
    return ONBEKENDE_BRIEVEN.map(function (b, i) {
      return { i: i, tekst: b.tekst, ontgrendeld: onbekendeBriefOntgrendeld(i, stand),
        leesbaar: onbekendeBriefLeesbaar(i, stand), gelezen: g.indexOf(i) >= 0,
        eis: b.missies + (b.missies === 1 ? " missie" : " missies") + " of " +
             b.dagen + (b.dagen === 1 ? " dag" : " dagen") };
    });
  }
  // Hoeveel dagen ben je al in het bos? De eerste dag wordt onthouden.
  var S_EERSTE_BEZOEK = "tammi.eerste-bezoek";
  function dagenInHetBos(nu) {
    var dag = Math.floor((nu || Date.now()) / 86400000);
    try {
      var eerste = parseInt(localStorage.getItem(S_EERSTE_BEZOEK), 10);
      if (!isFinite(eerste) || eerste <= 0) { localStorage.setItem(S_EERSTE_BEZOEK, String(dag)); return 0; }
      return Math.max(0, dag - eerste);
    } catch (e) { return 0; }
  }

  // ================================================================
  // v5.3.0: de laatste vijf verhalen.
  // Alles wat het verhaal bewaart en ontgrendelt staat hier, zodat de proeven het
  // zonder browser kunnen narekenen; het tekenen en bedienen gebeurt in spel.js.
  // ================================================================

  // ---------------------------------------------------------------- 6. een legende die je ontrafelt
  // Zeven stukjes van één oude legende: gebeiteld in een zwerfkei, bewaard in oude
  // boeken en op stenen in het bos. Je vindt een stukje als je genoeg oude vondsten
  // hebt gedaan (stenen, fossielen en kaartfragmenten samen). Los weet je niet waar
  // het over gaat; samen vertelt de legende waarom de oude eik zo oud is en waar de
  // bewaker van het bos vandaan komt. Dat klopt met wat het spel al laat zien.
  var LEGENDE = [
    { i: 0, titel: "Het eerste woord op de steen", bron: "in een zwerfkei aan de rand van het bos",
      tekst: "Er staat een regel gebeiteld in de oude zwerfkei: 'Toen het bos nog één was, liep hier een wachter tussen de bomen. Hij telde de dagen aan de ringen van een eik.'" },
    { i: 1, titel: "Het oude boek begint", bron: "in het oude boek op de boekenplank",
      tekst: "Het oude boek vertelt verder. De wachter plantte op de eerste dag een enkele eikel in het hart van het bos en zei: 'Zolang deze staat, waak ik.'" },
    { i: 2, titel: "De platte steen bij de eik", bron: "op een platte steen bij de oude eik",
      tekst: "Op een platte steen bij de oude eik staat: 'De eik groeide met de wachter mee. Elke rimpel in zijn bast is een jaar van waken.' Zo werd de eik ouder dan alle andere bomen bij elkaar." },
    { i: 3, titel: "De kantlijn", bron: "in de kantlijn van het oude boek",
      tekst: "In de kantlijn staat een tweede handschrift: 'De eik houdt de belofte. Wie de belofte breekt, verliest het hart van het bos.' Niemand weet wie dit schreef, en dat is misschien maar goed ook." },
    { i: 4, titel: "De steen diep in het bos", bron: "op een steen diep in het bos",
      tekst: "Dieper in het bos ligt een steen met een ruwe tekening: mannen met bijlen, en bomen die vallen. 'Het bos werd kleiner,' staat eronder, 'stukje bij stukje, tot alleen het hart nog overbleef.'" },
    { i: 5, titel: "Achterin het boek", bron: "achterin het oude boek",
      tekst: "Achterin het boek staat, in haastig schrift: 'De wachters werden met het bos minder. Wie overbleef, bleef alleen achter met het laatste stuk dat hem restte.'" },
    { i: 6, titel: "Het laatste briefje", bron: "in de holte van de oude eik",
      tekst: "In de holte van de oude eik zit een laatste, vergeeld briefje: 'Ik waak nog. Wie mij 's nachts alleen door het bos ziet gaan, noemt mij een wolf. Maar ik ben de wachter die nooit wegging. — De laatste.' Zo is de eik zo oud, en daarom doet de wolf wat hij doet: hij bewaakt wat er nog is." }
  ];
  // Hoeveel oude vondsten een stukje vraagt. Het eerste vind je meteen (de zwerfkei
  // ligt op je pad); de rest komt vrij naarmate je meer opgraaft.
  var LEGENDE_DREMPELS = [0, 2, 5, 9, 14, 20, 27];
  var S_LEGENDE = "tammi.legende";
  function legendeLengte() { return LEGENDE.length; }
  // De oude vondsten samen: stenen, fossielen en kaartfragmenten. De stand mag ze
  // aanleveren (dan rekenen de proeven ermee); anders tellen we ze uit de opslag.
  function legendeVondsten(stand) {
    var st = stand || {};
    var stenenN = (st.stenen != null) ? (st.stenen | 0) : stenen().length;
    var fossN = (st.fossielen != null) ? (st.fossielen | 0) : fossielSoorten();
    var kaartN = (st.kaartfragmenten != null) ? (st.kaartfragmenten | 0) : kaartfragmenten().length;
    return stenenN + fossN + kaartN;
  }
  function legendeStukOpen(i, stand) {
    i = i | 0;
    if (i < 0 || i >= LEGENDE.length) return false;
    return legendeVondsten(stand) >= LEGENDE_DREMPELS[i];
  }
  function legendeGelezen() {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_LEGENDE) || "[]");
      if (Object.prototype.toString.call(lijst) !== "[object Array]") return [];
      return lijst.filter(function (n) { return (n | 0) >= 0 && (n | 0) < LEGENDE.length; });
    } catch (e) { return []; }
  }
  function markeerLegendeGelezen(i) {
    i = i | 0;
    if (i < 0 || i >= LEGENDE.length) return false;
    try {
      var lijst = legendeGelezen();
      if (lijst.indexOf(i) < 0) { lijst.push(i); localStorage.setItem(S_LEGENDE, JSON.stringify(lijst)); }
      return true;
    } catch (e) { return false; }
  }
  // Pas als je de zeven stukjes samen hebt, snap je waar de legende over gaat.
  function legendeCompleet() { return legendeGelezen().length >= LEGENDE.length; }
  function legendeStukken(stand) {
    var g = legendeGelezen();
    return LEGENDE.map(function (s, i) {
      return { i: i, titel: s.titel, bron: s.bron, tekst: s.tekst,
        open: legendeStukOpen(i, stand), gelezen: g.indexOf(i) >= 0,
        eis: "nog " + Math.max(0, LEGENDE_DREMPELS[i] - legendeVondsten(stand)) + " oude vondsten" };
    });
  }

  // ---------------------------------------------------------------- 7. een verhaal dat je pas snapt als je alles vindt
  // "Het diepe verhaal": zes bladzijden over de oudste tijd van het bos. De laatste
  // bladzijde is pas leesbaar als je álle fossielen hebt gevonden (acht). Op die
  // bladzijde valt alles op zijn plek: het verklaart de donkere diepte die je al
  // tegenkwam, waar schatten dubbel zoveel waard zijn.
  var DIEPTE_VERHAAL = [
    { i: 0, titel: "De donkere diepte", tekst: "In het diepste deel van het bos is het altijd donker, zelfs op klaarlichte dag. Tammi vroeg zich altijd af waarom." },
    { i: 1, titel: "Oudere aarde", tekst: "Onder de dikke bomen ligt de oudste aarde van het bos. Wie er graaft, vindt geen wortels maar schelpen en stenen uit een tijd dat hier nog zee was." },
    { i: 2, titel: "De zee trok weg", tekst: "De zee trok zich terug en liet het land achter. Bomen kwamen, vielen, en werden bedekt. Laag op laag op laag, jaar na jaar." },
    { i: 3, titel: "Versteend", tekst: "Wat in de aarde bleef, versteende tot steen. Een ammoniet, een tand, een blad: de fossielen die je opgroef zijn de bewijsstukken van die diepe tijd." },
    { i: 4, titel: "Daarom is het er donker", tekst: "Daarom is het er zo donker: de oudste bomen van het bos staan er, en onder hen rust de oudste bodem. Geen plek in het bos bewaart zoveel als deze." },
    { i: 5, titel: "De laatste bladzijde", slot: true,
      tekst: "Nu je alles vond, valt het op zijn plek. De donkere diepte is geen schuilplaats voor het kwaad; het is het hart van het bos, waar elke schat dubbel zoveel waard is omdat de tijd er langer aan werkte. Wie alles vindt, begrijpt dat het bos niet eng is — het is alleen heel oud." }
  ];
  var DIEPTE_EIS = FOSSIELEN.length;   // acht fossielen
  var S_DIEPTE = "tammi.diepteverhaal";
  function diepteLengte() { return DIEPTE_VERHAAL.length; }
  // Hoeveel fossielen je al hebt (de stand mag het aanleveren).
  function diepteFossielen(stand) {
    var st = stand || {};
    if (st.fossielen != null) return st.fossielen | 0;
    return fossielSoorten();
  }
  function diepteOpen(stand) { return diepteFossielen(stand) >= DIEPTE_EIS; }
  function diepteBladOpen(i, stand) {
    i = i | 0;
    if (i < 0 || i >= DIEPTE_VERHAAL.length) return false;
    return i < DIEPTE_VERHAAL.length - 1 || diepteOpen(stand);
  }
  // Eerlijk zeggen wat er nog mist voor de laatste bladzijde.
  function diepteOntbreekt(stand) {
    var heb = Math.min(DIEPTE_EIS, diepteFossielen(stand));
    return { nodig: DIEPTE_EIS, heb: heb, mist: Math.max(0, DIEPTE_EIS - heb),
      tekst: diepteOpen(stand) ? "Alle fossielen gevonden · de laatste bladzijde is open"
        : "Laatste bladzijde: nog " + (DIEPTE_EIS - heb) + " van " + DIEPTE_EIS + " fossielen" };
  }
  function diepteGelezen() {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_DIEPTE) || "[]");
      if (Object.prototype.toString.call(lijst) !== "[object Array]") return [];
      return lijst.filter(function (n) { return (n | 0) >= 0 && (n | 0) < DIEPTE_VERHAAL.length; });
    } catch (e) { return []; }
  }
  function markeerDiepteGelezen(i) {
    i = i | 0;
    if (i < 0 || i >= DIEPTE_VERHAAL.length) return false;
    try {
      var lijst = diepteGelezen();
      if (lijst.indexOf(i) < 0) { lijst.push(i); localStorage.setItem(S_DIEPTE, JSON.stringify(lijst)); }
      return true;
    } catch (e) { return false; }
  }
  function diepteBladen(stand) {
    var g = diepteGelezen();
    var mist = Math.max(0, DIEPTE_EIS - diepteFossielen(stand));
    return DIEPTE_VERHAAL.map(function (s, i) {
      return { i: i, titel: s.titel, tekst: s.tekst, slot: !!s.slot,
        open: diepteBladOpen(i, stand), gelezen: g.indexOf(i) >= 0,
        eis: (s.slot && mist > 0) ? "nog " + mist + " fossielen" : "" };
    });
  }

  // ---------------------------------------------------------------- 8. een dier dat je opvoedt
  // Je vindt bij de beek een jong hondje en geeft het een eigen naam. Het groeit in
  // vier stappen naarmate je missies speelt; in elke stap ziet het er anders uit en
  // reageert het anders. Als het volwassen is, loopt het met je mee door het bos.
  // De naam die je geeft komt terug in de woorden van de personages.
  var HUISDIER_STAPPEN = [
    { naam: "pup", titel: "Pup", reactie: "speels",
      zin: "Je hondje springt om je heen en kwispelt met zijn hele lijf. Alles is spel." },
    { naam: "halfwas", titel: "Halfwas", reactie: "leergierig",
      zin: "Je hond leert elke dag bij: hij snuffelt, kijkt en doet je stap voor stap na." },
    { naam: "bijna", titel: "Bijna volwassen", reactie: "rustiger",
      zin: "Je hond is bijna volwassen. Hij loopt rustig naast je en wacht als jij wacht." },
    { naam: "volwassen", titel: "Volwassen", reactie: "trouw",
      zin: "Je hond is volwassen. Hij loopt overal met je mee door het bos en waakt bij je hut." }
  ];
  // Missies die je sinds de adoptie speelde, per groeistap. De pup groeit meteen,
  // daarna telkens na een flink stuk spelen.
  var HUISDIER_DREMPELS = [0, 15, 40, 80];
  var HUISDIER_NAAM_MAX = 12;
  var S_HUISDIER = "tammi.huisdier";
  function huisdier() {
    try {
      var d = JSON.parse(localStorage.getItem(S_HUISDIER) || "null");
      if (!d || typeof d !== "object" || typeof d.naam !== "string") return null;
      return { naam: String(d.naam).trim().slice(0, HUISDIER_NAAM_MAX) || "Vriend", sinds: d.sinds | 0 };
    } catch (e) { return null; }
  }
  function huisdierAanwezig() { return !!huisdier(); }
  function huisdierNaam() { var h = huisdier(); return h ? h.naam : ""; }
  // Adopteren: geef het dier een naam en onthoud bij welke missiestand je het vond.
  function adopteerDier(naam, missies) {
    var nm = String(naam == null ? "" : naam).trim().slice(0, HUISDIER_NAAM_MAX);
    if (!nm) return false;
    try {
      localStorage.setItem(S_HUISDIER, JSON.stringify({ naam: nm, sinds: missies | 0 }));
      return true;
    } catch (e) { return false; }
  }
  function huisdierStap(stand) {
    var h = huisdier();
    if (!h) return -1;
    var st = stand || {};
    var mis = (st.missies != null) ? (st.missies | 0) : h.sinds;
    var gegroeid = Math.max(0, mis - h.sinds);
    var k = 0;
    for (var i = 0; i < HUISDIER_DREMPELS.length; i++) if (gegroeid >= HUISDIER_DREMPELS[i]) k = i;
    return k;
  }
  function huisdierStapInfo(stap) {
    var s = HUISDIER_STAPPEN[stap | 0];
    return s || HUISDIER_STAPPEN[0];
  }
  function huisdierReactie(stap) { return huisdierStapInfo(stap).reactie; }
  // Hoeveel missies nog tot de volgende groeistap (0 als het dier volwassen is).
  function huisdierTotVolgende(stand) {
    var h = huisdier();
    if (!h) return 0;
    var st = stand || {};
    var mis = (st.missies != null) ? (st.missies | 0) : h.sinds;
    var gegroeid = Math.max(0, mis - h.sinds);
    for (var i = 0; i < HUISDIER_DREMPELS.length; i++) if (gegroeid < HUISDIER_DREMPELS[i]) return HUISDIER_DREMPELS[i] - gegroeid;
    return 0;
  }
  function huisdierVolwassen(stand) { return huisdierStap(stand) >= HUISDIER_STAPPEN.length - 1; }
  // De naam van je dier in de mond van een personage.
  function huisdierGezinZin(naam) {
    var nm = naam || huisdierNaam() || "je hond";
    return "Sven zegt: 'Wat is " + nm + " al gegroeid! Hij loopt nu echt met je mee, hè?'";
  }

  // ---------------------------------------------------------------- 9. een verhaal dat terugkomt in een volgend seizoen
  // Elk seizoen kun je één keuze maken. Die keuze wordt bewaard mét het jaar erbij.
  // Als hetzelfde seizoen in een nieuw jaar begint, komt het gevolg van toen terug.
  var SEIZOEN_KEUZES = {
    lente: { vraag: "Het is lente. Waar besteed je je tijd aan?",
      opties: [
        { sleutel: "zaai", label: "zaai wat eikels uit",
          gevolg: "Omdat je vorige lente eikels hebt gezaaid, staan er dit voorjaar jonge boompjes langs het pad." },
        { sleutel: "laat", label: "laat de natuur haar gang gaan",
          gevolg: "Omdat je vorige lente niets zaadde, groeit alles nog precies zoals het zelf wil." }
      ] },
    zomer: { vraag: "Het is volle zomer. Wat doe je?",
      opties: [
        { sleutel: "help", label: "help de dieren aan water",
          gevolg: "Omdat je vorige zomer water naar de dieren droeg, zie je dit jaar meer vogels en vlinders bij de plas." },
        { sleutel: "rust", label: "laat het bos met rust",
          gevolg: "Omdat je vorige zomer rustig bleef, is het bos dit jaar dichter en voller dan ooit." }
      ] },
    herfst: { vraag: "Het is herfst. Wat doe je met de eikels?",
      opties: [
        { sleutel: "zaai", label: "laat de eikels liggen",
          gevolg: "Omdat je vorige herfst de eikels liet liggen, staat er dit najaar een jonge eik bij de beek." },
        { sleutel: "raap", label: "raap de eikels op",
          gevolg: "Omdat je vorige herfst alles weghaalde, is de bosbodem dit jaar opgeruimd en kaal." }
      ] },
    winter: { vraag: "Het is winter. Wat doe je?",
      opties: [
        { sleutel: "voer", label: "leg voer neer voor de vogels",
          gevolg: "Omdat je vorige winter voer neerlegde, blijven er dit jaar meer roodborstjes in het bos." },
        { sleutel: "stil", label: "laat de winter stil zijn gang gaan",
          gevolg: "Omdat je vorige winter stil bleef, slaapt het bos dit jaar ongestoord verder." }
      ] }
  };
  var S_SEIZOENGEVOLG = "tammi.seizoengevolgen";
  function jaarVan(nu) { return new Date(nu == null ? Date.now() : nu).getFullYear(); }
  function seizoenKeuze(seizoen) { return SEIZOEN_KEUZES[seizoen] || null; }
  function seizoengevolgenSt() {
    try {
      var lijst = JSON.parse(localStorage.getItem(S_SEIZOENGEVOLG) || "[]");
      if (Object.prototype.toString.call(lijst) !== "[object Array]") return [];
      return lijst.filter(function (d) { return d && typeof d.seizoen === "string" && typeof d.keuze === "string"; });
    } catch (e) { return []; }
  }
  // Bewaar de keuze van dit seizoen in dit jaar (één keuze per seizoen per jaar).
  function bewaarSeizoensKeuze(seizoen, sleutel, jaar) {
    if (!SEIZOEN_KEUZES[seizoen]) return false;
    var kz = SEIZOEN_KEUZES[seizoen];
    var ok = false;
    for (var i = 0; i < kz.opties.length; i++) if (kz.opties[i].sleutel === sleutel) ok = true;
    if (!ok) return false;
    var jr = jaar | 0;
    try {
      var lijst = seizoengevolgenSt();
      var gevonden = false;
      for (var k = 0; k < lijst.length; k++) {
        if (lijst[k].seizoen === seizoen && (lijst[k].jaar | 0) === jr) { lijst[k].keuze = sleutel; gevonden = true; }
      }
      if (!gevonden) lijst.push({ seizoen: seizoen, jaar: jr, keuze: sleutel });
      localStorage.setItem(S_SEIZOENGEVOLG, JSON.stringify(lijst));
      return true;
    } catch (e) { return false; }
  }
  // De keuze die je dit seizoen in dit jaar al maakte (of null).
  function seizoensKeuzeGedaan(seizoen, jaar) {
    var lijst = seizoengevolgenSt();
    for (var k = 0; k < lijst.length; k++) {
      if (lijst[k].seizoen === seizoen && (lijst[k].jaar | 0) === (jaar | 0)) return lijst[k].keuze;
    }
    return null;
  }
  // Het gevolg van vorige jaren: de keuze die je in ditzelfde seizoen ooit maakte,
  // in een jaar vóór dit jaar. Het nieuwste vorige jaar wint.
  function seizoensGevolg(seizoen, jaar) {
    var lijst = seizoengevolgenSt();
    var beste = null;
    for (var k = 0; k < lijst.length; k++) {
      if (lijst[k].seizoen !== seizoen) continue;
      if ((lijst[k].jaar | 0) >= (jaar | 0)) continue;
      if (!beste || (lijst[k].jaar | 0) > (beste.jaar | 0)) beste = lijst[k];
    }
    if (!beste) return null;
    var kz = SEIZOEN_KEUZES[seizoen];
    var tekst = "";
    if (kz) for (var o = 0; o < kz.opties.length; o++) if (kz.opties[o].sleutel === beste.keuze) tekst = kz.opties[o].gevolg;
    return { seizoen: seizoen, jaar: beste.jaar | 0, keuze: beste.keuze, tekst: tekst };
  }

  // ---------------------------------------------------------------- 10. het slot dat alles samenbrengt
  // Het laatste scherm van de verhalenlijn: 'Het laatste blad'. Pas als je genoeg
  // verhalen hebt gelezen, komt het scherm vrij met de naam van de speler erin en
  // een terugblik op je keuzes. Anders zie je eerlijk wat er nog ontbreekt.
  function slotVoorwaarden(stand) {
    return [
      { id: "jaar", tekst: "het hele jaarverhaal gelezen", klaar: jaarGelezen().length >= JAARVERHAAL.length },
      { id: "wolf", tekst: "de vijf stukken over de wolf gelezen", klaar: wolfGelezen().length >= WOLF_VERHAAL.length },
      { id: "legende", tekst: "de zeven stukjes van de legende gevonden", klaar: legendeGelezen().length >= LEGENDE.length },
      { id: "keuze", tekst: "het keuzeverhaal uitgespeeld", klaar: keuzeVerhaalCompleet() },
      { id: "brieven", tekst: "alle tien brieven van de onbekende gelezen", klaar: onbekendeBrievenGelezen().length >= ONBEKENDE_BRIEVEN.length }
    ];
  }
  function slotOpen() {
    var vs = slotVoorwaarden();
    for (var i = 0; i < vs.length; i++) if (!vs[i].klaar) return false;
    return true;
  }
  function slotOntbreekt() {
    return slotVoorwaarden().filter(function (v) { return !v.klaar; });
  }
  // De terugblik op het slotscherm: de keuzes die je onderweg maakte.
  function slotTerugblik(stand) {
    var h = huisdier();
    var afloop = keuzeVerhaalCompleet() ? keuzeVerhaalAfloop().titel : null;
    var seizoenen = ["lente", "zomer", "herfst", "winter"];
    var keuzes = [];
    for (var i = 0; i < seizoenen.length; i++) {
      var kz = SEIZOEN_KEUZES[seizoenen[i]];
      var ls = seizoengevolgenSt();
      for (var k = 0; k < ls.length; k++) {
        if (ls[k].seizoen === seizoenen[i]) {
          var lab = ls[k].keuze;
          if (kz) for (var o = 0; o < kz.opties.length; o++) if (kz.opties[o].sleutel === ls[k].keuze) lab = kz.opties[o].label;
          keuzes.push({ seizoen: seizoenen[i], jaar: ls[k].jaar | 0, label: lab });
        }
      }
    }
    return {
      huisdierNaam: h ? h.naam : null,
      keuzeAfloop: afloop,
      jaarGelezen: jaarGelezen().length,
      wolfGelezen: wolfGelezen().length,
      legendeGelezen: legendeGelezen().length,
      brievenGelezen: onbekendeBrievenGelezen().length,
      seizoenskeuzes: keuzes
    };
  }

  window.TammiExtra = {
    // v5.2.0: vijf doorlopende verhaallijnen.
    JAARVERHAAL: JAARVERHAAL,
    jaarVerhaalLengte: jaarVerhaalLengte,
    jaarStukOpen: jaarStukOpen,
    jaarGelezen: jaarGelezen,
    markeerJaarGelezen: markeerJaarGelezen,
    jaarVerhaalVolledig: jaarVerhaalVolledig,
    jaarStukken: jaarStukken,
    SEIZOENSVERHALEN: SEIZOENSVERHALEN,
    seizoensverhaal: seizoensverhaal,
    seizoensverhaalLeesbaar: seizoensverhaalLeesbaar,
    seizoensStukGelezen: seizoensStukGelezen,
    markeerSeizoensStukGelezen: markeerSeizoensStukGelezen,
    seizoensverhaalGelezen: seizoensverhaalGelezen,
    WOLF_DREMPELS: WOLF_DREMPELS,
    WOLF_VERHAAL: WOLF_VERHAAL,
    wolfVerhaalLengte: wolfVerhaalLengte,
    wolfStukOpen: wolfStukOpen,
    wolfGelezen: wolfGelezen,
    markeerWolfGelezen: markeerWolfGelezen,
    wolfStukken: wolfStukken,
    KEUZEVERHAAL: KEUZEVERHAAL,
    keuzeVerhaalLengte: keuzeVerhaalLengte,
    keuzeVerhaal: keuzeVerhaal,
    zetKeuzeVerhaal: zetKeuzeVerhaal,
    keuzeVerhaalStuk: keuzeVerhaalStuk,
    keuzeWarmAantal: keuzeWarmAantal,
    keuzeVerhaalCompleet: keuzeVerhaalCompleet,
    KEUZE_AFLOPEN: KEUZE_AFLOPEN,
    keuzeVerhaalAfloop: keuzeVerhaalAfloop,
    keuzeVerhaalBoszin: keuzeVerhaalBoszin,
    ONBEKENDE_AFZENDER: ONBEKENDE_AFZENDER,
    ONBEKENDE_BRIEVEN: ONBEKENDE_BRIEVEN,
    onbekendeAfzenderBekend: onbekendeAfzenderBekend,
    onbekendeBriefOntgrendeld: onbekendeBriefOntgrendeld,
    onbekendeBrievenGelezen: onbekendeBrievenGelezen,
    markeerOnbekendeBrief: markeerOnbekendeBrief,
    onbekendeBriefLeesbaar: onbekendeBriefLeesbaar,
    onbekendeBriefVoor: onbekendeBriefVoor,
    onbekendeBriefStukken: onbekendeBriefStukken,
    dagenInHetBos: dagenInHetBos,
    // v5.3.0: de laatste vijf verhalen.
    LEGENDE: LEGENDE,
    LEGENDE_DREMPELS: LEGENDE_DREMPELS,
    legendeLengte: legendeLengte,
    legendeVondsten: legendeVondsten,
    legendeStukOpen: legendeStukOpen,
    legendeGelezen: legendeGelezen,
    markeerLegendeGelezen: markeerLegendeGelezen,
    legendeCompleet: legendeCompleet,
    legendeStukken: legendeStukken,
    DIEPTE_VERHAAL: DIEPTE_VERHAAL,
    DIEPTE_EIS: DIEPTE_EIS,
    diepteLengte: diepteLengte,
    diepteFossielen: diepteFossielen,
    diepteOpen: diepteOpen,
    diepteBladOpen: diepteBladOpen,
    diepteOntbreekt: diepteOntbreekt,
    diepteGelezen: diepteGelezen,
    markeerDiepteGelezen: markeerDiepteGelezen,
    diepteBladen: diepteBladen,
    HUISDIER_STAPPEN: HUISDIER_STAPPEN,
    HUISDIER_DREMPELS: HUISDIER_DREMPELS,
    HUISDIER_NAAM_MAX: HUISDIER_NAAM_MAX,
    huisdier: huisdier,
    huisdierAanwezig: huisdierAanwezig,
    huisdierNaam: huisdierNaam,
    adopteerDier: adopteerDier,
    huisdierStap: huisdierStap,
    huisdierStapInfo: huisdierStapInfo,
    huisdierReactie: huisdierReactie,
    huisdierTotVolgende: huisdierTotVolgende,
    huisdierVolwassen: huisdierVolwassen,
    huisdierGezinZin: huisdierGezinZin,
    SEIZOEN_KEUZES: SEIZOEN_KEUZES,
    jaarVan: jaarVan,
    seizoenKeuze: seizoenKeuze,
    seizoengevolgenSt: seizoengevolgenSt,
    bewaarSeizoensKeuze: bewaarSeizoensKeuze,
    seizoensKeuzeGedaan: seizoensKeuzeGedaan,
    seizoensGevolg: seizoensGevolg,
    slotVoorwaarden: slotVoorwaarden,
    slotOpen: slotOpen,
    slotOntbreekt: slotOntbreekt,
    slotTerugblik: slotTerugblik,
    // v4.4
    verzamelingen: verzamelingen,
    verzamelTotaal: verzamelTotaal,
    DIEREN: DIEREN,
    dieren: dieren,
    dierenGezien: dierenGezien,
    // De vijf dieren met een eigen leven (v4.5): ontmoetingen in de opslag.
    markeerDier: markeerDier,
    dierOntmoeting: dierOntmoeting,
    dierenOntmoetingen: dierenOntmoetingen,
    vosStappen: vosStappen,
    vosStapOmhoog: vosStapOmhoog,
    // De vijf natuurverschijnselen (v4.6): mos op de stenen en de nestjes.
    mosAlles: mosAlles,
    mosStapVan: mosStapVan,
    mosGroeiEen: mosGroeiEen,
    nestenAlles: nestenAlles,
    nestStapVan: nestStapVan,
    nestGroeiEen: nestGroeiEen,
    momenten: momenten,
    BRIEF_WACHT: BRIEF_WACHT,
    brieven: brieven,
    schrijfBrief: schrijfBrief,
    briefLeesbaar: briefLeesbaar,
    briefDagenTeGaan: briefDagenTeGaan,
    markeerBriefGelezen: markeerBriefGelezen,
    brievenGeschreven: brievenGeschreven,
    brievenGelezen: brievenGelezen,
    tijdlijn: tijdlijn,
    verzoekenGedaan: verzoekenGedaan,
    verzoekDatum: verzoekDatum,
    logDatum: logDatum,
    LOGBOEK_SLEUTELS: LOGBOEK_SLEUTELS,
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
    // Kaartjes bij de vondsten (v4.2)
    FOSSIEL_KAART: FOSSIEL_KAART,
    fossielKaart: fossielKaart,
    VLINDER_MAANDEN: VLINDER_MAANDEN,
    VLINDER_PERIODE: VLINDER_PERIODE,
    VLINDER_KORT: VLINDER_KORT,
    vlinderMaanden: vlinderMaanden,
    vlinderKort: vlinderKort,
    vlinderVliegt: vlinderVliegt,
    vlindersInMaand: vlindersInMaand,
    WOORD_BETEKENIS: WOORD_BETEKENIS,
    woordBetekenis: woordBetekenis,
    EIKELS: EIKELS,
    vindEikel: vindEikel,
    eikelbomen: eikelbomen,
    voegEikelBoomToe: voegEikelBoomToe,
    VEREN: VEREN,
    vindVeer: vindVeer,
    veren: veren,
    voegVeerToe: voegVeerToe,
    MUNTEN: MUNTEN,
    vindMunt: vindMunt,
    oudeMunten: oudeMunten,
    voegOudeMuntToe: voegOudeMuntToe,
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
    fossielSoorten: fossielSoorten,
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
    // Ronde 3: verhaal en beloningen
    SEIZOENEN: SEIZOENEN,
    seizoenVan: seizoenVan,
    seizoenNu: seizoenNu,
    SEIZOEN_KLEUR: SEIZOEN_KLEUR,
    SEIZOEN_ZIN: SEIZOEN_ZIN,
    // v4.9: het jaar rond — seizoensuiterlijk, het dier per seizoen en de gedichten.
    SEIZOEN_UITZICHT: SEIZOEN_UITZICHT,
    SEIZOEN_DIER: SEIZOEN_DIER,
    seizoenDier: seizoenDier,
    SEIZOEN_LICHT: SEIZOEN_LICHT,
    seizoenLicht: seizoenLicht,
    gedichtenOrde: gedichtenOrde,
    GEDICHTEN: GEDICHTEN,
    gedichtenLijst: gedichtenLijst,
    gedichtenGelezen: gedichtenGelezen,
    gedichtGelezen: gedichtGelezen,
    markeerGedichtGelezen: markeerGedichtGelezen,
    VERHALEN: VERHALEN,
    verhaalVoor: verhaalVoor,
    verhaalGezien: verhaalGezien,
    markeerVerhaalGezien: markeerVerhaalGezien,
    tweedelingVoor: tweedelingVoor,
    tweedeling: tweedeling,
    zetTweedeling: zetTweedeling,
    TWEEDELING: TWEEDELING,
    geheugenRegels: geheugenRegels,
    geheugenVos: geheugenVos,
    geheugenEekhoorn: geheugenEekhoorn,
    ontgrendelVerhaal: ontgrendelVerhaal,
    GEBOORTEDAG: GEBOORTEDAG,
    GEBOORTEDAG_CADEAU: GEBOORTEDAG_CADEAU,
    geboorteVandaag: geboorteVandaag,
    EINDE_ZINNEN: EINDE_ZINNEN,
    bosboomPunten: bosboomPunten,
    voegBosboomPunten: voegBosboomPunten,
    bosboomStadium: bosboomStadium,
    records: records,
    werkRecordsBij: werkRecordsBij,
    besteMissie: besteMissie,
    // Ronde 4: seizoenen, verzamelingen, bos-tuin en de trofeeenkast.
    maandIndex: maandIndex,
    isWinter: isWinter,
    isLente: isLente,
    isZomer: isZomer,
    isHerfst: isHerfst,
    isDecember: isDecember,
    isPaastijd: isPaastijd,
    isZomerkamp: isZomerkamp,
    isBladerjacht: isBladerjacht,
    verjaardagsmodus: verjaardagsmodus,
    eieren: eieren,
    voegEiToe: voegEiToe,
    bladeren: bladeren,
    voegBladerenToe: voegBladerenToe,
    TUIN_SOORTEN: TUIN_SOORTEN,
    TUIN_STADIA: TUIN_STADIA,
    tuin: tuin,
    plantZet: plantZet,
    tuinStap: tuinStap,
    tuinMetStadium: tuinMetStadium,
    uitgerustVandaag: uitgerustVandaag,
    markeerUitgerust: markeerUitgerust,
    trofeeLijst: trofeeLijst,
    // Ronde 6: je eigen plek (huis, vondstenkaart, boekenplank).
    HUIS_MEUBELS: HUIS_MEUBELS,
    huis: huis,
    huisBezit: huisBezit,
    zetMeubelGekocht: zetMeubelGekocht,
    lampAan: lampAan,
    zetLamp: zetLamp,
    SCHAT_SOORTEN: SCHAT_SOORTEN,
    vondsten: vondsten,
    voegVondst: voegVondst,
    vondstPlekken: vondstPlekken,
    boekenGelezen: boekenGelezen,
    markeerBoekGelezen: markeerBoekGelezen,
    boekenLijst: boekenLijst,
    // Ronde 7: stenen, sterrenbeelden en feestdagen.
    STENEN: STENEN,
    stenen: stenen,
    voegSteenToe: voegSteenToe,
    vindSteen: vindSteen,
    stenenKras: stenenKras,
    zetSteenKras: zetSteenKras,
    STERRENBEELDEN: STERRENBEELDEN,
    sterrenbeelden: sterrenbeelden,
    voegSterrenbeeldToe: voegSterrenbeeldToe,
    vindSterrenbeeld: vindSterrenbeeld,
    FEESTDAGEN: FEESTDAGEN,
    paasDatum: paasDatum,
    feestOpDag: feestOpDag,
    volgendeFeest: volgendeFeest,
    feestdagenBeleefd: feestdagenBeleefd,
    feestdagBeleefd: feestdagBeleefd,
    markeerFeestdagenBeleefd: markeerFeestdagenBeleefd,
    // Ronde 9: de personages met een eigen stem, het dagboek van de boswachter en de
    // kleine verzoeken.
    PERSONAGES: PERSONAGES,
    persoon: persoon,
    persoonZinnen: persoonZinnen,
    persoonZin: persoonZin,
    metNaam: metNaam,
    wachterLijnen: wachterLijnen,
    wachterTekst: wachterTekst,
    markeerWachter: markeerWachter,
    wachterGezien: wachterGezien,
    WACHTER_DAGBOEK: WACHTER_DAGBOEK,
    heeftKnikker: heeftKnikker,
    vindKnikker: vindKnikker,
    geplukteBessen: geplukteBessen,
    voegBesToe: voegBesToe,
    VERZOEKEN: VERZOEKEN,
    verzoekAanvaard: verzoekAanvaard,
    aanvaardVerzoek: aanvaardVerzoek,
    verzoekKlaar: verzoekKlaar,
    verzoekGedaan: verzoekGedaan,
    rondVerzoekAf: rondVerzoekAf,
    // Ronde 11: het bos dat zich herinnert (v4.3).
    bosbomen: bosbomen,
    bosboomZet: bosboomZet,
    bosbomenVoor: bosbomenVoor,
    bosboomStap: bosboomStap,
    gebruikEikel: gebruikEikel,
    plankjes: plankjes,
    plankjeGedaan: plankjeGedaan,
    plankjeZet: plankjeZet,
    MIJLPALEN: MIJLPALEN,
    nieuweMijlpalen: nieuweMijlpalen,
    routeBewaar: routeBewaar,
    routeVoor: routeVoor,
    gastenboek: gastenboek,
    gastenboekTotaal: gastenboekTotaal,
    gastenboekVandaag: gastenboekVandaag,
    gastenboekZet: gastenboekZet,
    standbeeld: standbeeld,
    standbeeldZet: standbeeldZet,
    STANDBEELD_MISSIES: STANDBEELD_MISSIES,
    dagTekst: dagTekst
  };
})();
