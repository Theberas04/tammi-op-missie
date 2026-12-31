"""Assert that a marker appears in a captured logcat file.

Usage: python3 scripts/check_marker.py <logcat.txt> <marker text>

The emulator job waits for a marker the app logs itself before it takes a
screenshot. This script turns that wait into a real assertion: if the marker is
missing the build fails *and* the logcat file is already uploaded as an artifact,
so the reason is visible instead of a bare timeout.
"""

import pathlib
import sys

path = pathlib.Path(sys.argv[1])
marker = sys.argv[2]
text = path.read_text(errors="replace")
if marker in text:
    print(f"{path.name}: found {marker!r}")
    raise SystemExit(0)
tail = "\n".join(text.splitlines()[-15:])
raise SystemExit(f"{path.name}: marker {marker!r} is missing; last logcat lines:\n{tail}")
