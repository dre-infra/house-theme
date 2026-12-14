set -euo pipefail
(cd release && sha256sum -c SHA256SUMS)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cp test/{index.html,main.tsx,render.py} "$work"
cp "release/dre-infra-house-theme-$npm_package_version.tgz" "$work/ui.tgz"
# Keep Python's build output away from the checkout.
cp -r ../src ../pyproject.toml "$work/"
node --input-type=module > "$work/package.json" <<'JS'
import pkg from './package.json' with {type: 'json'}
const {react, 'react-dom': dom, '@types/react': types, '@types/react-dom': domTypes, vite, typescript} = pkg.devDependencies
console.log(JSON.stringify({private:true, type:'module', dependencies:{
  react, 'react-dom':dom, '@types/react':types, '@types/react-dom':domTypes,
  vite, typescript, '@dre-infra/house-theme':'file:ui.tgz'
}}))
JS
(
  cd "$work"
  python3 -m venv .venv
  .venv/bin/pip install -q .
  .venv/bin/python render.py
  npm install --no-audit --no-fund
  npx tsc --noEmit --strict --jsx react-jsx --moduleResolution bundler --module esnext --target es2022 main.tsx
  # Preserve the spelling of token values for comparison with Flask.
  echo "export default {build:{cssMinify:false}}" > vite.config.js
  npx vite build
)
node test/browser.mjs "$work"

# Reuse the isolated Flask install to render the development showcase.
"$work/.venv/bin/python" gallery/render.py
npx tsc --ignoreConfig --noEmit --strict --jsx react-jsx --moduleResolution bundler \
  --module esnext --target es2022 --types vite/client gallery/main.tsx
node test/gallery.mjs
