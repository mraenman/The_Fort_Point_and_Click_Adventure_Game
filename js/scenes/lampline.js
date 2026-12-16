/* The Fort: Beat 1, screen 2. The Lamp line.
   Edgar is alone here with a shadow at lamp four, so Shegra can appear.
   (Shegra rule: only in dreams, near a shadow-infected creature, or when Edgar is truly alone.
   Never with other humans.)

   Puzzle: use the lantern on the shadow to drive it back (Shegra spoils the first try),
   then use the pyre oil from the cart on lamp four. */
(function () {
  'use strict';

  var F = window.Fort;

  // She stays until the line that says she is gone, not until the lamp is lit.
  function shegraHere(s) {
    // After a voice escape at the gate (js/scenes/gate.js), she waits in the dark here.
    if (s.flags.gateEscape) return !s.flags.shegraEscapeGone;
    return s.flags.seenLamp4 && !s.flags.shegraGone;
  }

  function driveBack() {
    if (F.flag('lamp4Lit')) return 'Lamp four is burning. Nothing left to push back except his own thoughts, and oil won\'t touch those.';
    if (F.flag('heldBack')) return 'The shadow is already sulking a yard off. With the lantern nearly dry, he shouldn\'t waste the wick.';
    if (!F.flag('shegraDistracted')) {
      F.flag('shegraDistracted', true);
      F.lines([
        [null, 'Edgar raises the lantern and begins to swing it across the dark.'],
        ['Shegra', 'Edgar.'],
        [null, 'His name in her mouth is as cold as it ever was. He realises he has stopped swinging the lantern and has been staring at her face. The dark is a yard closer.', function () { F.Actor.react('horror_a', 2600); }],
        [null, 'Again. Do not look up this time.']
      ]);
      return true;
    }
    F.flag('heldBack', true);
    F.lines([
      [null, 'Edgar swings the lantern in a tight arc, eyes fixed on the mud. The shadow flinches back from the moving flame and settles a yard out, waiting.'],
      [null, 'The flame shrinks to a blue nub. A thimble of oil left. He has bought minutes, not a fix. Lamp four needs its own fuel.']
    ]);
    return true;
  }

  function lightLamp(held) {
    if (F.flag('lamp4Lit')) return 'Lamp four burns steady. One thing done right tonight.';
    if (held === 'lantern') {
      if (!F.flag('heldBack')) return driveBack();
      return 'Dry well. Fire needs fuel, and the hand lantern has none left to spare.';
    }
    if (held === 'oil') {
      if (!F.flag('heldBack')) return 'He steps forward with the flask. The shadow leans in to meet him. He stops. He has to push it back first.';
      F.lines([
        [null, 'Edgar pours pyre oil into the well and touches the dying lantern to the wick. Yellow flame catches with a low cough.'],
        [null, 'The shadow folds inward, thins to grey, and turns back into ordinary night between two posts.'],
        [null, 'When he looks up, she is gone. She never stays once the light holds.', function () { F.flag('shegraGone', true); }],
        [null, 'Twelve lamps. Twelve lit.']
      ]);
      F.remove('oil');
      F.flag('lamp4Lit', true);
      return true;
    }
    return false;
  }

  // The painted background (assets/painted/lampline_bg.jpg) has the wall, the path, and lamps
  // three and five already lit: lamp three near the right edge, lamp five far down the line.
  // This layer draws lamp four, its glow, the shadow, Shegra and the clickable areas.
  // The picture has deep perspective, so things further up the screen are much smaller.
  var LAMP4 = { x: 440, y: 345, h: 119 };   // base point and height of lamp four, in scene units

  function lamp4(lit) {
    var w = LAMP4.h * 67 / 400;   // the lamp images are 67 x 400 pixels
    return '<g data-hs="lamp4" data-depth="' + LAMP4.y + '">' +
      '<rect x="' + (LAMP4.x - 16) + '" y="' + (LAMP4.y - LAMP4.h) + '" width="32" height="' + (LAMP4.h + 6) + '" fill="transparent"/>' +
      '<image href="assets/painted/' + (lit ? 'lamp4_lit' : 'lamp4_dark') + '.png" x="' + (LAMP4.x - w / 2).toFixed(1) + '" y="' + (LAMP4.y - LAMP4.h) +
      '" width="' + w.toFixed(1) + '" height="' + LAMP4.h + '"/></g>';
  }

  function svg(s) {
    var f = s.flags;
    var A = F.art;
    var out = A.open();
    out += A.area('wall', 'M172 262 L530 90 L960 0 L960 415 L729 397 L632 368 L517 345 L402 330 L287 325 L172 318 Z');
    out += A.rect('lamps', 723, 106, 58, 296) + A.rect('lamps', 166, 276, 22, 48);

    // Lamp four's light, once it burns. The lamp image has no halo of its own.
    if (f.lamp4Lit) {
      out += '<g pointer-events="none">' +
        '<ellipse cx="' + LAMP4.x + '" cy="' + (LAMP4.y + 4) + '" rx="78" ry="16" fill="url(#lampglow)"/>' +
        '<circle cx="' + LAMP4.x + '" cy="' + (LAMP4.y - LAMP4.h + 16) + '" r="62" fill="url(#lampglow)"/></g>';
    }

    // The shadow at lamp four: layered dark around its foot, smaller once it has been driven back.
    if (!f.lamp4Lit) {
      var off = f.heldBack ? -30 : 0;   // driven back means further along the line, to the left
      var k = f.heldBack ? 0.65 : 1;
      var S = 0.45;                     // the shapes are drawn at full size and scaled for the distance
      out += '<g data-hs="shadow" data-key="shadow" data-exit="fade:900" data-depth="' + (LAMP4.y + 4) + '" transform="translate(' + (LAMP4.x + off) + ' ' + (LAMP4.y + 4) + ') scale(' + S + ')">';
      out += '<ellipse cx="0" cy="2" rx="' + (150 * k) + '" ry="38" fill="#05060a" opacity="0.55"/>';
      out += '<ellipse cx="0" cy="0" rx="' + (112 * k) + '" ry="26" fill="#05060a" opacity="0.8"/>';
      out += '<path transform="scale(' + k + ' 1)" d="M-92 0 Q-80 -96 -34 -66 Q-14 -150 28 -78 Q62 -112 88 0 Z" fill="#07080c" opacity="0.82"/>';
      out += '<path transform="scale(' + k + ' 1)" d="M-60 0 Q-44 -60 -10 -44 Q10 -96 40 -40 Q60 -54 66 0 Z" fill="#020305" opacity="0.9"/>';
      out += '</g>';
    }
    out += lamp4(f.lamp4Lit);

    // Shegra, alone with him in the dark, a few paces down the path from lamp four.
    // The art has no glow of its own, so the game adds a faint one: just enough to be wrong.
    if (shegraHere(s)) {
      // Her size: 1.28 times Edgar's height at the spot where she stands (js/engine.js).
      var ss = F.shegraScale(WALK.s1 + (SHEGRA_Y - WALK.y1) * (WALK.s2 - WALK.s1) / (WALK.y2 - WALK.y1));
      var tall = F.PAINTED.shegra.h * ss;
      out += '<defs><radialGradient id="shegraglow"><stop offset="0" stop-color="#7fc4a2" stop-opacity="0.22"/>' +
        '<stop offset="1" stop-color="#7fc4a2" stop-opacity="0"/></radialGradient></defs>';
      // She appears slowly, and she is gone the moment he looks away (a quick fade, not a walk).
      out += '<g data-key="shegraglow" data-depth="364" data-enter="fade:1600" data-exit="fade:700" pointer-events="none">' +
        '<ellipse cx="380" cy="' + (SHEGRA_Y - tall * 0.5).toFixed(1) + '" rx="' + (tall * 0.42).toFixed(1) + '" ry="' + (tall * 0.67).toFixed(1) + '" fill="url(#shegraglow)"/></g>';
      out += A.sprite('shegra', 380, SHEGRA_Y, { hs: 'shegra', scale: ss, who: 'Shegra', key: 'shegra', enter: 'fade:1600', exit: 'fade:700' });
    }

    return out + '</svg>';
  }

  // Edgar's size follows the perspective of the painting: about 0.42 at the foot of lamp four
  // and about 1.34 at the front of the walking ground.
  var WALK = { x1: 110, x2: 900, y1: 352, y2: 452, s1: 0.42, s2: 1.34 };
  var SHEGRA_Y = 365;   // where Shegra stands, a few paces down the path from lamp four
  // Further up the screen, the ground ends at the ditch along the wall, so the right limit
  // moves left as the ground goes back.
  WALK.clamp = function (x, y) {
    var xmax = Math.min(WALK.x2, 455 + 5.37 * (y - 353));
    return { x: Math.min(x, xmax), y: y };
  };

  F.scene('lampline', {
    name: 'The Lamp line',
    bg: 'assets/painted/lampline_bg.jpg',
    fg: 'assets/painted/lampline_fg.webp',
    svg: svg,
    walk: WALK,
    // Pools of lamplight: lamp three near the right edge, lamp five far off, and lamp four once lit.
    lights: function (s) {
      var l = [{ x: 752, y: 402, r: 190 }, { x: 178, y: 320, r: 25 }];
      if (s.flags.lamp4Lit) l.push({ x: LAMP4.x, y: LAMP4.y + 5, r: 80 });
      return l;
    },
    entry: function (from, s) {
      if (F.flag('gateEscape')) return { x: 540, y: 392, face: 'left' };
      return { x: 870, y: 440, face: 'left' };
    },
    speakerAnchor: function (who) {
      if (who === 'Shegra') return { x: 380, y: SHEGRA_Y - F.PAINTED.shegra.h * F.shegraScale(WALK.s1 + (SHEGRA_Y - WALK.y1) * (WALK.s2 - WALK.s1) / (WALK.y2 - WALK.y1)) - 12 };
      return null;
    },

    onEnter: function (s) {
      if (s.flags.gateEscape) return;   // the escape plays its own lines
      if (!s.flags.seenLamp4) {
        F.flag('seenLamp4', true);
        F.lines([
          [null, 'The lamp line runs east along the wall foot: twelve iron posts, forty paces apart. Lamp three burns. Lamp five burns. Lamp four is dead, and the dark between them has thickened into something paying attention.'],
          [null, 'Someone stands inside it. Green skin, the colour of deep water seen from a bridge. She is smiling. He is alone out here, and she knows it.']
        ]);
      } else if (shegraHere(s)) {
        F.say('She is still there. She is always still there.');
      } else if (s.flags.lamp4Lit) {
        F.say('Twelve lamps. Twelve lit. For once, the line is correct.');
      }
    },

    exits: function () {
      return [
        {
          side: 'right', label: 'Gate', to: 'gate', walk: { x: 900, y: 440 },
          // After a voice escape, the gate is closed to him: his description is in the ledger.
          blocked: function (s) {
            if (s.flags.gateEscape) return 'Back to the gate, with his description in the ledger and a dead man in the road? The gate will not open for a man in Vinson\'s patch now.';
            return null;
          }
        },
        F.flag('gateEscape') ? {
          side: 'left', label: 'Round the wall', upper: true, walk: { x: 160, y: 356 },
          run: function () { F.startBeat3C(F.state, 'gate'); }
        } : {
          side: 'left', label: 'Further along', to: 'lampline', upper: true, walk: { x: 160, y: 356 },
          blocked: function (s) {
            if (!s.flags.lamp4Lit) return 'Past lamp four, the dark chokes the path. Twelve lamps on the orders, and this is the one that matters.';
            return 'The rest of the line is lit and quiet. Walking it would only give him time to think.';
          }
        }
      ];
    },

    hs: {
      wall: {
        name: 'Fort wall',
        pageId: 'wall-requisition',
        page: { id: 'wall-requisition', text: 'Crammed into a mortar crack is a folded requisition: "Oil, lamp four, one cask." Stamped DENIED in red ink. Blank on the back. Edgar pockets it.' },
        at: { x: 600, y: 385 },
        face: 'right',
        look: 'Dressed stone running east, unbroken. No drains, no doors, no loose blocks. Built by men who knew Edgar\'s type.',
        use: 'Edgar runs a palm along the mortar. Smooth as glass. No handholds.',
        take: 'It is a wall.'
      },
      lamps: {
        name: 'Lamps three and five',
        pageId: 'lamp-checklist',
        page: { id: 'lamp-checklist', text: 'Pinned under the base of post three is a lamplighter\'s checklist. Every box ticked except lamp four. The back is blank.' },
        at: { x: 690, y: 402 },
        face: 'right',
        look: 'Lamps three and five burn clean. Down the wall, the rest of the line marches off into the mist.',
        take: 'Riveted to iron posts. Nobody walks off with fort fixtures.',
        use: function (held) {
          if (held === 'oil') return 'Both wells are full. Save the oil for lamp four.';
          return false;
        }
      },
      lamp4: {
        name: 'Lamp four',
        at: { x: 452, y: 356 },
        face: 'left',
        look: function (s) {
          if (s.flags.lamp4Lit) return 'Lamp four burns a touch brighter than its neighbours, making up for lost time.';
          return 'Lamp four is dead. Cracked glass, dry well. Between posts three and five, the dark sits too heavy for the air around it.';
        },
        use: lightLamp,
        take: 'Cold iron, sunk deep into the frozen mud. It is not coming loose.',
        voice: 'The voice unmakes things. It does not light them.'
      },
      shadow: {
        name: 'Shadow',
        at: { x: 470, y: 362 },
        face: 'left',
        look: 'Not smoke, not flesh, though it moves like both. It pools wherever the light thins. Edgar knows the breed. They do not lunge; they wait for the wick to fail.',
        use: function (held) {
          if (held === 'lantern') return driveBack();
          if (held === 'oil') return 'Oil belongs in the lamp, not on the dark.';
          if (held === 'knife') return 'Steel passes straight through them, and leaves your wrist numb to the bone.';
          return false;
        },
        talk: 'Edgar keeps his mouth shut. Shadows remember voices.',
        take: function () { return F.Deaths.touchShadow(); },
        voice: 'Using the Shadow Lords\' voice on a shadow is shouting at the sea in its own tongue.'
      },
      shegra: {
        name: 'Shegra',
        at: { x: 420, y: 372 },
        face: 'left',
        look: function (s) {
          if (s.change > 0) return 'Shegra. She ignores the lamp and the dark alike. She watches him as if the distance between them has already shrunk.';
          return 'Shegra. She ignores the lamp and the dark alike. She watches him the way a creditor watches a door.';
        },
        talk: function () {
          F.say('Edgar says nothing. Talking to her has never once ended in his favour.');
          F.say('Edgar.', 'Shegra');
          return true;
        },
        use: 'He does not touch her. He has one rule left, and that is it.',
        take: 'No.',
        voice: 'He tried that, in the early years. She found it charming.'
      }
    }
  });
})();
