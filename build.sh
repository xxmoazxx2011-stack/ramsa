#!/bin/sh
# Packs js/ and css/ into dist/ and stamps the links, so a browser never mixes an old file with a new one.
set -e
cd "$(dirname "$0")"
[ -d node_modules ] || npm install --no-fund --no-audit
rm -rf dist
npx esbuild js/app.js --bundle --splitting --format=esm --minify --target=chrome70,safari14 --outdir=dist --chunk-names=part-[hash] --legal-comments=none --log-level=warning
npx lightningcss css/style.css --minify --targets "chrome 70, safari 14" -o dist/style.css
v=$(cat dist/* | sha256sum | cut -c1-8)
sed -i -E "s#(dist/(app\.js|style\.css))(\?v=[0-9a-f]+)?\"#\1?v=$v\"#; s#(src=\"assets/[a-z0-9-]+\.(webp|svg))(\?v=[0-9a-f]+)?\"#\1?v=$v\"#g" index.html
echo "built $v"
