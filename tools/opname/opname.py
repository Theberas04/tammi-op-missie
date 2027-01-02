#!/usr/bin/env python3
"""Opname-programma voor Mayra's stem.

Draait met alleen de standaardbibliotheek van Python, geen pakketten nodig.

Gebruik:
    python3 tools/opname/opname.py                    # gewoon http
    python3 tools/opname/opname.py --cert certificaat.pem   # https (voor de microfoon)

De opnamen komen NIET in het project te staan (het is een publieke map). Ze gaan
naar de map die je met --map opgeeft, standaard /home/hermes/stem/opnamen.
Elke opname wordt meteen schoongemaakt: stilte eraf, geluid genormaliseerd,
22050 Hz mono, als .wav en .mp3.
"""

import argparse
import json
import os
import re
import ssl
import subprocess
import sys
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

HIER = os.path.dirname(os.path.abspath(__file__))
ZINNEN = os.path.join(HIER, "zinnen.json")
PAGINA = os.path.join(HIER, "index.html")

# Een opname mag niet te kort en niet te lang zijn. Buiten deze grenzen waarschuwen we.
MIN_DUUR = 0.5
MAX_DUUR = 20.0


def ffmpeg(*args):
    """Draait ffmpeg en geeft (gelukt, uitvoer) terug."""
    try:
        uit = subprocess.run(
            ["ffmpeg", "-hide_banner", *args],
            capture_output=True, text=True, timeout=120,
        )
        return uit.returncode == 0, (uit.stderr or "") + (uit.stdout or "")
    except (OSError, subprocess.TimeoutExpired) as e:
        return False, str(e)


def meet(pad):
    """Duur in seconden en het gemiddelde geluidsniveau van een bestand."""
    duur = 0.0
    try:
        uit = subprocess.run(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration",
             "-of", "csv=p=0", pad],
            capture_output=True, text=True, timeout=60,
        )
        duur = float(uit.stdout.strip() or 0)
    except (OSError, ValueError, subprocess.TimeoutExpired):
        pass
    niveau = None
    m = re.search(r"mean_volume:\s*(-?[\d.]+) dB", ffmpeg("-i", pad, "-af", "volumedetect", "-f", "null", "-")[1])
    if m:
        niveau = float(m.group(1))
    return duur, niveau


def schoonmaken(ruw, uit_wav, uit_mp3):
    """Stilte eraf, normaliseren, 22050 Hz mono. Geeft een melding of None."""
    gelukt, log = ffmpeg(
        "-y", "-i", ruw,
        "-af", "silenceremove=start_periods=1:start_silence=0.1:start_threshold=-45dB,"
               "loudnorm=I=-18:TP=-1.5:LRA=11",
        "-ar", "22050", "-ac", "1", "-c:a", "pcm_s16le", uit_wav,
    )
    if not gelukt:
        return f"schoonmaken mislukt: {log.strip()[-200:]}"
    gelukt, log = ffmpeg("-y", "-i", uit_wav, "-ac", "1", "-ar", "44100",
                         "-b:a", "128k", uit_mp3)
    if not gelukt:
        return f"mp3 maken mislukt: {log.strip()[-200:]}"
    return None


class Behandelaar(BaseHTTPRequestHandler):
    server_version = "OpnameProgramma/1.0"

    def _stuur(self, code, inhoud, soort="text/plain; charset=utf-8"):
        if isinstance(inhoud, str):
            inhoud = inhoud.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", soort)
        self.send_header("Content-Length", str(len(inhoud)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(inhoud)

    def _json(self, gegevens, code=200):
        self._stuur(code, json.dumps(gegevens, ensure_ascii=False), "application/json; charset=utf-8")

    # ---------------------------------------------------------------- ophalen
    def do_GET(self):
        pad = urlparse(self.path).path
        if pad in ("/", "/index.html"):
            try:
                with open(PAGINA, "rb") as f:
                    return self._stuur(200, f.read(), "text/html; charset=utf-8")
            except OSError as e:
                return self._stuur(500, f"pagina niet gevonden: {e}")
        if pad == "/zinnen.json":
            with open(ZINNEN, "rb") as f:
                return self._stuur(200, f.read(), "application/json; charset=utf-8")
        if pad == "/status":
            return self._json(self._status())
        if pad.startswith("/audio/"):
            naam = os.path.basename(pad[len("/audio/"):])
            heel = os.path.join(self.server.opnamemap, naam)
            if not os.path.exists(heel):
                return self._stuur(404, "niet gevonden")
            soort = "audio/mpeg" if naam.endswith(".mp3") else "audio/wav"
            with open(heel, "rb") as f:
                return self._stuur(200, f.read(), soort)
        return self._stuur(404, "onbekend adres")

    def _status(self):
        uit = {}
        for zin in self._zinnen()["zinnen"]:
            wav = os.path.join(self.server.opnamemap, zin["id"] + ".wav")
            if os.path.exists(wav):
                duur, niveau = meet(wav)
                uit[zin["id"]] = {"duur": round(duur, 2), "niveau": niveau}
        return uit

    def _zinnen(self):
        with open(ZINNEN, encoding="utf-8") as f:
            return json.load(f)

    def _bekende_ids(self):
        return {z["id"] for z in self._zinnen()["zinnen"]}

    # ---------------------------------------------------------------- opslaan
    def do_POST(self):
        pad = urlparse(self.path).path
        if pad != "/bewaar":
            return self._stuur(404, "onbekend adres")
        zin_id = (parse_qs(urlparse(self.path).query).get("id") or [""])[0]
        if not re.fullmatch(r"[a-z0-9-]{2,40}", zin_id or ""):
            return self._json({"ok": False, "fout": "ongeldige zinnen-id"}, 400)
        if zin_id not in self._bekende_ids():
            return self._json({"ok": False, "fout": "deze zin bestaat niet in de lijst"}, 400)

        lengte = int(self.headers.get("Content-Length") or 0)
        if lengte <= 0 or lengte > 60 * 1024 * 1024:
            return self._json({"ok": False, "fout": "leeg of te groot bestand"}, 400)
        gegevens = self.rfile.read(lengte)

        soort = (self.headers.get("Content-Type") or "").lower()
        if "wav" in soort:
            ext = "wav"
        elif "mp4" in soort or "m4a" in soort or "aac" in soort:
            ext = "m4a"
        elif "ogg" in soort:
            ext = "ogg"
        else:
            ext = "webm"

        ruwmap = os.path.join(self.server.opnamemap, "ruw")
        os.makedirs(ruwmap, exist_ok=True)
        ruw = os.path.join(ruwmap, f"{zin_id}.{ext}")
        with open(ruw, "wb") as f:
            f.write(gegevens)

        wav = os.path.join(self.server.opnamemap, f"{zin_id}.wav")
        mp3 = os.path.join(self.server.opnamemap, f"{zin_id}.mp3")
        fout = schoonmaken(ruw, wav, mp3)
        if fout:
            return self._json({"ok": False, "fout": fout}, 500)

        duur, niveau = meet(wav)
        waarschuwingen = []
        if duur < MIN_DUUR:
            waarschuwingen.append("wel heel kort")
        if duur > MAX_DUUR:
            waarschuwingen.append("wel heel lang, misschien te laat gestopt")
        if niveau is not None and niveau < -35:
            waarschuwingen.append("heel zacht opgenomen")
        if niveau is not None and niveau > -8:
            waarschuwingen.append("bijna te hard, kan kraken")

        # Audiobestanden niet in de publieke projectmap laten staan.
        open(os.path.join(self.server.opnamemap, ".niet-in-git"), "w").close()

        print(f"  bewaard: {zin_id}  {duur:.1f}s  {niveau} dB"
              + (f"  LET OP: {', '.join(waarschuwingen)}" if waarschuwingen else ""), flush=True)
        return self._json({"ok": True, "duur": round(duur, 2), "niveau": niveau,
                           "waarschuwingen": waarschuwingen})

    def do_DELETE(self):
        zin_id = (parse_qs(urlparse(self.path).query).get("id") or [""])[0]
        if not re.fullmatch(r"[a-z0-9-]{2,40}", zin_id or ""):
            return self._json({"ok": False, "fout": "ongeldige zinnen-id"}, 400)
        verwijderd = []
        for naam in (f"{zin_id}.wav", f"{zin_id}.mp3"):
            heel = os.path.join(self.server.opnamemap, naam)
            if os.path.exists(heel):
                os.remove(heel)
                verwijderd.append(naam)
        return self._json({"ok": True, "verwijderd": verwijderd})

    def log_message(self, patroon, *args):
        if "bewaar" in self.path or "status" in self.path:
            sys.stderr.write("  %s\n" % (patroon % args))


def main():
    p = argparse.ArgumentParser(description="Opname-programma voor Mayra's stem")
    p.add_argument("--poort", type=int, default=8300)
    p.add_argument("--map", default="/home/hermes/stem/opnamen",
                   help="waar de opnamen bewaard worden")
    p.add_argument("--cert", default=None, help="pad naar een certificaatbestand (https)")
    p.add_argument("--adres", default="0.0.0.0")
    args = p.parse_args()

    os.makedirs(args.map, exist_ok=True)
    server = ThreadingHTTPServer((args.adres, args.poort), Behandelaar)
    server.opnamemap = args.map

    schema = "http"
    if args.cert:
        context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        context.load_cert_chain(args.cert)
        server.socket = context.wrap_socket(server.socket, server_side=True)
        schema = "https"

    aantal = len(json.load(open(ZINNEN, encoding="utf-8"))["zinnen"])
    print(f"Opname-programma draait op {schema}://{args.adres}:{args.poort}")
    print(f"  {aantal} zinnen | opnamen gaan naar {args.map}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\ngestopt")


if __name__ == "__main__":
    main()
