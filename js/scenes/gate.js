/* The Fort: Beat 1, screen 1. The Gate.
   Puzzle chain (see the Whiteboard):
   talk to the sentry -> learn the password is the daily verse
   knife on the notice board -> the ghoul alert notice and the verse
   give the verse -> Edgar becomes the sentry by mistake
   visit the lamp line -> the coffin cart arrives
   sign the manifest as Morrow -> cite standing order 3 -> lamp oil
   light lamp four -> the sergeant inspects -> the Vinson lie -> escort the dead (end of Beat 1)

   The voice can be used on any person here. It starts the gate Procedure. */
(function () {
  'use strict';

  var F = window.Fort;

  // Names can change after an escape, because the fort replaces the dead.
  function sentry() { return F.flag('sentryName') || 'Private Hobb'; }
  function driver() { return F.flag('driverName') || 'Corporal Dunmore'; }
  function sergeant() { return F.flag('sergeantName') || 'Sergeant Pike'; }
  function surname(full) { return full.split(' ').pop(); }

  // The sergeant's name if he stands at the gate now, else null (js/deaths.js picks who
  // shouts the charge).
  function pikeAtGate() {
    return F.flag('pikeHere') && !F.flag('beatDone') && personHere(sergeant()) ? sergeant() : null;
  }
  function personHere(name) {
    // A person drawn during the Procedure disappears if he is its victim.
    return !(F.Procedure.active && F.flag('procVictim') === name);
  }

  F.endings['gate-procedure'] = 'Correct procedure';

  // ---------- The voice Procedure at the gate ----------

  function officer() {
    return F.flag('procVictim') === sergeant() ? 'Lieutenant Crane' : sergeant();
  }
  function victim() { return F.flag('procVictim'); }

  var gateProcedure = {
    id: 'gate',
    kill: [
      [null, 'Edgar opens his mouth. What tears loose from under his ribs is not language and never was. The cost hits him all at once.'],
      [null, function () { return '' + victim() + ' has no time to turn. Something crosses the mud between them in less than a breath: wet iron, bone, a sound with no name. Then the post is empty.'; }],
      [null, 'Edgar drops to one knee in the mire. His vision swims. The alarm bell reaches him before the ground does.']
    ],
    steps: [
      {
        who: officer,
        say: 'Lamps on the gate. Doctrine Procedure for the Shadow-Bound. Step one. Identify.',
        narr: 'Shutters snap open along the parapet. One beam after another locks onto the same coat.',
        vision: 78,
        dur: 5000
      },
      {
        who: officer,
        say: 'Step two. Restrain.',
        narr: 'The postern bangs open. Two soldiers sprint out with irons. The first loses his footing in the mud; his lantern skids across the stones and dies. Between the gate lamp and the next post, a wedge of clean black opens.',
        vision: 62,
        dur: 5500
      },
      {
        who: officer,
        say: function () { return 'Step three. Charges. Murder of ' + victim() + ' on duty. Consort with the Shadow. Unauthorised display of a defunct company patch. All three will be entered.'; },
        narr: 'Iron bites his wrists and locks shut.',
        sys: 'He can no longer use anything.',
        vision: 50,
        disable: ['use'],
        dur: 6500
      },
      {
        who: officer,
        say: 'Step four. Silence the voice.',
        narr: 'They bring the bit. Cold iron, patient and familiar. It presses between his teeth and latches behind his skull, just as it did in the cell.',
        sys: 'He can no longer talk.',
        vision: 40,
        disable: ['talk'],
        dur: 5500
      },
      {
        who: officer,
        say: 'Step five. Enter the name in the ledger.',
        narr: 'A clerk on the parapet opens a bound book. Edgar hears the nib scratch. "Name?" the clerk calls. "Unknown," the officer replies. "Enter \'unknown, shadow-bound.\' The Doctrine will know which one."',
        sys: 'He can no longer take anything.',
        vision: 32,
        disable: ['take'],
        dur: 6000
      },
      {
        who: officer,
        say: 'Step six. Sentence. By the Doctrine, and by standing order of the Commander: death, immediate, by lamp and rope.',
        narr: 'Nobody hurries. Hurrying looks like doubt.',
        vision: 24,
        dur: 5000
      },
      {
        who: officer,
        say: 'Step seven. Execute.',
        narr: 'Hands hook under his arms. Above the gate hangs a supply beam and pulley, rope already threaded. The Doctrine does not waste hardware.',
        vision: 12,
        dur: 4500
      }
    ],
    window: {
      step: 1,
      hotspot: 'darkgap',
      verb: 'use',
      cue: 'The lamps have slipped. The dark is close. He can still reach it.',
      missed: 'Someone strikes a match and relights the dropped lantern, by regulation. The dark closes.'
    },
    escape: escapeThroughShadow,
    death: {
      id: 'gate-procedure',
      title: 'Correct procedure',
      text: function () {
        return 'They hang him from the supply beam above the gate he never crossed. The clerk notes the hour. ' + officer() + ' confirms every lamp on the line is still burning and signs the margin.\n\nThe ledger records one shadow-bound man, name unknown, disposed of according to procedure. Nothing else is entered. Nothing else is required.';
      }
    }
  };

  function startProcedure(name) { F.Procedure.start(gateProcedure, name); }

  // The escape: Edgar goes into the dark at the wall foot, past lamp four, where Shegra waits
  // (js/scenes/lampline.js draws her). His description is in the ledger now, so the gate is
  // closed to this run. The lamp line's left exit takes him round the wall (Beat 3C,
  // js/scenes/beat3c.js). Nothing restarts.
  function escapeThroughShadow(state, before) {
    var dead = victim();
    var who = officer();
    F.state.change += 1;
    F.addLedger('The gate, fourth bell. ' + dead + ', murdered on duty by an unknown man wearing Captain Vinson\'s company patch. Subject is shadow-bound. Entered the dark at the wall foot and did not emerge on our side. Sweep found nothing. Signed, ' + who + '.');
    F.flag('escapes', (F.flag('escapes') || 0) + 1);
    F.flag('gateEscape', true);
    F.flag('beatDone', true);
    F.go('lampline');
    F.lines([
      [null, 'Edgar throws himself sideways before the irons close. He runs along the wall foot with the dark shut over him like river ice, past lamp three, into the black past lamp four.'],
      [null, 'She is already there, as if she waited on this exact patch of mud for years and he kept her only a minute. Shegra smiles, unhurried.'],
      ['Shegra', 'Edgar.'],
      [null, 'He pushes past her. Something inside him tears loose and stays behind, clean and sudden as a pulled tooth.', function () { F.flag('shegraEscapeGone', true); F.render(); }],
      [null, 'Behind him, the fort\'s lanterns comb the empty road. Ahead, the wall runs on into the dark. The gate will not open for a man in Vinson\'s patch now. He will have to find another way round.']
    ]);
    F.say('Something in Edgar has changed. It will not change back.', 'sys');
    F.whenQuiet(function () { F.say('The lamp line runs on along the wall, into the dark. Round the wall, on the left.', 'sys'); });
  }

  // ---------- The sentry ----------

  function sentryTalk() {
    var N = sentry();
    var first = !F.flag('metSentry');
    F.flag('metSentry', true);
    if (F.flag('marked') && first) {
      F.say('Halt! Password. And keep your hands in the lamplight. Shadow-bound\'s loose out here tonight, and I\'m not dying over a regulation.', N);
    } else if (first) {
      F.say('Halt. Password.', N);
    } else {
      F.say('Password, or turn around. Those are your two options. Sergeant\'s orders.', N);
    }
    sentryMenu();
  }

  function sentryMenu() {
    var N = sentry();
    var P = sergeant();
    F.dialogue('Talk to ' + N, [
      {
        text: 'I\'m Captain Vinson\'s courier. Urgent dispatches.',
        show: function () { return F.has('vinson'); },
        then: function () {
          F.say('Couriers give the password. Urgent ones too. ' + surname(P) + ' says urgency\'s the first thing a spy fakes.', N);
          F.say('Edgar hates it when a sergeant makes sense.', null, function () { F.Actor.react('impatient', 2200); });
          sentryMenu();
        }
      },
      {
        text: 'I\'ve forgotten the password.',
        then: function () {
          F.say('Then you\'re staying on that side of the gate.', N);
          F.say('Couldn\'t you jog my memory?', 'Edgar');
          F.say('Telling you the password is the one thing they\'ll flog me for doing with the password.', N);
          sentryMenu();
        }
      },
      {
        text: 'Long night?',
        then: function () {
          F.lines([
            [N, '' + surname(P) + ' changes it every bell. Verse of the Day. Says a faithful man always knows the verse.'],
            ['Edgar', 'And do you?'],
            [N, 'Haven\'t known a verse since I was nine. Used to check the board, till some clerk glued a ghoul notice right over it. Tear down a posted notice and it\'s a flogging. So now nobody knows the password. Least of all me.'],
            ['Edgar', 'Then how do you check it?'],
            [N, 'I listen for confidence.']
          ]);
          F.give('verseIsPassword');
          sentryMenu();
        }
      },
      {
        text: '"The lamp that is tended does not fail."',
        show: function () { return F.has('verse'); },
        then: becomeSentry
      },
      { text: 'Never mind.', say: false, then: F.endDialogue }
    ]);
  }

  function becomeSentry() {
    var N = sentry();
    var P = sergeant();
    F.lines([
      [N, 'Right. Thank the Doctrine. You\'re my relief, then.'],
      ['Edgar', 'Sorry?'],
      [N, '' + surname(P) + ' said my relief\'d know the verse, since nobody else bothers. Here.'],
      [null, '' + N + ' shoves his lantern and a folded sheet of orders into Edgar\'s chest.', function () { F.give('lantern'); F.give('gateOrders'); }],
      [N, 'Lamps stay lit every bell. ' + surname(P) + ' counts \'em. Counted twice tonight and cuffed me both times. Good luck.'],
      [null, 'Two knocks. The gate opens the width of a shoulder and shuts again. Inside, a timber bar drops home.', function () { F.flag('isSentry', true); }],
      [null, 'Edgar stands in the mud, holding the lantern of the man whose job was to keep him out.'],
      ['Edgar', 'Wait. No, no. I gave the password. The password is for going in.', function () { F.Actor.react('horror_a', 2600); }],
      [N + ' (inside)', 'Not if you\'re relief. Read your orders.']
    ]);
    F.endDialogue();
  }

  // ---------- The cart driver ----------

  function driverTalk() {
    var D = driver();
    if (!F.flag('metDriver')) {
      F.flag('metDriver', true);
      F.say('Gate sentry. Manifest for the burial ground. Seven dead, Captain Vinson\'s convoy. Sign it.', D);
    } else {
      F.say('Sentry.', D);
    }
    driverMenu();
  }

  function driverMenu() {
    var D = driver();
    F.dialogue('Talk to ' + D, [
      {
        text: 'Sign the manifest.',
        say: false,
        show: function () { return !F.flag('signed'); },
        then: signMenu
      },
      {
        text: 'Why seven coffins? I count six bodies.',
        then: function () {
          F.lines([
            [D, 'The manifest says seven. The road yielded six. The manifest is not in error.'],
            ['Edgar', 'So the road is.'],
            [D, 'Now you understand the service. The seventh rides empty to match the count.']
          ]);
          F.flag('askedSeven', true);
          driverMenu();
        }
      },
      {
        text: 'Who\'s the seventh?',
        show: function () { return F.flag('askedSeven') && !F.flag('askedWho'); },
        then: function () {
          F.flag('askedWho', true);
          F.lines([
            [D, 'One of Vinson\'s. Missing, presumed. The clan took the body. Oddly, they took his coat as well. The clan does not wear coats.'],
            [null, 'Edgar develops a sudden interest in the horse.']
          ]);
          driverMenu();
        }
      },
      {
        text: 'Is the cart going inside?',
        then: function () {
          F.say('No dead pass the walls. Ordinance of the Ghoul, Article 1. They go to the burial ground and burn before the next bell.', D);
          F.say('The one cart that might have rolled past the gate is forbidden by law to touch it.');
          driverMenu();
        }
      },
      {
        text: 'I need oil for the lamp line.',
        show: function () { return F.flag('seenLamp4') && !F.has('oil') && !F.flag('lamp4Lit'); },
        then: function () {
          if (!F.flag('signed')) {
            F.say('Sign the manifest first. I do not issue oil to men who do not exist on paper.', D);
            driverMenu();
            return;
          }
          F.say('Pyre oil is for the pyre.', D);
          oilMenu();
        }
      },
      { text: 'Never mind.', say: false, then: F.endDialogue }
    ]);
  }

  function signMenu() {
    var D = driver();
    if (!F.flag('signIntro')) {
      F.flag('signIntro', true);
      F.say('Standing order four: the sentry signs every manifest that passes the gate. It does not specify whose name.');
    }
    F.dialogue('Sign as...', [
      { text: 'Edgar Rayman', say: false, then: signAsRayman },
      { text: function () { return 'Pte. ' + surname(sentry()); }, say: false, show: function () { return !F.flag('struckHobb'); }, then: signAsSentry },
      { text: 'Pte. Morrow', say: false, then: function () { signAsMorrow(false); } },
      { text: 'Not yet.', say: false, then: driverMenu }
    ]);
  }

  function signAsMorrow(corrected) {
    var D = driver();
    if (!corrected) {
      F.lines([
        [null, 'Edgar signs "Pte. Morrow" in a loose, unhurried hand. No nerves, no tremor.'],
        [D, 'Morrow. Company?'],
        ['Edgar', 'Vinson\'s.'],
        [D, 'Vinson\'s company is dead.'],
        ['Edgar', 'Most of it.']
      ]);
    }
    F.lines([
      [null, '' + D + ' holds his gaze a beat too long, then tears a carbon sheet from the manifest and holds it down.'],
      [D, 'Then you will want to see them off.']
    ]);
    F.flag('signed', true);
    F.give('manifest');
    driverMenu();
  }

  // ----- He signs his own name. He can bluff, or accept it.

  F.endings['signed-in-full'] = 'Signed in full';

  var signedInFull = {
    id: 'signed-in-full',
    title: 'Signed in full',
    text: function () {
      var D = driver();
      return '' + D + ' follows the Procedure for a wanted man who identifies himself. It is a brief Procedure, having never been tested before. Edgar is in a cell within the hour, and back on a cart by morning.\n\nThe manifest travels to Harrowdon as evidence: the only confession in Doctrine archives executed on a burial form. The clerks pass it around. Commander Rundle has it framed.';
    }
  };

  function caught(snap) {
    F.endDialogue();
    F.showEnding(signedInFull, snap, 'Return to before the signature');
  }

  function signAsRayman() {
    var D = driver();
    var snap = F.snapshot();
    F.flag('raymanStrikes', 0);
    F.lines([
      [null, 'Edgar signs "Edgar Rayman" cleanly and without thinking. Twenty years of muscle memory, and nobody briefed his wrist.'],
      [null, 'He stares at the ink. The ink stares back.', function () { F.Actor.react('horror_b', 2600); }],
      [D, 'Rayman.'],
      [null, '' + D + ' reads it a second time, slowly, checking the letters like an audit.'],
      [D, 'Edgar Rayman. That name is on the Commander\'s list. In three jurisdictions.']
    ]);
    raymanMenu(snap);
  }

  function raymanStrike(snap) {
    var n = (F.flag('raymanStrikes') || 0) + 1;
    F.flag('raymanStrikes', n);
    if (n >= 3) {
      F.lines([
        [driver(), 'That is three explanations. The Procedure requires one, and requires it to be true.'],
        [null, 'His hand moves to the bell rope on the cart.']
      ]);
      caught(snap);
      return;
    }
    raymanMenu(snap);
  }

  function raymanMenu(snap) {
    var D = driver();
    F.dialogue('Explain the signature', [
      {
        text: 'It\'s a common name.',
        show: function () { return !F.flag('rb1'); },
        then: function () {
          F.flag('rb1', true);
          F.lines([
            [D, 'There are four Raymans on the Commander\'s list. One of them is an Edgar. He wears a gas mask.'],
            [null, 'Behind the glass lenses, Edgar\'s face goes very warm.']
          ]);
          raymanStrike(snap);
        }
      },
      {
        text: 'I\'m his cousin. Edwin. We share a signature to save ink.',
        show: function () { return !F.flag('rb2'); },
        then: function () {
          F.flag('rb2', true);
          F.lines([
            [D, 'You wrote Edgar.'],
            ['Edgar', 'Family name. Terrible at weddings.']
          ]);
          raymanStrike(snap);
        }
      },
      {
        text: 'I signed on his behalf. As a courtesy. He\'s very busy.',
        show: function () { return !F.flag('rb3'); },
        then: function () {
          F.flag('rb3', true);
          F.lines([
            [D, 'Busy doing what?'],
            ['Edgar', 'Being hunted, mostly.'],
            [null, 'The corporal\'s pen stops moving.']
          ]);
          raymanStrike(snap);
        }
      },
      {
        text: 'That\'s not an R. It\'s an M. The ink ran.',
        then: function () {
          F.lines([
            [null, 'Before the corporal can object, Edgar takes the nib back and helps the ink along. "Rayman" vanishes into a wet smear. Out of the smear, through sheer nerve, emerges "Morrow."'],
            [D, 'A corrected signature must be initialled.'],
            [null, 'Edgar adds "E. M." beside it.'],
            [D, 'E.'],
            ['Edgar', 'Ewan.'],
            [null, '' + D + ' looks at the smudge, then at Edgar, then inward at the rulebook. A corrected, initialled signature is valid. The regulations leave him no choice.'],
            [D, 'Ewan Morrow.']
          ]);
          F.flag('smudged', true);
          signAsMorrow(true);
        }
      },
      {
        text: 'Yes. That Edgar Rayman.',
        then: function () {
          F.lines([
            [D, 'Thank you. That is very helpful. Most of them lie.'],
            [null, 'He reaches for the bell rope without haste, filing the arrest before he rings it.']
          ]);
          caught(snap);
        }
      }
    ]);
  }

  // ----- He signs the name of the sentry he has just talked to.

  function signAsSentry() {
    var D = driver();
    var H = surname(sentry());
    var snap = F.snapshot();
    F.flag('excuses', 0);
    F.lines([
      [null, 'Edgar signs "Pte. ' + H + '." It was the last name he heard, and his hand grabbed it first.'],
      [D, H + '.'],
      [D, H + ' went inside. I heard him complaining through the gate. You are not ' + H + '.']
    ]);
    excuseMenu(snap);
  }

  function excuseHeard(snap) {
    var D = driver();
    var n = (F.flag('excuses') || 0) + 1;
    F.flag('excuses', n);
    if (n >= 3) {
      F.lines([
        [D, 'Stop. I have no form for any of that. Strike it through, initial the strike, and sign again. Correctly.'],
        [null, 'Edgar draws a neat line through the name. First mistake tonight fixed without bloodshed.']
      ]);
      F.flag('struckHobb', true);
      signMenu();
      return;
    }
    excuseMenu(snap);
  }

  function excuseMenu(snap) {
    var D = driver();
    var H = surname(sentry());
    F.dialogue('Explain the signature', [
      {
        text: 'There are two ' + H + 's. I\'m the other one.',
        show: function () { return !F.flag('ex1'); },
        then: function () {
          F.flag('ex1', true);
          F.lines([
            [D, 'Which one?'],
            ['Edgar', 'The worse one.'],
            [D, 'The muster roll lists one ' + H + '.'],
            ['Edgar', 'They always leave me off. Sore point in the family.']
          ]);
          excuseHeard(snap);
        }
      },
      {
        text: '' + H + ' asked me to sign for him. He\'s got a condition.',
        show: function () { return !F.flag('ex2'); },
        then: function () {
          F.flag('ex2', true);
          F.lines([
            [D, 'What condition?'],
            ['Edgar', 'Cramp. Of the signing hand. Comes on at night. Like wolves.'],
            [D, 'Then he may sign with his off hand. The regulations permit it. I wrote to ask.']
          ]);
          excuseHeard(snap);
        }
      },
      {
        text: 'It\'s a tribute. To his service.',
        show: function () { return !F.flag('ex3'); },
        then: function () {
          F.flag('ex3', true);
          F.lines([
            [D, 'He has served eleven months.'],
            ['Edgar', 'And what a moving eleven months they\'ve been.']
          ]);
          excuseHeard(snap);
        }
      },
      {
        text: '"' + H + '" is a rank. In Vinson\'s company.',
        show: function () { return !F.flag('ex4'); },
        then: function () {
          F.flag('ex4', true);
          F.lines([
            [D, 'It is not.'],
            ['Edgar', 'Captain Vinson brought it in near the end. Never caught on. Not much did, near the end.']
          ]);
          excuseHeard(snap);
        }
      },
      {
        text: 'I am ' + H + '.',
        show: function () { return !F.flag('ex5'); },
        then: function () {
          F.flag('ex5', true);
          F.lines([
            [null, '' + D + ' climbs down, crosses to the gate, and raps twice.'],
            [D, 'Private ' + H + '!'],
            [sentry() + ' (inside)', 'What?'],
            [D, 'Are you ' + H + '?'],
            [sentry() + ' (inside)', 'Since birth. Why?'],
            [null, '' + D + ' climbs back onto the box. He has all night and a clause for every minute of it.'],
            [D, 'Then who are you?']
          ]);
          F.dialogue('Who are you?', [
            {
              text: 'Morrow. Private Morrow. I panicked.',
              then: function () {
                F.say('Strike it through. Initial the strike. Sign again. Correctly.', D);
                F.flag('struckHobb', true);
                signMenu();
              }
            },
            {
              text: 'Edgar Rayman.',
              then: function () {
                F.lines([
                  [null, 'The name is out before he can bite it back. Neither of them moves.'],
                  [D, 'Thank you. That is very helpful.']
                ]);
                caught(snap);
              }
            }
          ]);
        }
      }
    ]);
  }

  function oilMenu() {
    var D = driver();
    F.dialogue('Talk to ' + D, [
      {
        text: 'Standing order three: every lamp lit at every bell. The sergeant counts them.',
        show: function () { return F.has('gateOrders'); },
        then: function () {
          F.lines([
            [null, '' + D + ' goes still. Behind his eyes, drawers slide open, cross-reference, and hit metal.'],
            [D, 'The lamp rule is a Standing Order. The pyre rule is a Procedure. A Standing Order outranks a Procedure.'],
            [null, 'He unties one tin flask from the cask and holds it out without letting go.'],
            [D, 'One flask. Sign for it.'],
            ['Edgar', 'As Morrow?'],
            [D, 'As whoever you are.']
          ]);
          F.say('Edgar signs "Morrow" without hesitation. It comes easier now, which is a bad sign.');
          F.give('oil');
          driverMenu();
        }
      },
      {
        text: 'Please?',
        then: function () {
          F.say('The Procedure has no section for "please." I have checked.', D);
          oilMenu();
        }
      },
      { text: 'Never mind.', say: false, then: driverMenu }
    ]);
  }

  // ---------- The sergeant ----------

  function sergeantTalk() {
    var S = sergeant();
    F.lines([
      [S, 'Twelve lamps. Twelve lit. Correct.'],
      [null, 'His eyes drop to Edgar\'s shoulder and stay there.'],
      [S, 'That is Captain Vinson\'s patch.']
    ]);
    sergeantMenu();
  }

  function sergeantMenu() {
    var S = sergeant();
    F.dialogue('Talk to ' + S, [
      {
        text: 'It was a gift.',
        then: function () {
          F.lines([
            [S, 'From a dead company.'],
            ['Edgar', 'They were done with it.'],
            [S, 'Explain the patch, Private, or I explain the cells.']
          ]);
          sergeantMenu();
        }
      },
      {
        text: 'What patch?',
        then: function () {
          F.say('The one on your shoulder. The one I am looking at. The one I am about to write down.', S);
          sergeantMenu();
        }
      },
      {
        text: 'I\'m Captain Vinson\'s courier.',
        show: function () { return F.has('vinson'); },
        then: endOfBeat
      }
    ]);
  }

  function endOfBeat() {
    var S = sergeant();
    var D = driver();
    F.lines([
      [S, 'Vinson is dead.'],
      ['Edgar', 'I know. I\'m... grieving.'],
      [S, 'Standing order two. A dead officer\'s men escort his dead.'],
      [null, 'He turns to the cart.'],
      [S, 'This one walks with you, Corporal.'],
      [D, function () {
        if (F.flag('smudged')) return 'He signed the manifest as Rayman, Sergeant, then corrected it to Morrow.';
        if (F.flag('struckHobb')) return 'He signed the manifest as ' + surname(sentry()) + ', Sergeant, then corrected it to Morrow.';
        return 'He signed the manifest as Morrow, Sergeant.';
      }],
      [S, function () { return F.flag('smudged') ? 'Rayman. There is a Rayman on the Commander\'s list.' : 'Morrow.'; }],
      [D, function () { return F.flag('smudged') ? 'Corrected and initialled, Sergeant.' : 'Yes, Sergeant.'; }],
      [S, function () { return '' + (F.flag('smudged') ? 'Then it is valid. ' : '') + 'Then Morrow walks. Burial ground\'s a mile east. Stand vigil till the pyre burns out. After that, come back to this gate and give the password like a faithful man.'; }],
      [null, 'Edgar opens his mouth, weighs every answer he has left, and shuts it.', function () { F.Actor.react('impatient', 3000); }],
      [null, 'The wheels creak east, away from the fort. Edgar falls in beside the coffins. The regulations say he must, and tonight the regulations are undefeated.', function () { F.flag('beatDone', true); }]
    ]);
    F.endDialogue();
    var marked = F.flag('marked');
    F.meta.beat1Done = true;
    F.saveMeta();
    F.whenQuiet(function () { F.showOverlay({
      title: 'End of Beat 1',
      sub: 'The Gate',
      body: 'Edgar Rayman marches east beside a cart of coffins, away from the fort, under orders. Behind him, twelve lamps burn to specification.' +
        (marked ? '\n\nIn the fort\'s ledger, under a date and a bell, sits a description of a man in Vinson\'s patch who vanished into the dark. ' + S + ' has not yet tied it to Private Morrow. He is a thorough man. He will.' : ''),
      footer: (marked ? 'This run is marked. It will end badly at the Commander\'s door.' : 'This run is clean. So far.') + ' Hints used: ' + F.state.hintsUsed + '. Pages found: ' + F.pagesFoundCount() + ' of ' + F.pageTotal() + '.',
      buttons: [
        { label: 'Beat 2: The Burial Ground', fn: function () { F.hideOverlay(); F.startBeat2(F.state); } },
        { label: 'Play again', fn: function () { F.restart(); } }
      ]
    }); });
  }

  // ---------- Drawing ----------
  // The painted background is assets/painted/gate_bg.jpg (1672 x 941, shown at 960 x 540).
  // This layer draws the clickable areas over it, the board overlays, and the people.

  // The board patch, in scene units: background pixels (826, 426, 200 x 220) x 960 / 1672.
  var BOARD = { x: 474.26, y: 244.59, w: 114.83, h: 126.32 };

  // The painted cart and horse (js/props_art.js). The cart faces the gate. The horse stands in
  // front of it, hitched, with its rump over the ends of the shafts, and its head dips now and
  // then (js/npc.js). While the cart rolls in, the horse shows its walk frames (js/layers.js).
  // The cart leaves with a fade: the horse cannot turn round on screen, and walking it
  // backwards looked wrong.
  var CART = { x: 165, y: 452 };
  // The dropped lantern in the escape window: the middle of its bottom edge, and its width.
  var LANTERN = { x: 532, y: 452, w: 54 };   // the base point of the cart: the middle of its bottom edge
  function cartAndHorse() {
    var c = F.PROPS.cart;
    var h = F.PROPS.horseHitched;
    // The cart, the horse and the driver arrive together along the road from the left.
    var move = ' data-depth="' + CART.y + '" data-enter="move:-400:roll" data-exit="fade:700"';
    var out = '<g data-hs="cart" data-key="cart"' + move + '><ellipse cx="' + CART.x + '" cy="' + CART.y + '" rx="140" ry="7" fill="#000" opacity="0.35"/>' +
      '<image href="' + c.src + '" x="' + (CART.x + c.left) + '" y="' + (CART.y - c.h) + '" width="' + c.w + '" height="' + c.h + '"/>';
    // The near wheels, which js/layers.js turns while the cart rolls.
    c.wheels.forEach(function (wh) {
      out += '<g data-wheel="' + wh.r + '" data-hub="' + (CART.x + wh.hub[0]) + ' ' + (CART.y + wh.hub[1]) + '">' +
        '<image href="' + wh.src + '" x="' + (CART.x + wh.x) + '" y="' + (CART.y + wh.y) + '" width="' + wh.w + '" height="' + wh.h + '"/></g>';
    });
    out += '</g>';
    var hx = CART.x + c.harness - h.rump;   // the horse's base point: its rump between the shafts
    var hy = CART.y + 1;
    var wk = h.walk;
    out += '<g data-hs="cart" data-key="horse"' + move + ' transform="translate(' + hx + ' ' + hy + ')">' +
      '<ellipse cx="' + (h.rump + 52) + '" cy="0" rx="' + (h.w * 0.36) + '" ry="6" fill="#000" opacity="0.4"/>' +
      // Standing: body and head, so the head can dip.
      '<g data-standing="1"><image href="' + h.body + '" x="' + (-h.w / 2) + '" y="' + (-h.h) + '" width="' + h.w + '" height="' + h.h + '"/>' +
      '<g data-sway="horse" data-pivot="' + h.pivot[0] + ' ' + h.pivot[1] + '">' +
      '<image href="' + h.head + '" x="' + (-h.w / 2) + '" y="' + (-h.h) + '" width="' + h.w + '" height="' + h.h + '"/></g></g>' +
      // Walking: one frame at a time, chosen by how far the cart has rolled.
      '<g data-cycle="' + wk.cycle + '" display="none">' + wk.frames.map(function (src) {
        return '<image href="' + src + '" x="' + wk.x + '" y="' + wk.y + '" width="' + wk.w + '" height="' + wk.h + '" display="none"/>';
      }).join('') + '</g></g>';
    // The near shaft, in front of the horse, so the horse stands between the two shafts.
    var ns = c.nearShaft;
    out += '<g data-hs="cart" data-key="nearshaft" pointer-events="none" data-depth="' + (CART.y + 2) + '" data-enter="move:-400:roll" data-exit="fade:700">' +
      '<image href="' + ns.src + '" x="' + (CART.x + ns.x) + '" y="' + (CART.y + ns.y) + '" width="' + ns.w + '" height="' + ns.h + '"/></g>';
    return out;
  }

  function svg(s) {
    var f = s.flags;
    var A = F.art;
    var proc = F.Procedure.active;
    var out = A.open();

    // The Gate in alarm: the same painting with the lanterns along the wall top lit
    // (assets/painted/gate_alarm_bg.jpg). It fades in over the background when the alarm sounds.
    if (proc) {
      out += '<g data-key="alarmbg" data-enter="fade:900" data-exit="fade:900" pointer-events="none">' +
        '<image href="assets/painted/gate_alarm_bg.jpg" x="0" y="0" width="960" height="540" preserveAspectRatio="none"/></g>';
    }


    // Areas for things painted into the background.
    out += A.area('gate', 'M713 386 L713 205 Q807 128 902 205 L902 386 Z');
    out += A.rect('gatelamps', 486, 205, 44, 62) + A.rect('gatelamps', 904, 132, 46, 272);
    out += A.rect('sentrybox', 366, 228, 106, 152);
    out += A.rect('treeline', 0, 0, 120, 330);
    out += A.area('postern', 'M598 380 L598 262 Q626 236 655 262 L655 380 Z');
    out += A.rect('emblem', 746, 55, 108, 80);

    // The notice board: the ghoul notice, or the verse once the notice is taken.
    out += '<g data-hs="board"><image href="assets/overlays/' + (f.noticeTaken ? 'board_verse' : 'board_notice') +
      '.png" x="' + BOARD.x + '" y="' + BOARD.y + '" width="' + BOARD.w + '" height="' + BOARD.h + '" preserveAspectRatio="none"/></g>';

    // The coffin cart on the road, and its driver on the bench.
    if (f.cartArrived && !f.beatDone) {
      out += cartAndHorse();
      if (personHere(driver())) out += A.sprite('dunmore', CART.x + F.PROPS.cart.foot[0], CART.y + F.PROPS.cart.foot[1], { hs: 'driver', scale: 0.54, who: driver(), shadow: false, noTurn: true, depth: CART.y, key: 'driver', enter: 'move:-400:roll', exit: 'fade:700' });
    }

    // The sentry, in front of his box, until Edgar becomes him.
    if (!f.isSentry && personHere(sentry())) out += A.sprite(sentry() === 'Private Hobb' ? 'hobb' : 'soldier_young', 440, 397, { hs: 'sentry', scale: 0.6, who: sentry(), key: 'sentry', exit: 'move:180:walk' });

    // The sergeant, between the board and the gate.
    if (f.pikeHere && !f.beatDone && personHere(sergeant())) out += A.sprite('pike', 690, 400, { hs: 'sergeant', scale: 0.62, who: sergeant(), key: 'sergeant', enter: 'move:-90:walk:flip', exit: 'move:-80:walk' });

    // The Procedure: soldiers come out of the barred gate.
    if (proc && F.flag('procStep') >= 1) {
      // Both face left, towards the road, and come out of the postern.
      // They step out of the barred postern (about x 625) and walk left, towards Edgar.
      out += A.sprite('soldier_young', 572, 402, { scale: 0.6, key: 'soldierA', enter: 'move:55:walk' }) +
        A.sprite('soldier_old', 618, 406, { scale: 0.6, key: 'soldierB', enter: 'move:40:walk' });
    }

    // The escape window: the dropped lantern and its gap of dark.
    if (f.procWindow) {
      // A soft pool of dark, not a hard-edged hole: black at the middle, fading out at the edge.
      out += '<defs><radialGradient id="darkpool"><stop offset="0" stop-color="#000" stop-opacity="0.97"/>' +
        '<stop offset="0.55" stop-color="#000" stop-opacity="0.9"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>';
      out += '<ellipse class="window-cue" cx="556" cy="444" rx="108" ry="36" fill="none" stroke="#a8d8c8" stroke-width="2.5"/>';
      out += '<g data-hs="darkgap" class="hs-window"><ellipse cx="556" cy="444" rx="100" ry="32" fill="url(#darkpool)"/>';
      // The dropped lantern, on its side in the mud (assets/props/dropped_lantern.webp).
      out += '<image href="assets/props/dropped_lantern.webp" x="' + (LANTERN.x - LANTERN.w / 2) + '" y="' + (LANTERN.y - LANTERN.w * 0.5961).toFixed(1) + '" width="' + LANTERN.w + '" height="' + (LANTERN.w * 0.5961).toFixed(1) + '"/></g>';
    }

    return out + '</svg>';
  }

  // ---------- Hotspots ----------

  F.scene('gate', {
    name: 'The Gate',
    bg: 'assets/painted/gate_bg.jpg',
    fg: 'assets/painted/gate_fg.webp',
    svg: svg,
    walk: {
      x1: 105, x2: 905, y1: 398, y2: 522, s1: 0.62, s2: 0.86,
      // The ground under the cart and the horse. Edgar walks round them, past the horse's head.
      blocks: function (s) {
        return s.flags.cartArrived && !s.flags.beatDone ? [{ x1: 20, y1: 440, x2: 412, y2: 460 }] : [];
      }
    },
    // Pools of lamplight on the ground: the lantern over the notice board, and the gate lamp.
    lights: function () { return [{ x: 528, y: 405, r: 150 }, { x: 905, y: 448, r: 160 }]; },

    entry: function (from) {
      if (from === 'lampline') return { x: 125, y: 404, face: 'right' };
      if (from === 'treeline') return { x: 120, y: 460, face: 'right' };
      return { x: 150, y: 482, face: 'right' };
    },

    // Where each person's lines appear. Unknown voices go to the caption.
    speakerAnchor: function (who) {
      var proc = F.Procedure.active;
      if (who === sentry() && !F.flag('isSentry')) return { x: 440, y: 284 };
      if (who.indexOf('(inside)') >= 0) return { x: 807, y: 250 };
      if (who === driver() && F.flag('cartArrived')) return { x: CART.x + F.PROPS.cart.foot[0] - 8, y: CART.y + F.PROPS.cart.foot[1] - 80 };
      if (who === sergeant() && F.flag('pikeHere') && !proc) return { x: 690, y: 286 };
      if (who === sergeant() || who === 'Lieutenant Crane') return { x: 560, y: 130 };
      return null;
    },

    onEnter: function () {
      if (F.flag('isSentry') && F.flag('seenLamp4') && !F.flag('cartArrived')) {
        F.flag('cartArrived', true);
        F.say('Iron wheels grind out of the east dark. A cart stacked with coffins rolls up behind a horse that gave up having opinions years ago. It stops at the gate. Everything stops at the gate.');
      }
      if (F.flag('lamp4Lit') && !F.flag('pikeHere')) {
        F.flag('pikeHere', true);
        F.lines([
          [null, 'A bell tolls on the wall. The postern opens and a sergeant steps out with a lantern and a ledger, counting the lamp line aloud as he walks, then marching back.'],
          [sergeant(), '...ten. Eleven. Twelve.']
        ]);
      }
    },

    exits: function () {
      return [
        // Down the road, to the treeline and the burial ground (js/scenes/connect.js). Once Edgar is the
        // sentry, leaving is a dare: standing order one (first draft, December 14).
        {
          side: 'left', label: 'Down the road', to: 'road1', walk: { x: 105, y: 505 },
          blocked: function (s) {
            if (s.flags.beatDone) return 'The sergeant\'s eyes are on him.';
            if (!s.flags.isSentry) return null;
            return F.Deaths.dare('post1',
              [[null, 'Edgar takes three paces down the road.'], ['The parapet', 'Sentry! Back to your post! Standing order one!'], [null, 'Edgar steps back to the box. Standing order one is the single line everybody up there remembers.']],
              [[null, 'Edgar bets the parapet is shouting at somebody else and keeps walking.'], [null, 'They are not.']],
              'absent');
          }
        },
        {
          side: 'left', upper: true, label: 'Lamp line', to: 'lampline', walk: { x: 105, y: 400 },
          blocked: function (s) {
            if (s.flags.beatDone) return 'The sergeant\'s eyes are on him.';
            if (!s.flags.isSentry) return 'The sentry is watching. Skulking along a fort wall at night invites questions, and Edgar\'s answers do not travel well.';
            return null;
          }
        }
      ];
    },

    hs: {
      treeline: {
        name: 'Treeline',
        at: { x: 105, y: 470 },
        face: 'left',
        look: 'Nothing back in the pines has improved since he left it.'
      },
      gate: {
        name: 'Gate',
        at: { x: 790, y: 402 },
        pageId: 'gate-hinge',
        page: { id: 'gate-hinge', text: 'Wedged behind the lower hinge is a torn leaf from a Book of Vigils. Blank on the back. The Doctrine can spare one page.' },
        look: function (s) {
          if (s.flags.isSentry) return 'Barred from the inside. Edgar is now paid nothing to guard it from men exactly like himself.';
          return 'Oak, iron-banded, shut tight. Built to answer every question with "no."';
        },
        use: 'Edgar puts his shoulder to the oak. It does not budge.',
        take: 'It is the size of a barn door. Even he has limits.',
        talk: function (s) {
          if (s.flags.isSentry) {
            F.say('Edgar knocks.');
            F.say('Password\'s for coming in. You\'re on the outside. Read your orders.', sentry() + ' (inside)');
            return true;
          }
          return 'Edgar knocks politely. The sentry watches his knuckles with cold suspicion.';
        },
        voice: 'He is not going to argue with oak.'
      },

      board: {
        name: 'Notice board',
        at: { x: 532, y: 404 },
        pageId: 'board-old',
        page: function (s) {
          if (!s.flags.noticeTaken) return null;
          return { id: 'board-old', text: 'Behind the peeled notice, an older sheet hangs loose: unclaimed lost property. Blank on the back. Edgar pockets it.' };
        },
        look: function (s) {
          if (s.flags.noticeTaken) return 'The Verse of the Day, in a tidy clerk\'s hand: "The lamp that is tended does not fail. Book of Vigils, three, four." Underneath: "To be recited at the gate. Sgt. A. Pike."';
          return 'Two timber posts under the wall lamp. A fresh sheet is glued square over the older notices: GHOUL ALERT, printed big enough to read from the treeline. Under one lifted corner, smaller print peeks out: "...Book of Vigils..."';
        },
        take: function (s) {
          if (s.flags.noticeTaken) return 'He has what he needed. The rest is for the faithful.';
          return 'Glued flat with flour paste and the Commander\'s seal. His fingernails won\'t get under it.';
        },
        use: function (held) {
          if (F.flag('noticeTaken')) return held ? 'The board has nothing left for him.' : false;
          if (held !== 'knife') return false;
          F.say('Edgar works the soldier\'s knife beneath the corner and peels the notice free in one clean sheet.');
          if (!F.flag('isSentry')) {
            var N = sentry();
            F.lines([
              [N, 'Did you just pull down a posted notice?'],
              ['Edgar', 'Reading it closer. Bad light.'],
              [N, 'Taking down a notice is a flogging offence.'],
              ['Edgar', 'Good thing I\'m only borrowing it.'],
              [null, '' + N + ' weighs the flogging, the paperwork, and the cold.'],
              [N, 'Orders say I report what I see. I\'m looking at the road.']
            ]);
          }
          F.flag('noticeTaken', true);
          F.give('notice');
          F.give('verse');
          return true;
        },
        voice: 'Paper and nails. Not worth what the voice takes out of him.'
      },

      gatelamps: {
        name: 'Gate lamps',
        at: { x: 560, y: 404 },
        pageId: 'lamp-roster',
        page: { id: 'lamp-roster', text: 'Tucked dry behind the post base is an old duty roster. Blank on the back. Edgar takes it; blank paper is just information waiting to happen.' },
        look: 'A wall bracket by the board and an iron post beside the gate, both burning hard. The fort burns oil the way older towns burned prayers.',
        take: 'Bolted down tight. Probably a form for unbolting them.',
        use: function (held) {
          if (held === 'lantern') return 'Both lamps are burning fine. Touching them only invites a second count.';
          if (held === 'oil') return 'Full reservoirs. The fort keeps its front porch bright; it is the side walls that go neglected.';
          return false;
        }
      },

      sentry: {
        name: function () { return sentry(); },
        at: { x: 392, y: 404 },
        face: 'right',
        look: function () {
          return '' + sentry() + ', stitched on his breast pocket. Young, freezing, leaning on his rifle like a man promised relief three hours ago.';
        },
        talk: function () { sentryTalk(); return true; },
        take: 'Government property. Too heavy besides.',
        use: function (held) {
          if (held === 'knife') return F.Deaths.knifeSentry();
          if (held) return false;
          return 'Edgar pats his shoulder. The sentry stares at the hand until Edgar takes it back.';
        },
        voice: function () { startProcedure(sentry()); return true; },
        procLook: 'Only churned mud where the sentry stood, and a dark splash the lamps leave half-hidden.'
      },

      cart: {
        name: 'Coffin cart',
        at: { x: 200, y: 486 },
        pageId: 'cart-pad',
        page: { id: 'cart-pad', text: 'Under the bench sits a pad of blank manifests. Edgar slips one sheet free. The corporal will count the pad later and know it is short, without ever knowing who.' },
        look: 'Seven pine coffins, stacked two high behind a horse too tired to flinch. A cask of pyre oil is lashed to the tailboard.',
        take: function () { F.say('Edgar reaches for the oil cask.'); F.say('No.', driver()); F.say('The corporal does not look up. A flat, practised refusal.'); return true; },
        use: function (held) {
          if (held === 'lantern') return 'Edgar lifts the lantern to the stacked pine. Six heavy lids, one light.';
          if (held === 'knife') return F.Deaths.knifeHorse();
          return false;
        },
        talk: 'Six cannot answer, and the seventh is empty.',
        voice: 'The voice needs something living to break. Nothing in those boxes qualifies.'
      },

      driver: {
        name: function () { return driver(); },
        at: { x: 300, y: 474 },
        face: 'left',
        look: function () { return '' + driver() + '. A clerk\'s narrow face on a soldier\'s shoulders. He grips the manifest tight against his ribs.'; },
        talk: function () { driverTalk(); return true; },
        take: 'Somebody would make him sign for the corporal.',
        use: function (held) {
          if (held === 'gateOrders') { F.say('Edgar holds up the standing orders.'); F.say('I carry my own copy.', driver()); return true; }
          if (held === 'manifest') return 'Edgar flashes his carbon copy. The corporal checks it line for line against the original and lets out a small, satisfied breath.';
          if (held === 'knife') return F.Deaths.knifeGate(driver(), pikeAtGate(), driver());
          return false;
        },
        voice: function () { startProcedure(driver()); return true; },
        procLook: 'Empty box. The horse stands still in the traces, refusing to care.'
      },

      sergeant: {
        name: function () { return sergeant(); },
        at: { x: 640, y: 408 },
        face: 'right',
        look: function () { return '' + sergeant() + '. Trimmed moustache, pressed collar, eyes already looking for the infraction you haven\'t committed yet.'; },
        talk: function () { sergeantTalk(); return true; },
        take: 'No.',
        use: function (held) {
          if (held === 'gateOrders') { F.say('Edgar holds out the standing orders.'); F.say('I wrote those.', sergeant()); return true; }
          if (held === 'knife') return F.Deaths.knifeGate(sergeant(), pikeAtGate(), driver());
          return false;
        },
        voice: function () { startProcedure(sergeant()); return true; },
        procLook: 'The sergeant\'s book lies open in the mud. Someone will pick it up and finish the tally. Someone always does.'
      },

      sentrybox: {
        name: 'Sentry box',
        at: { x: 420, y: 402 },
        look: function (s) {
          if (s.flags.isSentry) return 'His sentry box now. First piece of property he has held in years, and the roof drips.';
          return 'A narrow wooden shelter, smelling of wet wool and old curses.';
        },
        use: function (held) {
          if (held) return false;
          if (!F.flag('isSentry')) return 'It belongs to the man standing in front of it with a rifle.';
          return 'Edgar steps inside. Wet planks and cold wind. He steps back out.';
        },
        take: 'Too big for his pockets.',
        voice: 'He does not spend a piece of himself on wet timber.'
      },

      postern: {
        name: 'Barred gate',
        at: { x: 626, y: 402 },
        face: 'right',
        look: 'Iron bars set in a low stone arch. Beyond them: a dry passage, a warm lamp, and the inside of the fort, close enough to spit through.',
        use: function (held) {
          if (held === 'knife') return 'The knife is not a key, and the iron knows it.';
          if (held) return false;
          return 'Locked. Fresh brass padlock, no rust to work with.';
        },
        take: 'Attached to a fort.',
        talk: 'Edgar tries a quiet "Hello?" through the bars. Far down the passage, a door clicks shut.',
        voice: 'Cold iron and empty stone. Nothing behind those bars is worth the price.'
      },

      emblem: {
        name: 'Carved lamp',
        at: { x: 800, y: 402 },
        look: 'The Doctrine\'s mark chiseled above the arch: a lamp inside a ring of rays. They carve it on every gate, every ledger, and every gallows.',
        take: 'Set high in the stonework, well clear of busy hands.',
        voice: 'Shattering the Doctrine\'s emblem would leave a signature. He leaves enough of those by accident.'
      },

      darkgap: {
        name: 'Gap of dark',
        look: 'A clean wedge of black where the dropped lantern died. It will not hold for long.',
        procLook: 'Where the dropped lantern went out, the dark still waits. Not for long.'
      }
    }
  });
})();
