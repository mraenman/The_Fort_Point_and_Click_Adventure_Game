/* The Fort: Edgar's notebook for Beat 3.
   Wraps the earlier notebooks: a run in Beat 3 (state.beat === 3) uses the aims and the done
   list below. Each aim has three hints, from a nudge to the answer. Stand-in text until the
   dialogue pass. */
(function () {
  'use strict';

  var F = window.Fort;
  var before = F.notebook;

  function needed(s) { return 1 + (s.change || 0); }

  function aim(s) {
    var f = s.flags;
    if (f.beatDone) return null;
    if (f.watching) return { id: 'b3-watch', text: 'Watch and learn the tests.', hints: ['Wren is walking straight through the whole routine.', 'Eyes, wound, lamp.', 'Wait for Wren to finish examining Hobb.'] };
    if (!f.noticePosted) {
      return {
        id: 'b3-eye',
        text: 'Keep the mask on through the eye check.',
        hints: f.noticeInCrate ? [
          'Wren orders masks off for the eye check, unless a ghoul alert is posted.',
          'He dropped the ghoul alert in the ossuary. Anything patrols recover ends up in the evidence crate.',
          'Grab the notice from the evidence crate through the rails, then nail it to the notice post in the pen.'
        ] : [
          'Wren orders masks off for the eye check, unless a ghoul alert is posted.',
          'He peeled a ghoul alert off the gate board last night. It is still folded in his pocket.',
          'Use the ghoul alert notice on the notice post in the pen.'
        ]
      };
    }
    if (!f.letterDone && !f.dawnConvinced) {
      return {
        id: 'b3-witness',
        text: 'Find a witness for the claw marks on his hand.',
        hints: [
          'Every wound requires a living witness. Only one other man shares this pen.',
          'Hobb wants a favour before he lies for anyone, and he can\'t hold a pencil.',
          'Ask Hobb about his hand, then offer to write his mother.'
        ]
      };
    }
    if (f.exposed && !f.reportStruck) {
      return {
        id: 'b3-report',
        text: 'Get the patrol report on his wrist struck out.',
        hints: [
          'A log entry can only be struck by the man named as witness.',
          'Hobb can scratch a mark left-handed, but a mark needs a witness, and the guard wants his own form signed.',
          'Ask Hobb to strike the report, ask the guard to witness his mark, and sign the guard\'s shift slip as Morrow.'
        ]
      };
    }
    if ((f.tiesCut || 0) < needed(s)) {
      return {
        id: 'b3-lamp',
        text: 'Keep the shriving flame from leaning toward him.',
        hints: [
          'The lamp\'s shadow bends toward him through the tent wall. Something needs to push the flame back.',
          'The back of the tent sits right outside the pen rails, held down by rope ties. Cold wind bends a flame.',
          'Use the knife on the tent ties. Cut until the shadow stops leaning toward him: one tie, plus one more for each time he used the voice.'
        ]
      };
    }
    return {
      id: 'b3-ready',
      text: 'Get examined.',
      hints: ['As ready as he\'s going to be.', 'Wren told him to ring when ready.', 'Ring the hand bell in the pen, or tell the guard he\'s ready.']
    };
  }

  function done(s) {
    var f = s.flags;
    var list = [];
    if (f.seenTests) list.push('Watched Hobb\'s examination: eyes, wound, lamp.');
    if (f.noticePosted) list.push('Posted the ghoul alert in the pen. Masks stay on.');
    if (f.letterDone) list.push('Wrote Hobb\'s letter home. Hobb will swear to cart iron.');
    if (f.reportStruck) list.push('Got the patrol report struck with a mark, a witness, and a witness for the witness.');
    if (f.tiesCut) list.push('Cut ' + f.tiesCut + (f.tiesCut === 1 ? ' tie' : ' ties') + ' on the tent wall.');
    return list;
  }

  F.notebook = {
    aim: function (s) { return s.beat === 3 ? aim(s) : before.aim(s); },
    done: function (s) { return s.beat === 3 ? done(s) : before.done(s); }
  };
})();
