"""The Fort: cut lamp four's two images from the sheet, and copy the cracks in the glass of
the dark lamp onto the lit lamp, so the glass stays cracked after Edgar lights it.

Writes assets/painted/lamp4_lit.png and lamp4_dark.png (400 pixels tall).
Run from the project root: python3 tools/cut_lamp4.py
"""
import numpy as np
from PIL import Image, ImageFilter

GLASS = (188, 322, 32, 200)   # top, bottom, left, right of the panes, in the cut images
OUT_H = 400


def cut():
    sh = Image.open('art_sources/lamp4_sheet_src.png').convert('RGBA')
    a = np.array(sh)[..., 3]
    cols = np.where(a.max(0) > 20)[0]
    gaps = [c for c in range(cols.min(), cols.max()) if a[:, c].max() <= 20]
    mid = (min(gaps) + max(gaps)) // 2
    out = []
    for box in ((0, 0, mid, sh.height), (mid, 0, sh.width, sh.height)):
        part = sh.crop(box)
        out.append(part.crop(part.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()))
    return out


def main():
    lit, dark = cut()
    H, W = min(lit.height, dark.height), min(lit.width, dark.width)
    g = dark.convert('L').crop((0, 0, W, H))
    d = np.array(g).astype(float)
    mean = np.array(g.filter(ImageFilter.GaussianBlur(4))).astype(float)
    # A crack is a thin line darker than the glass around it.
    crack = np.clip(((mean - d) - 12) / 25, 0, 1)
    region = np.zeros_like(crack)
    t, b, l, r = GLASS
    region[t:b, l:r] = 1
    m = Image.fromarray((crack * region * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.6))
    m = np.array(m).astype(float)[..., None] / 255
    px = np.array(lit).astype(float)
    shade = np.array(dark.crop((0, 0, W, H))).astype(float)[..., :3] * 0.15
    px[:H, :W, :3] = px[:H, :W, :3] * (1 - 0.85 * m) + shade * 0.85 * m
    lit = Image.fromarray(np.clip(px, 0, 255).astype('uint8'))
    for name, img in (('lamp4_lit', lit), ('lamp4_dark', dark)):
        w = round(img.width * OUT_H / img.height)
        img.resize((w, OUT_H), Image.LANCZOS).save('assets/painted/' + name + '.png', optimize=True)
        print(name, w, OUT_H)


main()
