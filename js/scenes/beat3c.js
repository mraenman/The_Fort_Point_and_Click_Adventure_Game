/* The Fort: Beat 3C, round the wall. Two screens: the wall ditch and the stores door.
   Design: "The Fort: Beat 3 (draft)", Beat 3C draft 1. All lines here are stand-ins until
   the dialogue pass.

   Two kinds of run come here (state.flags.run3c):
     'gate': a voice escape at the gate in Beat 1. Night, before the burial. Edgar still wears
             Morrow's mask and carries everything he had.
     'lamp': the lamp Procedure in Beat 3 (or a marked run, which Wren sends straight to it).
             The dim hour this world calls dawn. His mask melted in the tent.
     'road': a run for the wall from the road at dawn, after the vigil (js/scenes/dawn.js).
             He has Morrow's mask. Dunmore has entered him as a deserter, and going back
             along the lamp line means meeting Dunmore and his rifle.
   Inside the game this is beat 4; the player sees it as "Beat 3C".

   The chain:
     1. Lamp eight lights the last stretch to the ramp, and Parker watches it from the wall
        walk. Edgar throws the coat over the lamp head from the edge of the light.
     2. Parker calls the dark lamp, writes it in the lamp book, and sends for the lamplighter.
     3. Corus comes down the ramp, sees a shadow in the dark at lamp eight, and will not light
        it without a Keeper's blessing. He puts down his can and his docket, runs back up the
        ramp, and his mask falls at the edge of the dark. Parker goes with him for the Keeper.
     4. Edgar is alone, so Shegra stands in the new dark.
     5. Edgar takes the can and the docket, and hooks the brass mask out of the dark with the
        knife. (A bare hand in that dark: Taken, as unlit.)
     6. At the stores hatch, Millman wants a docket, a can, and Corus's own mask: an army mask
        is not Corus. One out, one back. The door opens.
     7. Inside, his own pack is on a shelf. Corus comes back. One out, two back. The bell.

   The voice: only Parker can hear it from the ditch (Corus is never on screen outside the
   cut scene, and Millman is the only man who can open the door). Millman calls the steps
   from the stores door. The window is the dark in the angle of the stair. A missed window
   hangs Edgar from the stores hoist. An escape kills Parker, and Millman has heard the voice:
   at the hatch, Edgar panics, and the docket still gets him through.

   Painted art: assets/painted/ditch_bg.jpg, ditch_fg.webp, stores_bg.jpg, stores_inside.jpg,
   lamp8_*.webp, and the figures in js/beat3c_art.js (tools/cut_beat3c.py). */
(function () {
  'use strict';

  var F = window.Fort;
  var A = function () { return F.art; };

  var PARKER = 'Parker';
  var DUN = 'Corporal Dunmore';
  var CORUS = 'Corus';
  var MILLMAN = 'Millman';

  // ---------- Endings ----------

  F.endings['hoist-procedure'] = 'Hoisted, as stores';

  function defineEndings() {
    var D = F.Deaths;
    D.define('seen-lit', {
      title: 'Seen, as lit',
      body: 'Parker follows the book to the comma. He calls the lamp, calls the man beneath it, and fires once. Then he logs all three in the same crisp hand: "Lamp eight, lit. Man, in it. Man, down."',
      button: 'Return to the edge of the light'
    });
    D.define('undocketed', {
      title: 'Received, as undocketed',
      body: 'Millman does not even bother calling the guard. He chalks "one man, no docket" into the stores book, rings for two porters, and processes Edgar like cargo: weighed, tagged, and locked in the cells beneath the east wall. By sunrise the tag carries his real name. The Stores Ordinance has no form for returning an unscheduled delivery.',
      button: 'Return to before the knock'
    });
    // The lamp run, with his hand over his face (see bareFace below).
    D.define('examined', {
      title: 'Examined, as patient',
      body: 'Corus keeps hold of the wrist the whole time, the way a man keeps hold of a mooring rope, and is commended for it. Parker logs the rest from the wall walk: "Lamp eight, dark. Man, identified. Man, down."',
      button: 'Return to before the coat'
    });
    D.define('veiler', {
      title: 'Hanged, as heretic',
      body: 'The Keeper comes for the blessing and stays for the trial. It takes eleven minutes, most of them spent finding the right page. They hang Edgar from the stores hoist with his hand tied over his face, which the Keeper calls fitting and the storekeeper calls a waste of good rope.',
      button: 'Return to before the coat'
    });
    D.define('shadow-faced', {
      title: 'Burned, as Shadow-Bound',
      body: 'From forty feet up, a man under a lamp with his hand over his face has no face at all, only a shadow where one should be. Parker knows the Catechism, and he knows what wears a shadow for a face. He does not fire. He rings the bell, and the fort runs the Doctrine Procedure for the Shadow-Bound from step one, without rushing, all the way to the pyre.',
      button: 'Return to the edge of the light'
    });
    D.define('described', {
      title: 'Seen, as described',
      body: 'Millman does not ring for the guard. He leans out of the hatch, takes Edgar\'s wrist in one fat hand, and holds the hatch lamp up to his face with the other. The description from the tent is pinned beside the stores book. It is a good likeness.',
      button: 'Return to before the knock'
    });
  }

  // ---------- Layout (scene units, 960 x 540) ----------

  // The ditch. The painted ground meets the wall at about y 372.
  var DITCH_WALK = { x1: 20, x2: 940, y1: 384, y2: 528, s1: 0.9, s2: 1.22 };
  var STORES_WALK = { x1: 120, x2: 900, y1: 426, y2: 532, s1: 1.2, s2: 1.4 };
  function sAt(w, y) { return w.s1 + (y - w.y1) * (w.s2 - w.s1) / (w.y2 - w.y1); }

  var LAMP7 = { x: 190, y: 385 };                  // painted, at the left
  var LAMP8 = { x: 662, y: 386, h: 232 };          // base point and height of lamp eight
  var LIGHT_EDGE = 548;                            // how far right Edgar can go while Parker watches
  var STAIRDARK = { x: 528, y: 392 };              // the dark in the angle of the stair foot
  var RAMP_FOOT = { x: 790, y: 392 };
  var CACHE = { x: 784, y: 398 };                  // Corus's can and docket
  var MASK_AT = { x: 724, y: 400 };                // his mask, at the edge of the dark
  var SHEGRA_AT = { x: 626, y: 393 };
  var CORUS_AT = { x: 782, y: 392 };

  // Parker on the wall walk. His feet are behind the stone lip of the walk, so the bottom of
  // his figure is clipped (the clip is in his own units, so it moves with him).
  var WALL_Y = 122;
  var PARKER_S = 0.5;
  var PARKER_PATROL = 606;
  var PARKER_WRITE = 880;

  // The stores door.
  var HATCH = { x: 554, y: 260, w: 46, h: 44 };    // the open hatch in the painted door
  var MILLMAN_AT = { x: 578, y: 320, s: 0.94 };
  var KNOCK = { x: 500, y: 434 };

  // ---------- Who is where ----------

  function parkerOnWall(s) {
    var f = s.flags;
    if (f.parkerDead || f.parkerGone) return false;
    if (F.Procedure.active && f.procVictim === PARKER) return false;
    return true;
  }
  // The patrol watches the last stretch while lamp eight burns.
  function watched(s) { return parkerOnWall(s) && !s.flags.lamp8Out && !s.flags.parkerWriting; }
  // Shegra: only when Edgar is truly alone with her.
  function shegraHere(s) {
    var f = s.flags;
    if (f.shegraStair) return 'stair';
    if (f.shegra8 && !f.corusHere && !parkerOnWall(s)) return 'lamp8';
    return null;
  }

  // The lamp run: his mask melted in the tent, so until he puts on Corus's brass mask he
  // walks with one hand over his face (js/actor.js shows the hand-over-face frames then).
  function bareFace(s) { return !s.flags.wearBrass && !F.has('mask'); }

  // ---------- The wall ditch ----------

  function lampImage(kind) {
    var L = F.LAMP8[kind];
    var w = L.w * LAMP8.h, h = L.h * LAMP8.h;
    return '<image href="' + L.src + '" x="' + (LAMP8.x - L.ax * w).toFixed(1) + '" y="' + (LAMP8.y - h).toFixed(1) +
      '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"/>';
  }

  // A painted prop on the ground (js/beat3c_art.js), by its bottom middle, with a shadow under it.
  function prop(hs, name, at) {
    var P = F.PROPS3C[name];
    return '<g data-hs="' + hs + '" data-key="' + hs + '" data-depth="' + at.y + '">' +
      // A wider area to click than the picture itself.
      '<rect x="' + (at.x - P.w / 2 - 10).toFixed(1) + '" y="' + (at.y - P.h - 8).toFixed(1) + '" width="' + (P.w + 20) + '" height="' + (P.h + 16).toFixed(1) + '" fill="transparent"/>' +
      '<ellipse cx="' + at.x + '" cy="' + at.y + '" rx="' + (P.w * 0.45).toFixed(1) + '" ry="3.5" fill="#000" opacity="0.45"/>' +
      '<image href="' + P.src + '" x="' + (at.x - P.w / 2).toFixed(1) + '" y="' + (at.y - P.h + 2).toFixed(1) + '" width="' + P.w + '" height="' + P.h + '"/></g>';
  }

  function parkerClip() {
    // Hide what is below the stone lip of the wall walk (y 109), in Parker's own units.
    var cut = (WALL_Y - 109) / PARKER_S;
    return '<clipPath id="wallclip" clipPathUnits="userSpaceOnUse"><rect x="-400" y="-1000" width="800" height="' + (1000 - cut).toFixed(1) + '"/></clipPath>';
  }

  function ditchSvg(s) {
    var art = A();
    var f = s.flags;
    var out = art.open();
    out += '<defs>' + parkerClip() +
      '<radialGradient id="darkpool"><stop offset="0" stop-color="#030406" stop-opacity="0.85"/><stop offset="1" stop-color="#030406" stop-opacity="0"/></radialGradient></defs>';
    out += art.area('wall', 'M0 0 H960 V300 L740 372 H0 Z');
    out += art.area('stair', 'M300 372 V130 L334 72 L352 72 L512 330 V372 Z');
    out += art.rect('lamp7', 146, 152, 82, 230);
    out += art.area('ramp', 'M738 368 L960 272 V350 L800 404 Z');
    out += art.rect('barrel', 10, 420, 165, 100);
    out += art.rect('wallwalk', 0, 60, 960, 62);

    // The dark in the angle of the stair: the one patch of dark this side of lamp eight.
    out += '<g data-hs="stairdark" data-depth="' + (STAIRDARK.y - 30) + '">' +
      '<ellipse cx="' + STAIRDARK.x + '" cy="' + (STAIRDARK.y - 34) + '" rx="34" ry="52" fill="url(#darkpool)"/></g>';

    // Lamp eight.
    var kind = f.coatOnLamp ? 'coat' : f.lamp8Out ? 'dark' : 'lit';
    if (!f.lamp8Out && !f.coatOnLamp) {
      out += '<g pointer-events="none"><ellipse cx="' + LAMP8.x + '" cy="' + (LAMP8.y + 6) + '" rx="120" ry="20" fill="url(#lampglow)"/>' +
        '<circle cx="' + LAMP8.x + '" cy="' + (LAMP8.y - LAMP8.h * 0.8).toFixed(1) + '" r="74" fill="url(#lampglow)"/></g>';
    }
    out += '<g data-hs="lamp8" data-depth="' + LAMP8.y + '">' +
      '<rect x="' + (LAMP8.x - 22) + '" y="' + (LAMP8.y - LAMP8.h) + '" width="44" height="' + (LAMP8.h + 4) + '" fill="transparent"/>' +
      lampImage(kind) + '</g>';

    // The dark at lamp eight once it is out: thicker than dark should be.
    if (f.lamp8Out) {
      out += '<g data-hs="dark8" data-key="dark8" data-exit="fade:900" data-depth="' + (LAMP8.y + 2) + '" transform="translate(' + (LAMP8.x - 14) + ' ' + (LAMP8.y + 6) + ') scale(0.62)">' +
        '<ellipse cx="0" cy="2" rx="150" ry="38" fill="#05060a" opacity="0.5"/>' +
        '<ellipse cx="0" cy="0" rx="110" ry="24" fill="#05060a" opacity="0.75"/>' +
        '<path d="M-92 0 Q-80 -110 -34 -76 Q-14 -170 28 -88 Q62 -124 88 0 Z" fill="#07080c" opacity="0.7"/></g>';
    }

    // What Corus left: his can and docket at the foot of the ramp, his mask at the edge of the dark.
    if (f.canDown && !(F.has('oilcan') && F.has('docket'))) out += prop('cache', 'corus_can_docket', CACHE);
    if (f.maskDown && !F.has('brassmask')) out += prop('brassmask', 'corus_mask_ground', MASK_AT);

    // Shegra.
    var sh = shegraHere(s);
    if (sh) {
      var at = sh === 'stair' ? STAIRDARK : SHEGRA_AT;
      var ss = F.shegraScale(sAt(DITCH_WALK, at.y));
      out += A().sprite('shegra', at.x, at.y, { hs: 'shegra', scale: ss, who: 'Shegra', key: 'shegra', enter: 'fade:1600', exit: 'fade:700', flip: s.edgar.x < at.x });   // she faces Edgar (the picture faces right)
    }

    // Corus, on his way down, and frightened.
    if (f.corusHere === 'coming') {
      out += art.sprite('corus', CORUS_AT.x, CORUS_AT.y, {
        scale: sAt(DITCH_WALK, CORUS_AT.y), flip: true, who: CORUS, key: 'corus',
        enter: 'path:1010/262/0.86,905/306/0.88', exit: 'cut', to: { key: 'corus-fright', exit: 'cut' }
      });
    } else if (f.corusHere === 'fright') {
      out += art.sprite('corus_fright', CORUS_AT.x, CORUS_AT.y, {
        scale: sAt(DITCH_WALK, CORUS_AT.y), flip: true, who: CORUS, key: 'corus-fright',
        from: { key: 'corus', enter: 'cut' }, exit: 'path:905/306/0.88,1010/258/0.86:fast'
      });
    }

    // Parker on the wall walk: watching the ditch, or writing at the end of the walk.
    if (parkerOnWall(s)) {
      var clip = ' clip-path="url(#wallclip)"';
      if (!f.parkerWriting) {
        out += art.sprite('parker', PARKER_PATROL, WALL_Y, {
          hs: 'parker', scale: PARKER_S, flip: true, who: PARKER, key: 'parker', shadow: false, warmth: 0.45, noTurn: true,
          attrs: clip, to: { key: 'parker-write', exit: 'cut' }
        });
      } else {
        out += art.sprite('parker_write', PARKER_WRITE, WALL_Y, {
          hs: 'parker', scale: PARKER_S, who: PARKER, key: 'parker-write', shadow: false, warmth: 0.45, noTurn: true,
          attrs: clip, from: { key: 'parker', enter: 'move:' + (PARKER_PATROL - PARKER_WRITE) + ':walk' }, exit: 'move:220:walk'
        });
      }
    }

    // The Procedure's window: the dark in the angle of the stair.
    if (F.Procedure.active && f.procWindow && f.procName === '3c') {
      out += '<ellipse class="window-cue" cx="' + STAIRDARK.x + '" cy="' + (STAIRDARK.y - 34) + '" rx="34" ry="54" fill="none" stroke="#a8d8c8" stroke-width="2.5"/>';
    }
    return out + '</svg>';
  }

  // While Parker watches, Edgar cannot go past the edge of lamp eight's light.
  DITCH_WALK.clamp = function (x, y) {
    if (F.state && watched(F.state)) return { x: Math.min(x, LIGHT_EDGE), y: y };
    return { x: x, y: y };
  };

  // ---------- Starting Beat 3C ----------

  var LEDGER_LAMP = 'Examination tent, first light. Escort "Morrow" proved shadow-bound by the shriving lamp. Torched the tent. Bare face observed by examiner, pen guard, and one detainee. Signed, Examiner-Confessor A. Wren.';
  var LEDGER_GATE = 'The gate, fourth bell. Gate sentry murdered on duty by an unknown man wearing Captain Vinson\'s patch. Subject is shadow-bound. Entered the dark at the wall foot and did not emerge on our side. Signed, Sgt. A. Pike.';

  // carry: the state at the end of the run that comes here, or null to start fresh.
  // from: 'gate' or 'lamp' (see the top of this file).
  F.startBeat3C = function (carry, from) {
    from = from || 'lamp';
    F.start3C = { carry: carry ? JSON.stringify(carry) : null, from: from };
    var s = F.newState();
    s.beat = 4;
    s.scene = 'ditch';
    s.flags.run3c = from;
    if (carry) {
      s.inv = JSON.parse(JSON.stringify(carry.inv));
      s.ledger = carry.ledger.slice();
      s.change = carry.change;
      s.hintsUsed = carry.hintsUsed;
      s.pages = carry.pages;
      s.pagesFound = JSON.parse(JSON.stringify(carry.pagesFound));
      ['marked', 'escapes', 'voiceUsed'].forEach(function (k) { if (carry.flags[k]) s.flags[k] = carry.flags[k]; });
    } else if (from === 'gate' || from === 'road') {
      s.inv = { items: ['knife', 'uniform', 'mask', 'lantern', 'oil'], facts: ['vinson', 'shadowlight', 'procedure'], orders: [] };
      s.ledger = [LEDGER_GATE];
      s.change = 1;
      s.flags.marked = true;
      if (from === 'gate') s.flags.voiceUsed = true;   // he used it at the gate
    } else {
      s.inv = {
        items: ['knife', 'uniform', 'notice', 'manifest'],
        facts: ['vinson', 'shadowlight', 'procedure', 'coffinsInside', 'catechism'],
        orders: ['gateOrders']
      };
      s.ledger = [LEDGER_LAMP];
      s.change = 1;
      s.flags.marked = true;
    }
    // The lamp run: his mask melted in the tent.
    if (from === 'lamp') s.inv.items = s.inv.items.filter(function (id) { return id !== 'mask' && id !== 'oil'; });
    if (s.inv.facts.indexOf('procedure') < 0) s.inv.facts.push('procedure');
    s.edgar = { x: 380, y: 470, face: 'right' };
    F.state = s;
    F.ui.verb = 'walk';
    F.ui.held = null;
    F.ui.disabled = {};
    F.ui.busy = false;
    F.ui.dialogue = null;
    if (F.clearSpeech) F.clearSpeech();
    F.meta.reached3C = true;
    F.saveMeta();
    F.resetView();
    F.renderLog(true);
    F.hideOverlay();
    F.render();
    var L = from === 'gate' ? [
      [null, 'The lamp line stretches past posts five and six along the east wall, then drops into a dry ditch. Edgar follows it through the dark, a dead man behind him and his description drying in the ledger.']
    ] : from === 'road' ? [
      [null, 'Edgar tumbles into the east ditch at a sprint and flattens himself against the stone. Back on the road, Dunmore is no doubt writing the word "deserter" in spotless copperplate.']
    ] : [
      [null, 'Edgar vaults the pen rails through boiling smoke, bare face shielded in his hands, rounds the wall corner, and drops into the east ditch. Behind him, the tent burns neatly to the ground.']
    ];
    L.push([null, 'The dry ditch tracks the foot of the east wall. A stone stair climbs to the parapet walk. Past the stair, lamp eight floods the final stretch before a timber ramp leading up to the stores door, where empty coffins go home.']);
    L.push([PARKER, 'Lamp seven, lit. Lamp eight, lit.']);
    L.push([null, 'High on the wall walk, a patrolman with a lantern calls each post as he passes, then halts above lamp eight to sweep the ditch below. Nobody crosses that pool of light unseen.', function () { F.give('lampBook'); }]);
    F.lines(L);
  };

  // ---------- Lamp eight ----------

  function lamp8Use(held) {
    var f = F.state.flags;
    if (f.lamp8Out) {
      if (held === 'lantern' || held === 'oilcan' || held === 'oil') return 'Relight it with a shadow coiled inside? Even Edgar respects that particular rule.';
      if (held === 'uniform') return 'Already dead. The coat has suffered enough tonight.';
      return false;
    }
    if (held === 'knife') return 'The blade can\'t reach the wick through iron and glass, and smashing a lamp head down here would echo to the barracks.';
    if (held === 'lantern') return 'More flame is the last thing this ditch needs.';
    if (held === 'oil') {
      return F.Deaths.dare('oil8',
        [[null, 'Edgar pulls the cork from the pyre oil and pauses. Oil on a lit lamp. He pushes the cork back in.']],
        [[null, 'Edgar flicks a splash of pyre oil across the lamp head from the rim of the light. The wick gulps it down and flares twice as bright.'], [PARKER, 'Lamp eight, very lit.']],
        'seen-lit');
    }
    if (held === 'uniform') { coatOnLamp(); return true; }
    return false;
  }

  // The chain, steps 1 to 4: the coat, the lamp book, the lamplighter, and Shegra.
  function coatOnLamp() {
    var f = F.state.flags;
    var dead = !!f.parkerDead;
    var bare = bareFace(F.state);
    var snap = bare ? F.snapshot() : null;   // for the deaths in Corus's question: back to before the coat
    F.ui.busy = true;
    var L = [
      [null, bare
        ? 'Edgar shrugs out of the dead man\'s coat one-armed, which takes longer than it should and looks worse, edges up to the light, and casts it over the lamp head like a hood.'
        : 'Edgar shrugs out of the dead man\'s coat, edges up to the light, and casts it clean over the lamp head like a hood.', function () { F.flag('coatOnLamp', true); F.render(); }],
      [null, 'Hot glass hisses. Trapped beneath heavy wool, the flame chokes, coughs once, and dies. Thin smoke curls out the collar.'],
      [null, 'He snatches the coat back before smoke gives him away. Warm through the lining, scorched black at the hem. He pulls it back on.', function () {
        F.flag('coatOnLamp', false);
        F.flag('lamp8Out', true);
        F.flag('coatScorched', true);
        F.render();
      }]
    ];
    if (!dead) {
      L.push([PARKER, 'Lamp eight, dark.']);
      L.push([null, 'Parker drops the words like a gavel, marches to the end of the wall walk, sets his lantern on the parapet, and opens the lamp book. Dark lamps get logged before boots move.', function () { F.flag('parkerWriting', true); F.render(); }]);
      L.push([PARKER, 'Lamplighter! Lamp eight!']);
      L.push([null, 'At the top of the ramp, a bolt slams back. A docket scratches out. One man is chalked OUT.']);
    } else {
      L.push([null, 'Nobody calls it from above. Nobody is left on the wall to call it.']);
      L.push([null, 'Up at the stores hatch, someone notices the ramp light die. A bolt slams back. A docket scratches out. One man is chalked OUT.']);
    }
    L.push([null, 'An elderly man in a long oilskin shuffles down the ramp carrying a brass oil can, a rag tucked in his belt, and a brass mask bouncing on a strap against his chest. He mutters his pace count under his breath, then freezes dead at the bottom of the timber.', function () { F.flag('corusHere', 'coming'); F.render(); }]);
    var L2 = [];
    L2.push([null, 'The dark around lamp eight sits too heavy for night air. Something inside it has shape, and it is staring straight at him.', function () { F.flag('corusHere', 'fright'); F.render(); }]);
    L2.push([CORUS, 'No. Oh, no. Shadow in the lamp. Not without the Keeper. Nobody lights a shadowed post without a Keeper\'s blessing!', function () { F.give('blessing'); }]);
    L2.push([null, 'He sets the brass can down at the foot of the ramp as gingerly as powder, laying his docket flat across the lid.', function () { F.flag('canDown', true); F.render(); }]);
    L2.push([null, 'Then he scrambles back up the ramp faster than his knees approve. The brass mask swings wide, snags a railing post, and snaps its strap. It bounces down the boards and rolls right to the lip of the dark.', function () {
      F.flag('corusHere', null);
      F.flag('maskDown', true);
      F.render();
    }]);
    if (!dead) {
      L2.push([CORUS, 'Parker! Parker! Shadow in eight!']);
      L2.push([null, 'Above them, Parker snaps the lamp book shut. Two lanterns bob off down the parapet toward the chapel, bound for a Keeper, a blessing, and the paperwork authorizing both.', function () { F.flag('parkerGone', true); F.render(); }]);
    } else {
      L2.push([CORUS, 'Parker? Parker! Where\'s the patrol?']);
      L2.push([null, 'Silence along the stone. Corus hurries off along the inner walk instead, shouting for a Keeper.']);
    }
    L2.push([null, 'The ditch settles quiet. Edgar stands alone.', function () { F.flag('shegra8', true); F.render(); }]);
    L2.push(['Shegra', 'Edgar.']);
    L2.push([null, 'She stands inside the black around lamp eight, hands folded neat, one stride from the fallen brass mask, smiling as though she placed it there herself.']);
    L2.push([null, 'The shadow is welcome to lamp eight. Nobody will set foot near it now, which suits Edgar fine. Everything he wants lies at the rim: an oil can, a docket, and an old man\'s brass face.']);
    if (!bare) {
      F.lines(L.concat(L2));
      F.whenQuiet(function () { F.ui.busy = false; F.render(); });
      return;
    }
    // A soldier in a mask by a lamp is furniture. A man with his hand over his face is a question.
    L.push([null, 'Then he spots Edgar: a soldier in a scorched coat beside a dead lamp, one hand clamped over his face.']);
    L.push([CORUS, 'You. Soldier. What\'s the matter with your face? Why are you hiding it from the Light?']);
    F.lines(L);
    F.whenQuiet(function () { corusAsks(L2, snap); });
  }

  // Corus's question (lamp run only). Three answers make Corus decide Edgar is a fool, and the
  // chain goes on. Two are deaths. The Veilers and the sign of the Lamp are the game's own.
  function corusAsks(rest, snap) {
    function fool(reply) {
      F.endDialogue();
      F.ui.busy = true;
      F.lines(reply.concat([
        [null, 'Corus decides Edgar is a fool. It is the kindest verdict anyone has passed on him all night.'],
        [null, 'Then the old man looks past him, at lamp eight.']
      ], rest));
      F.whenQuiet(function () { F.ui.busy = false; F.render(); });
    }
    function die(lines, id) {
      F.endDialogue();
      F.ui.busy = true;
      F.lines(lines);
      F.whenQuiet(function () { F.ui.busy = false; F.Deaths.end(id, snap); });
    }
    F.dialogue('Answer Corus', [
      {
        text: 'Burns. The lamp in the tent went up.',
        then: function () { fool([[CORUS, 'Burned? Then what are you doing down a ditch, you great fool? Go and bother the surgeon.']]); }
      },
      {
        text: 'Shaving accident.',
        show: function () { return F.has('knife'); },
        then: function () { fool([[CORUS, 'At this hour? With what, a shovel?']]); }
      },
      {
        text: 'Make the sign of the Lamp.',
        say: false,
        then: function () {
          fool([
            [null, 'Edgar raises his free hand to the dead lamp, palm open, the way every child is taught. Every child is taught to use two.'],
            [CORUS, 'Half a sign? That\'s how the Veilers... no. No, you\'re just a fool, aren\'t you.']
          ]);
        }
      },
      {
        text: 'Toothache.',
        then: function () {
          die([
            [CORUS, 'Toothache? My old dad pulled his own with a hoist hook. Let\'s have a look.'],
            [null, 'Before Edgar can step back, Corus hooks two oily fingers round his wrist and pulls. The old man is stronger than his knees.'],
            [null, 'He looks at the face, then up the ramp at the description pinned beside the stores book, then at the face again.'],
            [CORUS, 'Parker! Parker, it\'s him!']
          ], 'examined');
        }
      },
      {
        text: '"Let the unworthy veil their faces before the Lamp."',
        then: function () {
          die([
            [null, 'Corus goes the colour of candle wax.'],
            [CORUS, 'Where did you learn that? That\'s the Veilers\' verse. They burned the Veilers\' books in my grandfather\'s day, and hanged the ones who\'d learned it by heart.'],
            [CORUS, 'Parker! Parker! There\'s a Veiler in the ditch!']
          ], 'veiler');
        }
      }
    ]);
  }

  // The lantern (gate run): shadows hate moving light, as on the lamp line. Swung, it pushes
  // the dark back from the mask for long enough to snatch it. The dark comes back after.
  function lanternForMask() {
    if (F.has('brassmask')) return 'The dark recoils a yard and waits. Nothing left at its edge that he needs.';
    F.lines([
      [null, 'Edgar swings his lantern in a tight arc, eyes nailed to the dirt, just as he did at lamp four. The dark flinches back a yard from the moving flame.'],
      [null, 'He grabs the brass mask by its snapped strap. The dark glides right back where it stood, completely unbothered. It has all night.', function () { F.give('brassmask'); F.render(); }]
    ]);
    return true;
  }

  // ---------- The voice: Parker, with Millman calling the steps ----------

  var ditchProcedure = {
    id: '3c',
    kill: [
      [null, 'Edgar opens his mouth, and the thing under his ribs answers before he can clamp his jaw.'],
      [null, 'Up on the wall walk, Parker\'s lantern freezes. Then it pitches over the parapet, spinning end over end until it shatters on the ditch stones. Parker never follows it down. Nothing remains of him to fall.'],
      [null, 'Edgar drops to one knee in the dirt. Up the ramp, the stores bell starts clanging.']
    ],
    steps: [
      { who: MILLMAN, say: 'Stores! Wall\'s gone quiet! Doctrine Procedure for the Shadow-Bound. Step one. Identify. Something down in the east ditch!', narr: 'Lanterns flood the top of the ramp, spilling yellow light down the timber.', vision: 78, dur: 5500 },
      { who: MILLMAN, say: 'Step two. Light the ditch. Every inch of it!', narr: 'A lantern starts down the ramp. Seconds from now, no dark will survive on this side of lamp eight except the sharp angle beneath the stair.', vision: 62, dur: 6000 },
      { who: MILLMAN, say: 'Step three. Restrain.', sys: 'He can no longer use anything.', vision: 50, disable: ['use'], dur: 5000 },
      { who: MILLMAN, say: 'Step four. Silence the voice.', sys: 'He can no longer talk.', vision: 40, disable: ['talk'], dur: 5000 },
      { who: MILLMAN, say: 'Step five. Sentence. The hoist will do. Shorter walk.', vision: 24, dur: 4500 },
      { who: MILLMAN, say: 'Step six. Execute.', vision: 12, dur: 4500 }
    ],
    window: {
      step: 1,
      hotspot: 'stairdark',
      verb: 'use',
      cue: 'One tight pocket of black remains under the stair angle. Still within reach.',
      missed: 'The lantern reaches the foot of the ramp, and light floods the angle under the stair.'
    },
    escape: function () {
      F.state.change += 1;
      F.flag('parkerDead', true);
      F.flag('heardVoice', true);
      F.flag('escapes', (F.flag('escapes') || 0) + 1);
      F.addLedger('East ditch. Patrolman Parker, killed on the wall walk by the voice. Shadow-bound suspect not recovered from the ditch. Lamp eight, lit. Signed, Storekeeper J. Millman.');
      F.state.edgar = { x: STAIRDARK.x + 30, y: STAIRDARK.y + 18, face: 'left' };
      F.ui.busy = true;
      F.lines([
        [null, 'Edgar throws himself sideways into the stair angle where the black sits deepest. Lanterns sweep the ramp and find bare stone.', function () { F.flag('shegraStair', true); F.render(); }],
        ['Shegra', 'Edgar.'],
        [null, 'He refuses to look up. Something inside him snaps free and stays behind with her, cold and sharp as a pulled root.', function () { F.flag('shegraStair', false); F.render(); }],
        [null, 'The lanterns retreat up the ramp. The stores bell clangs on, slows, and dies. Millman heard the voice. Nobody walks that parapet tonight.']
      ]);
      F.say('Something in Edgar has changed. It will not change back.', 'sys');
      F.whenQuiet(function () { F.ui.busy = false; F.render(); });
    },
    death: {
      id: 'hoist-procedure',
      title: 'Hoisted, as stores',
      text: 'They hang him from the stores hoist, since it stands closer than the gate beam and the Ordinance fails to specify which beam. Millman chalks him into the stores book under BACK, then rubs it out, because nobody ever signed him OUT.'
    }
  };

  function voiceOnParker() {
    if (F.state.flags.lamp8Out) return 'Parker is already gone down the wall.';
    F.flag('procName', '3c');
    F.Procedure.start(ditchProcedure, PARKER);
    return true;
  }

  // ---------- The ditch ----------

  F.scene('ditch', {
    name: 'The wall ditch',
    bg: 'assets/painted/ditch_bg.jpg',
    fg: 'assets/painted/ditch_fg.webp',
    svg: ditchSvg,
    walk: DITCH_WALK,
    lights: function (s) {
      var l = [{ x: LAMP7.x, y: LAMP7.y, r: 170 }];
      if (!s.flags.lamp8Out) l.push({ x: LAMP8.x, y: LAMP8.y + 4, r: 175 });
      return l;
    },
    entry: function (from) {
      if (from === 'stores') return { x: RAMP_FOOT.x, y: RAMP_FOOT.y + 10, face: 'left' };
      return { x: 380, y: 470, face: 'right' };
    },
    speakerAnchor: function (who) {
      var f = F.state.flags;
      if (who === PARKER) return f.parkerWriting ? { x: PARKER_WRITE, y: 40 } : { x: PARKER_PATROL, y: 40 };
      if (who === MILLMAN) return { x: 900, y: 200 };
      if (who === CORUS) return f.corusHere ? { x: CORUS_AT.x, y: CORUS_AT.y - 150 } : { x: 900, y: 200 };
      if (who === 'Shegra') {
        var at = f.shegraStair ? STAIRDARK : SHEGRA_AT;
        return { x: at.x, y: at.y - F.PAINTED.shegra.h * F.shegraScale(sAt(DITCH_WALK, at.y)) - 12 };
      }
      return null;
    },
    onEnter: function (s) {
      if (s.flags.shegra8 && !s.flags.seenShegra8Back) {
        s.flags.seenShegra8Back = true;
        F.say('She still waits at lamp eight. Nowhere else she needs to be.');
      }
    },
    exits: function (s) {
      return [
        {
          side: 'left', label: 'Back along the line', walk: { x: 330, y: 470 },
          blocked: function (st) {
            // A run from the road: Dunmore is coming along the lamp line, with his rifle.
            if (st.flags.run3c === 'road') {
              return F.Deaths.dare('dunmore3c',
                [[null, 'Edgar peers back down the lamp line. A single lantern marches steadily toward him; beneath it walks a corporal carrying a rifle and a manifest. Edgar stays put.']],
                [[null, 'Edgar creeps back up the line to judge how close the lantern has got.'], [DUN, 'Escort Morrow. Ordinance of the Ghoul, article seven. Deserters outside the walls are shot on sight.'], [null, 'He reads the article aloud first, the sole courtesy the Ordinance extends.']],
                'deserted', { x: 120, y: 470, face: 'left', free: true });
            }
            return 'Nothing waits back past lamp seven except the ledger.';
          }
        },
        {
          side: 'right', label: 'Up the ramp', to: 'stores', upper: true, walk: { x: RAMP_FOOT.x, y: RAMP_FOOT.y },
          blocked: function (st) {
            if (!watched(st)) return null;
            var bare = bareFace(st);
            return F.Deaths.dare('lit8',
              [[null, 'Edgar toes the edge of lamp eight\'s pool. Above him, Parker\'s lantern swings toward the ditch. Edgar pulls back into shadow before the beam catches his boots.']],
              [[null, 'Edgar bets the patrolman is looking elsewhere and strides straight into lamp eight\'s light.'],
                [PARKER, bare ? 'Lamp eight, lit. Man in it. Man with no face.' : 'Lamp eight, lit. Man in it.']],
              bare ? 'shadow-faced' : 'seen-lit', { x: 650, y: 430, face: 'right', free: true });
          }
        }
      ];
    },
    hs: {
      wall: {
        name: 'East wall',
        at: { x: 260, y: 400 },
        look: 'Dressed stone cut in coffin-sized blocks, mortar flush and seamless. Nothing wasted, least of all handholds.',
        use: 'Smooth as headstone slate. No.',
        take: 'Still a wall.'
      },
      wallwalk: {
        name: 'Wall walk',
        at: { x: 440, y: 420 },
        look: function (s) {
          if (parkerOnWall(s)) return 'A stone walkway running behind iron railings along the east wall. Parker paces it with his lantern, pausing above lamp eight to stare down into the ditch.';
          return 'Empty parapet. For once, nobody peering over the stones.';
        }
      },
      parker: {
        name: 'Parker',
        at: { x: 470, y: 430 },
        face: 'right',
        look: function (s) {
          if (s.flags.parkerWriting) return 'Parker logs the dark lamp with his lantern set on the parapet. Head down, pencil moving. Paperwork outranks vigilance.';
          return 'A patrolman carrying lantern, rifle, and lamp book. He calls each post aloud and lingers long above lamp eight.';
        },
        talk: 'Call up from a ditch during a ghoul alert? Parker would listen closely, right up until he pulled the trigger.',
        use: function (held) {
          if (held === 'knife') return 'Parker stands forty feet up dressed stone. A soldier\'s knife falls slightly short.';
          if (held) return 'Nothing in his pockets reaches the parapet.';
          return false;
        },
        voice: voiceOnParker
      },
      lamp7: {
        name: 'Lamp seven',
        at: { x: 280, y: 420 },
        face: 'left',
        look: 'Wall bracket beside the stair. Lights bare stone, the bottom step, and nothing useful.',
        use: function (held) {
          if (held === 'uniform') return 'Snuff lamp seven and Parker marches straight down those stairs to investigate. Lamp seven is not in his way.';
          return false;
        },
        take: 'Iron-bolted to the stone by men who clearly did not trust the lamplighter.'
      },
      stair: {
        name: 'Wall stair',
        at: { x: 500, y: 410 },
        look: 'Steep stone steps climbing to the parapet walk behind an iron rail. At the top wait Parker and half the garrison.',
        use: function (held) { return held ? false : 'March straight up to the man paid to shoot him? Pass.'; }
      },
      stairdark: {
        name: 'Dark by the stair',
        at: { x: STAIRDARK.x - 6, y: STAIRDARK.y + 12 },
        look: 'Deep black pooled where the stair meets the wall. The only unlit corner this side of lamp eight.',
        use: function (held) { return held ? false : 'Edgar stands in the shadow beneath the steps for a moment. Good dark, terrible exit.'; }
      },
      lamp8: {
        name: 'Lamp eight',
        at: function () { return { x: LIGHT_EDGE, y: 420 }; },
        face: 'right',
        look: function (s) {
          if (s.flags.lamp8Out) return 'Dead iron post smelling of scorched wool. The dark around its base has started to thicken.';
          return 'Tall iron post with a clear glass lantern head, flooding every yard between the stair and the ramp. Right where the patrol likes to stare.';
        },
        use: lamp8Use,
        take: 'Sunk deep into packed dirt. Not coming loose.',
        voice: 'The voice unmakes living things. It does not bother with lamp posts.'
      },
      dark8: {
        name: 'Dark at lamp eight',
        at: { x: 600, y: 420 },
        face: 'right',
        look: 'Too heavy for ordinary night. Corus saw a shadow; Edgar sees who waits inside it. Let it stay: while she stands there, nobody comes back to light the post. The brass mask lies right at its rim.',
        take: function () { return F.Deaths.touchShadow(); },
        use: function (held) {
          if (held === 'lantern') return lanternForMask();
          if (held === 'knife') return 'Steel slices straight through it and leaves his wrist numb to the bone.';
          if (held) return false;
          return F.Deaths.touchShadow();
        },
        talk: 'Edgar keeps his teeth shut. Shadows remember voices.'
      },
      shegra: {
        name: 'Shegra',
        at: { x: 560, y: 420 },
        face: 'right',
        look: 'Shegra, standing calm in the black at lamp eight. She does not help and does not hinder. She only waits for him to reach in.',
        talk: function (s) {
          F.say('Edgar says nothing. Speaking to her has never once worked out in his favour.');
          if (bareFace(s || F.state)) F.say('Hiding from me? I\'ve seen it, Edgar. It isn\'t that bad.', 'Shegra');
          else F.say('Edgar.', 'Shegra');
          return true;
        },
        use: 'He does not touch her. One rule left, and he keeps it.',
        take: 'No.',
        voice: 'He tried that, in the early years. She found it charming.'
      },
      cache: {
        name: 'Oil can and docket',
        at: { x: CACHE.x - 30, y: CACHE.y + 22 },
        face: 'right',
        look: 'Corus\'s brass oil can with his docket laid neatly across the top, resting just shy of the dark at the ramp\'s foot.',
        take: function () {
          if (bareFace(F.state)) F.say('One hand for the world and one for his face. The world will have to queue. Edgar gathers the can and the docket in three tries and a knee. One full measure inside, paperwork spotless. Dockets always are.');
          else F.say('Edgar scoops up the can and the docket. One full measure inside, paperwork spotless. Dockets always are.');
          F.give('oilcan');
          F.give('docket');
          return true;
        },
        use: function (held) { return held ? false : F.scenes.ditch.hs.cache.take(); }
      },
      brassmask: {
        name: 'Brass mask',
        at: { x: MASK_AT.x + 34, y: MASK_AT.y + 18 },
        face: 'left',
        look: 'Corus\'s brass mask, wide round eyepieces from an older pattern than army issue. It rests face-up on the lip of the dark, its broken strap trailing inside.',
        take: function () {
          return F.Deaths.dare('mask8',
            [[null, 'Edgar reaches for the strap. Ice shoots up his fingers to the wrist and he snaps his hand clear. The strap sits in the dark, and so did his knuckles.']],
            [[null, 'Edgar darts his hand back in, faster, betting he can beat the cold.'], [null, 'He cannot.']],
            'unlit');
        },
        use: function (held) {
          if (held === 'knife') {
            F.say('Edgar hooks the torn strap with the point of his knife and drags the brass clear without dipping a knuckle into the dark. He knots the leather tight. Good enough for one door.');
            F.give('brassmask');
            return true;
          }
          if (held === 'lantern') return lanternForMask();
          if (held) return false;
          return F.scenes.ditch.hs.brassmask.take();
        }
      },
      ramp: {
        name: 'Ramp',
        at: { x: RAMP_FOOT.x, y: RAMP_FOOT.y },
        look: 'Timber ramp climbing to the stores door, where empty coffins return. Nothing crosses that threshold without a docket.'
      },
      barrel: {
        name: 'Broken barrel',
        at: { x: 120, y: 500 },
        face: 'left',
        pageId: 'ditch-barrel',
        page: { id: 'ditch-barrel', text: 'Jammed between two split staves is a lamplighter\'s tally sheet: lamps one through twelve, each ticked in a shaky hand. Blank on the reverse.' },
        look: 'A stove-in cask dumped into the ditch and forgotten. Even this fort can\'t inventory everything. It only tries.'
      }
    }
  });

  // ---------- The stores door ----------

  function chalk(x, y, text, size) {
    return '<text x="' + x + '" y="' + y + '" font-family="Georgia, serif" font-size="' + (size || 11) + '" fill="#dcd8cc" opacity="0.82" text-anchor="middle">' + text + '</text>';
  }

  function storesSvg(s) {
    var art = A();
    var f = s.flags;
    var out = art.open();
    out += '<defs><clipPath id="hatchclip"><rect x="' + HATCH.x + '" y="' + HATCH.y + '" width="' + HATCH.w + '" height="' + HATCH.h + '"/></clipPath></defs>';
    out += art.rect('hoist', 340, 20, 210, 100) + art.rect('hoist', 340, 120, 70, 262);
    out += art.rect('door', 413, 169, 224, 244);
    out += art.rect('hatchlamp', 637, 161, 46, 72);
    out += art.rect('board', 689, 210, 144, 111);
    out += art.rect('casks', 770, 336, 72, 90);
    out += art.rect('coffins', 842, 262, 118, 168);
    out += art.rect('stair', 0, 218, 92, 180);

    // The board: OUT and BACK.
    out += '<g pointer-events="none">' + chalk(726, 234, 'OUT') + chalk(798, 234, 'BACK');
    if (f.lamp8Out) out += chalk(726, 256, 'Corus, 1', 10);
    if (f.countedBack) out += chalk(798, 256, 'Corus, 1', 10);
    out += '</g>';

    // Millman at the hatch, seen through it.
    if (f.millmanUp) {
      out += '<g clip-path="url(#hatchclip)">' + art.sprite('millman', MILLMAN_AT.x, MILLMAN_AT.y, {
        scale: MILLMAN_AT.s, flip: true, who: MILLMAN, key: 'millman', shadow: false, warmth: 0.5, enter: 'fade:400', exit: 'cut'
      }) + '</g>';
    }
    out += art.rect('hatch', HATCH.x - 4, HATCH.y - 4, HATCH.w + 8, HATCH.h + 8);
    return out + '</svg>';
  }

  function faceOK(s) { return !!s.flags.wearBrass || F.has('mask'); }

  // Knock at the hatch. Millman wants a docket, a can, and Corus.
  function knock() {
    var s = F.state;
    var f = s.flags;
    function up() { F.flag('millmanUp', true); F.render(); }
    function down() { F.flag('millmanUp', false); F.render(); }
    if (!faceOK(s)) {
      return F.Deaths.dare('barehatch',
        [[null, 'Edgar raises his free hand to knock and stops. The hatch lamp hangs right beside the slot. Whoever opens it will want to see a face, and all he can show is a hand.']],
        [
          [null, 'Edgar knocks.', up],
          [MILLMAN, 'Docket. And take your hand off your face.'],
          [null, 'Edgar does not.'],
          [MILLMAN, 'Hands where I can see them. Both of them.'],
          [null, 'Edgar has two hands and one face, and no way to show all three.']
        ],
        'described');
    }
    if (!F.has('docket')) {
      return F.Deaths.dare('hatch',
        [
          [null, 'Edgar knocks. A face like a bad-tempered ham fills the slot.', up],
          [MILLMAN, 'Docket.'],
          [null, 'Edgar carries plenty of stolen property, none of it a docket.'],
          [MILLMAN, 'No docket, no door. Stores Ordinance, article one. Bring a docket, whoever you are.', down]
        ],
        [
          [null, 'Edgar knocks again. The ham returns.', up],
          [MILLMAN, 'Docket.'],
          ['Edgar', 'I\'m a delivery.'],
          [MILLMAN, 'Nothing enters without a docket. Delivery without a docket is an unexplained delivery. Got a special shelf for those.']
        ],
        'undocketed');
    }
    if (!F.has('oilcan')) {
      F.lines([
        [null, 'Edgar raps the oak.', up],
        [MILLMAN, 'Docket says one measure, lamp eight. Where\'s the can? Can goes out with the man, can comes back with the man.', down]
      ]);
      return true;
    }
    if (!f.wearBrass) {
      F.lines([
        [null, 'Edgar knocks and lifts both docket and oil can into the glow. Millman\'s eyes shift from the paper, to the brass can, to Edgar\'s face.', up],
        [MILLMAN, 'That\'s army issue rubber. Corus has worn his old brass snout since before the army knew what masks were. Man\'d come back barefoot sooner than swap it.'],
        [null, 'Edgar mutters something about a busted strap and backs out of the lamp glow before Millman asks for a name.', down]
      ]);
      return true;
    }
    letIn();
    return true;
  }

  function letIn() {
    var f = F.state.flags;
    F.ui.busy = true;
    var L = [[null, 'Edgar knocks, holding up can and docket, staring through Corus\'s brass lenses.', function () { F.flag('millmanUp', true); F.render(); }]];
    if (f.heardVoice) {
      L.push([MILLMAN, 'Corus! You hear that on the wall? The voice! Parker\'s gone. Just gone!']);
      L.push(['Edgar', 'Shadow. In eight. Didn\'t see a thing. Nobody did. Keeper. Parker said fetch the Keeper. No, the Keeper said. The lamp...']);
      L.push([null, 'Too many lies, pouring out too fast. He hears himself babbling and cannot shut it off.']);
      L.push([MILLMAN, 'Breathe, you old fool! Drop dead in my hatch and I\'m stuck with the form.']);
      L.push([null, 'Millman holds the docket to the lamp. Edgar\'s fingers shake around the edge. The ink stays steady. The docket is in order.']);
    } else {
      L.push([MILLMAN, 'Corus? Back quick.']);
      L.push(['Edgar', 'Shadow in eight. Can\'t light it. Need a Keeper.']);
      L.push([MILLMAN, 'Course there is. Course you can\'t.']);
      L.push([null, 'Millman squints over the docket, then licks his chalk stub.']);
    }
    L.push([MILLMAN, 'Corus, one, back. One out, one back. Get inside before you chill the whole cellar.', function () { F.flag('countedBack', true); F.render(); }]);
    L.push([null, 'The heavy bar lifts. The door opens the width of an old man. Edgar slips through.', function () { F.flag('millmanUp', false); F.render(); }]);
    F.lines(L);
    F.whenQuiet(function () {
      F.flag('beatDone', true);
      F.go('inside');
      F.lines(inside());
      F.whenQuiet(endCard);
    });
  }

  function inside() {
    var f = F.state.flags;
    var L = [
      [null, 'Inside: stacked oil casks, empty coffins, confiscated gear, and the sharp reek of paraffin. The belly of a fort that never throws anything away.'],
      [null, 'Sitting on the third shelf is a leather frame pack he knows better than his own reflection. A luggage tag hangs from the buckle: RAYMAN, E. CONFISCATED. HOLD FOR HARROWDON.']
    ];
    if (f.parkerDead) {
      L.push([null, 'Outside the open doorway, a single lantern bobs down the wall stair: an old man talking fast beside a Keeper.']);
    } else {
      L.push([null, 'Outside the open doorway, two lanterns bob down the wall stair: an old man talking fast beside Patrolman Parker.']);
    }
    // Coffin seven waits at the gate for the noon bell (Beat 3B), so Dunmore comes on foot (December 15).
    if (f.run3c === 'road') L.push([null, 'Right behind them, another lantern marches steadily up the ditch: Corporal Dunmore, a rifle, and the description of a deserter.']);
    L.push([CORUS, 'Millman! Shadow in eight, I need the Keeper\'s...']);
    L.push([null, 'Millman stares at the old man on the stairs. He turns to his slate. He counts. One out. Two back.']);
    L.push([null, 'His hand shoots out for the stores bell.']);
    return L;
  }

  function endCard() {
    F.ui.busy = false;
    F.meta.beat3CDone = true;
    F.saveMeta();
    F.showOverlay({
      title: 'End of the demo',
      sub: 'Beat 3C: Round the wall',
      body: 'Edgar Rayman stands inside the fort, in the stores beneath the east wall, his own pack within arm\'s reach and the stores bell clanging behind him. One out. Two back. The fort is counting, and the fort never loses count.',
      footer: 'Hints used: ' + F.state.hintsUsed + '. Pages found: ' + F.pagesFoundCount() + ' of ' + F.pageTotal() + '. Endings found: ' + Object.keys(F.meta.endings).length + ' of ' + F.endingsTotal() + '.',
      buttons: [
        { label: 'Play Beat 3C again', fn: function () { F.restart(4); } },
        { label: 'Start from Beat 1', fn: function () { F.restart(1); } }
      ]
    });
  }

  F.scene('stores', {
    name: 'The stores door',
    bg: 'assets/painted/stores_bg.jpg',
    svg: storesSvg,
    walk: STORES_WALK,
    lights: function () { return [{ x: 660, y: 430, r: 280 }]; },
    entry: function () { return { x: 150, y: 470, face: 'right' }; },
    speakerAnchor: function (who) {
      if (who === MILLMAN) return { x: HATCH.x + HATCH.w / 2, y: HATCH.y - 30 };
      return null;
    },
    onEnter: function (s) {
      if (!s.flags.seenStores) {
        s.flags.seenStores = true;
        F.lines([[null, 'Top of the timber ramp. A double loading door tucked under the stonework, fitted with a hatch and a bracket lamp. Beside it hangs a chalk slate split into two columns. Overhead juts a timber hoist with a rope knotted in the fort\'s favourite loop.']]);
      }
    },
    exits: function () {
      return [{ side: 'left', label: 'Down the ramp', to: 'ditch', walk: { x: 130, y: 470 } }];
    },
    hs: {
      door: {
        name: 'Stores door',
        at: KNOCK,
        face: 'right',
        look: 'Heavy oak bound in iron, barred from inside. Empty coffins enter here, lamp oil leaves here, and every soul crossing the threshold gets chalked on the slate.',
        use: function (held) {
          if (!held) return knock();
          if (held === 'docket' || held === 'oilcan') return knock();
          if (held === 'knife') return 'Oak, iron, and an inside bar. Scraping at it with a knife would only add a chalk line: one blade, OUT.';
          return false;
        },
        talk: function () { return knock(); }
      },
      hatch: {
        name: 'Hatch',
        at: KNOCK,
        face: 'right',
        look: function (s) {
          return s.flags.millmanUp ? 'Storekeeper Millman framed in the hatch: wire spectacles, mutton chops, and a chalk stub tucked behind one ear.'
            : 'An open hatch slot with yellow light behind it. Whoever stands inside sees everything the bracket lamp catches.';
        },
        talk: function () { return knock(); },
        use: function (held) {
          if (!held || held === 'docket' || held === 'oilcan') return knock();
          if (held === 'knife') return 'Jab a knife through the hatch? He\'d only scratch the slate.';
          return false;
        },
        voice: 'Millman holds the bar on the other side. Unmake him, and this door stays sealed till spring.'
      },
      hatchlamp: {
        name: 'Hatch lamp',
        at: { x: 640, y: 440 },
        face: 'right',
        look: 'A bracket lamp bolted beside the hatch so Millman can inspect every face that knocks.',
        use: function (held) {
          if (held === 'uniform') return 'Smother the storekeeper\'s own lamp under his nose? He\'d come boiling out with porters.';
          return false;
        }
      },
      board: {
        name: 'Stores board',
        at: { x: 740, y: 440 },
        face: 'right',
        look: function (s) {
          F.give('storesOrdinance');
          if (s.flags.countedBack) return 'OUT: Corus, 1. BACK: Corus, 1. The columns balance. For the moment.';
          if (s.flags.lamp8Out) return 'Chalked under OUT: "Corus, 1." Under BACK: blank. Every soul signed out gets signed back. Painted across the header: NOTHING IN WITHOUT A DOCKET.';
          return 'A wooden slate ruled into OUT and BACK, both wiped clean. Painted across the top: NOTHING IN WITHOUT A DOCKET. EVERY MAN OUT IS COUNTED BACK.';
        }
      },
      hoist: {
        name: 'Hoist',
        at: { x: 380, y: 440 },
        face: 'left',
        look: 'A hoist beam projecting over the door, iron pulley fitted, rope ending in a knot nobody ties for oil casks.',
        take: 'He keeps his hands off the rope. Hempen loops in this fort have a habit of finding necks.',
        use: function (held) { return held ? false : 'Better left hanging empty.'; }
      },
      casks: {
        name: 'Casks',
        at: { x: 800, y: 450 },
        face: 'right',
        pageId: 'stores-cask',
        page: { id: 'stores-cask', text: 'Stencilled across the staves: PYRE OIL, SIGNED FOR. Wedged beneath an iron hoop sits a blank requisition slip. Edgar pockets it, unsigned.' },
        look: 'Oil casks stacked ready for storage, each one sporting a nailed docket.'
      },
      coffins: {
        name: 'Empty coffins',
        at: { x: 850, y: 460 },
        face: 'right',
        look: 'Empty pine boxes stood upright against the stone, waiting their turn inside. Coffins untouched by the dead return to stores, provided they bring a docket.',
        use: function (held) { return held ? false : 'Climb into another coffin and wait for porters? Even pine needs paperwork, and he already tried that stunt once tonight.'; }
      },
      stair: {
        name: 'Wall stair',
        at: { x: 160, y: 440 },
        face: 'left',
        look: 'The stone stair climbing to the wall walk. Corus and Parker went up that way, and they\'ll be coming back down with a Keeper.',
        use: function (held) { return held ? false : 'March straight up into Corus, Parker, and a Keeper? Not tonight.'; }
      }
    }
  });

  // The last picture: Edgar in the stores, with his pack. No walking; only the lines.
  F.scene('inside', {
    name: 'The stores',
    bg: 'assets/painted/stores_inside.jpg',
    noEdgar: true,
    captionLow: true,
    svg: function () { return A().open() + '</svg>'; },
    walk: { x1: 480, x2: 480, y1: 500, y2: 500, s1: 1, s2: 1 },
    speakerAnchor: function (who) {
      if (who === CORUS || who === PARKER) return { x: 135, y: 150 };
      if (who === MILLMAN) return { x: 80, y: 60 };
      return null;
    },
    exits: function () { return []; },
    hs: {}
  });

  // ---------- Hooks ----------

  document.addEventListener('DOMContentLoaded', defineEndings);
  if (F.Deaths) defineEndings();
})();
