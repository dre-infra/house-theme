import json
import re
from pathlib import Path

from flask import Flask, render_template_string

from house_theme import THEMES, init_theme
from house_theme.colors import palette

app = Flask(__name__)
app.config['BIRTHDAYS'] = '01-01:Example'
init_theme(app)
static = Path('public/_house-theme')
static.mkdir(parents=True)
client = app.test_client()
for asset in ('calendar.css', 'house-theme.css', 'tokens.css', 'inter-latin-wght-normal.woff2',
              'outfit-latin-wght-normal.woff2'):
    response = client.get('/_house-theme/' + asset)
    assert response.status_code == 200
    (static / asset).write_bytes(response.data)

with app.test_request_context():
    for key, base in THEMES.items():
        light, dark = palette(base)
        for scheme in ('light', 'dark'):
            html = render_template_string(
                """<!doctype html>{% include 'house_theme/head.html' %}""",
                theme=dict(key=key, scheme=scheme, light=light, dark=dark),
            )
            Path(f'public/{key}-{scheme}.html').write_text(html)

tokens = re.findall(r'(--[\w-]+):', (static / 'tokens.css').read_text())
Path('contract.json').write_text(json.dumps([list(THEMES), tokens + list(light)]))
