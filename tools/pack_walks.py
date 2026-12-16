"""Pack each figure's walk frames into one strip image.

The artifact holds at most 512 files, and 8 frames plus 8 warm copies per figure use 16 of
them. This packs a figure's frames side by side into assets/npc/<name>_walk.webp and
<name>_walk_warm.webp (2 files), and rewrites js/npc_walk.js so each frame names its cell in
the strip: cell = [x, width, height] in strip pixels, strip = [width, height] of the strip.
js/engine.js (Fort.art.figureImage) shows one cell through a nested <svg> viewBox.

tools/cut_npc_walks.py runs this at its end. Run it alone (from the repo root) to pack the
frames that are already cut: python3 tools/pack_walks.py
"""
import json
import os
import re

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS = os.path.join(ROOT, 'js', 'npc_walk.js')
GAP = 4   # clear pixels between cells, so no cell bleeds into the next when scaled


def main():
    text = open(JS).read()
    m = re.search(r'var walks = (\{.*?\n  \});', text, re.S)
    walks = json.loads(m.group(1))
    for name, data in walks.items():
        frames = data['frames']
        if 'cell' in frames[0]:
            continue   # already packed
        for warm in (False, True):
            ims = []
            for fr in frames:
                p = os.path.join(ROOT, fr['src'])
                if warm:
                    p = p.replace('.webp', '_warm.webp')
                ims.append(Image.open(p).convert('RGBA'))
            sw = sum(im.width for im in ims) + GAP * (len(ims) - 1)
            sh = max(im.height for im in ims)
            strip = Image.new('RGBA', (sw, sh), (0, 0, 0, 0))
            x = 0
            cells = []
            for im in ims:
                strip.paste(im, (x, 0))
                cells.append([x, im.width, im.height])
                x += im.width + GAP
            out = 'assets/npc/%s_walk%s.webp' % (name, '_warm' if warm else '')
            strip.save(os.path.join(ROOT, out), 'WEBP', quality=90, method=6)
        for fr, cell in zip(frames, cells):
            old = fr['src']
            fr['src'] = 'assets/npc/%s_walk.webp' % name
            fr['cell'] = cell
            fr['strip'] = [sw, sh]
            for f in (old, old.replace('.webp', '_warm.webp')):
                fp = os.path.join(ROOT, f)
                if os.path.exists(fp):
                    os.remove(fp)
        print('%-15s %d frames -> %dx%d strip' % (name, len(frames), sw, sh))
    body = json.dumps(walks, indent=2).replace('\n', '\n  ')
    text = text[:m.start(1)] + body + text[m.end(1):]
    text = text.replace('For each figure: 8 frames (w, h in scene units at scale 1;',
                        'For each figure: 8 frames, packed in one strip by tools/pack_walks.py\n'
                        '   (cell: x, width, height in the strip, in pixels; w, h in scene units at scale 1;')
    open(JS, 'w').write(text)


if __name__ == '__main__':
    main()
