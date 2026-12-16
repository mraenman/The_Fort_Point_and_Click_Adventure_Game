/* The Fort: items, facts and orders.
   Edgar carries three kinds of thing. Items are objects. Facts are what he knows.
   Orders are the regulations he can use against the people who wrote them.
   A desc may be a string or a function of the state. */
(function () {
  'use strict';

  var F = window.Fort;

  F.defs.items = {
    knife: {
      name: 'Soldier\'s knife',
      desc: 'Standard-issue steel, lifted from a soldier who had no further use for it. Dull near the heel, sharp enough at the point.'
    },
    uniform: {
      name: 'Stolen uniform',
      pageId: 'coat-letter',
      page: { id: 'coat-letter', text: 'In the inner breast pocket of the dead man\'s coat lies a folded sheet of letter paper, unwritten. He meant to write someone. Edgar takes it and does not ask who.' },
      desc: function (s) {
        var base = 'A dead man\'s wool coat. Tight across the shoulders. Captain Vinson\'s company patch is stitched to the left sleeve, and Edgar has chosen not to dwell on it.';
        if (s.flags.coatScorched) base += ' The hem is scorched now, from lamp eight, and it smells of it.';
        return s.change > 0 ? '' + base + ' The wool feels colder than it did. Or he does.' : base;
      }
    },
    mask: {
      name: 'Gas mask (not his)',
      desc: 'Not his own. His sits inside the fort in an evidence locker, accumulating paperwork. This one fits well enough, and keeps his face his own business.',
      // Taking it off in front of soldiers is a death (js/deaths.js). Alone, it is just a line.
      useSelf: function (s) {
        var dunHere = s.scene === 'burial' && !(F.Procedure.active && s.flags.procVictim === 'Corporal Dunmore');
        if (s.beat === 2 && dunHere) return F.Deaths.maskOff('Corporal Dunmore');
        if (s.beat === 2 && s.scene === 'gatedawn') return 'Not at the gate, with the examiner ten yards off, and the whole wall awake.';
        if (s.beat === 3 && (s.scene === 'pen' || s.scene === 'tent')) return F.Deaths.maskOff3();
        if (s.beat !== 2 && s.beat !== 3 && s.scene === 'gate') return F.Deaths.maskOff();
        if (s.beat === 4 && s.scene === 'stores') return 'Not in the light of the storekeeper\'s hatch lamp.';
        if (s.beat === 4 && s.flags.wearBrass) return 'He is wearing the brass one now. One borrowed face at a time.';
        return 'Out here, with nobody watching, he could take it off. He would only have to put it back on.';
      }
    },
    lantern: {
      name: 'Sentry\'s lantern',
      desc: 'Battered tin and soot-streaked glass, nearly dry. Like its previous owner, it waited too long for relief.'
    },
    notice: {
      name: 'Ghoul alert notice',
      desc: 'BY ORDER OF COMMANDER L. RUNDLE. GHOUL ALERT. A mob has been sighted on the Millhaven road. Until this alert is lifted, no soldier shall remove his gas mask outside the walls, for any reason, before any officer. Crisp ink, neat signature. Edgar folds it carefully. "For any reason" is worth keeping.'
    },
    manifest: {
      name: 'Burial manifest (copy)',
      desc: function (s) {
        var sig = 'Signed "Pte. Morrow" in Edgar\'s best forgery of an honest man.';
        if (s.flags.smudged) sig = 'Signed with a wet smudge that used to be "Rayman" and is now officially "Morrow," initialled "E. M." Edgar folds the smudge to the inside.';
        else if (s.flags.struckHobb) sig = 'Signed "Pte. Morrow," right beneath a neat strike through somebody else\'s name.';
        return 'Seven dead from Captain Vinson\'s convoy. Six names, one line reading "missing, presumed." Coffin seven: empty, to match the record. Footnote: "Coffins that have not touched the dead return to stores." ' + sig;
      },
      // At the burial ground, the footnote finally means something.
      onLook: function (s) {
        if (s.beat === 2 && !F.has('coffinsInside')) F.give('coffinsInside');
      }
    },
    mirror: {
      name: 'Prayer mirror',
      desc: 'A palm-sized round glass set in brass, stamped with the lamp in its ring of rays. Held to dead lips, it ought to stay clear. Edgar has decided not to test it on himself.'
    },
    nail: {
      name: 'Ghoul\'s nail',
      desc: 'Two inches of curved, blackened horn, stiff with grave clay. Even Keeper Wicker couldn\'t blame this on a soldier\'s knife.'
    },
    letter: {
      name: 'Hobb\'s letter',
      desc: 'Hobb\'s letter home, in Edgar\'s hand, on the back of the burial manifest. Six lines. Hobb rejected four drafts for making him sound brave.'
    },
    docket: {
      name: 'Stores docket',
      desc: 'Crisp block letters on stiff card: "One measure, lamp eight. OUT: Corus. J. Millman." Nothing enters without a docket, and this one is spotless.'
    },
    oilcan: {
      name: 'Lamplighter\'s oil can',
      desc: 'Long-spouted brass can holding one measured charge of lamp oil. Signed out, so it must come back in.'
    },
    brassmask: {
      name: 'Brass gas mask (Corus\'s)',
      desc: 'Heavy brass snout with wide round lenses, older than standard issue. The leather strap is knotted where Edgar patched it. Smells of paraffin and an old man\'s beard.',
      useSelf: function (s) {
        if (s.flags.wearBrass) return 'Already on. Fits like somebody else\'s life.';
        // Swapping masks means a bare face for a moment: not in the hatch lamp's light.
        if (s.scene === 'stores' && F.has('mask')) return 'Swap masks right under Millman\'s hatch lamp? Not with this face. Head down the ramp into the dark first.';
        s.flags.wearBrass = true;
        return F.has('mask')
          ? 'In the dark of the ditch, Edgar trades Morrow\'s rubber for Corus\'s brass and knots the broken strap tight. Two stolen faces in one night. A personal best.'
          : 'Edgar pulls Corus\'s brass mask over his face and knots the patched strap behind his ears. His own face is back off the market.';
      }
    },
    oil: {
      name: 'Flask of pyre oil',
      desc: 'One tin flask, signed for. Heavy with tar and tallow. It smells like every pyre he has ever stood beside, which is too many.',
      useSelf: function () { return F.Deaths.tasteOil(); }
    }
  };

  F.defs.facts = {
    procedure: {
      name: 'The Procedure',
      desc: 'Use the voice where anyone can see, and the fort triggers the Doctrine Procedure for the Shadow-Bound. They execute it step by step and never rush. Early in the routine, a lamp always slips and opens a gap of dark. Reach it, and he escapes. The voice has never killed him yet, but it only answers once per run; after that, it is spent.'
    },
    vinson: {
      name: 'The Vinson lie',
      desc: 'Out on the road, Edgar told the wagon guards he was Captain Vinson\'s courier. It held up for almost a minute. Still the best credential he owns.'
    },
    shadowlight: {
      name: 'Shadows hate moving light',
      desc: 'Shadow creatures recoil from a moving flame. Stop swinging, and they creep back in. Every night-shift man learns this, or stops working nights.'
    },
    verseHalf: {
      name: 'Half a verse',
      desc: 'This bell\'s verse on the gate board, half dissolved by drizzle: "The light that is shared..." Brann will know the rest. Brann knows all of them.'
    },
    verseIsPassword: {
      name: 'The password',
      desc: 'Tonight\'s password is the Verse of the Day. Sergeant Pike posts it on the gate board, right under the ghoul notice.'
    },
    coffinsInside: {
      name: 'Empty coffins go back inside',
      desc: 'Coffins that have not touched the dead return to stores, inside the fort, under the east wall. Coffin seven is going home. Edgar intends to share the ride.'
    },
    rota: {
      name: 'The Diggers\' Rota',
      desc: 'Article four: diggers mind the cart until the all-clear. Article six: at any ghoul sign, diggers pull back to the fence and wait for the Keeper. Article nine: fifteen minutes of break after unloading, currently on its second run.'
    },
    catechism: {
      name: 'The Catechism of the Risen',
      desc: 'By three signs shall the risen be known: the breath that will not cloud the glass, the hand that claws from within, the cut that does not bleed. Every child learns it. Edgar is learning it again tonight, much too late.'
    },
    counted: {
      name: 'Counted with the dead',
      desc: 'Book of Vigils, nine, two: the escort is counted with the dead until the pyre is lit. Edgar has kept worse company.'
    },
    lampBook: {
      name: 'The lamp book',
      desc: 'The east-wall patrol calls every lamp as he walks. Any dark post goes straight into the book, bringing the lamplighter down from stores.'
    },
    blessing: {
      name: 'A shadowed lamp',
      desc: 'Nobody lights a shadowed post without a Keeper\'s blessing. Corus won\'t go near lamp eight now, and neither will anyone else until clergy arrives.'
    },
    storesOrdinance: {
      name: 'The Stores Ordinance',
      desc: 'Painted above the stores slate: NOTHING IN WITHOUT A DOCKET. EVERY MAN OUT IS COUNTED BACK. Millman lives and breathes those two columns.'
    },
    verse: {
      name: 'Today\'s verse',
      desc: '"The lamp that is tended does not fail." Book of Vigils, three, four. Edgar doesn\'t believe a word of it. He will recite it anyway.'
    }
  };

  F.defs.orders = {
    gateOrders: {
      name: 'Gate sentry standing orders',
      desc: 'GATE SENTRY STANDING ORDERS. 1. The sentry shall not leave his post until he is relieved. 2. Exception: a sentry may leave his post to escort the dead of his own company. 3. Every lamp on the lamp line shall be lit at every bell. The sergeant shall count them. 4. The sentry shall sign every manifest that passes the gate. 5. No dead shall pass the walls (Ordinance of the Ghoul, Article 1). Signed, Sgt. A. Pike.'
    }
  };
})();
