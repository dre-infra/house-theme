# House Theme for React

The React package is ESM for React 19. Tailwind utilities are compiled into the
component CSS, with no global reset or consumer Tailwind configuration. The
shadcn/ui button uses Radix Slot and class-variance-authority. Radix handles
modal focus and tab selection. Lucide supplies the menu and close icons.

## Preview the component gallery

From the repository root with Python 3.11+ and Node 24, run

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install .
cd frontend
npm ci
npm run gallery
```

Open `/gallery/` on the local URL Vite prints. Cloud Club uses fictional
observations and a fixed April 1 date for Automatic. Expand Appearance to
try every palette, mode and effects level. Full adds a drifting scene and
click bursts, Subtle gives a single fading decoration, and Minimal turns
them off. System reduced motion pauses decorations. Preferences persist in
this origin's local storage. The badge and counter reset on refresh.

Switch chart tabs with the arrow keys and try Escape in Edit badge.
Restart the preview after changing Flask templates or static assets.
The generated HTML and assets stay in the ignored gallery output.
Recharts and react-is are development dependencies. The library build
starts at `src/index.tsx` and the Python package only collects from `src/`.

To run the browser checks from `frontend/`, install Chromium with
`npx playwright install --with-deps chromium --only-shell` and run `npm test`.

## Install a release

After the first `frontend-v1.0.0` GitHub Release is published, run these commands
in a Vite React app. Keep the tarball under version control with the lockfile
when installing from a local path. A failed checksum stops the install.

```sh
set -e
mkdir -p vendor/house-theme-1.0.0
(
  cd vendor/house-theme-1.0.0
  base=https://github.com/dre-infra/house-theme/releases/download/frontend-v1.0.0
  curl -fSLO "$base/dre-infra-house-theme-1.0.0.tgz"
  curl -fSLO "$base/SHA256SUMS"
  sha256sum -c SHA256SUMS
)
npm install --save-exact react@19.3.1 react-dom@19.3.1 ./vendor/house-theme-1.0.0/dre-infra-house-theme-1.0.0.tgz
```

Set both attributes on **html** so dialogs portaled into the body inherit
the same palette. The app chooses the calendar key and resolves the scheme
to `light` or `dark`. See [calendar.css](../src/house_theme/static/calendar.css)
for all keys. Import the stylesheet once in the application entry point.

```tsx
import '@dre-infra/house-theme/style.css'
import { Button, Dialog, Field, Navigation, Tabs } from '@dre-infra/house-theme'

document.documentElement.dataset.houseTheme = 'winter'
document.documentElement.dataset.scheme = 'light'

export function Example() {
  return <>
    <Navigation label="Pages" sidebar links={[
      { label: 'Home', href: '/', current: true },
      { label: 'Help', href: '/help' },
    ]} />
    <Tabs label="View" items={[
      { value: 'today', label: 'Today', content: 'No events' },
      { value: 'week', label: 'Week', content: 'One event' },
    ]} />
    <Dialog trigger="Edit" title="Profile" description="Choose a nickname">
      <form>
        <Field label="Nickname" name="nickname" hint="Shown on your profile" required />
        <Button type="submit">Save</Button>
      </form>
    </Dialog>
  </>
}
```

Omit `sidebar` for inline links. Give each link a unique href and each tab
a unique value. Supply `error` on a Field to replace the hint and mark it
invalid. Buttons default to `type="button"`. Use `variant="outline"` for a
secondary action or `<Button asChild><a href="/">Home</a></Button>` for a link.

## Flask alone

Python 3.11+ apps can keep their own Python pin and use `init_theme(app)`
without installing Node. To install the same CSS revision as the frontend
release, use the source archive for its tag once published.

```sh
python3 -m pip install 'house-theme @ https://github.com/dre-infra/house-theme/archive/refs/tags/frontend-v1.0.0.tar.gz'
```

For an independent Python release and template setup see the [Flask guide](../README.md).

## Verify and release

From the repository root on Linux with Node 24 and Python 3.12 plus venv support:

```sh
cd frontend
npm ci
npx playwright install --with-deps chromium --only-shell
npm test
```

The test checks the SHA-256 manifest, installs the tarball into a temporary
Vite app, and builds a separate Python environment from source. Chromium
checks keyboard navigation, accessible names and descriptions, local font
loading and every calendar palette against Flask-rendered HTML. The fixture
disables CSS minification to compare custom property text before shorthand
color conversions. All fixture data is synthetic.

For a release, bump the frontend version and lockfile together. The
[workflow](../.github/workflows/frontend.yml) tests and uploads the tarball
and SHA256SUMS on PRs, main and manual runs. Only a maintainer push of a
matching `frontend-v<version>` tag creates a GitHub Release with the tested
files. Local `npm run release` only writes files under `frontend/release/`.
