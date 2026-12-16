"""Cut Edgar's animation frames out of his model sheet.

  python3 tools/cut_edgar.py path/to/edgar_model_sheet.png

The sheet must have a transparent background. Each figure on it is found as one
connected shape. The boxes below name which shape is which frame; if a new sheet
moves the figures, update the boxes (x, y of the figure's top-left corner, roughly).

Writes assets/edgar/<frame>.png and js/edgar_frames.js. For each frame it records
its size, its base point (the middle of the body at the soles of the feet), and its
scale: the number of scene units per pixel, so every frame shows Edgar at the same
height in the game even when the sheet draws some poses larger than others.
"""
import json
import os
import sys

import cv2
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

EDGAR_HEIGHT = 156.0   # scene units at scale 1; must match HEIGHT in js/actor.js
WALK_HEIGHT = 217.0    # pixel height of a standing walk frame on the sheet
POSE_HEIGHT = 308.0    # pixel height of a standing pose on the sheet (rows 2 and 3)

# name: (approximate x, y of the figure's top-left corner on the sheet, which row scale it uses)
FRAMES = {
    'walk_0': (709, 21, 'walk'), 'walk_1': (834, 21, 'walk'), 'walk_2': (932, 22, 'walk'),
    'walk_3': (1073, 25, 'walk'), 'walk_4': (1159, 25, 'walk'), 'walk_5': (1304, 22, 'walk'),
    'walk_6': (1416, 21, 'walk'), 'walk_7': (1542, 21, 'walk'),
    'idle': (706, 268, 'pose'), 'talk_a': (868, 275, 'pose'), 'horror_a': (1086, 274, 'pose'),
    'talk_b': (1270, 281, 'pose'), 'impatient': (1516, 274, 'pose'),
    'look': (524, 621, 'pose'), 'pickup': (645, 653, 'pose'), 'horror_b': (830, 659, 'pose'),
    'crouch': (1005, 749, 'pose'), 'kneel': (1181, 694, 'pose'), 'read': (1330, 688, 'pose'),
    'point': (1488, 604, 'pose'),
}


def main(sheet_path):
    sheet = np.array(Image.open(sheet_path).convert('RGBA'))
    alpha = (sheet[:, :, 3] > 40).astype(np.uint8)
    n, lab, stats, _ = cv2.connectedComponentsWithStats(alpha, 8)
    out_dir = os.path.join(ROOT, 'assets', 'edgar')
    os.makedirs(out_dir, exist_ok=True)
    meta = {}
    for name, (fx, fy, row) in FRAMES.items():
        # The largest shape whose top-left corner is near the given point.
        best, best_area = None, 0
        for i in range(1, n):
            x, y, w, h, area = stats[i]
            if abs(x - fx) < 30 and abs(y - fy) < 30 and area > best_area:
                best, best_area = i, area
        if best is None:
            raise SystemExit('No figure found near %s for %s' % ((fx, fy), name))
        x, y, w, h, _ = stats[best]
        # Keep only this shape: drops neighbours and stray marks inside the box.
        piece = sheet[y:y + h, x:x + w].copy()
        piece[lab[y:y + h, x:x + w] != best] = 0
        a = piece[:, :, 3] > 40
        # Base point: the middle of the upper body, so the torso does not jump between frames.
        upper = a[: max(1, int(h * 0.45))]
        cols = np.where(upper.any(axis=0))[0]
        ax = float(cols.min() + cols.max()) / 2
        ay = float(h)
        scale = EDGAR_HEIGHT / (WALK_HEIGHT if row == 'walk' else POSE_HEIGHT)
        Image.fromarray(piece).save(os.path.join(out_dir, name + '.png'), optimize=True)
        meta[name] = {'w': int(w), 'h': int(h), 'ax': round(ax, 1), 'ay': ay, 'k': round(scale, 4)}
        print('%-10s %3d x %3d  base %.0f, %.0f  scale %.3f' % (name, w, h, ax, ay, scale))
    lines = ['/* The Fort: Edgar\'s animation frames. Written by tools/cut_edgar.py. Do not edit by hand.',
             '   w, h: size in pixels. ax, ay: the base point in pixels. k: scene units per pixel. */',
             '(function () {', '  \'use strict\';',
             '  window.Fort.EDGAR_FRAMES = ' + json.dumps(meta, indent=2).replace('\n', '\n  ') + ';',
             '})();', '']
    with open(os.path.join(ROOT, 'js', 'edgar_frames.js'), 'w') as f:
        f.write('\n'.join(lines))
    print('wrote %d frames' % len(meta))


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'art_sources', 'edgar_model_sheet.png'))
