"""Render the real settings and assets without reading app configuration."""
from datetime import date
from pathlib import Path
from shutil import copytree

from flask import Blueprint, Flask, render_template_string

from house_theme import THEMES, get_active_theme

gallery = Path(__file__).parent
assets = Blueprint('house_theme', 'house_theme', template_folder='templates',
                   static_folder='static', static_url_path='/gallery/_house-theme')
app = Flask(__name__)
app.register_blueprint(assets)
copytree(assets.static_folder, gallery / '_house-theme', dirs_exist_ok=True)

theme = get_active_theme(date(2030, 4, 1))
theme.update(scheme='auto', palettes=THEMES, particles='on', birthday_emojis=[])
with app.test_request_context():
    html = render_template_string("""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Cloud Club · House Theme</title>
  {% include 'house_theme/head.html' %}
</head>
<body>
  <div id="settings">{% include 'house_theme/scripts.html' %}</div>
  <div id="root"></div>
  <script type="module" src="./main.tsx"></script>
</body>
</html>""", theme=theme)
(gallery / 'index.html').write_text(html)
