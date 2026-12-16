/* The Fort: Beat 2, screen 2. Keeper Wicker's shed.
   Edgar comes here only for the prayer mirror. He is alone here, but Shegra stays away.
   The voice on the rat starts the shed Procedure. Its escape (through the floor into the
   ossuary) costs him every item but the knife, and ends the beat. */
(function () {
  'use strict';

  var F = window.Fort;
  var DUN = 'Corporal Dunmore';

  F.endings['shed-procedure'] = 'Correct in every particular';

  var shedProcedure = {
    id: 'shed',
    kill: [
      [null, 'Edgar speaks into the quiet room. The sound was made for breaking men. Spent on a rat, it feels obscene.'],
      [null, 'The rat goes flat. Outside the window, even the wind seems to drop.'],
      [null, 'Boots pound frozen mud. Lanterns flare against the pane. Edgar\'s knees fold under him on the planks.']
    ],
    steps: [
      { who: DUN, say: 'Doctrine Procedure for the Shadow-Bound. Step one. Identify.', narr: 'The doorway fills with brass lamps and familiar faces.', vision: 78, dur: 5000 },
      {
        who: DUN, say: 'Step two. Restrain.',
        narr: 'Tully and Brann inch through the doorway with coffin rope, neither eager to lead. Beneath Edgar\'s knees, the floorboards give with a wet creak. The wood around the trapdoor is rotted through.',
        vision: 62, dur: 5500
      },
      { who: DUN, say: 'Step three. Charges. Use of the voice in a house of the Keeper. Consort with the Shadow. One rat.', sys: 'He can no longer use anything.', vision: 50, disable: ['use'], dur: 5500 },
      { who: DUN, say: 'Steps four and five. Silence the voice. Enter it.', sys: 'He can no longer talk.', vision: 36, disable: ['talk', 'take'], dur: 5500 },
      { who: DUN, say: 'Step six. Sentence. The Book permits the nearest beam.', vision: 24, dur: 4500 },
      { who: DUN, say: 'Step seven. Execute.', vision: 12, dur: 4500 }
    ],
    window: {
      step: 1,
      hotspot: 'trapdoor',
      verb: 'use',
      cue: 'The planks round the trapdoor are soft and black. Below them is dark. He can still reach it.',
      missed: 'Brann tests the dark planks with his toe, feels them sag, and sidesteps onto solid timber beside Edgar.'
    },
    escape: escapeIntoOssuary,
    death: {
      id: 'shed-procedure',
      title: 'Correct in every particular',
      text: 'They hang him from the shed\'s tie-beam: closer than the gate, and allowed by the Book. Wicker enters his name in the burning ledger, on the blank leaf he had been saving. Beneath it, in the same tiny hand, he enters the rat.'
    }
  };

  function escapeIntoOssuary() {
    var hadMirror = F.has('mirror');
    F.lines([
      [null, 'Edgar throws his weight onto the soft planks. They snap. He plunges into the ossuary in a storm of splinters and dry bone, his pockets spilling into the black around him.'],
      [null, 'He finds the knife by feel, because the edge bites his palm. Everything else is gone in the dark.']
    ]);
    // Everything he carries is lost, except the knife. What he wears (the coat and the mask)
    // and what he knows stay with him.
    F.state.inv.items = F.state.inv.items.filter(function (id) { return id === 'knife' || id === 'uniform' || id === 'mask'; });
    F.state.inv.orders = [];
    F.state.change += 1;
    F.say('He has lost everything he carried but the knife.', 'sys');
    // The picture follows him down: the ossuary, dark now, with Edgar on the floor under the
    // hole he made. No lantern, so no lamplight, and no first-visit lines.
    F.whenQuiet(function () {
      F.flag('fellIn', true);
      F.state.flags.seenOssuary = true;
      F.go('ossuary');
      F.state.edgar = { x: 470, y: 505, face: 'right' };
      F.render();
      crawlOut(hadMirror);
    });
  }

  function crawlOut(hadMirror) {
    F.addLedger('The shed of the Keeper: a sound with no name. Floor collapsed into the ossuary. Suspect not recovered. Recovered among the bones: ' +
      (hadMirror ? 'a prayer mirror, ' : '') + 'a ghoul alert notice, a copy of the gate standing orders, and a burial manifest signed Morrow.' +
      (hadMirror ? ' The Keeper requests the return of his mirror.' : '') + ' Signed, ' + DUN + '.', { unidentified: true });
    F.lines([
      [null, 'He crawls the length of the vault on bruised palms, over other men\'s ribs, until cold air hits his mask vents: the ash chute to the trench. He drags himself out at first light, coated grey from hair to boots.'],
      [null, 'The ghoul patrol on the Harrow road watches a man climb out of an ash trench at dawn, powdered head to heel in the dust of the dead. They haul him to the quarantine pen without a single question. First mercy he\'s caught all night.']
    ]);
    F.flag('beatDone', true);
    F.flag('lostAll', true);
    F.beat2EndCard('ossuary');
  }

  var WICK = 'Keeper Wicker';
  // Beat 1 (the state leaves beat unset there): Wicker is in, before the cart.
  function beat1(s) { return (s.beat || 1) === 1; }
  var WICK_AT = { x: 742, y: 446 };   // at the lectern, Beat 1
  var RAT = { x: 586, y: 257 };       // the rat's feet, on the lid of the strongbox on the table

  // The trapdoor in the floor, as painted.
  var TRAPDOOR = 'M398 441 L552 441 L598 519 L352 519 Z';

  // The shed is painted close up: the scale at a given depth, as for Edgar.
  var WALK = { x1: 80, x2: 900, y1: 430, y2: 528, s1: 1.55, s2: 1.8 };
  function sAt(y) { return WALK.s1 + (y - WALK.y1) * (WALK.s2 - WALK.s1) / (WALK.y2 - WALK.y1); }

  // The Procedure in the shed: Dunmore fills the doorway first, then Tully and Brann edge in.
  function arrivals(s) {
    var step = s.flags.procStep;
    if (!F.Procedure.active || step === null || step === undefined) return '';
    var A = F.art;
    var out = A.sprite('dunmore_stand', 700, 468, { scale: sAt(468), who: DUN, key: 'shed-dun', flip: true, enter: 'move:200:walk:flip' });
    if (step >= 1) {
      out += A.sprite('tully', 790, 500, { scale: sAt(500), who: 'Tully', key: 'shed-tully', flip: true, enter: 'move:120:walk:flip' });
      out += A.sprite('brann', 860, 520, { scale: sAt(520), who: 'Brann', key: 'shed-brann', flip: true, enter: 'move:90:walk:flip' });
    }
    return out;
  }

  function svg(s) {
    var A = F.art;
    var out = A.open();
    // Clickable areas over the painted background (assets/painted/shed_bg.jpg).
    out += A.rect('urns', 28, 82, 302, 250);
    out += A.rect('window', 525, 78, 157, 146);
    out += A.rect('desk', 325, 256, 318, 174);
    out += A.rect('mirrorcase', 546, 252, 76, 40);
    out += A.rect('lectern', 682, 182, 120, 246);
    out += A.rect('cassock', 815, 60, 105, 344);
    out += A.area('trapdoor', TRAPDOOR);
    if (F.Procedure.active && s.flags.procWindow) {
      out += '<path class="hs-window" pointer-events="none" d="' + TRAPDOOR + '" fill="none" stroke="#000" stroke-width="10" opacity="0.6"/>';
      out += '<path class="window-cue" d="' + TRAPDOOR + '" fill="none" stroke="#a8d8c8" stroke-width="2.5"/>';
    }
    out += arrivals(s);
    // Beat 1: the Keeper is in, writing at his lectern (js/scenes/connect.js).
    if (beat1(s)) out += A.sprite('wicker', WICK_AT.x, WICK_AT.y, { hs: 'wicker', scale: sAt(WICK_AT.y), who: WICK, key: 'shed-wicker', flip: true });
    // The rat on the lid of the strongbox on the Keeper's table, in the candlelight, until the
    // voice flattens it.
    // Not once it has bolted under the floor (ratEaten, below): whatever lives down there gets it,
    // and it never comes back, in this beat or the next.
    if (!(F.Procedure.active && s.flags.procVictim === 'the rat') && !s.flags.ratEaten) {
      // The painted rat (assets/props/rat.webp, from a 1536 x 1024 sheet): its feet, at sheet
      // pixel (820, 592), stand on the lid; its tail hangs down over the front of the box. A small
      // contact shadow sets it on the lid. A transparent circle makes it a fair size to click.
      var rk = 0.034;
      out += '<g data-hs="rat" data-key="rat" transform="translate(' + RAT.x + ' ' + RAT.y + ')">' +
        '<ellipse cx="2" cy="0" rx="13" ry="2.2" fill="#000" opacity="0.45" pointer-events="none"/>' +
        '<circle cx="0" cy="-10" r="18" fill="transparent"/>' +
        '<image pointer-events="none" href="assets/props/rat.webp" x="' + (-820 * rk).toFixed(1) + '" y="' + (-592 * rk).toFixed(1) + '" width="' + (1536 * rk).toFixed(1) + '" height="' + (1024 * rk).toFixed(1) + '" style="filter: brightness(1.35) contrast(1.1)"/></g>';
    }
    return out + '</svg>';
  }

  F.scene('shed', {
    name: 'The Keeper\'s shed',
    bg: 'assets/painted/shed_bg.jpg',
    svg: svg,
    // The room is painted close up, so Edgar is drawn large here.
    walk: WALK,
    lights: function () { return [{ x: 382, y: 432, r: 340 }]; },
    entry: function (from) {
      if (from === 'ossuary') return { x: 475, y: 490, face: 'right' };
      return { x: 880, y: 490, face: 'left' };
    },
    speakerAnchor: function (who) {
      if (who === WICK) return { x: WICK_AT.x, y: WICK_AT.y - 150 * sAt(WICK_AT.y) - 10 };
      if (who === DUN) return F.Procedure.active ? { x: 700, y: 175 } : { x: 900, y: 250 };
      return null;
    },
    onEnter: function (s) {
      if (beat1(s)) {
        if (!s.flags.seenShed1) {
          s.flags.seenShed1 = true;
          F.lines([
            [null, 'Edgar knocks. A mild voice calls "Come," and he steps inside.'],
            [null, 'One timber room. Shelves of labelled urns, a desk, a lectern, and an old man in a soot-black cassock writing by candle without looking up.']
          ]);
        }
        return;
      }
      if (!s.flags.seenShed) {
        s.flags.seenShed = true;
        F.lines([
          [null, 'Edgar knocks on the empty shed, as instructed. Nobody answers. He steps inside.'],
          [null, 'One timber room. Shelves of labelled urns, a desk, a lectern. Beeswax and tallow, trying and failing to hide the smell of cold ash.']
        ]);
      }
    },
    exits: function () {
      return [{ side: 'right', label: 'Burial ground', to: beat1(F.state) ? 'burial1' : 'burial', walk: { x: 900, y: 490 } }];
    },
    hs: {
      mirrorcase: {
        name: 'Mirror case',
        at: { x: 584, y: 436 },
        look: function (s) {
          return s.flags.tookMirror ? 'A shaving mirror and a hand mirror. The brass glass sits heavy in his pocket, borrowed from an old man who trusted him.'
            : 'A felt-lined box holding three glasses: a shaving mirror, a hand mirror, and a palm-sized brass glass stamped with the lamp in its ring of rays.';
        },
        take: function () {
          if (beat1(F.state)) { F.say('Those are for the rites, Private.', WICK); return true; }
          if (F.flag('tookMirror')) return 'A shaving mirror and a hand mirror. The brass glass sits heavy in his pocket, borrowed from an old man who trusted him.';
          // Beat 2: the rat sits on the case and guards it. Edgar has to move it first
          // (first draft, December 15).
          if (!F.flag('ratEaten')) {
            F.say('The rat sits square on the lid of the case. When Edgar\'s hand comes near, it stops gnawing and shows him a row of yellow teeth. The glass stays where it is.');
            return true;
          }
          F.flag('tookMirror', true);
          F.say('Edgar pockets the brass one: the only glass in the case blessed, and the only one clean.');
          F.give('mirror');
          return true;
        }
      },
      urns: {
        name: 'Urn shelves',
        at: { x: 250, y: 446 },
        face: 'left',
        look: 'Rows of clay urns labelled in the same tiny hand: names, dates, and one that reads, "unknown, very polite."',
        take: 'A coat, a mask, a lantern: fine. He draws the line at stealing someone\'s uncle.'
      },
      desk: {
        name: 'Desk and burning ledger',
        at: { x: 474, y: 436 },
        pageId: 'shed-ledger',
        page: { id: 'shed-ledger', text: 'Tucked between the last entry and the back board is one clean leaf of heavy paper. Wicker was saving it for someone. Edgar claims the honour.' },
        look: 'Wicker\'s burning ledger. Forty years of names, the handwriting shrinking each winter as if he were conserving paper.',
        use: function (held) {
          if (held) return false;
          return 'He is not writing his own name in a burning ledger. Not even sure which one he\'d use.';
        }
      },
      lectern: {
        name: 'Lectern',
        at: { x: 742, y: 440 },
        look: 'A Book of Vigils lying open to book nine: "The escort is counted with the dead until the pyre is lit." Underlined twice in ink. Apparently it comes up.'
      },
      cassock: {
        name: 'Spare cassock',
        at: { x: 852, y: 448 },
        look: 'A spare cassock hanging on a peg, patched neatly at both elbows.',
        take: 'One stolen uniform is a disguise. Two is a wardrobe problem.'
      },
      trapdoor: {
        name: 'Trapdoor',
        at: { x: 640, y: 486 },
        face: 'left',
        look: 'Heavy planks fitted with an iron ring. The ossuary lies underneath: whatever the fire leaves behind. The boards around the frame are black and soft with damp.',
        use: function (held) {
          if (held) return false;
          if (beat1(F.state)) { F.say('No place down there for the living, Private. I barely go down myself.', WICK); return true; }
          // Beat 2, alone: the first try lifts it an inch; after that he climbs down (js/scenes/connect.js).
          if (!F.flag('trapTried')) {
            F.flag('trapTried', true);
            return 'He lifts the ring an inch. Cold rot rises through the seam. He lowers it without a sound.';
          }
          F.lines([[null, 'Edgar hauls the trap door back, lifts Wicker\'s lantern off its hook, and climbs down.']]);
          F.whenQuiet(function () { F.go('ossuary'); });
          return true;
        }
      },
      window: {
        name: 'Window',
        at: { x: 604, y: 436 },
        look: 'Through the smeared pane: the pyre, the cart, and Wicker chatting warmly to the pine boxes.'
      },
      wicker: {
        name: 'Keeper Wicker',
        at: { x: 650, y: 470 },
        face: 'right',
        look: 'Keeper Wicker, old as the shelves, entering names in the burning ledger by candlelight. He has not looked up yet. He does not need to.',
        talk: function () {
          var f = F.state.flags;
          if (!f.metWicker1) {
            f.metWicker1 = true;
            F.lines([
              [WICK, 'You\'re early, Private. Tonight\'s dead are still heading up to the gate for their signature.'],
              ['Edgar', 'Private Morrow. Wanted to see where they were bound.'],
              [WICK, 'Here. Everyone comes here. Most of them only once.']
            ]);
            return true;
          }
          F.say('Off you go, Private. I\'ll see you when the cart comes back from the gate. I see everyone when the cart comes back.', WICK);
          return true;
        },
        use: function (held) {
          if (held === 'knife') return 'An old man with a pen, in his own shed, recording the dead. Edgar leaves the knife on his belt.';
          return false;
        },
        voice: 'Not on the Keeper. Whatever Edgar is, he is not that.'
      },
      rat: {
        name: 'Rat',
        at: { x: 560, y: 440 },
        face: 'right',
        look: 'A fat rat crouched on the Keeper\'s strongbox, gnawing something Edgar prefers not to identify.',
        // Pick up: it bites, bolts under the trap door, and dies down there (ratEaten, carried
        // into Beat 2). The bite lines and the Keeper's line are first drafts (December 15); the
        // rest is Nathan's text.
        take: function () {
          var L = [
            [null, 'Edgar grabs for the rat. It sinks its teeth into his wool cuff, drops off the strongbox, and streaks across the planks.', function () { F.flag('ratEaten', true); F.render(); }],
            ['Edgar', 'Gah! Filthy little biter!'],
            [null, 'Edgar shakes his hand hard. Two small holes in the wool. Under them, two dark beads well up on his wrist. Slowly. Too slowly.'],
            [null, 'It squeezes through the gap beside the trap door and vanishes. Under the floor, it lets out one sharp squeal, followed by a frantic scramble of claws. Then quiet.']
          ];
          if (beat1(F.state)) L.push([WICK, 'Under the floor? Then that\'s the last of him. Nothing that goes down there comes back up.']);
          F.lines(L);
          return true;
        },
        talk: 'Edgar wishes it a pleasant evening. Easily the warmest exchange he\'s had since dusk.',
        voice: function () {
          if (beat1(F.state)) return 'Not with the Keeper three paces away.';
          F.flag('procName', 'shed');
          F.Procedure.start(shedProcedure, 'the rat');
          return true;
        }
      }
    }
  });

  // The voice needs a living ear. On anything else in the shed, it points the player to the
  // only one in the room (first draft, December 14).
  (function () {
    var hs = F.scenes.shed.hs;
    Object.keys(hs).forEach(function (k) {
      if (k !== 'rat' && k !== 'wicker' && hs[k].voice === undefined) {
        hs[k].voice = function () {
          if (beat1(F.state)) return 'Not with the Keeper in the room.';
          if (F.state.flags.ratEaten) return 'The only living ear this room ever had went under the floor, and nothing living came back up.';
          return 'The voice wants a living ear. In this room, the only one belongs to the rat on the strongbox.';
        };
      }
    });
  })();
})();
