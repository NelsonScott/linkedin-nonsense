#!/usr/bin/env bash
# Builds one package per store from the shared source:
#   dist/linkedin-nonsense-chrome.zip    Chrome Web Store (service worker only, no Firefox keys)
#   dist/linkedin-nonsense-firefox.zip   Firefox AMO (background scripts only, gecko settings)
# The unpacked trees are left in dist/chrome and dist/firefox (the test harness loads those).
set -euo pipefail
cd "$(dirname "$0")/.."
FILES=(manifest.json background.js content.js nonsense.js nonsense.css icons LICENSE)
rm -rf dist/chrome dist/firefox
rm -f dist/linkedin-nonsense-chrome.zip dist/linkedin-nonsense-firefox.zip dist/linkedin-nonsense-firefox.xpi
mkdir -p dist/chrome dist/firefox
for d in chrome firefox; do cp -r "${FILES[@]}" "dist/$d/"; done

python3 - <<'EOF'
import json, sys
src = json.load(open('manifest.json'))
bad = [p for c in src['content_scripts'] for p in c['matches'] + src.get('host_permissions', [])
       if 'localhost' in p or '127.0.0.1' in p]
if bad: sys.exit(f'manifest matches localhost: {bad}')
if len(src['description']) > 132: sys.exit(f"description is {len(src['description'])} chars, Chrome allows 132")

chrome = json.loads(json.dumps(src))
chrome['background'] = {'service_worker': src['background']['service_worker']}
chrome.pop('browser_specific_settings', None)
chrome['action'].pop('default_area', None)          # Firefox-only key; Chrome warns about it
json.dump(chrome, open('dist/chrome/manifest.json', 'w'), indent=2)

firefox = json.loads(json.dumps(src))
firefox['background'] = {'scripts': src['background']['scripts']}   # Firefox ignores service_worker
json.dump(firefox, open('dist/firefox/manifest.json', 'w'), indent=2)
EOF

for d in chrome firefox; do
  (cd "dist/$d" && zip -q -r -X "../linkedin-nonsense-$d.zip" .)
  echo "dist/linkedin-nonsense-$d.zip"; unzip -l "dist/linkedin-nonsense-$d.zip" | tail -n +4 | head -n -2
done
