# house-theme

Shared date-driven seasonal/holiday theme for the dre-infra family apps
(Recipe Box, Grocery Box, Focus Box, Flash Box, ...). Every app pins a tag,
so a new holiday or color fix is made once here.

[Preview the interactive component gallery](docs/frontend.md#preview-the-component-gallery)

## What it does

- Picks today's theme: **single day > whole month > season**
- Sets each theme's accent colors (`--accent`, `--accent-2`,
  `--accent-soft-light`, `--accent-soft`, `--on-accent`, `--banner-*`) for light **and** dark
  mode, and tints the page neutrals (`--bg`, `--surface`, `--surface-2`,
  `--text`, `--muted`, `--border`, `--shadow*`) toward the theme so the whole
  page reads as the season, not just the buttons.
- Shows a banner, ambient emoji particles, and a burst on click
- The Appearance menu remembers mode, palette and effects per browser origin
- Birthday banners from `.env`, birthday first when it lands on a holiday

| Theme | When | Primary | Secondary | Soft |
|---|---|---|---|---|
| Winter | Jan | `#3a7ca5` icy blue | `#9fb4c7` silver | `#e3eef6` |
| Black History Month | Feb | `#b3242e` | `#2d6a4f` | `#f4d9b0` |
| Valentine's | 2/14 | `#c9184a` rose | `#ff8fab` pink | `#ffe5ec` |
| St. Patrick's | 3/17 | `#1e8a3a` shamrock | `#d4a017` gold | `#e3f4e7` |
| Spring | Mar–May | `#4c9a2a` leaf green | `#e07a9f` blossom | `#eaf5e1` |
| Pride | Jun | `#e0245e` + rainbow banner | `#5b8def` | `#ffe1ea` |
| Summer | Jul–Aug | `#0f8b8d` ocean teal | `#f2b705` sun yellow | `#e0f4f4` |
| Fall | Sep, Nov | `#c4570f` burnt orange | `#7a4a24` brown | `#f6e6d6` |
| Halloween | Oct | `#6b3fa0` purple | `#7cb518` slime green | `#ece3f5` |
| Halloween night | 10/31 | same + dark banner, bats | | |
| Christmas | Dec | `#b3202a` red | `#1f6f43` pine | `#f6e3e3` |
| New Year's Eve / Day | 12/31, 1/1 | `#c9a227` gold | `#1d2b53` midnight | `#f7f0d8` |

Dark-mode accents and the text color on accents are derived in
`colors.py`; `tests/` checks every theme for readable contrast.

## Adding it to an app

`requirements.txt` (tarball URL, so the slim Docker image doesn't need git):

```
house-theme @ https://github.com/dre-infra/house-theme/archive/refs/tags/v1.3.0.tar.gz
```

`app.py`:

```python
from house_theme import init_theme

app = Flask(__name__)
init_theme(app)
```

Base template (after the app's own stylesheet):

```html
<head>
  <link rel="stylesheet" href="{{ url_for('static', filename='css/style.css') }}">
  {% include 'house_theme/head.html' %}
</head>
<body>
  ...header...
  {% include 'house_theme/banner.html' %}
  ...
  {% include 'house_theme/scripts.html' %}
</body>
```

`theme` is available in every template (`theme.key`, `theme.label`,
`theme.banner`, `theme.birthday`, and `theme.accent` / `theme.accent2` as
plain hex for favicons).

If the app has a login hook with an allow-list of public endpoints, add
`house_theme.static` to it, or the theme's CSS/JS get redirected to the login
page. The theme injects no inline `<script>` (config rides on `data-`
attributes), so a strict `script-src 'self'` CSP is fine; the head include
does use an inline `<style>`, so `style-src` needs `'unsafe-inline'`.

### Appearance

Open **Appearance** with Enter or Space, then Tab to the native selects.
Use the arrow keys to change a selection.

- **System** follows device changes live. Light and Dark override it.
  Apps using a fixed scheme omit this control.
- **Automatic** uses the server calendar on each page load. Choosing a
  palette changes the page colors and scene. The date, birthday greeting,
  holiday banner and server-rendered favicon values stay tied to today.
- **Full** (default) adds a local CSS scene with drifting symbols and
  click celebrations. **Subtle** shows one brief symbol per click.
  **Minimal** keeps the banner, selected values and focus feedback
  without decorative motion. Themes without symbols stay still.
- Reduced motion pauses decorations immediately. An existing
  `house-theme-particles=off` preference starts in Minimal.
  `HOUSE_THEME_PARTICLES=off` removes the effects selector and disables
  decorations for the app. If localStorage is blocked, changes last
  for the current page.

Move the menu with CSS if it covers content.

```css
:root { --house-toggle-bottom: 72px; --house-toggle-left: 12px; }
```

Existing custom effects buttons still toggle between Minimal and Full.

```html
<button type="button" data-house-particles-toggle>✨ Effects</button>
```

It gets `aria-pressed`, a label/title and an `is-off` class when off.

Apps designed for one mode only (e.g. the dark ticketing app) use
`init_theme(app, scheme='dark')` (or `'light'`); the default `'auto'`
follows the device. The app's CSS should use the house-style
variables above (accents and neutrals) instead of hard-coded colors.

## Settings (`.env`)

| Var | Example | Notes |
|---|---|---|
| `BIRTHDAYS` | `02-14:Name,07-03:Other` | `MM-DD:Name`, comma-separated. Same date twice → "Name & Other". 02-29 shows on 02-28 in non-leap years. Bad entries are skipped and logged. |
| `THEME_TZ` | `America/Phoenix` | Default. Containers run UTC, which flipped themes at 5 PM. |
| `HOUSE_THEME_DATE` | `2026-10-31` | Preview a date's theme. Logs a warning; unset when done. An invalid value is ignored (logged). |
| `HOUSE_THEME_PARTICLES` | `off` | `on` (default) or `off`. `off` = no particles, no click bursts, no toggle button for this app (e.g. a kiosk screen). Anything else is ignored (logged). |

Read once at startup, so restart the container after editing (`docker compose
up -d` does that when `.env` changes).

## Changing a theme / releasing

1. Branch, edit `src/house_theme/themes.py` (dates in `SINGLE_DAYS` /
   `MONTHS`, colors/emoji/banner in `THEMES`), add a test, PR, merge.
2. Bump `version` in `pyproject.toml` and `__version__`, then tag:
   `git tag v1.1.0 && git push origin v1.1.0`
3. In each app, bump the tag in `requirements.txt`. (Dependabot doesn't
   track URL pins, so this step is manual.)

## Development

```bash
python -m venv .venv && . .venv/bin/activate
pip install -e ".[dev]"
ruff check . && pytest -q
```

Optional browser checks use Playwright and Chromium. Install them in the
development environment with `pip install playwright` and
`playwright install chromium`, then run `pytest -q tests/test_preferences.py`.
Set `HOUSE_TEST_CHROMIUM` to use an existing Chromium executable.

## Shared CSS for Flask and React

The Flask head include loads the shared tokens through `house-theme.css`
and emits the active palette as before. For React, serve the package's
`static/` files together and load `calendar.css` once. Pass the calendar
key from `get_active_theme(day)["key"]` and an explicit light or dark scheme.

```jsx
<section data-house-theme={keyForToday} data-scheme="dark" className="card">
  <h2>Today</h2>
</section>
```

```css
.card {
    background: var(--surface);
    color: var(--text);
    padding: var(--space-4);
    font: var(--size-body)/var(--leading-body) var(--font-body);
    box-shadow: var(--shadow);
}
.card h2 { font: 700 var(--size-heading)/var(--leading-heading) var(--font-display); }
.card :focus-visible { outline: var(--focus-ring); outline-offset: var(--focus-offset); }
```

Both entry points import `tokens.css`. Spacing steps 1, 2, 3, 4, 6 and 8
use quarter-rem units. Both schemes include the surface and accent colors
listed above, plus `--shadow` and `--shadow-lift`. After changing palettes,
run `python -m house_theme.calendar_css` in an editable checkout and commit
the regenerated stylesheet.

The local Latin variable WOFF2 subsets (normal, weights 100–900) come from
@fontsource-variable/inter 5.3.2 and @fontsource-variable/outfit 5.3.1.
Both use the SIL Open Font License 1.1. Keep the
[Inter](src/house_theme/static/inter-OFL.txt) and
[Outfit](src/house_theme/static/outfit-OFL.txt) notices with the files.
Other glyphs fall back to system fonts.
