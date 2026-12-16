"""The Fort: cut the painted coffin cart and the horse for the Gate.

The cart is one image. The horse is split into two layers on the same canvas: the body,
and the neck and head, so the game can dip the head a little. The two layers overlap in a
strip of neck behind the cut, so no gap opens while the head moves.

The two near wheels are also cut out as separate images, so the game can turn them while
the cart rolls. Each is cut along the outside of its rim and turns about its hub. The
whole wheel stays in the cart image too, so nothing shows through at the edges.

Writes assets/props/cart.png, wheel_0.png, wheel_1.png, horse_body.png, horse_head.png
and js/props_art.js.
Run from the project root: python3 tools/cut_cart.py
"""
import json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SRC = 'art_sources/'
# The cart's scale: the first cart (source pixels 20 to 1860, trimmed) was 280 scene units wide
# and 700 pixels in cart.png. The cart with the longer shafts keeps the same scale, so it is wider.
OLD_W = 1840
OLD_MID = 940          # the middle of the first cart, in source pixels
UNITS_PER_PX = 280 / OLD_W
OUT_PER_PX = 700 / OLD_W
HORSE_UNITS_H = 94     # horse height (collar top to hooves) in scene units at scale 1
CUT_X = 1060           # the neck cut, in horse_full.png pixels
STRIP = 50             # the body layer keeps this much neck past the cut
PIVOT = (1060, 330)    # the head turns about this point (the middle of the neck at the cut)
FOOT = (1420, 445)     # the top of the cart's footboard, in cart_full.png pixels
SEAT = (1300, 345)     # the top of the seat
NEAR_SHAFT = (1530, 512, 582)   # the near shaft's cut: from x 1530, rows 512 to 582
# Near wheels, in cart_full.png pixels: the rim's outline (centre and radii) and the hub.
WHEELS = [
    {'rim': (320, 641, 170, 179), 'hub': (313, 648)},
    {'rim': (1004, 647, 176, 178), 'hub': (1003, 650)},
]


def trim(img):
    bb = img.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
    return img.crop(bb), bb


def main():
    data = {}

    cart, bb = trim(Image.open(SRC + 'cart_full.png').convert('RGBA'))
    out_w = round(cart.width * OUT_PER_PX)
    cart.resize((out_w, round(cart.height * out_w / cart.width)), Image.LANCZOS).save('assets/props/cart.png', optimize=True)
    u = UNITS_PER_PX   # scene units per source pixel
    # The base point stays where the first cart had it: the middle of the body's bottom edge
    # (source x OLD_MID). The longer shafts reach further right of it, so the image is not
    # centred on the base point: 'left' is its left edge.
    def rx(px):
        return round((px - OLD_MID) * u, 2)
    def ry(py):
        return round((py - bb[3]) * u, 2)
    data['cart'] = {
        'src': 'assets/props/cart.png', 'w': round(cart.width * u, 1), 'h': round(cart.height * u, 1),
        'left': rx(bb[0]),
        # Where the hitched horse's rump goes: 47 units back from the first cart's shaft ends.
        'harness': round(rx(1860) - 47, 1),
        # Points on the cart, in scene units from its base point.
        'foot': [rx(FOOT[0]), ry(FOOT[1])],
        'seat': [rx(SEAT[0]), ry(SEAT[1])],
        'wheels': [],
    }
    # The near shaft, from where the horse starts to its end, as its own image. The game draws
    # it in front of the horse, and the far shaft stays in the cart image behind the horse.
    src = Image.open(SRC + 'cart_full.png').convert('RGBA')
    nbox = (NEAR_SHAFT[0], NEAR_SHAFT[1], bb[2], NEAR_SHAFT[2])
    ns = src.crop(nbox)
    na = np.array(ns)
    fade = np.clip((np.arange(ns.width) - 0) / 24.0, 0, 1)   # a soft start, so no hard edge shows on the horse
    na[..., 3] = (na[..., 3] * fade[None, :]).astype('uint8')
    ns = Image.fromarray(na)
    nout = round(ns.width * OUT_PER_PX)
    ns.resize((nout, round(ns.height * nout / ns.width)), Image.LANCZOS).save('assets/props/cart_near_shaft.png', optimize=True)
    data['cart']['nearShaft'] = {'src': 'assets/props/cart_near_shaft.png', 'x': rx(nbox[0]), 'y': ry(nbox[1]),
                                 'w': round(ns.width * u, 2), 'h': round(ns.height * u, 2)}
    src = Image.open(SRC + 'cart_full.png').convert('RGBA')
    for i, wh in enumerate(WHEELS):
        cx, cy, rad_x, rad_y = wh['rim']
        box = (cx - rad_x - 2, cy - rad_y - 2, cx + rad_x + 3, cy + rad_y + 3)
        mask = Image.new('L', src.size, 0)
        ImageDraw.Draw(mask).ellipse((cx - rad_x, cy - rad_y, cx + rad_x, cy + rad_y), fill=255)
        mask = mask.filter(ImageFilter.GaussianBlur(1.2))
        w = src.copy()
        w.putalpha(Image.fromarray(np.minimum(np.array(src.getchannel('A')), np.array(mask))))
        w = w.crop(box)
        wout = round(w.width * OUT_PER_PX)
        w.resize((wout, round(w.height * wout / w.width)), Image.LANCZOS).save('assets/props/wheel_%d.png' % i, optimize=True)
        hx, hy = wh['hub']
        data['cart']['wheels'].append({
            'src': 'assets/props/wheel_%d.png' % i,
            # The image's top-left corner and size, and the hub, in scene units from the base point.
            'x': rx(box[0]), 'y': ry(box[1]),
            'w': round((box[2] - box[0]) * u, 2), 'h': round((box[3] - box[1]) * u, 2),
            'hub': [rx(hx), ry(hy)],
            'r': round(rad_y * u, 2),   # rolling radius
        })

    horse = Image.open(SRC + 'horse_full.png').convert('RGBA')
    a = np.array(horse)
    body = a.copy()
    body[:, CUT_X + STRIP:, 3] = 0
    head = a.copy()
    head[:, :CUT_X, 3] = 0
    bb = horse.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
    W = 560
    k = W / (bb[2] - bb[0])
    size = (W, round((bb[3] - bb[1]) * k))
    for name, arr in (('horse_body', body), ('horse_head', head)):
        Image.fromarray(arr).crop(bb).resize(size, Image.LANCZOS).save('assets/props/' + name + '.png', optimize=True)
    hu = HORSE_UNITS_H / (bb[3] - bb[1])
    data['horse'] = {
        'body': 'assets/props/horse_body.png', 'head': 'assets/props/horse_head.png',
        'w': round((bb[2] - bb[0]) * hu, 1), 'h': HORSE_UNITS_H,
        # The pivot, in scene units from the base point (the middle of the bottom edge).
        'pivot': [round((PIVOT[0] - bb[0] - (bb[2] - bb[0]) / 2) * hu, 1), round((PIVOT[1] - bb[3]) * hu, 1)],
    }
    print(json.dumps(data, indent=1))
    with open('js/props_art.js', 'w') as f:
        f.write('/* The Fort: painted props. Written by tools/cut_cart.py. Do not edit by hand.\n'
                '   Sizes and points are in scene units at scale 1, measured from the base point:\n'
                '   the middle of the bottom edge. */\n'
                '(function () {\n  \'use strict\';\n  window.Fort.PROPS = ' + json.dumps(data, indent=2).replace('\n', '\n  ') + ';\n})();\n')


main()
