/* The Fort: Beat 3B, the gate by day (state.beat === 5).

   Edgar loses the argument with Wren at the dawn gate (js/scenes/dawn.js), so he is the gate
   sentry all morning, with coffin seven on the cart at his elbow until the noon bell.
   The goal is the same as in Beat 2: ride into the fort in coffin seven.

     1. Get relieved. Standing order one: the sentry does not leave his post until relieved,
        and whoever gives the sentry the verse is his relief. Brann knows every verse and will
        not say it to a sentry, but he cannot let a wrong one stand. The board shows half of
        today's verse (the rain took the rest). Edgar finishes it wrongly; Brann corrects him,
        to the sentry, and is the relief.
     2. Get into the coffin unseen. Hobb, in the pen, still wants his letter written. Write
        it, and he will ring the pen bell when he sees Edgar at the cart: the bell brings Wren
        running and turns every head on the parapet. Climbing in without the bell is a dare.
     3. The lashing. Edgar cuts it to climb in and cannot tie it from inside. Brann, now the
        sentry, sees an untidy lashing and cannot leave it alone. (No puzzle: the reward for
        step 1.)
   Then the noon bell: the stores corporal signs for coffin seven, empty, and takes the cart
   in. At the stores door, Commander Rundle wants the escort Morrow's report. End card.

   Lines: Nathan's rewrite of December 14 (90_script_beat3b.txt). */
(function () {
  'use strict';

  var F = window.Fort;
  function A() { return F.art; }

  var BRANN = 'Brann';
  var HOBB = 'Hobb';
  var WREN = 'Wren';
  var CORP = 'Stores corporal';
  var RUNDLE = 'Commander Rundle';
  // Pike posts the next verse of Vigils, chapter three, at each bell. The night of Beat 1 had
  // three, four; this morning's bell, five bells on, has three, nine. (Vigils nine, two is the
  // escort verse of Beat 2.)
  var VERSE = '"The light that is shared is not diminished." Book of Vigils, three, nine.';

  // ---------- Endings ----------

  // Walking away from the post while he is the sentry: a warning from the parapet, then
  // 'relieved'. Also used by the gate at dawn (js/scenes/dawn.js). Nathan's text, December 15.
  F.leaveDawnPost = function () {
    return F.Deaths.dare('dawnpost',
      [[null, 'Edgar takes three paces down the road.'], ['The parapet', 'Sentry! Back to your post! Standing order one!'], [null, 'He steps back to the box. Above him, the parapet holds its aim a beat longer before looking away.']],
      [[null, 'Edgar decides an all-night vigil has earned him a short walk.'], [null, 'The parapet disagrees, once.']],
      'relieved');
  };

  function defineEndings() {
    var D = F.Deaths;
    if (!D || !D.define) return;
    // Leaving the post at the gate at dawn (js/scenes/dawn.js and here): Nathan's text, December 15.
    D.define('relieved', {
      title: 'Relieved, by the parapet',
      body: 'The morning watch knows standing order one by heart, and its aim is steady in daylight. At muster, the duty sergeant reads the gate book aloud: sentry absent from post at dawn; post found vacant; sentry located forty yards down the road. Examiner Wren signs the death slip without walking any closer.',
      button: 'Return to the post'
    });
    D.define('robber', {
      title: 'Shot, as grave robber',
      body: 'A rifleman on the wall spots the morning\'s relief elbow-deep in a stores coffin in broad daylight, and does the quick sum the Ordinance taught him. Brann writes up the incident report. It runs three pages, with an appendix on knotwork.',
      button: 'Return to before the cart'
    });
  }

  // ---------- Starting the beat ----------

  // carry: the state at the end of the argument (or null, from the menu).
  F.startBeat3B = function (carry) {
    F.start3B = { carry: carry ? JSON.stringify(carry) : null };
    var s = F.newState();
    s.beat = 5;
    s.scene = 'gate3b';
    if (carry) {
      s.inv = JSON.parse(JSON.stringify(carry.inv));
      s.ledger = carry.ledger.slice();
      s.change = carry.change;
      s.hintsUsed = carry.hintsUsed;
      s.pages = carry.pages;
      s.pagesFound = JSON.parse(JSON.stringify(carry.pagesFound));
      ['marked', 'escapes', 'voiceUsed'].forEach(function (k) { if (carry.flags[k]) s.flags[k] = carry.flags[k]; });
    } else {
      s.inv = {
        items: ['knife', 'uniform', 'mask', 'manifest'],
        facts: ['vinson', 'shadowlight', 'procedure', 'counted'],
        orders: ['gateOrders']
      };
      s.ledger = [];
      s.change = 0;
    }
    if (s.inv.orders.indexOf('gateOrders') < 0) s.inv.orders.push('gateOrders');
    s.edgar = { x: 440, y: 440, face: 'right' };
    F.state = s;
    F.ui.verb = 'walk';
    F.ui.held = null;
    F.ui.disabled = {};
    F.ui.busy = false;
    F.ui.dialogue = null;
    if (F.clearSpeech) F.clearSpeech();
    F.meta.reached3B = true;
    F.saveMeta();
    F.resetView();
    F.renderLog(true);
    F.hideOverlay();
    F.go('gate3b');
  };

  // ---------- The gate by day ----------

  var D = function () { return F.Dawn; };       // the dawn gate's layout (js/scenes/dawn.js)
  var BRANN_WAIT = { x: 585, y: 456 };          // waiting by the postern for the sergeant
  var EDGAR_OFF = { x: 360, y: 486 };           // where Edgar steps once relieved
  var CORP_AT = { x: 330, y: 480 };             // the corporal, at the back of the cart
  var CART_USE = { x: 318, y: 482 };            // where Edgar stands to use the cart

  function gateSvg(s) {
    var art = A();
    var f = s.flags;
    var sAt = D().sAt;
    var out = art.open();
    out += art.rect('board', 486, 300, 90, 90);
    out += art.rect('gatedoor', 600, 150, 300, 250);
    if (!f.cartIn) out += D().cartAndHorse();
    // Brann: waiting by the postern, then the sentry at the post.
    if (f.brannHere && !f.relieved) {
      out += art.sprite('brann', BRANN_WAIT.x, BRANN_WAIT.y, {
        hs: 'brann', scale: sAt(BRANN_WAIT.y), who: BRANN, key: 'b3-brann',
        enter: 'path:' + D().POSTERN.x + '/' + D().POSTERN.y + '/' + sAt(D().POSTERN.y).toFixed(3)
      });
    }
    if (f.relieved) {
      var post = D().POST;
      out += art.sprite('brann', post.x, post.y, {
        hs: 'brann', scale: sAt(post.y), who: BRANN, key: 'b3-brann-post', noTurn: !!f.inCoffin,
        from: { key: 'b3-brann', enter: 'path:' + BRANN_WAIT.x + '/' + BRANN_WAIT.y + '/' + sAt(BRANN_WAIT.y).toFixed(3) }
      });
    }
    // The stores corporal, at noon.
    if (f.corpHere && !f.cartIn) {
      var pn = D().POSTERN;
      out += art.sprite('corporal', CORP_AT.x, CORP_AT.y, {
        hs: 'corporal', scale: sAt(CORP_AT.y), who: CORP, key: 'b3-corp', flip: true,
        enter: 'path:' + pn.x + '/' + pn.y + '/' + sAt(pn.y).toFixed(3)
      });
    }
    return out + '</svg>';
  }

  function intro() {
    F.ui.busy = true;
    F.lines([
      [null, 'Wren\'s tent flap drops shut. Morning grinds on. The parapet changes watch, the mud begins to steam, and Edgar keeps his post in a dead man\'s coat. Coffin seven sits on the cart at his elbow, lashed for stores until the noon bell.'],
      [null, 'Out of the postern steps Brann, examined, cleared, and lugging a bundle of fresh-cut spades with the Rota jammed under one arm.', function () { F.flag('brannHere', true); F.render(); }],
      [BRANN, 'Morning, Morrow. Don\'t mind me. Fresh spades for the burial ground. Waiting on the sergeant to sign me out.'],
      [BRANN, 'And before you ask: no. Pike\'s rule. Whoever gives the sentry the verse becomes his relief. Ask Hobb how well that worked out. I\'ve got spades to sharpen.']
    ]);
    F.whenQuiet(function () { F.ui.busy = false; F.render(); });
  }

  // ---------- Brann ----------

  function brannTalk() {
    var f = F.state.flags;
    if (f.relieved) {
      F.say(f.inCoffin ? 'Square. Lovely.' : 'Don\'t speak to me. I\'m on duty. Thanks to you. Pike\'s rule, Morrow. Pike\'s rule.', BRANN);
      return;
    }
    F.dialogue('Talk to Brann', [
      {
        text: 'What\'s today\'s verse?',
        then: function () { F.endDialogue(); F.say('Nice try. Not to the sentry. You\'d stick me in that box till noon.', BRANN); }
      },
      {
        text: 'Halt. Password.',
        then: function () { F.endDialogue(); F.say('I\'m not leaving yet. I\'m waiting. You can\'t challenge a man who\'s waiting. Pike\'s rule, subsection waiting.', BRANN); }
      },
      {
        text: '"The light that is shared... is the light that is spent." That today\'s?',
        show: function () { return F.has('verseHalf'); },
        then: relief
      },
      { text: 'Never mind.', say: false, then: F.endDialogue }
    ]);
  }

  function relief() {
    F.endDialogue();
    F.ui.busy = true;
    F.lines([
      [BRANN, 'Spent? Is NOT DIMINISHED. ' + VERSE + ' Honestly, Morrow, it\'s pinned right on the...'],
      [null, 'Brann stops dead.'],
      ['Edgar', 'Thank you, relief.'],
      [BRANN, 'No. No, no, no. I said it to the gate. I was facing the gate.'],
      ['Edgar', 'You were looking straight at me.'],
      [null, 'Standing order one has no subsections. Brann sets his spades down hard and steps up to the post.', function () {
        F.flag('relieved', true);
        F.render();
        F.Actor.walkTo(EDGAR_OFF.x, EDGAR_OFF.y, null, 'right');
      }],
      [BRANN, 'Noon bell. I\'m off at the noon bell. Then you get your sentry box right back, Morrow, with my compliments.']
    ]);
    F.whenQuiet(function () { F.ui.busy = false; F.render(); });
  }

  // ---------- Into the coffin ----------

  function climbIn() {
    var f = F.state.flags;
    var knife = F.has('knife');
    F.ui.busy = true;
    F.lines([
      [null, 'Edgar leans an elbow on the cart wheel, casual as he can manage, and lifts two fingers toward the pen.'],
      [null, 'From behind the rails, an iron bell erupts: loud, tinny, relentless.'],
      [WREN, 'Who is hammering that bell? Is somebody dying? Somebody had better be dying!'],
      [null, 'Every helmet on the parapet snaps toward the pen. Brann cranes out past the sentry box to look.'],
      [null, knife
        ? 'Edgar slices the hitch clean with the knife, lifts the lid a hand\'s width, and folds himself into coffin seven.'
        : 'Edgar picks the hitch loose with his fingernails, lifts the lid a hand\'s width, and folds himself into coffin seven.', function () {
        F.flag('inCoffin', true);
        F.render();
      }],
      [null, 'The lid drops home. Slack rope lies tangled across the pine.'],
      [null, 'The bell stops. Brann turns back to his post, and his eyes snag on the cart.'],
      [BRANN, 'Who lashes a stores load like a bootlace? Rota, article twelve: a load is lashed square or not at all.'],
      [null, 'Brann cannot leave bad knotwork alone. He hauls the rope tight, throws two crisp hitches, and gives the lid a sharp pat.'],
      [BRANN, 'There. Square.'],
      [null, 'Inside the dark, Edgar hears each knot bite home. He couldn\'t get out now if he tried.'],
      [null, 'The noon bell tolls over the wall.'],
      [null, 'The postern bangs open. Out marches the stores corporal: wide-shouldered, unhurried, a heavy ring of keys at his hip and a stores ledger under his arm.', function () {
        F.flag('corpHere', true);
        F.render();
      }],
      [CORP, 'Stores. One coffin, pine, number seven, empty, for return. Who\'s sentry?'],
      [BRANN, 'Brann. Regrettably.'],
      [null, 'The corporal runs a thick thumb along the lashing across coffin seven.'],
      [CORP, 'Lashed square. Somebody out here knows a proper knot.'],
      [BRANN, 'Somebody does.'],
      [CORP, 'Sign here, sentry. Coffin seven. Empty.'],
      [null, 'Brann signs. The main gate groans open. The corporal takes the horse by the bridle and leads the cart inside the fort.', function () {
        F.flag('cartIn', true);
        F.render();
      }]
    ]);
    F.whenQuiet(function () { F.ui.busy = false; F.go('stores3b'); });
  }

  // ---------- The pen ----------

  var PEN_WALK = { x1: 40, x2: 920, y1: 428, y2: 512, s1: 1.28, s2: 1.42 };
  function penS(y) { return PEN_WALK.s1 + (y - PEN_WALK.y1) * (PEN_WALK.s2 - PEN_WALK.s1) / (PEN_WALK.y2 - PEN_WALK.y1); }
  var HOBB_PEN = { x: 200, y: 440 };     // on his crate, in front of the trough (as in Beat 3)

  function penSvg() {
    var art = A();
    var out = art.open();
    out += art.rect('bell', 398, 215, 46, 66);
    out += art.sprite('hobb_sit', HOBB_PEN.x, HOBB_PEN.y, { hs: 'hobb', scale: penS(HOBB_PEN.y) * 0.95, who: HOBB, key: 'hobb-pen3b' });
    return out + '</svg>';
  }

  function hobbTalk() {
    var f = F.state.flags;
    if (!f.metHobb3b) {
      f.metHobb3b = true;
      F.lines([
        [HOBB, 'Morrow. Wren checked my hand at sunrise. Three days, he says. Three days sat on this crate.'],
        [HOBB, 'Nobody tells me a thing. Nobody\'s even written to my mum.']
      ]);
    }
    F.dialogue('Talk to Hobb', [
      {
        text: 'I\'ll write your letter.',
        show: function () { return !f.letterDone; },
        then: function () { F.endDialogue(); letterScene(); }
      },
      {
        text: 'When you see me by the cart, ring the bell.',
        show: function () { return !f.hobbReady; },
        then: function () {
          F.endDialogue();
          if (!f.letterDone) {
            F.lines([
              [HOBB, 'The bell? Why would I do a favour for you? Nobody does anything for me.'],
              [HOBB, 'Nobody\'s even written to my mum.']
            ]);
            return;
          }
          F.lines([
            [HOBB, 'The bell? Wren\'ll come flying out. Whole parapet\'ll gawp.'],
            ['Edgar', 'That\'s the idea.'],
            [HOBB, '...You wrote my letter. All right. By the cart. I\'ll ring it like the yard\'s on fire.', function () { F.flag('hobbReady', true); }]
          ]);
        }
      },
      { text: 'Never mind.', say: false, then: F.endDialogue }
    ]);
  }

  // The letter (as in Beat 3): Hobb rejects any line that makes him sound braver than he is.
  function letterScene() {
    F.lines([
      [null, F.has('manifest') ? 'Edgar flips the burial manifest over to the clean side. Hobb passes him a chewed pencil stub through the rails.' : 'Hobb passes him a chewed pencil stub and a blank leaf ripped from his pay book through the rails.'],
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
      [HOBB, 'Right. I owe you one, Morrow. Just the one.']
    ]);
    F.flag('letterDone', true);
  }

  // ---------- The stores door, and the end ----------

  var STORES_WALK = { x1: 120, x2: 900, y1: 426, y2: 532, s1: 1.2, s2: 1.4 };
  function storesS(y) { return STORES_WALK.s1 + (y - STORES_WALK.y1) * (STORES_WALK.s2 - STORES_WALK.s1) / (STORES_WALK.y2 - STORES_WALK.y1); }
  var COFFIN_AT = { x: 470, y: 500 };
  var CORP_STORES = { x: 300, y: 488 };
  var RUNDLE_AT = { x: 650, y: 472 };

  function storesSvg(s) {
    var art = A();
    var f = s.flags;
    var out = art.open();
    var ca = F.PROPS.coffinArt.closed;
    var cw = 230, ch = cw * ca.aspect;
    out += '<g pointer-events="none" data-depth="' + COFFIN_AT.y + '"><ellipse cx="' + COFFIN_AT.x + '" cy="' + COFFIN_AT.y + '" rx="' + (cw * 0.5) + '" ry="9" fill="#000" opacity="0.4"/>' +
      '<image href="' + ca.src + '" x="' + (COFFIN_AT.x - cw / 2) + '" y="' + (COFFIN_AT.y - ch).toFixed(1) + '" width="' + cw + '" height="' + ch.toFixed(1) + '"/></g>';
    out += art.sprite('corporal', CORP_STORES.x, CORP_STORES.y, { scale: storesS(CORP_STORES.y), who: CORP, key: 's3b-corp' });
    if (f.rundleHere) {
      out += art.sprite('rundle', RUNDLE_AT.x, RUNDLE_AT.y, { scale: storesS(RUNDLE_AT.y), who: RUNDLE, key: 's3b-rundle', flip: true, enter: 'fade:900' });
    }
    return out + '</svg>';
  }

  // The closing picture: the view through the seam of coffin seven's lid
  // (assets/painted/coffin_seam.jpg, "Beat 3B: the closing picture" in the art doc). The last
  // lines play over it, with the caption at the bottom. Until it is painted, they play here.
  var CLOSING_READY = true;
  function ending() {
    F.ui.busy = true;
    F.lines([
      [null, 'Dark. Pine. The cart jolts over cobbles, pulls under the east wall, and stops. Heavy hands drag coffin seven off the bed and drop it onto wet planks.'],
      [CORP, 'Coffin seven, Commander. Present and empty.']
    ]);
    var last = [
      [null, 'Through a seam under the lid, Edgar catches a slice of the stores door, polished boots, and a bald, bearded head lit orange by the hatch lamp.', function () { F.flag('rundleHere', true); F.render(); }],
      [RUNDLE, 'Find me this escort Morrow. I want his report.']
    ];
    if (!CLOSING_READY) { F.lines(last); F.whenQuiet(endCard); return; }
    F.whenQuiet(function () {
      F.go('seam3b');
      F.lines(last);
      F.whenQuiet(endCard);
    });
  }

  function endCard() {
    F.ui.busy = false;
    F.flag('beatDone', true);
    F.meta.beat3BDone = true;
    F.saveMeta();
    F.showOverlay({
      title: 'End of the demo',
      sub: 'Beat 3B: The gate by day',
      body: 'Edgar Rayman lies inside the fort, sealed in coffin seven beneath the east wall, lashed square by the fussiest digger on the Rota. Four feet away stands the one man in the garrison who knows his face, asking for the escort Morrow.',
      footer: 'Hints used: ' + F.state.hintsUsed + '. Pages found: ' + F.pagesFoundCount() + ' of ' + F.pageTotal() + '. Endings found: ' + Object.keys(F.meta.endings).length + ' of ' + F.endingsTotal() + '.',
      buttons: [
        { label: 'Play Beat 3B again', fn: function () { F.restart(5); } },
        { label: 'Start from Beat 1', fn: function () { F.restart(1); } }
      ]
    });
  }

  // ---------- The scenes ----------

  F.scene('gate3b', {
    name: 'The gate by day',
    bg: 'assets/painted/gate_day_bg.jpg',
    svg: gateSvg,
    get walk() { return D().GATE_WALK; },
    // Inside coffin seven, Edgar is not on screen.
    noEdgar: function (s) { return !!s.flags.inCoffin; },
    lights: function () { return [{ x: 528, y: 405, r: 150 }, { x: 905, y: 448, r: 160 }]; },
    entry: function (from) {
      if (from === 'pen3b') return { x: 880, y: 470, face: 'left' };
      return { x: 440, y: 440, face: 'right' };
    },
    speakerAnchor: function (who) {
      var sAt = D().sAt;
      if (who === BRANN) {
        var p = F.flag('relieved') ? D().POST : BRANN_WAIT;
        return { x: p.x, y: p.y - 150 * sAt(p.y) - 10 };
      }
      if (who === CORP) return { x: CORP_AT.x, y: CORP_AT.y - 140 };
      if (who === WREN) return { x: 910, y: 260 };
      return null;
    },
    onEnter: function (s) {
      if (s.flags.seenGate3b) return;
      s.flags.seenGate3b = true;
      intro();
    },
    exits: function () {
      return [
        {
          side: 'left', label: 'Back down the road', walk: { x: 125, y: 470 },
          blocked: function (s) {
            return s.flags.relieved
              ? 'Back down the road is the wrong direction. Inside is where he needs to be, and inside is parked right beside him.'
              : F.leaveDawnPost();
          }
        },
        {
          side: 'right', label: 'To the quarantine pen', to: 'pen3b', walk: { x: 900, y: 470 },
          blocked: function (s) {
            return s.flags.relieved ? false : 'Standing order one. The sentry does not leave his post until relieved.';
          }
        }
      ];
    },
    hs: {
      brann: {
        name: 'Brann',
        at: function (s) { return s.flags.relieved ? { x: 470, y: 450 } : { x: 560, y: 462 }; },
        face: 'right',
        look: function (s) {
          return s.flags.relieved
            ? 'Brann, gate sentry under protest. He stands in the mud as if the post were cut two sizes too big.'
            : 'Brann: small, quick, a pencil stub behind each ear, and every verse in the Book locked in his skull. He won\'t recite one to a sentry. He knows that rule too.';
        },
        talk: function () { brannTalk(); return true; },
        use: function (held) {
          if (held === 'knife') return 'Pull a knife on the one man in the fort who knows every clause, in broad daylight, under a manned parapet. No.';
          if (held === 'gateOrders') return F.flag('relieved')
            ? 'Brann has read the standing orders. Now he lives in them.'
            : 'Brann peers over Edgar\'s thumb. "Standing order one. Precisely. Which is why my mouth stays shut."';
          return false;
        },
        voice: 'Not on Brann. Five minutes from now, he\'s going to be the most useful man at this gate.'
      },
      board: {
        name: 'Notice board',
        at: { x: 520, y: 420 },
        look: function () {
          if (!F.has('gateOrders')) F.give('gateOrders');
          if (!F.has('verseHalf')) F.give('verseHalf');
          return 'This bell\'s verse, pinned out in the morning drizzle and already bleeding: "The light that is shared..." The rest has washed into the wood grain. Underneath hang the standing orders. One: the sentry shall not leave his post until relieved.';
        }
      },
      cart: {
        name: 'The cart',
        at: { x: 330, y: 480 },
        face: 'left',
        look: function (s) {
          if (s.flags.inCoffin) return 'Coffin seven, lashed square.';
          return 'Coffin seven on the cart bed, lashed for stores until the noon bell. His way inside, parked at arm\'s length.';
        },
        use: function (held) {
          var f = F.state.flags;
          if (held && held !== 'knife') return false;
          if (!f.relieved) return 'Not from his post, in daylight, with Brann ten paces off and the whole parapet awake.';
          if (f.hobbReady) { F.Actor.walkTo(CART_USE.x, CART_USE.y, climbIn, 'left'); return true; }
          return F.Deaths.dare('cart3b',
            [[null, 'Edgar eyes the lashing. Brann eyes Edgar. The parapet eyes both of them. Not like this. Something has to pull their eyes away.']],
            [[null, 'Edgar bets the parapet is busy admiring the moor and starts working at the lashing.'], [BRANN, 'Ordinance of the Ghoul, article five! Hands off the dead!']],
            'robber', { x: CART_USE.x, y: CART_USE.y, face: 'left' });
        }
      },
      gatedoor: {
        name: 'The gate',
        at: { x: 640, y: 430 },
        face: 'right',
        look: 'Barred oak. At the noon bell it opens for stores, and for nothing else.',
        use: function (held) { return held ? false : 'Barred from inside until the noon bell.'; }
      }
    }
  });

  F.scene('pen3b', {
    name: 'The quarantine pen',
    bg: 'assets/painted/pen_bg.jpg',
    fg: 'assets/painted/pen_fg.webp',
    svg: penSvg,
    walk: PEN_WALK,
    lights: function () { return [{ x: 872, y: 105, r: 220 }, { x: 812, y: 400, r: 170 }]; },
    entry: function () { return { x: 600, y: 470, face: 'left' }; },
    speakerAnchor: function (who) {
      if (who === HOBB) return { x: HOBB_PEN.x, y: HOBB_PEN.y - 165 };
      if (who === WREN) return { x: 800, y: 170 };
      return null;
    },
    onEnter: function (s) {
      if (s.flags.seenPen3b) return;
      s.flags.seenPen3b = true;
      F.lines([
        [null, 'The pen gate stands open. The morning queue has already been cleared inside, leaving only Hobb to sit out the watch. He sits hunched on a crate beside the trough, cradling his bandaged hand. Behind the canvas, Wren\'s lamp burns and Wren\'s nib scratches.']
      ]);
    },
    exits: function () { return [{ side: 'left', label: 'Back to the gate', to: 'gate3b', walk: { x: 60, y: 470 } }]; },
    hs: {
      hobb: {
        name: 'Hobb',
        at: { x: 290, y: 450 },
        face: 'left',
        look: 'Private Hobb, waiting on the examiner with a bandaged hand and nothing to do but stare at it.',
        talk: function () { hobbTalk(); return true; },
        use: function (held) {
          if (held === 'letter') return 'Hobb shakes his head. "You keep it. Post it once you\'re inside."';
          if (held === 'knife') return 'Edgar looks at his blade, then at the kid clutching his bandaged hand. No. Not him.';
          return false;
        },
        voice: 'Not on a frightened kid with a bandaged hand. He is not that far gone.'
      },
      bell: {
        name: 'Hand bell',
        at: { x: 420, y: 444 },
        face: 'left',
        look: 'The iron pen bell. Ring it, and Wren bolts out of his tent while every helmet on the wall turns to stare.',
        use: function (held) {
          if (held) return false;
          return 'Ring it himself, and Wren charges straight at the man holding the handle. Much better if somebody else rings it while Edgar is elsewhere.';
        }
      }
    }
  });

  F.scene('seam3b', {
    name: 'Coffin seven',
    bg: CLOSING_READY ? 'assets/painted/coffin_seam.jpg' : '',
    noEdgar: true,
    captionLow: true,
    svg: function () { return A().open() + '</svg>'; },
    walk: { x1: 480, x2: 480, y1: 500, y2: 500, s1: 1, s2: 1 },
    speakerAnchor: function (who) {
      if (who === RUNDLE) return { x: 790, y: 215 };   // his eye at the right end of the seam
      if (who === CORP) return { x: 140, y: 215 };     // the boots at the left end
      return null;
    },
    exits: function () { return []; },
    hs: {}
  });

  F.scene('stores3b', {
    name: 'The stores door',
    bg: 'assets/painted/stores_bg.jpg',
    noEdgar: true,
    svg: storesSvg,
    walk: { x1: 480, x2: 480, y1: 500, y2: 500, s1: 1, s2: 1 },
    lights: function () { return [{ x: 660, y: 430, r: 280 }]; },
    speakerAnchor: function (who) {
      if (who === CORP) return { x: CORP_STORES.x, y: CORP_STORES.y - 230 };
      if (who === RUNDLE) return { x: RUNDLE_AT.x, y: RUNDLE_AT.y - 250 };
      return null;
    },
    onEnter: function () { ending(); },
    exits: function () { return []; },
    hs: {}
  });

  document.addEventListener('DOMContentLoaded', defineEndings);
  if (F.Deaths) defineEndings();
})();
