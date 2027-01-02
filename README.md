# Tammi op missie — Android-app

![Missies](https://img.shields.io/badge/missies-2000%20in%2050%20hoofdstukken-2f6b3a)
![Platform](https://img.shields.io/badge/platform-Android%207%2B-3ddc84)
![Internet](https://img.shields.io/badge/internet-niet%20nodig-0f9d58)
![Versie](https://img.shields.io/badge/versie-5.3.0-1b1f2a)
![Licentie](https://img.shields.io/badge/licentie-alle%20rechten%20voorbehouden-c0272d)

Het zoekspel **Tammi op missie** uit de Speelhal, als app voor op de telefoon.
Snuffel naar geursporen en graaf alle schatten op voordat de tijd om is. 2000 missies
in vijftig hoofdstukken, met sterren, munten, vachten voor Tammi, spullen voor
onderweg, een medaillemuur en een dagelijkse missie met een reeks.

![Het startscherm](docs/startscherm.png)

**De app werkt volledig zonder internet.** Er zit geen `INTERNET`-recht in het
manifest; de spellenbundel (code én de zestien beelden) zit in de APK.

## Installeren

Download `Tammi-op-missie-Android-3.4.0.apk` van de
[laatste uitgave](../../releases/latest) en open hem op de telefoon. Android
vraagt dan om "onbekende bronnen" toe te staan voor de app die hem opent — dat is
normaal voor een APK die niet uit de Play Store komt.

De app is ondertekend met de vaste sleutel (`CN=Thuis`) die al je apps gebruiken,
dus een volgende versie installeert over deze heen zonder je voortgang te wissen.

## De missies

**2000 missies in vijftig hoofdstukken van 40.** Je kiest ze in het menu: eerst het
hoofdstuk, dan de missie.

**De levels zitten op slot.** Alleen missie 1 is open; elke missie die je haalt
zet de volgende open. Op de hoofdstuktegel zie je hoeveel van de 25 je al gehaald
hebt, en in het missiescherm staat een gouden sterrenrij bij wat klaar is, een
groene rand bij wat je nu kunt spelen, en een slotje bij wat nog dicht zit. Je
voortgang, je sterren en je beste score worden bewaard, dus de app gaat verder
waar je gebleven was.

![De missies van een hoofdstuk](docs/missies.png)

**Sterren.** Elke gehaalde missie levert één tot drie sterren op, naar hoe snel je
was: drie als je ruim een derde sneller klaar was dan nodig, twee als je op schema
zat, één als je het haalde maar langzaam. Dat werkt voor alle 2000 missies hetzelfde,
dus een ster uit hoofdstuk 1 is net zoveel waard als een ster uit hoofdstuk 30.

| | missie 1 | missie 1000 | missie 2000 |
|---|---|---|---|
| wereld | 1200 × 880 | 2850 × 2110 | 3620 × 2684 |
| bomen | 13 | 43 | 57 |
| schatten | 5 | 20 | 35 |
| tijd | 85 s | 310 s | 535 s |

De eerste tien hoofdstukken (250 missies) zijn precies zoals ze in de Speelhal
staan; daarna loopt de moeilijkheid door tot missie 2000 in *De grote stilte*, de verste
rand van het bos. Vanaf missie 550 houdt de wereld zijn grootte en lopen alleen de
schatten en de tijd nog door, zodat het bos niet ondoenlijk groot wordt. Mayra loopt
vanaf missie 150 met je mee en wijst de dichtstbijzijnde schat aan.

| spelen | een late missie |
|---|---|
| ![Spelen](docs/spelen.png) | ![Missie 750](docs/missie-750.png) |

## Besturing op de telefoon

* **Sleep met je vinger** over het speelveld om te lopen.
* **SNUFFEL** (rechtsonder) om geursporen te zien — hoe warmer, hoe dichterbij.
* **GRAAF** om een schat op te graven.
* In het menu tik je een hoofdstuk aan en daarna een open missie; met "< terug"
  ga je een scherm terug.
* Met een toetsenbord: pijltjes kiezen, Enter openen of starten, Escape terug.
* **Geluid en trillen** zitten standaard aan en zijn met één knop in de kop uit te
  zetten; die keuze wordt onthouden. Elk moment heeft zijn eigen klank **en zijn
  eigen trilling**: graven is een kort tikje, een vondst twee korte tikjes, een wolf
  een diepe dreun, een gehaalde missie een oplopend roffeltje, een nieuwe medaille
  een langer ritme. Het deuntje van het hoofdstuk staat daar los van en is in het
  pauzescherm apart uit te zetten.

## Thema's en bazen

**Elk hoofdstuk heeft zijn eigen licht en weer.** Het mosbos is warm en groen, *De
nevelvlakte* hangt vol mist, *De stormvlakte* valt in de regen en *Het schemerwoud*
ligt koud in de sneeuw. De tint gaat als laag over de wereld en de stofjes in de
lucht worden dwarrelende sneeuw, vallende regen, drijvende mist of opstijgende
vuurvliegjes. Ook de menukleuren volgen het hoofdstuk.

![Het schemerwoud, met sneeuw](docs/thema.png)

**Elke vijfentwintigste missie is de baas van het hoofdstuk.** Daar zijn alle
schatten grote schatten: ze zijn bijna twee keer zo groot, gloeien goud, graven
bijna twee keer zo lang en zijn 250 punten waard in plaats van 100. In het menu
draagt de baasmissie een kroontje en een gouden rand.

![De baas van een hoofdstuk](docs/baas.png)

## Munten, vachten en spullen

Elke gehaalde missie levert **munten** op: twee per schat, tien per grote schat, vijf
voor het halen zelf en vijf extra per ster. In het menu zie je je spaargeld in de
knop **"Kast"**, en daar geef je het uit.

![Tammi's kast](docs/kast.png)

**Vachten.** Zes vachten om Tammi mee te verkleden: Wild (gratis), Goud, Sneeuw,
Schaduw, Bosgroen en Zonsondergang. De gekozen vacht wordt over het bont van Tammi
heen gelegd en is meteen te zien, ook in de missie. Elke vacht heeft een **eerlijke
eigenschap** die echt in het spel werkt en in de kast onder de naam staat: Goud geeft
5% meer munten, Sneeuw laat Tammi niet vertragen in de sneeuw, Schaduw maakt de
diep-bos-zone minder donker, Bosgroen laat planten in de tuin een dag sneller groeien,
Zonsondergang geeft 's avonds extra zicht en de Sterrenvacht laat schatten in het
donker heel zwak oplichten. De zevende — de **Sterrenvacht** — is niet te koop: die
verdien je met een reeks van zeven dagen (zie hieronder). In de kast staat dan ook
"reeks van 7 dagen" in plaats van een prijs.

**Spullen** voor onderweg, te koop per stuk en daarna per stap te **verbeteren**:

| spul | prijs | wat het doet (niveau 1 → 2 → 3) |
|---|---|---|
| Bot | 30 | +30 → +45 → +60 seconden |
| Geurkaars | 40 | schatten lichten 12 → 18 → 24 seconden op |
| Schop | 25 | graaft 2x → 2,5x → 3x zo snel |
| Regenpakje | 350 | in de regen 20% → 35% → 50% sneller |
| Zwemvest | 400 | geen last van zwaar terrein (en daar steeds sneller) |
| Sneeuwtasje | 300 | in de sneeuw meer sporen en schatten eerder gevonden |
| Spoorhond | 800 | de geur reikt 40% → 55% → 70% verder |
| Zaklamp | 500 | het licht is 20% → 30% → 40% groter |

Elk spul heeft drie niveaus. Een stap kost 60% van de aankoopprijs en maakt het effect
echt sterker. Tik een spul in de kast aan om het te kopen of te verbeteren; het niveau
wordt bewaard in `tammi.spulniveau` en staat in de kast ("niveau 2 van 3").

De eerste drie gebruik je met een tik; de uitrusting onderaan werkt vanzelf zolang
je hem in je zak hebt.

Wat je in je zak hebt verschijnt tijdens een missie als ronde knoppen linksonder
(met 1, 2 en 3 op een toetsenbord). Tik ze aan als je ze nodig hebt.

![Spullen in een missie](docs/spullen.png)

**De boswachterspet.** Voor 600 munten krijgt Tammi een groene pet op haar kop,
naast de vachten in de kast.

## Verzamelen en kaarten

Negen verzamelingen om naar te speuren. Ze staan op het startscherm in de
secundaire balk (Kaart, Sterren, Agenda, Bieb) en in het statistiekenscherm
(Schattenboek, Fossielen, Vlinders).

| verzameling | waar vind je het | wat je ziet |
|---|---|---|
| Kaartfragmenten | elke 20e missie | 50 perkamentstukjes op de kaart van het bos |
| Geheime munten | zeldzaam in de wereld (~1 op 12) | +25 munten en een teller in de statistieken |
| Mysterieuze eikels | zeldzaam in de wereld (~1 op 15) | een bosfeitje plus één ster |
| Woordstempels | elke 25e missie | 40 boswoorden op het derde dagboekblad |
| Fossielen | bij het graven van een schat (~1 op 10) | acht soorten in het fossielenalbum |
| Vlinders | zeldzaam in een missie (~1 op 8) | acht soorten om te vangen |
| Notities | na elke 80 gehaalde missies | briefjes op ruitjespapier in het dagboek |
| Bosboeken | elk weetje dat je een keer zag | boeken op een plank in de bibliotheek |
| Sterrenkaart | je sterren per hoofdstuk | 50 vakjes in een kleurverloop |

De **Sterrenkaart** toont je sterren per hoofdstuk. Tijdens een missie opent de
**kaart**-knop rechtsboven een vergrote kaart van de wereld met alle schatten als
stipjes en Tammi als pijltje. Op de **kaart-agenda** zie je per dag van de week
welke dagmissie er is.

## Pauzeren, bewaren en de dagelijkse missie

**Pauze.** In de kop van de app zit een knop **Pauze**. De klok staat dan stil en je
kunt rustig even wegkijken. Ga je met de app naar de achtergrond (ander scherm, of de
telefoon gaat op slot), dan pauzeert hij vanzelf — je verliest dus nooit tijd omdat
je even iets anders deed.

![Gepauzeerd](docs/pauze.png)

**Verdergaan waar je bleef.** Terwijl je speelt wordt je missie elke twee seconden
vastgelegd: welke missie, hoeveel tijd je nog hebt, je score en welke schatten je al
opgroef. Sluit je de app midden in een missie, dan staat er bij het opstarten
**"Doorgaan: missie N"** op het startscherm in plaats van "Verder". De volgende keer
dat je gewoon verder speelt, begint de missie wel weer vers.

**De dagelijkse missie.** Elke dag is er één missie die je al gehaald hebt, met
**dubbele munten**. De knop **Dag** is goud zolang je hem die dag nog niet gedaan
hebt, en toont daarna een vinkje. Welke missie het is hangt alleen van de datum af,
dus hij is voor iedereen dezelfde en precies na te rekenen. Hij staat nooit boven je
eigen voortgang, dus je slaat nooit een level over.

## De dagelijkse reeks en de medaillemuur

**De reeks.** Speel je de dagmissie elke dag, dan loopt er een **reeks** mee. Op het
startscherm staat hij in de kop ("reeks 5/7") en op de Dag-knop ("Dag · 5"). Bij
**zeven dagen achter elkaar** verdien je de **Sterrenvacht**. Sla je een dag over,
dan begint de reeks weer bij één. Hij is met gewone proeven na te rekenen: dezelfde
dag nog een keer spelen verlengt niets, de dag erna loopt hij door, en één dag
missen breekt hem.

**De medaillemuur.** Achter de medailleknop rechtsboven zit een muur met zeventien
**medailles**, elk met een eigen grens: het aantal missies, opgegraven schatten,
sterren, drie-sterrenmissies, verslagen bazen, munten, je beste score, de reeks, het
aantal dagmissies, je vachten — en uiteindelijk elke missie van het bos. Gehaald is
goud, nog niet gehaald is grauw. Bij elke gehaalde medaille staat klein de **datum**
waarop je hem haalde (medailles van vóór deze versie zeggen eerlijk "eerder"). Je
krijgt er een klank en een melding bij, en op het
scherm na een gehaalde missie staat wat er die keer bijzonders gebeurde (een nieuw
record, de reeks, een medaille). Met de knop **"sterren zoeken"** spring je meteen
naar de missie met de minste sterren, zodat je die derde ster kunt gaan halen.

![De medaillemuur](docs/medailles.png)

## Geluid per hoofdstuk, en het scherm blijft aan

**Elk hoofdstuk heeft zijn eigen deuntje.** Vijf noten uit een pentatonische ladder
— die klinkt nooit vals, ook niet als hij eindeloos rondloopt. De grondtoon stijgt
per vijf hoofdstukken en de klankkleur wisselt mee, zodat het mosbos anders klinkt
dan het moeras of de rotsen. Er zit geen enkel geluidsbestand in de app: alles wordt
door de browser zelf gemaakt, dus de app blijft volledig offline. Het deuntje speelt
alleen tijdens een missie en is in het pauzescherm met één knop uit te zetten.

**Het scherm blijft aan tijdens een missie.** Een missie duurt minuten en je telefoon
hoort niet midden in het graven in slaap te vallen. Zodra een missie begint vraagt de
app Android het scherm aan te houden, en zodra hij klaar of afgelopen is mag het weer
uit. Ga je met de app naar de achtergrond, dan gaat het scherm gewoon uit.

## Voortgang

De regels staan in `voortgang.js` en zijn met gewone proeven na te rekenen, zonder
browser of telefoon:

* missie 1 is altijd open;
* daarna is precies één missie verder open dan de laatste die je haalde;
* het hoogste gehaalde cijfer gaat nooit omlaag;
* de voortgang staat in de opslag van de app (`tammi.hoogste-missie`), niet in het
  spel zelf — het spel vraagt het alleen op.

Op de spelpagina van de Speelhal is er geen voortgangsscherm, dus daar staat alles
open, precies zoals het daar altijd was.

## Voor de telefoon

* **Scherp beeld**: het spel tekent op de pixeldichtheid van het scherm (tot 2×),
  in plaats van op een vaste maat die op een telefoon zacht en wazig wordt.
* **Slanke kop**: op een smal scherm verdwijnen de uitleg en het tijdsvakje, zodat
  het speelveld het hele scherm vult (kop 139 px in plaats van 213 px).
* **Duimknoppen**: SNUFFEL en GRAAF zijn op een aanraakscherm groot genoeg voor een
  duim en staan in een zachte donkere voet onderaan. De hint "Sleep om te lopen"
  staat ernaast in plaats van eronder, zodat niets over elkaar heen valt.
* **Portret**: het spel staat vast in portret. In landschap paste het startscherm
  niet, doordat het spel met een minimumdoekhoogte van 360 px rekent en de kop de
  rest van het scherm opeiste.

## Wat er bewust niet in zit: zelf bijwerken

Het idee "de app haalt zelf een nieuwe versie op" zit er **niet** in, en dat is een
keuze. Zo'n knop vraagt twee dingen die het spel nu juist niet heeft: het
`INTERNET`-recht om de nieuwe APK op te halen, en het recht om apps te installeren.
Daarmee vervalt de belofte bovenaan dit bestand dat de app helemaal niets met
internet doet — en die belofte is meer waard dan een knop die je één keer per versie
gebruikt. Een nieuwe versie erop zetten blijft gewoon: de APK openen, Android
bevestigt, klaar. De app installeert over de oude heen, dus je voortgang blijft.

Wil je het tóch, dan is dat een kleine uitbreiding (het recht erbij, een controle op
de nieuwste uitgave, en de APK downloaden en aan Android aanbieden) — maar dan lever
je wel "geen internet" in.

## Zelf bouwen

Nodig: JDK 17, Android SDK (platform 35, build-tools 35.0.0) en Node 22 voor de
proeven. De webversie staat in de hoofdmap en wordt in de bundel gezet:

```sh
bash scripts/bundel-assets.sh          # zet de pagina in app/src/main/assets/
node --test tests/missies.test.js      # proeven op de missietabel
python3 tools/zelfcontrole.py          # alle controles, en bewijs dat ze kúnnen falen
gradle :app:assembleDebug
```

De pijplijn (`.github/workflows/android-apk.yml`) doet hetzelfde op GitHub: eerst
de zelfcontrole, dan de ondertekende APK naar de uitgave, en daarna een rooktest
op een echte emulator die foto's maakt en het logboek op een crash natrekt.

## Wat de pijplijn aantoont

* de missietabel heeft 2000 missies in 50 hoofdstukken, de moeilijkheid loopt
  alleen maar op, en **elke missie is binnen de tijd uit te spelen** (op basis van
  loopsnelheid, graaftijd en de gemiddelde afstand tussen twee punten);
* de slotregels: alleen missie 1 open, precies één verder na een gehaalde missie,
  nooit achteruit, en onzin (een negatief of geen getal) valt dicht;
* de sterren: voor elke van de 2000 missies is de par-tijd haalbaar binnen de klok,
  drie sterren zijn overal te halen, en meer tijd over kan nooit minder sterren
  geven;
* geluid: elke klank die het spel vraagt bestaat in `geluid.js`, heeft een
  trilpatroon, en er staat geen klank in de tabel die niemand gebruikt;
* de thema's: precies één per hoofdstuk, met een geldige tint, kleur en een bekend
  weer, en alle vijf de weersoorten komen echt voor;
* de bazen: precies dertig (elke vijfentwintigste missie), zwaarder dan de missie
  ervoor, en binnen de tijd te halen met drie sterren;
* de dagelijkse missie: dezelfde dag geeft dezelfde missie, hij valt altijd binnen
  wat je al gehaald hebt (dus nooit voorbij je eigen voortgang), hij wisselt echt
  van dag tot dag, en de verdubbeling geldt maar één keer per dag;
* bewaren en pauzeren: het spel kan een missie vastleggen en hervatten, een nieuwe
  missie wist het oude werk, en op de achtergrond gaat het spel vanzelf op pauze;
* de kast: oplopende prijzen, de eerste vacht gratis, geldige kleuren, en munten die
  eerlijk binnenkomen (een baas met grote schatten levert ruim twee keer zoveel op);
* het spel gebruikt de kast en de spullen echt, maar blijft zelf vrij van opslag —
  dat doet de schil;
* het spel gebruikt geen `localStorage`, `fetch` of `alert` — de schil eromheen
  wel, en dat mag;
* de pagina laadt zijn onderdelen in de juiste volgorde en de bundel is compleet;
* de APK is een geldig pakket, is ondertekend met `CN=Thuis`, en bevat
  `assets/index.html`, `assets/spel.js`, `assets/beelden.js` en de nieuwste
  spelcode (`AANTAL_MISSIES = 2000`);
* op de emulator meldt de app zelf `TAMMI_KLAAR missies=2000 beelden=19`, begint
  missie 3 en missie 2000 echt, en staat er geen crash in het logboek.

**Op een missiescherm zie je wat er nog te halen valt.** Boven de tegels staat
hoeveel missies van dat hoofdstuk gehaald zijn en **hoeveel sterren er nog in zitten**
("nog 27 sterren"), en met **"< vorige"** en **"volgende >"** blader je meteen door
naar een ander hoofdstuk — je hoeft niet eerst helemaal terug naar het begin.

## De beelden

De zestien sprites komen uit een beeldmodel en zijn daarna vrijgemaakt van hun
achtergrond, verkleind en als WebP in de bundel gezet (één `beelden.js`, geen losse
bestanden). Die bewerking had één lelijke fout: langs de randen bleef een **roze
gloed** staan, en onder de stenen liep zelfs een **paarse strook** mee — precies te
zien op een telefoon. De generator haalt die gloed er nu uit (het overschot aan rood
en blauw boven groen gaat eraf), vult de doorzichtige rand met de kleur van het
onderwerp zelf zodat het verkleinen niets roze meer kan mengen, en zet de beelden met
volle kleurinformatie (4:4:4) in plaats van de halve die daar normaal voor gebruikt
wordt.

| voor | na |
|---|---|
| ![Steen met paarse rand](docs/stenen-voor-na.png) | |

De app rekent dit na met `tools/check_beelden.py`: het pakt de beelden uit de bundel
en telt roze randpixels langs de doorzichtige rand. Eén beeld is expres uitgezonderd —
de **paarse schat** is zelf paars, dus daar horen zulke pixels. Die controle valt ook
echt om: de zelfcontrole stopt met opzet een roze rand in de echte bundel en eist dat
hij dan rood wordt.

Er zat nog een tweede fout in dezelfde stap, en die was op het scherm nog beter te
zien: de toets die "roze" herkent sloeg pas aan boven een bepaalde helderheid. Juist
in de **schaduw** onder een steen is de roze achtergrond donker, dus daar werd hij niet
herkend en bleef er een **rafelige donkere rand** langs de onderkant staan — het leek
of iemand met zwart langs de stenen was gegaan. Die ondergrens is nu weg, de toets op
"duidelijk roze" langs de rand is strenger geworden (met een losse toets werden er
happen uit het mos genomen: witte spikkels), en de roze gloed wordt nu voor driekwart
weggehaald en voor een kwart omgezet in groen — anders wordt een steen dof grijs in
plaats van dat hij het groen van het bos opneemt.

## Wat is nieuw in 5.3.0 — de laatste vijf verhalen

De verhalenlijn wordt afgesloten met vijf nieuwe verhalen, achter **Meer → Verhalen**. Het
scherm toont nu tien verhalen in een scrollbare lijst; de nieuwe vijf staan eronder de vijf
die er al waren.

* **6. De legende.** Zeven stukjes van één oude legende, gevonden in een zwerfkei, in oude
  boeken en op stenen in het bos. Elk stukje komt vrij als je genoeg oude vondsten deed
  (stenen, fossielen en kaartfragmenten samen). Los weet je niet waar het over gaat; samen
  vertellen ze waarom de oude eik zo oud is en waar de bewaker van het bos vandaan komt —
  precies wat het spel al laat zien.
* **7. Het diepe verhaal.** Zes bladzijden over de oudste tijd van het bos. De **laatste
  bladzijde** is pas leesbaar als je **alle acht fossielen** hebt gevonden; op die bladzijde
  valt alles op zijn plek en begrijp je waarom de diepte zo donker is. Zolang je iets mist,
  zie je eerlijk hoeveel fossielen er nog ontbreken.
* **8. Een dier dat je opvoedt.** Bij de beek vind je een jong hondje. Je geeft het een
  **eigen naam** (die je intypt). Het groeit in **vier stappen** — pup, halfwas, bijna
  volwassen, volwassen — naarmate je missies speelt; elke stap ziet anders uit en reageert
  anders (speels, leergierig, rustiger, trouw). Als het volwassen is loopt het met je mee
  door het bos, en de naam die je gaf komt terug in de woorden van de personages.
* **9. Wat je deed, komt terug.** Elk seizoen maak je één keuze, bewaard **met het jaar
  erbij**. Begint hetzelfde seizoen een jaar later weer, dan zie je het gevolg: liet je in
  de herfst de eikels liggen, dan staat er het volgende jaar een jonge eik bij de beek.
* **10. Het laatste blad.** Het slot van de hele verhalenlijn. Pas als je het jaarverhaal,
  de wolf, de legende, het keuzeverhaal én de brieven hebt gelezen, komt dit scherm vrij,
  met je naam erin en een terugblik op de keuzes die je maakte. Daarvoor zie je een scherm
  dat eerlijk zegt wat er nog ontbreekt.

## Wat is nieuw in 5.2.0 — vijf verhalen die blijven groeien

Vijf doorlopende verhaallijnen die zich over meerdere bezoeken uitstrekken. Je leest ze
op een eigen scherm (achter **Meer → Verhalen**) en op de boekenplank zodra je stukken
hebt gelezen. Wat je las, wordt bewaard.

* **1. Een jaarverhaal.** Twaalf stukken, één voor elke maand. Elk stuk ontgrendelt in
  zijn eigen maand en blijft daarna te lezen; in december lees je het hele verhaal van
  het eikeltje dat Tammi in januari vond en dat een jonge boom werd, achter elkaar.
* **2. Een verhaallijn per seizoen.** Vier verhalen van elk vijf korte stukjes: de lente
  over groei en jong leven, de zomer over de warmte en het water, de herfst over loslaten
  en verzamelen, de winter over stilte en warmte binnen. Elk verhaal is **alleen in zijn
  eigen seizoen** te lezen; buiten het seizoen zie je alleen de titel met 'nog niet te lezen'.
* **3. De wolf leert kennen.** Vijf stukjes over de eindbaas die vertellen waarom hij doet
  wat hij doet — na 10, 20, 30 en 40 verslagen baasmissies, en het laatste stuk pas als je
  de eindbaas zelf verslagen hebt. Het praat hem niet goed, het maakt hem begrijpelijk.
* **4. Een verhaal dat je zelf mede bepaalt.** Vijf stukjes over het hondje Dolf, bij elk
  stuk een keuze uit twee. Je keuzes leiden tot **drie verschillende aflopen** (de bosvriend,
  de zoeker of de eenzame). De afloop komt terug in het bos: als zin van Mayra, en bij de
  beste afloop woont Dolf daarna echt in het bos.
* **5. Brieven van iemand die je langzaam leert kennen.** Tien brieven worden onder de deur
  van de hut geschoven, de ene pas als je genoeg missies deed of als er tijd overheen is.
  Je leest ze op volgorde; de laatste brief onthult de afzender — en daarna is hij in het
  bos te vinden.

## Wat is nieuw in 5.1.0 — het jaar rond en je eigen plek

Zes verdiepingen die het bos door het jaar heen laten leven en Tammi's huis voller maken.

* **1. Licht dat per seizoen anders valt.** In de winter staat de zon laag en bleek met lange
  schaduwen, in de zomer hoog en fel met korte schaduwen, in de lente zacht en in de herfst
  goudkleurig. De kleur van de lucht én van de schaduwen verandert mee: elke boom, rots en zelfs
  Tammi werpt een andere schaduw in elk seizoen.
* **2. Een medaille per meegemaakt seizoen.** Speel je mee in de lente, zomer, herfst of winter,
  dan krijg je voor dat seizoen een medaille (met de datum erbij op de medaillemuur). Haal je alle
  vier, dan komt daar de medaille **Het hele jaar door** bij.
* **3. De kalender.** Achter **Meer** staat nu een echte kalender: het hele jaar met de twaalf
  maanden als vakken, elk in de kleur van zijn seizoen en met de feestdagen erin. Elke feestdag
  staat eronder met de datum, de naam, een korte uitleg en een vinkje of je hem al meemaakte.
  Bovenaan lees je welke feestdag het eerst komt en hoeveel dagen het nog duurt.
* **4. Een haakje voor elke vacht.** In Tammi's huis hangt aan een houten rek een haakje voor
  **elke** vacht: die je bezit hangt eraan in zijn eigen kleur, de vachten die je nog mist hebben
  een leeg haakje met een vraagteken. Zo zie je in één oogopslag hoeveel je er al hebt.
* **5. Laden die je echt kunt opendoen.** De kast heeft laden: tik er een open en je ziet wat
  erin ligt — je fossielen in de ene, je munten in de andere, je veren in de derde en je
  kaartfragmenten in de vierde. Tik nog eens om hem weer te sluiten.
* **6. Een foto van je beste missie.** Je beste missie (de hoogste score) hangt als een getekend
  fotolijstje aan de muur, met het missienummer, de score en de datum. Speel je later een betere
  missie, dan wordt de foto vervangen — en zie je even dat hij nieuw is.

## Wat is nieuw in 5.0.0 — geluid en muziek als sfeer: acht verdiepingen

Het bos klinkt nu echt anders per plek, per uur en per dier. Alles komt nog steeds uit de
bestaande synthesizer in `geluid.js` — **geen enkel geluidsbestand**, dus de app blijft
volledig offline.

* **1. Muziek die verandert met het weer.** Het deuntje van het hoofdstuk past zich aan het
  weer aan: bij regen klinkt het lager, rustiger en zachter, bij zon juist helderder, en
  tijdens een flinke bui (onweer) komt er spanning in de muziek (een lage, dissonante toon).
  Het verschil is hoorbaar zonder schreeuwerig te worden.
* **2. Een eigen geluidje per dier.** Elk dier heeft zijn eigen klank met een eigen toonhoogte
  én een eigen ritme: Sven (snel hoog getjilp), Boris (laag geknor), de oude uil (oehoe),
  Vlek (blafjes), de haas, de specht, de reiger, de eenden, de egel, het roodborstje en de das.
  Je hoort wie er in de buurt is, ook als je hem niet ziet; hoe dichterbij, hoe harder.
* **3. Het tikken van regen op bladeren.** Sta je onder een boom terwijl het regent, dan tikt de
  regen hoog en fel op de bladeren; loop je de open plek op, dan klinkt het lager en doffer op
  de grond.
* **4. Wind die door het gras gaat.** Op een open plek met hoog gras (zomer) ruist de wind laag
  en breed door het gras; tussen de bomen klinkt hij hoger, alsof hij door de takken strijkt.
* **5. Een kerkklok die het uur slaat.** Ver in de verte slaat af en toe een kerkklok het uur
  (twaalf slagen om twaalf uur, twaalf om middernacht). Hij slaat alleen als het rustig is:
  niet tijdens een baasgevecht en niet in de regen.
* **6. Stilte in de ochtend.** In de vroege ochtend (vijf tot acht uur) is het eerst even stil —
  alleen vogels, nog geen muziek. Na een poosje komt de muziek langzaam weer op gang.
* **7. Zachte muziek om bij te slapen.** In het instellingenpaneel zit een schakelaar voor een
  rustig, laag, heel zacht deuntje dat na een kwartier vanzelf uitgaat. Staat **standaard UIT**.
* **8. Een geluid bij elke mijlpaal.** Bij een mijlpaal (medaille, plankje bij de oude eik,
  standbeeld, feestdag of drie sterren in één missie) hoor je een kort, herkenbaar geluidje.
  Hetzelfde soort mijlpaal klinkt altijd hetzelfde, zodat je het leert herkennen.

## Wat is nieuw in 4.9.0 — het jaar rond: zes verdiepingen

Elk seizoen krijgt zijn eigen gezicht in de wereld, zijn eigen dier, en de bieb krijgt
vier gedichten. Alles is met paden getekend (geen plaatjes), de app blijft volledig
offline, en het verandert niets aan de missies zelf.

* **Lente — bloesem op de takken.** In de lente bloeien de bomen: roze en witte bloesem
  op de kruin. Af en toe laat een blaadje los en dwarrelt naar beneden. Na de lente is het
  weer gewoon blad.
* **Zomer — hoog gras en hooi.** In de zomer staat het gras hoog met aren die meebewegen
  in de wind, en op de open plek liggen hooibalen. Duidelijk anders dan de andere seizoenen.
* **Herfst — eikels die vallen.** In de herfst kleuren de bomen rood en goud, en er vallen
  eikels uit de kruin naar beneden. Je hoort ze op de grond tikken (via de synthesizer, geen
  bestanden).
* **Winter — een dichtgevroren plas.** In de winter ligt de plas dicht: een spiegel van ijs
  met scheuren. Je kunt er voorzichtig overheen lopen; het ijs kraakt onder je poten en af en
  toe glijdt Tammi uit en herstelt zich weer. In de andere seizoenen is de plas gewoon water.
* **Elk seizoen een eigen dier.** In de lente een lammetje, in de zomer een libelle, in de
  herfst een egel die eikels verzamelt, in de winter een roodborstje. Elk zit op een vaste
  plek in zijn seizoen en zegt een korte zin als je het aantikt; daarna staat het in het
  scherm 'Dieren'.
* **Een gedicht per seizoen in de bieb.** Vier korte gedichten (vier tot acht regels) over
  het jaar. Ze staan in de bieb: het gedicht van het huidige seizoen staat vooraan, de andere
  zijn ook leesbaar, en wat je gelezen hebt krijgt een vinkje.

## Wat is nieuw in 4.8.0 — zes sfeerdetails die het bos nog levendiger maken

Zes kleine dingen die je in de wereld zelf ziet gebeuren. Alles is met paden getekend
(geen plaatjes), het verschijnt **alleen als de omstandigheden kloppen**, verdwijnt daarna
weer, en het heeft geen enkele invloed op de missies.

* **Een vlinder landt op Tammi's neus.** Blijf je in de lente of de zomer een paar tellen
  muisstil staan bij bloemen, dan landt er een vlinder zachtjes op Tammi's neus (of op haar
  oor). Beweeg je, dan vliegt hij meteen weer op.
* **Regen druppelt van de bladeren.** Houdt een bui op, dan druppelt het nog een poosje na:
  je ziet druppels van de bladeren vallen en je hoort ze tikken. Na een tijdje houdt het op.
* **Moddersporen waar je liep.** Loop je over natte grond, of langs de plas of de beek, dan
  laat Tammi moddersporen achter op de plek waar ze liep. Zo zie je zelf welke weg je nam; de
  sporen vervagen daarna langzaam.
* **Bijen van bloem naar bloem.** In de lente en de zomer vliegen er bijen van bloem naar
  bloem. Ze verplaatsen zich zichtbaar en zoemen zacht als ze dichtbij komen; je ziet ze
  alleen daar waar echt bloemen staan.
* **Sneeuw die blijft liggen en weer smelt.** In de winter blijft er sneeuw op de takken en
  op de grond liggen. In de middag smelt de laag zichtbaar dunner en vallen er druppels; de
  volgende ochtend ligt er weer sneeuw.
* **Een regenboog na een flinke bui.** Houdt een flinke bui op terwijl de zon weer doorbreekt,
  dan verschijnt er even een regenboog boven het bos. Hij blijft kort en verdwijnt daarna weer.

De regels van deze details staan in `voortgang.js`, zodat de proeven ze zonder browser
kunnen natrekken. De nieuwe geluidjes (het tikken van de druppels en het zoemen van de bijen)
komen uit de bestaande synthesizer in `geluid.js`: nog steeds geen geluidsbestanden, en de
app blijft helemaal offline.

## Wat is nieuw in 4.7.0 — zes sfeerdetails die het bos laten leven

Zes kleine dingen die je in de wereld zelf ziet gebeuren. Alles is met paden getekend
(geen plaatjes), het verschijnt alleen als de omstandigheden kloppen, verdwijnt daarna
weer, en het heeft geen enkele invloed op de missies.

* **Tammi schudt het water van zich af.** Loopt Tammi in de regen en houdt de bui op, dan
  schudt ze het water even van zich af: een korte schudbeweging, druppeltjes vliegen in het
  rond en je hoort ze spatten. Daarna gaat ze gewoon verder.
* **Tammi hijgt na een lange of snelle missie.** Duurde een missie bijna de hele tijd, of
  ging hij juist in hoog tempo, dan staat Tammi aan het begin van de volgende missie even
  buiten adem: haar flanken gaan zichtbaar op en neer en je hoort een zacht puffend hijgje.
  Na een paar tellen zakt het weg.
* **Bladeren drijven op het water mee.** In de beek en op de plas drijven bladeren mee met
  de stroming en draaien langzaam rond. Ze bewegen mee en blijven altijd op het water.
* **Muggen dansen boven de plas.** In de zomer, 's avonds, zie je kleine muggenwolkjes boven
  de plas. Alleen bij de plas zelf (nergens anders) en alleen in de zomer 's avonds; na een
  tijdje lost het wolkje weer op.
* **Ademwolkjes in de winter.** In de winter zie je bij elke stap een klein ademwolkje uit
  Tammi's bekje komen, alsof je haar adem in de kou ziet.
* **Een warme gloed bij het kampvuur.** Waar een vuur brandt (in de zomerkamp-sfeer of bij de
  hut) danst een warme gloed over de grond en de struiken eromheen, met een zacht
  knettergeluid als je in de buurt bent.

De regels van deze details staan in `voortgang.js`, zodat de proeven ze zonder browser
kunnen natrekken. De geluidjes (water afschudden, hijgen, geknetter) komen uit de bestaande
synthesizer in `geluid.js`: nog steeds geen geluidsbestanden, en de app blijft helemaal
offline.

## Wat is nieuw in 4.6.0 — vijf natuurverschijnselen die je echt ziet gebeuren

Vijf dingen die in de wereld zelf gebeuren, met de tijd en het weer erachter. Alles is
met paden getekend (geen plaatjes) en de app blijft helemaal offline.

* **Paddenstoelen in een kring (een heksenkring).** Op sommige plekken in het mos staat
  een kring paddenstoelen. Je ziet in het mos ook de fijne draden van het mycelium waar de
  kring uit groeit. Raak een paddenstoel aan en je leest de eerlijke uitleg: het is geen
  toverkring, maar het netwerk van draden onder de grond dat gelijkmatig naar buiten groeit,
  met de paddenstoelen op de rand. De kring staat **alleen op mos**, en in het **najaar**
  zie je hem vaker dan in de andere seizoenen.
* **Mos dat je ziet groeien.** Op de stenen langs de beek zit mos dat in vier stappen
  dikker wordt (een dun waas tot een dikke, donkere laag). Kom je langs de steen, dan groeit
  het mos een stapje en dat wordt per steen bewaard. Speel je later opnieuw, dan is het mos
  dikker dan de vorige keer. Tik een steen aan en je ziet hoe ver het mos al is.
* **Een beek die na regen anders loopt.** De beek door het bos zoekt na een flinke regenbui
  een nieuwe weg: je ziet de verse, kabbels stromende loop én de drooggevallen oude bedding
  met steentjes ernaast, zodat meteen duidelijk is dat hij anders loopt. Het water kabbelt
  ook hoorbaar anders (de nieuwe loop hoger en sneller dan de oude). Na een paar droge dagen
  keert de oude loop terug. Het spel kijkt daarvoor naar het echte weer van de laatste dagen.
* **Nestjes die in de lente uitkomen.** In het voorjaar kruipen er kleine snaveltjes boven
  de rand van de nestjes in de bomen uit, met een gepiep erbij. Kom je het nest vaker
  bezoeken, dan groeien de jongen (vier stappen; per nest bewaard). Buiten de lente zijn de
  nestjes leeg.
* **Dieren die schuilen als het regent.** Regent het, dan zoeken de dieren een schuilplaats:
  de haas onder de struik, het eendenfamilie onder de oever, het vossenjong onder de takken,
  de reiger onder de overhangende oever, de specht onder een groot blad en Sven de eekhoorn
  onder een blad. Je ziet ze daar zitten in plaats van op hun gewone plek, en als je ze daar
  aantikt zeggen ze een korte zin over de regen. Zodra het droog is, gaan ze terug naar hun
  gewone plek.

De regels van deze verschijnselen staan in `voortgang.js`, zodat de proeven ze zonder
browser kunnen natrekken.

## Wat is nieuw in 4.5.0 — vijf dieren met een eigen leven

Vijf nieuwe dieren wonen nu écht in het bos. Elk heeft zijn eigen gedrag, getekend met
paden (geen plaatjes), passend bij de sfeer en de ondergrond. Je leert ze kennen als je
ze tegenkomt, en ze vullen het scherm **Dieren** met waar je ze zag en hoe vaak.

* **De haas** zit altijd op dezelfde plek, bij een hoopje zand. Kom je in de buurt, dan
  blijft hij zitten en kijkt even op; kom je te dichtbij, dan hupt hij een stukje weg en
  blijft daar weer zitten. Zo ga je hem herkennen.
* **De specht** tikt tegen een stam. Je **hoort** het getik al voordat je hem ziet, en het
  wordt harder als je dichterbij komt. Kom je bij hem, dan stopt hij even en vliegt naar
  een andere boom.
* **Het vossenjong** houdt afstand en volgt je een tijdje als je rustig loopt. Ga je te
  snel of te dichtbij, dan duikt hij weg. Hoe vaker je hem rustig laat volgen, hoe
  dichterbij hij durft te komen (bewaard in de opslag, in stappen).
* **De reiger** staat heel stil bij het water. Blijf jij zelf ook een paar seconden stil
  staan in de buurt, dan zie je hem toeslaan en een vis vangen. Daarna staat hij weer stil.
* **Het eendenfamilie** steekt het pad over, de kleintjes netjes achteraan in een rij.
  Sta je in de weg, dan wachten ze tot je opzij gaat.

De regels van deze dieren staan in `voortgang.js`, zodat de proeven ze zonder browser
kunnen natrekken.

## Wat is nieuw in 4.4.0 — overzichten die je verhaal vertellen

Vijf nieuwe schermen (achter *Meer*) die je geschiedenis op een rij zetten. Ze gebruiken
alleen wat je echt hebt meegemaakt; er wordt niets verzonnen.

* **Tijdlijn.** Alles wat je deed, nieuwste bovenaan, elk met een klein teken en de datum:
  mijlpalen, hoofdstukken, medailles, een boom die je plantte, een plankje, het standbeeld,
  een regel in het gastenboek, een plant in de tuin, een verzoek van een dier en een brief
  aan jezelf. Nog niets gebeurd? Dan staat er een vriendelijke lege staat.
* **Mijn momenten.** Een boekje met je mooiste gebeurtenissen: je eerste schat, je snelste
  missie, je eerste drie sterren, je langste reeks, je hoogste score en meer. Per moment een
  bladzijde met het getal, de datum en een korte zin. Wat nog niet gebeurd is, houdt een lege
  bladzijde met een hint.
* **Dieren.** Alle dieren die echt in het spel zitten (Sven, Boris, de oude uil, Vlek, Mayra,
  de boswachter, de das, de wolf, de vlinders, de mus, de kever én de vijf dieren met een eigen
  leven: de haas, de specht, het vossenjong, de reiger en het eendenfamilie), met waar je ze
  tegenkwam, hoe vaak je ze zag en een weetje. Wat je nog niet gezien hebt, is een vage tekening
  met de vraag waar hij woont. Blader per bladzijde van vier.
* **Wat mist er nog.** Per verzameling (kaartfragmenten, fossielen, vlinders, woordstempels,
  stenen, sterrenbeelden, veren, munten, eikels) zie je wat je al hebt en wat je nog mist, met
  de naam van wat je mist waar die bekend is. Bovenaan een totaalregel. Tik een verzameling
  aan om naar dat scherm te gaan.
* **Brief aan je toekomstige zelf.** Je schrijft nu een korte brief (via hetzelfde
  invoervenster als de actiecodes). De brief wordt bewaard en mag pas na dertig dagen gelezen
  worden; je ziet hoeveel dagen het nog duurt. Op het scherm staat hoeveel brieven je al
  schreef en las.

## Wat is nieuw in 4.3.0 — het bos dat zich jou herinnert

Vijf dingen die BLIJVEN staan en die je later terugziet:

* **Een boom die je in het bos plant.** De tuin had al planten die per dag groeien;
  nu kun je ook midden in het bos zelf een boom planten. Tijdens een missie verschijnt
  de knop *Plant hier (eikel)* als je een eikel bij je hebt. Je plant hem op de plek
  waar je staat, één eikel uit je zak. De boom BLIJFT daar staan, met de datum erbij,
  en groeit in stappen (zaadje → spruit → plant → boom → grote boom). Speel je die
  missie later opnieuw, dan staat je boom er nog, groter geworden.
* **Een plankje met je naam bij de oude eik.** Mid in het bos, op een vaste plek,
  staat een oude eik. Haal je een mijlpaal — honderd missies, of alle bazen verslagen —
  dan verschijnt daar een houten plankje met JOUW naam (uit de instellingen; zonder naam
  wordt het *Tammi*) en de datum. Meerdere mijlpalen = plankjes op een rij.
* **Je oude voetstappen blijven liggen.** Elke missie wordt de gelopen route bewaard
  (een handvol punten). Speel je een missie opnieuw, dan zie je je eigen vervaagde
  pootafdrukken van de vorige keer liggen, duidelijk anders dan de verse sporen van nu.
* **Een gastenboek bij de hut.** In het bos staat een hut met een gastenboek. Elke dag
  dat je speelt mag je één regel achterlaten (kort, in het Nederlands). Alle regels
  blijven bewaard en zijn te lezen; je eigen regels zijn herkenbaar aan je naam, en je
  ziet hoeveel regels er in totaal staan.
* **Een standbeeld van Tammi.** Na een grote mijlpaal (vijfhonderd missies) komt er een
  stenen standbeeld van Tammi in het bos te staan, met een plaatje eronder waarop de
  datum. Het standbeeld is er daarna altijd.

Het scherm **Herinneringen** (achter *Meer*) zet dit alles op een rij: je bomen in het
bos met hun datum, de plankjes bij de oude eik, of het standbeeld er al staat, en de
laatste regels uit het gastenboek.

## Wat is nieuw in 4.2.0 — de verzamelingen krijgen diepte

De verzamelingen waren er al; nu weet je ook wat je vindt:

* **Fossielen met een naamkaartje.** Elk van de acht fossielen heeft een kaartje: hoe het heet,
  wat het vroeger was en hoe oud het ongeveer is (bijvoorbeeld *"ammoniet: een inktvis met een
  huisje, ongeveer 200 miljoen jaar oud"*). Het kaartje verschijnt als je het fossiel in het
  album aantikt én meteen als je er een opgraaft in een missie.
* **Vlinders met een seizoen.** Elke vlinder vliegt alleen in zijn eigen maanden; buiten dat
  seizoen zie je hem niet in de wereld. In de verzameling staat bij elke vlinder in welke maanden
  hij vliegt (bijvoorbeeld *"citroenvlinder: maart tot juni"*), en in elk seizoen is er minstens
  één vlinder te vinden.
* **Woorden met een betekenis.** Bij elk van de veertig woordstempels staat een korte uitleg in
  één zin. Tik een gevonden woord aan in het dagboek (tabblad *Woorden*) en je leest wat het
  betekent.
* **De oude kaart.** De vijftig kaartfragmenten vormen samen een oude kaart van het bos. Op het
  nieuwe scherm *Oude kaart* (achter *Meer*) zie je de kaart in vakjes: elk gevonden fragment
  vult zijn vakje, nog niet gevonden vakjes zijn vaag. Bij alle vijftig is de kaart compleet.
* **Eikels met een boom erbij.** Van elke eikel die je opraapt, zie je van welke boomsoort hij
  komt, met een korte beschrijving van die boom (bijvoorbeeld *"eik: kan wel vijfhonderd jaar oud
  worden"*). De bomen die je vond, staan in de verzameling *Eikels*.
* **Veren met de vogel erbij.** Een nieuwe kleine verzameling van zes veren, elk van een vogel
  die je in het spel ziet. Bij het oprapen van een veer zie je meteen van welke vogel hij is, met
  een tekeningetje van die vogel. Eigen plank op *Tammi's huis* (*Veren x van 6*).
* **Munten met een jaartal.** Vijf oude munten uit de tijd van de molen, elk met een jaartal en
  een korte regel over die tijd. Je vindt ze in de wereld en ze staan met hun jaartal in de
  verzameling *Oude munten* (eigen plank op *Tammi's huis*).

## Wat is nieuw in 4.1.0 — de personages krijgen een stem

De dieren in het bos praten nu echt, en de telefoon kan het voorlezen:

* **Tekstballonnen met een naam.** Elk personage — Sven, Boris, de oude uil, Mayra, de
  boswachter en Vlek — verschijnt met een nette ballon (met paden getekend, geen plaatjes) en
  de naam van wie er praat. Elk dier heeft minstens vier zinnen in zijn eigen toon: Sven kort en
  druk, Boris over glimmende dingen, de uil rustig en langzaam. In het menu zie je nu ook een
  knop om alle schermen te tonen (stand `boswacht`).
* **De oude uil praat alleen als het donker is** — bij nacht of in de donkere modus. Anders laat
  hij zich niet horen.
* **Voorlezen (standaard UIT).** In het instellingenpaneel staat een schakelaar *"Voorlezen van
  wat de personages zeggen"*. Staat hij aan, dan spreekt de telefoon de tekst van de ballon uit
  in het Nederlands via de spraak van Android (`TextToSpeech`), doorgegeven aan de pagina met
  dezelfde Java-brug als het scherm-aan en de self-update (`window.TammiSpraak`). Staat er geen
  Nederlandse stem op het toestel, of lukt het voorlezen niet, dan blijft de ballon gewoon
  staan — het spel loopt nooit vast op het voorlezen. Verlaat je de missie of ga je naar het
  menu, dan stopt het praten meteen.
* **Het dagboek van de boswachter.** Een schrift dat stukje bij stukje groeit: elke keer dat je
  iets bijzonders meemaakt komt er een regel met de datum bij. Je leest het op de boekenplank
  (als eerste boek, met bladeren) en op zijn eigen scherm.
* **Ieder dier woont ergens.** Op de kaart staat een knop *Bewoners van het bos*; daar lees je
  *"Hier woont Sven in de hoge eik"* enzovoort, met hun kleine verzoek: Sven om drie eikels,
  Boris om zijn glimmende knikker (die je bij de beek vindt), en Vlek die ziek is en met drie
  bessen weer opknapt. Doe je een verzoek, dan krijg je munten en een weetje terug; doe je niets,
  dan is er niets aan de hand.
* **De boswachter loopt mee.** Af en toe loopt hij een stukje met je mee tijdens een missie en
  vertelt een stukje uit zijn dagboek.
* **Naam-herinnering.** In de instellingen vul je je eigen naam (Tammi's naam) in; de personages
  gebruiken die af en toe in hun zin — *"Dag <naam>, de eik bij de plas heeft op je gewacht."*
  Zonder naam blijft het "Tammi".

## Wat is nieuw in 4.0.0 — het spel klinkt, en het bos heeft een geheugen

Weer vier verdiepingen (geen nieuwe spelletjes), met de klank en het geheugen als thema:

* **Sfeer per hoofdstuk.** Elk van de vijftig hoofdstukken klinkt anders: een eigen deuntje
  (dat was er al) plus een eigen **achtergrondlaag** en een eigen **sfeernaam**. Zes sferen
  wisselen elkaar af: *Warme namiddag* (vogels), *Vochtig moeras* (water), *Donker dennenbos*
  (wind), *Holle stilte* (bijna stil, met een lage dreun), *Zomerweide* (krekels) en
  *Kabbelende beek* (beek). Alles wordt nog steeds door de browser zelf gemaakt met de
  Web Audio-oscillatoren — er zit geen enkel geluidsbestand in de app. De sfeernaam staat in
  de HUD (tijdens het spelen), op het missiescherm en op het tussenscherm van het hoofdstuk.
* **Tammi's voetstappen.** Tammi zet bij elke stap geluid en dat klinkt anders per
  **ondergrond**: zand (dove sis), mos (bijna geruisloos), steen (korte klik), water (plons),
  sneeuw (koude crunch) en bladeren (droog geritsel). De ondergrond volgt uit de wereld (het
  hoofdstuk en het seizoen) en staat in de HUD onder *Grond:*. Ze laat ook zichtbare
  pootafdrukken achter in de kleur van de grond.
* **Bazen met eigen muziek.** Elke baas krijgt zijn eigen deuntje, gemaakt met de
  synthesizer. Er zijn vier baassoorten (naargelang het hoofdstuk) en de **eindbaas** heeft
  het langste en meest bijzondere deuntje, met een diepe dreun eronder. De deuntjes bouwen op
  (van laag en traag naar hoog en snel) in plaats van te blijven herhalen, en ze stoppen
  zodra je de missie verlaat.
* **Verhalen met een keuze en een gevolg.** Twee verhalen hebben een echte keuze met gevolgen:
  *De vos* (help de vos of jaag hem weg; vertrouw hem of blijf op je hoede) en de nieuwe
  *De gewonde eekhoorn* (breng hem naar huis of pak eerst de schat; zoek samen of alleen). De
  keuze wordt bewaard (`tammi.tweedeling`) en komt **zichtbaar** terug: in een volgende scene
  van het verhaal, in het **geheugen van het bos** op het dagboek, én als decor in de wereld —
  woonde je de vos of de eekhoorn tot vriend, dan zie je hem in het bos met een gouden gloed
  en een hartje. Alles blijft klein en betrouwbaar.

## Wat is nieuw in 3.9.0 — het bos vol dingen om te vinden, en het jaar rond

Vier verdiepingen erbij (geen nieuwe spelletjes):

* **Steencollectie.** Tien stenen en mineralen die je in het bos vindt: in de grot, bij de
  beek en op de open plek. Elke steen heeft een eigen tekening en een waar weetje
  (vuursteen, kwarts, glimmer, graniet, leisteen, kalksteen, basalt, zandsteen, obsidiaan
  en barnsteen). In het scherm **Stenenkast** (achter **Meer**) doe je per gevonden steen
  de **krasproef**: je wrijft de steen over een ruw vlak en ziet of er een streep komt en
  welke kleur die heeft — zo herken je de steen. Bewaard in `tammi.stenen` en
  `tammi.stenen-kras`. Het huis heeft er een eigen plank bij (naam, "x van 10", tekeningetjes).
* **Sterrenhemel.** Nieuw scherm (achter **Meer**): acht sterrenbeelden met Nederlandse namen
  (Grote Beer, Kleine Beer, Orion, Cassiopeia, Zwaan, Lier, Tweeling en Stier). Raak de
  sterren van een beeld in de juiste vorm aan; dan licht het op. Gevonden beelden licht
  helder op, niet gevonden beelden blijven een vage schets. Bij elk beeld een korte uitleg
  die klopt (Deneb, Wega, Aldebaran, de Poolster). Vind je alle acht, dan krijg je de
  medaille **Sterrenkijker**. Bewaard in `tammi.sterrenbeelden`.
* **De boswinkel.** Het kastscherm heeft nu een knop **Boswinkel** met: (a) een
  **seizoensaanbod** (warme sjaal in de winter, zonnehoedje in de zomer, regenlaarzen in de
  herfst, vlindernet in de lente — alleen in hun eigen seizoen te koop, met een effect dat
  echt werkt), (b) een **dagaanbieding** met korting die per dag wisselt, met hoeveel procent
  eraf gaat en dat het tot middernacht geldt (de korting wordt ook echt gerekend), en (c) een
  vak **bijzonderheden** met spullen die je pas kunt kopen als je iets gehaald hebt (de
  gouden schep na 100 missies, de verrekijker na 20 bazen, de nachtlamp na 30 keer drie
  sterren). Wat er staat, gebeurt ook echt in het spel.
* **Seizoenen en feestdagen.** Zes feestdagen met een zichtbaar teken in het menu en in de
  wereld, een eenmalig cadeau in munten per jaar (`tammi.feestdagGift`) en een korte uitleg:
  Sinterklaas (5 december), Kerst (25 december), Nieuwjaar (1 januari), Pasen (de datum wordt
  met de formule van Gauss uitgerekend), Zomerfeest (21 juni) en Herfstfeest (21 september).
  In het menu staat "er is iets te vieren: <naam>" als het feest is, en anders "nog N dagen
  tot <naam>". De verjaardagsmodus (3 februari) blijft gewoon werken.

## Wat is nieuw in 3.8.0 — je eigen plek in het bos

Vijf dingen die het spel persoonlijker en voller maken (geen nieuwe spelletjes):

* **Tammi's huis inrichten.** Het scherm 'thuis' laat nu de plekken van het huis zien:
  een bed en een kast die er altijd staan, en zes plekken die je met munten inricht
  (een raam met uitzicht op het bos en het weer, een kachel die in de winter brandt, een
  lamp die je zelf aansteekt, een poef waar Tammi op gaat liggen, een deurmat met je naam
  erop en een prikbord). Via de knop **Inrichten** koop je wat je nog mist. Wat je koopt,
  blijft in huis staan (bewaard in `tammi.huis`). Alles is met paden getekend.
* **Een plank per verzameling.** Onder het huis staat nu geen enkele plank meer, maar een
  eigen plank voor kaartfragmenten, fossielen, vlinders en woordstempels. Elke plank toont
  de naam, het aantal van het totaal (bijvoorbeeld "vlinders 3 van 8") en de gevonden
  exemplaren als kleine tekeningetjes, plus een dunne strook zodat je ziet wat je nog mist.
* **Vondstenkaart.** Nieuw scherm (achter **Meer**): een kaart van het bos met een speld op
  elke plek waar je iets vond. Bij veel vondsten op één plek zie je een cijfer. Onder de
  kaart staat per plek wat je er vond en hoe vaak. De plekken worden bewaard in
  `tammi.vondsten`.
* **Weerbericht.** Nieuw scherm (achter **Meer**): het weer van vandaag, het seizoen, hoe het
  voelt en een korte voorspelling voor morgen, overmorgen en over drie dagen, steeds met de
  betekenis voor het spel. Het gebruikt het bestaande weer (`dagWeer`) en het seizoen.
* **Boekenplank.** Nieuw scherm (achter **Meer**): alle brieven en verhalen die je in het
  spel tegenkomt op één plek. Een tik opent het verhaal in het bestaande leesvenster. Wat je
  gelezen hebt krijgt een vinkje (bewaard in `tammi.boeken-gelezen`), met bovenaan hoeveel
  je er gelezen hebt van het totaal.

## Wat is nieuw in 3.7.0 — de vijf verdiepingen

Vijf bestaande dingen dieper gemaakt (geen nieuwe spelletjes):

* **Tuin met seizoenen.** De bos-tuin groeit nog per dag, maar de planten zien er per
  seizoen anders uit: in de lente bloesem, in de zomer vol blad met vruchten, in de
  herfst verkleurend blad en in de winter kaal met sneeuw. Het seizoen staat ook in de
  kop van het scherm (`seizoenNu()`).
* **Vachten met een eigenschap.** Elke vacht heeft nu een kleine, eerlijke eigenschap
  die echt werkt (zie de sectie hierboven). De eigenschap staat in de kast onder de
  naam van de vacht.
* **Spullen met een niveau.** Elk spul heeft niveau 1, 2 en 3. Een stap kost 60% van de
  aankoopprijs en maakt het effect sterker; het niveau staat in de kast en wordt bewaard
  in `tammi.spulniveau`.
* **Medailles met een datum.** Bij elke gehaalde medaille op de medaillemuur staat klein
  de datum waarop je hem haalde (bewaard in `tammi.medailledatum`). Medailles van vóór
  deze versie zeggen "eerder".
* **Trofeeenkast met plankjes.** Het trofeeenscherm is nu een kast met een houten plank
  per soort (records, reeksen, perfecte hoofdstukken, de eindbaas en de bosboom), met de
  trofee erop in plaats van in een rij.

## Wat is nieuw in 3.4.0 — modi, seizoenen en verzamelingen

* **Rustige modus.** Nieuwe instelling: de klok loopt wel mee voor de sterren, maar de
  missie gaat nooit meer af op de tijd. In de HUD staat dan "rustig" in plaats van de tijd.
* **Donkere modus.** Nieuwe instelling los van de nacht-modus: de wereld is donker op een
  lichtcirkel rond Tammi na. Verre schatten lichten heel zwak op, en de cirkel wordt groter
  met de zaklamp.
* **Eindbaas.** Na alle 2000 missies wacht de eindbaasmissie: de grote schaduwwolf met drie
  fases. Bij elke gevonden schat lost een deel van de schaduw op. Er is een eigen
  eindscherm en de medaille/trofee **Eindbaas verslagen**.
* **Tammi's huis.** Nieuw scherm (knop in de secundaire balk) met Tammi's bed, de kast met
  de gekozen vacht en een plank met haar mooiste vondsten. De knop **Uitrusten** geeft
  eenmalig per dag 20 munten.
* **Bos-tuin.** Nieuw scherm waar je plant wat je vindt (eikel, bes, zaadje). Elke plant
  groeit per dag een stap: zaadje, spruit, plant, boom, grote boom. Bewaard in `tammi.tuin`.
* **Printbare kleurplaten.** Nieuw scherm met zes kleurplaten (Tammi, schat, boom, vlinder,
  eekhoorn, huisje), allemaal met paden getekend. Een knop bewaart het doek als PNG.
* **Verjaardagsmodus.** Automatisch op Tammi's verjaardag (3 februari) of je eigen dag:
  slingers in het menu, een feestmuts bij Tammi, een taart in de wereld en eenmalig 50 munten.
* **Winterevenement.** In december: sneeuw in menu en wereld, een kerstboom bij missies en
  een sneeuwpop die je kunt aantikken voor een weetje. Eenmalig 30 munten.
* **Paaseieren.** In maart en april liggen er soms verstopte eieren in een missie. Ze worden
  geteld in `tammi.eieren`, staan op het statistiekenscherm en geven bij tien een medaille.
* **Zomerkamp.** In juni, juli en augustus: een kampvuur in de wereld en een tent in het
  menu. Eenmalig 30 munten.
* **Bladerenjacht.** In september tot november waaien er extra bladeren. Vang er vijftien in
  één missie voor bonuspunten; het totaal staat in `tammi.bladeren`.
* **Mysterieuze vacht.** Zilvergrijs met een zachte gloed. Niet te koop; je krijgt hem pas
  als je alle vijftig baasmissies hebt verslagen.
* **Trofeeenkast.** Nieuw scherm met alle trofeeen op een plank (eindbaas, records, reeksen,
  perfecte hoofdstukken, de bosboom, eieren), elk met een tekening en uitleg, grijs als je
  hem nog niet hebt.
* **Vogels en wind.** Nieuwe instelling: een zachte achtergrondlaag met vogelgeluiden en wind,
  helemaal door de browser gemaakt (geen bestanden). Speelt alleen tijdens het spelen.

## Wat is nieuw in 3.3.0 — verhaal en beloningen

* **Elf verhaallijnen.** Korte scènes die je stukje bij stukje tegenkomt naarmate je
  verder komt: de kikkerprins, Tammi's droom (met eigen paarse droomsfeer), de
  slechterik die zich onthult, de verloren pup Vlek, de bosmoeder, het hertgeheim, de
  gevallen beuk, het mysterie van de lege schat, de bos-legende, brieven van de vorige
  zoeker en de 15 tips van de bosboswachter. Ze verschijnen in een popup, net als de
  geheime brieven, en worden per verhaal bewaard.
* **Tweedeling.** Op missie 700, 1100 en 1500 kies je tussen twee opties; die keuze
  verandert het latere verhaal echt (je ziet de gevolgen terug in een latere scène).
* **Seizoensverhaal en -badge.** Elke scène toont het seizoen in kleur en tekst. Haal
  je vijftig missies in een seizoen, dan krijg je de bijbehorende seizoensbadge in de
  medaillemuur. Tammi's droom heeft een eigen paarse sfeer met zwevende sterren.
* **Einde-van-een-hoofdstuk-scherm.** Haal je de laatste missie van een hoofdstuk, dan
  krijg je een eigen afsluitend scherm met de hoofdstuknaam, het aantal sterren en een
  afsluitende zin (vijftig zinnen, één per hoofdstuk).
* **Printbaar certificaat.** Nieuw scherm (via Statistieken) met een certificaat
  "Tammi en [naam bos] hebben alle 2000 missies gehaald" en een knop **Opslaan als
  afbeelding** die het canvas als PNG bewaart.
* **Punten voor het bos.** Een virtueel boompje dat groeit van kiemplant tot grote
  boom, per 500 punten die je in totaal haalt. Te zien in het statistiekenscherm.
* **Reekstrofee.** Bij een mijlpaal in de dagelijkse reeks (7, 20, 50 of 100 dagen)
  verschijnt een gouden trofee met vonken op het "Missie gehaald"-scherm.
* **Persoonlijk record-scherm.** Je hoogste score, snelste missie, meeste schatten in
  één missie, langste reeks en beste hoofdstuk op één scherm (via Statistieken).
* **Zichtbare auto-opslaanstand.** Tijdens het spelen laat een klein teken in de HUD
  even "bewaard" zien als je missie is opgeslagen.
* **Verjaardagsherinnering.** Op Tammi's verjaardag (3 februari) of je eigen verjaardag
  uit de instellingen krijg je een korte herinnering plus een klein cadeau in munten.
* **Nieuwe actiecode `TAMMI-VERHAAL`.** Ontgrendelt in één keer alle verhaalscènes en
  geheime brieven.
* **Speelouderdom.** Het statistiekenscherm laat zien sinds wanneer je dit spel speelt
  en hoeveel dagen dat al is.

## Wat is nieuw in 3.2.0 — spelmechanieken en mini-spelletjes

* **Wisselend weer per dag.** Het weer in het bos hangt af van de dag (droog, regen,
  mist, sneeuw of wind) — elke dag anders, maar wel vaststaand. Het weer is te zien in
  het menu, op het missiescherm en in de missie zelf, bovenop het vaste thema van het
  hoofdstuk. Regen geeft meer plassen, mist een kleiner zicht, sneeuw een witte gloed en
  wind laat de bladeren waaien.
* **Diep-bos-zone.** Sommige missies hebben een donkerder deel, omrand met hoge bomen.
  Binnen de zone is het zicht kleiner, maar zijn schatten dubbel zoveel punten waard.
* **Honger.** Tammi krijgt langzaam honger tijdens een missie; boven de zeventig loopt ze
  vijftien procent langzamer. Bessenstruiken in de wereld laten de honger weer zakken.
  In de HUD staat een hongerbalkje.
* **Rookbom-tegenstander.** In de laatste tien hoofdstukken verschijnt soms een donkere
  das die rondloopt en rookwolken gooit. In de rook zie je even niets. Hij verdwijnt na
  drie worpen of als Tammi hem raakt.
* **Labyrint-modus.** Elke achtste baasmissie (hoofdstuk 8, 16, 24, ...) is een doolhof
  van hagen met doorgangen; de schatten liggen in de doorgangen.
* **Regenboogbel.** Soms hangt er een bel in het bos. Raak hem aan voor twintig seconden
  dubbele punten per schat.
* **Trainingsschema.** Nieuw scherm met een weekschema van zeven dagen, elk met een
  oefening. Haal je de oefening, dan zet je een vinkje. Je ziet "X van 7 deze week".
* **Natuur en meer.** Dwarrelende bladeren, zwevende zaadpluisjes, kevers die wegschieten
  als Tammi dichtbij komt, en af en toe een overvliegende vogel.
* **Vier mini-spelletjes** vanaf het startscherm (knop "Spelletjes"): **Veer-katapult**,
  **Touwtje-knopen**, **Wortelvangen** en **Sterren-tekenen**. Elk spel heeft een score,
  een einde en levert munten op.

## Herkomst

Het spel, de missietabel en de beelden komen uit de Speelhal
(`games/tammi-op-missie/`). De beelden zijn met een beeldmodel gemaakt en horen
bij dit spel; zie [`docs/bronnen.md`](docs/bronnen.md). De app eromheen is van
Werdens Media. Alle rechten voorbehouden; licenties van derden blijven van hen.
