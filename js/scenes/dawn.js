/* The Fort: the dawn branch. Beat 2 ends at the fence when Edgar stands the vigil out (by
   choice, or after three wrong tries). Then the walk back is played, on two screens:

   1. The road at dawn. The cart rolls ahead to the gate. Edgar can follow it, or leave the
      road and run for the east wall. The run goes round the wall (Beat 3C, run 'road'), and
      Dunmore writes him into the ledger as a deserter. In Beat 3C, going back along the lamp
      line means meeting Dunmore and his rifle.
   2. The gate at dawn. Edgar is the sentry again. Examiner Wren comes out to set up his tent,
      and will not examine a sentry on duty. Edgar has three tries to argue that he is not the
      sentry. The right argument (standing order two: he left his post to escort the dead,
      and nobody has relieved him of the escort) sends him to Beat 3 with one test fewer: the
      vigil roll is the witness for his wound. Three wrong arguments, and Wren goes off to his
      tent: Beat 3B, the gate by day (not built yet).

   Design: "The Fort: Beat 3 (draft)", The dawn branch and Beat 3B. All lines are stand-ins
   until the dialogue pass.

   Art: assets/painted/road_bg.jpg (art_sources/b2/road_bg.png) and gate_day_bg.jpg, the gate
   by day, which Beat 3B will use too. */
(function () {
  'use strict';

  var F = window.Fort;
  var A = function () { return F.art; };

  var DUN = 'Corporal Dunmore';
  var WREN = 'Wren';

  // ---------- Endings ----------

  function defineEndings() {
    F.Deaths.define('sighted', {
      title: 'Shot, as sighted',
      body: 'Ghoul alert, Harrow road, first light: a figure in the mist calling a soldier by name, the exact trick the risen use. Three rifles answer. The smallest man fires last, reaches the road first, and stands looking down at Private Morrow for a long time before the corporal opens his book.',
      button: 'Return to the road'
    });
    F.Deaths.define('deserted', {
      title: 'Shot, as deserted',
      body: 'Dunmore handles it properly: rifle braced, after reading the relevant article aloud. Then he enters the escort on the manifest as "returned to the dead", which squares the tally neatly. Coffin seven enters stores empty, as issued.',
      button: 'Return to before the lamp line'
    });
  }

  // ---------- The road ----------

  // The painted road (assets/painted/road_bg.jpg): the road runs across the bottom of the
  // picture and curves up to the gate at the right. A footpath leaves it at x 270 and runs
  // across the stubble to the ditch at the foot of the wall. The way post stands at the left.
  var ROAD_WALK = { x1: 30, x2: 940, y1: 376, y2: 525, s1: 1.0, s2: 1.35 };
  var PATH_MOUTH = { x: 272, y: 380 };
  var PATH_END = { x: 300, y: 292 };
  // Behind the road the ground falls away fast. The patrol along the wall foot (y 312) is drawn
  // at 0.42, so up the footpath Edgar shrinks to meet that size, not the road's own slope
  // (December 15: he looked twice the patrol's size at the end of the path).
  ROAD_WALK.far = function (y) { return Math.max(0.15, 0.42 + (y - 312) * (1.0 - 0.42) / (376 - 312)); };
  // Grass and rocks fill the bottom-right corner, so the ground there ends higher up.
  ROAD_WALK.clamp = function (x, y) {
    if (x > 820) return { x: x, y: Math.min(y, 440) };
    return { x: x, y: y };
  };

  // The dawn ghoul patrol: three soldiers far off along the foot of the wall, walking towards
  // the gate. Hobb walks at the back (Pike put him on the patrol in Beat 1). They come in a
  // moment after Edgar reaches the road, then halt short of the gate and stand listening, so the
  // player has time to watch them or call out (December 15: crossing in one pass was too fast).
  // They stay until Edgar leaves the road. Calling out to them is a dare: 'sighted'
  // (Nathan's text, December 15). The halt line is Nathan's text, December 15.
  var PATROL = [{ n: 'soldier_old', dx: 0 }, { n: 'soldier_young', dx: -42 }, { n: 'hobb', dx: -84 }];
  var PATROL_Y = 312, PATROL_S = 0.42, PATROL_FROM = -40, PATROL_TO = 720;
  function patrolMs() {
    return F.Layers.pathMs([{ x: PATROL_FROM, y: PATROL_Y, s: PATROL_S }, { x: PATROL_TO, y: PATROL_Y, s: PATROL_S }]);
  }
  function patrolSvg(s) {
    if (!s.flags.patrolStart || s.flags.patrolPassed) return '';
    var art = A(), out = postOverPatrol();
    // A band along their line takes the clicks, so the player need not chase moving figures.
    out += '<rect data-hs="patrol" x="0" y="' + (PATROL_Y - 72) + '" width="880" height="80" fill="transparent"/>';
    PATROL.forEach(function (p) {
      var a = PATROL_FROM + p.dx, b = PATROL_TO + p.dx, sc = PATROL_S.toFixed(3);
      out += art.sprite(p.n, b, PATROL_Y, { hs: 'patrol', scale: PATROL_S, who: 'The patrol', key: 'patrol-' + p.n, shadow: false,
        enter: 'path:' + a + '/' + PATROL_Y + '/' + sc + ',' + b + '/' + PATROL_Y + '/' + sc, exit: 'fade:1500' });
    });
    return out;
  }
  // The patrol starts once the road's first lines are done.
  function startPatrol() {
    F.whenQuiet(function () { setTimeout(function () {
      if (!F.state || F.state.scene !== 'road' || F.state.flags.patrolStart) return;
      F.flag('patrolStart', true);
      F.render();
      setTimeout(function () {
        if (!F.state || F.state.scene !== 'road' || F.state.flags.patrolHalted) return;
        F.flag('patrolHalted', true);
        F.whenQuiet(function () {
          if (F.state.scene === 'road') F.say('Short of the gate, the patrol halts. The lead soldier raises a gloved hand, and all three freeze, heads tilted toward the mist.');
        });
      }, patrolMs() + 200);
    }, 1500); });
  }

  // The way post stands in front of the patrol's line: its pole, cut from the painting by a
  // clip path, is drawn again over the walkers.
  var POST_POLE = '92,214 121,214 103,342 71,342';
  function postOverPatrol() {
    return '<g pointer-events="none" data-depth="' + (PATROL_Y + 40) + '"><defs><clipPath id="postpole"><polygon points="' + POST_POLE + '"/></clipPath></defs>' +
      '<image href="assets/painted/road_bg.jpg" x="0" y="0" width="960" height="540" preserveAspectRatio="none" clip-path="url(#postpole)"/></g>';
  }

  function roadSvg(s) {
    var art = A();
    var out = art.open();
    out += art.area('wall', 'M0 190 L300 160 L830 130 L880 128 L880 270 L0 285 Z');
    out += art.rect('gate', 880, 175, 80, 92);
    out += art.rect('sign', 58, 150, 145, 225);
    out += art.area('footpath', 'M238 382 L306 382 L312 268 L284 268 Z');
    out += patrolSvg(s);   // last, so its band takes clicks over the wall and the post
    return out + '</svg>';
  }

  // The run for the wall: Dunmore sees it, and writes it down. Then round the wall: Beat 3C.
  function runForWall() {
    F.ui.busy = true;
    // He goes up the footpath, off the road, and out of the picture's walking ground.
    F.Actor.walkTo(PATH_END.x, PATH_END.y, null, null, true);
    F.lines([
      [null, 'Edgar steps off the road onto the frozen stubble, and runs.'],
      [DUN, 'Escort.'],
      [null, 'Dunmore says it once, flat and final. He does not shout after him. He opens his book and writes.'],
      [null, 'The east wall looms out of the grey, a dry ditch cutting along its foot. Edgar drops into it at full tilt.']
    ]);
    F.whenQuiet(function () {
      F.ui.busy = false;
      F.addLedger('Harrow road, dawn. Escort Pte. Morrow abandoned the cart without leave and fled toward the east wall. Deserter under the Ordinance: shoot on sight. Signed, Cpl. Dunmore.');
      F.startBeat3C(F.state, 'road');
    });
  }

  F.scene('road', {
    name: 'The road at dawn',
    bg: 'assets/painted/road_bg.jpg',
    svg: roadSvg,
    walk: ROAD_WALK,
    lights: function () { return []; },
    entry: function () { return { x: 60, y: 470, face: 'right' }; },
    speakerAnchor: function (who) {
      if (who === DUN) return { x: 860, y: 270 };
      return null;
    },
    onEnter: function (s) {
      // Back on the road later: the patrol has gone on to the gate.
      if (s.flags.patrolStart) s.flags.patrolPassed = true;
      if (!s.flags.patrolStart) startPatrol();
      if (s.flags.seenRoad) return;
      s.flags.seenRoad = true;
      F.lines([
        [null, 'The road west runs straight across the moor. The cart already leads by a hundred yards: Dunmore at the bridle, Tully and Brann behind the tailboard, coffin seven lashed tight. Nobody looks back. Nobody has ever had to.'],
        [null, 'Across the stubble rises the fort\'s east wall, with a dry ditch running along its foot. The stores lie under that wall, along with everything Edgar came back for.'],
        [DUN, 'Escort. Keep up.']
      ]);
    },
    exits: function () {
      return [
        { side: 'right', label: 'Follow the cart', to: 'gatedawn', upper: true, walk: { x: 935, y: 385 } },
        { side: 'left', label: 'Run for the east wall', upper: true, walk: PATH_MOUTH, run: runForWall }
      ];
    },
    hs: {
      patrol: {
        name: 'The ghoul patrol',
        // Edgar stays where he is: he watches, or calls across the stubble, from the road.
        at: function () { return null; },
        look: 'Three soldiers in gas masks, rifles low, tramping along the wall foot toward the gate: the dawn ghoul patrol. The smallest one at the back walks like Hobb. Edgar holds still on the road and lets the mist hide him.',
        talk: function () {
          return F.Deaths.dare('patrol',
            [[null, 'Edgar draws a breath to hail them, then lets it die. Under a ghoul alert, a voice calling out of the mist gets only one kind of answer.']],
            [[null, 'Edgar cups his hands around his mask and shouts across the stubble: "Hobb!"'], [null, 'Three masks snap round. Three rifles come level. They do not shout back.']],
            'sighted');
        },
        voice: 'Too far across the stubble, and three of them. Drop one, and the other two answer in lead.'
      },
      wall: {
        name: 'The east wall',
        at: { x: 560, y: 400 },
        face: 'right',
        look: 'The east wall across the stubble, a dry ditch tucked beneath it. Somewhere along that stone sits the stores door where empty coffins go in. Dunmore keeps a rifle on the cart, and his aim is probably as tidy as his penmanship.',
        use: 'Not from the road. He has to break across the stubble first.'
      },
      footpath: {
        name: 'Footpath',
        at: PATH_MOUTH,
        face: 'right',
        look: 'A worn track beaten straight across the stubble, cutting off the bend in the road. It runs directly to the dry ditch beneath the east wall, well clear of the gate.',
        use: function (held) { return held ? false : 'Take it, and he leaves the cart, the road, and the escort roll behind. Dunmore will notice. Dunmore always notices, in ink.'; }
      },
      gate: {
        name: 'The gate',
        at: { x: 900, y: 390 },
        face: 'right',
        look: 'The fort gate waits at the end of the road, its lamps still burning into the grey. The cart is nearly there. Reach it, and he is back on sentry duty.'
      },
      sign: {
        name: 'Way post',
        at: { x: 150, y: 420 },
        face: 'left',
        look: 'A crooked way post with one arm pointing toward the gate. Weather has stripped the lettering bare. Nobody on this road has ever needed directions.'
      }
    }
  });

  // ---------- The gate at dawn ----------

  var GATE_WALK = { x1: 105, x2: 905, y1: 398, y2: 522, s1: 0.62, s2: 0.86 };
  // The ground under the cart and the horse, as at the night gate: Edgar walks round them.
  GATE_WALK.blocks = function () { return [{ x1: 20, y1: 440, x2: 412, y2: 460 }]; };
  function sAt(y) { return GATE_WALK.s1 + (y - GATE_WALK.y1) * (GATE_WALK.s2 - GATE_WALK.s1) / (GATE_WALK.y2 - GATE_WALK.y1); }
  var POST = { x: 440, y: 440 };           // the sentry's post
  var WREN_AT = { x: 700, y: 430 };        // by the postern, setting up
  var CART = { x: 165, y: 452 };           // where the cart stands at the gate (as in Beat 1)
  var POSTERN = { x: 626, y: 400 };        // the way in for the cart's people
  var DUN_AT = { x: 520, y: 462 };         // Dunmore, by the board, until he goes in
  var DIGGERS = { tully: { x: 300, y: 488 }, brann: { x: 352, y: 496 } };
  var SENTRY_AT = { x: 440, y: 397 };      // the morning sentry, in front of his box

  // The cart from the burial ground, with coffin seven lashed on the bed, and the hitched
  // horse (the same pictures as Beat 2 and Beat 1).
  function cartAndHorse() {
    var ce = F.PROPS.cartEmpty;
    var h = F.PROPS.horseHitched;
    var ca = F.PROPS.coffinArt.closed;
    var cw = 105, chh = cw * ca.aspect;                       // coffin seven, at this distance
    var bx = CART.x + ce.bed[0] + 14, by = CART.y + ce.bed[1] + 6;
    var out = '<g data-depth="' + CART.y + '">' +
      '<rect data-hs="cart" x="' + (CART.x - 140) + '" y="' + (CART.y - 100) + '" width="230" height="100" fill="transparent"/>' +
      '<g pointer-events="none"><image href="' + ca.src + '" x="' + (bx - cw / 2) + '" y="' + (by - chh) + '" width="' + cw + '" height="' + chh.toFixed(1) + '"/>' +
      '<ellipse cx="' + CART.x + '" cy="' + CART.y + '" rx="140" ry="7" fill="#000" opacity="0.35"/>' +
      '<image href="' + ce.src + '" x="' + (CART.x + ce.left) + '" y="' + (CART.y - ce.h) + '" width="' + ce.w + '" height="' + ce.h + '"/></g></g>';
    var hx = CART.x + F.PROPS.cart.harness - h.rump, hy = CART.y + 1;
    out += '<g data-hs="cart" data-depth="' + hy + '" transform="translate(' + hx + ' ' + hy + ')">' +
      '<ellipse cx="' + (h.rump + 52) + '" cy="0" rx="' + (h.w * 0.36) + '" ry="6" fill="#000" opacity="0.4"/>' +
      '<image href="' + h.body + '" x="' + (-h.w / 2) + '" y="' + (-h.h) + '" width="' + h.w + '" height="' + h.h + '"/>' +
      '<g data-sway="horse" data-pivot="' + h.pivot[0] + ' ' + h.pivot[1] + '">' +
      '<image href="' + h.head + '" x="' + (-h.w / 2) + '" y="' + (-h.h) + '" width="' + h.w + '" height="' + h.h + '"/></g></g>';
    // The near shaft, in front of the horse, so the horse stands between the two shafts.
    var ns = F.PROPS.cart.nearShaft;
    out += '<g pointer-events="none" data-depth="' + (hy + 1) + '"><image href="' + ns.src + '" x="' + (CART.x + ns.x) + '" y="' + (CART.y + ns.y) + '" width="' + ns.w + '" height="' + ns.h + '"/></g>';
    return out;
  }

  function gateSvg(s) {
    var art = A();
    var f = s.flags;
    var out = art.open();
    out += art.rect('board', 486, 300, 90, 90);
    out += art.rect('gatedoor', 600, 150, 300, 250);
    out += cartAndHorse();
    var walkIn = 'path:' + POSTERN.x + '/' + POSTERN.y + '/' + sAt(POSTERN.y).toFixed(3);
    // The morning sentry, until he hands over his post.
    if (!f.sentryGone) {
      out += art.sprite('soldier_young', SENTRY_AT.x, SENTRY_AT.y, { scale: sAt(SENTRY_AT.y), who: 'Morning sentry', key: 'msentry', exit: 'move:180:walk' });
    }
    // Dunmore and the diggers, until they walk off to the quarantine pen (off to the right) to be
    // examined before they go inside (December 15).
    if (!f.diggersIn) {
      ['tully', 'brann'].forEach(function (n) {
        var d = DIGGERS[n];
        out += art.sprite(n, d.x, d.y, { scale: sAt(d.y), who: n === 'tully' ? 'Tully' : 'Brann', key: 'gd-' + n, exit: 'path:1000/' + d.y + '/' + sAt(d.y).toFixed(3) });
      });
    }
    if (!f.dunIn) {
      out += art.sprite('dunmore_stand', DUN_AT.x, DUN_AT.y, { scale: sAt(DUN_AT.y), who: DUN, key: 'gd-dun', exit: 'fade:900' });
    }
    if (f.wrenAtGate) {
      out += art.sprite('wren', WREN_AT.x, WREN_AT.y, {
        hs: 'wren', scale: sAt(WREN_AT.y), flip: true, who: WREN, key: 'wren',
        enter: 'path:807/402/' + sAt(402).toFixed(3), exit: 'path:807/402/' + sAt(402).toFixed(3)
      });
    }
    return out + '</svg>';
  }

  function arrive() {
    F.ui.busy = true;
    F.lines([
      [null, 'The cart halts at the gate. Everything halts at the gate. Tully and Brann trudge off toward the quarantine pen, as the Ordinance demands of anyone who handles the dead. Coffin seven waits on the bed, lashed for stores until the noon bell.', function () { F.flag('diggersIn', true); F.render(); }],
      [DUN, 'Escort Morrow. Vigil is complete; the escort reverts to his post. Your post is the gate.', function () { F.Actor.walkTo(POST.x, POST.y, null, 'right'); }],
      [null, 'Dunmore tucks the manifest under one arm and follows the diggers toward the pen.', function () { F.flag('dunIn', true); F.render(); }],
      [null, 'The morning sentry hands over his lantern with undisguised joy. A sleepless private in a dead man\'s coat takes his place, orders folded in one fist. The gate stays barred. Wrong side of the oak, much better light to admire it in.', function () {
        F.flag('dunIn', true);
        F.flag('sentryGone', true);
        F.render();
      }],
      [null, 'The postern clangs open again. Out steps a lean man in a cleric\'s black coat, hauling a doctor\'s satchel, a folding table, and the expression of someone who has not slept since the last reign.', function () { F.flag('wrenAtGate', true); F.render(); }],
      [WREN, 'Pen. Tent. Lamp. Someone\'s moved my tent pegs again.'],
      [null, 'The examiner. Every man who escorts the dead passes through his tent before re-entering the fort. Every man except the gate sentry.']
    ]);
    F.whenQuiet(function () { F.ui.busy = false; F.render(); });
  }

  // The gate's layout, for Beat 3B (js/scenes/beat3b.js), which plays on the same picture.
  F.Dawn = { cartAndHorse: cartAndHorse, GATE_WALK: GATE_WALK, sAt: sAt, POST: POST, CART: CART, POSTERN: POSTERN };

  // The argument. Three wrong tries, and Wren goes to his tent: Edgar stays the gate sentry,
  // and the run goes on in Beat 3B, the gate by day (js/scenes/beat3b.js).
  function wrenTalk() {
    var f = F.state.flags;
    if (!f.metWrenGate) {
      f.metWrenGate = true;
      F.lines([
        ['Edgar', 'Examiner. I need examining.'],
        [WREN, 'You\'re on duty. I do not examine sentries on duty. Get relieved, then queue.']
      ]);
    } else {
      F.say('Still standing there, I see.', WREN);
    }
    argueMenu();
  }

  function wrong(lines) {
    F.endDialogue();
    var n = (F.flag('wrenTries') || 0) + 1;
    F.flag('wrenTries', n);
    var L = lines.slice();
    if (n === 1) L.push([null, 'Wren scratches a short tick into a pocket notebook.']);
    else if (n === 2) L.push([null, 'A second tick goes down beside the first.']);
    F.lines(L);
    if (n >= 3) {
      F.lines([
        [WREN, 'Three wasted minutes. I bill the Doctrine by the minute. Good morning, sentry.'],
        [null, 'He shoulders his folding table and heads toward the quarantine pen. He does not look back. Nobody in this fort ever does.', function () { F.flag('wrenAtGate', false); F.render(); }]
      ]);
      F.whenQuiet(function () { F.startBeat3B(JSON.parse(F.snapshot())); });
    }
  }

  // Each wrong argument, once tried, drops out of the menu: Wren has already ticked it.
  function argueMenu() {
    var tried = F.flag('wrenTried') || {};
    function opt(key, text, reply, show) {
      return {
        text: text,
        show: function () { return !tried[key] && (!show || show()); },
        then: function () { tried[key] = true; F.flag('wrenTried', tried); wrong([[WREN, reply]]); }
      };
    }
    F.dialogue('Talk to the examiner', [
      opt('escort', 'I\'m not the sentry. I\'m Morrow, the escort.',
        'You stand at the sentry\'s post holding the sentry\'s lantern. The post decides who you are. Restful, isn\'t it, letting the woodwork choose?'),
      opt('order1', 'Standing order one: I can\'t leave until I\'m relieved. So examine me here.',
        'Precisely. You cannot leave, so you cannot queue, so I cannot examine you. You have argued yourself straight into the mud. Congratulations.'),
      opt('counted', 'The escort is counted with the dead until the pyre is lit.',
        'The pyre was lit. I watched the smoke from the parapet. You\'re back among the living now. My condolences.',
        function () { return F.has('counted'); }),
      opt('vinson', 'Captain Vinson sent me.',
        'Captain Vinson is on the burial manifest and, as of last night, in the ash trench. He sends very little these days.',
        function () { return F.has('vinson'); }),
      // The winning argument, quoted from memory, the way he quoted order three to the cart
      // driver in Beat 1. It shows once Edgar has the standing orders (December 15).
      { text: 'Standing order two: a sentry may leave his post to escort the dead.', say: false,
        show: function () { return F.has('gateOrders'); },
        then: function () { convinced(true); } },
      { text: 'Never mind.', say: false, then: F.endDialogue }
    ]);
  }

  // The winning argument: standing order two. Quoted in the talk with Wren (fromMemory), or
  // the paper itself, used on him.
  function convinced(fromMemory) {
    F.endDialogue();
    F.ui.busy = true;
    F.lines((fromMemory ? [] : [[null, 'Edgar holds out the standing orders and plants his thumb under line two.']]).concat([
      ['Edgar', 'Standing order two. A sentry may leave his post to escort the dead. I left it. Nobody ever relieved me of the escort.'],
      [WREN, 'So you\'re an escort, standing in a sentry\'s mud.'],
      ['Edgar', 'Under protest.'],
      [WREN, 'Aren\'t we all. Pen. Move.']
    ]));
    F.whenQuiet(function () {
      F.ui.busy = false;
      F.flag('beatDone', true);
      F.startBeat3(JSON.parse(F.snapshot()), 'dawn');
    });
  }

  F.scene('gatedawn', {
    name: 'The gate at dawn',
    // The gate by day (art_sources/b3/gate_day.png): the same layout as the night gate, with
    // its own wire and rocks painted in, so the night gate's foreground trim is not used.
    bg: 'assets/painted/gate_day_bg.jpg',
    svg: gateSvg,
    walk: GATE_WALK,
    lights: function () { return [{ x: 528, y: 405, r: 150 }, { x: 905, y: 448, r: 160 }]; },
    entry: function () { return { x: 150, y: 482, face: 'right' }; },
    speakerAnchor: function (who) {
      if (who === WREN) return { x: WREN_AT.x, y: WREN_AT.y - 140 };
      if (who === DUN) return F.flag('dunIn') ? { x: 807, y: 250 } : { x: DUN_AT.x, y: DUN_AT.y - 140 };
      return null;
    },
    onEnter: function (s) {
      if (s.flags.seenGateDawn) return;
      s.flags.seenGateDawn = true;
      arrive();
    },
    exits: function () {
      return [{
        side: 'left', label: 'Back down the road', walk: { x: 125, y: 470 },
        blocked: function () { return F.leaveDawnPost(); }
      }];
    },
    hs: {
      wren: {
        name: 'Examiner Wren',
        at: { x: 620, y: 450 },
        face: 'right',
        look: 'Examiner-Confessor Aldous Wren: half physician, half Doctrine cleric, thoroughly sick of both. He clears every returning escort before the gate opens. Just not the gate sentry.',
        talk: function () { wrenTalk(); return true; },
        use: function (held) {
          if (held === 'gateOrders') { convinced(); return true; }
          if (held === 'knife') return 'Pull a knife on the examiner, at dawn, beneath a manned parapet? He\'d rather not die stupid.';
          if (held === 'manifest') { wrong([[WREN, 'A burial manifest naming you as escort. I examine escorts inside the pen, not sentries at the gate. Make up your mind which you are.']]); return true; }
          return false;
        },
        voice: 'Wren is the only man holding the key to the gate today.'
      },
      board: {
        name: 'Notice board',
        at: { x: 520, y: 420 },
        look: function () {
          // A run that never took the orders can still read them here.
          if (!F.has('gateOrders')) F.give('gateOrders');
          return 'The gate board, standing orders pinned beneath the verse of the day. Standing order one: the sentry shall not leave his post until relieved. Standing order two: a sentry may leave his post to escort the dead of his own company.';
        }
      },
      cart: {
        name: 'The cart',
        at: { x: 330, y: 480 },
        face: 'left',
        look: 'The cart from the burial ground, parked by the gate. Coffin seven rides on the bed, lashed for stores, waiting for the noon bell. The way in, parked at his elbow.',
        use: function (held) { return held ? false : 'Not in daylight, with the whole wall awake and the examiner ten yards off. Not yet.'; }
      },
      gatedoor: {
        name: 'The gate',
        at: { x: 640, y: 430 },
        face: 'right',
        look: 'Barred oak, looking just as unimpressed in daylight as it did by lamp.',
        use: function (held) { return held ? false : 'Barred from inside. This morning it opens on the examiner\'s say-so and nothing else.'; }
      }
    }
  });

  document.addEventListener('DOMContentLoaded', defineEndings);
  if (F.Deaths) defineEndings();
})();
