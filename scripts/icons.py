#!/usr/bin/env python3
"""Draws the jester hat icon (candidate A1, Scott's pick on Dec 6 2026) at every size the extension and
the stores need. Run from the repo root. Source geometry: store/icons/A1-jester-hat.svg (128 x 128).
Sizes up to 32 px use a simplified hat (fewer, fatter shapes, bigger bells) so the 16 px toolbar
icon stays crisp. No LinkedIn blue, no LinkedIn logo shape."""
from PIL import Image, ImageDraw

YELLOW, PURPLE, RED, INK = '#ffd23f', '#7a4cc2', '#e23b2e', '#1d1d1d'


def quad(p0, c, p1, n=24):
    """Points on a quadratic Bezier curve (like SVG 'Q'), without p0."""
    return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0],
             (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1])
            for t in (i / n for i in range(1, n + 1))]


def shape(start, *curves):
    """start point, then (control, end) pairs: a closed path of Q segments."""
    pts, cur = [start], start
    for c, end in curves:
        pts += quad(cur, c, end)
        cur = end
    return pts


# Full detail: the A1 SVG as drawn on the candidate sheet.
FULL = dict(
    disc=62,
    left=shape((30, 88), ((28, 56), (14, 42)), ((42, 44), (56, 88))),
    right=shape((98, 88), ((100, 56), (114, 42)), ((86, 44), (72, 88))),
    mid=shape((42, 88), ((50, 46), (64, 20)), ((78, 46), (86, 88))),
    band=((26, 84, 102, 104), 6),
    bells=[(14, 42, 9), (114, 42, 9), (64, 18, 9)],
)
# Small sizes: same hat pulled inward so the bells sit inside the disc, wider points, a taller band
# and bigger bells. At 16 px each bell is about 2.5 px across.
SMALL = dict(
    disc=63,
    left=shape((26, 92), ((24, 58), (20, 42)), ((48, 46), (62, 92))),
    right=shape((102, 92), ((104, 58), (108, 42)), ((80, 46), (66, 92))),
    mid=shape((38, 92), ((48, 48), (64, 22)), ((80, 48), (90, 92))),
    band=((22, 84, 106, 108), 8),
    bells=[(20, 40, 13), (108, 40, 13), (64, 20, 13)],
)


def draw(size, art=None):
    """size: canvas px. art: px of the artwork itself (rest is transparent padding)."""
    art = art or size
    g = SMALL if art <= 32 else FULL
    S = 16 if art <= 32 else 8          # supersample
    k = art * S / 128
    sc = lambda pts: [(x * k, y * k) for x, y in pts]
    im = Image.new('RGBA', (art * S, art * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    r = g['disc'] * k
    d.ellipse([64 * k - r, 64 * k - r, 64 * k + r, 64 * k + r], fill=YELLOW)
    d.polygon(sc(g['left']), fill=PURPLE)
    d.polygon(sc(g['right']), fill=PURPLE)
    d.polygon(sc(g['mid']), fill=RED)
    (x0, y0, x1, y1), rad = g['band']
    d.rounded_rectangle([x0 * k, y0 * k, x1 * k, y1 * k], radius=rad * k, fill=INK)
    for cx, cy, br in g['bells']:
        d.ellipse([(cx - br) * k, (cy - br) * k, (cx + br) * k, (cy + br) * k], fill=INK)
    im = im.resize((art, art), Image.LANCZOS)
    out = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    out.paste(im, ((size - art) // 2, (size - art) // 2))
    return out


if __name__ == '__main__':
    for s in (16, 32, 48, 96):
        draw(s).save(f'icons/icon-{s}.png', optimize=True)
    draw(128, 96).save('icons/icon-128.png', optimize=True)          # Chrome: 96 px art, 16 px padding
    draw(128, 96).save('store/chrome-icon-128.png', optimize=True)
    draw(64).save('store/firefox-icon-64.png', optimize=True)
    draw(512).save('store/icon-512.png', optimize=True)               # README, promo tiles, store uploads
