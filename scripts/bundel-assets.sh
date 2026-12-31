#!/usr/bin/env bash
# Zet de webversie in de Android-bundel (app/src/main/assets/).
#
# De lijst met bestanden wordt uit index.html zelf gehaald: een script dat de
# pagina laadt maar dat hier vergeten wordt, zou zonder deze controle stil in de
# APK ontbreken.
set -eu
cd "$(dirname "$0")/.."

DOEL=app/src/main/assets
rm -rf "$DOEL"
mkdir -p "$DOEL"

cp index.html "$DOEL/"

grep -oE '(src|href)="[^"]+"' index.html | sed -E 's/.*="([^"]+)"$/\1/' | while read -r bestand; do
    case "$bestand" in
        http:*|https:*|data:*|'#'*) continue ;;
    esac
    if [ ! -f "$bestand" ]; then
        echo "FOUT: index.html vraagt om $bestand, maar dat bestand staat niet in de map"
        exit 1
    fi
    cp "$bestand" "$DOEL/"
done

for bestand in index.html voortgang.js winkel.js geluid.js tammi-schil.js beelden.js spel.js spel.css manifest.json icon.svg; do
    if [ ! -s "$DOEL/$bestand" ]; then
        echo "FOUT: $bestand is niet in de bundel terechtgekomen"
        exit 1
    fi
done

echo "--- gebundelde bestanden ---"
ls -l "$DOEL"
echo "--- groottes ---"
wc -c "$DOEL"/*.js "$DOEL"/*.css "$DOEL"/*.html | tail -1
