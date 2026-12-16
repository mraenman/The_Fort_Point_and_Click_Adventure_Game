"""The Fort: pieces of Beat 2 cut from the Beat 1 painted art, and the inside of coffin seven.

Painted pieces:
  assets/props/coffin.png      one coffin, cut from the coffin cart
  assets/props/cart_empty.png  the cart with its coffins removed (bench and cask kept)
  assets/npc/dunmore_stand.png, dunmore_stand_talk.png  Dunmore standing, from his pose sheet

Vector art:
  assets/bg/coffin.svg         the dark inside of coffin seven, with a seam of light

The painted backgrounds and figures from the Beat 2 art come from tools/cut_beat2.py.

Run from the project root: python3 tools/build_beat2_art.py
"""
import json
import os
import numpy as np
from PIL import Image, ImageEnhance
from scipy import ndimage

SRC = 'art_sources/'
os.makedirs('assets/bg', exist_ok=True)


def trim(img):
    return img.crop(img.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())


# ---------- Painted pieces ----------

def cut_cart():
    cart = Image.open(SRC + 'cart_full.png').convert('RGBA')
    a = np.array(cart)
    coffin = Image.fromarray(a[156:264, 203:532].copy())   # the top-left coffin
    coffin = trim(coffin)
    # The coffins on top of the cart catch the moon. On the ground they sit in shadow, so darken the copy.
    coffin = ImageEnhance.Brightness(coffin).enhance(0.68)
    coffin.resize((300, round(coffin.height * 300 / coffin.width)), Image.LANCZOS).save('assets/props/coffin.png', optimize=True)
    # The empty cart. Best: the painted empty cart (art_sources/cart_empty_full.png, an edit of
    # cart_full.png with the coffins removed, on the same canvas). Without it, cut the coffins out:
    # keep the bed below the top rail, the cask on the left and the bench on the right.
    if os.path.exists(SRC + 'cart_empty_full.png'):
        full = Image.open(SRC + 'cart_empty_full.png').convert('RGBA')
        assert full.size == cart.size, 'cart_empty_full.png must be on the same canvas as cart_full.png'
        ebox = full.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
        empty = full.crop(ebox)
        out_w = round(empty.width * 700 / 1840)
        empty.resize((out_w, round(empty.height * out_w / empty.width)), Image.LANCZOS).save('assets/props/cart_empty.png', optimize=True)
        return coffin.size, empty.size, ebox
    keep = np.zeros(a.shape[:2], bool)
    keep[362:, :] = True
    keep[:, :212] = True
    keep[:, 1192:] = True
    b = a.copy()
    b[..., 3] = np.where(keep, b[..., 3], 0)
    full = Image.fromarray(b)
    ebox = full.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
    empty = full.crop(ebox)
    out_w = round(empty.width * 700 / 1840)   # the same pixel scale as assets/props/cart.png (tools/cut_cart.py)
    empty.resize((out_w, round(empty.height * out_w / empty.width)), Image.LANCZOS).save('assets/props/cart_empty.png', optimize=True)
    return coffin.size, empty.size, ebox


def key_dark(img, tol=14):
    """Make the flat dark background of a pose sheet transparent, by flood fill from the edges."""
    a = np.array(img.convert('RGBA')).astype(int)
    bgc = a[2, 2, :3]
    near = (np.abs(a[..., :3] - bgc).sum(-1) <= tol)
    lab, _ = ndimage.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    a[..., 3] = np.where(bg, 0, 255)
    # Soften the edge by one pixel.
    soft = ndimage.uniform_filter(a[..., 3].astype(float), 3)
    a[..., 3] = np.minimum(a[..., 3], soft).astype(int)
    return Image.fromarray(a.astype('uint8'))


def cut_dunmore():
    sheet = key_dark(Image.open(SRC + 'dunmore_poses.png'))
    out = {}
    for name, (x0, x1) in (('dunmore_stand', (60, 360)), ('dunmore_stand_talk', (760, 1130))):
        part = trim(sheet.crop((x0, 0, x1, sheet.height)))
        h = 420
        part = part.resize((round(part.width * h / part.height), h), Image.LANCZOS)
        part.save('assets/npc/' + name + '.png', optimize=True)
        a = np.array(part)[..., 3]
        cols = np.where(a[int(h * 0.92):].max(0) > 40)[0]
        out[name] = {'size': part.size, 'ax': round(float((cols.min() + cols.max()) / 2 / part.width), 3)}
    return out


# ---------- Temporary vector art ----------

INK = 'stroke="#14110e" stroke-width="2" stroke-linejoin="round"'


def svg(w, h, body):
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d">%s</svg>' % (w, h, w, h, body)


def bg_coffin():
    b = '<rect width="960" height="540" fill="#000"/>'
    b += '<defs><linearGradient id="seam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f2a64b" stop-opacity="0"/><stop offset="0.5" stop-color="#f2a64b" stop-opacity="0.85"/><stop offset="1" stop-color="#f2a64b" stop-opacity="0"/></linearGradient></defs>'
    b += '<rect x="120" y="268" width="720" height="3" fill="url(#seam)"/>'
    with open('assets/bg/coffin.svg', 'w') as f:
        f.write(svg(960, 540, b))


coffin_size, cart_size, ebox = cut_cart()
dun = cut_dunmore()
bg_coffin()
print('coffin', coffin_size, 'cart', cart_size)
print('dunmore', dun)

# ---------- js/beat2_art.js: sizes for the game ----------
u = 280 / 1840                     # scene units per source pixel: the same scale as the full cart (tools/cut_cart.py)
OLD_MID = 940                      # the base point (the middle of the body's bottom edge), in source x
FOOT, SEAT = (1420, 445), (1300, 345)
BED = (380, 362)                   # where coffin seven's bottom centre sits on the bed, in source pixels
def rel(p):
    return [round((p[0] - OLD_MID) * u, 1), round((p[1] - ebox[3]) * u, 1)]
data = {
    'cartEmpty': {'src': 'assets/props/cart_empty.png', 'w': round(cart_size[0] * u, 1), 'h': round(cart_size[1] * u, 1), 'left': round((ebox[0] - OLD_MID) * u, 2), 'foot': rel(FOOT), 'seat': rel(SEAT), 'bed': rel(BED)},
    'coffin': {'src': 'assets/props/coffin.png', 'w': round(coffin_size[0] * u, 1), 'h': round(coffin_size[1] * u, 1)},
}
DH = 160
stand = dun['dunmore_stand']; talk = dun['dunmore_stand_talk']
painted = {'dunmore_stand': {'src': 'assets/npc/dunmore_stand.png', 'w': round(DH * stand['size'][0] / stand['size'][1], 1), 'h': DH, 'ax': stand['ax'],
           'talk': {'src': 'assets/npc/dunmore_stand_talk.png', 'w': round(DH * talk['size'][0] / talk['size'][1], 1), 'h': DH, 'ax': talk['ax']}}}
with open('js/beat2_art.js', 'w') as f:
    f.write('/* The Fort: art sizes for Beat 2. Written by tools/build_beat2_art.py. Do not edit by hand.\n'
            '   The painted figures and backgrounds for Beat 2 are in js/beat2_painted.js (tools/cut_beat2.py). */\n'
            '(function () {\n  \'use strict\';\n  var F = window.Fort;\n'
            '  var painted = ' + json.dumps(painted) + ';\n'
            '  Object.keys(painted).forEach(function (k) { F.PAINTED[k] = painted[k]; });\n'
            '  var props = ' + json.dumps(data) + ';\n'
            '  Object.keys(props).forEach(function (k) { F.PROPS[k] = props[k]; });\n})();\n')
print(json.dumps(data))
