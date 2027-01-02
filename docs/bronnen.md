# Bronnen en herkomst

## Het spel

`spel.js`, `beelden.js` en `spel.css` komen uit de Speelhal
(`games/tammi-op-missie/` en `web/spel.css`) en zijn van Werdens Media. De missietabel
is daar uitgebreid: van 250 naar 2000 missies in vijftig hoofdstukken, met sterren,
bazen per hoofdstuk, thema's, munten, vachten en spullen. De eerste 250 missies zijn
ongewijzigd.

`tammi-schil.js` is de schil die in de Speelhal door de server wordt gemaakt. In
deze app doet dat bestand hetzelfde: het vangt `Speelhal.bezig()` en
`Speelhal.klaar()` af, toont score en tijd, regelt de opnieuw-knop, en bewaart de
voortgang (welke missies gehaald zijn, sterren, beste score, munten, de gekozen
vacht, de spullen in je zak, de dagelijkse missie en een missie die nog bezig is).

`voortgang.js`, `winkel.js` en `geluid.js` zijn er voor deze app bijgekomen: de
spelregels voor slot, sterren, de dagelijkse missie, de reeks en de medailles, de
prijzen in de kast, en de klanken, deuntjes en trilpatronen. Ze staan los van het spel
zodat ze met gewone proeven na te rekenen zijn.

**De beelden zijn opnieuw gemaakt.** De generator liet langs elke rand een roze gloed
staan en onder de stenen zelfs een paarse strook; dat was op een telefoon duidelijk te
zien. De generator haalt die gloed er nu uit (het overschot van rood en blauw boven
groen gaat eraf), vult de doorzichtige rand met de kleur van het onderwerp zelf — anders
mengt het verkleinen de achtergrond alsnog door de rand — en schrijft de beelden met
volle kleurinformatie in plaats van de halve. `tools/check_beelden.py` in de app
rekent na dat er geen roze randpixels meer langs een rand staan; de paarse schat is
daar als enige van uitgezonderd, want die is zelf paars.

## De beelden

De zestien beelden zijn gemaakt met een beeldmodel, in de stijl van de
voorbeeldrenders die Tom Werdens aanleverde. De roze achtergrond is er daarna met
`scripts/maak-tammi-beelden.py` uit de Speelhal uitgehaald: roze wordt herkend aan
meer blauw dan groen, waarna het vanaf de rand wordt weggelopen zodat kleding en
vacht blijven staan.

`branding/tammi-front.png` is het portret van Tammi uit die bundel, omgezet naar
PNG met doorzichtigheid. `tools/maak-iconen.py` maakt daar de app-pictogrammen van
op een bosgroene plaat.

De beelden horen bij dit spel en zijn niet uit een bestaande bron overgenomen.

## Programma's van derden

* **AndroidX WebKit** en **AndroidX Core** (Apache-2.0) — de WebView en de
  systeembalken.
* **Gradle** en de **Android Gradle Plugin** (Apache-2.0) — het bouwen.
* De proeven en hulpscripts gebruiken alleen de standaardbibliotheek van Python,
  Node en Java.

Er is geen enkele verbinding met internet nodig om het spel te spelen.

## Licentie

Alle rechten voorbehouden (Werdens Media). De licenties van de hierboven
genoemde programma's blijven van hun makers.
