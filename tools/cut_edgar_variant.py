"""The Fort: cut one of Edgar's variant frame sets.

  python3 tools/cut_edgar_variant.py hand
  python3 tools/cut_edgar_variant.py brass

In Beat 3C Edgar has no mask of his own. js/actor.js shows:
  hand:  with no mask (the lamp run, until he puts on Corus's brass mask), his hand over his face;
  brass: once he wears Corus's brass mask.

Sources: art_sources/<variant>/edgar_<pose>_sheet.png. Each one is an edit of the masked sheet
of the same name in art_sources/, made with prompt A (hand) or prompt B (brass) in the art doc.

Scale. Hand: each sheet takes its scale from the MASKED sheet, because the edits keep every
figure in the same place and size, and his bowed head makes the hand-over-face figure a
little shorter. Brass: his head is upright, so each sheet is scaled by its own standing
frame, the same way tools/cut_edgar2.py and cut_edgar3.py scale the masked sheets. (The brass
turn sheet came back at a different size, which this also handles.)

Base point. The masked frame's base point, moved by however far the boots moved between the
two pictures (no edit changed the legs). Measured on the upper body, the hair and the hand
at his face would move it, and he would slide between frames.

Writes:
  assets/edgar_<variant>/<frame>.webp and <frame>_warm.webp   (the same frame names as the masked set)
  js/edgar_frames_<variant>.js                                 (Fort.EDGAR_FRAMES_HAND or _BRASS)

The walk steps stay the masked set's: the legs are the same.

Afterwards, run tools/even_edgar_light.py: it evens out the exposure between the poses.
"""
import json
import os

import numpy as np
from PIL import Image
from scipy import ndimage

import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
MASKED = os.path.join(ROOT, 'art_sources')
VARIANT = sys.argv[1] if len(sys.argv) > 1 else ''
if VARIANT not in ('hand', 'brass'):
    raise SystemExit('usage: python3 tools/cut_edgar_variant.py hand|brass')
OWN_SCALE = VARIANT == 'brass'
SRC = os.path.join(ROOT, 'art_sources', VARIANT)
OUT = os.path.join(ROOT, 'assets', 'edgar_' + VARIANT)
FRAMES_JS = os.path.join(ROOT, 'js', 'edgar_frames_' + VARIANT + '.js')

EDGAR_HEIGHT = 156.0      # must match tools/cut_edgar2.py, tools/cut_edgar3.py and js/actor.js
WALKING_SHORTER = 1.02    # as in tools/cut_edgar2.py
RES = 1 / 0.29            # as in tools/cut_edgar3.py
GROUND = 0.04
GAIN = np.array([1.34, 1.04, 0.62])   # the warm copy, as in tools/make_warm.py
LIFT = np.array([14.0, 7.0, 0.0])
WEBP_QUALITY = 90

# As in tools/cut_edgar3.py: sheet, frame names (None: not kept), the planted foot.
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


def figures(path, rows=1):
    """Every figure on a sheet: top row first, then left to right."""
    a = np.array(Image.open(path).convert('RGBA'))
    lab, n = ndimage.label(a[..., 3] > 40)
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    boxes = ndimage.find_objects(lab)
    found = [(boxes[i], i + 1) for i in range(n) if sizes[i] > 3000]
    half = a.shape[0] / 2
    found.sort(key=lambda f: (rows > 1 and f[0][0].start > half, f[0][1].start))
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
    cols = ground_cols(m)
    if which == 'front':
        return float(cols.max())
    if which == 'back':
        return float(cols.min())
    return (cols.min() + cols.max()) / 2


def feet_mid(m):
    """The middle of what touches the ground."""
    cols = ground_cols(m)
    return (cols.min() + cols.max()) / 2


def base_upper(m):
    """As in tools/cut_edgar2.py: the middle of the upper body, for walk frames."""
    up = m[: max(1, int(m.shape[0] * 0.45))]
    cols = np.where(up.any(axis=0))[0]
    return (cols.min() + cols.max()) / 2


def write(name, img):
    """The frame and its warm copy, as WebP."""
    img.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=WEBP_QUALITY, method=4)
    a = np.array(img).astype(float)
    a[..., :3] = np.clip(a[..., :3] * GAIN + LIFT, 0, 255)
    Image.fromarray(a.astype('uint8')).save(os.path.join(OUT, name + '_warm.webp'), 'WEBP', quality=WEBP_QUALITY, method=4)


def main():
    os.makedirs(OUT, exist_ok=True)
    meta = {}

    # Walk: the same scale as the masked walk sheet, no shrinking (as in cut_edgar2.py).
    masked = figures(os.path.join(MASKED, 'edgar_walk_sheet.png'), rows=2)
    walk = figures(os.path.join(SRC, 'edgar_walk_sheet.png'), rows=2)
    if len(walk) != len(masked):
        raise SystemExit('walk: found %d figures, expected %d' % (len(walk), len(masked)))
    k = EDGAR_HEIGHT / (max(p.shape[0] for p in (walk if OWN_SCALE else masked)) * WALKING_SHORTER)
    for i, p in enumerate(walk):
        name = 'walk_%d' % i
        write(name, Image.fromarray(p))
        h, w = p.shape[:2]
        # The masked frame's base point, moved as far as the boots moved.
        mm, hm = masked[i][..., 3] > 40, p[..., 3] > 40
        ax = base_upper(mm) + feet_mid(hm) - feet_mid(mm)
        meta[name] = {'w': int(w), 'h': int(h), 'ax': round(float(ax), 1), 'ay': float(h), 'k': round(k, 4)}
        print('%-12s %3d x %3d  scale %.4f  height %.1f' % (name, w, h, k, h * k))

    for sheet, names, which in SHEETS:
        figs = figures(os.path.join(SRC, sheet + '.png'))
        ref = figures(os.path.join(MASKED, sheet + '.png'))
        if len(figs) != len(names) or len(ref) != len(names):
            raise SystemExit('%s: found %d figures (masked %d), expected %d' % (sheet, len(figs), len(ref), len(names)))
        # The scale comes from a standing frame (as in cut_edgar3.py): the masked sheet's, or
        # for the brass set the sheet's own.
        scale_from = figs if OWN_SCALE else ref
        stand = max(scale_from[0].shape[0], scale_from[-1].shape[0] if sheet == 'edgar_turn_sheet' else 0)
        k_sheet = EDGAR_HEIGHT / stand
        shrink = min(1.0, k_sheet * RES)
        rmasks = [f[..., 3] > 40 for f in ref]
        offset = foot(rmasks[0], which) - (ground_cols(rmasks[0]).min() + ground_cols(rmasks[0]).max()) / 2
        for i, (name, piece) in enumerate(zip(names, figs)):
            if name is None:
                continue
            # The masked frame's base point (as in cut_edgar3.py), moved as far as the boots moved.
            # r converts masked-sheet pixels to this sheet's pixels (1 unless the sheet changed size).
            r = figs[0].shape[0] / float(ref[0].shape[0]) if OWN_SCALE else 1.0
            ax = (foot(rmasks[i], which) - offset - feet_mid(rmasks[i])) * r + feet_mid(piece[..., 3] > 40)
            h, w = piece.shape[:2]
            img = Image.fromarray(piece)
            if shrink < 1:
                w2, h2 = max(1, round(w * shrink)), max(1, round(h * shrink))
                img = img.resize((w2, h2), Image.LANCZOS)
                ax *= w2 / w
                w, h = w2, h2
            k = EDGAR_HEIGHT / (stand * shrink)
            write(name, img)
            meta[name] = {'w': int(w), 'h': int(h), 'ax': round(float(ax), 1), 'ay': float(h), 'k': round(k, 4)}
            print('%-12s %3d x %3d  base %6.1f  scale %.4f  height %.1f' % (name, w, h, ax, k, h * k))

    what = {'hand': 'hand-over-face frames (Beat 3C, with no mask on)', 'brass': 'brass-mask frames (Beat 3C, in Corus\'s mask)'}[VARIANT]
    lines = ['/* The Fort: Edgar\'s ' + what + '. Written by',
             '   tools/cut_edgar_variant.py ' + VARIANT + '. Do not edit by hand. The same fields as js/edgar_frames.js. */',
             '(function () {', '  \'use strict\';',
             '  window.Fort.EDGAR_FRAMES_' + VARIANT.upper() + ' = ' + json.dumps(meta, indent=2).replace('\n', '\n  ') + ';',
             '})();', '']
    with open(FRAMES_JS, 'w') as f:
        f.write('\n'.join(lines))


main()
