#!/usr/bin/env python3
"""Zelfcontrole van de repo: draait de eigen controles én bewijst dat ze kúnnen falen.

Gebruik:  python3 tools/zelfcontrole.py

Een controle die altijd groen is, bewijst niets. Daarom laat dit script elke
controle ook met opzet op iets slechts los en eist dat hij dan omvalt.
"""

import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
from pnghulp import ihdr, write_png  # noqa: E402

PROBLEMEN = []
PY = sys.executable or "python3"
# De spelcode en de pagina, zodat de controles er iets over kunnen zeggen.
SPELBRON = (ROOT / "spel.js").read_text()


def meld(goed, bericht):
    print(("OK   " if goed else "FOUT ") + bericht)
    if not goed:
        PROBLEMEN.append(bericht)


def draai(cmd):
    return subprocess.run([str(c) for c in cmd], cwd=str(ROOT), capture_output=True, text=True)


def valt_om(cmd):
    return draai(cmd).returncode != 0


def zoek_javac():
    gevonden = shutil.which("javac")
    if gevonden:
        return gevonden
    kandidaten = sorted((Path.home() / ".local/jdk").glob("*/bin/javac"))
    return str(kandidaten[-1]) if kandidaten else None


def main():
    # 0. ffmpeg is nodig. Zonder deze controle valt de zelfcontrole om met een
    #    onbegrijpelijke Python-foutmelding midden in een latere stap (dat is op
    #    de bouwmachine echt gebeurd: daar staat ffmpeg niet standaard op).
    if shutil.which("ffmpeg") is None:
        print("FOUT: ffmpeg staat niet op deze machine.")
        print("  De beeldcontrole en de schermafdrukken kunnen zonder ffmpeg niet draaien.")
        print("  Op Debian/Ubuntu:  sudo apt-get install -y ffmpeg")
        print("  In de bouwstraat hoort een stap 'Hulpmiddelen installeren' te staan.")
        return 1

    # 1. De nodige bestanden staan er.
    nodig = ["index.html", "spel.js", "beelden.js", "spel.css", "tammi-schil.js",
             "manifest.json", "icon.svg", "version.txt",
             "app/src/main/AndroidManifest.xml",
             "app/src/main/java/nl/werdens/tammi/MainActivity.java",
             "app/src/main/java/nl/werdens/tammi/Schermen.java",
             "app/src/main/res/drawable-nodpi/ic_launcher_foreground.png"]
    ontbreekt = [p for p in nodig if not (ROOT / p).is_file()]
    meld(not ontbreekt, f"alle bestanden aanwezig ({len(nodig)} gecontroleerd)"
         + (f"; ontbreekt: {ontbreekt}" if ontbreekt else ""))

    # 2. De pictogrammen hebben de juiste maat.
    maten = {"mipmap-mdpi": 48, "mipmap-hdpi": 72, "mipmap-xhdpi": 96,
             "mipmap-xxhdpi": 144, "mipmap-xxxhdpi": 192}
    fout = []
    for map_, maat in maten.items():
        for naam in ("ic_launcher.png", "ic_launcher_round.png"):
            pad = ROOT / "app/src/main/res" / map_ / naam
            if not pad.is_file() or ihdr(pad) != (maat, maat):
                fout.append(f"{map_}/{naam}")
    voorgrond = ROOT / "app/src/main/res/drawable-nodpi/ic_launcher_foreground.png"
    if not voorgrond.is_file() or ihdr(voorgrond) != (432, 432):
        fout.append("ic_launcher_foreground.png")
    meld(not fout, "pictogrammen hebben de juiste maat" + (f"; fout: {fout}" if fout else ""))

    # 3. De proeven op de missietabel en de pagina.
    uit = draai(["node", "--test", "tests/missies.test.js"])
    meld(uit.returncode == 0, "node --test tests/missies.test.js")
    if uit.returncode != 0:
        print((uit.stdout + uit.stderr)[-2000:])

    # 4. De Java-proef op de schermnamen (alleen als er een jdk is).
    javac = zoek_javac()
    if javac is None:
        print("LET OP: geen javac gevonden; de proef op Schermen wordt overgeslagen")
    else:
        with tempfile.TemporaryDirectory() as tijdelijk:
            bron = [ROOT / "tests/nl/werdens/tammi/SchermenTest.java",
                    ROOT / "app/src/main/java/nl/werdens/tammi/Schermen.java"]
            samen = draai([javac, "-d", tijdelijk] + bron)
            if samen.returncode != 0:
                meld(False, "SchermenTest.java compileert niet: " + samen.stderr[-400:])
            else:
                loop = draai([Path(javac).with_name("java"), "-cp", tijdelijk,
                              "nl.werdens.tammi.SchermenTest"])
                laatste = (loop.stdout.strip().splitlines() or ["(geen uitvoer)"])[-1]
                meld(loop.returncode == 0, "SchermenTest: " + laatste)

    # 4b. De aanroep in de app moet bij de proef passen. Dit ging eerder mis: de
    # proef keurde "speel3" goed, terwijl de app met `-e missie 3` een kaal nummer
    # doorgeeft, waardoor de rooktest op het toestel bleef hangen zonder foutmelding.
    hoofd = (ROOT / "app/src/main/java/nl/werdens/tammi/MainActivity.java").read_text()
    meld('Schermen.uit(intent.getStringExtra("missie"), HOOGSTE_MISSIE)' in hoofd,
         "MainActivity geeft het missie-extra zo door als de proef verwacht")
    proef = (ROOT / "tests/nl/werdens/tammi/SchermenTest.java").read_text()
    meld('moetKloppen.put("3", "#speel3")' in proef,
         "de proef gebruikt hetzelfde soort waarde als de aanroep (een kaal nummer)")
    # De missiegrens staat op drie plekken: in de app, in de proef en in de
    # missietabel. Die liepen eerder uit elkaar: de rooktest vroeg missie 750 aan
    # terwijl de app bij 500 ophield, waardoor het spel niet eens begon.
    grens_app = re.search(r"HOOGSTE_MISSIE\s*=\s*(\d+)", hoofd)
    grens_proef = re.search(r"int\s+hoogste\s*=\s*(\d+)", proef)
    grens_spel = re.search(r"AANTAL_MISSIES\s*=\s*(\d+)", SPELBRON)
    if not (grens_app and grens_proef and grens_spel):
        meld(False, "de missiegrens is niet in alle drie de bestanden te vinden")
    else:
        meld(grens_app.group(1) == grens_proef.group(1) == grens_spel.group(1),
             "de missiegrens in de app, in de proef en in de missietabel lopen gelijk"
             f" ({grens_app.group(1)} / {grens_proef.group(1)} / {grens_spel.group(1)})")

    # 5. De fotocontrole valt om op een egaal vlak; een echte foto keurt hij goed.
    with tempfile.TemporaryDirectory() as tijdelijk:
        leeg = Path(tijdelijk) / "leeg.png"
        write_png(leeg, 200, 400, [b"\xf0\xf0\xf0\xff" * 200 for _ in range(400)])
        meld(valt_om([PY, "scripts/check_screenshot.py", leeg]),
             "check_screenshot.py keurt een egaal vlak af")

        echte_fotos = sorted((ROOT / "docs/emulator").glob("*.png"))
        if echte_fotos:
            meld(not valt_om([PY, "scripts/check_screenshot.py", echte_fotos[0]]),
                 f"check_screenshot.py keurt {echte_fotos[0].name} goed")
        else:
            print("LET OP: nog geen schermafdruk in docs/emulator; die controle wordt overgeslagen")

    # 6. De markercontrole valt om zonder marker en slaagt met marker.
    with tempfile.TemporaryDirectory() as tijdelijk:
        zonder = Path(tijdelijk) / "zonder.txt"
        met = Path(tijdelijk) / "met.txt"
        zonder.write_text("I/AndroidRuntime: iets anders\n")
        met.write_text("I/TammiConsole: TAMMI_KLAAR missies=2000 beelden=19 missie=1\n")
        meld(valt_om([PY, "scripts/check_marker.py", zonder, "TAMMI_KLAAR"]),
             "check_marker.py valt om zonder marker")
        meld(not valt_om([PY, "scripts/check_marker.py", met, "TAMMI_KLAAR"]),
             "check_marker.py slaagt met marker")

    # 7. De logboekcontrole van de rooktest valt om bij een crash, maar niet op de
    # regel die het toestel zelf schrijft.
    with tempfile.TemporaryDirectory() as tijdelijk:
        goed = Path(tijdelijk) / "goed.txt"
        toestel = Path(tijdelijk) / "toestel.txt"
        crash = Path(tijdelijk) / "crash.txt"
        basis = ("I/TammiConsole: TAMMI_KLAAR missies=2000 beelden=19 missie=1\n"
                 "I/TammiConsole: TAMMI_SPEELT missie=3 schatten=5 wereld=1200x880\n"
                 "I/TammiConsole: TAMMI_SPEELT missie=2000 schatten=25 wereld=3620x2684\n")
        goed.write_text(basis)
        # Dit schrijft de emulator zelf, vóór onze app; het is geen crash.
        toestel.write_text("D/AndroidRuntime: Shutting down VM\n" + basis)
        crash.write_text(basis + "E/AndroidRuntime: FATAL EXCEPTION: main\n")
        meld(not valt_om([PY, "scripts/check_logcat.py", goed]),
             "check_logcat.py slaagt op een schoon logboek")
        meld(not valt_om([PY, "scripts/check_logcat.py", toestel]),
             "check_logcat.py valt niet om op de afsluitregel van het toestel zelf")
        meld(valt_om([PY, "scripts/check_logcat.py", crash]),
             "check_logcat.py valt om bij een crash")

    # 8. Elk beeld in de bundel is schoon: geen roze rand meer langs een steen of
    #    een struik. En die controle valt echt om: we stoppen met opzet een roze
    #    rand in de echte bundel en eisen dat hij dan rood wordt.
    meld(not valt_om([PY, "tools/check_beelden.py"]),
         "check_beelden.py keurt de ingebakken beelden goed")
    with tempfile.TemporaryDirectory() as tijdelijk:
        png = Path(tijdelijk) / "roze.png"
        webp = Path(tijdelijk) / "roze.webp"
        # Een nepsteen: een roze blok met een doorzichtige rand eromheen.
        rij = b"\x00\x00\x00\x00" * 4 + b"\xe0\x60\xc0\xff" * 24 + b"\x00\x00\x00\x00" * 4
        write_png(png, 32, 32, [rij for _ in range(32)])
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(png), "-c:v", "libwebp",
                        "-pix_fmt", "yuva444p", "-quality", "95", str(webp)], check=True)
        import base64 as b64
        roze = b64.b64encode(webp.read_bytes()).decode()
        echt = (ROOT / "beelden.js").read_text(encoding="utf-8")
        nep = Path(tijdelijk) / "beelden.js"
        nep.write_text(re.sub(r'("rots":\s*")[^"]+(")',
                              lambda m: m.group(1) + "data:image/webp;base64," + roze + m.group(2),
                              echt, count=1), encoding="utf-8")
        meld(valt_om([PY, "tools/check_beelden.py", str(nep)]),
             "check_beelden.py valt om op een beeld met een roze rand")

    # 9. De bundelstap levert alle bestanden die de pagina vraagt.
    uit = draai(["bash", "scripts/bundel-assets.sh"])
    meld(uit.returncode == 0, "scripts/bundel-assets.sh bundelt alle bestanden uit index.html")
    if uit.returncode != 0:
        print((uit.stdout + uit.stderr)[-2000:])

    print()
    if PROBLEMEN:
        print(f"{len(PROBLEMEN)} probleem(en):")
        for p in PROBLEMEN:
            print("  - " + p)
        return 1
    print("Alles in orde.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
