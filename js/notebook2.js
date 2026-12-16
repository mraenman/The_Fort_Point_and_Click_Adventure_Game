/* The Fort: Edgar's notebook for Beat 2.
   Wraps the Beat 1 notebook: a run in Beat 2 (state.beat === 2) uses the aims and the
   done list below. Each aim has three hints, from a nudge to the answer. */
(function () {
  'use strict';

  var F = window.Fort;
  var beat1 = F.notebook;

  function aim(s) {
    var f = s.flags;
    var has = function (id) { return F.has(id); };
    if (f.beatDone) return null;

    // The dawn branch (js/scenes/dawn.js): the road, then the gate.
    if (f.dawnBranch && s.scene === 'road') {
      return {
        id: 'b2-road',
        text: 'Follow the cart to the gate, or break for the wall.',
        hints: [
          'The cart heads straight for the gate, where Edgar gets stuck back on sentry duty.',
          'The east wall sits across the stubble, with the stores beneath it. Dunmore does not forgive deserters.',
          'Follow the cart to argue past the examiner, or run for the east wall to slip around to the stores.'
        ]
      };
    }
    if (f.dawnBranch && s.scene === 'gatedawn') {
      return {
        id: 'b2-gate',
        text: 'Convince the examiner to examine him.',
        hints: [
          'Wren refuses to examine sentries on duty. Edgar has to prove he isn\'t the sentry.',
          'His standing orders state when a sentry leaves his post.',
          'Talk to Wren and quote standing order two. It lets a sentry leave his post to escort the dead, and nobody relieved him of the escort.'
        ]
      };
    }

    if (f.onPyre) {
      return {
        id: 'b2-burn',
        text: 'Do not burn.',
        hints: ['Lying still is an option. Not a good one.', 'Knocking and talking won\'t stop a man holding a form.', 'Climb out.']
      };
    }
    // After the second kneel: a new chance before dawn, with three tries.
    if (f.riteOver && !f.inCoffin) {
      return {
        id: 'b2-again',
        text: 'Make a new chance before dawn.',
        hints: [
          'Dunmore is counting. Three wrong tries and the vigil ends at the fence. (Or tell Dunmore he will stand vigil until dawn, and walk back with the cart.)',
          'The diggers have a rule about the cold. Or a real ghoul sign, from the old graves, would empty the cart again.',
          'Ask the diggers about the cold night, then ask Wicker for the Last Word. Or drive the ghoul\'s nail into coffin seven. Either way, do not kneel.'
        ]
      };
    }
    if (!has('coffinsInside')) {
      return {
        id: 'b2-vigil',
        text: 'Find a better use for the vigil than standing in it.',
        hints: [
          'Coffin seven isn\'t staying in this field. Find out where it goes.',
          'Check the footnote on the manifest, or ask Dunmore about the schedule.',
          'Look at the burial manifest in Items, or ask Dunmore why coffin seven is going back.'
        ]
      };
    }
    if (!f.diggersAway && (!has('rota') || (!has('catechism') && !f.scratched && !has('nail')))) {
      return {
        id: 'b2-coffin',
        text: 'Get into coffin seven without anyone seeing.',
        hints: [
          'Count the eyes on that box: two diggers parked on it, a corporal, and a Keeper.',
          'The diggers live by a rota, and the Keeper runs by the Book. Talk to both.',
          'Ask the diggers about ghouls, and ask Wicker what happens now.'
        ]
      };
    }
    if (!f.diggersAway) {
      return {
        id: 'b2-sign',
        text: 'Give the diggers a ghoul sign.',
        hints: [
          'He needs to know what counts as a ghoul sign. Ask the man who burns them.',
          'One of the three signs can be faked with a blade. Or found for real, in the old graves.',
          'Use the soldier\'s knife on coffin six.'
        ]
      };
    }
    if (!has('mirror') && !f.gaveMirror) {
      return {
        id: 'b2-glass',
        text: 'Fetch the Keeper\'s glass.',
        hints: [
          'Wicker isn\'t allowed to leave the dead. Edgar can enter the shed on a technicality.',
          'Ask Wicker if he needs a hand, then go into the shed.',
          f.ratEaten ? 'Take the brass glass from the mirror case inside the shed.'
            : 'In the shed, pick up the rat that guards the mirror case, and mind its teeth. Then take the brass glass.'
        ]
      };
    }
    return {
      id: 'b2-rite',
      text: 'Start the Breath Rite once the cart is clear.',
      hints: [
        'The rite puts every eye on the ground.',
        'Wicker won\'t start while anyone is eating on a coffin.',
        'With the diggers at the fence, use the prayer mirror on Wicker. Then don\'t kneel.'
      ]
    };
  }

  function done(s) {
    var f = s.flags;
    var list = [];
    var has = function (id) { return F.has(id); };
    if (has('coffinsInside')) list.push('Learned that coffin seven rides back inside the fort.');
    if (has('rota')) list.push('Learned the Diggers\' Rota.');
    if (has('catechism')) list.push('Learned the Catechism of the Risen from Keeper Wicker.');
    if (f.shedAllowed && f.seenShed) list.push('Got into the shed by being counted with the dead.');
    if (f.tookMirror) list.push('Took the prayer mirror from Wicker\'s shed.');
    if (f.nailHow) list.push('Took a nail from the ghoul in the old graves.');
    if (f.graveCut) list.push('Cut by a risen ghoul in the old graves. The examiner\'s tests will be far harder.');
    if (f.nailHow === 'voice') list.push('Used the voice in the old graves. Shegra came.');
    if (f.scratched) list.push('Gouged a ghoul sign into coffin six with the knife.');
    if (f.nailedSix) list.push('Drove a real ghoul\'s nail into coffin six.');
    if (f.riteOver) list.push('Knelt through the whole rite. The fire was lit without him.');
    if (f.nailedSeven) list.push('Drove the ghoul\'s nail into coffin seven, and made the Keeper pray again.');
    if (f.dawnBranch) list.push('Stood vigil until dawn, and went back to guard the gate.');
    if (f.diggersAway) list.push('Cleared the diggers off the cart.');
    if (f.inCoffin || f.onPyre) list.push('Hid inside coffin seven during the Breath Rite.');
    if (f.onPyre) list.push('Swiped back the glass, and talked himself onto the pyre without uttering a word.');
    if (f.climbedOut) list.push('Climbed off a lit pyre in front of four witnesses.');
    if (f.exposed) list.push('Used the voice at the burial ground and hid with the dead. The dead man wasn\'t finished with him.');
    if (f.lostAll) list.push('Used the voice in the shed and crashed into the ossuary. Lost everything but the knife.');
    return list;
  }

  F.notebook = {
    aim: function (s) { return s.beat === 2 ? aim(s) : beat1.aim(s); },
    done: function (s) { return s.beat === 2 ? done(s) : beat1.done(s); }
  };
})();
