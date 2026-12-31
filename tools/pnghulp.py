"""Kleine PNG-hulpjes op de standaardbibliotheek (geen Pillow nodig).

Gebruikt door tools/maak-iconen.py en tools/zelfcontrole.py.
"""
import struct
import zlib
from pathlib import Path


def ihdr(path):
    """Leest alleen de breedte en hoogte uit de IHDR van een PNG."""
    data = Path(path).read_bytes()
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        raise SystemExit(f"{path} is geen PNG-bestand")
    return struct.unpack(">II", data[16:24])


def read_png(path):
    """Leest een 8-bits RGB- of RGBA-PNG en geeft (breedte, hoogte, rijen) terug."""
    data = Path(path).read_bytes()
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        raise SystemExit(f"{path} is geen PNG-bestand")
    width = height = None
    colour_type = None
    idat = bytearray()
    pos = 8
    while pos < len(data):
        length, kind = struct.unpack(">I4s", data[pos:pos + 8])
        payload = data[pos + 8:pos + 8 + length]
        pos += 12 + length
        if kind == b"IHDR":
            width, height, depth, colour_type = struct.unpack(">IIBB", payload[:10])
            if depth != 8 or colour_type not in (2, 6):
                raise SystemExit("het bronbeeld moet een 8-bits RGB- of RGBA-PNG zijn")
        elif kind == b"IDAT":
            idat += payload
        elif kind == b"IEND":
            break
    channels = {2: 3, 6: 4}[colour_type]
    stride = width * channels
    raw = zlib.decompress(bytes(idat))
    rows = []
    previous = bytearray(stride)
    offset = 0
    for _ in range(height):
        filter_type = raw[offset]
        offset += 1
        line = bytearray(raw[offset:offset + stride])
        offset += stride
        for i in range(stride):
            left = line[i - channels] if i >= channels else 0
            up = previous[i]
            up_left = previous[i - channels] if i >= channels else 0
            value = line[i]
            if filter_type == 1:
                value += left
            elif filter_type == 2:
                value += up
            elif filter_type == 3:
                value += (left + up) // 2
            elif filter_type == 4:
                estimate = left + up - up_left
                pa, pb, pc = abs(estimate - left), abs(estimate - up), abs(estimate - up_left)
                value += left if (pa <= pb and pa <= pc) else (up if pb <= pc else up_left)
            line[i] = value & 0xFF
        previous = line
        if channels == 4:
            rows.append(bytes(line))
        else:
            expanded = bytearray(width * 4)
            for x in range(width):
                expanded[x * 4:x * 4 + 3] = line[x * 3:x * 3 + 3]
                expanded[x * 4 + 3] = 255
            rows.append(bytes(expanded))
    return width, height, rows


def write_png(path, width, height, pixels):
    """Schrijft een RGBA-PNG met filter 0 per regel."""
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    raw = bytearray()
    for y in range(height):
        raw.append(0)
        raw += bytes(pixels[y])
    if len(raw) != height * (1 + width * 4):
        raise SystemExit(f"write_png: {len(raw)} bytes voor {width}x{height} klopt niet")

    def chunk(kind, payload):
        body = kind + payload
        return struct.pack(">I", len(payload)) + body + struct.pack(">I", zlib.crc32(body) & 0xFFFFFFFF)

    header = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    path.write_bytes(
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", header)
        + chunk(b"IDAT", zlib.compress(bytes(raw), 9))
        + chunk(b"IEND", b"")
    )


def box_resize(src, src_w, src_h, dst_w, dst_h):
    """Hoogwaardige verkleining: elk doelblok wordt het met alpha gewogen gemiddelde."""
    out = []
    for dy in range(dst_h):
        y0, y1 = dy * src_h / dst_h, (dy + 1) * src_h / dst_h
        row = bytearray(dst_w * 4)
        for dx in range(dst_w):
            x0, x1 = dx * src_w / dst_w, (dx + 1) * src_w / dst_w
            r = g = b = a = 0.0
            total = 0.0
            for sy in range(int(y0), max(int(y0) + 1, int(y1 + 0.999))):
                base = src[sy]
                coverage_y = min(y1, sy + 1) - max(y0, sy)
                for sx in range(int(x0), max(int(x0) + 1, int(x1 + 0.999))):
                    coverage = coverage_y * (min(x1, sx + 1) - max(x0, sx))
                    i = sx * 4
                    alpha = base[i + 3]
                    r += base[i] * alpha * coverage
                    g += base[i + 1] * alpha * coverage
                    b += base[i + 2] * alpha * coverage
                    a += alpha * coverage
                    total += coverage
            j = dx * 4
            if a > 0:
                row[j] = int(round(r / a))
                row[j + 1] = int(round(g / a))
                row[j + 2] = int(round(b / a))
            row[j + 3] = int(round(a / total)) if total else 0
        out.append(bytes(row))
    return out
