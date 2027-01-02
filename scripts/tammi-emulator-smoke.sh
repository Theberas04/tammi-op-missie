#!/usr/bin/env bash
# Rooktest op de Android-emulator: opent de app, wacht op de klaar-melding van de
# app zelf, maakt foto's van het startscherm en van twee missies, en controleert
# het logboek op een crash.
#
# Gebruik (vanuit de hoofdmap van de repo):
#   scripts/tammi-emulator-smoke.sh [pad-naar-debug-apk]
#
# De runner voert `script:` regel voor regel uit; daarom staat de hele rooktest in
# dit bestand en niet in de workflow.
set -eu

PKG=nl.werdens.tammi
APK=${1:-app/build/outputs/apk/debug/app-debug.apk}
UIT=docs/emulator
LOG="$UIT/logcat.txt"

mkdir -p "$UIT"
rm -f "$LOG"

if [ ! -s "$APK" ]; then
    echo "FOUT: geen APK op $APK"
    exit 1
fi

adb start-server >/dev/null 2>&1 || true
adb wait-for-device

# Installeren wil op een koude emulator nog weleens mislukken; dat is emulator-
# kuren, niet een fout in de APK, dus we proberen het een paar keer.
geinstalleerd=0
for poging in 1 2 3 4; do
    if adb install -r "$APK"; then
        geinstalleerd=1
        break
    fi
    echo "installatiepoging $poging mislukt; opnieuw"
    sleep 15
done
if [ "$geinstalleerd" -ne 1 ]; then
    echo "FOUT: de APK liet zich niet installeren"
    exit 1
fi

adb shell pm clear "$PKG" >/dev/null 2>&1 || true

# Wachten op een regel die de pagina zelf schrijft.
wacht_marker() {
    for _ in $(seq 1 90); do
        if adb logcat -d | grep -qF "$1"; then
            return 0
        fi
        sleep 2
    done
    echo "FOUT: marker niet gezien: $1"
    adb logcat -d | tail -40
    return 1
}

start_app() {
    adb logcat -c
    if [ -n "${1:-}" ]; then
        adb shell am start -S -n "$PKG/.MainActivity" -e missie "$1" >/dev/null
    else
        adb shell am start -S -n "$PKG/.MainActivity" >/dev/null
    fi
}

# Een foto waar echt iets op staat; anders opnieuw proberen.
foto() {
    for _ in $(seq 1 8); do
        adb exec-out screencap -p > "$UIT/$1"
        if python3 scripts/check_screenshot.py "$UIT/$1" >/dev/null 2>&1; then
            return 0
        fi
        sleep 4
    done
    python3 scripts/check_screenshot.py "$UIT/$1"
}

echo "=== startscherm ==="
start_app ""
wacht_marker "TAMMI_KLAAR missies=2000 beelden=19 missie=1"
adb logcat -d >> "$LOG"
python3 scripts/check_marker.py "$LOG" "TAMMI_KLAAR missies=2000 beelden=19 missie=1"
adb shell dumpsys activity activities > "$UIT/activities.txt"
python3 scripts/check_activity.py "$UIT/activities.txt" "$PKG"
sleep 2
foto tammi-start.png

echo "=== missie 3 ==="
start_app 3
wacht_marker "TAMMI_SPEELT missie=3 schatten="
adb logcat -d >> "$LOG"
python3 scripts/check_marker.py "$LOG" "TAMMI_SPEELT missie=3 schatten="
sleep 2
foto tammi-missie-3.png

echo "=== missie 2000 ==="
start_app 2000
wacht_marker "TAMMI_SPEELT missie=2000 schatten="
adb logcat -d >> "$LOG"
python3 scripts/check_marker.py "$LOG" "TAMMI_SPEELT missie=2000 schatten="
sleep 2
foto tammi-missie-2000.png

python3 scripts/check_logcat.py "$LOG"
echo "=== rooktest klaar; foto's staan in $UIT ==="
ls -l "$UIT"
