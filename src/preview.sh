#!/bin/bash
# Opens the finished site in your browser, on this computer only.
cd "$(dirname "$(readlink -f "$0")")/../site" || exit 1
P=4181; curl -s "http://127.0.0.1:$P/" | grep -q "Maynard Custom" || { setsid python3 -m http.server $P --bind 127.0.0.1 >/dev/null 2>&1 & sleep 1; }
xdg-open "http://127.0.0.1:$P/"
