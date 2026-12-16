"""The Fort: cut the painted art for Beat 2.

Sources in art_sources/:
  burial_bg.png, burial_fg.png    the burial ground, and its foreground
  shed_bg.png                     the inside of Keeper Wicker's shed
  wicker_sheet.png                Wicker: profile, front, back, talking (hand raised)
  tully_sheet.png, brann_sheet.png
                                  the diggers: profile, front, back, three-quarter, seated on a box
  pyre_fire.png                   a wall of flame on a transparent background

The seated cells sit on a wooden box. The diggers sit on coffin seven in the game, so
this tool removes the box. Guard shapes keep the legs and boots. A flood fill from the
open wood outside the guard shapes removes the wood up to the ink outline of the legs.

  field_lectern.png               Dunmore's folding field lectern, with its lantern
  coffins.png                     one coffin, closed (left) and open with the lid leaning back (right)
  graves_bg.png, graves_fg.png    the old graves, and their foreground
  ghoul_sheet.png                 the half-buried ghoul: idle, reach, grab, still (facing left)

Writes assets/painted/burial_bg.jpg, burial_fg.webp, shed_bg.jpg, assets/npc/<name>.png,
assets/props/lectern.png, lectern_warm.png, coffin_closed.png, coffin_open.png, fire.png,
and js/beat2_painted.js.
Run from the project root: python3 tools/cut_beat2.py, then python3 tools/make_warm.py
"""
import json
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance
from scipy import ndimage

SRC = 'art_sources/'
OUT_H = 420          # pixel height of each standing figure image

# Height in scene units at scale 1. Edgar is 156.
UNITS = {'wicker': 150, 'tully': 166, 'brann': 148}

# The columns of each sheet, left to right, in source pixels.
COLUMNS = {
    'wicker': {'profile': (40, 420), 'front': (440, 840), 'back': (880, 1280), 'talk': (1300, 1774)},
    'tully': {'profile': (40, 320), 'front': (340, 760), 'back': (760, 1110), 'three': (1130, 1520), 'seated': (1540, 1983)},
    'brann': {'profile': (60, 330), 'front': (420, 780), 'back': (800, 1150), 'three': (1190, 1540), 'seated': (1590, 1983)},
}

# The seated cells, in pixels of the seated crop (the crop starts at the cell's top-left).
# box: the wooden box. guards: shapes that cover the legs, boots and hands over the box.
SEATED = {
    'tully': {
        'crop': (1540, 150, 1983, 793),
        'box': (16, 440, 404, 616),
        'guards': [
            [(45, 440), (168, 440), (162, 498), (152, 506), (152, 634), (54, 634), (56, 600), (70, 590), (69, 508), (58, 500), (44, 482)],
            [(294, 440), (422, 440), (418, 494), (388, 500), (386, 575), (410, 590), (412, 634), (296, 634), (300, 506), (290, 470)],
            [(232, 392), (318, 392), (318, 458), (232, 458)],
        ],
    },
    'brann': {
        'crop': (1600, 160, 1983, 793),
        'box': (28, 415, 328, 597),
        'guards': [
            [(26, 415), (128, 415), (128, 494), (137, 500), (137, 626), (35, 626), (38, 500), (26, 490)],
            [(236, 415), (346, 415), (346, 500), (345, 626), (230, 626), (235, 500)],
        ],
        # Strips of box beside the boot shafts, cut out by hand: the ink edge of the box shields them.
        'cuts': [(62, 500, 75, 560), (302, 484, 328, 578), (238, 495, 245, 550),
        ],
    },
}

LECTERN_UNITS = 112   # the field lectern's height in scene units at scale 1, lantern hook included

GAIN = np.array([1.34, 1.04, 0.62])   # the warm copy: the same values as tools/make_warm.py
LIFT = np.array([14.0, 7.0, 0.0])


def components(a):
    lab, n = ndimage.label(a[..., 3] > 40)
    return lab, n


def cell(sheet, col):
    """The figure in one column of a sheet: its largest piece, and any small pieces inside its box."""
    a = np.array(sheet)
    lab, n = components(a)
    x0, x1 = col
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    centres = ndimage.center_of_mass(np.ones_like(lab), lab, range(1, n + 1))
    best = max((i for i in range(n) if x0 <= centres[i][1] < x1), key=lambda i: sizes[i])
    sl = ndimage.find_objects(lab)[best]
    keep = [best + 1]
    for i in range(n):
        cy, cx = centres[i]
        if i != best and sizes[i] > 30 and sl[0].start <= cy < sl[0].stop and sl[1].start <= cx < sl[1].stop:
            keep.append(i + 1)
    b = a.copy()
    b[..., 3] = np.where(np.isin(lab, keep), b[..., 3], 0)
    return Image.fromarray(b)


def finish(img, out_h=OUT_H):
    """Crop to the figure and scale it. The base point is the middle of what is drawn in the lowest 8%."""
    bb = img.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
    img = img.crop(bb)
    scale = out_h / img.height
    img = img.resize((round(img.width * scale), out_h), Image.LANCZOS)
    a = np.array(img)[..., 3]
    low = a[int(out_h * 0.92):, :].max(0) > 40
    cols = np.where(low)[0]
    ax = (cols.min() + cols.max()) / 2 / img.width
    return img, float(ax), bb, scale


def entry(name, img, units, out_h=OUT_H):
    img, ax, bb, scale = finish(img, out_h)
    img.save('assets/npc/' + name + '.png', optimize=True)
    return {'src': 'assets/npc/' + name + '.png', 'w': round(units * img.width / img.height, 1), 'h': units, 'ax': round(ax, 3)}, bb


def remove_box(name):
    """The seated cell with the wooden box removed."""
    spec = SEATED[name]
    sheet = Image.open(SRC + name + '_sheet.png').convert('RGBA')
    x0, y0, x1, y1 = spec['crop']
    img = cell(sheet, (x0, x1)).crop(spec['crop'])
    a = np.array(img).astype(float)
    h, w = a.shape[:2]
    bx0, by0, bx1, by1 = spec['box']
    inbox = np.zeros((h, w), bool)
    inbox[by0:by1, bx0:bx1] = True
    guard = Image.new('L', (w, h), 0)
    d = ImageDraw.Draw(guard)
    for g in spec['guards']:
        d.polygon(g, fill=255)
    guard = np.array(guard) > 0
    # Wood: the warm, saturated brown of the box. The trousers are greyer, and the ink is dark.
    mx = a[..., :3].max(2)
    sat = (mx - a[..., :3].min(2)) / np.maximum(mx, 1)
    woodc = (sat > 0.33) & (mx / 255 > 0.18) & inbox
    # Outside the guards, the whole box goes. Inside them, wood goes only where it joins the
    # wood outside without crossing ink or cloth.
    outside = inbox & ~guard
    lab, n = ndimage.label(woodc | outside)
    joined = np.isin(lab, np.unique(lab[outside]))
    keep = (a[..., 3] > 40) & ~(joined & inbox)
    for cx0, cy0, cx1, cy1 in spec.get('cuts', []):
        keep[cy0:cy1, cx0:cx1] = False
    keep = ndimage.binary_opening(keep, iterations=1) | (keep & ~inbox)
    a[..., 3] = np.where(keep, a[..., 3], 0)
    out = Image.fromarray(a.astype('uint8'))
    return out, by0


def warm_copy(img):
    a = np.array(img).astype(float)
    a[..., :3] = np.clip(a[..., :3] * GAIN + LIFT, 0, 255)
    return Image.fromarray(a.astype('uint8'))


def backgrounds():
    Image.open(SRC + 'burial_bg.png').convert('RGB').save('assets/painted/burial_bg.jpg', quality=88)
    Image.open(SRC + 'shed_bg.png').convert('RGB').save('assets/painted/shed_bg.jpg', quality=88)
    Image.open(SRC + 'burial_fg.png').convert('RGBA').save('assets/painted/burial_fg.webp', quality=90)
    Image.open(SRC + 'graves_bg.png').convert('RGB').save('assets/painted/graves_bg.jpg', quality=88)
    Image.open(SRC + 'graves_fg.png').convert('RGBA').save('assets/painted/graves_fg.webp', quality=90)


def largest_pieces(path, count):
    """The largest figures on a sheet, left to right, each with everything else cleared."""
    a = np.array(Image.open(SRC + path).convert('RGBA'))
    lab, n = components(a)
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    keep = sorted(range(n), key=lambda i: -sizes[i])[:count]
    boxes = ndimage.find_objects(lab)
    out = []
    for i in sorted(keep, key=lambda i: boxes[i][1].start):
        piece = a[boxes[i]].copy()
        piece[lab[boxes[i]] != i + 1] = 0
        out.append(Image.fromarray(piece))
    return out


def lectern():
    img = largest_pieces('field_lectern.png', 1)[0]
    img = img.resize((round(img.width * 600 / img.height), 600), Image.LANCZOS)
    img.save('assets/props/lectern.png', optimize=True)
    warm_copy(img).save('assets/props/lectern_warm.png', optimize=True)
    a = np.array(img).astype(float)
    # The lantern: the bright orange flame pixels (the pale pages of the book are not orange).
    # Its centre, measured from the base point.
    bright = (a[..., 0] > 200) & (a[..., 1] > 120) & (a[..., 2] < 110) & (a[..., 3] > 200)
    ys, xs = np.where(bright)
    k = LECTERN_UNITS / img.height
    low = a[int(img.height * 0.92):, :, 3].max(0) > 40
    cols = np.where(low)[0]
    ax = (cols.min() + cols.max()) / 2
    lantern = [round(float(xs.mean() - ax) * k, 1), round(float(ys.mean() - img.height) * k, 1)]
    return {'src': 'assets/props/lectern.png', 'w': round(img.width * k, 1), 'h': LECTERN_UNITS,
            'ax': round(float(ax / img.width), 3), 'lantern': lantern}


def coffins():
    closed, opened = largest_pieces('coffins.png', 2)
    # The sheet is lit for a daytime look. Darken both a little for the night scene.
    closed = ImageEnhance.Brightness(closed).enhance(0.82)
    opened = ImageEnhance.Brightness(opened).enhance(0.82)
    scale = 420 / closed.width
    closed = closed.resize((420, round(closed.height * scale)), Image.LANCZOS)
    w_open = round(opened.width * scale)
    opened = opened.resize((w_open, round(opened.height * scale)), Image.LANCZOS)
    closed.save('assets/props/coffin_closed.png', optimize=True)
    opened.save('assets/props/coffin_open.png', optimize=True)
    # Both are drawn at the same scale: the open one is a little wider (the lid hangs over
    # the far end) and much taller (the lid leans up behind the box).
    return {'closed': {'src': 'assets/props/coffin_closed.png', 'aspect': round(closed.height / closed.width, 4)},
            'open': {'src': 'assets/props/coffin_open.png', 'aspect': round(opened.height / opened.width, 4),
                     'wRatio': round(opened.width / closed.width, 4)}}


GHOUL_UNITS = 118   # the idle pose, top to bottom, in scene units at scale 1


def ghoul():
    """The four ghoul poses, all at the sheet's scale. The base point is the middle of the
    flat bottom of the earth mound, so the mound stays still while the body moves."""
    poses = largest_pieces('ghoul_sheet.png', 4)
    k = GHOUL_UNITS / poses[0].height
    out = {}
    for name, img in zip(['idle', 'reach', 'grab', 'still'], poses):
        a = np.array(img)[..., 3] > 40
        # The foot of the mound: the lowest row that is mostly earth. (In the still pose the
        # hands hang lower than the mound, so the picture's bottom edge is not the ground.)
        wide = np.where(a.sum(1) > 0.4 * img.width)[0]
        row = wide.max()
        cols = np.where(a[row])[0]
        ax = (cols.min() + cols.max()) / 2
        scale = 400 / poses[0].height
        w0, h0 = img.width, img.height
        img = img.resize((round(w0 * scale), round(h0 * scale)), Image.LANCZOS)
        img.save('assets/props/ghoul_' + name + '.png', optimize=True)
        out[name] = {'src': 'assets/props/ghoul_' + name + '.png', 'w': round(w0 * k, 1), 'h': round(h0 * k, 1),
                     'ax': round(float(ax) / w0, 3), 'ay': round(float(row + 1) / h0, 3)}
    return out


def fire():
    img = Image.open(SRC + 'pyre_fire.png').convert('RGBA')
    img = img.crop(img.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox())
    img = img.resize((900, round(900 * img.height / img.width)), Image.LANCZOS)
    img.save('assets/props/fire.png', optimize=True)
    return {'src': 'assets/props/fire.png', 'aspect': round(img.height / img.width, 4)}


def main():
    backgrounds()
    painted = {}
    sheets = {n: Image.open(SRC + n + '_sheet.png').convert('RGBA') for n in COLUMNS}

    # Wicker: the front pose, and the pose with one hand raised while he speaks.
    painted['wicker'], _ = entry('wicker', cell(sheets['wicker'], COLUMNS['wicker']['front']), UNITS['wicker'])
    painted['wicker']['talk'], _ = entry('wicker_talk', cell(sheets['wicker'], COLUMNS['wicker']['talk']), UNITS['wicker'])

    for n in ('tully', 'brann'):
        # Standing at the fence: the three-quarter pose, so the figure can turn to face a speaker.
        # Kneeling at the rails during the rite: the back pose. The front pose sets the sheet's scale.
        painted[n], _ = entry(n, cell(sheets[n], COLUMNS[n]['three']), UNITS[n])
        front_bb = finish(cell(sheets[n], COLUMNS[n]['front']))[2]
        painted[n + '_back'], _ = entry(n + '_back', cell(sheets[n], COLUMNS[n]['back']), UNITS[n])
        # Seated: the sheet draws every cell at the same size, so the seated figure keeps the
        # sheet's scale. drop: the distance from the seat down to the base point, in scene units.
        seated, seat_y = remove_box(n)
        units_per_px = UNITS[n] / (front_bb[3] - front_bb[1])
        img, ax, bb, scale = finish(seated, round(OUT_H * (seated.getchannel('A').getbbox()[3] - seated.getchannel('A').getbbox()[1]) / (front_bb[3] - front_bb[1])))
        img.save('assets/npc/' + n + '_sit.png', optimize=True)
        hpx = bb[3] - bb[1]
        painted[n + '_sit'] = {'src': 'assets/npc/' + n + '_sit.png', 'w': round(units_per_px * (bb[2] - bb[0]), 1),
                               'h': round(units_per_px * hpx, 1), 'ax': round(ax, 3),
                               'drop': round(units_per_px * (bb[3] - seat_y), 1)}
        print(n, painted[n], painted[n + '_sit'])

    painted['lectern'] = lectern()
    props = {'fire': fire(), 'coffinArt': coffins(), 'ghoul': ghoul()}
    print('wicker', painted['wicker'])
    print('lectern', painted['lectern'], 'fire', props['fire'])
    with open('js/beat2_painted.js', 'w') as f:
        f.write('/* The Fort: painted art for Beat 2. Written by tools/cut_beat2.py. Do not edit by hand.\n'
                '   w, h: size in scene units at scale 1. ax: the base point, as a fraction of the width.\n'
                '   drop (seated figures): the distance from the seat down to the base point. */\n'
                '(function () {\n  \'use strict\';\n  var F = window.Fort;\n'
                '  var painted = ' + json.dumps(painted, indent=2).replace('\n', '\n  ') + ';\n'
                '  Object.keys(painted).forEach(function (k) { F.PAINTED[k] = painted[k]; });\n'
                '  var props = ' + json.dumps(props) + ';\n'
                '  Object.keys(props).forEach(function (k) { F.PROPS[k] = props[k]; });\n})();\n')


main()
