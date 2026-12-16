/* The Fort: Edgar's notebook for Beat 3C, round the wall.
   Wraps the earlier notebooks: a run in Beat 3C (state.beat === 4) uses the aims and the
   done list below. Each aim has three hints, from a nudge to the answer. Stand-in text until
   the dialogue pass. */
(function () {
  'use strict';

  var F = window.Fort;
  var before = F.notebook;

  function aim(s) {
    var f = s.flags;
    if (f.beatDone) return null;
    if (!f.lamp8Out) {
      if (f.parkerDead) {
        return {
          id: 'c-lamp8-dead',
          text: 'Draw the lamplighter out of stores.',
          hints: [
            'Nobody walks the wall now, but the stores door demands a docket, and dockets walk out with the lamplighter.',
            'The lamplighter only comes down for a dark post.',
            'Use the coat (stolen uniform) on lamp eight.'
          ]
        };
      }
      return {
        id: 'c-lamp8',
        text: 'Get past lamp eight without the patrol spotting him.',
        hints: [
          'Lamp eight floods the stretch to the ramp, and Parker watches every inch of it. That light has to die.',
          'A knife can\'t reach the wick through glass, but heavy wool draped over the head will choke it.',
          'Use the coat (stolen uniform) on lamp eight from the edge of the light.'
        ]
      };
    }
    if (!F.has('docket') || !F.has('oilcan')) {
      return {
        id: 'c-cache',
        text: 'Collect what Corus dropped.',
        hints: [
          'Corus set his gear down at the foot of the ramp before bolting.',
          'The can and docket sit just outside the dark.',
          'Pick up the oil can and docket at the foot of the ramp.'
        ]
      };
    }
    if (!f.wearBrass) {
      var first = F.has('mask')
        ? 'Millman knows Corus on sight. Corus doesn\'t wear army rubber.'
        : 'Under a ghoul alert, knocking bare-faced gets you logged as a ghoul before anyone opens the door.';
      return {
        id: 'c-mask',
        text: 'Find a face Millman will open the door for.',
        hints: [
          first,
          'Corus dropped his brass mask on the rim of lamp eight\'s dark. Bare fingers don\'t come back out of that black, but steel or moving flame can handle it.',
          F.has('brassmask') ? 'Use the brass mask on Edgar himself.' : (F.has('lantern') ? 'Hook the brass mask out by its strap with the knife, or push the dark back with the lantern. Then use the mask on Edgar himself.' : 'Hook the brass mask out by its strap with the knife, then use the mask on Edgar himself.')
        ]
      };
    }
    return {
      id: 'c-door',
      text: 'Bluff past the hatch as the lamplighter.',
      hints: [
        'Millman works the hatch at the top of the ramp.',
        'Brass mask, oil can, docket. One out, one back.',
        'Knock at the hatch: talk to it, or use the docket on it.'
      ]
    };
  }

  function done(s) {
    var f = s.flags;
    var list = [];
    if (f.parkerDead) list.push('Used the voice on Parker and slipped into the dark under the stair. Millman heard it.');
    if (f.lamp8Out) list.push('Smothered lamp eight with the coat. Hem is scorched black.');
    if (f.lamp8Out) list.push('Watched Corus come down for the lamp and bolt from the dark inside it.');
    if (F.has('docket')) list.push('Claimed Corus\'s oil can and docket.');
    if (F.has('brassmask')) list.push('Hooked Corus\'s brass mask out of the dark with the knife.');
    if (f.wearBrass) list.push('Put on Corus\'s brass mask.');
    return list;
  }

  F.notebook = {
    aim: function (s) { return s.beat === 4 ? aim(s) : before.aim(s); },
    done: function (s) { return s.beat === 4 ? done(s) : before.done(s); }
  };
})();
