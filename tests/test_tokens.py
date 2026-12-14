import re

import pytest
from flask import Flask

from house_theme import THEMES, init_theme
from house_theme.colors import palette


@pytest.fixture(scope='module')
def assets():
    app = Flask(__name__)
    init_theme(app)
    client = app.test_client()

    def fetch(name):
        response = client.get('/_house-theme/' + name)
        assert response.status_code == 200
        return response.data

    return fetch


@pytest.mark.parametrize('key', THEMES)
@pytest.mark.parametrize('scheme', ['light', 'dark'])
def test_calendar_matches_template_palette(assets, key, scheme):
    css = assets('calendar.css').decode()
    selector = f'[data-house-theme="{key}"][data-scheme="{scheme}"]'
    block = css.split(selector + ' {', 1)[1].split('}', 1)[0]
    values = dict(re.findall(r'(--[\w-]+): ([^;]+);', block))
    light, dark = palette(THEMES[key])
    assert light.keys() == dark.keys()
    assert values == (light if scheme == 'light' else dark)


def test_shared_tokens_and_local_fonts(assets):
    css = assets('tokens.css').decode()
    assert '@import "./tokens.css";' in assets('calendar.css').decode()
    for token in ('--font-body', '--font-display', '--space-4', '--focus-ring', '--focus-offset'):
        assert token + ':' in css
    assert 'http' not in css
    for family in ('inter', 'outfit'):
        filename = f'{family}-latin-wght-normal.woff2'
        assert f'url("./{filename}")' in css
        assert assets(filename).startswith(b'wOF2')
        assert b'SIL OPEN FONT LICENSE' in assets(f'{family}-OFL.txt')
