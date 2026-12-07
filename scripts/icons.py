#!/usr/bin/env python3
"""Draws the ?! icon at every size the extension and the stores need. Run from the repo root.
Amber, not blue: LinkedIn's brand rules ask third parties not to borrow its blue or its logo shape."""
from PIL import Image, ImageDraw, ImageFont
BG, FG = (242, 180, 0, 255), (29, 29, 29, 255)
FONT = '/usr/share/fonts/liberation-sans-fonts/LiberationSans-Bold.ttf'

def draw(size, art=None):
    """size: canvas px. art: px of the square itself (rest is transparent padding)."""
    art = art or size
    S = 8  # supersample
    im = Image.new('RGBA', (art * S, art * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, art * S - 1, art * S - 1], radius=int(art * S * 0.22), fill=BG)
    f = ImageFont.truetype(FONT, int(art * S * 0.62))
    d.text((art * S / 2, art * S / 2 + art * S * 0.02), '?!', font=f, fill=FG, anchor='mm')
    im = im.resize((art, art), Image.LANCZOS)
    out = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    out.paste(im, ((size - art) // 2, (size - art) // 2))
    return out

for s in (16, 32, 48, 96):
    draw(s).save(f'icons/icon-{s}.png', optimize=True)
draw(128, 96).save('icons/icon-128.png', optimize=True)          # Chrome: 96 px art, 16 px padding
draw(128, 96).save('store/chrome-icon-128.png', optimize=True)
draw(64).save('store/firefox-icon-64.png', optimize=True)
draw(512).save('store/icon-512.png', optimize=True)               # for the README and promo art
