"""The Fort: cut Edgar's action sheets (Method B) and merge them into js/edgar_frames.js.

  python3 tools/cut_edgar3.py
  python3 tools/make_warm.py

Run it after tools/cut_edgar2.py. It keeps the walk frames that cut_edgar2.py made, and
cuts everything else again from these sheets in art_sources/:

  edgar_idle_sheet.png       4 frames: the breathing cycle        -> idle, idle_1, idle_2, idle_3
  edgar_turn_sheet.png       frame 1: the front view               -> turn
  edgar_talk_sheet.png       4 talk frames                         -> talk_0 to talk_3
  edgar_look_sheet.png       stand, lean in, lean in with a hand   -> look_1, look_2
  edgar_horror_sheet.png     stand, step back, recoil              -> horror_1, horror_2
  edgar_kneel_sheet.png      stand, step down, kneel, head bowed   -> kneel_1, kneel_2, kneel_3
  edgar_pickup_sheet.png     stand, reach, grab, stand with fist   -> pickup_1, pickup_2, pickup_3
  edgar_use_sheet.png        stand, reach, push, draw back         -> use_1, use_2, use_3
  edgar_impatient_sheet.png  arms crossed, tap, arms crossed       -> impatient_0 to impatient_2

The first frame of most action sheets is a standing pose. The game shows the idle frame in
its place, so the tool uses that frame only to measure the sheet.

The old single poses from the model sheet (look, pickup, kneel, crouch, read, point,
horror_a, horror_b, impatient) are deleted.

Scale: Edgar's standing height on each sheet becomes 156 scene units. Every frame is then
made smaller, to RES pixels per scene unit, so the download stays small.

Base point: in a sequence, one foot stays on the ground. The tool keeps that foot in the
same place in every frame of the sequence. On the first frame of the sheet it measures how
far that foot is from the middle of both feet, which is the base point of the idle frame.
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
RES = 1 / 0.29         # pixels per scene unit, the same as the walk frames
GROUND = 0.04          # the lowest 4% of a figure counts as touching the ground

OLD = ['look', 'pickup', 'kneel', 'crouch', 'read', 'point', 'horror_a', 'horror_b', 'impatient']

# sheet, names for each frame (None: do not keep), which foot stays planted, standing frame
SHEETS = [
    ('edgar_idle_sheet', ['idle', 'idle_1', 'idle_2', 'idle_3'], 'front'),
    ('edgar_turn_sheet', [None, 'turn', None], 'middle'),
    ('edgar_talk_sheet', ['talk_0', 'talk_1', 'talk_2', 'talk_3'], 'middle'),
    ('edgar_look_sheet', [None, 'look_1', 'look_2'], 'front'),
    ('edgar_horror_sheet', [None, 'horror_1', 'horror_2'], 'front'),
    ('edgar_kneel_sheet', [None, 'kneel_1', 'kneel_2', 'kneel_3'], 'front'),
    ('edgar_pickup_sheet', [None, 'pickup_1', 'pickup_2', 'pickup_3'], 'front'),
    ('edgar_use_sheet', [None, 'use_1', 'use_2', 'use_3'], 'front'),
    ('edgar_impatient_sheet', ['impatient_0', 'impatient_1', 'impatient_2'], 'back'),
]


def figures(path):
    """Every figure on a sheet, left to right (all these sheets have one row)."""
    a = np.array(Image.open(path).convert('RGBA'))
    lab, n = ndimage.label(a[..., 3] > 40)
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    boxes = ndimage.find_objects(lab)
    found = [(boxes[i], i + 1) for i in range(n) if sizes[i] > 3000]
    found.sort(key=lambda f: f[0][1].start)
    out = []
    for box, i in found:
        piece = a[box].copy()
        piece[lab[box] != i] = 0
        out.append(piece)
    return out


def ground_cols(m):
    low = m[int(m.shape[0] * (1 - GROUND)):]
    return np.where(low.any(axis=0))[0]


def foot(m, which):
    """The x of the planted foot: the front toe, the back heel, or the middle of both feet."""
    cols = ground_cols(m)
    if which == 'front':
        return float(cols.max())
    if which == 'back':
        return float(cols.min())
    return (cols.min() + cols.max()) / 2


def middle(m):
    cols = ground_cols(m)
    return (cols.min() + cols.max()) / 2


def main():
    text = open(FRAMES_JS).read()
    meta = json.loads(re.search(r'EDGAR_FRAMES = (\{.*?\n  \});', text, re.S).group(1))
    steps = json.loads(re.search(r'EDGAR_WALK_STEPS = (\[.*?\]);', text).group(1))
    for old in OLD:
        meta.pop(old, None)
        for suffix in ('', '_warm'):
            p = os.path.join(OUT, old + suffix + '.png')
            if os.path.exists(p):
                os.remove(p)

    for sheet, names, which in SHEETS:
        figs = figures(os.path.join(SRC, sheet + '.png'))
        if len(figs) != len(names):
            raise SystemExit('%s: found %d figures, expected %d' % (sheet, len(figs), len(names)))
        masks = [f[..., 3] > 40 for f in figs]
        # The standing frame sets the scale. On the turn sheet that is the side view.
        k_sheet = EDGAR_HEIGHT / max(figs[0].shape[0], figs[-1].shape[0] if sheet == 'edgar_turn_sheet' else 0)
        # How far the planted foot is from the middle of both feet, on the standing frame.
        offset = foot(masks[0], which) - middle(masks[0])
        shrink = min(1.0, k_sheet * RES)
        for name, piece, m in zip(names, figs, masks):
            if name is None:
                continue
            ax = foot(m, which) - offset
            h, w = piece.shape[:2]
            img = Image.fromarray(piece)
            if shrink < 1:
                w2, h2 = max(1, round(w * shrink)), max(1, round(h * shrink))
                img = img.resize((w2, h2), Image.LANCZOS)
                ax *= w2 / w
                w, h = w2, h2
            k = EDGAR_HEIGHT / (max(figs[0].shape[0], figs[-1].shape[0] if sheet == 'edgar_turn_sheet' else 0) * shrink)
            img.save(os.path.join(OUT, name + '.png'), optimize=True)
            meta[name] = {'w': int(w), 'h': int(h), 'ax': round(float(ax), 1), 'ay': float(h), 'k': round(k, 4)}
            print('%-12s %3d x %3d  base %6.1f  scale %.4f  height %.1f' % (name, w, h, ax, k, h * k))

    lines = ['/* The Fort: Edgar\'s animation frames. Written by tools/cut_edgar2.py (walk) and',
             '   tools/cut_edgar3.py (everything else). Do not edit by hand.',
             '   w, h: size in pixels. ax, ay: the base point in pixels. k: scene units per pixel.',
             '   EDGAR_WALK_STEPS: how far his body moves while each walk frame shows, in scene',
             '   units at scale 1. */',
             '(function () {', '  \'use strict\';',
             '  window.Fort.EDGAR_FRAMES = ' + json.dumps(meta, indent=2).replace('\n', '\n  ') + ';',
             '  window.Fort.EDGAR_WALK_STEPS = ' + json.dumps(steps) + ';',
             '})();', '']
    with open(FRAMES_JS, 'w') as f:
        f.write('\n'.join(lines))


main()
