"""Smoke-check the emulator ActivityManager dump after launching the app.

Usage: python3 scripts/check_activity.py <dumpsys-activities.txt> <package>

Fails when the package is not the resumed/focused activity. The dump is printed
so a failure shows what the device was actually showing instead.
"""

import pathlib
import sys

MARKERS = (
    "topResumedActivity",
    "mResumedActivity",
    "ResumedActivity",
    "mCurrentFocus",
    "mFocusedApp",
)


def main():
    dump_path = pathlib.Path(sys.argv[1])
    package = sys.argv[2]
    text = dump_path.read_text(errors="ignore")

    matches = [
        line.strip()
        for line in text.splitlines()
        if package in line and any(marker in line for marker in MARKERS)
    ]

    if not matches:
        print(f"--- {dump_path.name}: no resumed/focused activity for {package} ---")
        for line in text.splitlines():
            if any(marker in line for marker in MARKERS):
                print(line.rstrip())
        raise SystemExit(f"{package} is not the resumed activity")

    for line in matches:
        print("resumed:", line)
    print(f"{package} is the resumed activity")


if __name__ == "__main__":
    main()
