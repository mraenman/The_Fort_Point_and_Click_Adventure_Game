/* The Fort: the common-sense deaths, Beats 1 and 2. Text: the common-sense deaths rewrite.

   Each death needs two tries of the same action. The first try gets a refusal line, so a
   wrong click never kills Edgar. The second try (and every try after it) kills him, and the
   ending card's button returns to the moment just before that second try.

   Where the same act appears in both beats (the horse, the knife on a soldier, the mask),
   both beats use one ending, which counts once. The ending text changes with the beat.

   The scenes call F.Deaths.dare(key, ...) from their hotspots. Wicker has refusals only. */
(function () {
  'use strict';

  var F = window.Fort;
  var D = F.Deaths = {};

  F.endings['kicked'] = 'Kicked, as provoked';
  F.endings['assault'] = 'Assault, as charged';
  F.endings['volunteered'] = 'Ash, as volunteered';
  F.endings['affection'] = 'Interred, with affection';
  F.endings['out-of-order'] = 'Lit, out of order';
  F.endings['unmasked'] = 'Unmasked, as identified';
  F.endings['bayoneted'] = 'Bayoneted, as drilled';
  F.endings['unlit'] = 'Taken, as unlit';
  F.endings['fuelled'] = 'Fuelled, as issued';

  function beat() { return F.state.beat || 1; }

  // The endings. body may be a function of the beat.
  var ENDINGS = {
    kicked: {
      title: 'Kicked, as provoked',
      body: function () {
        return beat() === 2
          ? 'One iron shoe catches Edgar square in the sternum and puts him flat in the mud. Dunmore records the fatality as "misadventure, equine." It is the first opinion the horse has offered in eleven years of service, and both diggers call it a fair one.'
          : 'A hind hoof lifts Edgar clean off the road and plants him against the gate he came to breach. Dunmore enters it as "misadventure, equine, at the gate, in harness." The horse returns to staring at nothing. Point made.';
      },
      button: 'Return to before the horse'
    },
    assault: {
      title: 'Assault, as charged',
      body: function () {
        if (beat() === 3) return 'The guard does not fire. He blows one long note on his whistle and stands back while the pen fills with soldiers. Wren enters the cause of death in the wound log before it happens, to save time. They hang Private Morrow from the gate beam at full light, fully examined.';
        return beat() === 2
          ? 'The charge takes Dunmore four lines to write and the diggers four seconds to settle. Private Morrow goes back to the fort after all, lashed to the tailboard. They hang him from the gate beam at dawn, a short walk from where he started and a long way from where he meant to be.'
          : 'Pike recites every clause from memory while two soldiers pin Edgar in the mud. They hang him from the gate beam at dawn. He finally makes it under the arch, just not past it.';
      },
      button: 'Return to before the knife'
    },
    volunteered: {
      title: 'Ash, as volunteered',
      body: 'The flames take his sleeve, then the rest of the coat. By morning Dunmore has amended the manifest to seven, with a neat footnote: "Escort entered the pyre unprompted. No form required." Wicker blesses the ash twice, just to be thorough.',
      button: 'Return to before the fire'
    },
    affection: {
      title: 'Interred, with affection',
      body: 'Plot nine closes over both of them. At first light Wicker finds the clay neatly mounded, with two pairs of fingers tangled at the crest like old friends. He enters them in his ledger on a single line, saving paper.',
      button: 'Return to the old graves'
    },
    'out-of-order': {
      title: 'Lit, out of order',
      body: 'Because the Doctrine cannot prove the six were dead before they burned, it logs them as six souls of unknown status and Private Morrow as the man responsible. They hang him at dawn. Before they bury him, Wicker holds his glass to Edgar\'s lips to be certain. It stays clear, the first thing to go right for Edgar all night.',
      button: 'Return to before the lantern'
    },
    unmasked: {
      title: 'Unmasked, as identified',
      body: function () {
        if (beat() === 3) return 'Wren does not look at the eyes at all. He looks at the face, then at the circular pinned inside the wound log, then back at the face. "Not a ghoul," he writes. "Worse." The guard marches Edgar Rayman through the gate at last, in irons, to the cells, where Commander Rundle already keeps a chair for him.';
        return beat() === 2
          ? 'The sketch matches in every particular. Dunmore enters the arrest in his neatest hand and sends a digger running for the fort before the fire dies down. The mask returns to stores, tagged "Morrow (not Morrow)."'
          : 'Pike knows that face from the Commander\'s circular. He writes "Rayman, E." in the gate log in neat block capitals and has him marched straight to the cells. Edgar\'s own mask stays locked in the evidence room inside the fort. The borrowed one goes back to stores.';
      },
      button: 'Return to before the mask'
    },
    bayoneted: {
      title: 'Bayoneted, as drilled',
      body: 'The sentry writes his first incident report with shaking fingers and spells "bayonet" three different ways. Sergeant Pike corrects every spelling and commends the footwork. The gate stays barred. It was never going to open for a knife.',
      button: 'Return to before the knife'
    },
    unlit: {
      title: 'Taken, as unlit',
      body: function () {
        if (beat() === 4) return 'The shadow folds over him without a sound, and the dark at lamp eight widens by one man. Shegra watches from inside it and does not blink. When the Keeper comes to bless the lamp, he finds a scorched coat and a brass mask at the foot of the post, and Millman logs them into stores as "found, owner unlit."';
        return 'The shadow folds over him without a sound, and the dark gap at lamp four widens by one man. Somewhere inside it, Shegra watches and does not blink. At dawn the lamplighter finds a coat, a mask, and a lantern, and logs them into stores as "found, owner unlit."';
      },
      button: 'Return to before the shadow'
    },
    fuelled: {
      title: 'Fuelled, as issued',
      body: 'Because the flask was signed for, Dunmore logs the loss as "consumed by the gate sentry, contrary to purpose." Lamp four stays dark. The fort buries Private Morrow whole, at considerable annoyance, since the Ordinance forbids putting a man soaked in pyre oil anywhere near a pyre.',
      button: 'Return to before the flask'
    }
  };

  // Another file can add its own endings for D.dare: { title, body, button }.
  D.define = function (id, ending) {
    ENDINGS[id] = ending;
    F.endings[id] = ending.title;
  };

  // Show one of these endings at once, with no refusal first (a failed test, say).
  // snap: the state to return to; label: the retry button (the ending's own by default).
  D.end = function (id, snap, label, note) {
    var e = ENDINGS[id];
    F.showEnding({ id: id, title: e.title, text: F.text(e.body) }, snap, label || e.button, note || 'He thinks better of it. For now.', null);
  };

  // Try a deadly act. key counts the tries of this act (per place or person, so a refusal
  // for the horse does not count for Tully). first: the refusal lines. last: the lines of
  // the second try. ending: an id in ENDINGS.
  // go (optional): where Edgar walks before the fatal try, as { x, y, face }, with
  // via: a point on the walking ground to reach first, and free: true for a last step
  // off the walking ground. The player cannot click while he walks there.
  D.dare = function (key, first, last, ending, go) {
    var flags = F.state.flags;
    var n = (flags['dare_' + key] || 0) + 1;
    flags['dare_' + key] = n;
    if (n === 1) { F.lines(first); return true; }
    var snap = F.snapshot();   // taken after the count, so the retry is "just before the second try"
    var e = ENDINGS[ending];
    function die() {
      F.ui.busy = false;
      F.lines(last);
      F.showEnding({ id: ending, title: e.title, text: F.text(e.body) }, snap, e.button, 'He thinks better of it. For now.', null);
    }
    if (!go) { die(); return true; }
    F.ui.busy = true;
    F.ui.held = null;
    function finalStep() { F.Actor.walkTo(go.x, go.y, die, go.face, go.free); }
    if (go.via) F.Actor.walkTo(go.via.x, go.via.y, finalStep);
    else finalStep();
    return true;
  };

  // ---------- The acts, ready for the scenes to call ----------

  // Where Edgar stands for the kick: right behind the horse's hindquarters.
  // Burial ground: the horse grazes by the far fence, off the walking ground, facing right.
  // The gate: the horse stands in the shafts, facing the gate; its rump is by the cart.
  var BEHIND_HORSE = {
    burial: { via: { x: 836, y: 444 }, x: 832, y: 392, face: 'right', free: true },
    gate: { x: 262, y: 464, face: 'right' }
  };

  D.knifeHorse = function () {
    if (beat() === 2) {
      return D.dare('horse2',
        [[null, 'Edgar weighs the knife, then the horse. The horse is the only soul in this field that has done nothing to him.']],
        [[null, 'Edgar steps behind the horse to test whether it will notice.'], [null, 'The horse notices.']],
        'kicked', BEHIND_HORSE.burial);
    }
    return D.dare('horse1',
      [[null, 'The horse stands slack in its traces, too tired to flinch. Edgar suspects even apathy has a line you should not cross.']],
      [[null, 'Edgar steps beside the shafts to find that line.'], [null, 'He finds it.']],
      'kicked', BEHIND_HORSE.gate);
  };

  // Beat 2: Tully, Brann or Dunmore.
  D.knifeVigil = function (who, dun) {
    var first = {
      Tully: 'Tully wears nine iron rings and digs graves for a living. Edgar keeps the blade tucked away.',
      Brann: 'Brann carries a pencil behind each ear and would tally every stab wound before hitting the ground. Edgar leaves the knife alone.'
    }[who] || 'Edgar looks at the knife, then at the corporal. Dunmore turns a page of the manifest without looking up. Somehow that is worse.';
    return D.dare('vigil-' + who, [[null, first]],
      [[null, 'Edgar steps in with the blade low. He never finishes the stride.'], [dun, 'Assault on the vigil with a blade. In full view. Restrain him.']],
      'assault');
  };

  // Beat 1: Pike, or Dunmore on the cart. pike: Pike's name if he is at the gate, else null.
  D.knifeGate = function (target, pike, dun) {
    var first = target === pike
      ? 'Sergeant Pike carries himself like he has broken up a hundred knife fights and never bled in one. Edgar keeps the blade tucked away.'
      : 'Dunmore sits high on the box with his manifest, well out of reach. Even if Edgar climbed up, the corporal would make him sign for the step.';
    var last = pike ? [
      [null, 'Edgar moves with the knife. He gets one stride.'],
      [pike, 'Assault on a soldier of the fort, at the gate, with a blade, before witnesses. Standing Order One. Seize him.']
    ] : [
      [null, 'Edgar moves toward the cart with the knife low. Dunmore does not flinch; his left hand yanks the cart bell.'],
      [dun, 'Assault on a Doctrine corporal, at the gate, with a blade. Postern guard!']
    ];
    return D.dare('gate-' + target, [[null, first]], last, 'assault');
  };

  D.knifeWicker = function (wick) {
    var flags = F.state.flags;
    var n = (flags.dare_wicker || 0) + 1;
    flags.dare_wicker = n;
    F.say('Wicker is the only soul tonight who has called him "my boy" and meant it. The knife stays on his belt.');
    if (n >= 3) F.say('Oh, is that for me, dear boy? How lovely. I have no use for a blade, of course, but I shall treasure the thought.', wick);
    return true;
  };

  D.reachPyre = function () {
    return D.dare('pyre-reach',
      [[null, 'Edgar leans toward the stack. The heat stops him a stride out. Definitely on fire.']],
      [[null, 'Something bright catches in the coals: a coffin handle, a coin, or nothing at all. Edgar decides he is fast enough to grab it.'], [null, 'He is not fast enough.']],
      'volunteered');
  };

  D.patGhoul = function (onLunge) {
    return D.dare('pat-ghoul',
      [[null, 'Edgar extends a gloved hand, palm down, slow and soothing. The ghoul snaps at his knuckles. He jerks back and counts all five fingers twice.', onLunge]],
      [[null, 'Edgar tries again, gentler this time. Soft voice, steady hand. Every half-wild dog he ever met came round in the end.'], [null, 'The ghoul catches his wrist with both hands and pulls.', onLunge]],
      'affection');
  };

  D.lanternPyre = function (wick, dun) {
    return D.dare('lantern-pyre',
      [[null, 'Edgar holds the lantern near the oiled pine. One flick of the wrist and the stack goes up early, taking his only clean chance at coffin seven with it.']],
      [
        [null, 'Edgar decides a fire now beats waiting for one later.'],
        [null, 'The oiled corners catch with a dry roar. Wicker drops his ledger.', function () { F.flag('pyreLit', true); }],
        [wick, 'Oh! Oh dear me, no! They haven\'t had the glass!'],
        [dun, 'Burning the dead before the Breath Rite. Ordinance of the Ghoul, Article Two. That is a capital offence, Private.']
      ],
      'out-of-order');
  };

  // The mask, used on himself. Beat 2: while Dunmore is there. Beat 1: at the gate.
  // Beat 3: the mask off in the pen or the tent.
  D.maskOff3 = function () {
    return D.dare('mask3',
      [[null, 'Edgar\'s thumb catches the mask strap. Twenty yards away sits a tent built for inspecting faces. He leaves the rubber where it is.']],
      [
        [null, 'Dawn air, finally. Edgar pulls the mask clear and gulps it down.'],
        ['Pen guard', 'Mask off in the pen! Examiner, you\'ll want this one!'],
        [null, 'Wren steps out wiping ink from his fingers, takes one look at Edgar\'s bare face, and goes completely still.']
      ],
      'unmasked');
  };

  D.maskOff = function (dun, pike) {
    if (beat() === 2) {
      return D.dare('mask2',
        [[null, 'Edgar\'s fingers brush the mask strap. Behind this glass is a face on the Commander\'s wanted list in three jurisdictions. He leaves the strap alone.']],
        [
          [null, 'The mask is stifling, the wind is sharp, and nobody has looked his way in an hour. Edgar pulls it off for one clean breath.'],
          [dun, 'Private Morrow. Your face.'],
          [null, 'Dunmore flips open the inside cover of his manifest, where a Harrowdon wanted circular is pinned flat. He reads the sketch slowly. Then he looks back at Edgar.']
        ],
        'unmasked');
    }
    return D.dare('mask1',
      [[null, 'Edgar\'s thumb catches the mask strap. Then he remembers the notice on the board: no soldier shall remove his gas mask outside the walls, for any reason, before any officer. His own face counts as a reason.']],
      [
        [null, 'The mask is hot and the night drags on. Edgar tugs it clear for one breath of cold air.'],
        [null, 'A shout goes up at once: breach of the Ghoul Alert. The postern bangs open, and Sergeant Pike marches out with a lantern, already quoting the Ordinance. Then the beam hits Edgar\'s face, and Pike stops mid-sentence.']
      ],
      'unmasked');
  };

  D.knifeSentry = function () {
    return D.dare('sentry',
      [[null, 'Edgar glances at the knife. A man with a rifle and a rulebook beats a man with a knife and a bad plan.']],
      [[null, 'Edgar bets the rulebook is the slow part, and lunges with the blade low.'], [null, 'The sentry\'s bayonet comes up crisp and level, straight out of the drill manual, for the first time in his life.']],
      'bayoneted');
  };

  D.touchShadow = function () {
    return D.dare('shadow',
      [[null, 'Cold shoots up to his wrist before he jerks back. No.']],
      [[null, 'Edgar reaches back into the dark, slower, to see how far the cold runs.'], [null, 'It runs all the way.']],
      'unlit');
  };

  D.tasteOil = function () {
    return D.dare('oil',
      [[null, 'Edgar twists off the cap and sniffs. Tar, tallow, and the ghost of a pine forest. He screws the cap back down.']],
      [[null, 'Edgar has choked down worse rations in the field. He tips the flask for one careful sip, just to see what the fuss is about.'], [null, 'The fuss is about the oil.']],
      'fuelled');
  };
})();
