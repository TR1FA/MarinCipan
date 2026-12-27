"""Ikonice: parče torte sa slojevima. Pokretanje: py tools/make_icons.py"""
from pathlib import Path
from PIL import Image, ImageDraw
O = Path(__file__).resolve().parent.parent / "icons"; N = 1024
def crtaj(m):
    im = Image.new("RGB", (N, N), "#DCE8CC"); d = ImageDraw.Draw(im); s = lambda v: int(512 + (v - 512) * m)
    d.rounded_rectangle([s(120), s(800), s(904), s(838)], int(19*m), fill="#17382E")
    y = 800
    for h, c in [(96, "#EBCB86"), (60, "#B31B4C"), (96, "#EBCB86"), (60, "#FFFFFF"), (96, "#EBCB86")]:
        d.rectangle([s(212), s(y - h), s(812), s(y)], fill=c); y -= h
    d.rounded_rectangle([s(196), s(y - 84), s(828), s(y + 8)], int(40*m), fill="#B31B4C")
    for x, h in [(212, 74), (322, 128), (432, 60), (552, 110), (682, 146)]:
        d.rounded_rectangle([s(x), s(y - 30), s(x + 88), s(y + h)], int(44*m), fill="#B31B4C")
    cy = y - 146; d.ellipse([s(436), s(cy - 74), s(588), s(cy + 78)], fill="#F5D77F")
    d.ellipse([s(470), s(cy - 46), s(504), s(cy - 12)], fill="#FFF6D6")
    return im
a = crtaj(1.0); b = crtaj(.76)
for n, s, i in [("icon-512", 512, a), ("icon-192", 192, a), ("apple-touch-icon", 180, a), ("icon-maskable", 512, b)]: i.resize((s, s), Image.LANCZOS).save(O / f"{n}.png")
