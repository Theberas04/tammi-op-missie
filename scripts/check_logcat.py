"""Controleert het logboek van de rooktest op het toestel.

Gebruik: python3 scripts/check_logcat.py <logcat.txt>

Eist dat de app zelf meldt dat de bundel klaar is (negentien beelden, 2000 missies),
dat elke gevraagde missie ook echt begon, en dat er geen crash in het logboek staat.
Zonder deze controle kan een lege of halfgeladen WebView toch een groene ronde
opleveren.
"""

import pathlib
import sys

MARKERS = (
    "TAMMI_KLAAR missies=2000 beelden=19",
    "TAMMI_SPEELT missie=3 schatten=",
    "TAMMI_SPEELT missie=2000 schatten=",
)
# Alleen echte crashes tellen. Let op: het toestel zelf schrijft ook
# "D AndroidRuntime: Shutting down VM" in het logboek (bij het starten van de
# emulator, vóór onze app). Dat is geen crash; daarom kijken we naar het niveau en
# de tekst, niet naar de naam alleen.
CRASH = (
    "FATAL EXCEPTION",
    "E AndroidRuntime:",
    "ANR in nl.werdens.tammi",
)


def main():
    pad = pathlib.Path(sys.argv[1])
    tekst = pad.read_text(errors="replace")
    regels = tekst.splitlines()

    for marker in MARKERS:
        treffers = [r for r in regels if marker in r]
        if not treffers:
            staart = "\n".join(regels[-15:])
            raise SystemExit(f"marker {marker!r} ontbreekt in {pad.name}; laatste regels:\n{staart}")
        print(f"gevonden: {treffers[-1].strip()}")

    for vorm in CRASH:
        if vorm in tekst:
            raise SystemExit(f"het logboek bevat {vorm!r}; de app is gecrasht")

    geschrapt = [r for r in regels if "TAMMI_TRAAG" in r]
    if geschrapt:
        raise SystemExit("de bundel kwam niet op tijd klaar: " + geschrapt[-1].strip())

    print(f"{pad.name}: klaar-melding, twee missies en geen crash — de rooktest is geslaagd")


if __name__ == "__main__":
    main()
