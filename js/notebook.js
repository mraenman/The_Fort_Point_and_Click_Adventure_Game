/* The Fort: Edgar's notebook for Beat 1.
   aim(state) gives his current aim and three hints, from a nudge to the answer.
   done(state) lists what he has done, read from the flags, so it never goes stale.
   The engine shows both when the player opens the notebook. */
(function () {
  'use strict';

  var F = window.Fort;

  function aim(s) {
    var f = s.flags;
    var has = function (id) { return F.has(id); };

    if (f.beatDone) return null;

    if (!f.isSentry) {
      if (!has('verseIsPassword') && !f.noticeTaken) {
        return {
          id: 'password',
          text: 'Get past the sentry. He wants a password.',
          hints: [
            'Men on night watch like to complain. Let him.',
            'Ask the sentry about his shift. He knows where the password is posted, even if he can\'t read it.',
            'Talk to the sentry and choose "Long night?"'
          ]
        };
      }
      if (!f.noticeTaken) {
        return {
          id: 'notice',
          text: 'Read the verse hidden under the ghoul notice.',
          hints: [
            'The verse is on the notice board, glued behind the ghoul alert.',
            'Fingers won\'t lift wet glue. Something with an edge will.',
            'Choose Use, click the Soldier\'s knife in Items, then click the notice board.'
          ]
        };
      }
      return {
        id: 'recite',
        text: 'Give the sentry the password.',
        hints: [
          'He has the verse now. Give it to the sentry.',
          'Talk to the sentry again.',
          'Talk to the sentry and recite "The lamp that is tended does not fail."'
        ]
      };
    }

    if (!f.seenLamp4) {
      return {
        id: 'duty',
        text: 'Get inside. For now, he is the sentry, so work the post.',
        hints: [
          'Read the standing orders the sentry handed over. They are in Orders.',
          'The orders mention a lamp line that must stay lit.',
          'Walk left, to the lamp line.'
        ]
      };
    }

    if (!f.lamp4Lit) {
      if (!f.heldBack) {
        return {
          id: 'shadow',
          text: 'Drive the shadow back from lamp four.',
          hints: [
            'He knows how shadows behave around fire. Check Facts.',
            'Shadows pull back from moving light, and he is holding a lantern.',
            'Use the sentry\'s lantern on the shadow. If she breaks his focus, try again.'
          ]
        };
      }
      if (!has('oil')) {
        if (!f.cartArrived) {
          return {
            id: 'oil-cart',
            text: 'Find oil for lamp four.',
            hints: [
              'No oil out here on the wall. Check what has pulled up at the gate.',
              'Head back to the gate.',
              'Walk right to the gate and look at the cart waiting there.'
            ]
          };
        }
        if (!f.signed) {
          return {
            id: 'oil-sign',
            text: 'Get oil from the coffin cart.',
            hints: [
              'The driver has pyre oil, and a manifest waiting for the sentry\'s signature.',
              'Sign the manifest first, using a name the driver cannot disprove.',
              'Talk to the driver, choose "Sign the manifest." and sign as Pte. Morrow.'
            ]
          };
        }
        return {
          id: 'oil-rule',
          text: 'Talk the driver out of some pyre oil.',
          hints: [
            'The driver says the oil belongs to the pyre. Around here, you beat a rule with a bigger rule.',
            'Check the standing orders for the rule on lamps.',
            'Talk to the driver, ask for oil, and quote standing order three.'
          ]
        };
      }
      return {
        id: 'light',
        text: 'Light lamp four.',
        hints: [
          'He has oil, and the shadow has backed off.',
          'Lamp four\'s well is dry. Fill it.',
          'Walk to the lamp line and use the flask of pyre oil on lamp four.'
        ]
      };
    }

    return {
      id: 'report',
      text: 'Twelve lamps lit. Report to the gate and account for the patch on his sleeve.',
      hints: [
        'Someone will check the lamp count, and spot Vinson\'s patch.',
        'Talk to the sergeant at the gate. He wants an answer for the patch.',
        'Talk to the sergeant and use the Vinson lie: "I\'m Captain Vinson\'s courier."'
      ]
    };
  }

  function done(s) {
    var f = s.flags;
    var list = [];
    if (f.escapes) list.push('Used the voice at the gate and slipped through the shadow. The fort has his description.');
    if (F.has('verseIsPassword')) list.push('Learned the password is the Verse of the Day.');
    if (f.noticeTaken) list.push('Peeled off the ghoul alert notice and read the verse underneath.');
    if (f.isSentry) list.push('Gave the password and got drafted onto gate watch by mistake.');
    if (f.seenLamp4) list.push('Found lamp four dead, with Shegra waiting beside it.');
    if (f.heldBack) list.push('Drove the shadow back with the lantern.');
    if (f.smudged) list.push('Signed the manifest as Edgar Rayman by reflex, and smudged it into Morrow.');
    else if (f.struckHobb && f.signed) list.push('Signed the manifest as the sentry, bluffed badly, and re-signed as Pte. Morrow.');
    else if (f.signed) list.push('Signed the burial manifest as Pte. Morrow.');
    if (F.has('oil') || f.lamp4Lit) list.push('Cited standing order three to pry a flask of pyre oil from the driver.');
    if (f.lamp4Lit) list.push('Lit lamp four. Twelve lamps, twelve lit.');
    return list;
  }

  F.notebook = { aim: aim, done: done };
})();
