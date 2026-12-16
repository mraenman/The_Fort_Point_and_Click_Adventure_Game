"""The Fort: cut the hitched horse (standing and walking) for the Gate.

  python3 tools/cut_horse2.py      (run it after tools/cut_cart.py, which rewrites js/props_art.js)

Sources in art_sources/:
  horse_hitched.png      the horse standing, with taut traces running off the left edge
  horse_walk_sheet.png   8 walk frames, 2 rows of 4, facing right, with the same traces

The burial ground keeps the unhitched horse from tools/cut_cart.py (traces hanging loose).
The Gate uses this hitched horse: standing, it is split into body and head (so the head
can dip, as before); while the cart rolls, the game shows the walk frames instead.

The walk frames are drawn walking in place: the hooves on the ground do not move back
from one frame to the next. So no speed keeps them perfectly still on the road. The game
uses one cycle for every CYCLE body lengths, which is close to a real horse's stride.

Writes assets/props/horse_hitched_body.png, horse_hitched_head.png, horse_walk_0.png to
horse_walk_7.png, and adds "horseHitched" to js/props_art.js.
"""
import json
import re

import numpy as np
from PIL import Image
from scipy import ndimage

SRC = 'art_sources/'
HORSE_UNITS_H = 94     # the same height as the unhitched horse (tools/cut_cart.py)
CUT_X = 1050           # the neck cut, in horse_hitched.png pixels (just in front of the collar)
STRIP = 50             # the body layer keeps this much neck past the cut
PIVOT = (1050, 326)    # the head turns about this point (the middle of the neck at the cut)
OUT_W = 560            # the standing pictures are saved this many pixels wide
WALK_OUT_H = 300       # the walk frames are saved this many pixels high
CYCLE = 0.62           # one walk cycle covers this many body lengths (rump to chest)


def main():
    text = open('js/props_art.js').read()
    data = json.loads(re.search(r'PROPS = (\{.*\});', text, re.S).group(1))

    # ---------- Standing ----------
    st = Image.open(SRC + 'horse_hitched.png').convert('RGBA')
    a = np.array(st)
    mask = a[..., 3] > 40
    ys, xs = np.where(mask)
    bb = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    body = a.copy()
    body[:, CUT_X + STRIP:, 3] = 0
    head = a.copy()
    head[:, :CUT_X, 3] = 0
    k = OUT_W / (bb[2] - bb[0])
    size = (OUT_W, round((bb[3] - bb[1]) * k))
    for name, arr in (('horse_hitched_body', body), ('horse_hitched_head', head)):
        Image.fromarray(arr).crop(bb).resize(size, Image.LANCZOS).save('assets/props/' + name + '.png', optimize=True)
    hu = HORSE_UNITS_H / (bb[3] - bb[1])          # scene units per source pixel
    w_units = (bb[2] - bb[0]) * hu
    # The body length, rump to chest: the widest stretch of horse in the rows above the traces.
    trace_top = min(np.where(mask[:, 30])[0])
    rows = mask[bb[1] + int((trace_top - bb[1]) * 0.45): trace_top - 5]
    cols = np.where(rows.any(axis=0))[0]
    rump = cols.min()
    chest = np.where(mask[trace_top - 40, :])[0].max()
    body_len = (chest - rump) * hu
    hitched = {
        'body': 'assets/props/horse_hitched_body.png', 'head': 'assets/props/horse_hitched_head.png',
        'w': round(w_units, 1), 'h': HORSE_UNITS_H,
        'pivot': [round((PIVOT[0] - bb[0] - (bb[2] - bb[0]) / 2) * hu, 1), round((PIVOT[1] - bb[3]) * hu, 1)],
        # The rump, from the base point: the game puts it over the ends of the cart's shafts.
        'rump': round((rump - bb[0] - (bb[2] - bb[0]) / 2) * hu, 1),
    }

    # ---------- Walking ----------
    sh = np.array(Image.open(SRC + 'horse_walk_sheet.png').convert('RGBA'))
    lab, n = ndimage.label(sh[..., 3] > 40)
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    boxes = ndimage.find_objects(lab)
    found = [(boxes[i], i + 1) for i in range(n) if sizes[i] > 2000]
    half = sh.shape[0] / 2
    found.sort(key=lambda f: (f[0][0].start > half, f[0][1].start))
    if len(found) != 8:
        raise SystemExit('expected 8 walk frames, found %d' % len(found))
    # One common box per frame: the cells are already lined up, so each frame keeps its
    # place in its cell. Every row shares one ground line (the lowest hoof in that row).
    width = max(b[1].stop - b[1].start for b, _ in found) + 2
    tops = [b[0].start for b, _ in found]
    grounds = {}
    for b, _ in found:
        r = b[0].start > half
        grounds[r] = max(grounds.get(r, 0), b[0].stop)
    height = max(grounds[b[0].start > half] - b[0].start for b, _ in found)
    pieces = []
    for b, i in found:
        g = grounds[b[0].start > half]
        x0 = b[1].start
        piece = sh[g - height:g, x0:x0 + width].copy()
        piece[lab[g - height:g, x0:x0 + width] != i] = 0
        pieces.append(piece)

    # The walk sheet draws the horse a little differently from the standing picture, so a
    # plain height match leaves it too small. Search for the scale and the shift that make
    # the upper body (everything above the traces) of frame 1, which has all four hooves
    # down, cover the standing picture best. Frame 1 then stands where the standing horse stood.
    stand = mask[bb[1]:bb[3], bb[0]:bb[2]]
    s_cut = trace_top - bb[1]                    # the standing picture's rows above the traces
    f1 = pieces[1][..., 3] > 40
    w_cut = min(np.where(f1[:, 3])[0])
    best = None
    for scale in np.arange(0.90, 1.16, 0.01):
        # scale 1.0: the same height as the standing horse
        k_px = (bb[3] - bb[1]) / height * scale  # standing pixels per sheet pixel
        wimg = Image.fromarray(pieces[1]).resize((max(1, round(width * k_px)), max(1, round(height * k_px))), Image.BILINEAR)
        wm = np.array(wimg)[..., 3] > 40
        H, W = stand.shape
        top = H - wm.shape[0]                    # both stand on the same ground line
        for dx in range(-160, 161, 4):
            canvas = np.zeros_like(stand)
            ys0, ys1 = max(0, top), H
            xs0, xs1 = max(0, dx), min(W, dx + wm.shape[1])
            if xs1 <= xs0:
                continue
            canvas[ys0:ys1, xs0:xs1] = wm[ys0 - top:, xs0 - dx:xs1 - dx]
            up_c, up_s = canvas[:s_cut], stand[:s_cut]
            iou = (up_c & up_s).sum() / max(1, (up_c | up_s).sum())
            if best is None or iou > best[0]:
                best = (iou, scale, dx, k_px)
    iou, scale, dx, k_px = best
    print('walk frames: scale %.2f of the height match, shift %d px, overlap %.2f' % (scale, dx, iou))
    wk = hu * k_px                             # scene units per sheet pixel
    left_units = -w_units / 2 + dx * hu
    out_k = WALK_OUT_H / height
    frames = []
    for j, p in enumerate(pieces):
        img = Image.fromarray(p).resize((round(width * out_k), WALK_OUT_H), Image.LANCZOS)
        name = 'assets/props/horse_walk_%d.png' % j
        img.save(name, optimize=True)
        frames.append(name)
    hitched['walk'] = {
        'frames': frames,
        'x': round(left_units, 1), 'y': round(-height * wk, 1),
        'w': round(width * wk, 1), 'h': round(height * wk, 1),
        'cycle': round(CYCLE * body_len, 1),
    }
    data['horseHitched'] = hitched
    print(json.dumps(hitched, indent=1))
    with open('js/props_art.js', 'w') as f:
        f.write('/* The Fort: painted props. Written by tools/cut_cart.py and tools/cut_horse2.py. Do not edit by hand.\n'
                '   Sizes and points are in scene units at scale 1, measured from the base point:\n'
                '   the middle of the bottom edge. */\n'
                '(function () {\n  \'use strict\';\n  window.Fort.PROPS = ' + json.dumps(data, indent=2).replace('\n', '\n  ') + ';\n})();\n')


main()
