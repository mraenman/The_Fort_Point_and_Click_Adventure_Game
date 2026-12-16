"""Build every art file for the game.

  python3 tools/build_art.py

Writes assets/bg, assets/fg and assets/sprites, and js/assets.js, which tells
the game each sprite's size. Rebuilding is safe: the random detail uses fixed seeds,
so the same files come out every time.
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)

import build_backgrounds  # noqa: E402
import build_sprites      # noqa: E402


def main():
    files = build_backgrounds.build(ROOT)
    sprite_files, sizes = build_sprites.build(ROOT)
    files.update(sprite_files)
    for rel, text in files.items():
        path = os.path.join(ROOT, rel)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, 'w') as f:
            f.write(text)
    lines = ['/* The Fort: art file sizes. Written by tools/build_art.py. Do not edit by hand.',
             '   Each sprite is placed by its base point: the bottom centre of the image. */',
             '(function () {',
             '  \'use strict\';',
             '  window.Fort.SPRITES = {']
    names = sorted(sizes)
    for i, n in enumerate(names):
        w, h = sizes[n]
        lines.append('    %s: { w: %d, h: %d }%s' % (n, w, h, ',' if i < len(names) - 1 else ''))
    lines += ['  };', '})();', '']
    with open(os.path.join(ROOT, 'js', 'assets.js'), 'w') as f:
        f.write('\n'.join(lines))
    print('wrote %d art files and js/assets.js' % len(files))


if __name__ == '__main__':
    main()
