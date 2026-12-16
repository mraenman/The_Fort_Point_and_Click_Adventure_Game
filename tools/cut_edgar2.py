"""The Fort: cut Edgar's Method B sheets (walk, turn, talk) and merge them into js/edgar_frames.js.

  python3 tools/cut_edgar2.py

Sources in art_sources/:
  edgar_walk_sheet.png   8 walk frames, 2 rows of 4, facing right
  edgar_turn_sheet.png   3 frames: side view facing right, front view, side view facing left
  edgar_talk_sheet.png   4 talk frames, facing right

The frames from the old model sheet (look, pick up, kneel and the rest) stay as they are.
This tool replaces walk_0 to walk_7 and idle, adds turn, and replaces the two old talk
frames with talk_0 to talk_3. Run tools/make_warm.py after it.

Each sheet has its own scale: Edgar's standing height on that sheet becomes 156 scene units.
The walk steps (how far the body moves per frame, for feet that do not slide) are worked
out from the width of the stride and written to js/edgar_frames.js too.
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
OUT = os.path.join(ROOT, 'assets', 'edgar')
FRAMES_JS = os.path.join(ROOT, 'js', 'edgar_frames.js')

EDGAR_HEIGHT = 156.0   # scene units at scale 1; must match HEIGHT in js/actor.js
FOOT = 0.155           # a boot is about this share of his standing height
WALKING_SHORTER = 1.02 # a walking figure stands about 2% lower than a standing one


def figures(path):
    """Every figure on a sheet, in reading order: top row first, left to right."""
    a = np.array(Image.open(path).convert('RGBA'))
    lab, n = ndimage.label(a[..., 3] > 40)
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    boxes = ndimage.find_objects(lab)
    found = [(boxes[i], i + 1) for i in range(n) if sizes[i] > 3000]
    # More than four figures means two rows. (Count them before the sort: during a sort
    # the list reads as empty.)
    two_rows = len(found) > 4
    row_h = a.shape[0] / 2
    found.sort(key=lambda f: (two_rows and f[0][0].start > row_h, f[0][1].start))
    out = []
    for box, i in found:
        piece = a[box].copy()
        piece[lab[box] != i] = 0
        out.append(piece)
    return out


def base_upper(m):
    """The middle of the upper body: the torso does not jump between walk frames."""
    up = m[: max(1, int(m.shape[0] * 0.45))]
    cols = np.where(up.any(axis=0))[0]
    return (cols.min() + cols.max()) / 2


def base_feet(m):
    """The middle of what touches the ground: for poses where an arm reaches out."""
    low = m[int(m.shape[0] * 0.92):]
    cols = np.where(low.any(axis=0))[0]
    return (cols.min() + cols.max()) / 2


def save(name, piece, k, ax, meta):
    Image.fromarray(piece).save(os.path.join(OUT, name + '.png'), optimize=True)
    h, w = piece.shape[:2]
    meta[name] = {'w': int(w), 'h': int(h), 'ax': round(float(ax), 1), 'ay': float(h), 'k': round(k, 4)}
    print('%-8s %3d x %3d  base %.0f  scale %.4f' % (name, w, h, ax, k))


def main():
    text = open(FRAMES_JS).read()
    meta = json.loads(re.search(r'EDGAR_FRAMES = (\{.*?\n  \});', text, re.S).group(1))
    for old in ['talk_a', 'talk_b']:
        meta.pop(old, None)
        for suffix in ('', '_warm'):
            p = os.path.join(OUT, old + suffix + '.png')
            if os.path.exists(p):
                os.remove(p)

    # Walk: the tallest frame is nearly his standing height.
    walk = figures(os.path.join(SRC, 'edgar_walk_sheet.png'))
    stand = max(p.shape[0] for p in walk) * WALKING_SHORTER
    k = EDGAR_HEIGHT / stand
    for i, p in enumerate(walk):
        save('walk_%d' % i, p, k, base_upper(p[..., 3] > 40), meta)
    # One step is the widest stride less one boot; the cycle is two steps, spread evenly.
    span = max(np.ptp(np.where((p[..., 3] > 40)[int(p.shape[0] * 0.9):].any(axis=0))[0]) for p in walk)
    step = (span - FOOT * stand) * k
    steps = [round(2 * step / len(walk), 2)] * len(walk)
    print('walk step %.1f units, cycle %.1f' % (step, 2 * step))

    # Turn: frame 0 (side view, arms at the sides) is also the new idle. Frame 1 is the
    # front view shown halfway through a turn. Frame 2 is not needed: the game mirrors the idle.
    turn = figures(os.path.join(SRC, 'edgar_turn_sheet.png'))
    k = EDGAR_HEIGHT / max(turn[0].shape[0], turn[2].shape[0])
    save('idle', turn[0], k, base_feet(turn[0][..., 3] > 40), meta)
    save('turn', turn[1], k, base_feet(turn[1][..., 3] > 40), meta)

    # Talk: four frames, all standing. Base point at the feet, because the near hand reaches out.
    talk = figures(os.path.join(SRC, 'edgar_talk_sheet.png'))
    k = EDGAR_HEIGHT / max(p.shape[0] for p in talk)
    for i, p in enumerate(talk):
        save('talk_%d' % i, p, k, base_feet(p[..., 3] > 40), meta)

    lines = ['/* The Fort: Edgar\'s animation frames. Written by tools/cut_edgar.py and tools/cut_edgar2.py.',
             '   Do not edit by hand. w, h: size in pixels. ax, ay: the base point in pixels.',
             '   k: scene units per pixel. EDGAR_WALK_STEPS: how far his body moves while each',
             '   walk frame shows, in scene units at scale 1. */',
             '(function () {', '  \'use strict\';',
             '  window.Fort.EDGAR_FRAMES = ' + json.dumps(meta, indent=2).replace('\n', '\n  ') + ';',
             '  window.Fort.EDGAR_WALK_STEPS = ' + json.dumps(steps) + ';',
             '})();', '']
    with open(FRAMES_JS, 'w') as f:
        f.write('\n'.join(lines))


main()
