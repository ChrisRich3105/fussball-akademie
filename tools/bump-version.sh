#!/usr/bin/env bash
# Neue Version setzen: ./tools/bump-version.sh 1.1.0
# Ändert die Versionsnummer in sw.js und index.html. Danach committen und pushen –
# die Tablets zeigen beim nächsten Öffnen "Neue Version verfügbar".
set -euo pipefail
v="${1:?Bitte Versionsnummer angeben, z. B. 1.1.0}"
cd "$(dirname "$0")/.."
sed -i.bak -E "s/^const VERSION = \"[^\"]+\";/const VERSION = \"$v\";/" sw.js
sed -i.bak -E "s/const APP_VERSION=\"[^\"]+\";/const APP_VERSION=\"$v\";/" index.html
rm -f sw.js.bak index.html.bak
grep -q "const VERSION = \"$v\"" sw.js && grep -q "APP_VERSION=\"$v\"" index.html && echo "Version $v gesetzt."
