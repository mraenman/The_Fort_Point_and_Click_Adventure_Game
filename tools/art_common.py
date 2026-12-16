"""Shared drawing helpers for the art build.

The art is plain SVG, written by these scripts so that the stone, grass and
cloud detail can be generated with a fixed random seed. Run build_art.py to
rebuild every file in assets/. An artist can replace any output file with a
hand-made SVG or PNG of the same size and base point.
"""
import random

# Palette: moonlit greys and blues, lamp amber, dark wood and iron.
P = {
    'sky_top': '#121826', 'sky_mid': '#252c3d', 'sky_low': '#454b5d',
    'moon': '#ebe7da', 'moon_shade': '#cfcabb',
    'hill_far': '#2b3140', 'hill_mid': '#20252f', 'tree': '#10131a', 'tree_back': '#191d26',
    'stone': '#4b5059', 'stone_dark': '#3a3e46', 'stone_light': '#5c626c', 'mortar': '#2c2f36',
    'moss': '#34402f', 'stain': '#1d2026',
    'wood': '#4a3626', 'wood_dark': '#2e2219', 'wood_light': '#5d4531', 'iron': '#22252a', 'iron_light': '#575c64',
    'lamp': '#f6cd78', 'lamp_core': '#fff1c9', 'warm': '#e7a64b',
    'mud': '#2a2522', 'mud_light': '#38312b', 'mud_dark': '#1b1816', 'grass': '#222b25', 'grass_light': '#2f3a31',
    'ink': '#0b0d10'
}


def rng(seed):
    return random.Random(seed)


def jitter(hex_colour, amount, r):
    """Return the colour, lighter or darker by up to amount (0 to 255)."""
    h = hex_colour.lstrip('#')
    rgb = [int(h[i:i + 2], 16) for i in (0, 2, 4)]
    d = r.randint(-amount, amount)
    rgb = [max(0, min(255, c + d)) for c in rgb]
    return '#%02x%02x%02x' % tuple(rgb)


def svg_open(w, h, desc):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d">'
            '<desc>%s</desc>' % (w, h, w, h, desc))


def radial(id_, colour, opacity=1.0, mid=None):
    stops = '<stop offset="0" stop-color="%s" stop-opacity="%.2f"/>' % (colour, opacity)
    if mid:
        stops += '<stop offset="%.2f" stop-color="%s" stop-opacity="%.2f"/>' % (mid[0], colour, opacity * mid[1])
    stops += '<stop offset="1" stop-color="%s" stop-opacity="0"/>' % colour
    return '<radialGradient id="%s">%s</radialGradient>' % (id_, stops)


def linear(id_, stops, vertical=True):
    xy = 'x1="0" y1="0" x2="0" y2="1"' if vertical else 'x1="0" y1="0" x2="1" y2="0"'
    s = ''.join('<stop offset="%s" stop-color="%s" stop-opacity="%s"/>' % (o, c, a) for o, c, a in stops)
    return '<linearGradient id="%s" %s>%s</linearGradient>' % (id_, xy, s)


def sky(w, h):
    """Sky gradient, moon halo gradient and cloud gradient definitions, plus the sky rect."""
    defs = linear('sky', [(0, P['sky_top'], 1), (0.55, P['sky_mid'], 1), (1, P['sky_low'], 1)])
    defs += radial('halo', '#dfe3ea', 0.38, (0.35, 0.35))
    defs += linear('cloud', [(0, '#6a7182', 0), (0.5, '#6a7182', 0.28), (1, '#6a7182', 0)], vertical=False)
    return defs, '<rect width="%d" height="%d" fill="url(#sky)"/>' % (w, h)


def moon(cx, cy, r):
    out = '<circle cx="%d" cy="%d" r="%d" fill="url(#halo)"/>' % (cx, cy, r * 4.5)
    out += '<circle cx="%d" cy="%d" r="%d" fill="%s"/>' % (cx, cy, r, P['moon'])
    # A few soft craters.
    for dx, dy, rr in [(-9, -6, 6), (8, 7, 5), (-2, 12, 3.5), (11, -10, 3)]:
        out += '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="%s" opacity="0.55"/>' % (cx + dx * r / 32, cy + dy * r / 32, rr * r / 32, P['moon_shade'])
    return out


def clouds(r, w, y0, y1, n):
    out = ''
    for _ in range(n):
        cx = r.uniform(-50, w + 50)
        cy = r.uniform(y0, y1)
        rx = r.uniform(90, 220)
        ry = r.uniform(5, 13)
        out += '<ellipse cx="%.0f" cy="%.0f" rx="%.0f" ry="%.0f" fill="url(#cloud)" opacity="%.2f"/>' % (cx, cy, rx, ry, r.uniform(0.5, 1))
    return out


def hills(r, w, base, amp, colour, step=40):
    pts = ['M0 %d' % (base + 200)]
    x = 0
    y = base
    pts.append('L0 %.0f' % y)
    while x < w:
        nx = x + step
        ny = base - r.uniform(0, amp)
        pts.append('Q%.0f %.0f %.0f %.0f' % (x + step / 2, (y + ny) / 2 - r.uniform(0, amp / 2), nx, ny))
        x, y = nx, ny
    pts.append('L%d %d Z' % (w, base + 200))
    return '<path d="%s" fill="%s"/>' % (' '.join(pts), colour)


def pine(x, base, h, colour):
    """A dark pine: a stack of three triangles on a short trunk."""
    w = h * 0.38
    out = '<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="%s"/>' % (x - 2, base - h * 0.12, 4, h * 0.12, colour)
    for i, f in enumerate([0.0, 0.3, 0.55]):
        ty = base - h + h * f
        by = ty + h * (0.42 if i < 2 else 0.35) + h * 0.12
        ww = w * (0.55 + i * 0.22)
        out += '<path d="M%.1f %.1f L%.1f %.1f L%.1f %.1f Z" fill="%s"/>' % (x, ty, x + ww, by, x - ww, by, colour)
    return out


def stone_rows(r, x0, x1, y0, y1, row_h=(18, 24), bw=(30, 62), base=None, light_top=True):
    """A front-facing stone wall: courses of blocks with jittered colour, a lit top edge
    and a shadowed bottom edge on each block."""
    base = base or P['stone']
    out = '<rect x="%d" y="%d" width="%d" height="%d" fill="%s"/>' % (x0, y0, x1 - x0, y1 - y0, P['mortar'])
    y = y0
    while y < y1:
        h = r.randint(*row_h)
        h = min(h, y1 - y)
        x = x0 - r.randint(0, 30)
        while x < x1:
            w = r.randint(*bw)
            bx = max(x, x0)
            bwid = min(x + w, x1) - bx - 2
            if bwid > 2:
                c = jitter(base, 9, r)
                out += '<rect x="%d" y="%d" width="%d" height="%d" rx="1.5" fill="%s"/>' % (bx + 1, y + 1, bwid, h - 2, c)
                if light_top:
                    out += '<rect x="%d" y="%d" width="%d" height="1.5" fill="%s" opacity="0.5"/>' % (bx + 1, y + 1, bwid, P['stone_light'])
                out += '<rect x="%d" y="%d" width="%d" height="2" fill="#000" opacity="0.18"/>' % (bx + 1, y + h - 3, bwid)
                if r.random() < 0.12:
                    # a chip or crack
                    cx = bx + r.uniform(4, max(5, bwid - 4))
                    out += '<path d="M%.1f %d l%.1f %.1f l%.1f %.1f" stroke="%s" stroke-width="1" fill="none" opacity="0.6"/>' % (
                        cx, y + 3, r.uniform(-4, 4), r.uniform(3, 6), r.uniform(-4, 4), r.uniform(3, 6), P['mortar'])
            x += w
        y += h
    return out


def stains(r, x0, x1, y0, y1, n):
    out = ''
    for _ in range(n):
        x = r.uniform(x0, x1)
        w = r.uniform(4, 14)
        top = r.uniform(y0, y0 + (y1 - y0) * 0.4)
        out += '<rect x="%.0f" y="%.0f" width="%.0f" height="%.0f" fill="url(#stain)" opacity="%.2f"/>' % (x, top, w, y1 - top, r.uniform(0.12, 0.3))
    return out


def moss(r, x0, x1, y, n):
    out = ''
    for _ in range(n):
        cx = r.uniform(x0, x1)
        out += '<ellipse cx="%.0f" cy="%.0f" rx="%.0f" ry="%.0f" fill="%s" opacity="%.2f"/>' % (
            cx, y - r.uniform(0, 14), r.uniform(8, 26), r.uniform(3, 7), jitter(P['moss'], 8, r), r.uniform(0.45, 0.8))
    return out


def grass_tufts(r, x0, x1, y0, y1, n, colour=None, hmax=18):
    out = ''
    for _ in range(n):
        x = r.uniform(x0, x1)
        y = r.uniform(y0, y1)
        c = jitter(colour or P['grass_light'], 10, r)
        blades = ''
        for _ in range(r.randint(3, 6)):
            hh = r.uniform(hmax * 0.4, hmax)
            lean = r.uniform(-6, 6)
            blades += 'M%.1f %.1f q%.1f %.1f %.1f %.1f ' % (x + r.uniform(-4, 4), y, lean * 0.3, -hh * 0.6, lean, -hh)
        out += '<path d="%s" stroke="%s" stroke-width="1.6" fill="none" stroke-linecap="round"/>' % (blades, c)
    return out


def lamp_post(x, base, scale=1.0, lit=True, glow_r=70):
    """An iron lamp post with a glazed lantern head. base is the foot of the post."""
    s = scale
    top = base - 132 * s
    out = '<g>'
    if lit:
        out += '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="url(#lampglow)"/>' % (x, top + 4 * s, glow_r * s)
    out += '<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="%s"/>' % (x - 2.6 * s, top + 16 * s, 5.2 * s, 116 * s, P['iron'])
    out += '<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="%s" opacity="0.6"/>' % (x - 2.6 * s, top + 16 * s, 1.4 * s, 116 * s, P['iron_light'])
    out += '<path d="M%.1f %.1f h%.1f l%.1f %.1f h%.1f Z" fill="%s"/>' % (x - 7 * s, base, 14 * s, -3 * s, -8 * s, -8 * s, P['iron'])
    out += '<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="%s"/>' % (x - 6 * s, top + 13 * s, 12 * s, 4 * s, P['iron'])
    glass = P['lamp'] if lit else '#2a2e33'
    out += '<path d="M%.1f %.1f L%.1f %.1f L%.1f %.1f L%.1f %.1f Z" fill="%s" stroke="%s" stroke-width="%.1f"/>' % (
        x - 9 * s, top - 12 * s, x + 9 * s, top - 12 * s, x + 7 * s, top + 13 * s, x - 7 * s, top + 13 * s, glass, P['iron'], 2.4 * s)
    if lit:
        out += '<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="%s"/>' % (x, top + 2 * s, 3 * s, 5 * s, P['lamp_core'])
    out += '<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="%.1f"/>' % (x, top - 12 * s, x, top + 13 * s, P['iron'], 1.6 * s)
    out += '<path d="M%.1f %.1f L%.1f %.1f L%.1f %.1f Z" fill="%s"/>' % (x - 12 * s, top - 12 * s, x, top - 24 * s, x + 12 * s, top - 12 * s, P['iron'])
    out += '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="%s"/>' % (x, top - 26 * s, 2.4 * s, P['iron'])
    return out + '</g>'


def lamp_defs():
    return radial('lampglow', P['lamp'], 0.55, (0.3, 0.45)) + radial('warmpool', P['warm'], 0.32, (0.5, 0.4))
