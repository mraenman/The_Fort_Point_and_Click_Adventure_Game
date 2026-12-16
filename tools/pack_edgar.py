"""The Fort: pack each set of Edgar's frames into one sheet.

The artifact host allows 512 files, and Edgar's 99 frames were a fifth of them. This packs
the frames of each set (masked, hand over his face, brass mask) into one sheet image, row by
row, with a gap between frames so that no frame shows the edge of its neighbour.

Reads  assets/edgar/<frame>.webp, assets/edgar_hand/..., assets/edgar_brass/...
       (the frames that the cut tools write; *_warm files are ignored)
Writes assets/edgar_sheets/<set>.webp and js/edgar_sheets.js (where each frame sits).

The per-frame folders stay in the project for the tools, but the game no longer loads them,
so they are not published. Run it after the Edgar cut tools and tools/even_edgar_light.py,
from the project root: python3 tools/pack_edgar.py
"""
import glob
import json
import os

from PIL import Image

SETS = [('masked', 'assets/edgar'), ('hand', 'assets/edgar_hand'), ('brass', 'assets/edgar_brass')]
SHEET_W = 2048
GAP = 4
QUALITY = 88


def pack(folder):
    frames = []
    for f in sorted(glob.glob(os.path.join(folder, '*.webp'))):
        name = os.path.basename(f)[:-5]
        if name.endswith('_warm'):
            continue
        frames.append((name, Image.open(f).convert('RGBA')))
    # Tallest first, then shelf by shelf.
    frames.sort(key=lambda t: -t[1].height)
    cells, x, y, row_h = {}, GAP, GAP, 0
    for name, im in frames:
        if x + im.width + GAP > SHEET_W:
            x, y, row_h = GAP, y + row_h + GAP, 0
        cells[name] = [x, y, im.width, im.height]
        x += im.width + GAP
        row_h = max(row_h, im.height)
    height = y + row_h + GAP
    sheet = Image.new('RGBA', (SHEET_W, height), (0, 0, 0, 0))
    for name, im in frames:
        sheet.paste(im, tuple(cells[name][:2]))
    return sheet, cells


def main():
    os.makedirs('assets/edgar_sheets', exist_ok=True)
    data = {}
    for key, folder in SETS:
        sheet, cells = pack(folder)
        out = 'assets/edgar_sheets/%s.webp' % key
        sheet.save(out, 'WEBP', quality=QUALITY, method=6)
        data[key] = {'src': out, 'w': sheet.width, 'h': sheet.height, 'cells': cells}
        print('%-6s %d frames -> %s (%d x %d, %d KB)' % (key, len(cells), out, sheet.width, sheet.height, os.path.getsize(out) // 1024))
    with open('js/edgar_sheets.js', 'w') as f:
        f.write('/* The Fort: where each of Edgar\'s frames sits in its sheet. Written by tools/pack_edgar.py.\n'
                '   Do not edit by hand. cells: [x, y, width, height] in sheet pixels. */\n')
        f.write('(function () {\n  \'use strict\';\n  window.Fort.EDGAR_SHEETS = ')
        f.write(json.dumps(data, indent=1))
        f.write(';\n})();\n')


main()
