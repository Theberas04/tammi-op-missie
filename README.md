# Tammi op missie — Android-app

![Missies](https://img.shields.io/badge/missies-750%20in%2030%20hoofdstukken-2f6b3a)
![Platform](https://img.shields.io/badge/platform-Android%207%2B-3ddc84)
![Internet](https://img.shields.io/badge/internet-niet%20nodig-0f9d58)
![Versie](https://img.shields.io/badge/versie-1.5.0-1b1f2a)
![Licentie](https://img.shields.io/badge/licentie-alle%20rechten%20voorbehouden-c0272d)

Het zoekspel **Tammi op missie** uit de Speelhal, als app voor op de telefoon.
Snuffel naar geursporen en graaf alle schatten op voordat de tijd om is. 750 missies
in dertig hoofdstukken, met sterren, munten, vachten voor Tammi en spullen voor
onderweg.

![Het startscherm](docs/startscherm.png)

**De app werkt volledig zonder internet.** Er zit geen `INTERNET`-recht in het
manifest; de spellenbundel (code én de zestien beelden) zit in de APK.

## Installeren

Download `Tammi-op-missie-Android-1.5.0.apk` van de
[laatste uitgave](../../releases/latest) en open hem op de telefoon. Android
vraagt dan om "onbekende bronnen" toe te staan voor de app die hem opent — dat is
normaal voor een APK die niet uit de Play Store komt.

De app is ondertekend met de vaste sleutel (`CN=Thuis`) die al je apps gebruiken,
dus een volgende versie installeert over deze heen zonder je voortgang te wissen.

## De missies

**750 missies in dertig hoofdstukken van 25.** Je kiest ze in het menu: eerst het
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
zat, één als je het haalde maar langzaam. Dat werkt voor alle 750 missies hetzelfde,
dus een ster uit hoofdstuk 1 is net zoveel waard als een ster uit hoofdstuk 30.

| | missie 1 | missie 375 | missie 750 |
|---|---|---|---|
| wereld | 1200 × 880 | 2850 × 2110 | 3620 × 2684 |
| bomen | 13 | 43 | 57 |
| schatten | 5 | 20 | 35 |
| tijd | 85 s | 310 s | 535 s |

De eerste tien hoofdstukken (250 missies) zijn precies zoals ze in de Speelhal
staan; daarna loopt de moeilijkheid door tot missie 750 in *De einder*, de verste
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
  zetten; die keuze wordt onthouden. Trillen gebeurt bij het graven, bij een vondst,
  bij een missie die je haalt en als de tijd om is.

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
heen gelegd en is meteen te zien, ook in de missie.

**Spullen** voor onderweg, te koop per stuk:

| spul | prijs | wat het doet |
|---|---|---|
| Bot | 30 | +30 seconden |
| Geurkaars | 40 | alle schatten lichten op, twaalf seconden lang |
| Schop | 25 | graven gaat dubbel zo snel |

Wat je in je zak hebt verschijnt tijdens een missie als ronde knoppen linksonder
(met 1, 2 en 3 op een toetsenbord). Tik ze aan als je ze nodig hebt.

![Spullen in een missie](docs/spullen.png)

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

* de missietabel heeft 750 missies in 30 hoofdstukken, de moeilijkheid loopt
  alleen maar op, en **elke missie is binnen de tijd uit te spelen** (op basis van
  loopsnelheid, graaftijd en de gemiddelde afstand tussen twee punten);
* de slotregels: alleen missie 1 open, precies één verder na een gehaalde missie,
  nooit achteruit, en onzin (een negatief of geen getal) valt dicht;
* de sterren: voor elke van de 750 missies is de par-tijd haalbaar binnen de klok,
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
  spelcode (`AANTAL_MISSIES = 750`);
* op de emulator meldt de app zelf `TAMMI_KLAAR missies=750 beelden=16`, begint
  missie 3 en missie 750 echt, en staat er geen crash in het logboek.

## Herkomst

Het spel, de missietabel en de beelden komen uit de Speelhal
(`games/tammi-op-missie/`). De beelden zijn met een beeldmodel gemaakt en horen
bij dit spel; zie [`docs/bronnen.md`](docs/bronnen.md). De app eromheen is van
Werdens Media. Alle rechten voorbehouden; licenties van derden blijven van hen.
