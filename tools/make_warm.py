"""The Fort: the lamplight copies of the figures. No longer needed.

The game used to load a second, warm copy of every figure (more red, a little less blue,
slightly brighter) and blend it in near a lamp. The browser now makes that copy itself with
a colour filter (#warmlight in index.html: the same formula), so the warm files are gone and
the artifact holds 148 fewer files.

Some cut tools still write *_warm files. Run this after them to delete those files, from the
project root: python3 tools/make_warm.py
"""
import glob
import os


def warm(path):
    """Kept so that older cut tools that import it still run: it makes no file now."""
    return None


if __name__ == '__main__':
    gone = [p for p in glob.glob('assets/**/*_warm.*', recursive=True)]
    for p in gone:
        os.remove(p)
    print('deleted %d warm files' % len(gone))
