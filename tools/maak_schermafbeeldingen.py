#!/usr/bin/env python3
"""Schermafbeeldingen van Tammi op missie maken met een echte browser.

Start de meegeleverde Chromium (met de losse bibliotheken uit ~/.local/lib), opent
het spel op een telefoonformaat, zet het scherm klaar en legt het vast.

Gebruik:
    python3 tools/maak-schermafbeeldingen.py [url] [uitmap]

Standaard url http://127.0.0.1:8199/index.html en uitmap /tmp/tammi-beelden.
"""
import base64
import http.client
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request

sys.path.insert(0, os.path.expanduser("~/tools"))
from cdp import CDP  # noqa: E402


def chromium_pad():
    basis = os.path.expanduser("~/.hermes/tools")
    kandidaten = sorted(
        os.path.join(basis, d, "chrome-linux64", "chrome")
        for d in os.listdir(basis) if d.startswith("chromium-")
    )
    for pad in reversed(kandidaten):
        if os.path.exists(pad):
            return pad
    raise SystemExit("geen Chromium gevonden onder ~/.hermes/tools")


def nieuwe_tab(poort, url="about:blank"):
    """Een lege tab openen. Chrome 111+ eist PUT, geen GET."""
    verbinding = http.client.HTTPConnection("127.0.0.1", poort, timeout=10)
    verbinding.request("PUT", f"/json/new?{url}")
    antwoord = verbinding.getresponse()
    return json.loads(antwoord.read().decode())


# De schermen die vastgelegd worden, met dezelfde toestand als in de proeven.
SCHERMEN = [
    ("01-menu", "start", None),
    ("02-kast", "kast", None),
    ("03-statistieken", "stats", None),
    ("04-missies", "missies", None),
    ("05-gehaald", "gehaald", "gehaald"),
    ("06-verhaal", "gehaald", "verhaal"),
    ("07-brief", "gehaald", "brief"),
    ("08-keuze", "gehaald", "keuze"),
    ("09-droom", "gehaald", "droom"),
    ("10-medailles", "medailles", None),
    ("10b-medailles-blz2", "medailles", "medailles2"),
    ("10c-medailles-laatste", "medailles", "medailleslaatste"),
    ("11-trofeeen", "trofeeen", None),
    ("12-thuis", "thuis", None),
    ("12b-thuis-gevuld", "thuis", "thuisvol"),
    ("12c-thuis-ingericht", "thuis", "thuisinricht"),
    ("12e-thuis-laden", "thuis", "thuisladen"),
    ("12d-inrichten", "inrichten", "inrichtenrijk"),
    ("13-tuin", "tuin", None),
    ("14-kleurplaten", "kleurplaten", None),
    ("15-meer", "meer", None),
    ("15k-kalender", "kalender", "kalendervol"),
    ("15b-vondstenkaart", "vondstenkaart", "vondsten"),
    ("15c-vondstenkaart-leeg", "vondstenkaart", "vondstenleeg"),
    ("15d-weer", "weer", None),
    ("15e-boeken", "boeken", "boeken"),
    ("15f-boeken-lezen", "boeken", "boekenlezen"),
    ("15g-boeken-leeg", "boeken", "boekenleeg"),
    # v5.2.0: de vijf doorlopende verhaallijnen.
    ("15n-verhalen", "verhalen", None),
    ("15o-verhalen-jaar", "verhalen", "verhalenjaar"),
    ("15p-verhalen-seizoen", "verhalen", "verhalenseizoen"),
    ("15q-verhalen-wolf", "verhalen", "verhalenwolf"),
    ("15r-verhalen-keuze", "verhalen", "verhalenkeuze"),
    ("15s-verhalen-brieven", "verhalen", "verhalenbrieven"),
    ("15t-verhalen-lezen", "verhalen", "verhalenlezen"),
    # v5.3.0: de vijf nieuwe verhalen.
    ("15u-verhalen-legende", "verhalen", "verhalenlegende"),
    ("15v-verhalen-legende-lezen", "verhalen", "verhalenlegendelezen"),
    ("15w-verhalen-diepte", "verhalen", "verhalendiepte"),
    ("15x-verhalen-dier-leeg", "verhalen", "verhalendierleeg"),
    ("15y-verhalen-dier-naam", "verhalen", "verhalendiernaam"),
    ("15z-verhalen-dier-vol", "verhalen", "verhalendier"),
    ("15aa-verhalen-seizoengevolg", "verhalen", "verhalenseizoenkeuze"),
    ("15ab-verhalen-slot-dicht", "verhalen", "verhalenslotdicht"),
    ("15ac-verhalen-slot", "verhalen", "verhalenslot"),
    ("15h-intro", "intro", "intro"),
    ("15i-dagboek-geheugen", "dagboek", "dagboekgeheugen"),
    ("16-spelen", "spelen", None),
    ("16e-spelen-geheugen", "spelen", "spelengeheugen"),
    ("16a-stenen", "stenen", "stenen"),
    ("16b-stenen-kras", "stenen", "stenenkras"),
    ("16c-sterrenhemel", "sterrenhemel", "sterrenhemel"),
    ("16d-boswinkel", "boswinkel", "boswinkelrijk"),
    # Ronde 9: de personages met een stem.
    ("16f-tekstballon", "spelen", "tekstballon"),
    ("16g-bewoners", "bewoners", "bewoners"),
    ("16h-dagboek-boswachter", "boswacht", "boswacht"),
    # Ronde 10: de verzamelingen krijgen diepte (v4.2).
    ("16i-oudekaart", "oudekaart", "oudekaart"),
    ("16j-oudekaart-heel", "oudekaart", "oudekaartheel"),
    ("16k-eikels", "eikels", "eikels"),
    ("16l-veren", "veren", "veren"),
    ("16m-munten", "munten", "munten"),
    ("16n-fossielen", "fossielen", "fossielen"),
    ("16o-fossiel-kaart", "fossielen", "fossielkaart"),
    ("16p-vlinders", "vlinders", "vlinders"),
    # Als laatste: de seizoenen van de tuin (die zetten het seizoen tijdelijk vast).
    ("17-tuin-planten", "tuin", "tuinplanten"),
    ("18-tuin-lente", "tuin", "tuinlente"),
    ("19-tuin-zomer", "tuin", "tuinzomer"),
    ("20-tuin-herfst", "tuin", "tuinherfst"),
    ("21-tuin-winter", "tuin", "tuinwinter"),
    # Ronde 11: het bos dat zich herinnert (v4.3).
    ("24-herinneringen-leeg", "herinneringen", None),
    ("25-herinneringen-vol", "herinneringen", "herinneringenvol"),
    ("26-bos-boom-geplant", "spelen", "bosboomgeplant"),
    ("27-oude-eik-plankjes", "spelen", "oudeeikplankjes"),
    ("28-standbeeld", "spelen", "standbeeld"),
    ("29-hut-gastenboek", "spelen", "hutgastenboek"),
    # Ronde 12: de vijf overzichten (v4.4).
    ("40-tijdlijn-leeg", "tijdlijn", "tijdlijnleeg"),
    ("41-tijdlijn-vol", "tijdlijn", "tijdlijnvol"),
    ("42-momenten-leeg", "momenten", "momentenleeg"),
    ("43-momenten-vol", "momenten", "momentenvol"),
    ("44-dieren-leeg", "dieren", None),
    ("45-dieren-gezien", "dieren", "dierengezien"),
    ("45b-dieren-gezien2", "dieren", "dierengezien2"),
    ("46-watmist-leeg", "watmist", "watmistleeg"),
    ("47-watmist-vol", "watmist", "watmistvol"),
    ("48-brief-leeg", "brief", "briefleeg"),
    ("49-brief-vol", "brief", "briefvol"),
    ("49b-brief-lezen", "brief", "brieflees"),
    # Ronde 12: de vijf dieren met een eigen leven (v4.5).
    ("50-haas", "spelen", "haaswereld"),
    ("51-specht", "spelen", "spechtwereld"),
    ("52-vossenjong", "spelen", "voswereld"),
    ("53-reiger", "spelen", "reigerwereld"),
    ("54-eenden", "spelen", "eendenwereld"),
    ("55-dieren-vijf", "dieren", "dierenvijf"),
    ("56-dieren-vijf2", "dieren", "dierenvijf2"),
    # Helemaal als laatste: het instellingenpaneel (dat blijft anders openstaan).
    ("22-instellingen", "start", "instellingen"),
    ("23-instellingen-onder", "start", "instellingenonder"),
    # Ronde 13: de vijf natuurverschijnselen (v4.6). Helemaal als laatste, want een paar
    # zetten het seizoen of het weer tijdelijk vast.
    ("60-heksenkring", "spelen", "heksenkringwereld"),
    ("61-mossteen", "spelen", "mossteenwereld"),
    ("62-beek-nieuwe-loop", "spelen", "beekwereld"),
    ("63-nestje-lente", "spelen", "nestwereld"),
    ("64-schuilen-regen", "spelen", "schuilwereld"),
    # Ronde 14: de zes sfeerdetails (v4.7). Helemaal als laatste, want ze zetten het
    # seizoen of het uur tijdelijk vast.
    ("70-schud-water", "spelen", "schudwereld"),
    ("71-hijgen", "spelen", "hijgwereld"),
    ("72-drijfbladeren", "spelen", "drijfbladerenwereld"),
    ("73-muggen", "spelen", "muggenwereld"),
    ("74-ademwolkjes", "spelen", "ademwereld"),
    ("75-vuurgloed", "spelen", "vuurgloedwereld"),
    # Ronde 15: de zes nieuwe sfeerdetails (v4.8). Helemaal als laatste, want ze zetten
    # het seizoen of het uur tijdelijk vast.
    ("80-vlinder-neus", "spelen", "vlinderneuswereld"),
    ("81-bladregen", "spelen", "bladregenwereld"),
    ("82-moddersporen", "spelen", "modderwereld"),
    ("83-bijen", "spelen", "bijenwereld"),
    ("84-sneeuw-smelt", "spelen", "sneeuwwereld"),
    ("85-regenboog", "spelen", "regenboogwereld"),
    # Ronde 16: het jaar rond (v4.9). De gedichten staan in de bieb; de vier
    # seizoenswerelden komen HELEMAAL als laatste, want ze zetten het seizoen vast.
    ("90-bieb-gedichten", "bieb", "biebgedichten"),
    ("91-gedicht-lezen", "bieb", "gedichtlezen"),
    ("92-wereld-lente", "spelen", "wereldlente"),
    ("93-wereld-zomer", "spelen", "wereldzomer"),
    ("94-wereld-herfst", "spelen", "wereldherfst"),
    ("95-wereld-winter", "spelen", "wereldwinter"),
]

# De tuin met planten in verschillende groeistadia (voor de foto's per seizoen).
TUIN_PLANTEN = ("var E = window.TammiExtra; var D = 86400000; var N = Date.now();"
                " [['eikel',14],['bes',11],['zaadje',8],['eikel',5],['bes',3],['zaadje',1]]"
                ".forEach(function (p) { E.plantZet(p[0], N - D * p[1]); });"
                " T.stand = 'tuin';")

ZET = {
    "gehaald": "T.stand='gehaald'; T.gedaan=25; T.totaal=25; T.score=4000; T.schatten=25;",
    "verhaal": ("T.stand='gehaald'; T.verhaalWacht=[{soort:'scene', titel:'De gevallen beuk', "
                "tekst:'Een oude beuk was over het pad gevallen, omgevallen in de storm van gisteren. "
                "Tammi kroop eronderdoor om te kijken wat er lag en vond een spoor in het natte mos. "
                "Ze volgde het tot aan de rand van het bos, waar het ophield bij een oude steen.'}];"),
    "brief": ("T.stand='gehaald'; T.briefPopup={tekst:'Je hebt het bos helemaal doorzocht. "
              "Gefeliciteerd, Tammi. Het bos zal je nooit vergeten. - Het bos zelf.'};"),
    "keuze": ("T.stand='gehaald'; T.verhaalWacht=[{soort:'tweedeling', titel:'De tweedeling', "
              "vraag:'De vos biedt aan zijn geheime plekken te delen. Wat doet Tammi?', "
              "opties:[{label:'vertrouw de vos'},{label:'blijf op je hoede'}]}];"),
    "droom": ("T.stand='gehaald'; T.verhaalWacht=[{soort:'droom', titel:'Tammi\\'s droom', "
              "tekst:'In de droom gaf de maan licht en de sterren fluisterden namen van plekken die "
              "Tammi nog moest vinden.'}];"),
    "medailles2": "T.stand='medailles'; T.medaillePagina=1;",
    "medailleslaatste": "T.stand='medailles'; T.medaillePagina=99;",
    "thuisvol": ("T.stand='thuis';"
                 " var E = window.TammiExtra;"
                 " for (var i = 0; i < 8; i++) E.voegKaartfragmentToe(i);"
                 " ['ammoniet','belemniet','haaientand','trilobiet'].forEach(function (n) { E.voegFossielToe(n); });"
                 " ['citroenvlinder','dagpauwoog','atalanta','kleine vos','koolwitje'].forEach(function (n) { E.voegVlinderToe(n); });"
                 " for (var w = 0; w < 11; w++) E.voegWoordstempelToe(w);"),
    "thuisinricht": ("T.stand='thuis'; var E = window.TammiExtra;"
                 " ['raam','kachel','lamp','poef','deurmat','prikbord'].forEach(function (n) { E.zetMeubelGekocht(n); });"
                 " E.zetLamp(true);"
                 " for (var i = 0; i < 9; i++) E.voegKaartfragmentToe(i);"
                 " ['ammoniet','belemniet','haaientand','trilobiet'].forEach(function (n) { E.voegFossielToe(n); });"
                 " ['citroenvlinder','dagpauwoog','atalanta'].forEach(function (n) { E.voegVlinderToe(n); });"
                 " for (var w = 0; w < 13; w++) E.voegWoordstempelToe(w);"),
    "inrichtenrijk": ("try { localStorage.removeItem('tammi.huis'); } catch (e) {} T.stand='inrichten'; var E = window.TammiExtra;"
                 " E.zetMeubelGekocht('raam'); E.zetMeubelGekocht('deurmat');"
                 " if (window.TammiVoortgang && window.TammiVoortgang.zetMunten) window.TammiVoortgang.zetMunten(9000);"),
    "thuisladen": ("T.stand='thuis'; var E = window.TammiExtra;"
                 " if (window.TammiVoortgang && window.TammiVoortgang.losCodes) window.TammiVoortgang.losCodes('TAMMI-STER');"
                 " ['ammoniet','belemniet','haaientand','trilobiet'].forEach(function (n) { E.voegFossielToe(n); });"
                 " ['duit','stuiver','gulden'].forEach(function (n) { E.voegOudeMuntToe(n); });"
                 " ['roodborst','gaai','uil'].forEach(function (n) { E.voegVeerToe(n); });"
                 " for (var i = 0; i < 6; i++) E.voegKaartfragmentToe(i);"
                 " T.ladenOpen = true; T.laOpen = 0;"),
    "kalendervol": ("T.stand='kalender'; var E = window.TammiExtra;"
                 " E.markeerFeestdagenBeleefd(0);"
                 " try { localStorage.setItem('tammi.feestdagen-beleefd', JSON.stringify({ 'Nieuwjaar':'01-01-2026', 'Zomerfeest':'21-06-2026' })); } catch (e) {}"),
    "oudekaart": ("T.stand='oudekaart'; var E = window.TammiExtra;"
                 " [0,1,2,3,4,10,11,12,20,21,30,40,41,42,43,44,45].forEach(function (i) { E.voegKaartfragmentToe(i); });"),
    "oudekaartheel": ("T.stand='oudekaart'; var E = window.TammiExtra;"
                 " for (var i = 0; i < 50; i++) E.voegKaartfragmentToe(i);"),
    "eikels": ("T.stand='eikels'; var E = window.TammiExtra;"
                 " ['zomereik','beuk','berk','grove den','linde','wilg'].forEach(function (n) { E.voegEikelBoomToe(n); });"),
    "veren": ("T.stand='veren'; var E = window.TammiExtra;"
                 " ['uil','roodborst','gaai','specht'].forEach(function (n) { E.voegVeerToe(n); });"),
    "munten": ("T.stand='munten'; var E = window.TammiExtra;"
                 " ['duit','stuiver','gulden','driegulden'].forEach(function (n) { E.voegOudeMuntToe(n); });"),
    "fossielen": ("T.stand='fossielen'; var E = window.TammiExtra;"
                 " ['ammoniet','belemniet','haaientand','trilobiet','barnsteen'].forEach(function (n) { E.voegFossielToe(n); });"),
    "fossielkaart": ("T.stand='fossielen'; var E = window.TammiExtra;"
                 " ['ammoniet','belemniet','haaientand'].forEach(function (n) { E.voegFossielToe(n); });"
                 " window.TammiOpname.stand().infoKaart = { titel: 'Ammoniet', tekst: E.fossielKaart('ammoniet'), soort: 'fossiel', naam: 'ammoniet', kleur: '#8a6a30' };"),
    "vlinders": ("T.stand='vlinders'; var E = window.TammiExtra;"
                 " ['citroenvlinder','dagpauwoog','atalanta','kleine vos','koolwitje'].forEach(function (n) { E.voegVlinderToe(n); });"),
    "vondsten": ("T.stand='vondstenkaart'; var E = window.TammiExtra;"
                 " [[20,30,'bot'],[22,33,'bot'],[24,31,'fossiel ammoniet'],[62,24,'bal'],[70,72,'speelgoed'],"
                 "  [68,74,'vlinder citroenvlinder'],[14,74,'bot'],[45,50,'bot'],[47,53,'bot'],[46,51,'bot']]"
                 ".forEach(function (p) { E.voegVondst(p[0], p[1], 100, 100, p[2]); });"),
    "boeken": ("T.stand='boeken'; var E = window.TammiExtra;"
                 " E.markeerVerhaalGezien('tammi.verhaal.kikkerprins', 0);"
                 " E.markeerVerhaalGezien('tammi.verhaal.kikkerprins', 1);"
                 " E.markeerVerhaalGezien('tammi.verhaal.droom', 0);"
                 " E.markeerVerhaalGezien('tammi.verhaal.pup', 0);"
                 " E.markeerVerhaalGezien('tammi.verhaal.beuk', 0);"
                 " E.markeerBriefGezien(249);"
                 " E.markeerBoekGelezen('verhaal-tammi.verhaal.kikkerprins');"
                 " E.markeerBoekGelezen('brief-249');"),
    "boekenlezen": ("T.stand='boeken'; var E = window.TammiExtra;"
                 " E.markeerVerhaalGezien('tammi.verhaal.kikkerprins', 0);"
                 " E.markeerVerhaalGezien('tammi.verhaal.kikkerprins', 1);"
                 " E.markeerVerhaalGezien('tammi.verhaal.kikkerprins', 2);"
                 " E.markeerBoekGelezen('verhaal-tammi.verhaal.kikkerprins');"
                 " T.boekOpen={boek:true, titel:'De kikkerprins', i:0, scenes:["
                 "  'Bij de oude plas zat een kikker. Elke keer als Tammi voorbij kwam, sprong hij een stukje mee. Hij leek iets te willen zeggen.',"
                 "  'De kikker zat nu elke dag op dezelfde steen. Tammi blafte vriendelijk en de kikker knikte terug. Een kikker die knikt, dat is niet gewoon.',"
                 "  'De kikker wees met zijn poot naar een eik vol mos. Daar, leek hij te zeggen. Tammi snuffelde en vond een klein gouden kroontje.']};"),
    "vondstenleeg": ("try { localStorage.removeItem('tammi.vondsten'); } catch (e) {} T.stand='vondstenkaart';"),
    "boekenleeg": ("try { localStorage.removeItem('tammi.brieven-gezien');"
                 " localStorage.removeItem('tammi.boeken-gelezen');"
                 " for (var i = localStorage.length - 1; i >= 0; i--) {"
                 "  var k = localStorage.key(i);"
                 "  if (k && k.indexOf('tammi.verhaal.') === 0) localStorage.removeItem(k);"
                 " } } catch (e) {} T.stand='boeken';"),
    # v5.2.0: de vijf doorlopende verhaallijnen.
    "verhalenjaar": ("T.stand='verhalen'; T.verhaalOpen=0; var E=window.TammiExtra;"
                 " E.markeerJaarGelezen(0); E.markeerJaarGelezen(1); E.markeerJaarGelezen(2);"),
    "verhalenseizoen": "T.stand='verhalen'; T.verhaalOpen=1;",
    "verhalenwolf": ("T.stand='verhalen'; T.verhaalOpen=2; var E=window.TammiExtra;"
                 " E.markeerWolfGelezen(0);"),
    "verhalenkeuze": ("T.stand='verhalen'; T.verhaalOpen=3; var E=window.TammiExtra;"
                 " E.zetKeuzeVerhaal(0,'deel'); E.zetKeuzeVerhaal(1,'noem');"),
    "verhalenbrieven": ("T.stand='verhalen'; T.verhaalOpen=4; var E=window.TammiExtra;"
                 " for (var i=0;i<4;i++) E.markeerOnbekendeBrief(i);"),
    "verhalenlezen": ("try { localStorage.removeItem('tammi.keuzeverhaal'); } catch (e) {} T.stand='verhalen'; T.verhaalOpen=3;"
                 " T.verhaalLees={id:'keuze', titel:'Het keuzeverhaal', i:0, scenes:[{"
                 " tekst:'Tammi hoort een zacht gejank bij de oude molen. Onder de kap zit een magere hond met hangoren; hij heeft honger en durft niet dichterbij te komen.',"
                 " vraag:'Wat doet Tammi?', opties:[{sleutel:'deel',label:'deel je eten'},{sleutel:'door',label:'loop door'}], moment:0}]};"),
    # v5.3.0: de vijf nieuwe verhalen.
    "verhalenlegende": ("try { localStorage.removeItem('tammi.legende'); } catch (e) {}"
                 " T.stand='verhalen'; T.verhaalOpen=5; var E=window.TammiExtra;"
                 " E.markeerLegendeGelezen(0); E.markeerLegendeGelezen(1);"),
    "verhalenlegendelezen": ("T.stand='verhalen'; T.verhaalOpen=5;"
                 " T.verhaalLees={id:'legende', stuk:6, titel:'Het laatste briefje', i:0, scenes:[{"
                 " tekst:'In de holte van de oude eik zit een laatste, vergeeld briefje: Ik waak nog. Wie mij s nachts alleen door het bos ziet gaan, noemt mij een wolf. Maar ik ben de wachter die nooit wegging.'}]};"),
    "verhalendiepte": ("try { localStorage.removeItem('tammi.fossielen'); } catch (e) {}"
                 " T.stand='verhalen'; T.verhaalOpen=6;"),
    "verhalendierleeg": "T.stand='verhalen'; T.verhaalOpen=7;",
    "verhalendiernaam": "T.stand='verhalen'; T.verhaalOpen=7; T.dierNaamInvoer={tekst:'Voske'};",
    "verhalendier": ("try { localStorage.removeItem('tammi.huisdier'); } catch (e) {}"
                 " var E=window.TammiExtra; E.adopteerDier('Voske', -100);"
                 " T.stand='verhalen'; T.verhaalOpen=7;"),
    "verhalenseizoenkeuze": ("var E=window.TammiExtra;"
                 " ['lente','zomer','herfst','winter'].forEach(function(s){"
                 "   E.bewaarSeizoensKeuze(s, E.SEIZOEN_KEUZES[s].opties[0].sleutel, 2020); });"
                 " T.stand='verhalen'; T.verhaalOpen=8;"),
    "verhalenslotdicht": ("try { ['tammi.jaarverhaal','tammi.wolfverhaal','tammi.legende',"
                 " 'tammi.keuzeverhaal','tammi.onbekende-brieven'].forEach(function(k){ localStorage.removeItem(k); }); } catch (e) {}"
                 " T.stand='verhalen'; T.verhaalOpen=9;"),
    "verhalenslot": ("var E=window.TammiExtra;"
                 " for (var i=0;i<12;i++) E.markeerJaarGelezen(i);"
                 " for (var i=0;i<5;i++) E.markeerWolfGelezen(i);"
                 " for (var i=0;i<7;i++) E.markeerLegendeGelezen(i);"
                 " for (var i=0;i<5;i++) E.zetKeuzeVerhaal(i, E.KEUZEVERHAAL[i].opties[0].sleutel);"
                 " for (var i=0;i<10;i++) E.markeerOnbekendeBrief(i);"
                 " E.bewaarSeizoensKeuze('herfst','zaai',2025);"
                 " E.adopteerDier('Voske', -50);"
                 " T.stand='verhalen'; T.verhaalOpen=9;"),
    # De tuin met planten in verschillende groeistadia, en per seizoen.
    "tuinplanten": TUIN_PLANTEN,
    "tuinlente": "window.TammiExtra.seizoenNu = function () { return 'lente'; }; " + TUIN_PLANTEN,
    "tuinzomer": "window.TammiExtra.seizoenNu = function () { return 'zomer'; }; " + TUIN_PLANTEN,
    "tuinherfst": "window.TammiExtra.seizoenNu = function () { return 'herfst'; }; " + TUIN_PLANTEN,
    "tuinwinter": "window.TammiExtra.seizoenNu = function () { return 'winter'; }; " + TUIN_PLANTEN,
    "kastrijk": ("T.stand='kast'; var E = window.TammiExtra;"
                 " try { localStorage.setItem('tammi.munten', '5000'); } catch (e) {}"
                 " E.plantZet && null;"),
    # Ronde 7: stenen, sterrenhemel en de boswinkel.
    "stenen": ("T.stand='stenen'; var E = window.TammiExtra;"
               " ['vuursteen','kwarts','graniet','leisteen','barnsteen'].forEach(function (n) { E.voegSteenToe(n); });"
               " E.zetSteenKras('vuursteen'); E.zetSteenKras('kwarts');"),
    "stenenkras": ("T.stand='stenen'; var E = window.TammiExtra;"
               " ['vuursteen','kwarts','graniet','leisteen','barnsteen'].forEach(function (n) { E.voegSteenToe(n); });"
               " T.steenKras='vuursteen'; T.krasStreken=[1,1];"),
    "sterrenhemel": ("T.stand='sterrenhemel'; var E = window.TammiExtra;"
               " ['Grote Beer','Orion','Cassiopeia'].forEach(function (n) { E.voegSterrenbeeldToe(n); });"),
    "boswinkelrijk": ("T.stand='boswinkel';"
               " if (window.TammiVoortgang && window.TammiVoortgang.zetMunten) window.TammiVoortgang.zetMunten(9000);"),
    # Ronde 8: de sfeer van een hoofdstuk, het geheugen van het bos.
    "intro": "T.stand='intro'; T.intro={hs:2};",
    "dagboekgeheugen": ("T.stand='dagboek'; T.dagboekTab=0; var E=window.TammiExtra;"
               " E.zetTweedeling(3,'naarHuis'); E.zetTweedeling(0,'help');"),
    "spelengeheugen": ("var E=window.TammiExtra; E.zetTweedeling(3,'naarHuis'); E.zetTweedeling(0,'help');"
               " window.TammiOpname.start(0); T.stand='spelen';"),
    # Ronde 9: de personages met een stem.
    "tekstballon": ("T.stand='spelen'; T.meeloper=null;"
               " T.bezoeker={naam:'sven', tijd:6, tekst:''};"
               " T.ballon={naam:'Sven', tekst:'Hé Tammi! Ik heb drie eikels verstopt. Vind jij ze?', tijd:6};"),
    "bewoners": ("T.stand='bewoners'; var E=window.TammiExtra;"
               " E.aanvaardVerzoek('sven-eikels'); E.voegEikelToe(); E.voegEikelToe();"
               " E.markeerWachter('eerste-schat'); E.markeerWachter('mayra');"),
    "boswacht": ("T.stand='boswacht'; var E=window.TammiExtra;"
               " ['eerste-schat','eerste-baas','mayra','sven','boris'].forEach(function(id){ E.markeerWachter(id); });"),
    # Ronde 11: het bos dat zich herinnert (v4.3).
    "herinneringenvol": ("T.stand='herinneringen'; var E=window.TammiExtra; var D=86400000; var N=Date.now();"
               " E.bosboomZet(2, 30, 55, N-3*D); E.bosboomZet(2, 62, 40, N-1*D); E.bosboomZet(9, 45, 60, N-8*D);"
               " E.plankjeZet('honderd','Tammi',N-40*D); E.plankjeZet('bazen','Tammi',N-5*D);"
               " E.gastenboekZet('Wat een mooi bos is dit!','Tammi',N-2*D);"
               " E.gastenboekZet('Ik vond een veer bij de beek.','Tom',N-1*D);"
               " E.standbeeldZet(N-1*D);"),
    "bosboomgeplant": ("var E=window.TammiExtra; var D=86400000; var N=Date.now();"
               " E.bosboomZet(0, 44, 52, N-3*D); E.bosboomZet(0, 52, 56, N-1*D); E.voegEikelToe();"
               " window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false;"
               " T.tammi.x = T.wereld.b*0.44; T.tammi.y = T.wereld.h*0.60;"),
    "oudeeikplankjes": ("var E=window.TammiExtra; var D=86400000; var N=Date.now();"
               " E.plankjeZet('honderd','Tammi',N-20*D); E.plankjeZet('bazen','Tammi',N-2*D);"
               " window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false;"
               " T.tammi.x = T.oudeEik.x + 30; T.tammi.y = T.oudeEik.y + 190;"),
    "standbeeld": ("var E=window.TammiExtra; E.standbeeldZet(Date.now()-1*86400000);"
               " window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false;"
               " T.tammi.x = T.standbeeldPlek.x; T.tammi.y = T.standbeeldPlek.y + 180;"),
    "hutgastenboek": ("var E=window.TammiExtra; var D=86400000; var N=Date.now();"
               " window.TammiOpname.start(0); E.gastenboekZet('Wat een mooi bos is dit!','Tammi',N-2*D);"
               " E.gastenboekZet('Ik vond een veer bij de beek.','Tom',N-1*D);"
               " T.stand='spelen'; T.gastenboekOpen=true;"
               " T.tammi.x = T.hut.x; T.tammi.y = T.hut.y + 120;"),
    # Ronde 12: de vijf overzichten (v4.4).
    "tijdlijnleeg": ("T.briefLees=null;"
               " ['tammi.bosbomen','tammi.plankjes','tammi.standbeeld','tammi.gastenboek',"
               "  'tammi.tuin','tammi.brieven','tammi.verzoeken','tammi.verzoek-datum',"
               "  'tammi.log.eerste-schat','tammi.log.eerste-3sterren','tammi.log.eerste-medaille',"
               "  'tammi.log.eerste-hst','tammi.log.eerste-reeks7','tammi.log.eerste-wolf','tammi.medailledatum']"
               " .forEach(function(k){ try { localStorage.removeItem(k); } catch(e){} });"
               " T.stand='tijdlijn';"),
    "momentenleeg": ("T.briefLees=null;"
               " ['tammi.log.eerste-schat','tammi.log.eerste-3sterren','tammi.log.eerste-medaille',"
               "  'tammi.log.eerste-hst','tammi.log.eerste-reeks7','tammi.records']"
               " .forEach(function(k){ try { localStorage.removeItem(k); } catch(e){} });"
               " T.stand='momenten'; T.momentPagina=0;"),
    "tijdlijnvol": ("T.briefLees=null; var E=window.TammiExtra; var D=86400000; var N=Date.now();"
               " E.logMark(E.LOGBOEK_SLEUTELS.EERSTE_SCHAT); E.logMark(E.LOGBOEK_SLEUTELS.EERSTE_3STERREN);"
               " E.logMark(E.LOGBOEK_SLEUTELS.EERSTE_MEDAILLE); E.logMark(E.LOGBOEK_SLEUTELS.EERSTE_HOOFDSTUK);"
               " E.plankjeZet('honderd','Tammi',N-40*D); E.bosboomZet(9,45,55,N-12*D);"
               " E.gastenboekZet('Wat een mooi bos is dit!','Tammi',N-3*D);"
               " E.plantZet('eikel', N-6*D); E.standbeeldZet(N-2*D);"
               " E.schrijfBrief('Lieve ik van later, het gaat goed hier.', 30, N-31*D);"
               " T.stand='tijdlijn';"),
    "momentenvol": ("T.briefLees=null; var E=window.TammiExtra; var D=86400000; var N=Date.now();"
               " E.logMark(E.LOGBOEK_SLEUTELS.EERSTE_SCHAT); E.logMark(E.LOGBOEK_SLEUTELS.EERSTE_3STERREN);"
               " E.werkRecordsBij(40, 5200, 30, 25);"
               " T.stand='momenten'; T.momentPagina=0;"),
    "dierengezien": ("T.briefLees=null; var E=window.TammiExtra;"
               " if (window.TammiVoortgang && window.TammiVoortgang.ontsluit) window.TammiVoortgang.ontsluit(300);"
               " ['citroenvlinder','dagpauwoog'].forEach(function(n){ E.voegVlinderToe(n); });"
               " T.stand='dieren'; T.dierenPagina=0;"),
    "dierengezien2": ("T.briefLees=null; T.stand='dieren'; T.dierenPagina=1;"),
    "watmistvol": ("T.briefLees=null; var E=window.TammiExtra;"
               " for (var i=0;i<11;i++) E.voegKaartfragmentToe(i);"
               " ['ammoniet','belemniet'].forEach(function(n){ E.voegFossielToe(n); });"
               " ['citroenvlinder','dagpauwoog'].forEach(function(n){ E.voegVlinderToe(n); });"
               " [0,1,2].forEach(function(i){ E.voegWoordstempelToe(i); });"
               " ['vuursteen','kwarts'].forEach(function(n){ E.voegSteenToe(n); });"
               " ['Grote Beer'].forEach(function(n){ E.voegSterrenbeeldToe(n); });"
               " ['uil','specht'].forEach(function(n){ E.voegVeerToe(n); });"
               " ['duit'].forEach(function(n){ E.voegOudeMuntToe(n); });"
               " ['zomereik'].forEach(function(n){ E.voegEikelBoomToe(n); });"
               " T.stand='watmist';"),
    "briefvol": ("var E=window.TammiExtra; var D=86400000; var N=Date.now();"
               " E.schrijfBrief('Lieve ik van later, hoop dat je veel schatten vond.', 30, N-31*D);"
               " E.schrijfBrief('En denk aan de eik bij de plas.', 30, N-5*D);"
               " T.briefLees=null; T.stand='brief';"),
    "briefleeg": ("T.briefLees=null; try { localStorage.removeItem('tammi.brieven'); } catch(e) {} T.stand='brief';"),
    "watmistleeg": ("T.briefLees=null;"
               " ['tammi.kaartfragmenten','tammi.fossielen','tammi.vlinders','tammi.woordstempels',"
               "  'tammi.stenen','tammi.sterrenbeelden','tammi.veren','tammi.oudeMunten','tammi.eikelbomen']"
               " .forEach(function(k){ try { localStorage.removeItem(k); } catch(e){} });"
               " T.stand='watmist';"),
    "brieflees": ("var E=window.TammiExtra; var D=86400000; var N=Date.now();"
               " E.schrijfBrief('Lieve ik van later, hoop dat je veel schatten vond en nog vaak lachte bij de grote eik.', 30, N-31*D);"
               " T.stand='brief'; T.briefLees=0;"),
    # Ronde 12: de vijf dieren met een eigen leven (v4.5). Tammi wordt bij het dier
    # gezet zodat het in beeld komt (de camera volgt Tammi).
    "haaswereld": ("window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false;"
               " T.tammi.x=T.haas.x-70; T.tammi.y=T.haas.y+95;"),
    "spechtwereld": ("window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false;"
               " T.specht.rust=99; T.tammi.x=T.specht.x-60; T.tammi.y=T.specht.y+120;"),
    "voswereld": ("window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false;"
               " T.tammi.x=T.wereld.b*0.5; T.tammi.y=T.wereld.h*0.5;"
               " T.vos.stap=3; T.vos.x=T.tammi.x+150; T.vos.y=T.tammi.y+30;"),
    "reigerwereld": ("window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false;"
               " T.reiger.toe=1.25; T.tammi.x=T.reiger.x-30; T.tammi.y=T.reiger.y+90;"),
    "eendenwereld": ("window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false;"
               " T.eenden.staat='steekt'; T.eenden.kop.x=(T.eenden.vanX+T.eenden.naarX)/2;"
               " for (var i=0;i<T.eenden.jongen.length;i++) T.eenden.jongen[i].x=T.eenden.kop.x-(i+1)*15;"
               " T.tammi.x=T.eenden.kop.x-130; T.tammi.y=T.eenden.pad;"),
    "dierenvijf": ("T.briefLees=null; var E=window.TammiExtra;"
               " E.markeerDier('haas','Het mosbos'); E.markeerDier('haas','Het mosbos');"
               " E.markeerDier('specht','Het mosbos'); E.markeerDier('vossenjong','Het mosbos');"
               " E.markeerDier('reiger','De beek'); E.markeerDier('eenden','Het mosbos');"
               " T.stand='dieren'; T.dierenPagina=0;"),
    "dierenvijf2": ("T.briefLees=null; T.stand='dieren'; T.dierenPagina=1;"),
    "instellingen": ("T.stand='start';"
               " try { var p=document.getElementById('inst-paneel'); if(p){ p.classList.remove('verborgen'); } } catch(e) {}"),
    "instellingenonder": ("T.stand='start';"
               " try { var p=document.getElementById('inst-paneel'); if(p){ p.classList.remove('verborgen');"
               " var k=p.querySelector('.inst-inhoud'); if(k){ k.scrollTop = k.scrollHeight; } } } catch(e) {}"),
    # Ronde 13: de vijf natuurverschijnselen (v4.6). Tammi wordt meteen in het wereldje
    # gezet (de camera volgt Tammi). De instellingenpaneel-klasse wordt teruggezet.
    "heksenkringwereld": ("try { var p=document.getElementById('inst-paneel'); if(p) p.classList.add('verborgen'); } catch(e) {}"
               " window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false;"
               " T.ondergrond='mos'; window.TammiExtra.seizoenNu=function(){return 'herfst';};"
               " var mx=T.wereld.b*0.30, my=T.wereld.h*0.38, st=42, ring=[];"
               " for (var i=0;i<8;i++){ var a=i/8*Math.PI*2; ring.push({x:mx+Math.cos(a)*st, y:my+Math.sin(a)*st*0.62, maat:0.95}); }"
               " T.heksenkring={x:mx,y:my,straal:st,paddenstoelen:ring};"
               " T.lagen.push({y:my,heksenkring:T.heksenkring}); T.lagen.sort(function(a,b){return a.y-b.y;});"
               " T.tammi.x=T.wereld.b*0.30; T.tammi.y=T.wereld.h*0.44;"),
    "mossteenwereld": ("try { var p=document.getElementById('inst-paneel'); if(p) p.classList.add('verborgen'); } catch(e) {}"
               " window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false;"
               " for (var i=0;i<T.mosStenen.length;i++) T.mosStenen[i].stap=(i===0?4:(i===1?3:2));"
               " T.tammi.x=T.mosStenen[0].x; T.tammi.y=T.mosStenen[0].y+44;"),
    "beekwereld": ("try { var p=document.getElementById('inst-paneel'); if(p) p.classList.add('verborgen'); } catch(e) {}"
               " window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false;"
               " T.beek.nieuw=true; T.tammi.x=T.wereld.b*0.27; T.tammi.y=T.wereld.h*0.60;"),
    "nestwereld": ("try { var p=document.getElementById('inst-paneel'); if(p) p.classList.add('verborgen'); } catch(e) {}"
               " window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false;"
               " window.TammiExtra.seizoenNu=function(){return 'lente';};"
               " for (var i=0;i<T.nesten.length;i++) T.nesten[i].stap=(i===0?3:2);"
               " T.tammi.x=T.wereld.b*0.30; T.tammi.y=T.wereld.h*0.46;"),
    "schuilwereld": ("try { var p=document.getElementById('inst-paneel'); if(p) p.classList.add('verborgen'); } catch(e) {}"
               " window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false; T.dagWeer='regen';"
               " var dr=[T.haas,T.specht,T.vos,T.reiger];"
               " for (var i=0;i<dr.length;i++){ var a=dr[i]; if(a){ a.x=a.schuilx; a.y=a.schuily; a.schuil=true; } }"
               " if(T.eenden){ T.eenden.kop.x=T.eenden.schuilx; T.eenden.kop.y=T.eenden.schuily; T.eenden.schuil=true;"
               "  for (var j=0;j<T.eenden.jongen.length;j++){ T.eenden.jongen[j].x=T.eenden.schuilx-(j+1)*15; T.eenden.jongen[j].y=T.eenden.schuily; } }"
               " T.sven={x:T.wereld.b*0.42,y:T.wereld.h*0.60,schuil:true};"
               " T.tammi.x=T.haas.x-20; T.tammi.y=T.haas.y+72;"),
    # Ronde 14: de zes sfeerdetails (v4.7). De omstandigheden worden echt gezet.
    "schudwereld": ("try { var p=document.getElementById('inst-paneel'); if(p) p.classList.add('verborgen'); } catch(e) {}"
               " window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false; T.eikel=null;"
               " T.schudWater=0.75; T.wasRegen=true;"
               " T.tammi.x=T.wereld.b*0.5; T.tammi.y=T.wereld.h*0.5;"
               " for (var d=0; d<18; d++){ var a=d/18*Math.PI*2;"
               "  T.waterDruppels.push({x:T.tammi.x+Math.cos(a)*8, y:T.tammi.y-44+Math.sin(a)*10,"
               "  vx:Math.cos(a)*110, vy:Math.sin(a)*80-40, r:3, leven:0.9}); }"),
    "hijgwereld": ("try { var p=document.getElementById('inst-paneel'); if(p) p.classList.add('verborgen'); } catch(e) {}"
               " window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false; T.eikel=null;"
               " T.hijg=3.0; T.tammi.x=T.wereld.b*0.5; T.tammi.y=T.wereld.h*0.55;"),
    "drijfbladerenwereld": ("try { var p=document.getElementById('inst-paneel'); if(p) p.classList.add('verborgen'); } catch(e) {}"
               " window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false; T.eikel=null;"
               " T.tammi.x=T.plas.x-60; T.tammi.y=T.plas.y+56;"),
    "muggenwereld": ("try { var p=document.getElementById('inst-paneel'); if(p) p.classList.add('verborgen'); } catch(e) {}"
               " window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false; T.eikel=null;"
               " window.TammiExtra.seizoenNu=function(){return 'zomer';}; T.uurOverride=20;"
               " window.TammiOpname.muggenStart();"
               " T.tammi.x=T.plas.x-60; T.tammi.y=T.plas.y+56;"),
    "ademwereld": ("try { var p=document.getElementById('inst-paneel'); if(p) p.classList.add('verborgen'); } catch(e) {}"
               " window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false; T.eikel=null;"
               " window.TammiExtra.seizoenNu=function(){return 'winter';};"
               " T.tammi.x=T.wereld.b*0.5; T.tammi.y=T.wereld.h*0.5;"
               " for (var q=0;q<4;q++){ T.adem.push({x:T.tammi.x+20+q*8, y:T.tammi.y-54-q*4,"
               "  vx:10, vy:-10, leven:0.9-q*0.15, maat:3+q*1}); }"),
    "vuurgloedwereld": ("try { var p=document.getElementById('inst-paneel'); if(p) p.classList.add('verborgen'); } catch(e) {}"
               " window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false; T.eikel=null;"
               " var fx=T.wereld.b*0.5, fy=T.wereld.h*0.60;"
               " T.hutvuur.x=fx; T.hutvuur.y=fy;"
               " T.tammi.x=fx; T.tammi.y=fy+84;"
               " T.lagen.sort(function(a,b){return a.y-b.y;});"),
    # Ronde 15: de zes nieuwe sfeerdetails (v4.8). De omstandigheden worden echt gezet.
    # Tammi wordt in het midden gezet (de camera volgt haar) en de details komen om
    # haar heen te staan, zodat niets buiten het scherm of onder de HUD valt.
    "vlinderneuswereld": ("try { var p=document.getElementById('inst-paneel'); if(p) p.classList.add('verborgen'); } catch(e) {}"
               " window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false; T.eikel=null;"
               " window.TammiExtra.seizoenNu=function(){return 'zomer';};"
               " T.tammi.x=T.wereld.b*0.5; T.tammi.y=T.wereld.h*0.5; T.tammi.kijk=1; T.tammi.vaart=0; T.stil=9;"
               " T.bloemen=[{x:T.tammi.x+90,y:T.tammi.y+30},{x:T.tammi.x-70,y:T.tammi.y+50}];"
               " T.vlinderNeus={kant:'neus', fase:1.2};"
               " T.lagen.sort(function(a,b){return a.y-b.y;});"),
    "bladregenwereld": ("try { var p=document.getElementById('inst-paneel'); if(p) p.classList.add('verborgen'); } catch(e) {}"
               " window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false; T.eikel=null;"
               " T.dagWeer='droog'; T.buiVoorbij=true; T.naBuiTijd=3; T.flinkeBui=false; T.regenboogGedaan=true; T.schudWater=0;"
               " T.tammi.x=T.wereld.b*0.5; T.tammi.y=T.wereld.h*0.5;"
               " for (var d=0; d<26; d++){"
               "  T.bladDruppels.push({x:T.tammi.x+(-170+Math.random()*340),"
               "   y:T.tammi.y+(-150+Math.random()*190),"
               "   vy:(120+Math.random()*90), r:(2.4+Math.random()*1.2), leven:(0.5+Math.random()*0.5)}); }"),
    "modderwereld": ("try { var p=document.getElementById('inst-paneel'); if(p) p.classList.add('verborgen'); } catch(e) {}"
               " window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false; T.eikel=null;"
               " T.dagWeer='droog'; T.natteGrond=true; T.naBuiTijd=5;"
               " T.tammi.x=T.wereld.b*0.5; T.tammi.y=T.wereld.h*0.5;"
               " T.lagen=T.lagen.filter(function(o){ return !(o.d && (o.d.t==='boom' || o.d.t==='strunk')); });"
               " for (var d=0; d<16; d++){ var t=d/15;"
               "  T.modderSporen.push({x:T.tammi.x-150+t*150, y:T.tammi.y+64+Math.sin(t*6)*14,"
               "  hoek:0.35, maat:(4.6+Math.random()*2), leven:1-0.02*d}); }"),
    "bijenwereld": ("try { var p=document.getElementById('inst-paneel'); if(p) p.classList.add('verborgen'); } catch(e) {}"
               " window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false; T.eikel=null;"
               " window.TammiExtra.seizoenNu=function(){return 'zomer';};"
               " T.tammi.x=T.wereld.b*0.5; T.tammi.y=T.wereld.h*0.5;"
               " T.bloemen=[]; for (var i=0;i<7;i++){ var a=i/7*6.2832;"
               "  T.bloemen.push({x:T.tammi.x+Math.cos(a)*120, y:T.tammi.y+Math.sin(a)*80}); }"
               " window.TammiOpname.bijenStart();"),
    "sneeuwwereld": ("try { var p=document.getElementById('inst-paneel'); if(p) p.classList.add('verborgen'); } catch(e) {}"
               " window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false; T.eikel=null;"
               " window.TammiExtra.seizoenNu=function(){return 'winter';}; T.uurOverride=14;"
               " T.dagWeer='droog'; T.sneeuwLaag=0.55;"
               " T.tammi.x=T.wereld.b*0.5; T.tammi.y=T.wereld.h*0.5;"
               " for (var d=0; d<20; d++){ T.sneeuwSmeltDruppels.push({"
               "  x:T.tammi.x+(-180+Math.random()*360),"
               "  y:T.tammi.y+(-160+Math.random()*190), vy:(90+Math.random()*70), leven:(0.5+Math.random()*0.5)}); }"
               " T.lagen.sort(function(a,b){return a.y-b.y;});"),
    "regenboogwereld": ("try { var p=document.getElementById('inst-paneel'); if(p) p.classList.add('verborgen'); } catch(e) {}"
               " window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false; T.eikel=null;"
               " T.dagWeer='droog'; T.buiVoorbij=true; T.naBuiTijd=4; T.flinkeBui=true; T.regenboogGedaan=true;"
               " T.regenboog={leven:1}; T.regenboogTijd=14;"
               " T.tammi.x=T.wereld.b*0.5; T.tammi.y=T.wereld.h*0.62;"),
    # Ronde 16: het jaar rond (v4.9).
    "biebgedichten": ("try { var p=document.getElementById('inst-paneel'); if(p) p.classList.add('verborgen'); } catch(e) {}"
               " T.stand='bieb'; T.gedichtLees=null;"
               " window.TammiExtra.markeerGedichtGelezen('herfst'); T.gedichtLees=null;"),
    "gedichtlezen": ("try { var p=document.getElementById('inst-paneel'); if(p) p.classList.add('verborgen'); } catch(e) {}"
               " T.stand='bieb'; T.gedichtLees=0;"),
    "wereldlente": ("try { var p=document.getElementById('inst-paneel'); if(p) p.classList.add('verborgen'); } catch(e) {}"
               " window.TammiExtra.seizoenNu=function(){return 'lente';};"
               " window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false; T.eikel=null;"
               " T.hooibalen=[]; T.eikelsVal=[]; T.tammi.x=T.wereld.b*0.5; T.tammi.y=T.wereld.h*0.5; T.tammi.vaart=0;"
               " T.seizoenDier={x:T.tammi.x+70, y:T.tammi.y+40, soort:'lam', naam:'Het lammetje',"
               "  zin:'Het lammetje dartelt door de wei.', fase:0.6, herkend:true, waar:'het bos'};"
               " for (var d=0; d<24; d++){ T.bloesems.push({x:T.tammi.x+(-180+Math.random()*360),"
               "  y:T.tammi.y+(-180+Math.random()*220), vy:(22+Math.random()*16), zwaai:20,"
               "  fase:Math.random()*6.28, rot:Math.random()*6.28, rotv:1.4, maat:3,"
               "  kleur:(d%2?'#ffffff':'#ffd3e2')}); }"
               " T.lagen.sort(function(a,b){return a.y-b.y;});"),
    "wereldzomer": ("try { var p=document.getElementById('inst-paneel'); if(p) p.classList.add('verborgen'); } catch(e) {}"
               " window.TammiExtra.seizoenNu=function(){return 'zomer';};"
               " window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false; T.eikel=null;"
               " T.bloesems=[]; T.eikelsVal=[]; T.tammi.x=T.wereld.b*0.5; T.tammi.y=T.wereld.h*0.5; T.tammi.vaart=0;"
               " T.hooibalen=[{x:T.tammi.x-110, y:T.tammi.y+60, maat:1.1, hoek:0.1},"
               "  {x:T.tammi.x+120, y:T.tammi.y+70, maat:1.0, hoek:-0.15}];"
               " T.seizoenDier={x:T.tammi.x+40, y:T.tammi.y-70, soort:'libelle', naam:'De libelle',"
               "  zin:'De libelle schiet over het water.', fase:0.4, herkend:true, waar:'het bos'};"
               " T.lagen.push({y:T.tammi.y+60, hooibaal:T.hooibalen[0]});"
               " T.lagen.push({y:T.tammi.y+70, hooibaal:T.hooibalen[1]});"
               " T.lagen.sort(function(a,b){return a.y-b.y;});"),
    "wereldherfst": ("try { var p=document.getElementById('inst-paneel'); if(p) p.classList.add('verborgen'); } catch(e) {}"
               " window.TammiExtra.seizoenNu=function(){return 'herfst';};"
               " window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false; T.eikel=null;"
               " T.hooibalen=[]; T.bloesems=[]; T.tammi.x=T.wereld.b*0.5; T.tammi.y=T.wereld.h*0.5; T.tammi.vaart=0;"
               " T.eikelsVal=[];"
               " T.seizoenDier={x:T.tammi.x-80, y:T.tammi.y+46, soort:'egel', naam:'De egel',"
               "  zin:'De egel prikt eikels aan zijn stekels.', fase:0.5, herkend:true, waar:'het bos'};"
               " for (var d=0; d<18; d++){ var val=(d%3!==0);"
               "  T.eikelsVal.push({x:T.tammi.x+(-170+Math.random()*340), y:T.tammi.y+(-150+Math.random()*160),"
               "  vy:(d%3===1?70:0), grond:T.tammi.y+(-150+Math.random()*160)+30, op:!val, leven:(val?1:(0.5+Math.random()*0.5)), rot:Math.random()*6.28}); }"
               " T.lagen.sort(function(a,b){return a.y-b.y;});"),
    "wereldwinter": ("try { var p=document.getElementById('inst-paneel'); if(p) p.classList.add('verborgen'); } catch(e) {}"
               " window.TammiExtra.seizoenNu=function(){return 'winter';};"
               " window.TammiOpname.start(0); T.stand='spelen'; T.gastenboekOpen=false; T.eikel=null;"
               " T.hooibalen=[]; T.bloesems=[]; T.eikelsVal=[];"
               " T.tammi.x=T.plas.x; T.tammi.y=T.plas.y; T.tammi.vaart=0;"
               " T.seizoenDier={x:T.plas.x+T.plas.r+50, y:T.plas.y+10, soort:'roodborst', naam:'Het roodborstje',"
               "  zin:'Het roodborstje houdt je gezelschap in de kou.', fase:0.5, herkend:true, waar:'het bos'};"
               " T.lagen.sort(function(a,b){return a.y-b.y;});"),
}


def main():
    url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8199/index.html"
    uitmap = sys.argv[2] if len(sys.argv) > 2 else "/tmp/tammi-beelden"
    os.makedirs(uitmap, exist_ok=True)

    chrome = chromium_pad()
    profiel = tempfile.mkdtemp(prefix="tammi-chroom-")
    omgeving = dict(os.environ)
    omgeving["LD_LIBRARY_PATH"] = ":".join([
        os.path.expanduser("~/.local/lib"),
        os.path.expanduser("~/.local/chromelibs/root/usr/lib/x86_64-linux-gnu"),
        os.path.expanduser("~/.local/chromedeps/root/usr/lib/x86_64-linux-gnu"),
        omgeving.get("LD_LIBRARY_PATH", ""),
    ])
    omgeving["FONTCONFIG_FILE"] = os.path.expanduser("~/.local/fontconfig/fonts.conf")

    proces = subprocess.Popen([
        chrome, "--headless=new", "--remote-debugging-port=0",
        f"--user-data-dir={profiel}", "--no-sandbox", "--disable-gpu",
        "--disable-dev-shm-usage", "--hide-scrollbars", "about:blank",
    ], env=omgeving, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    poortbestand = os.path.join(profiel, "DevToolsActivePort")
    for _ in range(60):
        if os.path.exists(poortbestand):
            break
        time.sleep(0.25)
    with open(poortbestand) as f:
        poort = int(f.readline().strip())
    print(f"Chromium op poort {poort}")

    tab = nieuwe_tab(poort)
    b = CDP(tab["webSocketDebuggerUrl"])
    b.call("Page.enable")
    b.call("Emulation.setDeviceMetricsOverride", width=412, height=915,
           deviceScaleFactor=2, mobile=True)
    b.call("Page.navigate", url=url)
    b.wacht(2.5)

    # Het spel blijft op het laadscherm staan tot het klaar is met laden. Een tik
    # na vijf seconden dwingt dat af (zo staat het ook in de code van het spel).
    klaar = b.js("window.TammiOpname.klaar ? window.TammiOpname.klaar() : null")
    if klaar is False:
        b.wacht(3.5)
        for _ in range(4):
            if b.js("window.TammiOpname.klaar()"):
                break
            for soort in ("mousePressed", "mouseReleased"):
                b.call("Input.dispatchMouseEvent", type=soort, x=8, y=8, button="left",
                       clickCount=1, pointerType="touch")
            b.wacht(1.0)
    print("klaar met laden:", b.js("window.TammiOpname.klaar()"))

    titel = b.js("document.title")
    doek = b.js("(() => { const c = document.querySelector('canvas');"
                " return c ? c.width + 'x' + c.height : 'geen'; })()")
    print(f"titel={titel!r} doek={doek}")
    if not b.js("typeof window.TammiOpname === 'object'"):
        raise SystemExit("het spel is niet geladen")
    print("vulling:", b.js("(() => { const c = document.querySelector('canvas');"
                           " const g = c.getContext('2d'); const d = g.getImageData(0, 0, c.width, c.height).data;"
                           " let som = 0; for (let i = 0; i < d.length; i += 4000) som += d[i] + d[i+1] + d[i+2];"
                           " return som; })()"))

    gemaakt = []
    gestart = False
    b.js("window.__fouten = []; window.addEventListener('error', e => window.__fouten.push("
         "String(e.message) + ' @' + e.lineno));")
    for naam, stand, toestand in SCHERMEN:
        # De schermen na een missie (gehaald, spelen) hebben de bosbodem nodig die
        # bij het beginnen van een missie gemaakt wordt. Zonder die bodem zou het
        # scherm leeg blijven.
        if stand in ("gehaald", "spelen") and not gestart:
            b.js("window.TammiOpname.start(0)")
            b.wacht(0.8)
            gestart = True
        zet = ZET.get(toestand or "", f"T.stand='{stand}';") if toestand else f"T.stand='{stand}';"
        b.js("window.__fouten = [];")
        b.js("(() => { const T = window.TammiOpname.stand(); T.briefPopup = null;"
             " T.verhaalWacht = null; T.reeksTrofee = 0; T.boekOpen = null; T.infoKaart = null;"
             " T.verhaalOpen = null; T.verhaalLees = null; T.verhaalScroll = 0; T.verhaalTik = null;"
             " T.dierNaamInvoer = null; " + zet + " return T.stand; })()")
        b.wacht(0.45)
        pad = os.path.join(uitmap, naam + ".png")
        b.schermafbeelding(pad)
        gemaakt.append(pad)
        fouten = b.js("JSON.stringify(window.__fouten || [])")
        vulling = b.js("(() => { const c = document.querySelector('canvas');"
                       " const g = c.getContext('2d'); const d = g.getImageData(0, 0, c.width, c.height).data;"
                       " let som = 0; for (let i = 0; i < d.length; i += 4000) som += d[i] + d[i+1] + d[i+2];"
                       " return som; })()")
        print(f"  {pad}  stand={stand} vulling={vulling} fouten={fouten}")

    b.call("Page.close")
    proces.terminate()
    proces.wait(timeout=10)
    shutil.rmtree(profiel, ignore_errors=True)
    print(f"{len(gemaakt)} schermafbeeldingen in {uitmap}")


if __name__ == "__main__":
    main()
