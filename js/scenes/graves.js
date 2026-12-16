/* The Fort: Beat 2, the old graves. The first road screen.
   The burials from before the pyres, past the ash trench at the lower left of the burial ground.
   A ghoul is stuck to the hips in plot nine. Its loose nail is a real ghoul sign: another way
   to empty the cart (js/scenes/burial.js). Three ways to get it, each with its own cost:
     the coat sleeve (clean; Dunmore notices the torn sleeve later),
     the knife (ghoul exposure: the examiner's tests in Beat 3 become far harder),
     the voice (no Procedure out here, but the Change advances and Shegra comes).
   Reaching for it empty-handed ends the game. Text: the Beat 2 changes draft. */
(function () {
  'use strict';

  var F = window.Fort;

  F.endings['interred'] = 'Interred, as found';

  // ---------- Layout ----------

  var WALK = { x1: 40, x2: 930, y1: 414, y2: 528, s1: 0.84, s2: 1.12 };
  function sAt(y) { return WALK.s1 + (y - WALK.y1) * (WALK.s2 - WALK.s1) / (WALK.y2 - WALK.y1); }
  var GHOUL = { x: 590, y: 402 };          // the foot of its earth mound, in the broken grave
  var SHEGRA = { x: 300, y: 300 };          // beyond the broken fence
  // Edgar stands here to deal with the ghoul: just outside its reach.
  var STAND = { x: 724, y: 440 };
  // The ground under the grave and its mound. Edgar walks round it.
  WALK.blocks = function () { return [{ x1: GHOUL.x - 70, y1: GHOUL.y - 14, x2: GHOUL.x + 66, y2: GHOUL.y + 8 }]; };

  function still(s) { return !!s.flags.ghoulStill; }

  // The ghoul's pose: idle, reach (as it lunges), grab (as it takes him), or still.
  function pose(name) { return function () { F.flag('ghoulPose', name); }; }

  // ---------- Drawing ----------

  function ghoulImage(s) {
    var g = F.PROPS.ghoul;
    var p = g[still(s) ? 'still' : (s.flags.ghoulPose || 'idle')];
    var sc = sAt(GHOUL.y + 30);
    // The sheet faces left. Edgar comes from the right, so it is mirrored to face him.
    var out = '<g data-hs="plot9" data-depth="' + GHOUL.y + '" data-key="ghoul" transform="translate(' + GHOUL.x + ' ' + GHOUL.y + ') scale(' + (-sc) + ' ' + sc + ')">';
    out += '<image href="' + p.src + '" x="' + (-p.w * p.ax).toFixed(1) + '" y="' + (-p.h * p.ay).toFixed(1) + '" width="' + p.w + '" height="' + p.h + '"/>';
    return out + '</g>';
  }

  function svg(s) {
    var A = F.art;
    var out = A.open();
    out += A.rect('headstones', 40, 180, 310, 140);
    out += A.rect('fence', 180, 210, 460, 60);
    out += ghoulImage(s);
    // Shegra, for as long as she stays after the voice.
    if (s.flags.shegraHere) {
      // She stands 1.28 times Edgar's height (js/engine.js). sAt() carries his size on
      // past the walking ground, to the far side of the fence.
      out += A.sprite('shegra', SHEGRA.x, SHEGRA.y, { scale: F.shegraScale(sAt(SHEGRA.y)), who: 'Shegra', key: 'shegra-graves', enter: 'fade:1400', exit: 'fade:700' });
    }
    return out + '</svg>';
  }

  // ---------- The ghoul ----------

  function interred() {
    var snap = F.snapshot();
    F.lines([
      [null, 'Edgar steps in to pull a loose nail by hand. Cold fingers lock around his ankle before he can shift his weight.', pose('grab')]
    ]);
    F.showEnding({
      id: 'interred',
      title: 'Interred, as found',
      text: 'The ghoul drags Edgar down into the clay with it. At first light, Wicker finds plot nine neatly mounded over and adds a single line to his ledger in his smallest hand yet: "Plot nine, now two."'
    }, snap, 'Return to the old graves', 'He is still out of its reach.', null);
  }

  function trick() {
    F.lines([
      [null, 'Edgar slips one arm free and dangles the empty sleeve of Morrow\'s coat just inside its reach. The ghoul rakes wool from cuff to elbow and keeps the strip. A loose black nail stays hooked in the torn hem.', pose('reach')],
      [null, 'Edgar pulls the nail free and wraps it in a scrap of cloth.', function () {
        F.flag('ghoulPose', 'idle');
        F.flag('sleeveTorn', true);
        F.flag('nailHow', 'trick');
        F.give('nail');
      }]
    ]);
  }

  function knife() {
    F.lines([
      [null, 'Edgar steps in fast and hacks a loose nail free at the knuckle. Too slow pulling back. Its other hand catches his wrist and draws two cold lines across his skin before he wrenches clear.', pose('grab')],
      [null, 'He stares at the two lines on his wrist. They do not bleed as fast as they should.', function () {
        F.flag('ghoulPose', 'idle');
        F.flag('exposed', true);
        F.flag('graveCut', true);
        F.flag('nailHow', 'knife');
        F.give('nail');
        F.say('Something that should have stayed dead has broken his skin.', 'sys');
      }]
    ]);
  }

  function voice() {
    F.lines([
      [null, 'No soldiers in earshot. Edgar speaks into the fog, and the sound tears loose from under his ribs.'],
      [null, 'The ghoul goes slack mid-reach and drops forward into the clay. The mist around plot nine pulls inward, then hangs dead still.', function () { F.flag('ghoulStill', true); }],
      [null, 'Three paces beyond the broken fence, green skin shows pale against the dark. Shegra stands watching him, smiling as if he had called her by name.', function () { F.flag('shegraHere', true); }],
      ['Shegra', 'Edgar.'],
      [null, 'He does not answer. He prises one black nail off the stilled hand and backs away toward the ash trench.', function () {
        F.flag('shegraHere', false);
        F.flag('nailHow', 'voice');
        F.give('nail');
        F.state.change += 1;
        F.say('Something in Edgar has changed. It will not change back.', 'sys');
      }]
    ]);
  }

  // ---------- The scene ----------

  F.scene('graves', {
    name: 'The old graves',
    bg: 'assets/painted/graves_bg.jpg',
    fg: 'assets/painted/graves_fg.webp',
    svg: svg,
    walk: WALK,
    lights: function () { return []; },
    entry: function () { return { x: 900, y: 480, face: 'left' }; },
    speakerAnchor: function (who) {
      if (who === 'Shegra') return { x: SHEGRA.x, y: SHEGRA.y - F.PAINTED.shegra.h * F.shegraScale(sAt(SHEGRA.y)) - 12 };
      return null;
    },
    onEnter: function (s) {
      s.flags.fromGraves = true;   // js/scenes/burial.js plays a line or two on the way back
      if (!s.flags.seenGraves) {
        s.flags.seenGraves = true;
        F.lines([
          [null, 'Beyond the ash trench, the old ground sinks under knee-high mist. Leaning headstones from before the Ordinance, when the Doctrine still buried its dead whole.'],
          [null, 'Half a man rises from a sunken plot, jammed at the hips in thawed clay. It turns toward Edgar\'s boots and spreads five long black nails.'],
          ['Edgar', 'Evening.'],
          [null, 'It lunges. Its reach is longer than it looks.', pose('reach')]
        ]);
        // Back to idle once the lunge has been seen.
        F.whenQuiet(function () { F.flag('ghoulPose', 'idle'); F.render(); });
      } else if (still(s)) {
        F.say('Plot nine is quiet. Whatever held the body upright has left it slumped across the dirt.');
      } else {
        F.say('The half-buried ghoul sways in plot nine, fingers working in the mist.');
      }
    },
    exits: function () {
      return [{ side: 'right', label: 'Burial ground', to: 'burial', walk: { x: 930, y: 480 } }];
    },
    hs: {
      plot9: {
        name: 'Plot nine',
        at: STAND,
        face: 'left',
        look: function (s) {
          if (still(s)) return 'Slumped face-down in the thawed clay. No soldiers heard. That does not mean nothing heard.';
          if (F.has('nail') || s.flags.nailHow) return 'Still clawing the mist, one nail lighter. It does not seem to miss it.';
          return 'Grey skin split at the knuckles, wet clay packed into its ribs. Stuck at the waist, which is the only reason Edgar is still standing. Its black fingernails hang loose from the beds.';
        },
        talk: function (s) {
          if (still(s)) return 'Nothing left in it to listen.';
          F.lines([[null, 'Edgar asks how long it has been down there. It answers with a wet click at the back of its throat and lunges six inches closer.', pose('reach')]]);
          F.whenQuiet(function () { F.flag('ghoulPose', 'idle'); F.render(); });
          return true;
        },
        take: function () {
          if (still(F.state)) return F.state.flags.nailHow ? 'One nail is plenty. He leaves the rest where they lie.' : false;
          interred();
          return true;
        },
        use: function (held) {
          var s = F.state;
          if (still(s)) return held ? 'Nothing left in it to use that on.' : 'One nail is plenty. He leaves the rest where they lie.';
          // An empty hand: he tries to pat it (js/deaths.js). Take with an empty hand reaches for a nail.
          if (!held) return F.Deaths.patGhoul(function () { F.flag('ghoulPose', 'reach'); });
          if (s.flags.nailHow) return 'One nail is plenty. He is not going back in for a second.';
          if (held === 'uniform') { trick(); return true; }
          if (held === 'knife') { knife(); return true; }
          return false;
        },
        voice: function () {
          if (still(F.state)) return 'It is already still. Whatever moved it is gone.';
          voice();
          return true;
        }
      },
      headstones: {
        name: 'Old headstones',
        at: { x: 220, y: 430 },
        face: 'left',
        look: 'Weathered slate, names worn smooth by rain. No lamps out here. The Doctrine stopped lighting the old plots once it started burning the new ones.',
        take: 'Even Edgar draws the line at grave robbing stone.'
      },
      fence: {
        name: 'Broken fence',
        at: { x: 420, y: 430 },
        look: 'Split rails rotted through at the base. The boundary between the old dead and the new. Neither side respects it.'
      }
    }
  });
})();
