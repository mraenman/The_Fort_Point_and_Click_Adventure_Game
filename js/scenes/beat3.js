/* The Fort: Beat 3, the examination. Two screens: the quarantine pen and the examiner's tent.
   Design: "The Fort: Beat 3 (draft)". All lines here are stand-ins until the dialogue pass.

   Every man who escorts the dead is examined before he goes back inside. Examiner-Confessor
   Aldous Wren runs three tests, and Edgar must prepare for each one in the pen first:
     1. The eye check. Masks come off, and Rundle knows Edgar's face. Solution: post the ghoul
        alert notice on the pen's notice post. While an alert is posted, masks stay on.
     2. The wound log. Every wound needs a cause and a witness. Solution: write Hobb's letter
        home, and Hobb will swear to the claw marks. With ghoul exposure, the patrol's report
        must also be struck: Hobb's mark, witnessed by the guard, who wants his own slip witnessed.
     3. The shriving lamp. Its flame leans towards shadow, and Edgar is shadow-bound. Solution:
        cut the tent ties behind the table, so a draught bends the flame away. One tie, and one
        more for each time he has used the voice (state.change).
   There is no clock. The test starts when Edgar rings the bell or tells the guard he is ready.
   A test he has not prepared fails: an ending with a retry, or (the lamp) the Procedure.

   A marked run (the fort's ledger holds his description) never reaches the tests: Wren knows
   Vinson's patch from the ledger and goes straight to the lamp. The lamp Procedure's escape
   leads round the wall, to Beat 3C (js/scenes/beat3c.js).

   Painted art: assets/painted/pen_bg.jpg, pen_fg.webp and tent_bg.jpg, with Wren and the seated
   Hobb from js/beat3_art.js (tools/cut_beat3.py). */
(function () {
  'use strict';

  var F = window.Fort;
  var A = function () { return F.art; };

  var WREN = 'Wren';
  var WREN_IN = 'Wren (inside)';
  var HOBB = 'Hobb';
  var HOBB_OUT = 'Hobb (outside)';
  var GUARD = 'Pen guard';
  var RUNNER = 'Runner';

  // ---------- Endings ----------

  F.endings['lamp-procedure'] = 'Proved, by the lamp';
  F.endings['pen-procedure'] = 'Hanged, as entered';

  function defineEndings() {
    var D = F.Deaths;
    D.define('held', {
      title: 'Held, as presumed',
      body: 'Unknown, presumed ghoul. Edgar spends the full watch in the pen beside Hobb: three days of damp straw, trough water, and Wren\'s bell. On the fourth morning a clerk rides in from Harrowdon to match held names against the circulars. He stops at "Morrow", and orders the mask off.',
      button: 'Return to before the examination'
    });
    D.define('absconded', {
      title: 'Absconded, as observed',
      body: 'The guard does not bother shouting. He notes the hour on his slip, licks the pencil, and fires once. Wren steps out of the tent, eyes the body draped over the rails, and updates the wound log: "Cause, absconding. Witness, everyone."',
      button: 'Return to before the rails'
    });
    D.define('watered', {
      title: 'Watered, as held',
      body: 'Three days of shared water with every suspect under the Ordinance, and one of them had carried the rot since the Harrow road. On the fourth morning Wren examines Private Morrow through the rails, holding the lamp at arm\'s length. The flame bends so violently it snaps out.',
      button: 'Return to before the trough'
    });
  }

  // ---------- Layout (scene units, 960 x 540) ----------

  // The painted pen: the trim's dirt lip covers the ground below y 512.
  var PEN_WALK = { x1: 40, x2: 920, y1: 428, y2: 512, s1: 1.28, s2: 1.42 };
  var TENT_WALK = { x1: 40, x2: 920, y1: 440, y2: 524, s1: 1.62, s2: 1.78 };
  function sAt(w, y) { return w.s1 + (y - w.y1) * (w.s2 - w.s1) / (w.y2 - w.y1); }

  var HOBB_PEN = { x: 200, y: 440 };              // on his crate, in front of the trough
  var GUARD_AT = { x: 345, y: 424 };               // between the notice post and the bell
  var TIES = [];                                   // the tent's hem ties, seen from the pen
  for (var i = 0; i < 8; i++) TIES.push(742 + i * 28);
  var TIE_Y = 402;                                 // where the hem meets the ground
  var GLOW = { x: 812, y: 265 };                   // the lamplight through the canvas
  var LAMP = { x: 636, y: 164 };                   // the wick, inside the painted chimney
  var WREN_AT = { x: 520, y: 450 };
  var HOBB_STOOL = { x: 212, y: 445 };
  var WREN_PEN = { x: 660, y: 436 };               // by the crate, in the pen Procedure             // his crate hides the painted stool

  // How many ties the lamp needs cut: one, and one more for each use of the voice.
  function tiesNeeded(s) { return 1 + (s.change || 0); }
  function lampClean(s) { return (s.flags.tiesCut || 0) >= tiesNeeded(s); }
  // How far the lamp's flame leans towards Edgar (negative: towards him, on the left).
  function lean(s) {
    var short = tiesNeeded(s) - (s.flags.tiesCut || 0);
    return short <= 0 ? 14 : -Math.min(55, 18 + 14 * (short - 1));
  }

  // Examiner Wren (js/beat3_art.js), with a frame for speaking.
  function wrenFigure(x, y, sc) {
    return A().sprite('wren', x, y, { scale: sc, who: WREN, key: 'wren' });
  }

  // The shriving flame inside the tent. lean: degrees (negative leans left, towards the patient).
  function flame(deg) {
    return '<g pointer-events="none" transform="rotate(' + deg + ' ' + LAMP.x + ' ' + LAMP.y + ')">' +
      '<path class="b3-flame" d="M' + LAMP.x + ' ' + LAMP.y + ' q-6 -8 0 -24 q6 16 0 24 Z" fill="#fff1b8" stroke="#e0801c" stroke-width="1.4"/></g>' +
      '<circle pointer-events="none" cx="' + LAMP.x + '" cy="' + (LAMP.y - 8) + '" r="34" fill="url(#lampglow)" opacity="0.6"/>';
  }

  // ---------- The quarantine pen ----------

  function penSvg(s) {
    var art = A();
    var f = s.flags;
    var out = art.open();
    // Rails first, so everything else in the pen sits on top of them for clicks.
    out += art.rect('rails', 724, 350, 236, 32);
    out += art.rect('rails', 0, 262, 470, 140);
    out += art.rect('trough', 20, 340, 222, 78);
    out += art.rect('post', 266, 192, 28, 210);
    out += art.rect('bell', 398, 215, 46, 66);
    out += art.rect('pengate', 470, 258, 162, 144);
    out += art.rect('crate', 632, 350, 92, 68);
    out += art.rect('glow', 650, 150, 310, 200);
    out += art.rect('ties', 728, 382, 232, 40);

    // The notice, once Edgar posts it.
    if (f.noticePosted) {
      // The painted notice (assets/props/ghoul_notice.webp), its nail at the top of the post.
      out += '<image pointer-events="none" href="assets/props/ghoul_notice.webp" x="255" y="231" width="50" height="62.5"/>';
    }
    // The ties: cut ones hang loose, and the canvas edge lifts above them.
    TIES.forEach(function (x, n) {
      if (n < (f.tiesCut || 0)) {
        // A cut tie: the hem lifts, and a gap of lamplight shows under it.
        out += '<path pointer-events="none" d="M' + (x - 12) + ' ' + TIE_Y + ' Q' + x + ' ' + (TIE_Y - 12) + ' ' + (x + 12) + ' ' + TIE_Y + ' Z" fill="#f0b858" opacity="0.75"/>' +
          '<path pointer-events="none" d="M' + (x - 12) + ' ' + TIE_Y + ' Q' + x + ' ' + (TIE_Y - 12) + ' ' + (x + 12) + ' ' + TIE_Y + '" fill="none" stroke="#6b6458" stroke-width="2"/>' +
          '<path pointer-events="none" d="M' + x + ' ' + (TIE_Y + 3) + ' l-2 7" stroke="#6d5a3a" stroke-width="2"/>';
      } else {
        out += '<path pointer-events="none" d="M' + x + ' ' + (TIE_Y - 5) + ' L' + (x + 3) + ' ' + (TIE_Y + 7) + '" stroke="#7a6440" stroke-width="2"/>' +
          '<rect pointer-events="none" x="' + (x + 1) + '" y="' + (TIE_Y + 5) + '" width="4" height="7" fill="#4d3b28"/>';
      }
    });
    // The lamp's shadow on the canvas, leaning towards Edgar until enough ties are cut.
    out += '<g pointer-events="none" opacity="0.45" transform="rotate(' + lean(s) + ' ' + GLOW.x + ' 340)">' +
      '<path d="M' + GLOW.x + ' 215 q16 34 0 70 q-16 -36 0 -70 Z" fill="#3a2614"/>' +
      '<path d="M' + GLOW.x + ' 285 V340" stroke="#3a2614" stroke-width="5"/></g>';

    // People.
    if (!f.hobbHanged) {
      // Hobb stays on his crate: the only standing figure of him carries the rifle he no longer has.
      out += art.sprite('hobb_sit', HOBB_PEN.x, HOBB_PEN.y, { hs: 'hobb', scale: sAt(PEN_WALK, HOBB_PEN.y) * 0.95, who: HOBB, key: 'hobb-pen' });
    }
    if (!(F.Procedure.active && f.procVictim === GUARD) && !f.guardDead) {
      out += art.sprite('soldier_old', GUARD_AT.x, GUARD_AT.y, { hs: 'guard', scale: sAt(PEN_WALK, GUARD_AT.y), who: GUARD, key: 'guard', noTurn: true });
    }
    // In the pen Procedure, Wren comes out of the tent and stands by the crate.
    if (F.Procedure.active && f.procName === 'pen' && f.procStep >= 0) {
      out += wrenFigure(WREN_PEN.x, WREN_PEN.y, sAt(PEN_WALK, WREN_PEN.y));
    }
    // The escape window in the pen: Hobb, pointed out.
    if (F.Procedure.active && f.procWindow && f.procName === 'pen') {
      out += '<ellipse class="window-cue" cx="' + HOBB_PEN.x + '" cy="' + (HOBB_PEN.y - 70) + '" rx="46" ry="92" fill="none" stroke="#a8d8c8" stroke-width="2.5"/>';
    }
    return out + '</svg>';
  }

  // ---------- The tent ----------

  function tentSvg(s) {
    var art = A();
    var f = s.flags;
    var out = art.open();
    out += art.rect('flap', 0, 40, 125, 400);
    out += art.rect('table', 262, 255, 335, 172);
    out += art.rect('stool', 165, 308, 93, 117);
    out += art.rect('cot', 700, 270, 250, 195);
    out += art.rect('lamp', 600, 110, 80, 312);
    var deg = f.examLamp === 'lean' ? lean(s) : f.examLamp === 'clean' ? 14 : 0;
    if (!f.lampBroken) out += flame(deg);
    if (f.watching) {
      out += art.sprite('hobb_sit', HOBB_STOOL.x, HOBB_STOOL.y, { scale: sAt(TENT_WALK, HOBB_STOOL.y) * 0.92, who: HOBB, key: 'hobb-tent' });
    }
    if (!f.wrenGone) out += wrenFigure(WREN_AT.x, WREN_AT.y, sAt(TENT_WALK, WREN_AT.y));
    if (F.Procedure.active && f.procWindow && f.procName === 'lamp') {
      out += '<ellipse class="window-cue" cx="' + LAMP.x + '" cy="' + (LAMP.y + 20) + '" rx="34" ry="60" fill="none" stroke="#a8d8c8" stroke-width="2.5"/>';
    }
    return out + '</svg>';
  }

  // ---------- Starting Beat 3 ----------

  // carry: the state at the end of Beat 2, or null to start Beat 3 fresh.
  // how: the Beat 2 ending, 'pyre' (in irons), 'coffin4' or 'ossuary' (the dawn patrol).
  // All roads lead to the examination; only the arrival and a few details change.
  F.startBeat3 = function (carry, how) {
    var s = F.newState();
    s.beat = 3;
    s.scene = 'tent';
    if (carry) {
      s.inv = JSON.parse(JSON.stringify(carry.inv));
      s.ledger = carry.ledger.slice();
      s.change = carry.change;
      s.hintsUsed = carry.hintsUsed;
      s.pages = carry.pages;
      s.pagesFound = JSON.parse(JSON.stringify(carry.pagesFound));
      ['marked', 'escapes', 'smudged', 'struckHobb', 'exposed', 'sleeveTorn', 'lostAll', 'voiceUsed'].forEach(function (k) { if (carry.flags[k]) s.flags[k] = carry.flags[k]; });
    } else {
      s.inv = {
        items: ['knife', 'uniform', 'mask', 'lantern', 'notice', 'manifest'],
        facts: ['vinson', 'shadowlight', 'procedure', 'verseIsPassword', 'verse', 'coffinsInside', 'catechism', 'counted'],
        orders: ['gateOrders']
      };
    }
    s.inv.items = s.inv.items.filter(function (id) { return id !== 'oil'; });
    s.flags.watching = true;
    s.flags.arrival = how === 'coffin4' || how === 'ossuary' ? 'patrol' : how === 'dawn' ? 'dawn' : 'irons';
    // The dawn branch (js/scenes/dawn.js): Wren agreed to examine the escort. The vigil roll is
    // the witness for his wound, so the wound log is passed.
    if (how === 'dawn') s.flags.dawnConvinced = true;
    // The ossuary took the ghoul alert notice; it waits in the evidence crate.
    if (!s.inv.items.includes('notice')) s.flags.noticeInCrate = true;
    s.edgar = { x: 90, y: 486, face: 'right' };
    F.state = s;
    F.ui.verb = 'walk';
    F.ui.held = null;
    F.ui.disabled = {};
    F.ui.dialogue = null;
    if (F.clearSpeech) F.clearSpeech();
    F.resetView();
    F.renderLog(true);
    F.hideOverlay();
    F.render();
    if (s.flags.marked) { markedOpening(); return; }
    watchHobb();
  };

  // A marked run: Wren knows the patch from the ledger, and goes straight to the lamp.
  // The lamp Procedure's escape leads round the wall, to Beat 3C (js/scenes/beat3c.js).
  function markedOpening() {
    F.ui.busy = true;
    F.lines([
      [null, 'First light. The guard unlocks his irons at the pen gate and shoves Edgar toward the tent flap.'],
      [WREN, 'Next. Alive, I assume. They always claim to be.'],
      [null, 'Wren glances up from the night\'s ledger, stops on Vinson\'s patch, and flips one page back.'],
      [WREN, 'Vinson\'s patch. The ledger already has a page for you. Skip the eyes and the wound. Lamp.'],
      [null, 'Wren swings the iron lamp stand toward Edgar\'s chest. The flame bends hard toward him, starving for the dark under his coat.', function () { F.flag('examLamp', 'lean'); F.render(); }],
      [WREN, 'Shadow-bound. As recorded. Guard!']
    ]);
    F.whenQuiet(function () {
      F.ui.busy = false;
      F.flag('procName', 'lamp');
      F.Procedure.start(lampProcedure, null);
    });
  }

  // The opening: Edgar watches Hobb's examination from the tent flap.
  function watchHobb() {
    F.ui.busy = true;
    F.lines([
      [null, F.state.flags.arrival === 'patrol'
        ? 'First light. The dawn patrol hands Edgar over at the pen gate. The guard jerks his chin toward the tent flap.'
        : F.state.flags.arrival === 'dawn'
          ? 'First light. Wren marches Edgar from the gate to the pen himself, clears Dunmore and both diggers at the rails in three brisk minutes, and jerks a thumb at the tent flap.'
          : 'First light. The guard pulls the irons off at the pen gate and points Edgar toward the tent flap instead.'],
      [WREN, 'You. Stand there and watch. I am not explaining this twice.'],
      [WREN, 'Hobb, Private. Eyes.'],
      [null, 'Wren holds a brass lens to Hobb\'s eyes, left then right. Wide and terrified, but clear.'],
      [WREN, 'Masks come off for the eyes, before you start. Regulation. Ghouls hide behind rubber, and so do worse things.'],
      [WREN, 'Wound.'],
      [null, 'Hobb extends his bandaged hand. Wren peels the cloth back, sniffs once, and writes.'],
      [WREN, 'Ghoul, Harrow road. Witness, patrol corporal. Every cut enters the log with its cause and a living witness. No witness, and I write unknown, presumed ghoul.'],
      [WREN, 'Lamp.'],
      [null, 'Wren swings a tall oil lamp toward Hobb\'s chest. The flame burns straight and calm. A shriving flame pulls toward the shadow in a man; Hobb has none left to pull at.'],
      [WREN, 'Clean, apart from the bite. Held for the full watch. Three days. Next.'],
      [WREN, 'Not you. You wait till I finish writing this up. Back in the pen. Ring the bell when you\'re ready to waste my morning.', function () {
        F.flag('watching', false);
        F.flag('seenTests', true);
      }]
    ]);
    F.whenQuiet(function () {
      F.ui.busy = false;
      F.go('pen');
    });
  }

  // ---------- The examination ----------

  function startExam() {
    if (F.Procedure.active) return;
    F.endDialogue();
    var snap = F.snapshot();
    F.ui.busy = true;
    F.flag('examining', true);
    F.go('tent');
    var s = F.state;
    var f = s.flags;
    var L = [[WREN, 'Next. Alive, I assume. They always claim to be.']];

    // 1. The eye check.
    L.push([WREN, 'Eyes. Mask off.']);
    if (!f.noticePosted) {
      L.push([null, 'Edgar\'s fingers catch the rubber strap and freeze there.']);
      L.push([WREN, 'Mask. Off. I have six more waiting behind you.']);
      F.lines(L);
      F.whenQuiet(function () { F.ui.busy = false; F.Deaths.end('unmasked', snap, 'Return to before the examination'); });
      return;
    }
    L.push([null, 'Edgar points through the open flap at the notice post in the pen.']);
    L.push([WREN, 'Who nailed that up?']);
    L.push(['Edgar', 'The Doctrine, I imagine.']);
    L.push([WREN, 'Article two. Masks remain on during an active alert. Lean in. Closer. I am not climbing into your lap, Private.']);
    L.push([null, 'Brass lens, lamp glare, scratched mask glass. Wren grunts. Clear enough.']);

    // 2. The wound log.
    L.push([WREN, 'Wound.']);
    L.push([null, 'Edgar holds out his hand: four crusted claw marks across the knuckles.']);
    var witnessed = !!f.letterDone;
    var struck = !f.exposed || !!f.reportStruck;
    if (f.exposed) {
      L.push([WREN, 'And the wrist. The patrol report lists it as torn by the dead. Witness, Hobb.']);
      if (f.reportStruck) L.push([WREN, 'Struck through. Marked. Witnessed, and the witness witnessed. Someone in that pen has been reading the Ordinance.']);
    }
    L.push([WREN, 'Cause and witness.']);
    if (f.dawnConvinced) {
      L.push([WREN, 'Witness, the vigil roll. You stood beside that fire all night under a corporal and a Keeper. Whatever tore you happened in full view of the Doctrine.']);
      // The vigil roll is the witness, so there is nothing for Hobb to swear to.
    } else if (witnessed && struck) {
      L.push([HOBB_OUT, 'Cart iron, sir! I saw it!']);
      L.push([WREN, 'Cart iron. Four parallel gouges.']);
      L.push([HOBB_OUT, 'Very old cart, sir!']);
      L.push([WREN, 'Cart iron. Witness: Hobb, Private, presumed alive.']);
    } else {
      if (f.exposed && !struck) L.push([WREN, 'A struck entry requires the initial of the named witness. Nobody has struck this one. Torn by the dead, it stays.']);
      else L.push(['Edgar', 'Wolf on the road. Nobody saw it.']);
      L.push([WREN, 'Then nobody saw it. Unknown, presumed ghoul. Held for the full watch.']);
      F.lines(L);
      F.whenQuiet(function () { F.ui.busy = false; F.Deaths.end('held', snap); });
      return;
    }

    // 3. The shriving lamp.
    L.push([WREN, 'Lamp.']);
    L.push([null, 'Wren swings the lamp stand toward Edgar\'s chest.']);
    if (lampClean(s)) {
      L.push([null, 'Behind the table, the loose canvas shivers. Cold morning air slips under the cut ties, and the flame bends away from Edgar.', function () { F.flag('examLamp', 'clean'); F.render(); }]);
      L.push([WREN, 'Leaning away. Never seen it lean away from anyone. Hm. Apparently the Doctrine approves of you. Clean.']);
      F.lines(L);
      F.whenQuiet(function () { F.ui.busy = false; declaredClean(); });
      return;
    }
    if (f.tiesCut) L.push([null, 'A draught curls under the cut ties. The flame flickers, resists for a heartbeat, then pulls straight toward Edgar\'s ribs anyway.', function () { F.flag('examLamp', 'lean'); F.render(); }]);
    else L.push([null, 'The flame snaps straight toward Edgar\'s chest, hungry for what lives under his ribs.', function () { F.flag('examLamp', 'lean'); F.render(); }]);
    L.push([WREN, 'Shadow-bound. Naturally. Before breakfast. Guard!']);
    F.lines(L);
    F.whenQuiet(function () {
      F.ui.busy = false;
      F.flag('procName', 'lamp');
      F.Procedure.start(lampProcedure, null);
    });
  }

  function declaredClean() {
    F.lines([
      [WREN, 'Declared clean. Go be someone else\'s headache.'],
      [null, 'The guard cracks the gate the width of a shoulder. Edgar steps through. Inside. At last.']
    ]);
    var L = [];
    if (F.has('letter')) L.push([null, 'Passing the guardroom, he slips Hobb\'s letter into the post sack. Underlined: alive.']);
    L.push([null, 'Two paces on, a runner steps into his path.']);
    L.push([RUNNER, 'Escort Morrow? The Commander wants your report. Immediately.']);
    F.flag('beatDone', true);
    closingPicture(L, 'clean');
  }

  // The closing picture: Edgar just inside the gate (assets/painted/inside_gate.jpg, "Beat 3:
  // the closing picture" in the art doc). The last lines play over it, with the caption at the
  // bottom, then the end card. Until the picture is painted, the lines play where he stands.
  var CLOSING_READY = true;
  function closingPicture(lines, how) {
    if (!CLOSING_READY) { F.lines(lines); demoEndCard(how); return; }
    F.ui.busy = true;
    F.whenQuiet(function () {
      F.go('inside3');
      F.lines(lines);
      F.whenQuiet(function () { F.ui.busy = false; demoEndCard(how); });
    });
  }

  // The end of the demo. how: 'clean' (the examination) or 'pen' (the voice in the pen).
  function demoEndCard(how) {
    F.meta.beat3Done = true;
    F.saveMeta();
    var body = how === 'pen'
      ? 'Edgar Rayman stands inside the fort. Private Hobb is nowhere at all. His letter sits unsent in Edgar\'s coat, and the wound log holds no witness for the hand. The Commander wants the escort\'s report.'
      : 'Edgar Rayman is inside the fort at last, wearing a dead man\'s coat, walking straight toward the one man in the building who knows his face.';
    F.whenQuiet(function () {
      F.showOverlay({
        title: 'End of the demo',
        sub: 'Beat 3: The Examination',
        body: body,
        footer: 'Hints used: ' + F.state.hintsUsed + '. Pages found: ' + F.pagesFoundCount() + ' of ' + F.pageTotal() + '. Endings found: ' + Object.keys(F.meta.endings).length + ' of ' + F.endingsTotal() + '.',
        buttons: [
          { label: 'Play Beat 3 again', fn: function () { F.startBeat3(null); } },
          { label: 'Start from Beat 1', fn: function () { F.restart(1); } }
        ]
      });
    });
  }

  // ---------- The lamp Procedure (a failed lamp test: no kill) ----------

  var lampProcedure = {
    id: 'lamp',
    kill: [
      [null, 'The guard\'s whistle tears the morning open. Edgar\'s knees buckle: not the voice this time, just cold certainty.']
    ],
    steps: [
      { who: WREN, say: 'Doctrine Procedure for the Shadow-Bound. Step one. Identify.', narr: 'Wren thrusts the lamp close to Edgar\'s face. The flame claws toward the glass.', vision: 78, dur: 5000 },
      { who: WREN, say: 'Step two. Restrain.', narr: 'The guard fumbles irons through the tent flap. Wren sets the lamp down on the very lip of the folding table, closer than he should. Hot glass, a full oil well, dry canvas right behind it.', vision: 62, dur: 5500 },
      { who: WREN, say: 'Step three. Charges. Shadow-binding, proved by the lamp. Impersonation of the living, pending.', sys: 'He can no longer use anything.', vision: 50, disable: ['use'], dur: 5500 },
      { who: WREN, say: 'Step four. Silence the voice.', narr: 'Wren lifts an iron bit from the instrument tray. Naturally he keeps one handy.', sys: 'He can no longer talk.', vision: 40, disable: ['talk'], dur: 5500 },
      { who: WREN, say: 'Step five. Enter it.', sys: 'He can no longer take anything.', vision: 32, disable: ['take'], dur: 5000 },
      { who: WREN, say: 'Step six. Sentence. The gate beam. I shall sign the death certificate now, to save the walk later.', vision: 22, dur: 4500 },
      { who: WREN, say: 'Step seven. Execute.', vision: 12, dur: 4500 }
    ],
    window: {
      step: 1,
      hotspot: 'lamp',
      verb: 'use',
      cue: 'The lamp teeters on the lip of the table. Oil, glass, and canvas. Still within reach.',
      missed: 'Wren catches sight of the teetering lamp, clicks his tongue, and slides it safely to the center of the table.'
    },
    escape: function () {
      F.flag('lampBroken', true);
      F.lines([
        [null, 'Edgar sweeps the lamp off the boards. Burning oil splashes across the table and shoots up the canvas wall in a single bright curtain.'],
        [null, 'The heat splits his mask lens. Melting rubber clings to his cheek. He rips it free and bolts through smoke, canvas, and pen rails with every eye in the yard locked onto his bare face.']
      ]);
      F.state.change += 1;
      F.addLedger('Examination tent, first light. Escort "Morrow" proved shadow-bound by the shriving lamp. Torched the tent. Bare face observed by examiner, pen guard, and one detainee. Signed, Examiner-Confessor A. Wren.');
      F.flag('beatDone', true);
      F.whenQuiet(markedOpeningCard);
    },
    death: {
      id: 'lamp-procedure',
      title: 'Proved, by the lamp',
      text: 'They hang Private Morrow from the gate beam in full daylight, his death certificate already signed and blotted. Wren logs the cause as "shadow, by the lamp", then strikes "Morrow" and writes "unknown", since fire does not bother with names.'
    }
  };

  // The escape from the tent leads round the wall: Beat 3C, with the state as it is now.
  function markedOpeningCard() {
    F.startBeat3C(F.state, 'lamp');
  }

  // ---------- The pen Procedure (the voice on the guard) ----------

  var penProcedure = {
    id: 'pen',
    kill: [
      [null, 'Edgar opens his mouth, and the thing under his ribs answers before he can stop it.'],
      [null, 'The guard does not even drop. Something crosses the pen in less than a breath, and the rails stand empty where he leaned.'],
      [null, 'Edgar hits his knees in the straw. Inside the tent, a wooden stool clatters over.']
    ],
    steps: [
      { who: WREN, say: 'Doctrine Procedure for the Shadow-Bound. Step one. Identify. Somebody in this pen.', narr: 'Wren steps out of the tent with the wound log tucked under his arm. He looks at the empty rails. He looks at the two men left inside.', vision: 78, dur: 5500 },
      { who: WREN, say: 'Step two. The ledger requires a name. One of you did that.', narr: 'Hobb presses back against his crate, dead pale, holding up his bandaged hand as if gauze could prove innocence.', vision: 62, dur: 6000 },
      { who: WREN, say: 'Step three. Restrain.', sys: 'He can no longer use anything.', vision: 50, disable: ['use'], dur: 5000 },
      { who: WREN, say: 'Step four. Silence the voice.', sys: 'He can no longer talk.', vision: 40, disable: ['talk'], dur: 5000 },
      { who: WREN, say: 'Step five. Sentence. The gate beam.', vision: 24, dur: 4500 },
      { who: WREN, say: 'Step six. Execute.', vision: 12, dur: 4500 }
    ],
    window: {
      step: 1,
      hotspot: 'hobb',
      verb: 'use',
      cue: 'The ledger wants a name for the dead guard. Hobb is standing right beside him.',
      missed: 'Hobb points first. Straight at Edgar. His hand shakes, but his finger stays level.'
    },
    escape: function () {
      F.flag('hobbHanged', true);
      F.flag('guardDead', true);
      F.lines([
        [null, 'Edgar points at Hobb.'],
        [HOBB, 'What? No! No, I was sat right here, I...'],
        [null, 'Wren opens the log and writes. Hobb, Private. Ghoul-bitten, and now this. The Ordinance keeps a very short form for men like that.'],
        [null, 'They hang Hobb from the gate beam as the sun clears the ridge. In the uproar, nobody thinks to examine the escort.']
      ]);
      F.state.change += 1;
      F.flag('beatDone', true);
      closingPicture([[null, 'Edgar walks through the gate behind the burial detail, Hobb\'s letter still folded in his coat.']], 'pen');
    },
    death: {
      id: 'pen-procedure',
      title: 'Hanged, as entered',
      text: 'Hobb\'s hand shakes, but it points straight. Wren enters "Morrow, escort, the voice" right beneath Hobb\'s bite in the wound log. They hang Edgar from the gate beam in clear daylight. Hobb watches from behind the rails and asks the replacement guard if the post sack has gone yet.'
    }
  };

  // ---------- Hobb ----------

  function hobbTalk() {
    var f = F.state.flags;
    if (!f.metHobb3) {
      f.metHobb3 = true;
      F.lines([
        [HOBB, 'You. You\'re my relief.'],
        ['Edgar', 'Apparently.'],
        [HOBB, 'Got put on the Harrow road because of you. Pike said nobody leaves his post before the bell, verse or no verse. Dawn patrol. Ghoul in a ditch.']
      ].concat(f.arrival === 'patrol' ? [[HOBB, 'Then we hauled you off that same road. I had your boots.']] : []));
    }
    hobbMenu();
  }

  function hobbMenu() {
    var f = F.state.flags;
    F.dialogue('Talk to Hobb', [
      {
        text: 'How\'s the hand?',
        then: function () {
          F.lines([
            [HOBB, 'Throbs. Wren says three days. If it\'s still my hand in three days, I walk out clean.'],
            [HOBB, 'Mum doesn\'t know. Nobody\'s sent word, and I can\'t hold a pencil.']
          ]);
          f.knowsLetter = true;
          hobbMenu();
        }
      },
      {
        text: 'I could write to your mother for you.',
        show: function () { return f.knowsLetter && !f.letterDone; },
        then: letterScene
      },
      {
        text: 'The examiner wants a witness for my hand.',
        show: function () { return !f.letterDone; },
        then: function () {
          F.lines([[HOBB, 'Course he does. And I\'d be lying for the bloke who landed me on the Harrow road. Why would I do that?']]);
          f.knowsLetter = true;
          hobbMenu();
        }
      },
      {
        text: 'The patrol report says my wrist was torn by the dead. Strike it.',
        show: function () { return f.exposed && f.letterDone && !f.hobbWillMark; },
        then: function () {
          F.lines([
            [HOBB, 'My name\'s on it as witness. Only I can strike it, with my initial.'],
            [HOBB, 'Can\'t grip a pencil. I can scratch a mark left-handed, but a mark needs a witness. Only the guard counts.']
          ]);
          f.hobbWillMark = true;
          hobbMenu();
        }
      },
      {
        text: 'You\'ll vouch for my hand, then?',
        show: function () { return f.letterDone; },
        then: function () {
          F.say('Cart iron. Saw it myself. I\'ll holler it straight through the canvas if I have to.', HOBB);
          hobbMenu();
        }
      },
      { text: 'Never mind.', say: false, then: F.endDialogue }
    ]);
  }

  // The letter: Hobb dictates, and rejects any line that makes him sound braver than he is.
  function letterScene() {
    F.lines([
      [null, F.has('manifest') ? 'Edgar flips the burial manifest over to the clean side. Hobb passes him a chewed pencil stub.' : 'Hobb passes him a chewed pencil stub and a blank leaf ripped from his pay book.'],
      [HOBB, '"Dear Mum." Then, you know. Something sensible.']
    ]);
    letterLine1();
  }
  function letterLine1() {
    F.dialogue('Edgar writes', [
      { text: '"I fought the ghoul bravely."', then: function () { F.say('I ran. Write that I ran. She\'ll know if I\'m lying.', HOBB); letterLine1(); } },
      { text: '"I am warm and well fed."', then: function () { F.say('She\'s met the army. Cross that out.', HOBB); letterLine1(); } },
      { text: '"There was an incident on patrol."', then: function () { F.say('Good. Sounds like paperwork. She trusts paperwork.', HOBB); letterLine2(); } }
    ]);
  }
  function letterLine2() {
    F.dialogue('Edgar writes', [
      { text: '"If they keep me, I died a hero."', then: function () { F.say('I\'m not dead! Don\'t give them ideas.', HOBB); letterLine2(); } },
      { text: '"If they keep me, it is only three days."', then: letterDone }
    ]);
  }
  function letterDone() {
    F.endDialogue();
    F.lines([
      [HOBB, 'Right. Put that. Sign it "your son, Hobb, still alive." Underline alive.'],
      [null, 'Edgar underlines alive, twice at Hobb\'s insistence, and folds the sheet into his coat.', function () { F.give('letter'); }],
      [HOBB, 'Right. Whatever you need for those marks, I saw it happen. Word of honour.']
    ]);
    F.flag('letterDone', true);
  }

  // ---------- The guard ----------

  function guardTalk() {
    var f = F.state.flags;
    F.dialogue('Talk to the pen guard', [
      {
        text: 'I\'m ready for the examiner.',
        then: function () { F.say('About time. Examiner! Next one!', GUARD); F.whenQuiet(startExam); }
      },
      {
        text: 'Hobb will strike the patrol report. Witness his mark.',
        show: function () { return f.hobbWillMark && !f.reportStruck; },
        then: function () {
          F.lines([
            [GUARD, 'Witnesses witness each other. Article nine. My shift slip\'s needed a countersignature since midnight, and nobody\'s touched it.'],
            [null, 'He pokes a smudged slip through the rails, a stub of pencil dangling from it on string.']
          ]);
          F.dialogue('Sign the guard\'s shift slip', [
            {
              text: 'Sign as Pte. Morrow.',
              then: function () {
                F.lines([
                  [null, 'Edgar writes Pte. Morrow. His wrist only tries to spell Rayman for the first two strokes.'],
                  [null, 'Hobb scratches a shaky left-handed cross over the patrol entry. The guard countersigns Hobb; Edgar countersigns the guard. The line vanishes under wet graphite.']
                ]);
                F.flag('reportStruck', true);
                F.endDialogue();
              }
            },
            { text: 'Not yet.', then: F.endDialogue }
          ]);
        }
      },
      {
        text: 'What\'s in the crate?',
        then: function () { F.say('Night\'s haul. One boot, one tooth, somebody\'s tin canteen. All going in the log, none of it going anywhere useful.', GUARD); guardTalk(); }
      },
      { text: 'Never mind.', say: false, then: F.endDialogue }
    ]);
  }

  function ringBell() {
    F.lines([
      [null, 'Edgar rings the hand bell. Far too loud for its size.'],
      [WREN_IN, 'Next!']
    ]);
    F.whenQuiet(startExam);
    return true;
  }

  // ---------- The scenes ----------

  F.scene('pen', {
    name: 'The quarantine pen',
    bg: 'assets/painted/pen_bg.jpg',
    fg: 'assets/painted/pen_fg.webp',
    svg: penSvg,
    walk: PEN_WALK,
    lights: function () { return [{ x: 872, y: 105, r: 220 }, { x: GLOW.x, y: 400, r: 170 }]; },
    entry: function (from) {
      if (from === 'tent') return { x: 560, y: 440, face: 'left' };
      return { x: 480, y: 470, face: 'right' };
    },
    speakerAnchor: function (who) {
      if (who === HOBB) return { x: HOBB_PEN.x, y: HOBB_PEN.y - 165 };
      if (who === GUARD) return { x: GUARD_AT.x, y: GUARD_AT.y - 215 };
      if ((who === WREN || who === WREN_IN) && F.Procedure.active) return { x: WREN_PEN.x, y: WREN_PEN.y - 215 };
      if (who === WREN || who === WREN_IN) return { x: 800, y: 170 };
      return null;
    },
    onEnter: function (s) {
      if (s.flags.examining) return;
      if (!s.flags.seenPen) {
        s.flags.seenPen = true;
        F.lines([
          [null, 'Back inside the pen. Hobb sits hunched on a crate beside the trough, nursing his bandaged hand against his ribs.'],
          [null, 'Edgar passes the tent wall. Through the canvas, the lamp\'s shadow bends toward him like a hound picking up a scent. Edgar freezes.']
        ]);
      }
    },
    // The pen gate opens onto the gate by dawn. Leaving quarantine is a dare with the pen
    // guard: a warning, then 'discharged' (js/scenes/connect.js; first draft, December 14).
    exits: function () {
      return [{
        side: 'left', label: 'Pen gate', to: 'pen', walk: { x: 60, y: 470 },
        blocked: function (s) {
          if (s.flags.beatDone) return 'Not now.';
          return F.Deaths.dare('pengate',
            [[null, 'Edgar lifts the latch on the pen gate. Beyond it wait the fort gate, the road, and daylight.'], [GUARD, 'Quarantine. Back on the straw.'], [null, 'He drops the latch.']],
            [[null, 'Edgar lifts the latch again and steps out toward the gate, the road, and the morning.'], [GUARD, 'Second time\'s the regulation.']],
            'discharged');
        }
      }];
    },
    hs: {
      hobb: {
        name: 'Hobb',
        at: { x: 290, y: 450 },
        face: 'left',
        look: 'Private Hobb, minus one rifle, plus a thick bandage. He keeps glancing at his knuckles as if waiting for them to turn traitor.',
        talk: function () { hobbTalk(); return true; },
        use: function (held) {
          if (held === 'knife') {
            return F.Deaths.dare('hobb3',
              [[null, 'Edgar looks at his blade, then at the kid clutching his bandaged hand. No. Not him.']],
              [[null, 'Edgar steps forward with the blade low.'], [GUARD, 'Knife in the pen!']],
              'assault');
          }
          if (held === 'letter') return 'Hobb shakes his head. "You hold it. If they keep me, post it. If they don\'t, post it anyway."';
          return false;
        },
        voice: 'Not on a frightened kid with a bandaged hand. He is not that far gone.'
      },
      guard: {
        name: 'Pen guard',
        at: { x: 420, y: 444 },
        face: 'left',
        look: 'A grey-haired soldier with a whistle, a pencil on twine, and his back turned to the pen. Under the Ordinance, trouble only comes from outside.',
        talk: function () { guardTalk(); return true; },
        use: function (held) {
          if (held === 'knife') {
            return F.Deaths.dare('guard3',
              [[null, 'Edgar weighs a borrowed army knife against a whistle, a rifle, and a wall packed with reinforcements. The knife loses.']],
              [[null, 'Edgar thrusts the blade between the rails.'], [GUARD, 'Knife!']],
              'assault');
          }
          return false;
        },
        voice: function () {
          F.flag('procName', 'pen');
          F.Procedure.start(penProcedure, GUARD);
          return true;
        }
      },
      post: {
        name: 'Notice post',
        at: { x: 310, y: 440 },
        look: function (s) {
          return s.flags.noticePosted
            ? 'GHOUL ALERT, nailed straight and official. Masks stay on. Edgar has never felt such warmth toward Commander Rundle\'s stationery.'
            : 'A bare timber post with a single empty nail at eye level. Under the Ordinance, an alert only holds while posted.';
        },
        use: function (held) {
          if (held === 'notice') {
            F.remove('notice');
            F.flag('noticePosted', true);
            F.lines([
              [null, 'Edgar presses the ghoul alert onto the empty nail. Last night he stole it off a board; this morning he enforces it.'],
              [null, 'Ordinance of the Ghoul, article two: during an active alert, masks remain on. He reads it twice for the sheer pleasure of it.']
            ]);
            return true;
          }
          return false;
        }
      },
      trough: {
        name: 'Water trough',
        at: { x: 150, y: 445 },
        look: 'Shared trough water for every detainee under the Ordinance. Chopped straw floats on top, along with something cloudy.',
        take: function () {
          return F.Deaths.dare('trough',
            [[null, 'Edgar looks from the trough to Hobb\'s bandage and back again. Not thirsty.']],
            [[null, 'Smoke and hot rubber have scraped his throat raw. He lifts the mask an inch and drinks.']],
            'watered');
        },
        use: function (held) { return held ? false : F.scenes.pen.hs.trough.take(); }
      },
      bell: {
        name: 'Hand bell',
        at: { x: 430, y: 440 },
        look: 'A heavy iron bell hanging from a hook. Ring when ready to waste Wren\'s morning.',
        take: ringBell,
        use: function (held) { return held ? false : ringBell(); }
      },
      pengate: {
        name: 'Pen gate',
        at: { x: 550, y: 440 },
        look: 'Chained timber gate with a brass padlock. The guard holds the key and only turns it for Wren\'s call.',
        use: function (held) { return held ? false : 'Padlocked tight. Opens for the bell and nothing else.'; }
      },
      crate: {
        name: 'Evidence crate',
        at: { x: 680, y: 440 },
        look: function (s) {
          return s.flags.noticeInCrate
            ? 'The night\'s haul waiting to be logged. Pinned under a flat stone sits a ghoul alert notice dusted grey with bone ash. His.'
            : 'The night\'s haul waiting for a clerk: one mud-caked boot, a ghoul\'s tooth wrapped in rag, and a battered canteen.';
        },
        take: function (s) {
          if (!s.flags.noticeInCrate) return 'Nothing left worth risking his fingers for. Just a boot, a tooth, and a tin cup.';
          s.flags.noticeInCrate = false;
          F.say('While the guard scans the road, Edgar reaches through the rails and slides his ghoul alert out from under the stone. Confiscated property, reclaimed.');
          F.give('notice');
          return true;
        }
      },
      ties: {
        name: 'Tent ties',
        at: { x: 800, y: 440 },
        face: 'right',
        look: function (s) {
          var n = s.flags.tiesCut || 0;
          return n ? n + ' of the tent ties hang cut. The canvas lifts and flaps above them.'
            : 'Short hemp ties peg the canvas down just outside the rails. Directly behind that cloth sits Wren\'s table and the shriving lamp.';
        },
        use: function (held) {
          if (held !== 'knife') return false;
          var n = (F.flag('tiesCut') || 0);
          if (n >= TIES.length) return 'Every tie along this wall hangs loose. One more gust and the whole tent leaves for Harrowdon.';
          F.flag('tiesCut', n + 1);
          F.say(n === 0
            ? 'Edgar reaches through the rails and saws a rope tie clean through. The canvas lifts an inch; cold air rushes beneath it.'
            : 'Another hemp tie snaps. The canvas bellies inward.');
          return true;
        }
      },
      glow: {
        name: 'Lamplight on the canvas',
        at: { x: 800, y: 440 },
        look: function (s) {
          return lampClean(s)
            ? 'The flame\'s silhouette stands steady on the canvas, even tilting slightly away from him in the draught. It has lost interest.'
            : 'The flame\'s shadow bends straight toward him through the cloth, tracking the shadow in his ribs. A sharp draught from this side might push it back.';
        }
      },
      rails: {
        name: 'Pen rails',
        at: { x: 470, y: 440 },
        look: 'Three rough timber rails. Easy enough to vault, provided you ignore the guard\'s rifle and his shift slip.',
        take: function () {
          return F.Deaths.dare('rails',
            [[null, 'Edgar plants a boot on the bottom rail, eyes the rifle slung across the guard\'s back, and steps down again.']],
            [[null, 'Edgar clears the rails in one clean vault. Honestly, not bad form.']],
            'absconded');
        },
        use: function (held) { return held ? false : F.scenes.pen.hs.rails.take(); }
      }
    }
  });

  // The closing picture (see closingPicture). No walking; only the lines.
  F.scene('inside3', {
    name: 'Inside the gate',
    bg: CLOSING_READY ? 'assets/painted/inside_gate.jpg' : '',
    noEdgar: true,
    captionLow: true,
    svg: function () { return F.art.open() + '</svg>'; },
    walk: { x1: 480, x2: 480, y1: 500, y2: 500, s1: 1, s2: 1 },
    speakerAnchor: function (who) { return who === RUNNER ? { x: 650, y: 330 } : null; },   // the runner, ahead of him in the yard
    exits: function () { return []; },
    hs: {}
  });

  F.scene('tent', {
    name: 'The examiner\'s tent',
    bg: 'assets/painted/tent_bg.jpg',
    svg: tentSvg,
    walk: TENT_WALK,
    lights: function () { return [{ x: LAMP.x, y: 430, r: 260 }]; },
    entry: function () {
      if (F.flag('examining')) return { x: 300, y: 480, face: 'right' };
      return { x: 90, y: 486, face: 'right' };
    },
    speakerAnchor: function (who) {
      if (who === WREN || who === WREN_IN) return { x: WREN_AT.x, y: WREN_AT.y - 270 };
      if (who === HOBB) return { x: HOBB_STOOL.x, y: HOBB_STOOL.y - 185 };
      if (who === HOBB_OUT || who === GUARD) return { x: 70, y: 180 };
      return null;
    },
    exits: function () { return []; },
    hs: {
      lamp: {
        name: 'Shriving lamp',
        at: { x: 600, y: 482 },
        look: 'Tall iron stand, clear glass chimney, oil well topped up. The flame pulls toward whatever shadow a man carries.',
        use: function (held) { return held ? false : 'Wren bats his hand away without raising his eyes from the log.'; }
      },
      table: { name: 'Wound log', at: { x: 400, y: 480 }, look: 'Open to this morning\'s sheet. Every line lists a cause and a witness, or the single ugly word "presumed."' },
      stool: { name: 'Stool', at: { x: 300, y: 480 }, look: 'A three-legged stool, still warm from Hobb.' },
      cot: { name: 'Cot', at: { x: 800, y: 480 }, look: 'A narrow cot with the blanket squared to regulation corners. Nobody has ever been permitted to lie on it.' },
      flap: { name: 'Tent flap', at: { x: 110, y: 486 }, look: 'Tied back on its cord. Outside wait the pen, the rails, and Hobb watching every move.' }
    }
  });

  // ---------- Hooks ----------

  F.Beat3 = { startExam: startExam };
  document.addEventListener('DOMContentLoaded', defineEndings);
  if (F.Deaths) defineEndings();
})();
