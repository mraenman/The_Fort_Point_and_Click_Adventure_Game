"""Backgrounds and foregrounds for Beat 1.

Each screen has two layers:
  assets/bg/<screen>.svg  everything behind Edgar
  assets/fg/<screen>.svg  pieces in front of Edgar (he walks behind them)
Both are 960 x 540, the size of the stage.
"""
import math
from art_common import (P, rng, jitter, svg_open, radial, linear, sky, moon, clouds, hills, pine,
                        stone_rows, stains, moss, grass_tufts, lamp_post, lamp_defs)


def common_defs():
    return (lamp_defs() +
            linear('stain', [(0, '#14161b', 0), (0.3, '#14161b', 0.9), (1, '#14161b', 0.2)]) +
            linear('fog', [(0, '#8a91a0', 0), (0.5, '#8a91a0', 0.16), (1, '#8a91a0', 0)]) +
            linear('mud', [(0, '#2f2925', 1), (1, '#1c1917', 1)]) +
            linear('doorshade', [(0, '#000', 0.65), (0.45, '#000', 0.15), (1, '#000', 0.05)]) +
            linear('sideshade', [(0, '#000', 0.4), (1, '#000', 0)], vertical=False))


def night(x0, y0, x1, y1, opacity=0.4):
    """A blue-black wash over a lit surface, so stone reads as night and lamplight can show."""
    return '<rect x="%d" y="%d" width="%d" height="%d" fill="#0b1020" opacity="%.2f"/>' % (x0, y0, x1 - x0, y1 - y0, opacity)


def puddle(x, y, rx, ry, warm=False):
    out = '<ellipse cx="%.0f" cy="%.0f" rx="%.0f" ry="%.0f" fill="#2c2f38"/>' % (x, y, rx, ry)
    out += '<ellipse cx="%.0f" cy="%.0f" rx="%.0f" ry="%.1f" fill="#5d6475" opacity="0.45"/>' % (x - rx * 0.15, y - ry * 0.2, rx * 0.6, ry * 0.35)
    if warm:
        out += '<ellipse cx="%.0f" cy="%.0f" rx="%.0f" ry="%.1f" fill="%s" opacity="0.55"/>' % (x + rx * 0.2, y, rx * 0.25, ry * 0.4, P['lamp'])
    return out


def merlons(r, x0, x1, top, h, w, gap, base):
    out = ''
    x = x0
    while x + w <= x1 + 1:
        c = jitter(base, 7, r)
        out += '<rect x="%d" y="%d" width="%d" height="%d" fill="%s"/>' % (x, top, w, h, c)
        out += '<rect x="%d" y="%d" width="%d" height="2" fill="%s" opacity="0.7"/>' % (x, top, w, P['stone_light'])
        out += '<rect x="%d" y="%d" width="3" height="%d" fill="#000" opacity="0.25"/>' % (x, top, h)
        x += w + gap
    return out


# ---------------------------------------------------------------- The Gate

def gate_bg():
    r = rng(11)
    sky_defs, sky_rect = sky(960, 540)
    out = svg_open(960, 540, 'The Gate: the fort wall at night, the gatehouse and its oak gate, two lamps, a muddy road.')
    out += '<defs>' + sky_defs + common_defs() + '</defs>'
    out += sky_rect + clouds(r, 960, 30, 210, 10) + moon(820, 80, 32)

    # Hills and fog behind the fort.
    out += hills(r, 960, 352, 38, P['hill_far'], 60)
    out += '<rect y="300" width="960" height="110" fill="url(#fog)"/>'
    out += hills(r, 960, 388, 24, P['hill_mid'], 44)

    # Treeline on the left, two rows deep.
    x = -6
    while x < 200:
        out += pine(x, 432, r.uniform(70, 118), P['tree_back'])
        x += r.uniform(12, 20)
    x = -10
    while x < 170:
        out += pine(x, 436, r.uniform(96, 168), P['tree'])
        x += r.uniform(18, 28)

    # The curtain wall.
    out += stone_rows(r, 170, 960, 172, 432) + night(170, 172, 960, 432, 0.42)
    out += merlons(r, 170, 960, 150, 24, 28, 18, P['stone'])
    out += '<rect x="170" y="172" width="790" height="9" fill="#000" opacity="0.3"/>'
    out += stains(r, 240, 960, 172, 432, 12)
    out += moss(r, 240, 960, 432, 22)

    # The corner tower on the left.
    out += stone_rows(r, 148, 240, 112, 434, base='#52575f') + night(148, 112, 240, 434, 0.36)
    out += merlons(r, 148, 240, 90, 22, 20, 16, '#52575f')
    out += '<rect x="188" y="196" width="7" height="36" rx="3" fill="%s"/>' % P['ink']
    out += '<rect x="232" y="112" width="8" height="322" fill="#000" opacity="0.32"/>'
    out += '<rect x="148" y="112" width="3" height="322" fill="%s" opacity="0.5"/>' % P['stone_light']
    out += stains(r, 150, 236, 112, 432, 5)

    # The gatehouse, standing proud of the wall.
    out += '<rect x="372" y="128" width="18" height="304" fill="url(#sideshade)"/>'
    out += stone_rows(r, 390, 650, 128, 432, base='#50555e') + night(390, 128, 650, 432, 0.34)
    out += merlons(r, 390, 650, 106, 22, 24, 15, '#50555e')
    out += '<rect x="646" y="128" width="4" height="304" fill="%s" opacity="0.55"/>' % P['stone_light']
    for ax in (432, 600):
        out += '<rect x="%d" y="160" width="6" height="36" rx="2" fill="%s"/><rect x="%d" y="173" width="18" height="6" rx="2" fill="%s"/>' % (ax - 3, P['ink'], ax - 9, P['ink'])
    out += stains(r, 395, 645, 128, 432, 9)

    # The Doctrine's carved lamp above the arch.
    out += '<circle cx="520" cy="196" r="24" fill="%s" stroke="%s" stroke-width="3"/>' % (P['stone_light'], P['mortar'])
    for i in range(12):
        a = i * math.pi / 6
        out += '<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="2"/>' % (
            520 + math.cos(a) * 14, 196 + math.sin(a) * 14, 520 + math.cos(a) * 21, 196 + math.sin(a) * 21, P['mortar'])
    out += '<path d="M514 188 h12 l-2 14 h-8 Z M512 188 l8 -7 l8 7 Z" fill="%s"/>' % P['mortar']

    # The arch: a band of wedge stones, then the opening.
    out += '<path d="M426 432 L426 292 Q520 200 614 292 L614 432 Z" fill="%s"/>' % P['stone_dark']
    def arch(t, off):
        # A point on the arch curve, pushed outward by off.
        x0, y0, cx, cy, x1, y1 = 440, 292, 520, 218, 600, 292
        x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1
        y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1
        dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx)
        dy = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy)
        n = math.hypot(dx, dy)
        return x + dy / n * off, y - dx / n * off
    steps = 11
    for i in range(steps):
        a, b = i / steps, (i + 1) / steps
        p1, p2, p3, p4 = arch(a, 0), arch(b, 0), arch(b, 16), arch(a, 16)
        c = '#5f646e' if i == steps // 2 else jitter('#565b64', 7, r)
        out += '<path d="M%.1f %.1f L%.1f %.1f L%.1f %.1f L%.1f %.1f Z" fill="%s" stroke="%s" stroke-width="1.5"/>' % (
            p1[0], p1[1], p2[0], p2[1], p3[0], p3[1], p4[0], p4[1], c, P['mortar'])

    # The gate leaves, clipped to the opening.
    out += '<clipPath id="opening"><path d="M440 432 L440 292 Q520 218 600 292 L600 432 Z"/></clipPath>'
    out += '<g clip-path="url(#opening)">'
    px = 440
    while px < 600:
        out += '<rect x="%d" y="200" width="20" height="232" fill="%s"/>' % (px, jitter(P['wood'], 8, r))
        out += '<rect x="%d" y="200" width="2" height="232" fill="%s"/>' % (px, P['wood_dark'])
        for _ in range(3):
            gy = r.uniform(230, 420)
            out += '<path d="M%d %.0f q6 -3 12 0" stroke="%s" stroke-width="1" fill="none" opacity="0.6"/>' % (px + 4, gy, P['wood_dark'])
        px += 20
    out += '<rect x="517" y="200" width="6" height="232" fill="%s"/>' % P['wood_dark']
    for sy in (312, 360, 404):
        out += '<rect x="440" y="%d" width="160" height="9" fill="%s"/>' % (sy, P['iron'])
        out += '<rect x="440" y="%d" width="160" height="1.5" fill="%s" opacity="0.6"/>' % (sy, P['iron_light'])
        for rx_ in range(448, 600, 16):
            out += '<circle cx="%d" cy="%.1f" r="1.8" fill="%s"/>' % (rx_, sy + 4.5, P['iron_light'])
    out += '<rect x="550" y="352" width="42" height="80" fill="none" stroke="%s" stroke-width="2.5"/>' % P['wood_dark']
    out += '<circle cx="556" cy="394" r="2.5" fill="%s"/>' % P['iron_light']
    for hx in (508, 532):
        out += '<circle cx="%d" cy="340" r="7" fill="none" stroke="%s" stroke-width="2.5"/>' % (hx, P['iron'])
    out += '<rect x="440" y="200" width="160" height="232" fill="url(#doorshade)"/>'
    out += '</g>'

    # The ditch along the foot of the wall.
    out += '<rect x="170" y="428" width="790" height="10" fill="#141519"/>'

    # Lamplight on the stone, then the lamps themselves.
    for lx in (408, 632):
        out += '<circle cx="%d" cy="300" r="170" fill="url(#warmpool)"/>' % lx

    # Ground: verges, road, ruts, puddles, stones.
    out += '<rect y="432" width="960" height="108" fill="url(#mud)"/>'
    out += '<path d="M0 434 L382 434 L170 540 L0 540 Z" fill="%s"/>' % P['grass']
    out += '<path d="M660 434 L960 434 L960 540 L835 540 Z" fill="%s"/>' % P['grass']
    out += '<path d="M430 434 L610 434 L810 540 L230 540 Z" fill="%s"/>' % P['mud_light']
    out += '<path d="M488 434 Q450 490 372 540" stroke="%s" stroke-width="9" fill="none" opacity="0.7"/>' % P['mud_dark']
    out += '<path d="M552 434 Q590 490 668 540" stroke="%s" stroke-width="9" fill="none" opacity="0.7"/>' % P['mud_dark']
    for lx in (408, 632):
        out += '<ellipse cx="%d" cy="448" rx="150" ry="32" fill="url(#warmpool)"/>' % lx
    out += puddle(470, 468, 42, 7, warm=True) + puddle(604, 506, 58, 9, warm=True) + puddle(330, 522, 32, 6) + puddle(720, 478, 26, 5, warm=True)
    for _ in range(40):
        sx, sy = r.uniform(200, 840), r.uniform(440, 538)
        out += '<ellipse cx="%.0f" cy="%.0f" rx="%.1f" ry="%.1f" fill="%s"/>' % (sx, sy, r.uniform(1.5, 4), r.uniform(1, 2.2), jitter('#4a4640', 10, r))
    out += grass_tufts(r, 0, 360, 438, 536, 60) + grass_tufts(r, 690, 960, 438, 536, 50)

    # The gate lamps.
    out += lamp_post(408, 434, 1.0) + lamp_post(632, 434, 1.0)

    # A low band of fog over the ground.
    out += '<rect y="404" width="960" height="80" fill="url(#fog)" opacity="0.9"/>'
    return out + '</svg>'


def gate_fg():
    r = rng(12)
    out = svg_open(960, 540, 'Foreground for the Gate: tall grass, a leaning fence post and a milestone.')
    # A leaning fence post on the left, with a slack rope.
    out += '<path d="M14 540 L26 418 L40 420 L32 540 Z" fill="#17120e"/>'
    out += '<path d="M26 418 L40 420 L39 428 L25 426 Z" fill="#2a2119"/>'
    out += '<path d="M36 450 Q70 470 104 462" stroke="#1a1612" stroke-width="2" fill="none"/>'
    # A milestone on the right.
    out += '<path d="M908 540 L912 500 Q930 486 948 500 L952 540 Z" fill="#1a1c20"/>'
    out += '<path d="M914 506 Q930 494 946 506" stroke="#2c2f35" stroke-width="2" fill="none"/>'
    out += grass_tufts(r, -10, 970, 530, 542, 140, colour='#0f1411', hmax=30)
    return out + '</svg>'


# ---------------------------------------------------------------- The Lamp line

WALL_TOP = ((0, 70), (880, 248))
WALL_BOTTOM = ((0, 474), (880, 396))


def wall_y(edge, x):
    (x0, y0), (x1, y1) = edge
    return y0 + (y1 - y0) * (x - x0) / (x1 - x0)


def lampline_bg():
    r = rng(21)
    sky_defs, sky_rect = sky(960, 540)
    out = svg_open(960, 540, 'The Lamp line: the fort wall running away to the east, lamps three and five lit, lamp four dark, a path and a ditch.')
    out += '<defs>' + sky_defs + common_defs() + linear('east', [(0, '#000', 0), (1, '#000', 0.92)], vertical=False) + '</defs>'
    out += sky_rect + clouds(r, 960, 30, 180, 8) + moon(884, 70, 26)
    out += hills(r, 960, 300, 26, P['hill_far'], 70)
    out += '<rect y="250" width="960" height="110" fill="url(#fog)"/>'
    # A far tower at the end of the wall.
    out += '<path d="M884 250 L884 188 L896 188 L896 180 L904 180 L904 188 L914 188 L914 180 L922 180 L922 188 L932 188 L932 396 L884 396 Z" fill="#262a33"/>'

    # The wall in perspective: courses of blocks that shrink towards the east.
    out += '<path d="M0 70 L880 248 L880 396 L0 474 Z" fill="%s"/>' % P['mortar']
    rows = 13
    joints = [0.0]
    w = 96.0
    while joints[-1] < 880:
        joints.append(min(880, joints[-1] + w))
        w *= 0.9
    for k in range(rows):
        f0, f1 = k / rows, (k + 1) / rows
        offset = (k % 2) * 0.5
        for j in range(len(joints) - 1):
            xa = joints[j] + (joints[j + 1] - joints[j]) * offset
            xb = joints[j + 1] + ((joints[j + 2] - joints[j + 1]) * offset if j + 2 < len(joints) else 0)
            xb = min(xb, 880)
            if xb - xa < 2:
                continue
            def pt(x, f):
                t, b = wall_y(WALL_TOP, x), wall_y(WALL_BOTTOM, x)
                return x, t + (b - t) * f
            g = 1.2 * (1 - xa / 960)
            a, b_, c, d = pt(xa + g, f0), pt(xb - g, f0), pt(xb - g, f1), pt(xa + g, f1)
            out += '<path d="M%.1f %.1f L%.1f %.1f L%.1f %.1f L%.1f %.1f Z" fill="%s"/>' % (
                a[0], a[1] + g, b_[0], b_[1] + g, c[0], c[1] - g, d[0], d[1] - g, jitter(P['stone'], 9, r))
    # Merlons along the top edge.
    for j in range(0, len(joints) - 1, 2):
        xa, xb = joints[j], joints[j + 1]
        ta, tb = wall_y(WALL_TOP, xa), wall_y(WALL_TOP, xb)
        h = (wall_y(WALL_BOTTOM, xa) - ta) * 0.075
        out += '<path d="M%.1f %.1f L%.1f %.1f L%.1f %.1f L%.1f %.1f Z" fill="%s"/>' % (xa, ta, xb, tb, xb, tb - h * 0.9, xa, ta - h, jitter(P['stone'], 7, r))
    # Stains and moss along the foot of the wall.
    for _ in range(8):
        x = r.uniform(20, 840)
        t, b = wall_y(WALL_TOP, x), wall_y(WALL_BOTTOM, x)
        ww = r.uniform(5, 16) * (1 - x / 1100)
        top = t + (b - t) * r.uniform(0.1, 0.5)
        out += '<rect x="%.0f" y="%.0f" width="%.0f" height="%.0f" fill="url(#stain)" opacity="%.2f"/>' % (x, top, ww, b - top, r.uniform(0.25, 0.55))
    for _ in range(20):
        x = r.uniform(10, 860)
        out += '<ellipse cx="%.0f" cy="%.0f" rx="%.0f" ry="%.0f" fill="%s" opacity="0.7"/>' % (
            x, wall_y(WALL_BOTTOM, x) - r.uniform(2, 14), r.uniform(10, 26) * (1 - x / 1100), r.uniform(3, 6), jitter(P['moss'], 8, r))
    out += '<path d="M0 70 L880 248 L880 396 L0 474 Z" fill="#0b1020" opacity="0.42"/>'
    out += '<path d="M0 70 L880 248 L880 256 L0 84 Z" fill="#000" opacity="0.28"/>'

    # Ground: ditch, path and verge.
    out += '<path d="M0 474 L880 396 L960 396 L960 540 L0 540 Z" fill="url(#mud)"/>'
    out += '<path d="M0 474 L880 396 L880 402 L0 486 Z" fill="#131418"/>'
    out += '<path d="M0 498 L960 418 L960 446 L0 540 Z" fill="%s"/>' % P['mud_light']
    out += '<path d="M0 520 L960 432" stroke="%s" stroke-width="5" opacity="0.6"/>' % P['mud_dark']
    out += '<path d="M0 540 L0 530 L960 444 L960 540 Z" fill="%s"/>' % P['grass']
    out += puddle(330, 492, 46, 6, warm=True) + puddle(640, 450, 30, 4) + puddle(150, 520, 34, 5, warm=True)
    out += grass_tufts(r, 0, 960, 480, 540, 70) + grass_tufts(r, 0, 880, 400, 470, 25, colour='#2a352d', hmax=10)

    # Lamplight pools, then lamps three and five.
    out += '<circle cx="230" cy="320" r="210" fill="url(#warmpool)"/><ellipse cx="230" cy="480" rx="200" ry="40" fill="url(#warmpool)"/>'
    out += '<circle cx="720" cy="360" r="110" fill="url(#warmpool)"/><ellipse cx="720" cy="408" rx="100" ry="20" fill="url(#warmpool)"/>'
    out += lamp_post(230, 470, 1.38, glow_r=72) + lamp_post(720, 404, 0.66, glow_r=72)

    # The far end goes dark, and fog lies along the path.
    out += '<rect x="700" y="0" width="260" height="540" fill="url(#east)"/>'
    out += '<rect y="380" width="960" height="90" fill="url(#fog)"/>'
    return out + '</svg>'


def lampline_fg():
    r = rng(22)
    out = svg_open(960, 540, 'Foreground for the Lamp line: weeds, and a broken rail on the left.')
    out += '<path d="M-4 540 L-4 470 L52 462 L54 470 L4 478 L4 540 Z" fill="#16120e"/>'
    out += '<path d="M40 540 L44 470 L52 470 L50 540 Z" fill="#1c1611"/>'
    out += grass_tufts(r, -10, 970, 528, 542, 150, colour='#0f1411', hmax=34)
    out += grass_tufts(r, 900, 970, 500, 540, 25, colour='#101511', hmax=60)
    return out + '</svg>'


def build(root):
    files = {
        'assets/bg/gate.svg': gate_bg(),
        'assets/fg/gate.svg': gate_fg(),
        'assets/bg/lampline.svg': lampline_bg(),
        'assets/fg/lampline.svg': lampline_fg(),
    }
    return files
