#!/usr/bin/env python3
"""Controleert de ingebakken beelden (beelden.js) op roze randen en dekking.

Gebruik:  python3 tools/check_beelden.py [beelden.js]

De sprites komen uit een generator met een roze achtergrond. Als er bij het
verkleinen of bij het vrijmaken iets misgaat, blijft er een roze randje of een
paarse gloed langs een steen staan -- precies wat je op een telefoon meteen ziet.
Deze controle pakt de beelden uit beelden.js en telt zulke plekken. Zonder deze
controle kan een nieuw beeld met roze rand zo in de app belanden.

Werkt met ffmpeg (dat deze repo toch al gebruikt) en zonder extra pakketten.
"""
import base64
import os
import re
import subprocess
import sys
import tempfile

PAARS_OVER = 12      # zoveel meer rood en blauw dan groen: roze gloed
PAARS_MIN = 40       # onder deze waarde is het grijs, geen roze
PAARS_MAX = 2        # een enkele losse pixel valt niet op; het gaat om randen en stroken
MIN_DOORZICHTIG = 2  # procent van het beeld dat leeg hoort te zijn
# Eén beeld is zelf paars: de paarse schat is een paars speeltje, dus langs zijn
# eigen rand horen paarse pixels te staan. Voor de rest hoort het aantal nul te zijn.
UITZONDERING = {
    "schat-speelgoed": "deze schat is zelf paars",
    # De verjaardagsvacht heeft een roze-geel feesthoedje en confetti:
    # die kleuren horen erbij en mogen als 'paars' worden geteld.
    "tammi-verjaardag-loop": "confetti en feesthoedje bevatten roze",
    "tammi-verjaardag-snuffel": "confetti en feesthoedje bevatten roze",
    "tammi-verjaardag-front": "confetti en feesthoedje bevatten roze",
}
VERWACHT = {
    "bloem", "bodem", "boom-den", "boom-loof", "bosje", "mayra", "paddestoel", "rots",
    "schat-bal", "schat-bot", "schat-speelgoed", "strunk", "tammi-front", "tammi-loop",
    "tammi-snuffel", "varen",
    "tammi-verjaardag-loop", "tammi-verjaardag-snuffel", "tammi-verjaardag-front",
}


def lees_beelden(pad):
    with open(pad, encoding="utf-8") as f:
        bron = f.read()
    uit = {}
    for naam, soort, data in re.findall(
            r'"([a-z0-9-]+)":\s*"data:image/([a-z]+);base64,([A-Za-z0-9+/=]+)"', bron):
        uit[naam] = (soort, base64.b64decode(data))
    return uit


def ontleed(pad):
    maat = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0",
                           "-show_entries", "stream=width,height,pix_fmt",
                           "-of", "csv=p=0", pad], capture_output=True, text=True).stdout.strip()
    delen = maat.split(",")
    if len(delen) < 2:
        raise SystemExit("kon de maat van %s niet lezen: %r" % (pad, maat))
    breed, hoog = int(delen[0]), int(delen[1])
    fmt = delen[2] if len(delen) > 2 else ""
    ruw = subprocess.run(["ffmpeg", "-v", "error", "-i", pad, "-f", "rawvideo",
                          "-pix_fmt", "rgba", "-"], capture_output=True, check=True).stdout
    return breed, hoog, fmt, ruw


def heeft_alpha(fmt):
    """Heeft deze pixelvorm een alfakanaal?"""
    if fmt in ("rgba", "bgra", "argb", "abgr", "rgba64", "bgra64", "ya8", "ya16", "gbrap"):
        return True
    return fmt.startswith("yuva") or fmt.startswith("ya")


def keur(naam, soort, inhoud, mapje):
    """Keur één beeld en geef (goed, bericht) terug."""
    pad = os.path.join(mapje, naam + "." + soort)
    with open(pad, "wb") as f:
        f.write(inhoud)
    breed, hoog, fmt, ruw = ontleed(pad)
    if breed < 8 or hoog < 8:
        return False, "%s: het beeld is te klein (%dx%d)" % (naam, breed, hoog)
    # De bodem is de grondtextuur; die hoort juist geen doorzichtigheid te hebben.
    if naam != "bodem" and not heeft_alpha(fmt):
        return False, "%s: het beeld heeft geen doorzichtigheid (pix_fmt %s)" % (naam, fmt)
    # Welke plekken liggen aan de rand (binnen twee pixels van een lege plek)? Alleen
    # daar kan een roze randje zitten. Een paarse schat midden in het beeld is geen
    # fout maar het onderwerp zelf.
    rand = bytearray(breed * hoog)
    leeg = 0
    totaal = breed * hoog
    for y in range(hoog):
        for x in range(breed):
            if not ruw[(y * breed + x) * 4 + 3]:
                leeg += 1
                for dy in range(-2, 3):
                    yy = y + dy
                    if yy < 0 or yy >= hoog:
                        continue
                    for dx in range(-2, 3):
                        xx = x + dx
                        if xx < 0 or xx >= breed:
                            continue
                        rand[yy * breed + xx] = 1
    paars = 0
    for plek in range(totaal):
        if not rand[plek]:
            continue
        i = plek * 4
        r, g, b, a = ruw[i], ruw[i + 1], ruw[i + 2], ruw[i + 3]
        if a > 8 and (min(r, b) - g) > PAARS_OVER and min(r, b) > PAARS_MIN:
            paars += 1
    if paars > PAARS_MAX and naam not in UITZONDERING:
        return False, "%s: %d paarse randpixels (roze gloed langs de rand)" % (naam, paars)
    if naam != "bodem" and leeg * 100 < totaal * MIN_DOORZICHTIG:
        return False, ("%s: bijna niets van het beeld is doorzichtig (%d%%), "
                       "dan is de achtergrond niet weggehaald" % (naam, leeg * 100 // totaal))
    if naam in UITZONDERING:
        return True, "%s %dx%d, %d%% leeg (%s; %d paarse pixels horen erbij)" % (
            naam, breed, hoog, leeg * 100 // totaal, UITZONDERING[naam], paars)
    return True, "%s %dx%d, %d%% leeg" % (naam, breed, hoog, leeg * 100 // totaal)


def main(argv):
    pad = argv[1] if len(argv) > 1 else "beelden.js"
    beelden = lees_beelden(pad)
    if not beelden:
        print("FOUT: geen beelden gevonden in " + pad)
        return 1
    ontbreekt = VERWACHT - set(beelden)
    if ontbreekt:
        print("FOUT: deze beelden staan niet in de bundel: " + ", ".join(sorted(ontbreekt)))
        return 1
    fouten = []
    with tempfile.TemporaryDirectory() as mapje:
        for naam in sorted(beelden):
            soort, inhoud = beelden[naam]
            goed, bericht = keur(naam, soort, inhoud, mapje)
            print(("OK   " if goed else "FOUT ") + bericht)
            if not goed:
                fouten.append(naam)
    if fouten:
        print("FOUT: %d van %d beelden deugen niet" % (len(fouten), len(beelden)))
        return 1
    print("Alle %d beelden zijn schoon." % len(beelden))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
