"""The Fort: cut the brass and parchment interface pieces.

  python3 tools/cut_ui.py

Source: art_sources/ui_brass_sheet.png (three brass plates on the left: normal, pressed,
disabled; a square of paper in the middle; two brass tabs on the right: active, inactive).
Writes assets/ui/plate_normal.webp, plate_pressed.webp, plate_disabled.webp,
tab_active.webp, tab_inactive.webp and paper.jpg. css/style.css uses the plates and tabs
as nine-slice borders (border-image), so the notched ends keep their shape at any width.
"""
import numpy as np
from PIL import Image
from scipy import ndimage

SRC = 'art_sources/ui_brass_sheet.png'
HALF = 0.5          # the plates and tabs are saved at half size: about 2 pixels per CSS pixel
PAPER = 512         # the paper tile, in pixels
INSET = 8           # cut this much off each side of the paper square, to lose its edge

a = np.array(Image.open(SRC).convert('RGBA'))
lab, n = ndimage.label(a[..., 3] > 40)
sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
boxes = [ndimage.find_objects(lab)[i] for i in range(n) if sizes[i] > 2000]
# Sort into the three columns: plates (left), paper (middle), tabs (right), each top to bottom.
boxes.sort(key=lambda b: (b[1].start // 500, b[0].start))
plates = [b for b in boxes if b[1].start < 500]
paper = [b for b in boxes if 500 <= b[1].start < 1500][0]
tabs = [b for b in boxes if b[1].start >= 1500]


def save(box, name):
    img = Image.fromarray(a[box])
    img = img.resize((round(img.width * HALF), round(img.height * HALF)), Image.LANCZOS)
    img.save('assets/ui/%s.webp' % name, 'WEBP', quality=92, method=6)
    print(name, img.size)


for box, name in zip(plates, ['plate_normal', 'plate_pressed', 'plate_disabled']):
    save(box, name)
for box, name in zip(tabs, ['tab_active', 'tab_inactive']):
    save(box, name)
y, x = paper
p = Image.fromarray(a[y.start + INSET:y.stop - INSET, x.start + INSET:x.stop - INSET]).convert('RGB')
p.resize((PAPER, PAPER), Image.LANCZOS).save('assets/ui/paper.jpg', quality=88)
print('paper', PAPER)
