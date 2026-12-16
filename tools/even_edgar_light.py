"""The Fort: even out the light on Edgar's poses.

Each pose sheet came back from the image tool with its own exposure, so Edgar's coat got
lighter or darker as he changed pose (with his hand over his face, about 25% brighter while
walking than standing). This scales each pose's frames so the coat has the same brightness in
every pose of every set: the brightness of the masked set's walk frames.

The coat is measured as the median brightness of the solid pixels between 30% and 85% of the
figure's height, below the head and the hands at the face. One gain per pose (all its frames),
applied to the plain frame and its warm copy alike. Running it again changes nothing.

Run it after any of the Edgar cut tools (tools/cut_edgar2.py, cut_edgar3.py,
cut_edgar_variant.py), then tools/pack_edgar.py, from the project root:
python3 tools/even_edgar_light.py
"""
import collections
import glob
import os

import numpy as np
from PIL import Image

SETS = ['assets/edgar', 'assets/edgar_hand', 'assets/edgar_brass']
QUALITY = 88


def coat(path):
    a = np.array(Image.open(path).convert('RGBA')).astype(float)
    solid = a[..., 3] > 200
    rows = np.where(solid.any(1))[0]
    top, bottom = rows.min(), rows.max()
    h = bottom - top
    band = np.zeros_like(solid)
    band[int(top + 0.30 * h):int(top + 0.85 * h)] = True
    m = solid & band
    lum = 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]
    return float(np.median(lum[m]))


def poses(folder):
    g = collections.defaultdict(list)
    for f in sorted(glob.glob(os.path.join(folder, '*.webp'))):
        name = os.path.basename(f)[:-5]
        if name.endswith('_warm'):
            continue
        g[name.split('_')[0]].append(f)
    return g


def main():
    target = np.mean([coat(f) for f in poses('assets/edgar')['walk']])
    print('target (masked walk coat): %.1f' % target)
    for folder in SETS:
        for pose, files in poses(folder).items():
            level = np.mean([coat(f) for f in files])
            gain = target / level
            if abs(gain - 1) < 0.02:
                continue
            for f in files:
                for path in (f, f[:-5] + '_warm.webp'):
                    if not os.path.exists(path):
                        continue
                    im = Image.open(path).convert('RGBA')
                    a = np.array(im).astype(float)
                    a[..., :3] = np.clip(a[..., :3] * gain, 0, 255)
                    Image.fromarray(a.astype('uint8')).save(path, 'WEBP', quality=QUALITY, method=4)
            print('%-18s %-10s %.1f -> x%.2f' % (folder, pose, level, gain))


main()
