/* The Fort: Edgar's notebook for Beat 3B, the gate by day.
   Wraps the earlier notebooks: a run in Beat 3B (state.beat === 5) uses the aims and the
   done list below. Each aim has three hints, from a nudge to the answer. Lines: Nathan's rewrite
   of December 14. */
(function () {
  'use strict';

  var F = window.Fort;
  var before = F.notebook;

  function aim(s) {
    var f = s.flags;
    if (f.beatDone || f.inCoffin) return null;
    if (!f.relieved) {
      return {
        id: 'b-relief',
        text: 'Get relieved of the sentry post.',
        hints: [
          'Standing order one: the sentry does not leave his post until relieved. Whoever gives the sentry the verse becomes his relief.',
          'Brann knows every verse in the Book and refuses to recite one to a sentry. He cannot bear hearing a verse butchered, though. The board has half of this bell\'s.',
          'Read the notice board, then talk to Brann and finish the verse wrong.'
        ]
      };
    }
    if (!f.hobbReady) {
      return {
        id: 'b-bell',
        text: 'Make the whole gate look the other way.',
        hints: [
          'In daylight, both the parapet and the new sentry have a clear view of the cart. Something has to turn their heads.',
          'The pen bell brings Wren out at a sprint, and every eye follows him. Hobb sits right beside it, and Hobb wants a favour first.',
          'Walk to the pen, write Hobb\'s letter, then ask him to ring the bell when he sees you at the cart.'
        ]
      };
    }
    return {
      id: 'b-cart',
      text: 'Get into coffin seven.',
      hints: [
        'Hobb is watching for him by the cart.',
        'Step up to the cart and give Hobb the signal.',
        'Use the cart.'
      ]
    };
  }

  function done(s) {
    var f = s.flags;
    var list = [];
    if (F.has('verseHalf')) list.push('Read half of this bell\'s verse on the gate board. Drizzle took the rest.');
    if (f.relieved) list.push('Baited the verse out of Brann with a bad quote. Brann is sentry now.');
    if (f.letterDone) list.push('Wrote Hobb\'s letter home. Underlined alive.');
    if (f.hobbReady) list.push('Hobb agreed to ring the pen bell when he sees Edgar at the cart.');
    return list;
  }

  F.notebook = {
    aim: function (s) { return s.beat === 5 ? aim(s) : before.aim(s); },
    done: function (s) { return s.beat === 5 ? done(s) : before.done(s); }
  };
})();
