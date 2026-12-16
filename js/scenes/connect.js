/* The Fort: connected areas (December 14). Nathan's design calls:
   - Beat 1: the road runs from the gate (lower left) to the burial ground. Tully and Brann
     are stacking the pyre, and Wicker works in his shed. Once Edgar is the sentry, leaving
     the gate is a dare: a warning, then 'absent'. (The exit itself lives in js/scenes/gate.js.)
   - Beat 2: the Fort road from the burial ground is a dare with Dunmore: 'counted'
     (js/scenes/burial.js).
   - Beat 3: the pen gate is a dare with the pen guard: 'discharged' (js/scenes/beat3.js).
   - Under the shed's trap door: the ossuary, which runs on further than the shed, the moor or
     anything else allows. Beat 2 only, with Edgar alone in the shed. The dark at the end of
     the shelves is a dare: 'shelved'.

   Scenes here: 'road1' (the road at night, Beat 1), 'burial1' (the burial ground before the
   cart, Beat 1) and 'ossuary'. js/scenes/shed.js draws Wicker in his shed in Beat 1.

   Art: road_night_bg.jpg, treeline_bg.jpg and _fg.webp, ossuary_bg.jpg and npc/wolf.webp
   (sources in art_sources/b1). Lines: Nathan's rewrite of December 14 (90_script_connect.txt). */
(function () {
  'use strict';

  var F = window.Fort;
  function A() { return F.art; }

  var TULLY = 'Tully';
  var BRANN = 'Brann';

  // ---------- Endings ----------

  function defineEndings() {
    var D = F.Deaths;
    if (!D || !D.define) return;
    D.define('absent', {
      title: 'Shot, as absent',
      body: 'The parapet reads standing order one the short way. At dawn, Sergeant Pike logs it in the gate book in three crisp lines: sentry absent from post; post found vacant; vacancy filled. He underlines "filled."',
      button: 'Return to the gate'
    });
    D.define('counted', {
      title: 'Counted, as the dead',
      body: function () {
        return F.flag('pyreLit')
          ? 'Dunmore recites the vigil article aloud, rests his rifle on the lectern, and fires once. Then he walks out to the road, checks the body against the manifest, and adds a neat line in ink: escort, abandoned vigil, burned with it. The fire takes one more.'
          : 'Dunmore recites Vigils nine, two aloud, braces his rifle on the lectern, and makes the verse true. "The escort is counted with the dead until the pyre is lit." The pyre is not lit yet. The manifest finally balances at seven.';
      },
      button: 'Return to before the road'
    });
    D.define('discharged', {
      title: 'Discharged, without leave',
      body: 'The guard fires once from the hip without taking the pencil out of his mouth. Wren steps to the tent flap, eyes the body across the gateway, and updates the wound log: "Quarantine complete."',
      button: 'Return to the pen'
    });
    D.define('taken', {
      title: 'Taken, as stray',
      body: 'At dawn the ghoul patrol finds one trail of army boots heading into the pines and a four-footed trail following it in. Nothing comes back out. Sergeant Pike logs the missing boots as desertion, which saves everyone a second form.',
      button: 'Return to the edge of the trees'
    });
    D.define('seen', {
      title: 'Seen, by lamplight',
      body: 'At morning, Keeper Wicker finds the trap door standing open and a sentry\'s lantern set upright at the foot of the ladder, still burning, its glass licked spotless. He blows the wick out, climbs back up, and drives four nails through the boards. In his burning ledger he writes one line, thinks better of it, and strikes it through.',
      button: 'Return to the ladder'
    });
    D.define('shelved', {
      title: 'Shelved, as unknown',
      body: 'At morning, Keeper Wicker finds his trap door standing open and his lantern gone. He climbs down as far as he ever climbs down, and finds one fresh box resting on the nearest shelf. He labels it in his tiny hand, just like the last one he could not explain: "unknown, very polite."',
      button: 'Return to the ladder'
    });
  }

  // ---------- Beat 1: the road at night ----------

  // The road painting (by night): the road runs across the bottom and curves up to the gate
  // at the right; the way post stands at the left; a footpath leaves at x 270.
  var ROAD_WALK = { x1: 30, x2: 940, y1: 376, y2: 525, s1: 1.0, s2: 1.35 };
  ROAD_WALK.clamp = function (x, y) {
    if (x > 820) return { x: x, y: Math.min(y, 440) };
    return { x: x, y: y };
  };

  function roadSvg() {
    var art = A();
    var out = art.open();
    out += art.area('wall', 'M0 190 L300 160 L830 130 L880 128 L880 270 L0 285 Z');
    out += art.rect('gate', 880, 175, 80, 92);
    out += art.rect('sign', 58, 150, 145, 225);
    out += art.area('footpath', 'M238 382 L306 382 L312 268 L284 268 Z');
    return out + '</svg>';
  }

  F.scene('road1', {
    name: 'The road at night',
    bg: 'assets/painted/road_night_bg.jpg',
    svg: roadSvg,
    walk: ROAD_WALK,
    lights: function () { return []; },
    entry: function (from) {
      if (from === 'burial1') return { x: 60, y: 480, face: 'right' };
      if (from === 'treeline') return { x: 60, y: 420, face: 'right' };
      return { x: 900, y: 420, face: 'left' };
    },
    onEnter: function (s) {
      if (s.flags.seenRoad1) return;
      s.flags.seenRoad1 = true;
      F.say('The road runs east from the gate, under the wall lamps and out across the moor. A mile on, one lit window marks the Keeper\'s shed.');
    },
    exits: function () {
      return [
        { side: 'right', upper: true, label: 'The gate', to: 'gate', walk: { x: 935, y: 385 } },
        { side: 'left', upper: true, label: 'Treeline', to: 'treeline', walk: { x: 40, y: 420 } },
        { side: 'left', label: 'Burial ground', to: 'burial1', walk: { x: 40, y: 500 } }
      ];
    },
    hs: {
      wall: {
        name: 'The fort wall',
        at: { x: 560, y: 400 },
        face: 'right',
        look: 'The fort wall, its lamps burning in a steady line toward the gate. From out here, the place looks finished. From inside, Edgar remembers, the work never stops.'
      },
      gate: {
        name: 'The gate',
        at: { x: 900, y: 390 },
        face: 'right',
        look: 'Gate lamps, small at the end of the road. The way back.'
      },
      sign: {
        name: 'Way post',
        at: { x: 150, y: 420 },
        face: 'left',
        look: 'A leaning post with one arm pointing east to the burial ground. Whatever the other arm named left with it.'
      },
      footpath: {
        name: 'Footpath',
        at: { x: 272, y: 380 },
        face: 'right',
        look: 'A worn track across the stubble to the dry ditch under the east wall. Not tonight. Tonight he walks through the front gate in a dead man\'s coat.',
        use: function (held) { return held ? false : 'Not tonight. The ditch will still be there tomorrow. The ditch is always there.'; }
      }
    }
  });

  // ---------- Beat 1: the treeline ----------

  // The pines near the gate, where Edgar came out of the dark tonight. A shadow-bound wolf
  // has followed him this far. Going into the trees is a dare: 'taken'.
  var T_WALK = { x1: 230, x2: 935, y1: 400, y2: 532, s1: 0.95, s2: 1.3 };
  var EYES = { x: 182, y: 318 };   // the wolf's eyes (the left one), under the boughs at the track's mouth
  // The wolf (assets/npc/wolf.webp, from a 1536 x 1024 sheet): its eyes' midpoint and its feet
  // in sheet pixels. WOLF_K: scene units per sheet pixel, so the eyes sit knee-high.
  var WOLF = { w: 1536, h: 1024, eyeX: 1331, eyeY: 598, k: 0.193 };

  function treelineSvg(s) {
    var art = A();
    var out = art.open();
    out += art.rect('pines', 0, 0, 640, 370);
    out += art.rect('fort', 640, 268, 320, 54);
    out += art.area('path', 'M196 372 L282 372 L340 424 L226 432 Z');
    out += art.rect('tracks', 300, 432, 230, 58);
    // The wolf: faint, behind its two amber eyes, in the dark under the boughs. After the
    // first try it is a step nearer and plainer.
    if (s.flags.wolfSeen) {
      var near = !!s.flags.dare_wolf;
      var k = WOLF.k * (near ? 1.08 : 1);
      var x = EYES.x + (near ? 34 : 0), y = EYES.y + (near ? 10 : 0), gap = 16 * (near ? 1.08 : 1);
      var wx = x + gap / 2 - WOLF.eyeX * k, wy = y - WOLF.eyeY * k;
      out += '<g data-hs="wolf" data-key="wolf-eyes"><rect x="' + (x - 50) + '" y="' + (y - 30) + '" width="' + (gap + 100) + '" height="70" fill="transparent"/>' +
        '<g pointer-events="none"><image href="assets/npc/wolf.webp" x="' + wx.toFixed(1) + '" y="' + wy.toFixed(1) + '" width="' + (WOLF.w * k).toFixed(1) + '" height="' + (WOLF.h * k).toFixed(1) + '" opacity="' + (near ? 0.7 : 0.45) + '"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="8" fill="#ffb040" opacity="0.25"/><circle cx="' + (x + gap) + '" cy="' + y + '" r="8" fill="#ffb040" opacity="0.25"/>' +
        '<ellipse cx="' + x + '" cy="' + y + '" rx="2.8" ry="1.9" fill="#ffd27a"><animate attributeName="opacity" values="1;1;0;1;1" keyTimes="0;0.9;0.93;0.96;1" dur="5s" repeatCount="indefinite"/></ellipse>' +
        '<ellipse cx="' + (x + gap) + '" cy="' + y + '" rx="2.8" ry="1.9" fill="#ffd27a"><animate attributeName="opacity" values="1;1;0;1;1" keyTimes="0;0.9;0.93;0.96;1" dur="5s" repeatCount="indefinite"/></ellipse></g></g>';
    }
    return out + '</svg>';
  }

  function intoTrees() {
    return F.Deaths.dare('wolf',
      [[null, 'Edgar takes one step toward the dark under the boughs. The two amber eyes glide one step closer, and something deep beneath the trees begins to rumble.'], [null, 'He steps back into the moonlight. The eyes halt right at the edge of the light.']],
      [[null, 'Edgar decides a wolf is only a wolf and steps under the trees.'], [null, 'It is not only a wolf.']],
      'taken', { x: 270, y: 410, face: 'left' });
  }

  F.scene('treeline', {
    name: 'The treeline',
    bg: 'assets/painted/treeline_bg.jpg',
    fg: 'assets/painted/treeline_fg.webp',
    svg: treelineSvg,
    walk: T_WALK,
    lights: function () { return []; },
    entry: function () { return { x: 900, y: 480, face: 'left' }; },
    onEnter: function (s) {
      if (s.flags.wolfSeen) return;
      F.ui.busy = true;
      F.lines([
        [null, 'A short walk from the gate, the moor ends at a wall of black pines. A narrow track cuts between the trunks. An hour ago, Edgar walked out of it.'],
        [null, 'Beneath the lowest boughs, two amber points open, a hand\'s width apart, knee-high in the dark.', function () { F.flag('wolfSeen', true); F.render(); }],
        [null, 'They do not blink. Then they do.']
      ]);
      F.whenQuiet(function () { F.ui.busy = false; F.render(); });
    },
    exits: function () {
      return [{ side: 'right', label: 'The road', to: 'road1', walk: { x: 935, y: 480 } }];
    },
    hs: {
      wolf: {
        name: 'Amber eyes',
        at: { x: 300, y: 420 },
        face: 'left',
        look: 'A wolf, if the dark ever learned to wear a wolf\'s shape. Shadow-bound, the veterans call them: not a beast hiding in shadow, but shadow shaped into teeth. It trailed him out of the timber and stopped right where the moonlight begins.',
        talk: 'Edgar murmurs something low and steady, testing it like a stray hound. The amber eyes do not blink. Not a hound.',
        use: function (held) {
          if (held === 'lantern') return 'The amber points pull back one pace from the lantern glow. One pace, no more. It knows how far light reaches.';
          if (held === 'knife') return intoTrees();
          return false;
        },
        voice: 'Not on that. Whatever made the wolf, the voice comes out of the same dark. Speaking would only call it closer.'
      },
      pines: {
        name: 'The pines',
        at: { x: 300, y: 420 },
        face: 'left',
        look: 'Black pines packed tight as a wall. Nothing back in the pines has improved since he left it.',
        use: function (held) { return held ? false : intoTrees(); }
      },
      path: {
        name: 'Path into the pines',
        at: { x: 280, y: 415 },
        face: 'left',
        look: 'The track he walked out on an hour ago. Narrower from this side.',
        use: function (held) { return held ? false : intoTrees(); }
      },
      tracks: {
        name: 'Tracks',
        at: { x: 420, y: 470 },
        look: function (s) {
          return 'His own boot prints coming out of the timber. Inside every sole sits a second print, four-footed, matching his stride until the moonlight hits the grass. There they stop.';
        }
      },
      fort: {
        name: 'The gate',
        at: { x: 900, y: 470 },
        face: 'right',
        look: 'Gate lamps, small and steady across the moor. Eyes at his back, a garrison waiting to hang him ahead. He has never felt warmer toward a lamp post.'
      }
    }
  });

  // ---------- Beat 1: the burial ground, before the cart ----------

  var B_WALK = { x1: 40, x2: 930, y1: 442, y2: 528, s1: 0.84, s2: 1.10 };
  function bS(y) { return B_WALK.s1 + (y - B_WALK.y1) * (B_WALK.s2 - B_WALK.s1) / (B_WALK.y2 - B_WALK.y1); }
  var TULLY_AT = { x: 330, y: 452 };   // left end of the pyre, stacking
  var BRANN_AT = { x: 610, y: 450 };   // right end of the pyre, counting

  function burial1Svg() {
    var art = A();
    var out = art.open();
    out += art.area('pyre', 'M272 440 L282 362 L365 340 L563 343 L572 410 L500 442 Z');
    out += art.rect('shed', 0, 160, 230, 290);
    out += art.sprite('tully', TULLY_AT.x, TULLY_AT.y, { hs: 'tully', scale: bS(TULLY_AT.y), who: TULLY, key: 'b1-tully' });
    out += art.sprite('brann', BRANN_AT.x, BRANN_AT.y, { hs: 'brann', scale: bS(BRANN_AT.y), who: BRANN, key: 'b1-brann', flip: true });
    return out + '</svg>';
  }

  function tullyTalk() {
    var f = F.state.flags;
    if (!f.metTully1) {
      f.metTully1 = true;
      F.lines([
        [TULLY, 'You\'re not the cart.'],
        ['Edgar', 'Private Morrow. Vinson\'s company.'],
        [TULLY, 'Vinson\'s lot are still on the road. Cart goes up to the gate for its signature first, then rolls down to us. Nobody burns till the ink\'s dry. Nothing dead out here yet but the usual.']
      ]);
      return;
    }
    F.say('Pyre holds eight, Keeper says. Stacked for eight. If nine show up, somebody shares.', TULLY);
  }

  function brannTalk() {
    var f = F.state.flags;
    if (!f.metBrann1) {
      f.metBrann1 = true;
      F.lines([
        [BRANN, 'Seventeen logs to a course, four courses, Rota article three. You\'re standing on number eighteen.'],
        [null, 'Edgar steps off the log.'],
        [BRANN, 'Much obliged.']
      ]);
      return;
    }
    F.say('Want the verse, try the gate. I don\'t hand out verses to strangers. Barely say them for the Keeper.', BRANN);
  }

  F.scene('burial1', {
    name: 'The burial ground',
    bg: 'assets/painted/burial_bg.jpg',
    fg: 'assets/painted/burial_fg.webp',
    svg: burial1Svg,
    walk: B_WALK,
    lights: function () { return [{ x: 48, y: 222, r: 160 }]; },
    entry: function (from) {
      if (from === 'shed') return { x: 185, y: 450, face: 'right' };
      return { x: 900, y: 490, face: 'left' };
    },
    speakerAnchor: function (who) {
      if (who === TULLY) return { x: TULLY_AT.x, y: TULLY_AT.y - 165 * bS(TULLY_AT.y) };
      if (who === BRANN) return { x: BRANN_AT.x, y: BRANN_AT.y - 150 * bS(BRANN_AT.y) };
      return null;
    },
    onEnter: function (s) {
      if (s.flags.seenBurial1) return;
      s.flags.seenBurial1 = true;
      F.lines([
        [null, 'The road ends at a fenced square of frozen turf. A pine pyre stands half stacked, and one warm window glows in the Keeper\'s shed.'],
        [null, 'Two diggers in shirtsleeves lay the upper courses: a broad man wearing rings on every finger, and a smaller one counting under his breath.']
      ]);
    },
    exits: function () {
      return [
        { side: 'left', upper: true, label: 'Shed', to: 'shed', walk: { x: 185, y: 444 } },
        {
          side: 'left', label: 'Old graves', to: 'burial1', walk: { x: 60, y: 500 },
          blocked: function () { return 'Tully steps across his path without looking up from the wood. "Not the old graves. Not at night." Edgar takes the hint.'; }
        },
        { side: 'right', label: 'Fort road', to: 'road1', walk: { x: 930, y: 500 } }
      ];
    },
    hs: {
      tully: {
        name: 'Tully',
        at: { x: 400, y: 470 },
        face: 'left',
        look: 'A heavy-shouldered digger with nine iron rings, stacking split pine as if each log owed him money.',
        talk: function () { tullyTalk(); return true; },
        use: function (held) {
          if (held === 'knife') return F.Deaths.knifeVigil(TULLY, BRANN);
          return false;
        },
        voice: 'Not on a man stacking firewood. Too close to the fort, too early in the night.'
      },
      brann: {
        name: 'Brann',
        at: { x: 560, y: 470 },
        face: 'right',
        look: 'A small, sharp digger with a pencil behind each ear, counting logs under his breath and arguing with his own tally.',
        talk: function () { brannTalk(); return true; },
        use: function (held) {
          if (held === 'knife') return F.Deaths.knifeVigil(BRANN, TULLY);
          return false;
        },
        voice: 'He is only counting logs. Not worth what the voice takes.'
      },
      pyre: {
        name: 'Pyre',
        at: { x: 470, y: 470 },
        look: 'Split pine laid square and level, waiting for the cart. Somebody out here takes pride in the stack.',
        use: function (held) { return held ? false : 'Brann clears his throat before Edgar\'s fingers even reach the bark.'; }
      },
      shed: {
        name: 'Keeper\'s shed',
        at: { x: 185, y: 450 },
        face: 'left',
        look: 'Timber walls, a stovepipe, and one lit pane. Someone inside is writing; the shadow against the glass keeps dipping its pen.'
      }
    }
  });

  // ---------- Under the trap door: the ossuary ----------

  var O_WALK = { x1: 290, x2: 860, y1: 430, y2: 530, s1: 1.0, s2: 1.3 };

  function ossuarySvg() {
    var art = A();
    var out = art.open();
    out += art.area('shelvesL', 'M0 40 L520 200 L520 380 L0 520 Z');
    out += art.area('shelvesR', 'M960 0 L700 200 L700 390 L960 540 Z');
    out += art.area('dark', 'M525 190 L695 190 L700 385 L520 385 Z');
    out += art.rect('ladder', 40, 0, 190, 505);
    out += art.rect('label', 288, 262, 96, 60);
    out += lanternReveal();
    return out + '</svg>';
  }

  // The sentry's lantern, raised in the ossuary: the light runs down the aisle further than
  // it should and finds something folded on the far shelves, which turns toward it. A dare:
  // 'seen'. While the lines play, the flag lanternUp shows the light and the thing.
  // The thing: assets/props/ossuary_thing.webp ("Under the shed: the thing on the shelves" in
  // the art doc). ready: false draws a stand-in shape instead.
  var THING = { x: 588, y: 360, w: 30, aspect: 1.378, ready: true };   // crouched on the aisle floor, far down where the lantern light gives out (December 15)
  function lanternReveal() {
    var f = F.state.flags;
    if (!f.lanternUp) return '';
    var out = '<g pointer-events="none" data-key="lanternup" data-enter="fade:600" data-exit="fade:500">' +
      '<defs><radialGradient id="aisleglow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#f2c46b" stop-opacity="0.32"/><stop offset="1" stop-color="#f2c46b" stop-opacity="0"/></radialGradient></defs>' +
      '<ellipse cx="' + THING.x + '" cy="' + (THING.y - 10) + '" rx="150" ry="110" fill="url(#aisleglow)"/>';
    if (THING.ready) {
      // A contact shadow sets it on the floor.
      out += '<ellipse cx="' + THING.x + '" cy="' + THING.y + '" rx="' + (THING.w * 0.5).toFixed(1) + '" ry="2.4" fill="#000" opacity="0.5"/>';
      out += '<image href="assets/props/ossuary_thing.webp" x="' + (THING.x - THING.w / 2) + '" y="' + (THING.y - THING.w * THING.aspect).toFixed(1) + '" width="' + THING.w + '" height="' + (THING.w * THING.aspect).toFixed(1) + '"/>';
    } else {
      // Stand-in: a long, folded shape on the top shelf, its pale face turned to the light.
      out += '<path d="M' + (THING.x - 30) + ' ' + THING.y + ' Q' + (THING.x - 18) + ' ' + (THING.y - 70) + ' ' + (THING.x + 4) + ' ' + (THING.y - 84) +
        ' Q' + (THING.x + 22) + ' ' + (THING.y - 60) + ' ' + (THING.x + 30) + ' ' + THING.y + ' Z" fill="#0b0a09" opacity="0.92"/>' +
        '<ellipse cx="' + (THING.x + 4) + '" cy="' + (THING.y - 76) + '" rx="7" ry="9" fill="#c9c2b0" opacity="0.85"/>' +
        '<circle cx="' + (THING.x + 1) + '" cy="' + (THING.y - 78) + '" r="1.3" fill="#111"/><circle cx="' + (THING.x + 7) + '" cy="' + (THING.y - 78) + '" r="1.3" fill="#111"/>';
    }
    return out + '</g>';
  }
  function raiseLantern() {
    function up(on) { return function () { F.flag('lanternUp', on); F.render(); }; }
    return F.Deaths.dare('ossuary-lantern',
      [[null, 'Edgar lifts the sentry\'s lantern high. The beam reaches down the aisle farther than oil light should carry, box after box, until it catches the far end of the aisle.', up(true)],
       [null, 'Something long is folded on the floor between the shelves like a coat dropped in a heap. It unfolds, joint by joint. A pale face turns toward the glass, slow and attentive.'],
       [null, 'Edgar drops his arm. The dark snaps back over the far shelves. Nothing down there settles back down.', up(false)]],
      [[null, 'Edgar lifts the lantern a second time, just to be certain.', up(true)],
       [null, 'He is certain. It is already halfway down the aisle.']],
      'seen');
  }

  F.scene('ossuary', {
    name: 'The ossuary',
    bg: 'assets/painted/ossuary_bg.jpg',
    svg: ossuarySvg,
    walk: O_WALK,
    // The lamplight from the shed above, down the ladder. After a fall through the floor
    // (the shed Procedure's escape), the trap door is shut and he has no lantern: dark.
    lights: function () { return F.state.flags.fellIn ? [] : [{ x: 240, y: 435, r: 320 }]; },
    entry: function () { return { x: 300, y: 500, face: 'right' }; },
    onEnter: function (s) {
      if (s.flags.seenOssuary) return;
      s.flags.seenOssuary = true;
      F.lines([
        [null, 'Nine rungs down, the ladder meets packed earth. The cellar ought to be the size of the shed above it.'],
        [null, 'It is not. Two straight walls of shelving run away from the ladder, past the footprint of the shed, past the burial fence, on into a dark the lantern cannot reach.']
      ]);
    },
    exits: function () {
      return [{ side: 'left', upper: true, label: 'Up the ladder', to: 'shed', walk: { x: 295, y: 480 } }];
    },
    hs: {
      ladder: {
        name: 'Ladder',
        at: { x: 295, y: 480 },
        face: 'left',
        look: 'Nine rungs back to the shed. He counted them coming down. He counts them again now, making sure there are still nine.'
      },
      shelvesL: {
        name: 'Shelves',
        at: { x: 360, y: 460 },
        face: 'left',
        look: 'Bone boxes, every one labelled in Wicker\'s tiny hand. Near the ladder, this winter\'s dates. Ten paces in, dates older than the fort. Further down, the handwriting never changes.',
        take: 'His hand stops an inch short. Every box down here is somebody. He already carries enough of those.'
      },
      shelvesR: {
        name: 'Shelves',
        at: { x: 760, y: 460 },
        face: 'right',
        look: 'The shelves run dead straight, shrinking into the black until the boxes look the size of teeth. The line does not curve. The moor above would have to.',
        use: function (held) { return held === 'lantern' ? raiseLantern() : false; }
      },
      label: {
        name: 'A fresh label',
        at: { x: 340, y: 450 },
        face: 'left',
        look: 'One box at eye level, lid ajar, fresh paper glued to the wood. The ink is still wet: "Rayman, E." Tomorrow\'s date.',
        take: 'He leaves it alone. Touching it feels like signing for it.'
      },
      dark: {
        name: 'The dark',
        // With the lantern, he raises it from beside the shelves, so the light has the aisle.
        at: function () { return F.ui.held === 'lantern' ? { x: 430, y: 485 } : { x: 600, y: 440 }; },
        face: 'right',
        look: function () {
          if (F.state.flags['dare_ossuary-lantern']) return 'Where the shelves converge, the lamplight gives up. Something down that aisle is awake now, and it does not need oil to see.';
          return 'Where the shelves converge, the lamplight gives up. Something inside that black holds completely still, listening.';
        },
        use: function (held) {
          if (held === 'lantern') return raiseLantern();
          if (held) return false;
          return F.Deaths.dare('ossuary-dark',
            [[null, 'Edgar takes three paces toward the dark. The lamplight refuses to follow him. He takes three paces back, and the glow returns, waiting.']],
            [[null, 'Edgar walks past the edge of the light, counting boxes as he goes so he can find the ladder back.'], [null, 'At two hundred, the numbers on the boxes begin counting with him.']],
            'shelved');
        },
        voice: 'Edgar opens his mouth, and the dark speaks first, in his own voice, half a breath early. He clamps his jaw shut.'
      }
    }
  });

  document.addEventListener('DOMContentLoaded', defineEndings);
  if (F.Deaths) defineEndings();
})();
