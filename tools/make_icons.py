"""Ikonice iz icons/ikona.svg. Pokretanje: py tools/make_icons.py"""
from pathlib import Path
from playwright.sync_api import sync_playwright
O = Path(__file__).resolve().parent.parent / "icons"; S = (O / "ikona.svg").read_text("utf8")
def mera(k): return S.replace('<g id="tortica">', f'<g transform="translate(512 512) scale({k}) translate(-512 -521)">')
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome")
    for n, s, k in [("icon-512", 512, .98), ("icon-192", 192, .98), ("apple-touch-icon", 180, .98), ("icon-maskable", 512, .76)]:
        g = b.new_page(viewport={"width": s, "height": s}); g.set_content("<style>*{margin:0}svg{display:block;width:100vw;height:100vh}</style>" + mera(k)); g.screenshot(path=O / f"{n}.png"); g.close()
    b.close()
