#!/usr/bin/env python3
"""Maakt alle app-pictogrammen uit branding/tammi-front.png.

Alleen de standaardbibliotheek (plus tools/pnghulp.py): het portret van Tammi
wordt ingelezen, verkleind en opnieuw weggeschreven als PNG. Draai dit na elke
wijziging van het bronbeeld:

    python3 tools/maak-iconen.py

Het script tekent:
  * mipmap-<dpi>/ic_launcher.png        vierkant pictogram op een bosgroene kaart
  * mipmap-<dpi>/ic_launcher_round.png  rond pictogram op een bosgroene schijf
  * drawable-nodpi/ic_launcher_foreground.png  losse voorgrond voor Android 8+
  * icon.svg                            hetzelfde pictogram voor de browserversie

Het bronbeeld moet een 8-bits RGBA-PNG zijn met een doorzichtige achtergrond
(zo komt het uit de spelbundel: de roze achtergrond is er daar al uitgehaald).
"""
import base64
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pnghulp import box_resize, ihdr, read_png, write_png  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "branding" / "tammi-front.png"
RES = ROOT / "app" / "src" / "main" / "res"

DENSITIES = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}
# Bosgroene plaat: de oranje vacht van Tammi steekt daar het beste tegen af.
PLATE = (47, 107, 58, 255)
PLATE_HEX = "#2f6b3a"


def alpha_fringe_weg(pixels, width, height):
    """Haalt de roze rand weg: doorzichtige buren krijgen de kleur van het onderwerp.

    De bundel bewaart bij doorgaans doorzichtige pixels nog de oude roze kleur.
    Zonder deze stap krijgt het pictogram een roze randje.
    """
    out = [bytearray(row) for row in pixels]
    for y in range(height):
        row = out[y]
        for x in range(width):
            i = x * 4
            if row[i + 3] >= 250:
                continue
            # zoek de dichtstbijzijnde ondoorzichtige buur in een klein venster
            best = None
            best_d = 1e9
            for dy in range(-3, 4):
                for dx in range(-3, 4):
                    nx, ny = x + dx, y + dy
                    if not (0 <= nx < width and 0 <= ny < height):
                        continue
                    buur = out[ny]
                    j = nx * 4
                    if buur[j + 3] < 250:
                        continue
                    d = dx * dx + dy * dy
                    if d < best_d:
                        best_d = d
                        best = (buur[j], buur[j + 1], buur[j + 2])
            if best:
                row[i], row[i + 1], row[i + 2] = best
    return out


def fit(logo, width, height, canvas_w, canvas_h, scale):
    """Zet het beeld geschaald en gecentreerd op een leeg doek."""
    target_h = int(round(canvas_h * scale))
    target_w = max(1, int(round(target_h * width / height)))
    if target_w > canvas_w * scale:
        target_w = int(round(canvas_w * scale))
        target_h = max(1, int(round(target_w * height / width)))
    small = box_resize(logo, width, height, target_w, target_h)
    canvas = [bytearray(canvas_w * 4) for _ in range(canvas_h)]
    x0 = (canvas_w - target_w) // 2
    y0 = (canvas_h - target_h) // 2
    for y in range(target_h):
        src_row = small[y]
        dst = canvas[y0 + y]
        for x in range(target_w):
            i = x * 4
            alpha = src_row[i + 3] / 255
            if alpha == 0:
                continue
            j = (x0 + x) * 4
            dst[j] = int(round(src_row[i] * alpha + dst[j] * (1 - alpha)))
            dst[j + 1] = int(round(src_row[i + 1] * alpha + dst[j + 1] * (1 - alpha)))
            dst[j + 2] = int(round(src_row[i + 2] * alpha + dst[j + 2] * (1 - alpha)))
            dst[j + 3] = max(dst[j + 3], src_row[i + 3])
    return canvas


def plate(size, circle=False):
    """Bosgroene ondergrond: een schijf of een kaart met afgeronde hoeken."""
    uit = [bytearray(size * 4) for _ in range(size)]
    centre = (size - 1) / 2
    radius = size / 2 - 0.5
    corner = size * 0.22
    for y in range(size):
        row = uit[y]
        for x in range(size):
            if circle:
                distance = radius - ((x - centre) ** 2 + (y - centre) ** 2) ** 0.5
                alpha = 255.0 if distance >= 1 else max(0.0, 255.0 * distance)
            else:
                dx = max(0.0, abs(x - centre) - (size / 2 - corner))
                dy = max(0.0, abs(y - centre) - (size / 2 - corner))
                distance = corner - (dx ** 2 + dy ** 2) ** 0.5
                alpha = 255.0 if distance >= 1 else max(0.0, 255.0 * distance)
            i = x * 4
            row[i:i + 4] = bytes(PLATE[:3] + (int(round(alpha)),))
    return uit


def composite(back, marks):
    """Legt het onderwerp over de ondergrond."""
    uit = [bytearray(row) for row in back]
    for y, mark_row in enumerate(marks):
        base = uit[y]
        for x in range(len(mark_row) // 4):
            i = x * 4
            alpha = mark_row[i + 3] / 255
            if alpha == 0:
                continue
            base[i] = int(round(mark_row[i] * alpha + base[i] * (1 - alpha)))
            base[i + 1] = int(round(mark_row[i + 1] * alpha + base[i + 1] * (1 - alpha)))
            base[i + 2] = int(round(mark_row[i + 2] * alpha + base[i + 2] * (1 - alpha)))
            base[i + 3] = max(base[i + 3], mark_row[i + 3])
    return uit


def main():
    if not SOURCE.is_file():
        raise SystemExit(f"het bronbeeld {SOURCE} ontbreekt")
    width, height, logo = read_png(SOURCE)
    logo = alpha_fringe_weg(logo, width, height)
    geschreven = []
    for naam, size in DENSITIES.items():
        map_ = RES / f"mipmap-{naam}"
        pad = map_ / "ic_launcher.png"
        write_png(pad, size, size, composite(plate(size), fit(logo, width, height, size, size, 0.84)))
        geschreven.append((pad, size))
        pad = map_ / "ic_launcher_round.png"
        write_png(pad, size, size, composite(plate(size, circle=True), fit(logo, width, height, size, size, 0.68)))
        geschreven.append((pad, size))
    # Android 8 en hoger knippen zelf een vorm uit de voorgrond; die blijft leeg
    # buiten het veilige midden (62 % van de 432 px).
    voorgrond = RES / "drawable-nodpi" / "ic_launcher_foreground.png"
    write_png(voorgrond, 432, 432, fit(logo, width, height, 432, 432, 288 / 432))
    geschreven.append((voorgrond, 432))

    # Hetzelfde pictogram als svg voor de browserversie.
    schild = base64.b64encode(voorgrond.read_bytes()).decode()
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">'
        f'<rect width="512" height="512" rx="112" fill="{PLATE_HEX}"/>'
        f'<image x="0" y="0" width="512" height="512" href="data:image/png;base64,{schild}"/>'
        "</svg>\n"
    )
    (ROOT / "icon.svg").write_text(svg)

    # Controle: elke geschreven PNG moet precies de gevraagde maat hebben. Een
    # pictogram met de verkeerde maat valt pas op als het op een toestel staat.
    for pad, maat in geschreven:
        if ihdr(pad) != (maat, maat):
            raise SystemExit(f"{pad} heeft maat {ihdr(pad)}, verwacht {maat}x{maat}")
        print(f"{pad.relative_to(ROOT)}  {pad.stat().st_size} bytes")
    print(f"icon.svg  {(ROOT / 'icon.svg').stat().st_size} bytes")


if __name__ == "__main__":
    sys.exit(main())
