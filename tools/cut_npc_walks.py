"""The Fort: cut the walk sheets of the other characters (Method B, like Edgar's walk).

  python3 tools/cut_npc_walks.py

Sources in art_sources/: <name>_walk_sheet.png, 8 frames in 2 rows of 4, facing right.
For each name in WALKERS, writes assets/npc/<name>_walk_0.webp to _7.webp, a warm copy of
each (<name>_walk_N_warm.webp, the same colour change as tools/make_warm.py), and
js/npc_walk.js, which adds a "walk" entry to that figure in Fort.PAINTED.

Scale: a walking figure stands about 2% lower than a standing one, so the tallest walk
frame is made 98% of the standing figure's height (h in js/npc_art.js or
js/beat2_painted.js). The base point of each frame is the middle of the upper body, so
the torso does not jump from frame to frame. The cycle (how far the figure moves in one
loop of 8 frames) comes from the widest stride, the same way as tools/cut_edgar2.py.
"""
import json
import os
import re

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.join(ROOT, 'art_sources')
OUT = os.path.join(ROOT, 'assets', 'npc')
JS = os.path.join(ROOT, 'js', 'npc_walk.js')

WALKERS = ['pike', 'hobb', 'tully', 'brann', 'soldier_young', 'soldier_old', 'parker', 'corus', 'wren', 'corporal']
WALKING_SHORTER = 1.02
FOOT = 0.155          # a boot is about this share of the standing height
PX_PER_UNIT = 2.2     # the frames are saved at this many pixels per scene unit
GAIN = np.array([1.34, 1.04, 0.62])   # the warm copy: as tools/make_warm.py
LIFT = np.array([14.0, 7.0, 0.0])


def standing_heights():
    """The standing height of every painted figure, from the files that define them."""
    out = {}
    for f in ('npc_art.js', 'beat2_painted.js', 'beat3_art.js', 'beat3c_art.js', 'beat3b_art.js'):
        text = open(os.path.join(ROOT, 'js', f)).read()
        for m in re.finditer(r'"?(\w+)"?\s*:\s*\{\s*"?src"?\s*:\s*"[^"]+",\s*"?w"?\s*:\s*[\d.]+,\s*"?h"?\s*:\s*([\d.]+)', text):
            out.setdefault(m.group(1), float(m.group(2)))
        # js/beat3_art.js, beat3c_art.js and beat3b_art.js write P["name"] = {"src": ..., "w": ..., "h": ...}.
        for m in re.finditer(r'P\["(\w+)"\]\s*=\s*\{"src":\s*"[^"]+",\s*"w":\s*[\d.]+,\s*"h":\s*([\d.]+)', text):
            out.setdefault(m.group(1), float(m.group(2)))
    return out


def figures(path):
    a = np.array(Image.open(path).convert('RGBA'))
    lab, n = ndimage.label(a[..., 3] > 40)
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    boxes = ndimage.find_objects(lab)
    found = [(boxes[i], i + 1) for i in range(n) if sizes[i] > 3000]
    half = a.shape[0] / 2
    found.sort(key=lambda f: (f[0][0].start > half, f[0][1].start))
    out = []
    for box, i in found:
        piece = a[box].copy()
        piece[lab[box] != i] = 0
        out.append(piece)
    return out


def base_upper(m):
    up = m[: max(1, int(m.shape[0] * 0.45))]
    cols = np.where(up.any(axis=0))[0]
    return (cols.min() + cols.max()) / 2


def warm(img):
    a = np.array(img).astype(float)
    a[..., :3] = np.clip(a[..., :3] * GAIN + LIFT, 0, 255)
    return Image.fromarray(a.astype('uint8'))


def main():
    heights = standing_heights()
    data = {}
    for name in WALKERS:
        figs = figures(os.path.join(SRC, name + '_walk_sheet.png'))
        if len(figs) != 8:
            raise SystemExit('%s: found %d figures, expected 8' % (name, len(figs)))
        stand_units = heights[name]
        stand_px = max(p.shape[0] for p in figs) * WALKING_SHORTER
        k = stand_units / stand_px                        # scene units per sheet pixel
        shrink = PX_PER_UNIT * k                          # saved pixels per sheet pixel
        frames = []
        for i, p in enumerate(figs):
            m = p[..., 3] > 40
            h, w = p.shape[:2]
            img = Image.fromarray(p).resize((max(1, round(w * shrink)), max(1, round(h * shrink))), Image.LANCZOS)
            src = 'assets/npc/%s_walk_%d.webp' % (name, i)
            img.save(os.path.join(ROOT, src), 'WEBP', quality=90, method=6)
            warm(img).save(os.path.join(ROOT, src.replace('.webp', '_warm.webp')), 'WEBP', quality=90, method=6)
            frames.append({'src': src, 'w': round(w * k, 1), 'h': round(h * k, 1), 'ax': round(base_upper(m) / w, 3)})
        span = max(np.ptp(np.where((p[..., 3] > 40)[int(p.shape[0] * 0.9):].any(axis=0))[0]) for p in figs)
        step = (span - FOOT * stand_px) * k
        data[name] = {'frames': frames, 'cycle': round(2 * step, 1)}
        print('%-6s scale %.4f  cycle %.1f units' % (name, k, 2 * step))

    lines = ['/* The Fort: walk frames for the painted figures. Written by tools/cut_npc_walks.py.',
             '   Do not edit by hand. For each figure: 8 frames (w, h in scene units at scale 1;',
             '   ax: the base point, as a fraction of the width) and cycle: how far the figure',
             '   moves in one loop of the 8 frames. js/layers.js plays them while the figure walks. */',
             '(function () {', '  \'use strict\';',
             '  var walks = ' + json.dumps(data, indent=2).replace('\n', '\n  ') + ';',
             '  // The figure seen from the back (Tully and Brann at the fence), Parker writing, Corus\n  // frightened, and the kneeling diggers (when they get up and go) walk with the same frames.',
             '  Object.keys(walks).forEach(function (k) {',
             '    [k, k + \'_back\', k + \'_write\', k + \'_fright\', k + \'_kneel\', k + \'_kneel_back\'].forEach(function (n) { if (window.Fort.PAINTED[n]) window.Fort.PAINTED[n].walk = walks[k]; });',
             '  });',
             '})();', '']
    with open(JS, 'w') as f:
        f.write('\n'.join(lines))
    # Pack the frames into one strip per figure (the artifact's file limit).
    import pack_walks
    pack_walks.main()


main()
