# Tammi op missie — Android-app

![Missies](https://img.shields.io/badge/missies-500%20in%2020%20hoofdstukken-2f6b3a)
![Platform](https://img.shields.io/badge/platform-Android%207%2B-3ddc84)
![Internet](https://img.shields.io/badge/internet-niet%20nodig-0f9d58)
![Versie](https://img.shields.io/badge/versie-1.4.0-1b1f2a)
![Licentie](https://img.shields.io/badge/licentie-alle%20rechten%20voorbehouden-c0272d)

Het zoekspel **Tammi op missie** uit de Speelhal, als app voor op de telefoon.
Snuffel naar geursporen en graaf alle schatten op voordat de tijd om is.

![Het startscherm](docs/startscherm.png)

**De app werkt volledig zonder internet.** Er zit geen `INTERNET`-recht in het
manifest; de spellenbundel (code én de zestien beelden) zit in de APK.

## Installeren

Download `Tammi-op-missie-Android-1.4.0.apk` van de
[laatste uitgave](../../releases/latest) en open hem op de telefoon. Android
vraagt dan om "onbekende bronnen" toe te staan voor de app die hem opent — dat is
normaal voor een APK die niet uit de Play Store komt.

De app is ondertekend met de vaste sleutel (`CN=Thuis`) die al je apps gebruiken,
dus een volgende versie installeert over deze heen zonder je voortgang te wissen.

## De missies

**500 missies in twintig hoofdstukken van 25.** Je kiest ze in het menu: eerst het
hoofdstuk, dan de missie.

![Het menu met de hoofdstukken](docs/startscherm.png)

**De levels zitten op slot.** Alleen missie 1 is open; elke missie die je haalt
zet de volgende open. Op de hoofdstuktegel zie je hoeveel van de 25 je al gehaald
hebt, en in het missiescherm staat een gouden sterrenrij bij wat klaar is, een
groene rand bij wat je nu kunt spelen, en een slotje bij wat nog dicht zit. Je
voortgang, je sterren en je beste score worden bewaard, dus de app gaat verder
waar je gebleven was.

![De missies van een hoofdstuk](docs/missies.png)

**Sterren.** Elke gehaalde missie levert één tot drie sterren op, naar hoe snel je
was: drie als je ruim een derde sneller klaar was dan nodig, twee als je op schema
zat, één als je het haalde maar langzaam. Dat werkt voor alle 500 missies hetzelfde,
dus een ster uit hoofdstuk 1 is net zoveel waard als een ster uit hoofdstuk 20.

| | missie 1 | missie 250 | missie 500 |
|---|---|---|---|
| wereld | 1200 × 880 | 2300 × 1700 | 3400 × 2520 |
| bomen | 13 | 33 | 53 |
| schatten | 5 | 15 | 25 |
| tijd | 85 s | 235 s | 385 s |

De eerste tien hoofdstukken (250 missies) zijn precies zoals ze in de Speelhal
staan; daarna loopt de moeilijkheid door met tien nieuwe hoofdstukken, van
*De moerasweide* tot *De wolvenheuvel*. Mayra loopt vanaf missie 150 met je mee en
wijst de dichtstbijzijnde schat aan.

| spelen | een late missie |
|---|---|
| ![Spelen](docs/spelen.png) | ![Missie 500](docs/missie-500.png) |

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

* de missietabel heeft 500 missies in 20 hoofdstukken, de moeilijkheid loopt
  alleen maar op, en **elke missie is binnen de tijd uit te spelen** (op basis van
  loopsnelheid, graaftijd en de gemiddelde afstand tussen twee punten);
* de slotregels: alleen missie 1 open, precies één verder na een gehaalde missie,
  nooit achteruit, en onzin (een negatief of geen getal) valt dicht;
* de sterren: voor elke van de 500 missies is de par-tijd haalbaar binnen de klok,
  drie sterren zijn overal te halen, en meer tijd over kan nooit minder sterren
  geven;
* geluid: elke klank die het spel vraagt bestaat in `geluid.js`, heeft een
  trilpatroon, en er staat geen klank in de tabel die niemand gebruikt;
* de thema's: precies één per hoofdstuk, met een geldige tint, kleur en een bekend
  weer, en alle vijf de weersoorten komen echt voor;
* de bazen: precies twintig (elke vijfentwintigste missie), zwaarder dan de missie
  ervoor, en binnen de tijd te halen met drie sterren;
* de kast: oplopende prijzen, de eerste vacht gratis, geldige kleuren, en munten die
  eerlijk binnenkomen (een baas met grote schatten levert ruim twee keer zoveel op);
* het spel gebruikt de kast en de spullen echt, maar blijft zelf vrij van opslag —
  dat doet de schil;
* het spel gebruikt geen `localStorage`, `fetch` of `alert` — de schil eromheen
  wel, en dat mag;
* de pagina laadt zijn onderdelen in de juiste volgorde en de bundel is compleet;
* de APK is een geldig pakket, is ondertekend met `CN=Thuis`, en bevat
  `assets/index.html`, `assets/spel.js`, `assets/beelden.js` en de nieuwste
  spelcode (`AANTAL_MISSIES = 500`);
* op de emulator meldt de app zelf `TAMMI_KLAAR missies=500 beelden=16`, begint
  missie 3 en missie 500 echt, en staat er geen crash in het logboek.

## Herkomst

Het spel, de missietabel en de beelden komen uit de Speelhal
(`games/tammi-op-missie/`). De beelden zijn met een beeldmodel gemaakt en horen
bij dit spel; zie [`docs/bronnen.md`](docs/bronnen.md). De app eromheen is van
Werdens Media. Alle rechten voorbehouden; licenties van derden blijven van hen.
