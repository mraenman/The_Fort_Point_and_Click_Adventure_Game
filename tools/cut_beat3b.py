"""The Fort: cut the Beat 3B figures, and Tully and Brann kneeling (Beat 2).

- The stores corporal: side view (stands) and the talking cell (speaks), from his model sheet.
- Commander Rundle: the same two cells, from his model sheet.
- Tully and Brann kneeling: from behind (facing the fence rails, for the Breath Rite and the
  Purging Prayer) and from the side (facing the fire, for the Last Word).
- Dunmore kneeling by his lectern: head bowed (stands) and head raised, mid-sentence (speaks).

Writes assets/npc/<name>.png (and the warm copies) and js/beat3b_art.js.
Then run tools/cut_npc_walks.py for the corporal's and Wren's walk cycles.
Run from the project root: python3 tools/cut_beat3b.py
"""
import json

import numpy as np
from PIL import Image
from scipy import ndimage

from cut_beat3 import solid, save_figure

SRC = 'art_sources/b3b/'

# Height in scene units at scale 1 (Edgar is 156). The corporal is broad and of middle
# height; Rundle is tall. A kneeling man is about 70% of his standing height (Tully stands
# 166, Brann 148); Brann sits back on his heels in the side view, so a little lower.
UNITS = {
    'corporal': 152, 'rundle': 164,
    'tully_kneel_back': 117, 'tully_kneel': 121,
    'brann_kneel_back': 104, 'brann_kneel': 100,
    'dunmore_kneel': 116,   # on one knee, upright (Dunmore stands 160)
}


def cells(path):
    """The figures on a sheet, left to right, each on its own transparent picture."""
    img = solid(Image.open(path))
    a = np.array(img)
    lab, n = ndimage.label(ndimage.binary_dilation(a[..., 3] > 40, iterations=3))
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    boxes = ndimage.find_objects(lab)
    found = sorted([(boxes[i], i + 1) for i in range(n) if sizes[i] > 3000], key=lambda f: f[0][1].start)
    out = []
    for box, i in found:
        b = a[box].copy()
        b[..., 3] = np.where(lab[box] == i, b[..., 3], 0)
        out.append(Image.fromarray(b))
    return out


def main():
    data = {}
    for who in ('corporal', 'rundle'):
        c = cells(SRC + who + '_sheet.png')
        if len(c) != 5:
            raise SystemExit('%s: found %d cells, expected 5' % (who, len(c)))
        data[who] = save_figure(who, c[0], UNITS[who])                      # side view, facing right
        data[who]['talk'] = save_figure(who + '_talk', c[4], UNITS[who])    # the talking cell
    for who in ('tully', 'brann'):
        c = cells(SRC + who + '_kneel.png')
        if len(c) != 2:
            raise SystemExit('%s kneel: found %d cells, expected 2' % (who, len(c)))
        data[who + '_kneel_back'] = save_figure(who + '_kneel_back', c[0], UNITS[who + '_kneel_back'])
        data[who + '_kneel'] = save_figure(who + '_kneel', c[1], UNITS[who + '_kneel'])
    c = cells(SRC + 'dunmore_kneel.png')
    if len(c) != 2:
        raise SystemExit('dunmore kneel: found %d cells, expected 2' % len(c))
    data['dunmore_kneel'] = save_figure('dunmore_kneel', c[0], UNITS['dunmore_kneel'])
    data['dunmore_kneel']['talk'] = save_figure('dunmore_kneel_talk', c[1], UNITS['dunmore_kneel'])
    for k, v in data.items():
        print(k, v)
    js = ('/* The Fort: painted Beat 3B figures (the stores corporal, Commander Rundle) and Tully,\n'
          '   Brann and Dunmore kneeling. Written by tools/cut_beat3b.py. Do not edit by hand. w, h in scene units\n'
          '   at scale 1; ax: the base point, as a fraction of the width. */\n'
          '(function () {\n  \'use strict\';\n  var F = window.Fort;\n  var P = F.PAINTED;\n')
    for k, v in data.items():
        js += '  P[' + json.dumps(k) + '] = ' + json.dumps(v) + ';\n'
    js += '})();\n'
    open('js/beat3b_art.js', 'w').write(js)


if __name__ == '__main__':
    main()
