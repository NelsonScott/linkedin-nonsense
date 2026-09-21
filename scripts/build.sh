#!/usr/bin/env bash
# Builds dist/linkedin-nonsense-firefox.xpi (manifest at zip root) and dist/linkedin-nonsense-chrome.zip.
set -euo pipefail
cd "$(dirname "$0")/.."
FILES=(manifest.json background.js content.js nonsense.js nonsense.css icons)
python3 -c "import json,sys; m=json.load(open('manifest.json')); bad=[p for c in m['content_scripts'] for p in c['matches'] if 'localhost' in p or '127.0.0.1' in p]; sys.exit('manifest matches localhost: %s' % bad if bad else 0)"
mkdir -p dist; rm -f dist/linkedin-nonsense-firefox.xpi dist/linkedin-nonsense-chrome.zip
zip -q -r -X dist/linkedin-nonsense-firefox.xpi "${FILES[@]}"
cp dist/linkedin-nonsense-firefox.xpi dist/linkedin-nonsense-chrome.zip
unzip -l dist/linkedin-nonsense-firefox.xpi
