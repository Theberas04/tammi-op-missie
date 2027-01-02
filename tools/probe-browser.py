#!/usr/bin/env python3
"""Korte probe: laadt het spel in een echte browser en leest de toestand uit."""
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time

sys.path.insert(0, os.path.expanduser("~/tools"))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import CDP  # noqa: E402
from maak_schermafbeeldingen import chromium_pad, nieuwe_tab  # noqa: E402


def main():
    url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8199/index.html"
    chrome = chromium_pad()
    profiel = tempfile.mkdtemp(prefix="tammi-probe-")
    omgeving = dict(os.environ)
    omgeving["LD_LIBRARY_PATH"] = ":".join([
        os.path.expanduser("~/.local/lib"),
        os.path.expanduser("~/.local/chromelibs/root/usr/lib/x86_64-linux-gnu"),
        os.path.expanduser("~/.local/chromedeps/root/usr/lib/x86_64-linux-gnu"),
        omgeving.get("LD_LIBRARY_PATH", ""),
    ])
    omgeving["FONTCONFIG_FILE"] = os.path.expanduser("~/.local/fontconfig/fonts.conf")
    proces = subprocess.Popen([
        chrome, "--headless=new", "--remote-debugging-port=0",
        f"--user-data-dir={profiel}", "--no-sandbox", "--disable-gpu",
        "--disable-dev-shm-usage", "about:blank",
    ], env=omgeving, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    poortbestand = os.path.join(profiel, "DevToolsActivePort")
    for _ in range(60):
        if os.path.exists(poortbestand):
            break
        time.sleep(0.25)
    with open(poortbestand) as f:
        poort = int(f.readline().strip())
    tab = nieuwe_tab(poort)
    b = CDP(tab["webSocketDebuggerUrl"])
    b.call("Page.enable")
    b.call("Runtime.enable")
    # alle fouten en waarschuwingen opvangen
    b.js("window.__fouten = []; window.addEventListener('error', e => window.__fouten.push("
         "String(e.message) + ' @ ' + e.filename + ':' + e.lineno));")
    b.call("Page.navigate", url=url)
    b.wacht(4)
    print("titel:", b.js("document.title"))
    print("fouten:", b.js("JSON.stringify(window.__fouten || [])"))
    print("stand:", b.js("(() => { try { return window.TammiOpname.stand().stand; } catch (e) { return 'fout: ' + e.message; } })()"))
    print("doek:", b.js("(() => { const c = document.querySelector('canvas'); return c ? c.width + 'x' + c.height + ' zichtbaar=' + (c.offsetParent !== null) : 'geen'; })()"))
    print("laadscherm:", b.js("(() => { const v = document.getElementById('laadscherm'); return v ? 'aanwezig, verborgen=' + v.hidden : 'geen element'; })()"))
    print("beelden:", b.js("document.querySelectorAll('img').length"))
    print("venster:", b.js("window.innerWidth + 'x' + window.innerHeight"))
    print("doeken:", b.js("JSON.stringify([...document.querySelectorAll('canvas')].map(c => "
                        "{ return {id: c.id, cls: c.className, w: c.width, h: c.height, "
                        "css: c.style.width + '/' + c.style.height, "
                        "rect: Math.round(c.getBoundingClientRect().width) + 'x' + "
                        "Math.round(c.getBoundingClientRect().height)}; }))"))
    print("vlak:", b.js("(() => { const v = document.getElementById('vlak'); return v ? "
                       "Math.round(v.clientWidth) + 'x' + Math.round(v.clientHeight) : 'geen'; })()"))
    print("lichaam:", b.js("document.body.className + ' | ' + document.body.children.length + ' kinderen'"))
    print("zichtbaarheid:", b.js("document.visibilityState"))
    tik1 = b.js("window.TammiOpname.stand().tammi ? window.TammiOpname.stand().tammi.loop : -1")
    b.wacht(1.5)
    tik2 = b.js("window.TammiOpname.stand().tammi ? window.TammiOpname.stand().tammi.loop : -1")
    print(f"tekenlus: {tik1} -> {tik2} ({'draait' if tik2 != tik1 else 'STIL'})")
    b.js("window.__raf = 0; const oude = window.requestAnimationFrame; window.requestAnimationFrame ="
         " function (f) { window.__raf++; return oude.call(window, f); };")
    b.wacht(1.0)
    print("rAF-aanvragen in 1 s:", b.js("window.__raf"))
    print("doek gevuld:", b.js("(() => { const c = document.querySelector('canvas');"
                              " const g = c.getContext('2d'); const d = g.getImageData(0, 0, c.width, c.height).data;"
                              " let som = 0; for (let i = 0; i < d.length; i += 4000) som += d[i] + d[i+1] + d[i+2];"
                              " return som; })()"))
    print("dataurl-lengte:", b.js("document.querySelector('canvas').toDataURL().length"))
    print("T-sleutels:", b.js("JSON.stringify(Object.keys(window.TammiOpname.stand()).slice(0, 40))"))
    b.call("Page.close")
    proces.terminate()
    proces.wait(timeout=10)
    shutil.rmtree(profiel, ignore_errors=True)


if __name__ == "__main__":
    main()
