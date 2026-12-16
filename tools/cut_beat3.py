"""The Fort: cut the painted Beat 3 art for the game.

- The pen background and its foreground trim. The trim is a strip of posts and straw for
  the bottom of the picture; it is placed on a transparent picture the size of the
  background, so the game can lay it over everything.
- The tent background.
- Examiner Wren, from his turnaround sheet: the three-quarter view stands, and the view
  with the magnifying glass is his frame for speaking.
- Hobb seated on his crate, for the pen and the tent.
- The gate "by day" (still night: the lamps stay lit), for Beat 3B later.
- The eight opening slides, as WebP.

Writes assets/painted/*, assets/npc/wren*.png, assets/npc/hobb_sit*.png, assets/intro/*
and js/beat3_art.js. Run from the project root: python3 tools/cut_beat3.py
"""
import json
import numpy as np
from PIL import Image
from scipy import ndimage

from make_warm import warm

SRC = 'art_sources/b3/'
OUT_H = 420          # pixel height of each figure image

# Height in scene units at scale 1 (Edgar is 156). Hobb sits on a crate, so he is shorter.
UNITS = {'wren': 158, 'hobb_sit': 118}

# Boxes on Wren's sheet: x0, y0, x1, y1.
WREN_IDLE = (1185, 0, 1421, 793)
WREN_TALK = (1532, 0, 1867, 793)


def solid(img):
    """The painted figures arrive a little see-through (alpha 252). Make them solid."""
    a = np.array(img.convert('RGBA'))
    al = a[..., 3].astype(float)
    a[..., 3] = np.clip((al - 20) * 255 / 215, 0, 255).astype('uint8')
    return Image.fromarray(a)


def largest_in(img, box):
    a = np.array(img)
    lab, _ = ndimage.label(ndimage.binary_dilation(a[..., 3] > 40, iterations=3))
    x0, y0, x1, y1 = box
    ids, counts = np.unique(lab[y0:y1, x0:x1], return_counts=True)
    keep = ids[ids > 0][np.argmax(counts[ids > 0])]
    b = a.copy()
    b[..., 3] = np.where(lab == keep, b[..., 3], 0)
    return Image.fromarray(b).crop(box)


def finish(img):
    bb = img.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
    img = img.crop(bb)
    img = img.resize((round(img.width * OUT_H / img.height), OUT_H), Image.LANCZOS)
    # The base point: the middle of what is drawn in the lowest 8% of the image.
    a = np.array(img)[..., 3]
    cols = np.where(a[int(OUT_H * 0.92):, :].max(0) > 40)[0]
    return img, (cols.min() + cols.max()) / 2 / img.width


def save_figure(name, img, h, ax=None):
    img, base = finish(img)
    path = 'assets/npc/' + name + '.png'
    img.save(path, optimize=True)
    warm(path)
    return {'src': path, 'w': round(h * img.width / img.height, 1), 'h': h,
            'ax': round(float(ax if ax is not None else base), 3)}


def backgrounds():
    Image.open(SRC + 'pen_bg.png').convert('RGB').save('assets/painted/pen_bg.jpg', quality=88)
    Image.open(SRC + 'tent_bg.png').convert('RGB').save('assets/painted/tent_bg.jpg', quality=88)
    Image.open(SRC + 'gate_day.png').convert('RGB').save('assets/painted/gate_day_bg.jpg', quality=88)
    # The trim covers the bottom of the picture, full width.
    bg = Image.open(SRC + 'pen_bg.png')
    trim = solid(Image.open(SRC + 'pen_fg.png'))
    h = round(trim.height * bg.width / trim.width)
    trim = trim.resize((bg.width, h), Image.LANCZOS)
    full = Image.new('RGBA', bg.size, (0, 0, 0, 0))
    full.alpha_composite(trim, (0, bg.height - h))
    full.save('assets/painted/pen_fg.webp', 'WEBP', quality=90, method=6)


def slides():
    for i in range(1, 9):
        Image.open('art_sources/intro/slide%d.png' % i).convert('RGB').save(
            'assets/intro/slide%d.webp' % i, 'WEBP', quality=86, method=6)


def main():
    backgrounds()
    slides()
    sheet = solid(Image.open(SRC + 'wren_sheet.png'))
    data = {'wren': save_figure('wren', largest_in(sheet, WREN_IDLE), UNITS['wren'])}
    # The talk frame keeps the same feet: its base point sits under the same boot.
    data['wren']['talk'] = save_figure('wren_talk', largest_in(sheet, WREN_TALK), UNITS['wren'])
    hobb = solid(Image.open(SRC + 'hobb_seated.png'))
    data['hobb_sit'] = save_figure('hobb_sit', hobb, UNITS['hobb_sit'])
    for k, v in data.items():
        print(k, v)
    js = ('/* The Fort: painted Beat 3 figures. Written by tools/cut_beat3.py. Do not edit by hand.\n'
          '   w, h: size in scene units at scale 1. ax: the base point, as a fraction of the width. */\n'
          '(function () {\n  \'use strict\';\n  var P = window.Fort.PAINTED;\n')
    for k, v in data.items():
        js += '  P[' + json.dumps(k) + '] = ' + json.dumps(v) + ';\n'
    js += '})();\n'
    open('js/beat3_art.js', 'w').write(js)


if __name__ == '__main__':
    main()
