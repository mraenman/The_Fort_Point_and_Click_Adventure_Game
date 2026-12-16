"""The Fort: cut the Beat 3C art (round the wall) for the game.

- The wall ditch background and its foreground trim, the stores door background, and the
  last picture (Edgar and his pack in the stores) for the end of Beat 3C.
- Lamp eight: lit, dark, and with the coat over it. The three pictures are scaled so the
  lamp post has the same height and base in each.
- Patrolman Parker: three-quarter view (stands), front view (speaks), and the view with the
  lamp book (writes, at the end of the wall walk). In the writing cell, the painted wall
  stands in front of his legs, so everything right of the wall's edge and below its top is
  removed.
- Corus the lamplighter: three-quarter view (stands), front view (speaks), and the
  frightened view.
- Storekeeper Millman at the hatch: the first bust stands, the second (with the chalk)
  speaks.
- Corus's mask on the ground, and his oil can with the docket on top (assets/props).

Writes assets/painted/*, assets/npc/parker*.png, corus*.png, millman*.png, and
js/beat3c_art.js. Then run tools/cut_npc_walks.py for the walk cycles.
Run from the project root: python3 tools/cut_beat3c.py
"""
import json

import numpy as np
from PIL import Image

from cut_beat3 import solid, largest_in, save_figure

SRC = 'art_sources/c3/'

# Height in scene units at scale 1 (Edgar is 156). Corus is old and stooped.
# Millman is a bust: the height of the picture, head to the bottom of the hatch.
UNITS = {'parker': 158, 'corus': 146, 'millman': 62}

PARKER = {'idle': (1030, 0, 1380, 887), 'talk': (300, 0, 665, 887), 'write': (1380, 0, 1774, 887)}
CORUS = {'idle': (1100, 0, 1460, 793), 'talk': (330, 0, 720, 793), 'fright': (1460, 0, 1983, 793)}
MILLMAN = {'idle': (0, 0, 885, 887), 'talk': (885, 0, 1774, 887)}
LAMP_H = 760         # pixel height of the lamp pictures


def backgrounds():
    Image.open(SRC + 'ditch_bg.png').convert('RGB').save('assets/painted/ditch_bg.jpg', quality=88)
    Image.open(SRC + 'ditch_fg.png').convert('RGBA').save('assets/painted/ditch_fg.webp', 'WEBP', quality=90, method=6)
    Image.open(SRC + 'stores_bg.png').convert('RGB').save('assets/painted/stores_bg.jpg', quality=88)
    Image.open(SRC + 'backpack_end.png').convert('RGB').save('assets/painted/stores_inside.jpg', quality=88)


def post_box(a):
    """The lamp post's base: the bottom row of the picture, its middle and its width."""
    al = a[..., 3] > 40
    rows = np.where(al.any(1))[0]
    bottom = rows.max()
    cols = np.where(al[bottom - 40:bottom + 1].any(0))[0]
    return bottom, (cols.min() + cols.max()) / 2, cols.max() - cols.min()


def lamps():
    """Lamp eight. Sizes are given as fractions of the lit lamp's height, so the scene sets one
    height for all three. ax: the middle of the base, as a fraction of the width."""
    lit = np.array(solid(Image.open(SRC + 'lamp8_lit.png')))
    al = lit[..., 3] > 40
    rows = np.where(al.any(1))[0]
    post_h = rows.max() - rows.min()          # the lit lamp, finial to base
    _, _, base_w = post_box(lit)
    out = {}
    for kind in ('lit', 'dark', 'coat'):
        img = solid(Image.open(SRC + 'lamp8_%s.png' % kind))
        a = np.array(img)
        bottom, mid, w = post_box(a)
        # Lit and dark share one canvas, so they keep one scale. The coat picture is matched
        # by the width of the base.
        k = 1.0 if kind != 'coat' else base_w / w
        bb = img.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
        img = img.crop(bb)
        mid -= bb[0]
        # Saved so that the lit lamp is LAMP_H pixels tall; the others at the same scale.
        px = LAMP_H / post_h * k
        img = img.resize((round(img.width * px), round(img.height * px)), Image.LANCZOS)
        path = 'assets/painted/lamp8_%s.webp' % kind
        img.save(path, 'WEBP', quality=90, method=6)
        out[kind] = {'src': path, 'w': round(img.width / LAMP_H, 4), 'h': round(img.height / LAMP_H, 4),
                     'ax': round(float(mid * px / img.width), 4)}
    return out


def props():
    """What Corus leaves in the ditch: his mask, and his can with the docket on top. Edgar takes
    the can and the docket together, so the can is never seen without it.
    w, h: scene units at scale 1. The bottom middle of each picture sits on the ground."""
    out = {}
    for name, units_w in (('corus_mask_ground', 38), ('corus_can_docket', 33)):
        img = solid(Image.open(SRC + name + '.png'))
        bb = img.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
        img = img.crop(bb)
        img = img.resize((240, round(240 * img.height / img.width)), Image.LANCZOS)
        path = 'assets/props/' + name + '.webp'
        img.save(path, 'WEBP', quality=90, method=6)
        out[name] = {'src': path, 'w': units_w, 'h': round(units_w * img.height / img.width, 1)}
    return out


def parker_write(sheet):
    a = np.array(sheet).copy()
    x0, y0, x1, y1 = PARKER['write']
    a[390:, 1540:, 3] = 0                      # the painted wall in front of his legs
    a[:, :x0, 3] = 0
    return Image.fromarray(a).crop((x0, y0, x1, y1))


def main():
    backgrounds()
    data = {}
    sheet = solid(Image.open(SRC + 'parker_sheet.png'))
    data['parker'] = save_figure('parker', largest_in(sheet, PARKER['idle']), UNITS['parker'])
    data['parker']['talk'] = save_figure('parker_talk', largest_in(sheet, PARKER['talk']), UNITS['parker'])
    data['parker_write'] = save_figure('parker_write', parker_write(sheet), UNITS['parker'])

    sheet = solid(Image.open(SRC + 'corus_sheet.png'))
    data['corus'] = save_figure('corus', largest_in(sheet, CORUS['idle']), UNITS['corus'])
    data['corus']['talk'] = save_figure('corus_talk', largest_in(sheet, CORUS['talk']), UNITS['corus'])
    data['corus_fright'] = save_figure('corus_fright', largest_in(sheet, CORUS['fright']), UNITS['corus'])

    sheet = solid(Image.open(SRC + 'millman_hatch.png'))
    data['millman'] = save_figure('millman', largest_in(sheet, MILLMAN['idle']), UNITS['millman'])
    data['millman']['talk'] = save_figure('millman_talk', largest_in(sheet, MILLMAN['talk']), UNITS['millman'])
    # A bust has no feet: it does not cast a shadow on the ground.
    data['millman']['still'] = True

    lamp = lamps()
    prop = props()
    for k, v in data.items():
        print(k, v)
    print('lamp8', lamp)
    js = ('/* The Fort: painted Beat 3C figures and lamp eight. Written by tools/cut_beat3c.py.\n'
          '   Do not edit by hand. Figures: w, h in scene units at scale 1; ax: the base point,\n'
          '   as a fraction of the width. LAMP8: w and h as fractions of the lamp\'s height. */\n'
          '(function () {\n  \'use strict\';\n  var F = window.Fort;\n  var P = F.PAINTED;\n')
    for k, v in data.items():
        js += '  P[' + json.dumps(k) + '] = ' + json.dumps(v) + ';\n'
    js += '  F.LAMP8 = ' + json.dumps(lamp) + ';\n'
    js += '  F.PROPS3C = ' + json.dumps(prop) + ';\n'
    js += '})();\n'
    open('js/beat3c_art.js', 'w').write(js)


if __name__ == '__main__':
    main()
