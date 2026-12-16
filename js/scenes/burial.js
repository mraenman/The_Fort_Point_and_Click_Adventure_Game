/* The Fort: Beat 2, screen 1. The burial ground.
   Puzzle chain (see the Beat 2 script draft):
   read the manifest or ask Dunmore -> empty coffins go back inside
   Wicker: the catechism, and "counted with the dead" -> the shed -> the prayer mirror
   knife on coffin six (after the catechism): the diggers see the claw marks and go to the fence
   mirror to Wicker, cart clear -> the Breath Rite -> climb into coffin seven
   take the glass -> too heavy, no glass -> coffin seven on the pyre -> climb out (end of Beat 2)

   The voice on any person here starts the burial Procedure. Its escape ends the beat.
   This file also holds 'coffin', the dark inside of coffin seven. */
(function () {
  'use strict';

  var F = window.Fort;

  var DUN = 'Corporal Dunmore';
  var WICK = 'Keeper Wicker';
  var TULLY = 'Tully';
  var BRANN = 'Brann';

  F.endings['burial-procedure'] = 'By the manifest';
  F.endings['breathing'] = 'Breathing, as observed';
  F.endings['ash'] = 'Ash, as entered';
  F.endings['answered'] = 'Present, as answered';

  function victim() { return F.flag('procVictim'); }
  function alive(name) { return victim() !== name || !F.flag('procVictim'); }
  // Who reads the Procedure, and which digger handles the rope, depend on who is still alive.
  function officer() { return victim() === DUN ? BRANN : DUN; }
  function digger() { return victim() === TULLY ? BRANN : TULLY; }
  function personHere(name) { return !(F.Procedure.active && victim() === name); }

  // ---------- Layout, in scene units ----------
  // The positions follow the painted background (assets/painted/burial_bg.jpg): the shed at the
  // left, the pyre in the middle, open ground at the right. The foreground (burial_fg.webp) puts
  // a grave marker at the lower left, and a log pile and a coil of rope at the lower right.

  // Edgar's walking ground. Scale follows the painting's perspective.
  var WALK = { x1: 40, x2: 930, y1: 442, y2: 528, s1: 0.84, s2: 1.10 };
  // The scale of a person whose base point is at y (also used behind the walking ground).
  // The ground that people and things stand on. Edgar walks round it (js/actor.js).
  WALK.blocks = function (st) {
    var f = st.flags;
    var hw = 140 * CART.s;   // the cart body; the shafts lie on the ground and do not block
    var out = [{ x1: CART.x - hw + 8, y1: CART.y - 12, x2: CART.x + hw, y2: CART.y + 4 }];
    if (personHere(WICK)) out.push({ x1: WICKER.x - 16, y1: WICKER.y - 8, x2: WICKER.x + 16, y2: WICKER.y + 6 });
    // Dunmore and his lectern together.
    out.push({ x1: LECTERN.x - 24, y1: DUNMORE.y - 8, x2: DUNMORE.x + 20, y2: LECTERN.y + 6 });
    return out;
  };
  function sAt(y) { return WALK.s1 + (y - WALK.y1) * (WALK.s2 - WALK.s1) / (WALK.y2 - WALK.y1); }

  var CART = { x: 790, y: 474, s: 1.2 };   // base point and scale of the empty cart
  var LECTERN = { x: 560, y: 458 };
  var DUNMORE = { x: 585, y: 450 };
  var WICKER = { x: 500, y: 450 };
  var FENCE_SPOTS = { tully: { x: 230, y: 360 }, brann: { x: 268, y: 360 } };   // between the shed and the pyre
  var HORSE = { x: 885, y: 372, s: 0.83 };
  var PYRE = { x: 415, top: 340, base: 441 };
  // Coffins: the painted coffin (js/beat2_painted.js). The six on the pyre are further away than coffin seven.
  var COFFIN = { w: 104 };    // width of a coffin on the pyre; the height follows the picture
  var COFFIN7 = { w: 126 };   // coffin seven is nearer the camera
  // The six coffins on the pyre top, in rows from the back. The rows lean right with the pyre.
  // Coffin six is front right, low enough to reach. Coffin four is middle left, where Wicker
  // does not stand in front of it, so it can be clicked during the escape window.
  var PYRE_COFFINS = [
    { n: 1, x: 410, y: 349 }, { n: 2, x: 516, y: 349 },
    { n: 4, x: 378, y: 357 }, { n: 3, x: 484, y: 357 },
    { n: 5, x: 346, y: 365 }, { n: 6, x: 452, y: 365 }
  ];
  // Coffin seven on the cart bed: its bottom centre.
  function seven() {
    var ce = F.PROPS.cartEmpty;
    return { x: CART.x + (ce.bed[0] + 14) * CART.s, y: CART.y + (ce.bed[1] + 6) * CART.s };
  }
  // The seat on coffin seven: the middle of its lid, which the picture shows from a little above.
  var SEAT_Y = function () { return seven().y - COFFIN7.w * F.PROPS.coffinArt.closed.aspect * 0.6; };
  // The diggers on coffin seven: x offsets from its centre, and their scale.
  var SEATS = { tully: -30, brann: 36 };
  var SEAT_S = sAt(CART.y);

  // The diggers' walk between the cart and the fence (js/layers.js, "path"). They climb down
  // behind the cart, walk up to the fence line, and along it, behind the pyre, to their spot.
  // The points run from the cart to the fence; the walk back uses them in reverse.
  function digPath(n) {
    var x = seven().x + SEATS[n], y = CART.y - 10, spot = FENCE_SPOTS[n];
    return [{ x: x, y: y, s: sAt(y) }, { x: x - 50, y: spot.y + 8, s: sAt(spot.y + 8) }];
  }
  function pathSpec(points) {
    return 'path:' + points.map(function (p) { return p.x.toFixed(1) + '/' + p.y.toFixed(1) + '/' + p.s.toFixed(3); }).join(',');
  }

  // Dunmore kneels by his lectern while the diggers kneel: through the rite, and for the Last Word.
  function dunPose(f) {
    return f.kneelWindow || (f.gaveMirror && !f.riteOver) ? 'dunmore_kneel' : 'dunmore_stand';
  }
  function diggersOnCart(f) { return !f.diggersAway || f.diggersBack; }
  function diggersAtFence(f) { return f.diggersAway && !f.diggersBack; }

  // The lantern that hangs on Dunmore's lectern, in scene units.
  function lanternAt() {
    var l = F.PAINTED.lectern.lantern, sc = sAt(LECTERN.y);
    return { x: LECTERN.x + l[0] * sc, y: LECTERN.y + l[1] * sc };
  }

  // The point above a figure's head for its speech, given its base point and scale.
  function above(name, x, y, sc) { return { x: x, y: y - F.PAINTED[name].h * sc - 8 }; }

  // ---------- Drawing ----------

  // A painted coffin (tools/cut_beat2.py), drawn by its bottom centre at its own proportions.
  // size.w sets the width; the height follows the picture. opts.open shows it with the lid
  // leaning back, in the same place and at the same scale.
  function coffinImg(x, y, opts) {
    var art = F.PROPS.coffinArt;
    var o = opts || {};
    var w = (o.size || COFFIN).w;
    var h = w * art.closed.aspect;
    var rot = o.rot ? ' rotate(' + o.rot + ' ' + x + ' ' + y + ')' : '';
    var out = '<g' + (o.hs ? ' data-hs="' + o.hs + '"' : ' pointer-events="none"') + (o.cls ? ' class="' + o.cls + '"' : '') +
      (o.depth !== undefined ? ' data-depth="' + o.depth + '"' : '') + (o.key ? ' data-key="' + o.key + '"' : '') +
      (rot ? ' transform="' + rot.trim() + '"' : '') + '>';
    if (o.open) {
      var wo = w * art.open.wRatio, ho = wo * art.open.aspect;
      out += '<image href="' + art.open.src + '" x="' + (x - w / 2) + '" y="' + (y - ho) + '" width="' + wo + '" height="' + ho + '"/>';
    } else {
      out += '<image href="' + art.closed.src + '" x="' + (x - w / 2) + '" y="' + (y - h) + '" width="' + w + '" height="' + h + '"/>';
    }
    // Claw marks on the long side of the box, which faces the viewer.
    if (o.scratched) {
      for (var i = 0; i < 5; i++) {
        var sx = x - w * 0.12 + i * w * 0.05;
        out += '<path d="M' + sx.toFixed(1) + ' ' + (y - h * 0.5).toFixed(1) + ' l' + (w * 0.09).toFixed(1) + ' ' + (h * 0.38).toFixed(1) + '" stroke="#e8dcc0" stroke-width="1.3" opacity="0.85"/>';
      }
    }
    // The ghoul's nail, driven into the side of the box.
    if (o.nail) out += '<path d="M' + (x + w * 0.1).toFixed(1) + ' ' + (y - h * 0.42).toFixed(1) + ' q' + (w * 0.03).toFixed(1) + ' ' + (h * 0.08).toFixed(1) + ' ' + (w * 0.01).toFixed(1) + ' ' + (h * 0.2).toFixed(1) + '" stroke="#0d0b0a" stroke-width="2.4" stroke-linecap="round" fill="none"/>';
    return out + '</g>';
  }

  // The painted fire along the front of the pyre. Two copies, one mirrored, fade in and out of
  // step and stretch a little, so the flames seem to move.
  // low: the fire burnt down to embers (dawn, after a late climb-in): short, dim flames.
  function fire(low) {
    var fi = F.PROPS.fire;
    var w = 250;
    var h = w * fi.aspect * (low ? 0.35 : 1);
    var base = PYRE.base - 4;
    var out = '<g pointer-events="none" data-depth="' + (PYRE.base + 1) + '">';
    // The bottom of the flames fades out, so they rise from the logs and have no hard edge.
    out += '<defs><linearGradient id="fireFadeG" x1="0" y1="0" x2="0" y2="1"><stop offset="0.72" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>' +
      '<mask id="fireFade" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#fireFadeG)"/></mask></defs>';
    out += '<circle cx="' + PYRE.x + '" cy="' + (PYRE.base - 50) + '" r="' + (low ? 120 : 190) + '" fill="url(#lampglow)"' + (low ? ' opacity="0.6"' : '') + '/>';
    [[1, '0.95;0.55;0.9;0.6;0.95', '1;1.07;0.97;1.04;1'], [-1, '0.45;0.9;0.5;0.85;0.45', '1.04;0.96;1.06;0.98;1.04']].forEach(function (c) {
      out += '<g transform="translate(' + (PYRE.x - 22) + ' ' + base + ')"><g>' +
        '<animateTransform attributeName="transform" type="scale" values="' + c[2].split(';').map(function (v) { return '1 ' + v; }).join(';') + '" dur="1.7s" repeatCount="indefinite"/>' +
        '<image href="' + fi.src + '" x="' + (-w / 2) + '" y="' + (-h) + '" width="' + w + '" height="' + h + '" preserveAspectRatio="none" mask="url(#fireFade)"' + (low ? ' opacity="0.7"' : '') +
        (c[0] < 0 ? ' transform="scale(-1 1)"' : '') + '>' +
        '<animate attributeName="opacity" values="' + c[1] + '" dur="1.3s" repeatCount="indefinite"/></image></g></g>';
    });
    return out + '</g>';
  }

  function svg(s) {
    var f = s.flags;
    var A = F.art;
    var out = A.open();
    out += A.rect('fortlamps', 728, 226, 222, 28);
    out += A.rect('fence', 212, 290, 748, 56);
    out += A.area('trench', 'M0 458 Q170 452 340 468 L346 498 Q170 516 0 512 Z');
    out += A.area('pyre', 'M272 440 L282 362 L365 340 L563 343 L572 410 L500 442 Z');

    // The horse, unhitched, grazing by the far fence, facing away from the pyre.
    var h = F.PROPS.horse;
    out += '<g data-hs="horse" data-depth="' + HORSE.y + '" transform="translate(' + HORSE.x + ' ' + HORSE.y + ') scale(' + HORSE.s + ')">' +
      '<image href="' + h.body + '" x="' + (-h.w / 2) + '" y="' + (-h.h) + '" width="' + h.w + '" height="' + h.h + '"/>' +
      '<g data-sway="horse" data-pivot="' + h.pivot[0] + ' ' + h.pivot[1] + '"><image href="' + h.head + '" x="' + (-h.w / 2) + '" y="' + (-h.h) + '" width="' + h.w + '" height="' + h.h + '"/></g></g>';

    // The six coffins on the pyre.
    out += '<g data-depth="' + PYRE.base + '">';
    // During the escape window, coffin four slides crooked and is drawn last, so it can be seen and clicked.
    var window4 = f.procWindow && F.flag('procName') === 'burial';
    // By dawn the six have burnt away.
    if (!f.embers) {
      PYRE_COFFINS.forEach(function (c) {
        if (c.n === 6) out += coffinImg(c.x, c.y, { hs: 'coffin6', scratched: f.scratched, nail: f.nailedSix });
        else if (c.n !== 4 || !window4) out += coffinImg(c.x, c.y, {});
      });
    }
    if (window4) {
      out += '<ellipse class="window-cue" cx="380" cy="340" rx="66" ry="32" fill="none" stroke="#a8d8c8" stroke-width="2.5"/>';
      out += coffinImg(380, 361, { hs: 'coffin4', cls: 'hs-window', rot: -7 });
    }
    // Coffin seven, once it has been carried up onto the pyre, lid thrown back at the end.
    if (f.onPyre) out += coffinImg(PYRE.x + 30, 340, { hs: 'coffin7', open: f.climbedOut, size: COFFIN7 });
    out += '</g>';
    if (f.embers && !f.climbedOut) out += fire(true);
    else if (f.pyreLit) out += fire();

    // The cart, with coffin seven on its bed (until it goes on the pyre).
    var ce = F.PROPS.cartEmpty;
    var cw = ce.w * CART.s, ch = ce.h * CART.s;
    var c7 = seven();
    // An image takes clicks over its whole rectangle, transparent corners included, so the cart
    // image takes none and a smaller box around the cart body takes them instead. Otherwise the
    // empty corner of the picture would cover Dunmore.
    out += '<g data-depth="' + CART.y + '">';
    out += '<rect data-hs="cart" x="' + (CART.x - 160) + '" y="' + (CART.y - 86) + '" width="250" height="86" fill="transparent"/>';
    if (!f.onPyre) out += coffinImg(c7.x, c7.y, { hs: 'coffin7', size: COFFIN7, nail: f.nailedSeven });
    out += '<g pointer-events="none"><ellipse cx="' + CART.x + '" cy="' + CART.y + '" rx="' + (140 * CART.s) + '" ry="8" fill="#000" opacity="0.35"/>' +
      '<image href="' + ce.src + '" x="' + (CART.x + ce.left * CART.s) + '" y="' + (CART.y - ch) + '" width="' + cw + '" height="' + ch + '"/></g>';
    out += '</g>';

    // The diggers: on coffin seven, or at the far fence. Once the rite starts they face the
    // rails, so they are drawn from the back: kneeling for the Breath Rite, standing after it.
    // For the Last Word and the Purging Prayer they kneel facing the fire, to their right.
    if (diggersOnCart(f) && !f.onPyre) {
      // Their thighs rest on the lid; the base point is under their hanging boots.
      ['tully', 'brann'].forEach(function (n) {
        var who = n === 'tully' ? TULLY : BRANN;
        if (!personHere(who)) return;
        // Back from the fence: they sit down once the walk back (below) reaches the cart.
        var spot = FENCE_SPOTS[n];
        var back = [{ x: spot.x, y: spot.y, s: sAt(spot.y) }].concat(digPath(n).reverse());
        out += A.sprite(n + '_sit', c7.x + SEATS[n], SEAT_Y() + F.PAINTED[n + '_sit'].drop * SEAT_S,
          { hs: n, scale: SEAT_S, who: who, depth: CART.y + 1, key: n + '-cart', exit: 'fade:400', shadow: false,
            from: { key: n + '-fence', enter: 'fade:400:after:' + Math.round(F.Layers.pathMs(back) - 300) } });
      });
    } else {
      ['tully', 'brann'].forEach(function (n) {
        var who = n === 'tully' ? TULLY : BRANN;
        if (!personHere(who)) return;
        var p = FENCE_SPOTS[n];
        var pose = n;
        if (f.kneelWindow) pose = n + '_kneel';
        else if (f.gaveMirror && !f.riteOver) pose = n + '_kneel_back';
        else if (f.gaveMirror) pose = n + '_back';
        // From the cart they walk here, brisk; back to the cart, at a walk (js/layers.js).
        out += A.sprite(pose, p.x, p.y, { hs: n, scale: sAt(p.y), who: who, key: n + '-fence', enter: 'fade:600', noTurn: pose !== n,
          from: { key: n + '-cart', enter: pathSpec(digPath(n)) + ':fast' },
          to: { key: n + '-cart', exit: pathSpec(digPath(n).reverse()) } });
      });
    }

    // The lantern glow on the lectern. Dunmore behind his lectern, and Wicker at the front corner of the pyre, turned towards Edgar.
    out += A.sprite('lectern', LECTERN.x, LECTERN.y, { scale: sAt(LECTERN.y), shadow: false });
    var lan = lanternAt();
    out += '<circle pointer-events="none" data-depth="' + (LECTERN.y + 1) + '" cx="' + lan.x + '" cy="' + lan.y + '" r="40" fill="url(#lampglow)"/>';
    if (personHere(DUN)) out += A.sprite(dunPose(f), DUNMORE.x, DUNMORE.y, { hs: 'dunmore', scale: sAt(DUNMORE.y), who: DUN, key: 'dunmore' });
    if (personHere(WICK)) out += A.sprite('wicker', WICKER.x, WICKER.y, { hs: 'wicker', scale: sAt(WICKER.y), who: WICK, key: 'wicker', flip: true });

    return out + '</svg>';
  }

  // ---------- The voice Procedure at the burial ground ----------

  var burialProcedure = {
    id: 'burial',
    kill: [
      [null, 'Edgar opens his mouth, and the thing under his ribs breaks loose before he can clamp his teeth.'],
      [null, function () { return victim() + ' does not fall. Something crosses the mud in less than a breath, and then there is only the place where he stood. Every head in the field snaps towards a sound with no echo.'; }],
      [null, 'Edgar drops to one knee in the frozen mud. Someone rings the cart bell over and over, frantic, as if brass could undo it.']
    ],
    steps: [
      {
        who: officer,
        say: 'Doctrine Procedure for the Shadow-Bound. I have the form. Step one. Identify.',
        narr: 'Lanterns swing up. Pale beams lock onto the same coat.',
        vision: 78, dur: 5000
      },
      {
        who: officer,
        say: 'Step two. Restrain.',
        narr: function () { return 'Coffin rope comes off the cart. ' + digger() + '\'s hands shake so badly that he fumbles his coil into the mud. On the pyre, coffin four sits crooked, its lid slid an inch off true. Inside is pitch dark, and company.'; },
        vision: 62, dur: 5500
      },
      {
        who: officer,
        say: function () { return 'Step three. Charges. Murder of ' + victim() + ' at the vigil. Consort with the Shadow. Neglect of the vigil.'; },
        narr: 'Coffin rope bites into his wrists, knotted twice. Diggers\' knots. They hold.',
        sys: 'He can no longer use anything.',
        vision: 50, disable: ['use'], dur: 6000
      },
      {
        who: officer,
        say: 'Step four. Silence the voice.',
        narr: function () {
          return alive(WICK) ? 'Wicker folds a burial shroud into a gag, apologising softly to the cloth, and then to Edgar.'
            : officer() + ' folds a burial shroud into a gag and cinches it behind Edgar\'s skull.';
        },
        sys: 'He can no longer talk.',
        vision: 40, disable: ['talk'], dur: 5500
      },
      {
        who: officer,
        say: 'Step five. Enter it.',
        narr: function () { return officer() + ' writes the entry in the manifest margin, under coffin seven, where there is space.'; },
        sys: 'He can no longer take anything.',
        vision: 32, disable: ['take'], dur: 5500
      },
      {
        who: officer,
        say: 'Step six. Sentence. Ordinance and Doctrine agree for once. The pyre.',
        vision: 24, dur: 4500
      },
      {
        who: officer,
        say: 'Step seven. Execute.',
        narr: 'The timber is already stacked and oiled. Nothing goes to waste here.',
        vision: 12, dur: 4500
      }
    ],
    window: {
      step: 1,
      hotspot: 'coffin4',
      verb: 'use',
      cue: 'Coffin four sits open an inch. Inside is dark. He can still reach it.',
      missed: function () {
        return digger() + ' snatches up the dropped coil. ' + (alive(WICK)
          ? 'Wicker reaches over and nudges coffin four\'s lid square. Untidy work bothers him.'
          : officer() + ' shoves coffin four\'s lid square with his boot.');
      }
    },
    escape: escapeIntoCoffinFour,
    death: {
      id: 'burial-procedure',
      title: 'By the manifest',
      text: function () {
        return 'They burn him on the pyre beside Vinson\'s six. ' + officer() + ' amends the manifest to seven dead, matching the issue count at last. ' +
          (alive(WICK) ? 'Wicker murmurs a blessing over the flames anyway, gentle to the end. Nobody else speaks.' : 'Nobody says a word over the pine.');
      }
    }
  };

  function startProcedure(name) {
    F.endDialogue();
    F.flag('procName', 'burial');
    F.Procedure.start(burialProcedure, name);
  }

  function escapeIntoCoffinFour() {
    var dead = victim();
    var who = officer();
    F.lines([
      [null, 'Edgar dives under the shifted lid into coffin four, landing on a soldier three days dead, and drags the pine shut over them both.'],
      [null, 'A freezing forearm lies across his throat. Slowly, the fingers tighten.'],
      [null, 'Outside, lanterns sweep the fence line. Nobody opens a coffin outside the walls. That would trigger a ghoul procedure.'],
      [null, 'When the footsteps drift towards the road, Edgar heaves the lid and rolls clear. The dead hand comes with him as far as its arm allows. Brittle nails rake four shallow trenches across his wrist before he rips free.']
    ]);
    F.state.change += 1;
    F.flag('exposed', true);
    F.say('Something that should have stayed dead has broken his skin.', 'sys');
    // Every road leads to the examination: the entry names nobody, so the run is not marked.
    F.addLedger('The burial ground, the vigil. ' + dead + ', killed in the dark of the vigil. Assailant not seen. The escort, Pte. Morrow, missing from the fence line, presumed taken by the same. Coffin four found disturbed; contents now of unknown status. Signed, ' + who + '.', { unidentified: true });
    F.say('Nobody writes down what they saw. A shadow-bound escort puts every signature on his manifest in the ledger beside him. "Missing, presumed taken" puts nobody anywhere.', 'sys');
    F.lines([
      [null, 'He walks west through the dark, away from the fire, towards the only lamps he knows. At dawn a ghoul patrol picks him up on the Harrow road, wrist bleeding, coat stinking of pyre oil.'],
      [null, 'They ask nothing. A man clawed by the dead goes to the quarantine pen first. Questions wait until after.']
    ]);
    F.flag('beatDone', true);
    endCard('coffin4');
  }

  // ---------- The end of Beat 2 ----------

  // how: 'pyre' (the main path), 'coffin4' or 'ossuary' (after a voice escape), or 'dawn'
  // (the vigil ended at the fence: the branch back to the gate).
  function endCard(how) {
    var marked = !!F.flag('marked');
    var body = 'Edgar Rayman marches back to the fort in irons, suspected of being dead. If he can prove he is alive, the Doctrine will open the gate. He has never had to prove that before.';
    if (how === 'coffin4') body = 'Edgar Rayman reaches the quarantine pen at dawn with a dead man\'s nail marks across his wrist. If he can prove he is alive, the Doctrine will open the gate. Tonight that may not be true for long.';
    if (how === 'dawn') body = 'Edgar Rayman stands sentry at the fort gate again, in a dead man\'s coat, on the wrong side of the oak. The examiner is due at the gate this morning. If Edgar can talk his way past the examiner, he is in. If not, it is a long day at the gate.';
    if (how === 'ossuary') body = 'Edgar Rayman reaches the quarantine pen at dawn, grey with the dust of the dead, carrying nothing but a knife. If he can prove he is alive, the Doctrine will open the gate. He has nothing left to prove it with.';
    if (marked) body += '\n\nThe fort\'s ledger holds a description of a man in Vinson\'s patch. The examiner reads the ledger before his first patient.';
    F.meta.beat2Done = true;
    F.saveMeta();
    F.whenQuiet(function () {
      F.showOverlay({
        title: 'End of Beat 2',
        sub: 'The Burial Ground',
        body: body,
        footer: (marked ? 'This run is marked: the gate route is closed to it.' : 'This run is clean. So far.') +
          (F.flag('exposed') ? ' Ghoul exposure: the examination will be harder.' : '') +
          ' Hints used: ' + F.state.hintsUsed + '. Pages found: ' + F.pagesFoundCount() + ' of ' + F.pageTotal() + '.',
        buttons: [
          // Beat 3 (js/scenes/beat3.js): every road reaches the pen. A marked run starts
          // there too, and Wren sends it to Beat 3C. The dawn branch is not built yet.
          how === 'dawn'
            ? { label: 'Beat 3: Back at the gate (not built yet)', disabled: true, fn: function () {} }
            : { label: 'Beat 3: The Examination', fn: function () { F.startBeat3(JSON.parse(F.snapshot()), how); } },
          { label: 'Play Beat 2 again', fn: function () { F.hideOverlay(); F.startBeat2(null); } },
          { label: 'Start from Beat 1', fn: function () { F.restart(1); } }
        ]
      });
    });
  }
  F.beat2EndCard = endCard;

  // ---------- Starting Beat 2 ----------

  // carry: the state at the end of Beat 1, or null to start Beat 2 fresh.
  F.startBeat2 = function (carry) {
    var s = F.newState();
    s.beat = 2;
    s.scene = 'burial';
    if (carry) {
      s.inv = JSON.parse(JSON.stringify(carry.inv));
      s.ledger = carry.ledger.slice();
      s.change = carry.change;
      s.hintsUsed = carry.hintsUsed;
      s.pages = carry.pages;
      s.pagesFound = JSON.parse(JSON.stringify(carry.pagesFound));
      ['marked', 'escapes', 'smudged', 'struckHobb', 'voiceUsed', 'ratEaten'].forEach(function (k) { if (carry.flags[k]) s.flags[k] = carry.flags[k]; });
    } else {
      s.inv = {
        items: ['knife', 'uniform', 'mask', 'lantern', 'notice', 'manifest'],
        facts: ['vinson', 'shadowlight', 'procedure', 'verseIsPassword', 'verse'],
        orders: ['gateOrders']
      };
    }
    s.inv.items = s.inv.items.filter(function (id) { return id !== 'oil'; });
    if (s.inv.facts.indexOf('procedure') < 0) s.inv.facts.splice(2, 0, 'procedure');
    s.flags.signed = true;
    s.edgar = { x: 430, y: 522, face: 'right' };
    F.state = s;
    F.ui.verb = 'walk';
    F.ui.held = null;
    F.ui.disabled = {};
    F.ui.busy = false;
    F.ui.dialogue = null;
    if (F.clearSpeech) F.clearSpeech();
    F.resetView();
    F.renderLog(true);
    F.render();
    F.lines([
      [null, 'The burial ground lies a mile east of the fort, just far enough that the wind rarely carries it back. Low fence, ash trench, and a pyre of split pine stacked dead level.'],
      [null, 'Two diggers sit eating bread on the cart\'s tailboard. Beside the pyre, an old man in a soot-black cassock murmurs to each coffin as it comes down, like a host greeting late guests.'],
      [DUN, 'Six to the pyre at the next bell. Seven returns to stores at dawn. The escort stands vigil until the fire is out. That is you.'],
      ['Edgar', 'How long does a fire take to burn out?'],
      [DUN, 'As long as it takes. The vigil lasts the same length.']
    ]);
  };

  // ---------- Dunmore ----------

  function dunmoreTalk() {
    if (!F.flag('metDunmore2')) {
      F.flag('metDunmore2', true);
      F.say('Sentry. You are entered on the vigil roll as Morrow. Stand where the Keeper can see you.', DUN);
    } else {
      F.say('Sentry.', DUN);
    }
    dunmoreMenu();
  }

  function dunmoreMenu() {
    F.dialogue('Talk to ' + DUN, [
      {
        text: 'Why\'s coffin seven going back?',
        then: function () {
          F.lines([
            [DUN, 'Coffins that have not touched the dead return to stores. Seven has not touched the dead. Therefore, stores.'],
            ['Edgar', 'And where are stores?'],
            [DUN, 'Inside the fort. Under the east wall, beside the lamp oil.'],
            [null, 'Inside the fort. Edgar\'s eyes slide back to coffin seven.', function () { F.Actor.react('look', 1600); }]
          ]);
          if (!F.has('coffinsInside')) F.give('coffinsInside');
          dunmoreMenu();
        }
      },
      {
        text: 'Could I ride back with it?',
        then: function () { F.say('Escorts walk. Coffins ride. The distinction has never caused confusion before.', DUN); dunmoreMenu(); }
      },
      {
        text: 'Who checks inside the coffins?',
        then: function () { F.say('Nobody. I tally them, the Keeper blesses them, the diggers haul them. Opening a coffin outside the walls triggers a ghoul procedure, and nobody here wishes to fill out that packet.', DUN); dunmoreMenu(); }
      },
      {
        text: 'Can I stand vigil sitting down?',
        then: function () { F.say('The Book of Vigils specifies that the escort stands. It is in the verb.', DUN); dunmoreMenu(); }
      },
      {
        // After the fire: give up on coffin seven, and stand the vigil out (js/scenes/dawn.js).
        text: 'I\'ll stand vigil until dawn.',
        show: function (s) { return s.flags.riteOver && !s.flags.inCoffin && !s.flags.dawnBranch; },
        then: function () {
          F.endDialogue();
          F.lines([
            [DUN, 'At the fence. Face the fire. Hands where the dead can see them.'],
            [null, 'Edgar takes his post by the rails and stares into the sparks. Behind him, coffin seven stays shut on the cart all night.']
          ]);
          dawnFailure();
        }
      },
      { text: 'Never mind.', say: false, then: F.endDialogue }
    ]);
  }

  // ---------- The diggers ----------

  function diggersTalk() {
    var f = F.state.flags;
    if (diggersAtFence(f)) {
      F.say('"Article six," Brann says before Edgar opens his mouth. Tully nods so hard his iron rings click together.');
      return;
    }
    if (!f.metDiggers) {
      f.metDiggers = true;
      F.say('On break. Diggers\' Rota, article nine: fifteen minutes after unloading.', BRANN);
      F.say('Evening.', TULLY);
    } else {
      F.say('Still on break.', BRANN);
    }
    diggersMenu();
  }

  // The diggers see the claw marks (or the ghoul's nail) on coffin six and go to the far
  // fence (Rota, article six).
  function diggersFlee(nail) {
    var seen = nail ? [
      [TULLY, 'That\'s a nail.'],
      [BRANN, 'From inside.'],
      [TULLY, 'A real one.'],
      [BRANN, 'Rota, article six.']
    ] : [
      [TULLY, 'Marks on the wood.'],
      [BRANN, 'Claw marks.'],
      [TULLY, 'From inside.'],
      [BRANN, 'Rota, article six.']
    ];
    return [
      [null, 'Edgar steps clear of the pyre just as Tully looks up from his bread.']
    ].concat(seen).concat([
      [null, 'Tully grabs his bread. Brann checks both pencils. They march to the far fence at the exact speed of men refusing to admit they\'re running, and plant their backs against the rails.', function () { F.flag('diggersAway', true); F.give('rota', true); }],
      // Dunmore and Wicker take note. Their answer points at the next step: the Breath Rite.
      [DUN, 'Diggers. You are off the cart.'],
      [BRANN, nail ? 'Nail in six, Corporal. From inside. Rota, article six.' : 'Claw marks on six, Corporal. Rota, article six.'],
      [DUN, 'Noted. Keeper, the Rota requires your all-clear.'],
      [WICK, nail
        ? 'A nail! My goodness. Well, whatever is fretting in there, the glass will tell us, and the fire will settle the rest. They shall have their all-clear after the rite, Corporal, not a moment sooner. The Book is very particular about order.'
        : 'Claw marks? On one of mine? Oh, the poor dear. They do grow restless before the fire. They shall have their all-clear after the Breath Rite, Corporal, not a moment sooner. The Book is very particular about order.'],
      [DUN, 'Then until the rite, the cart stands unminded.'],
      [null, 'He enters that too. Coffin seven rests alone on the bed, clear at last.']
    ]);
  }

  function diggersMenu() {
    F.dialogue('Talk to the diggers', [
      {
        text: 'Mind sitting somewhere else?',
        then: function () {
          F.lines([
            [BRANN, 'Rota, article four. Diggers mind the cart till the Keeper gives the all-clear.'],
            [TULLY, 'We mind it by sitting on it.'],
            [BRANN, 'Warmest box in the field. Nobody\'s been in it.']
          ]);
          // After the second kneel, asking with no rule behind it costs a try.
          if (F.flag('riteOver')) { F.endDialogue(); addTry(); return; }
          diggersMenu();
        }
      },
      {
        text: 'Cold night.',
        show: function (s) { return s.flags.riteOver; },
        then: function () {
          F.lines([
            [TULLY, 'Fire\'s right there.'],
            [BRANN, 'Rota, article eleven. Diggers may warm up at the pyre once the Keeper says the Last Word.'],
            ['Edgar', 'Has he said it?'],
            [TULLY, 'Never says it unless someone asks.'],
            [BRANN, 'Nobody asks. Goes on forever.']
          ]);
          F.flag('knowsWord', true);
          diggersMenu();
        }
      },
      {
        text: 'Ever seen a ghoul?',
        then: function () {
          F.lines([
            [TULLY, 'Uncle saw one at Millhaven. Dug its way through two inches of pine before anyone heard it. Left its fingernails in the lid.'],
            [BRANN, 'Any ghoul sign, it\'s Rota, article six. We pull back to the fence and wait for the Keeper\'s all-clear. We\'re paid to dig, not wrestle the dead. Barely paid to dig.'],
            [null, 'One sign, and the cart empties.']
          ]);
          F.give('rota');
          diggersMenu();
        }
      },
      {
        text: 'Take a look at coffin six.',
        show: function (s) { return F.has('rota') && !s.flags.diggersAway && !s.flags.riteOver; },
        then: function () {
          if (!F.flag('scratched')) {
            F.lines([[TULLY, 'It\'s a box.'], [BRANN, 'Nice bit of pine.'], [null, 'Both go back to chewing.']]);
            diggersMenu();
            return;
          }
          F.lines(diggersFlee());
          F.endDialogue();
        }
      },
      { text: 'Never mind.', say: false, then: F.endDialogue }
    ]);
  }

  // Items used on a digger. They sit on coffin seven, so the nail goes into the box under them.
  function diggerUse(held, who) {
    var f = F.state.flags;
    if (held === 'knife') return F.Deaths.knifeVigil(who, DUN);
    if (held === 'nail' && f.riteOver && diggersOnCart(f)) { nailSeven(); return true; }
    if (held === 'nail') return 'Edgar is not handing a ghoul\'s nail to a man who wears nine iron rings against ghouls.';
    if (held !== 'notice') return false;
    F.say('Brann reads it twice. "Millhaven road. We\'re on the Harrow road." Tully nods solemnly. "Different ghouls."');
    return true;
  }

  // ---------- Keeper Wicker ----------

  function wickerTalk() {
    if (!F.flag('metWicker')) {
      F.flag('metWicker', true);
      F.say('Ah, our escort! Welcome, my boy. Everyone\'s lovely and quiet tonight, which always puts one at ease.', WICK);
    } else {
      F.say('Still keeping watch? Good. The dead appreciate company.', WICK);
    }
    wickerMenu();
  }

  function wickerMenu() {
    F.dialogue('Talk to ' + WICK, [
      {
        text: 'What happens now?',
        then: function () {
          F.lines([
            [WICK, 'First the Breath Rite, then the fire. I hold the glass to each lid in turn. If it stays clear, they are properly gone, and we light the pine with a clean conscience. Never burned anyone with a dirty one yet.'],
            ['Edgar', 'Ever had one fog?'],
            [WICK, 'Once. Lovely fellow. Terribly apologetic about the whole thing.'],
            [WICK, 'Only I\'ve left my glass in the shed, and the Book forbids me to leave the dead unlit. So we wait. They don\'t mind, of course. At my age, neither do I.']
          ]);
          F.flag('askedRite', true);
          wickerMenu();
        }
      },
      {
        text: 'Need a hand with anything?',
        show: function (s) { return !s.flags.shedAllowed; },
        then: function () {
          F.lines([
            [WICK, 'How kind! I need my glass for the Breath Rite, and I\'ve left it in the shed. The Book forbids me to leave the dead unlit, so here we wait.'],
            ['Edgar', 'I could fetch it.'],
            [WICK, 'Oh, the shed is strictly for clergy and the dead, I\'m afraid. You are neither.'],
            [WICK, 'Wait, you\'re the escort! Book of Vigils, nine, two: the escort is counted with the dead until the pyre is lit. So you may go in after all. Knock first, please, and don\'t touch the urns.'],
            ['Edgar', 'I\'m counted with the dead?'],
            [WICK, 'Only until the fire catches! Then you\'re right back with the living. Keeps the ledgers neat, doesn\'t it?']
          ]);
          F.give('counted');
          F.flag('shedAllowed', true);
          wickerMenu();
        }
      },
      {
        text: 'Tell me about ghouls.',
        then: function () {
          F.lines([
            [WICK, 'There\'s a little catechism. Every child learns it by heart, then forgets it till the night they wish they hadn\'t.'],
            [WICK, 'By three signs shall the risen be known. The breath that will not cloud the glass. The hand that claws from within. The cut that does not bleed.'],
            ['Edgar', 'And if a man shows all three?'],
            [WICK, 'Ah. Then we put the Book away and send for the examiner.'],
            [null, 'Edgar glances down at the crusted claw marks on the back of his hand. They bled plenty when the wolfkin opened them. Good.', function () { F.Actor.react('look', 1800); }]
          ]);
          F.give('catechism');
          wickerMenu();
        }
      },
      {
        text: 'Haven\'t you a Last Word for them, Keeper?',
        say: false,
        show: function (s) { return s.flags.riteOver && s.flags.knowsWord; },
        then: lastWord
      },
      {
        text: 'What about coffin seven?',
        then: function () { F.say('Seven\'s empty, dear boy. Blessing an empty box feels terribly presumptuous.', WICK); wickerMenu(); }
      },
      {
        text: 'Take a look at coffin six.',
        show: function (s) { return s.flags.scratched; },
        then: function () {
          F.lines([
            [WICK, 'Hm. Scratches. From outside, I\'d say. The splinters lift the wrong way for fingernails. Someone\'s been fiddling with a blade.'],
            [null, 'His rheumy eyes drop to the knife at Edgar\'s hip, linger a second, and drift politely away.'],
            [WICK, 'After the rite, I shall have a word with whoever did it. A gentle one.']
          ]);
          wickerMenu();
        }
      },
      { text: 'Never mind.', say: false, then: F.endDialogue }
    ]);
  }

  // ---------- The Breath Rite ----------

  function startRite() {
    F.remove('mirror');
    F.flag('gaveMirror', true);
    F.lines([
      [WICK, 'Thank you, my boy. Now, all kneel, eyes to the earth. The dead deserve a bit of privacy when we ask them a personal question.'],
      [null, 'Dunmore shuts the manifest and kneels behind his lectern, regulation straight. At the far fence, Tully and Brann drop to their knees facing the rails. Wicker stoops over coffin one with the glass.'],
      [null, 'Every head bowed. Every eye on the mud. For the length of six short prayers, nobody is watching coffin seven.']
    ]);
    riteMenu();
  }

  function riteMenu() {
    F.dialogue('The Breath Rite', [
      {
        text: 'Kneel with the others.', say: false,
        then: function () {
          if (F.flag('knelt')) { secondKneel(); return; }
          F.flag('knelt', true);
          F.lines([
            [null, 'Edgar drops to one knee out of sheer habit. He has knelt for worse men.', function () { F.Actor.pose('kneel'); }],
            [null, 'Somewhere around the fourth prayer, he remembers what he is throwing away.'],
            [WICK, 'Six clear glasses. And now once more, for our diggers. They were a touch too far off to count. The Book is very strict about inclusion.', function () { F.Actor.pose(null); }],
            [null, 'Every head bowed. Every eye on the mud. For the length of six short prayers, nobody is watching coffin seven.']
          ]);
          riteMenu();
        }
      },
      { text: 'Climb into coffin seven.', say: false, then: climbIn }
    ]);
  }

  function climbIn() {
    F.endDialogue();
    F.ui.busy = true;
    F.Actor.walkTo(seven().x - 60, CART.y + 6, function () {
      F.ui.busy = false;
      F.lines([
        [null, 'Edgar slips the lid aside, swings his boots in, lies flat, and eases the pine down over himself in one smooth motion. Quiet as a thief.'],
        [null, 'Pitch dark. Fresh-cut pine. Bitterly, he admits the carpenter did good work.', function () { F.flag('inCoffin', true); F.go('coffin'); }],
        [WICK, '...and the sixth glass is clear! Properly gone, every last one, bless them. Now for the all-clear.'],
        [null, 'A soft brass tap hits the wood inches above his nose. Wicker has set the glass down on coffin seven to free both hands for the blessing.']
      ]);
      glassMenu();
    }, 'right');
  }

  // ---------- Inside coffin seven ----------

  function glassMenu() {
    F.dialogue('Inside coffin seven', [
      { text: 'Take the glass.', say: false, then: takeGlass },
      { text: 'Leave it where it is.', say: false, then: leaveGlass }
    ]);
  }

  function takeGlass() {
    F.endDialogue();
    F.lines([
      [null, 'Edgar nudges the lid a finger\'s width, draws the brass glass inside, and closes the seam. Leave a Keeper\'s mirror on an empty box and someone comes back for it.', function () { F.give('mirror'); }]
    ]);
    searchScene('main', liftTaken);
  }

  // After the search, the lift: coffin seven is heavy, the glass is gone, and so to the pyre.
  // how: the search choice ('hold' or 'still'). After "Lie still", Brann has already given
  // his ghoul procedure line, so it is not said again.
  function liftTaken(how) {
    var l = [
      [null, 'The box lurches upward, barely an inch, and stops dead.'],
      [TULLY, 'Heavy.'],
      [BRANN, 'It\'s empty.'],
      [TULLY, 'Heavy and empty, then.'],
      [DUN, 'The manifest says empty. The weight says occupied. Until the glass settles it, we treat it as a body. Keeper, the glass.'],
      [DUN, 'A body requires the Breath Rite before transport. Keeper.'],
      [WICK, 'Now where... I put it down right here. Just a moment ago. Oh dear, I seem to have misplaced the glass.'],
      [null, 'Inside the dark, the brass mirror rests cold on Edgar\'s chest.'],
      [DUN, 'Then the body is of unknown status. Ordinance of the Ghoul, Article Three: a body of unknown status shall be burned without delay.']
    ];
    if (how !== 'still') {
      l.push([TULLY, 'Could crack the lid and look.']);
      l.push([BRANN, 'Opening a box outside the walls is a ghoul procedure.']);
    }
    l.push([DUN, 'We do not need a ghoul procedure. We have a fire.']);
    l.push([null, 'The coffin tilts, rises between grunting shoulders, and thuds down onto creaking pine. Every clever thing Edgar did tonight is about to be set alight with him inside it.', function () { F.flag('onPyre', true); }]);
    l.push([null, 'Outside, a match scrapes. Then the slow glug of oil over the corners, and Wicker murmuring a soft word over each splash.']);
    F.lines(l);
    pyreMenu();
  }

  function leaveGlass() {
    var snap = F.snapshot();   // nothing has changed since the choice appeared
    F.endDialogue();
    F.lines([
      [null, 'Edgar keeps his hands to himself. Touching the glass gets noticed. Leaving it alone is discipline.']
    ]);
    searchScene('main', function () { breathEnding(snap, glassMenu); });
  }

  // The glass is still on the lid when they lift. Edgar holds his breath, and fails.
  function breathEnding(snap, back) {
    F.lines([
      [null, 'The coffin lifts an inch and slams down.'],
      [TULLY, 'Heavy.'],
      [DUN, 'A heavy coffin holds a body. A body requires the Breath Rite before transport. Keeper, the glass. It is right on the lid.'],
      [null, 'Cold brass slides to the crack an inch from Edgar\'s mask vents. He locks his lungs. He holds it until black spots swim behind his eyes. Then his chest breaks.'],
      [WICK, 'Oh! Oh dear me. That\'s breath.']
    ]);
    F.showEnding({
      id: 'breathing',
      title: 'Breathing, as observed',
      text: 'The Doctrine has no form for a living soldier hidden in an empty coffin, so it files him under desertion. Private Morrow is hanged at dawn and buried in coffin seven, which has finally touched the dead, and so no longer needs to return to stores.'
    }, snap, 'Return to before the glass', 'The glass is still on the lid. He has not chosen yet.', back);
  }

  // ---------- The missing escort and the search ----------

  // mode 'main': the all-clear after the rite; the law covers the escort, then they search anyway.
  // mode 'late': after the pyre was lit; the law no longer covers him, so the search starts at once.
  // next(how) runs after the search, with how = 'hold' or 'still'.
  function searchScene(mode, next) {
    if (mode === 'main') {
      F.lines([
        [WICK, 'All clear!'],
        [BRANN, 'Article six discharged.', function () { F.flag('diggersBack', true); }],
        [DUN, 'Escort. Report.'],
        [null, 'Silence. Somewhere on the stack, a split log shifts.'],
        [DUN, 'Private Morrow. Report.'],
        [BRANN, 'Book of Vigils, nine, two, Corporal. Escort\'s counted with the dead till the pyre is lit.'],
        [DUN, 'Then count him.'],
        [BRANN, 'Six on the pine. One empty for stores. One escort, counted with the dead.'],
        [DUN, 'Present, by the Book. Enter it.'],
        [null, 'In the dark, Edgar lets out a breath he has been holding since the gate. For the first time tonight, a rule broke his way.'],
        [DUN, 'Present by the Book is not present in the field. A man who leaves his vigil leaves his post. A man who leaves his post is a deserter.'],
        [TULLY, 'What do they do with deserters?'],
        [BRANN, 'Nearest beam.'],
        [TULLY, 'No beams out here.'],
        [WICK, 'Well, my shed has a sturdy tie-beam...'],
        [DUN, 'Consecrated roof. We carry him back. The gate has a good beam. Morrow knows it. He stood under it all evening.'],
        [null, 'Edgar remembers the beam. He had admired the pulley.'],
        [DUN, 'A deserter wants back through the gate. The only thing going back through the gate is coffin seven. Search it.']
      ]);
    } else {
      F.lines([
        [DUN, 'Book of Vigils, nine, two. Counted with the dead until the pyre is lit. The pyre was lit at the second bell. Private Morrow has been alive and absent since then.'],
        [BRANN, 'Deserter, then.'],
        [DUN, 'Since the second bell. Search coffin seven.']
      ]);
    }
    F.lines([[null, 'Boots crunch beside the cart. A thick thumb finds the lid seam, an inch from Edgar\'s mask.']]);
    var snap = null;
    F.whenQuiet(function () { snap = F.snapshot(); });
    searchMenu(next, function () { return snap; });
  }

  function searchMenu(next, getSnap) {
    F.dialogue('The search', [
      {
        text: 'Hold the lid shut.', say: false,
        then: function () {
          F.endDialogue();
          F.lines([
            [null, 'Edgar braces both palms against the pine.'],
            [TULLY, 'Stuck.'],
            [DUN, 'Swollen in the damp. No sense splintering stores property. Check it by weight. Lift.']
          ]);
          next('hold');
        }
      },
      {
        text: 'Lie still.', say: false,
        then: function () {
          F.endDialogue();
          F.lines([
            [null, 'The lid cracks a finger\'s width. Night air hits his wrist.'],
            [BRANN, 'Corporal. Opening a box outside the walls is a ghoul procedure.'],
            [null, 'The lid drops shut.'],
            [DUN, 'Then we search it by weight. Lift.']
          ]);
          next('still');
        }
      },
      {
        text: 'Say something.', say: false,
        then: function () {
          var snap = getSnap() || F.snapshot();
          F.endDialogue();
          F.lines([
            ['Edgar (muffled)', 'Occupied.'],
            [null, 'Nobody moves for two heartbeats. Then the lantern rises, and the manifest flips open.']
          ]);
          F.showEnding({
            id: 'answered',
            title: 'Present, as answered',
            text: 'Dunmore enters Private Morrow as present, accounted for, and unlawfully occupying fort stores. The Ordinance has no form for a soldier who answers from inside a coffin, so it defaults to desertion. They hang him from the gate beam at dawn, which he still insists has excellent joinery.'
          }, snap, 'Return to before the search', 'The thumb is still on the seam. He has not answered yet.', function () { searchMenu(next, getSnap); });
        }
      }
    ]);
  }

  // ---------- The second kneel, the three tries and the new chance ----------

  function secondKneel() {
    F.endDialogue();
    F.lines([
      [null, 'Edgar drops to one knee again. Muscle memory holds him down through all six prayers.', function () { F.Actor.pose('kneel'); }],
      [WICK, 'All clear! Bless them. Now, the fire.'],
      [null, 'Wicker touches a taper to the oiled corners. The pine catches with a dry roar.', function () { F.flag('pyreLit', true); }],
      [BRANN, 'Article six discharged.'],
      [null, 'Tully and Brann stroll back to the cart and claim coffin seven with fresh bread. Edgar climbs slowly to his feet. His ride into the fort has two diggers sitting on it again.', function () {
        F.Actor.pose(null);
        F.flag('riteOver', true);
        F.flag('diggersBack', true);
      }]
    ]);
  }

  // A failed try after the second kneel. Dunmore counts them like charges. Three, and the
  // vigil ends at the fence.
  function addTry() {
    var n = (F.flag('tries') || 0) + 1;
    F.flag('tries', n);
    if (n === 1) {
      F.lines([[DUN, 'Escort. One.'], ['Edgar', 'One what?'], [DUN, 'You will know at three.']]);
    } else if (n === 2) {
      F.say('Two.', DUN);
    } else {
      F.lines([
        [DUN, 'Three. Escort, stand vigil at the fence. Face the fire. Hands where the dead can see them. Until dawn.'],
        [null, 'Edgar takes his post by the rails and stares into the sparks. Behind him, coffin seven stays shut on the cart all night.']
      ]);
      dawnFailure();
    }
  }

  function dawnFailure() {
    F.lines([
      [null, 'The last ember goes grey. Pale light leaks over the moor.', function () { F.flag('embers', true); }],
      [DUN, 'Vigil complete. Lash coffin seven for stores. Escort, fall in behind the cart.'],
      [null, 'Edgar tramps west behind the box he meant to ride in. Even the horse refuses to look at him.', function () { F.flag('dawnBranch', true); }]
    ]);
    // The walk back is played: the road, where he can follow the cart to the gate or run for
    // the wall (js/scenes/dawn.js).
    F.ui.busy = true;
    F.whenQuiet(function () {
      F.ui.busy = false;
      F.meta.beat2Done = true;
      F.saveMeta();
      F.go('road');
    });
  }

  // Way 1: the Last Word. Everyone kneels facing the fire, and the diggers leave the cart.
  function lastWord() {
    F.endDialogue();
    F.lines([
      ['Edgar', 'Haven\'t you a Last Word for them, Keeper?'],
      [WICK, 'The Last Word! Bless my soul, I\'d forget my own burial. Come along, everyone. Kneel by the fire and face the flames. The dead do like to see who sees them off.'],
      [null, 'Dunmore kneels beside his lectern, eyes on the fire. Tully and Brann hop off coffin seven with undisguised relief and huddle as close to the heat as the Rota permits.', function () {
        F.flag('kneelWindow', 'word');
        F.flag('diggersBack', false);
      }]
    ]);
    windowMenu('word');
  }

  // Way 2: the ghoul's nail, driven into coffin seven after the fire is lit.
  function nailSeven() {
    F.remove('nail');
    F.flag('nailedSeven', true);
    F.lines([
      [null, 'Edgar drives the ghoul\'s nail into the side of coffin seven, point inward, as if something inside had pushed it through a seam.'],
      [TULLY, 'That\'s a nail.'],
      [BRANN, 'From inside.'],
      [TULLY, 'A real one.'],
      [BRANN, 'Article six. Second instance.', function () { F.flag('diggersBack', false); F.flag('diggersAway', true); }],
      [WICK, 'That is no knife work, Corporal. A true sign on an empty box, after the fire\'s lit. Before I put glass to that lid, we say the Purging Prayer. All kneel, eyes on the fire. Do not look back at the cart.'],
      [null, 'Dunmore drops to his knees beside the lectern, jaw set. At the fence, Tully and Brann kneel with their eyes squeezed shut. Behind them, coffin seven waits unguarded.', function () { F.flag('kneelWindow', 'nail'); }]
    ]);
    windowMenu('nail');
  }

  function windowMenu(way) {
    F.dialogue(way === 'word' ? 'The Last Word' : 'The Purging Prayer', [
      {
        text: 'Kneel with the others.', say: false,
        then: function () {
          F.endDialogue();
          // Each kneel after the fire draws more notice than the last (Edgar knelt twice in the rite).
          var n = (F.flag('kneelsAfterFire') || 0) + 1;
          F.flag('kneelsAfterFire', n);
          var L = [[null, 'Edgar drops to his knees with the rest. Habit again.', function () { F.Actor.pose('kneel'); }]];
          if (n === 1) {
            L.push([WICK, 'What a devout young man! Three prayers on his knees tonight, and not a single grumble.']);
            L.push([TULLY, 'Built for kneeling, that one.']);
          } else if (n === 2) {
            L = [[null, 'Edgar sinks back onto his knees. The mud already fits them.', function () { F.Actor.pose('kneel'); }]];
            L.push([WICK, 'Down again! Corporal, have you ever seen such piety in an escort?']);
            L.push([DUN, 'Once. In a deserter. Shortly before he deserted.']);
            L.push([BRANN, 'He\'s working up to something.']);
            L.push([TULLY, 'Or he likes the heat.']);
          } else {
            L = [[null, 'Edgar kneels. Nobody speaks this time. Dunmore has stopped watching the fire and started watching him.', function () { F.Actor.pose('kneel'); }]];
          }
          L.push([null, 'When the prayer closes, the diggers stroll back to the cart and reclaim coffin seven.']);
          F.lines(L);
          F.whenQuiet(function () {
            F.Actor.pose(null);
            F.flag('kneelWindow', false);
            F.flag('diggersBack', true);
            F.render();
            addTry();
          });
        }
      },
      { text: 'Climb into coffin seven.', say: false, then: function () { climbInLate(way); } }
    ]);
  }

  // Into coffin seven after the fire is lit. Both ways join "A late climb-in".
  function climbInLate(way) {
    F.endDialogue();
    F.ui.busy = true;
    F.Actor.walkTo(seven().x - 60, CART.y + 6, function () {
      F.ui.busy = false;
      F.flag('lateWay', way);
      F.lines([
        [null, 'Edgar slips the lid aside, swings his boots in, lies flat, and eases the pine down over himself in one smooth motion. Quiet as a thief.'],
        [null, 'Pitch dark. Fresh-cut pine. The fire hisses somewhere to his left.', function () { F.flag('inCoffin', true); F.flag('kneelWindow', false); F.go('coffin'); }]
      ]);
      if (way === 'nail') {
        F.lines([
          [WICK, '...and the Purging Prayer is said. Now, the glass.'],
          [null, 'A soft brass tap hits the wood inches above his nose. Wicker has set the glass down on coffin seven to free both hands for the all-clear.']
        ]);
        lateGlassMenu();
      } else {
        F.lines([
          [null, 'The Last Word goes on forever, as promised. Then boots crunch back to the cart, and two diggers settle onto the lid above his face.', function () { F.flag('diggersBack', true); }],
          [null, 'The fire roars, then mutters, then ticks. By the time the cold creeps through the pine, it is nearly dawn.', function () { F.flag('embers', true); }]
        ]);
        searchScene('late', function (how) { lateLift('word', true, how); });
      }
    }, 'right');
  }

  function lateGlassMenu() {
    F.dialogue('Inside coffin seven', [
      {
        text: 'Take the glass.', say: false,
        then: function () {
          F.endDialogue();
          F.lines([
            [null, 'Edgar nudges the lid a finger\'s width, draws the brass glass inside, and closes the seam.', function () { F.give('mirror'); }],
            [WICK, 'All clear!'],
            [BRANN, 'Article six discharged.', function () { F.flag('diggersAway', false); F.flag('diggersBack', true); }]
          ]);
          searchScene('late', function (how) { lateLift('nail', true, how); });
        }
      },
      {
        text: 'Leave it where it is.', say: false,
        then: function () {
          var snap = F.snapshot();
          F.endDialogue();
          F.lines([
            [null, 'Edgar keeps his hands to himself. Touching the glass gets noticed. Leaving it alone is discipline.'],
            [WICK, 'All clear!']
          ]);
          searchScene('late', function () { breathEnding(snap, lateGlassMenu); });
        }
      }
    ]);
  }

  // The late lift: heavy, unknown status, and the box goes onto the embers.
  function lateLift(way, glassGone, how) {
    var l = [
      [null, 'The box lurches upward, barely an inch, and stops dead.'],
      [TULLY, 'Heavy.'],
      [BRANN, 'It\'s empty.'],
      [TULLY, 'Heavy and empty, then.'],
      [DUN, 'The manifest says empty. The weight says occupied. Until the glass settles it, we treat it as a body. Keeper, the glass.']
    ];
    if (way === 'nail') {
      l.push([WICK, 'Now where... I put it down right here. Just a moment ago. Oh dear, I seem to have misplaced the glass.']);
      l.push([null, 'Inside the dark, the brass mirror rests cold on Edgar\'s chest.']);
    } else {
      l.push([WICK, 'The glass is for the dead before the fire, Corporal. That fire is out. The Book has no rite for a box after the ashes.']);
    }
    l.push([DUN, 'Then the body is of unknown status. Ordinance of the Ghoul, Article Three: a body of unknown status shall be burned without delay.']);
    l.push([DUN, 'The Ordinance says without delay. It does not specify fresh timber. Put it on the embers.']);
    l.push([null, 'The coffin tilts, rises between grunting shoulders, and settles onto the glowing bed. Somebody pours the last of the oil over the lid.', function () { F.flag('embers', true); F.flag('onPyre', true); }]);
    F.lines(l);
    pyreMenu();
  }

  function pyreMenu() {
    F.dialogue('On the pyre', [
      {
        text: 'Lie still. Trust the regulations.', say: false,
        then: function () {
          var snap = F.snapshot();
          F.endDialogue();
          F.say('Edgar holds his nerve. The regulations have been wrong about him all night. Surely their streak runs out now.');
          F.showEnding({
            id: 'ash',
            title: 'Ash, as entered',
            text: 'Coffin seven burns down with the other six. By morning Dunmore amends the manifest: seven dead from Captain Vinson\'s convoy, exactly as issued. The paperwork was right all along. At Harrowdon, the clerks pass the sheet around as a triumph of method. Wicker enters one extra line in his ledger, and for want of a name, writes "Morrow."'
          }, snap, 'Return to before the fire', 'He is still in the coffin. The fire has not caught yet.', pyreMenu);
        }
      },
      {
        text: 'Knock politely.', say: false,
        then: function () {
          F.lines([
            [null, 'Edgar raps twice on the underside of the lid.'],
            [TULLY, 'It knocked.'],
            [DUN, 'Coffins do not knock.'],
            [WICK, 'Oh, the dead do settle, Corporal. Sounds remarkably like a polite rap at the door. Perfectly natural.'],
            [DUN, 'Then it is settling. Proceed.']
          ]);
          pyreMenu();
        }
      },
      {
        text: 'Say something.', say: false,
        then: function () {
          F.lines([
            ['Edgar (muffled)', 'Excuse me.'],
            [TULLY, 'It talked!'],
            [BRANN, 'Article six!'],
            [null, 'Two pairs of boots bolt for the fence.'],
            [WICK, 'Escaping air, Corporal. The dead often sigh.'],
            [DUN, 'That was a complete sentence.'],
            [WICK, 'Only two words.'],
            [DUN, 'Proceed.']
          ]);
          pyreMenu();
        }
      },
      { text: 'Climb out.', say: false, then: climbOut }
    ]);
  }

  function climbOut() {
    F.endDialogue();
    F.flag('inCoffin', false);
    F.flag('pyreLit', true);
    F.flag('climbedOut', true);
    F.go('burial');
    F.lines([
      [null, 'The lid flies back. Edgar sits up out of a coffin on top of a lit pyre, wearing a dead man\'s coat and a dead man\'s mask, as the first tongue of fire licks the pine.'],
      [null, 'Four witnesses. Nobody breathes.'],
      [WICK, 'Oh dear.'],
      [null, 'Tully lets out a yelp. Brann yells "Article six!" already in full sprint. Both hit the fence at the exact same instant.', function () { F.flag('diggersBack', false); F.flag('diggersAway', true); }],
      [null, 'Dunmore flips open the manifest, finds coffin seven, and writes carefully in the margin.'],
      [DUN, 'Coffin seven. Contents: one.'],
      ['Edgar', 'I can explain.'],
      [DUN, 'You may. To the examiner. Ordinance of the Ghoul, Article Four: anything that rises from a coffin shall be examined in the quarantine pen before it may pass the walls.'],
      ['Edgar', 'And if it passes?'],
      [DUN, 'Then it may pass the walls.'],
      ['Edgar', 'Through the gate?'],
      [DUN, 'Through the gate.'],
      [null, 'Edgar climbs off the pyre and holds out his wrists. Closer to the gate than he was an hour ago.', function () { F.flag('beatDone', true); }]
    ]);
    endCard('pyre');
  }

  // ---------- The scene ----------

  F.scene('burial', {
    name: 'The burial ground',
    bg: 'assets/painted/burial_bg.jpg',
    fg: 'assets/painted/burial_fg.webp',
    svg: svg,
    walk: WALK,
    lights: function (s) {
      // Lights are measured at the ground, so the lantern's light falls below it.
      var l = [{ x: lanternAt().x, y: LECTERN.y, r: 110 }, { x: 180, y: 446, r: 60 }];
      if (s.flags.pyreLit) l.push({ x: PYRE.x, y: PYRE.base + 10, r: 300 });
      return l;
    },
    entry: function (from) {
      if (from === 'shed') return { x: 185, y: 446, face: 'right' };
      if (from === 'coffin') return { x: PYRE.x + 10, y: 452, face: 'right' };
      if (from === 'graves') return { x: 70, y: 500, face: 'right' };
      return { x: 430, y: 522, face: 'right' };
    },
    // Back from the old graves: a line if he left without the nail, and Dunmore spots a torn sleeve.
    onEnter: function (s) {
      if (!s.flags.fromGraves) return;
      s.flags.fromGraves = false;
      if (!F.has('nail') && !s.flags.nailHow) {
        F.say('Edgar backs out of the mist, keeping both wrists intact. The ghoul reaches after him until the dark hides it.');
      }
      if (s.flags.sleeveTorn && !s.flags.sleeveSeen && personHere(DUN)) {
        s.flags.sleeveSeen = true;
        F.lines([
          [DUN, 'Your sleeve is torn, Private.'],
          ['Edgar', 'Snagged it on the fence.'],
          [DUN, 'Fence nails do not tear a sleeve from cuff to elbow. Stand where the Keeper can see you.']
        ]);
      }
    },
    speakerAnchor: function (who) {
      var f = F.state.flags;
      if (who === DUN) return above(dunPose(F.state.flags), DUNMORE.x, DUNMORE.y, sAt(DUNMORE.y));
      if (who === WICK) return above('wicker', WICKER.x, WICKER.y, sAt(WICKER.y));
      var n = who === TULLY ? 'tully' : who === BRANN ? 'brann' : null;
      if (!n) return null;
      if (diggersAtFence(f) || f.onPyre) return above(n, FENCE_SPOTS[n].x, FENCE_SPOTS[n].y, sAt(FENCE_SPOTS[n].y));
      return above(n + '_sit', seven().x + SEATS[n], SEAT_Y() + F.PAINTED[n + '_sit'].drop * SEAT_S, SEAT_S);
    },
    exits: function () {
      return [
        {
          side: 'left', upper: true, label: 'Shed', to: 'shed', walk: { x: 185, y: 444 },
          blocked: function (s) {
            if (s.flags.beatDone) return 'The procedure has him now.';
            if (!s.flags.shedAllowed) return 'The Keeper\'s shed. Edgar has enough trespassing charges pending for one night.';
            return null;
          }
        },
        {
          side: 'left', label: 'Old graves', to: 'graves', walk: { x: 60, y: 500 },
          blocked: function (s) {
            if (s.flags.beatDone) return 'The procedure has him now.';
            if (s.flags.kneelWindow || s.flags.inCoffin) return 'Not now.';
            return null;
          }
        },
        {
          side: 'right', label: 'Fort road', to: 'burial', walk: { x: 930, y: 500 },
          // A dare with Dunmore: a warning, then 'counted' (js/scenes/connect.js; first draft).
          blocked: function (s) {
            if (s.flags.beatDone) return 'The procedure has him now.';
            if (s.flags.kneelWindow || s.flags.inCoffin || s.flags.onPyre) return 'Not now.';
            var first = s.flags.pyreLit
              ? [[DUN, 'Escort. The vigil holds until the fire is out. Your post is the fence.']]
              : [[null, 'Vigil holds until the fire is out, and the fire hasn\'t even been lit. The road back isn\'t going anywhere.'], [DUN, 'Escort. Standing order two. Your dead are this way.']];
            return F.Deaths.dare('road2', first,
              [[null, 'Edgar keeps walking. The fort lamps sit a mile ahead, warm in the dark.'], [DUN, 'Vigils, nine, two.'], [null, 'Behind him, a rifle bolt slides home.']],
              'counted');
          }
        }
      ];
    },

    hs: {
      pyre: {
        name: 'Pyre',
        at: { x: 400, y: 452 },
        look: 'Split pine, stacked square, oiled at all four corners. Six coffins rest on top like parcels for a post that only runs one way.',
        use: function (held) {
          var f = F.state.flags;
          if (held === 'knife') return 'Shaving curls off the pine would only help it catch faster.';
          if (held === 'lantern' && !f.pyreLit && !f.riteOver) return F.Deaths.lanternPyre(WICK, DUN);
          if (held) return false;
          // After the second kneel the pyre burns, and Edgar can still reach it.
          if (f.riteOver && f.pyreLit && !f.embers) return F.Deaths.reachPyre();
          return 'Edgar keeps his boots off the timber. He has a bad feeling he will be invited up later.';
        },
        take: 'Nothing comes back off a pyre. That is the point of a pyre.',
        voice: 'The voice does not light fires. It does other things, and they are worse.'
      },
      cart: {
        name: 'Cart',
        at: { x: 640, y: 480 },
        look: function (s) {
          return diggersOnCart(s.flags) ? 'Six coffins lighter now. Coffin seven still rides the bed, with two diggers and their supper parked on its lid.'
            : 'Coffin seven sits alone on the bed, waiting for dawn and the gate.';
        },
        take: 'Everything on that cart is signed for, down to the axle grease.'
      },
      coffin7: {
        name: 'Coffin seven',
        at: { x: 650, y: 480 },
        face: 'right',
        look: function (s) {
          return diggersOnCart(s.flags) ? 'Plain pine, better joined than the other six, as if the carpenter knew this one would make the return trip. Tully\'s supper is on the lid. So is Tully.'
            : 'Plain pine. Unnailed lid. Empty by order, heading back inside by footnote.';
        },
        use: function (held) {
          var f = F.state.flags;
          if (held === 'nail') {
            if (!f.riteOver) return 'Coffin seven is the box he needs them to trust. The sign belongs on another one.';
            if (!diggersOnCart(f)) return false;
            nailSeven();
            return true;
          }
          if (held === 'knife') {
            if (!f.riteOver) return false;
            F.lines([[WICK, 'Blade marks again, dear boy? I did say I would have a word.']]);
            addTry();
            return true;
          }
          if (held) return false;
          var line = diggersOnCart(f) ? 'Tully is sitting on it. Brann is sitting on Tully\'s coat, which is also on it. No vacancy.'
            : 'Edgar lifts the lid an inch. Four heads snap round. He drops it shut and gives the pine two brisk pats, inspecting the joinery. Nobody looks away.';
          // After the second kneel, climbing in while anyone watches costs a try.
          if (f.riteOver) { F.say(line); addTry(); return true; }
          return line;
        },
        take: 'Coffins require a countersignature. He has signed enough tonight.',
        voice: 'The voice needs something living to break. With luck, the only living thing in that box will be him.'
      },
      coffin6: {
        name: 'Coffin six',
        at: { x: 440, y: 450 },
        face: 'left',
        look: function (s) {
          if (s.flags.riteOver) return 'Coffin six is burning with the other five. Whatever marks it carried are going up with it.';
          if (s.flags.nailedSix) return 'A black nail juts from the pine, point first, as if it broke off from inside.';
          return s.flags.scratched ? 'Five raw furrows gouged down the pine, splintered upward as if clawed from inside.'
            : 'Coffin six. Smooth-planed pine. Somebody took pride in the joinery of a box meant to be ash by morning.';
        },
        use: function (held) {
          var f = F.state.flags;
          if (f.riteOver) {
            if (held === 'knife') { F.say('Coffin six is on fire. Edgar gets close enough to singe his sleeve, and no closer.'); addTry(); return true; }
            return held ? 'Coffin six is on fire. Nothing he carries improves that.' : false;
          }
          if (held === 'nail') {
            if (f.scratched || f.nailedSix) return 'One sign on coffin six is plenty.';
            // A real ghoul sign: the diggers go, and Wicker has no blade to blame.
            F.flag('nailedSix', true);
            F.remove('nail');
            var nailed = [[null, 'Edgar drives the ghoul\'s nail into the side of coffin six, point first, as if it broke off from inside.']];
            if (diggersOnCart(f)) nailed = nailed.concat(diggersFlee(true));
            F.lines(nailed);
            return true;
          }
          if (held !== 'knife') return false;
          if (F.flag('nailedSix')) return 'One sign on coffin six is plenty.';
          if (F.flag('scratched')) return 'Five furrows is plenty. Six would look like carpentry.';
          if (!F.has('catechism')) return 'No reason to carve up a dead man\'s box. Yet.';
          F.flag('scratched', true);
          var scratch = [[null, 'Edgar drags the blade down the grain five times from the head end, tearing splinters up like desperate nails. He wipes the sawdust off his thumb and does not look at the box.']];
          // The diggers see the marks at once. Rota, article six, sends them to the fence.
          if (diggersOnCart(F.state.flags)) scratch = scratch.concat(diggersFlee());
          F.lines(scratch);
          return true;
        },
        take: 'Spoken for.'
      },
      coffin4: {
        name: 'Coffin four',
        look: 'Coffin four sits crooked, its lid slid an inch off true. Inside is pitch dark, and company.'
      },
      trench: {
        name: 'Ash trench',
        at: { x: 372, y: 482 },
        face: 'left',
        look: 'Knee-deep, long, and grey at the far end. Tonight\'s ash goes straight on top of last night\'s. Nobody asks who lies at the bottom.',
        use: 'That is the final step, and he is trying to skip several.'
      },
      fence: {
        name: 'Fence',
        at: { x: 330, y: 448 },
        pageId: 'fence-form',
        page: { id: 'fence-form', text: 'A burial form has blown onto a fence nail and snagged there. Blank on the back, unnamed on the front. Edgar slips it free.' },
        look: 'Low post-and-rail fencing circling the field. Keeps nothing out. Keeps the boundaries legal.'
      },
      fortlamps: {
        name: 'The fort\'s lamps',
        at: { x: 560, y: 492 },
        face: 'right',
        look: 'Twelve lamps a mile west, burning to regulation. From this distance the fort looks almost warm. Its only free lie.'
      },
      horse: {
        name: 'Horse',
        at: { x: 870, y: 492 },
        look: 'The horse has made this run more times than anyone standing here. It faces away from the pyre and chews nothing.',
        use: function (held) { return held === 'knife' ? F.Deaths.knifeHorse() : false; },
        talk: 'Edgar asks how it manages. The horse does not break stride with its apathy.'
      },
      dunmore: {
        name: function () { return DUN; },
        at: { x: 625, y: 482 },
        face: 'left',
        look: 'Corporal Dunmore stands behind a folding lectern, ticking coffins off the manifest by lantern light. He carried the lectern a mile on purpose.',
        talk: function () { dunmoreTalk(); return true; },
        use: function (held) { return held === 'knife' ? F.Deaths.knifeVigil('Dunmore', DUN) : false; },
        voice: function () { startProcedure(DUN); return true; },
        procLook: 'The lectern stands alone. The manifest lies open on it, waiting for someone to finish the tally.'
      },
      wicker: {
        name: function () { return WICK; },
        at: { x: 452, y: 462 },
        face: 'right',
        look: 'Keeper Wicker. Thin as kindling in a soot-black cassock. He leans a hand\'s width from each lid, squinting at the wood grain like small print.',
        talk: function () { wickerTalk(); return true; },
        use: function (held) {
          if (held === 'knife') return F.Deaths.knifeWicker(WICK);
          if (held !== 'mirror') return false;
          if (diggersOnCart(F.state.flags)) {
            F.say('"The rite requires every soul kneeling, eyes to the earth," Wicker says gently, "and those two are chewing bread on a coffin. I won\'t pray over chewing." He hands the glass back.');
            return true;
          }
          startRite();
          return true;
        },
        voice: function () { startProcedure(WICK); return true; },
        procLook: 'Where the old man stood, his glass lies face down in the mud.'
      },
      tully: {
        name: 'Tully',
        at: function () { return diggersAtFence(F.state.flags) ? { x: 236, y: 446 } : { x: 670, y: 480 }; },
        face: function () { return diggersAtFence(F.state.flags) ? 'left' : 'right'; },
        look: 'Tully. Wide shoulders, uneasy eyes, and an iron ghoul charm on every finger, including two from rival parishes.',
        talk: function () { diggersTalk(); return true; },
        use: function (held) {
          return diggerUse(held, TULLY);
        },
        voice: function () { startProcedure(TULLY); return true; }
      },
      brann: {
        name: 'Brann',
        at: function () { return diggersAtFence(F.state.flags) ? { x: 262, y: 446 } : { x: 716, y: 480 }; },
        face: function () { return diggersAtFence(F.state.flags) ? 'left' : 'right'; },
        look: 'Brann. Small, sharp, a stub of pencil tucked behind each ear. Reads the back of every form before he touches the front.',
        talk: function () { diggersTalk(); return true; },
        use: function (held) {
          return diggerUse(held, BRANN);
        },
        voice: function () { startProcedure(BRANN); return true; }
      }
    }
  });

  // The inside of coffin seven: dark, with a line of light at the lid's edge. Edgar is not drawn.
  F.scene('coffin', {
    name: 'Inside coffin seven',
    bg: 'assets/bg/coffin.svg',
    noEdgar: true,
    svg: function () { return F.art.open() + '</svg>'; },
    walk: { x1: 480, x2: 480, y1: 500, y2: 500, s1: 1, s2: 1 },
    entry: function () { return { x: 480, y: 500, face: 'right' }; },
    speakerAnchor: function () { return null; },
    exits: function () { return []; },
    hs: {}
  });

})();
