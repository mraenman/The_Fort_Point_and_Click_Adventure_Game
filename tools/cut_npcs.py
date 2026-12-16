"""The Fort: cut the painted NPC figures for the game.

Hobb, Pike and the two soldiers come from their full-figure images. Shegra comes from her turnaround sheet:
the plain standing pose, and the pose with one hand raised for when she speaks. Dunmore is built from his seated
parts sheet: the far arm, the body, the head (at 80%) and the near arm with the
clipboard, joined at the neck and the shoulder.

Writes assets/npc/<name>.png and js/npc_art.js.
Run from the project root: python3 tools/cut_npcs.py
"""
import json
import numpy as np
from PIL import Image, ImageEnhance
from scipy import ndimage

SRC = 'art_sources/'
OUT_H = 420   # pixel height of each output image

# Height in scene units at scale 1. The scenes keep their old scale values, so these
# sizes make each figure the right height next to Edgar (156 units at scale 1).
UNITS = {'hobb': 157, 'pike': 161, 'dunmore': 137, 'shegra': 192, 'soldier_young': 160, 'soldier_old': 158}

# Boxes on Shegra's turnaround sheet (row 3), both facing right.
SHEGRA_IDLE = (11, 734, 106, 1026)
SHEGRA_TALK = (345, 733, 474, 1026)


def pieces_by_outline(img):
    a = np.array(img)
    lab, _ = ndimage.label(a[..., 3] > 40)
    return a, ndimage.grey_dilation(lab, size=(5, 5))


def piece(a, lab, box):
    """The largest piece inside box, with everything else made transparent."""
    x0, y0, x1, y1 = box
    ids, counts = np.unique(lab[y0:y1, x0:x1], return_counts=True)
    keep = ids[ids > 0][np.argmax(counts[ids > 0])]
    b = a.copy()
    b[..., 3] = np.where(lab == keep, b[..., 3], 0)
    return Image.fromarray(b).crop(box)


def largest(img):
    a, lab = pieces_by_outline(img)
    return piece(a, lab, (0, 0, img.width, img.height))


def dunmore():
    src = Image.open(SRC + 'dunmore_parts.png').convert('RGBA')
    a, lab = pieces_by_outline(src)
    head = piece(a, lab, (46, 21, 302, 325))
    body = piece(a, lab, (317, 126, 934, 920))
    near = piece(a, lab, (821, 153, 1238, 475))
    far = piece(a, lab, (1265, 149, 1636, 470))
    hs = 0.8                                   # the head on the sheet is too large for the body
    head_neck = (180 - 46, 318 - 21)           # bottom centre of the collar
    body_neck = (472 - 317, 162 - 126)         # top of the neck stub
    body_sh = (405 - 317, 250 - 126)           # centre of the shoulder disk
    near_sh = (915 - 821, 210 - 153)
    far_sh = (1335 - 1265, 205 - 149)
    c = Image.new('RGBA', (1000, 1200), (0, 0, 0, 0))
    ox, oy = 200, 300

    def put(img, pivot, at):
        c.alpha_composite(img, (int(at[0] - pivot[0]), int(at[1] - pivot[1])))

    put(ImageEnhance.Brightness(far).enhance(0.8), far_sh, (ox + body_sh[0] + 22, oy + body_sh[1] - 4))
    put(body, (0, 0), (ox, oy))
    h2 = head.resize((round(head.width * hs), round(head.height * hs)), Image.LANCZOS)
    put(h2, (head_neck[0] * hs, head_neck[1] * hs), (ox + body_neck[0], oy + body_neck[1]))
    put(near, near_sh, (ox + body_sh[0], oy + body_sh[1]))
    return c


def finish(img):
    bb = img.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
    img = img.crop(bb)
    img = img.resize((round(img.width * OUT_H / img.height), OUT_H), Image.LANCZOS)
    # The base point is under the feet: the middle of what is drawn in the lowest 8% of the image.
    a = np.array(img)[..., 3]
    low = a[int(OUT_H * 0.92):, :].max(0) > 40
    cols = np.where(low)[0]
    ax = (cols.min() + cols.max()) / 2 / img.width
    return img, ax


def sheet_cell(box):
    img = Image.open(SRC + 'shegra_sheet.png').convert('RGBA')
    a, lab = pieces_by_outline(img)
    return piece(a, lab, box)


def save(name, img, h):
    img, ax = finish(img)
    img.save('assets/npc/' + name + '.png', optimize=True)
    return {'src': 'assets/npc/' + name + '.png', 'w': round(h * img.width / img.height, 1), 'h': h, 'ax': round(float(ax), 3)}


def main():
    figures = {
        'hobb': largest(Image.open(SRC + 'hobb_full.png').convert('RGBA')),
        'pike': largest(Image.open(SRC + 'pike_full.png').convert('RGBA')),
        'dunmore': dunmore(),
        # The two Procedure soldiers. The younger one also stands in as the new sentry
        # after a voice escape (Gale, Ashe or Voss), so the new sentry is not Hobb's twin.
        'soldier_young': largest(Image.open(SRC + 'soldier_young_full.png').convert('RGBA')),
        'soldier_old': largest(Image.open(SRC + 'soldier_old_full.png').convert('RGBA')),
    }
    data = {}
    for name, img in figures.items():
        img, ax = finish(img)
        img.save('assets/npc/' + name + '.png', optimize=True)
        h = UNITS[name]
        data[name] = {'src': 'assets/npc/' + name + '.png', 'w': round(h * img.width / img.height, 1), 'h': h, 'ax': round(ax, 3)}
        print(name, img.size, data[name])
    # Shegra: a second frame, shown while she speaks. She does not breathe or sway.
    data['shegra'] = save('shegra', sheet_cell(SHEGRA_IDLE), UNITS['shegra'])
    data['shegra']['talk'] = save('shegra_talk', sheet_cell(SHEGRA_TALK), UNITS['shegra'])
    data['shegra']['still'] = True
    print('shegra', data['shegra'])
    with open('js/npc_art.js', 'w') as f:
        f.write('/* The Fort: painted NPC figures. Written by tools/cut_npcs.py. Do not edit by hand.\n'
                '   w, h: size in scene units at scale 1. ax: the base point, as a fraction of the width. */\n'
                '(function () {\n  \'use strict\';\n  window.Fort.PAINTED = ' + json.dumps(data, indent=2).replace('\n', '\n  ') + ';\n})();\n')


main()
