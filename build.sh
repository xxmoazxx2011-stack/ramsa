#!/bin/sh
# Packs js/ and css/ into dist/ and stamps the links, so a browser never mixes an old file with a new one.
set -e
cd "$(dirname "$0")"
npx --yes esbuild@0.25 js/app.js --bundle --format=esm --minify --target=chrome70,safari14 --outfile=dist/app.js --log-level=warning
npx --yes lightningcss-cli@1 css/style.css --minify --targets "chrome 70, safari 14" -o dist/style.css
v=$(cat dist/app.js dist/style.css | sha256sum | cut -c1-8)
sed -i -E "s#(dist/(app\.js|style\.css))(\?v=[0-9a-f]+)?\"#\1?v=$v\"#; s#(src=\"assets/[a-z0-9-]+\.(webp|svg))(\?v=[0-9a-f]+)?\"#\1?v=$v\"#g" index.html
echo "built $v"
