"""Character and prop sprites for Beat 1.

Every sprite file has its base point at the bottom centre of its viewBox: the
point where the feet (or wheels, or post) meet the ground. The game places a
sprite by that point. Sizes are written to js/assets.js by build_art.py.
People are drawn facing right; the game flips them to face left.
"""
from art_common import P, rng, jitter, svg_open, radial, linear, lamp_post, lamp_defs

SKIN = '#c7a98c'
SKIN_SHADE = '#9c7f66'


def person(o):
    """A standing person, about 150 units tall, facing right, feet at (0, 0).
    o: coat, coat_dark, trousers, head ('helmet', 'cap', 'officer'), face extras,
       held ('rifle', 'ledger', 'shackles'), warm_side ('left' or 'right')."""
    coat = o.get('coat', '#3c4438')
    coat_d = o.get('coat_dark', '#2b3128')
    trou = o.get('trousers', '#24272b')
    s = ''
    # Shadow on the ground.
    s += '<ellipse cx="0" cy="0" rx="22" ry="4.5" fill="#000" opacity="0.4"/>'
    # Back arm.
    s += '<rect x="-19" y="-108" width="9" height="44" rx="4" fill="%s"/>' % coat_d
    # Legs and boots.
    s += '<rect x="-10" y="-46" width="8.5" height="38" fill="%s"/><rect x="1.5" y="-46" width="8.5" height="38" fill="%s"/>' % (trou, trou)
    s += '<path d="M-11 -12 h10 v12 h-10 Z" fill="#141518"/><path d="M1 -12 h10 l4 9 v3 h-14 Z" fill="#17181b"/>'
    s += '<rect x="1" y="-2" width="15" height="2" fill="#2c2e33"/>'
    # Greatcoat, with the skirt split and a row of buttons.
    s += '<path d="M-17 -112 L16 -112 L22 -40 Q0 -36 -21 -40 Z" fill="%s"/>' % coat
    s += '<path d="M2 -78 L4 -40" stroke="%s" stroke-width="1.5"/>' % coat_d
    s += '<path d="M-14 -100 Q-16 -70 -18 -44" stroke="%s" stroke-width="2" fill="none" opacity="0.7"/>' % coat_d
    for by in (-104, -94, -84):
        s += '<circle cx="5" cy="%d" r="1.5" fill="#a8925f"/>' % by
    s += '<rect x="-18" y="-82" width="38" height="5" fill="%s"/>' % o.get('belt', '#1f2320')
    s += '<rect x="2" y="-83" width="6" height="7" fill="#8c7a50"/>'
    s += '<path d="M-6 -112 L5 -112 L1 -98 Z" fill="%s"/>' % coat_d
    if o.get('sash'):
        s += '<path d="M-16 -110 L18 -78 L18 -72 L-16 -104 Z" fill="%s"/>' % o['sash']
    if o.get('epaulettes'):
        s += '<rect x="-18" y="-114" width="12" height="4" rx="1.5" fill="#a8925f"/><rect x="6" y="-114" width="12" height="4" rx="1.5" fill="#a8925f"/>'
    if o.get('scarf'):
        s += '<path d="M-8 -116 Q2 -110 10 -116 L9 -108 Q0 -104 -8 -110 Z" fill="%s"/>' % o['scarf']
    # Neck and head.
    s += '<rect x="-4" y="-120" width="8" height="9" fill="%s"/>' % SKIN_SHADE
    s += '<ellipse cx="1" cy="-131" rx="10.5" ry="12" fill="%s"/>' % o.get('skin', SKIN)
    s += '<ellipse cx="-6" cy="-130" rx="2.5" ry="4" fill="%s"/>' % SKIN_SHADE
    s += '<path d="M10 -133 q3 3 0 6" fill="%s"/>' % SKIN_SHADE
    s += '<circle cx="6" cy="-133" r="1.4" fill="#1a1512"/>'
    s += '<path d="M3 -137 h6" stroke="#3a2c22" stroke-width="1.4"/>'
    s += '<path d="M5 -124 h4" stroke="#7a5a48" stroke-width="1.2"/>'
    if o.get('cheeks'):
        s += '<circle cx="7" cy="-127" r="2.5" fill="#c4726a" opacity="0.5"/>'
    if o.get('moustache'):
        s += '<path d="M3 -126 q4 -2 8 0 q-4 1.5 -8 0 Z" fill="#3a2c22"/>'
    if o.get('spectacles'):
        s += '<circle cx="6" cy="-133" r="3.2" fill="none" stroke="#bfc5c9" stroke-width="1"/><path d="M-4 -134 L3 -134" stroke="#bfc5c9" stroke-width="0.8"/>'
    head = o.get('head')
    if head == 'helmet':
        s += '<path d="M-12 -136 Q1 -156 14 -136 Z" fill="#454b40"/><ellipse cx="1" cy="-136" rx="17" ry="3.5" fill="#3b4037"/>'
        s += '<path d="M-6 -146 Q1 -152 8 -146" stroke="#5a6052" stroke-width="1.5" fill="none"/>'
    elif head in ('cap', 'officer'):
        top = '#2f3a4a' if head == 'cap' else '#2a2f3d'
        s += '<path d="M-10 -138 L-11 -148 Q1 -152 12 -148 L11 -138 Z" fill="%s"/>' % top
        s += '<path d="M10 -139 L21 -137 L19 -135 L9 -136 Z" fill="#14161a"/>'
        s += '<rect x="-10" y="-141" width="21" height="3" fill="%s"/>' % ('#8c3a30' if head == 'officer' else '#1c2029')
        if head == 'officer':
            s += '<circle cx="4" cy="-145" r="2" fill="#c9a35f"/>'
        s += '<path d="M-10 -137 Q-8 -131 -6 -128" stroke="#2a2018" stroke-width="2.5" fill="none"/>'
    # Front arm and what it holds.
    held = o.get('held')
    if held == 'rifle':
        s += '<rect x="20" y="-150" width="3.6" height="118" rx="1" fill="#5a4330" transform="rotate(4 22 -90)"/>'
        s += '<rect x="21" y="-168" width="1.6" height="20" fill="#9aa1a8" transform="rotate(4 22 -90)"/>'
        s += '<rect x="19" y="-58" width="6" height="26" rx="2" fill="#4a3727" transform="rotate(4 22 -90)"/>'
    s += '<rect x="10" y="-108" width="9" height="46" rx="4" fill="%s"/>' % coat
    s += '<circle cx="14.5" cy="-60" r="4.8" fill="%s"/>' % o.get('hand', '#2a2622')
    if held == 'ledger':
        s += '<rect x="9" y="-88" width="18" height="24" rx="1.5" fill="#5b2a24" stroke="#2c1512" stroke-width="1.5"/><rect x="11" y="-86" width="2" height="20" fill="#d8cfb8"/>'
    if held == 'shackles':
        s += '<circle cx="16" cy="-52" r="5" fill="none" stroke="#8a9096" stroke-width="2"/><circle cx="22" cy="-46" r="5" fill="none" stroke="#8a9096" stroke-width="2"/><path d="M16 -47 L21 -41" stroke="#8a9096" stroke-width="1.5"/>'
    if held == 'manifest':
        s += '<rect x="12" y="-76" width="16" height="20" fill="#e0d7bf" stroke="#7a705a" stroke-width="1"/><path d="M15 -71 h10 M15 -67 h10 M15 -63 h7" stroke="#7a705a" stroke-width="0.8"/>'
    # Light: a warm lamp rim on one side, cool moonlight on the other.
    warm = o.get('warm_side', 'left')
    wx = -21 if warm == 'left' else 19
    cx = 19 if warm == 'left' else -21
    s += '<path d="M%d -110 L%d -42" stroke="%s" stroke-width="2.5" opacity="0.45"/>' % (wx, wx - (1 if warm == 'left' else -2), P['lamp'])
    s += '<path d="M%d -110 L%d -42" stroke="#aab6c8" stroke-width="1.5" opacity="0.3"/>' % (cx, cx + 2)
    return s


def wrap_person(o, w=90, h=176, face='right', desc=''):
    flip = ' scale(-1 1)' if face == 'left' else ''
    return svg_open(w, h, desc) + '<g transform="translate(%d %d)%s">%s</g></svg>' % (w // 2, h - 4, flip, person(o))


def dunmore():
    """Corporal Dunmore, seated on the cart with his manifest, facing right."""
    o = {'coat': '#3a4252', 'coat_dark': '#2a3040', 'head': 'cap', 'spectacles': True, 'held': 'manifest', 'warm_side': 'right'}
    body = person(o)
    # Seat him: fold the legs forward by drawing over the standing legs with thighs and shins.
    sit = ('<g transform="translate(0 36)">%s</g>' % body)
    legs = ('<rect x="-12" y="-14" width="30" height="10" rx="3" fill="#24272b"/>'
            '<rect x="12" y="-14" width="9" height="26" fill="#24272b"/>'
            '<path d="M11 8 h12 l3 6 v2 h-15 Z" fill="#17181b"/>')
    return svg_open(80, 160, 'Corporal Dunmore, seated, with spectacles and the manifest.') + \
        '<clipPath id="upper"><rect x="-40" y="-200" width="80" height="196"/></clipPath>' + \
        '<g transform="translate(36 142)"><g clip-path="url(#upper)">%s</g>%s</g></svg>' % (sit, legs)


def shegra():
    s = svg_open(110, 190, 'Shegra: green skin, long dark hair, a dark teal dress. She glows faintly. Facing left.')
    s += '<defs>' + radial('aura', '#7fd6ae', 0.32, (0.4, 0.4)) + linear('dress', [(0, '#1f4a43', 1), (1, '#0d2622', 1)]) + '</defs>'
    s += '<g transform="translate(55 186) scale(-1 1)">'
    s += '<ellipse cx="0" cy="-80" rx="52" ry="96" fill="url(#aura)"/>'
    s += '<ellipse cx="0" cy="0" rx="20" ry="4" fill="#000" opacity="0.35"/>'
    # Hair falling down the back.
    s += '<path d="M-12 -150 Q-24 -110 -16 -78 L-6 -84 Q-10 -116 -2 -146 Z" fill="#0f1513"/>'
    # Dress: long, with a fall of folds.
    s += '<path d="M-10 -108 L10 -108 L13 -84 Q24 -40 26 0 L-24 0 Q-20 -44 -11 -84 Z" fill="url(#dress)"/>'
    s += '<path d="M-2 -84 Q-6 -40 -10 0 M6 -84 Q10 -40 14 0" stroke="#0a1c19" stroke-width="1.5" fill="none" opacity="0.8"/>'
    s += '<rect x="-11" y="-88" width="23" height="4" fill="#0a1c19"/>'
    # Arms, bare, green.
    s += '<path d="M-10 -106 Q-16 -84 -12 -66" stroke="#4f8b72" stroke-width="6" fill="none" stroke-linecap="round"/>'
    s += '<path d="M10 -106 Q18 -88 14 -70" stroke="#5f9a82" stroke-width="6" fill="none" stroke-linecap="round"/>'
    # Neck and head.
    s += '<rect x="-3" y="-118" width="6" height="11" fill="#4f8b72"/>'
    s += '<ellipse cx="1" cy="-128" rx="9.5" ry="11.5" fill="#5f9a82"/>'
    s += '<path d="M-9 -132 Q-6 -146 4 -142 Q12 -140 11 -130 Q8 -140 -2 -138 Q-6 -134 -9 -124 Z" fill="#0f1513"/>'
    s += '<circle cx="6" cy="-130" r="1.6" fill="#d9fff0"/>'
    s += '<path d="M3 -122 q3 2 6 -1" stroke="#1d3a30" stroke-width="1.3" fill="none"/>'
    s += '<path d="M-8 -126 Q-14 -100 -12 -78" stroke="#0f1513" stroke-width="5" fill="none"/>'
    s += '<path d="M11 -126 L12 -110" stroke="#bff0da" stroke-width="1.2" opacity="0.5"/>'
    return s + '</g></svg>'


def cart():
    r = rng(31)
    s = svg_open(360, 170, 'The coffin cart: seven coffins, a cask of pyre oil, and a tired horse. Facing right.')
    s += '<ellipse cx="180" cy="166" rx="170" ry="6" fill="#000" opacity="0.4"/>'
    # Oil cask on the tailboard.
    s += '<rect x="6" y="88" width="28" height="40" rx="9" fill="#5b4532"/>'
    for hy in (94, 108, 122):
        s += '<rect x="5" y="%d" width="30" height="3" fill="#25272b"/>' % hy
    # Coffins: four below, three above. Side view, with a lid line.
    def coffin(x, y, w, h):
        c = jitter(P['wood'], 10, r)
        out = '<path d="M%d %d L%d %d L%d %d L%d %d L%d %d L%d %d Z" fill="%s" stroke="%s" stroke-width="1.5"/>' % (
            x, y + h * 0.5, x + 6, y, x + w - 10, y, x + w, y + h * 0.4, x + w - 4, y + h, x + 4, y + h, c, P['wood_dark'])
        out += '<path d="M%d %d L%d %d" stroke="%s" stroke-width="1.2"/>' % (x + 6, y + 5, x + w - 10, y + 5, P['wood_light'])
        return out
    for i in range(4):
        s += coffin(30 + i * 46, 66, 44, 24)
    for i in range(3):
        s += coffin(52 + i * 46, 42, 44, 24)
    # Cart bed and sides.
    s += '<rect x="22" y="90" width="206" height="12" fill="%s"/>' % P['wood_light']
    s += '<rect x="22" y="100" width="206" height="28" fill="%s"/>' % P['wood']
    for px in range(30, 228, 24):
        s += '<rect x="%d" y="100" width="2" height="28" fill="%s"/>' % (px, P['wood_dark'])
    s += '<rect x="22" y="126" width="206" height="4" fill="%s"/>' % P['wood_dark']
    # Driver's seat and footboard.
    s += '<rect x="198" y="80" width="32" height="7" fill="%s"/><rect x="202" y="86" width="4" height="16" fill="%s"/>' % (P['wood_light'], P['wood_dark'])
    s += '<rect x="226" y="102" width="26" height="5" fill="%s"/>' % P['wood_dark']
    # Wheels with spokes.
    for wx in (62, 192):
        s += '<circle cx="%d" cy="136" r="30" fill="none" stroke="#1f1913" stroke-width="7"/>' % wx
        for k in range(8):
            import math
            a = k * math.pi / 4
            s += '<line x1="%d" y1="136" x2="%.1f" y2="%.1f" stroke="#2c241b" stroke-width="3"/>' % (wx, wx + math.cos(a) * 27, 136 + math.sin(a) * 27)
        s += '<circle cx="%d" cy="136" r="5" fill="#2c241b"/>' % wx
    # Shafts and harness.
    s += '<path d="M228 112 L300 104" stroke="%s" stroke-width="4"/>' % P['wood_dark']
    # The horse: head low, tired.
    horse = '#2d241d'
    s += '<path d="M262 74 Q280 64 316 70 Q340 74 342 96 L338 112 Q300 118 270 110 Q258 96 262 74 Z" fill="%s"/>' % horse
    s += '<path d="M330 78 Q346 80 350 104 L358 128 Q354 136 346 130 L338 108 Z" fill="%s"/>' % horse
    s += '<path d="M346 126 Q352 140 360 134 L356 124 Z" fill="#241d17"/>'
    s += '<path d="M338 86 L342 82 L346 88 Z" fill="%s"/>' % horse
    for lx, top in ((270, 108), (284, 112), (318, 112), (332, 110)):
        s += '<path d="M%d %d L%d 162 L%d 166 L%d 166 L%d %d Z" fill="%s"/>' % (lx, top, lx + 1, lx - 1, lx + 9, lx + 8, top, horse)
    s += '<path d="M262 80 Q244 92 248 124" stroke="#1d1712" stroke-width="5" fill="none" stroke-linecap="round"/>'
    s += '<path d="M282 70 Q296 66 312 70 L314 100 Q298 104 284 100 Z" fill="#5a3a2c" opacity="0.9"/>'
    s += '<path d="M300 104 L330 96 L346 112" stroke="#1a1410" stroke-width="2" fill="none"/>'
    s += '<path d="M310 72 Q322 70 338 80" stroke="#6a7380" stroke-width="1.5" opacity="0.35" fill="none"/>'
    return s + '</svg>'


def board(verse):
    s = svg_open(100, 80, 'The notice board, ' + ('with the verse showing.' if verse else 'with the ghoul notice pasted over the verse.'))
    s += '<rect x="2" y="2" width="96" height="76" rx="2" fill="#4f3e2c" stroke="#271d14" stroke-width="3"/>'
    s += '<rect x="6" y="6" width="88" height="68" fill="#3d3022"/>'
    for bx, by in ((8, 8), (88, 8), (8, 68), (88, 68)):
        s += '<circle cx="%d" cy="%d" r="2" fill="#7a7f86"/>' % (bx + 2, by + 2)
    if verse:
        s += '<rect x="16" y="12" width="64" height="54" fill="#d6ccb0"/>'
        s += '<text x="48" y="26" font-family="Georgia, serif" font-size="7" font-style="italic" fill="#3a3024" text-anchor="middle">The lamp that is</text>'
        s += '<text x="48" y="35" font-family="Georgia, serif" font-size="7" font-style="italic" fill="#3a3024" text-anchor="middle">tended does not fail.</text>'
        s += '<text x="48" y="46" font-family="Georgia, serif" font-size="5.5" fill="#5a4c3a" text-anchor="middle">Vigils 3:4</text>'
        s += '<path d="M28 56 h40" stroke="#7a6c58" stroke-width="0.8"/>'
        s += '<text x="48" y="62" font-family="Georgia, serif" font-size="4.5" fill="#5a4c3a" text-anchor="middle">Sgt. A. Pike</text>'
    else:
        s += '<rect x="30" y="44" width="56" height="26" fill="#cbc0a3" transform="rotate(-4 58 57)"/>'
        s += '<text x="40" y="62" font-family="Georgia, serif" font-size="5" fill="#5a4c3a" transform="rotate(-4 58 57)">...Book of Vigils...</text>'
        s += '<rect x="14" y="10" width="64" height="48" fill="#e4ddcb"/>'
        s += '<rect x="18" y="14" width="56" height="10" fill="#9b3a2f"/>'
        s += '<text x="46" y="22" font-family="Georgia, serif" font-size="7.5" font-weight="bold" fill="#f3e9d6" text-anchor="middle">GHOUL ALERT</text>'
        for ly in (31, 37, 43, 49):
            s += '<rect x="20" y="%d" width="%d" height="2" fill="#7a756a"/>' % (ly, 50 if ly != 49 else 32)
    return s + '</svg>'


def lamp(lit):
    s = svg_open(160, 200, 'Lamp four, ' + ('lit.' if lit else 'dark, with cracked glass.'))
    s += '<defs>' + lamp_defs() + '</defs>'
    s += lamp_post(80, 196, 1.0, lit=lit, glow_r=74)
    if not lit:
        s += '<path d="M74 58 L80 68 L77 76 M84 60 L82 70" stroke="#6a7078" stroke-width="1" fill="none"/>'
    return s + '</svg>'


def build(root):
    files = {}
    sizes = {}

    def add(name, svg, w, h):
        files['assets/sprites/%s.svg' % name] = svg
        sizes[name] = (w, h)

    add('hobb', wrap_person({'coat': '#434a3d', 'coat_dark': '#30362c', 'head': 'helmet', 'held': 'rifle', 'cheeks': True,
                              'scarf': '#5a3d34', 'warm_side': 'left'}, w=90, h=176, face='left',
                             desc='Private Hobb, the gate sentry: young, cold, helmet, rifle, red scarf. Facing left.'), 90, 176)
    add('pike', wrap_person({'coat': '#2e3442', 'coat_dark': '#202531', 'head': 'officer', 'held': 'ledger', 'moustache': True,
                              'sash': '#6e2a24', 'epaulettes': True, 'warm_side': 'right'}, w=90, h=176, face='right',
                             desc='Sergeant Pike: neat moustache, officer cap, red sash, a ledger under his arm. Facing right.'), 90, 176)
    add('soldier', wrap_person({'coat': '#3d4438', 'coat_dark': '#2c3128', 'head': 'helmet', 'held': 'shackles', 'warm_side': 'right'},
                               w=90, h=176, face='right', desc='A fort soldier with shackles. Facing right.'), 90, 176)
    add('dunmore', dunmore(), 80, 160)
    add('shegra', shegra(), 110, 190)
    add('cart', cart(), 360, 170)
    add('board_notice', board(False), 100, 80)
    add('board_verse', board(True), 100, 80)
    add('lamp4_lit', lamp(True), 160, 200)
    add('lamp4_dark', lamp(False), 160, 200)
    return files, sizes
