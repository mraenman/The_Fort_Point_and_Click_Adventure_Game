/* The Fort: the list of endings, with a hint for each one the player has not found yet.
   The titles come from Fort.endings (each scene file registers its own). This file only says
   which beat each ending belongs to, and gives the hint. Draft hints, for Nathan to rewrite.
   An ending that can happen in more than one beat is listed under the first. */
(function () {
  'use strict';

  window.Fort.ENDING_INFO = {
    // Beat 1: The Gate
    'gate-procedure': { beat: 1, hint: 'Use the voice at the gate. When the dark gap opens, do nothing.' },
    'signed-in-full': { beat: 1, hint: 'When the cart corporal asks for a signature, try honesty.' },
    'bayoneted': { beat: 1, hint: 'The sentry learned one drill properly. Bring the knife to him, twice.' },
    'unlit': { beat: 1, hint: 'On the lamp line while lamp four is dark, reach into the shadow with an empty hand, twice. (Beat 3C has a dark just like it.)' },
    'fuelled': { beat: 1, hint: 'Pyre oil is meant for lamps, not stomachs. Use the flask on Edgar himself, twice.' },
    'kicked': { beat: 1, hint: 'Even a tired cart horse keeps working hind legs. Try the knife on the horse, twice. (Gate or burial ground.)' },
    'assault': { beat: 1, hint: 'Knives are for rope and canvas. Doctrine soldiers take them personally. (Any beat.)' },
    'taken': { beat: 1, hint: 'Something followed Edgar out of the pines. Follow it back in, twice.' },
    'absent': { beat: 1, hint: 'Once Edgar becomes the sentry, walk down the road anyway, twice.' },
    'unmasked': { beat: 1, hint: 'The mask is the entire disguise. Use it on Edgar himself in company, twice. (Any beat.)' },
    // Beat 2: The Burial Ground
    'burial-procedure': { beat: 2, hint: 'Use the voice at the burial ground. When the chance to hide opens, do nothing.' },
    'shed-procedure': { beat: 2, hint: 'Use the voice on the rat in the Keeper\'s shed. When the floor weakens, do nothing.' },
    'out-of-order': { beat: 2, hint: 'The fire waits for the Breath Rite. Touch the lantern to the pyre early, twice.' },
    'volunteered': { beat: 2, hint: 'Something bright glints inside the burning pyre. Reach for it, twice.' },
    'breathing': { beat: 2, hint: 'Hidden in coffin seven, leave the Keeper\'s brass glass on the lid when they come to lift it.' },
    'answered': { beat: 2, hint: 'Hidden in coffin seven during the search, speak up.' },
    'ash': { beat: 2, hint: 'Inside coffin seven on the embers, lie still and trust the paperwork.' },
    'interred': { beat: 2, hint: 'The ghoul in the old graves has a loose nail. Reach in bare-handed to pull it.' },
    'counted': { beat: 2, hint: 'The escort stays with his dead. Take the Fort road anyway, twice.' },
    'seen': { beat: 2, hint: 'Under the Keeper\'s shed, raise the sentry\'s lantern toward the far shelves, twice.' },
    'shelved': { beat: 2, hint: 'Alone in the Keeper\'s shed, open the trap door, climb down, and walk into the dark, twice.' },
    'sighted': { beat: 2, hint: 'On the road at dawn, a patrol passes in the mist. Call out to it, twice.' },
    'affection': { beat: 2, hint: 'Every stray dog comes round eventually. Try patting the ghoul empty-handed, twice.' },
    // Beat 3: The Examination
    'held': { beat: 3, hint: 'Enter the examination with nobody willing to vouch for Edgar\'s hand.' },
    'lamp-procedure': { beat: 3, hint: 'Face the shriving lamp with no draught in the tent. When the chance opens, do nothing.' },
    'pen-procedure': { beat: 3, hint: 'Use the voice inside the pen. When the ledger asks for a name, do nothing.' },
    'absconded': { beat: 3, hint: 'The pen rails look easy enough to vault. Try climbing them, twice.' },
    'discharged': { beat: 3, hint: 'Quarantine has a gate. Walk out through it, twice.' },
    'watered': { beat: 3, hint: 'Take a drink from the shared pen trough, twice.' },
    // Beat 3C: Round the wall (beat 4 inside the game)
    'seen-lit': { beat: 4, hint: 'While Parker watches from the parapet, walk straight into lamp eight\'s light, twice.' },
    'undocketed': { beat: 4, hint: 'Knock at the stores hatch without a docket, twice.' },
    'relieved': { beat: 5, hint: 'Back on sentry duty at dawn, walk away from the post, twice.' },
    'deserted': { beat: 4, hint: 'Bolt for the east wall at dawn, then walk back up the lamp line, twice.' },
    'hoist-procedure': { beat: 4, hint: 'Use the voice in the wall ditch. When the shadow under the stair opens, do nothing.' },
    // Beat 3C, the lamp run: Edgar's hand over his face (first draft)
    'examined': { beat: 4, hint: 'With no mask on, tell the lamplighter you have a toothache.' },
    'veiler': { beat: 4, hint: 'With no mask on, answer the lamplighter with scripture. Pick the verse about veils.' },
    'shadow-faced': { beat: 4, hint: 'With no mask on, walk into lamp eight\'s light while Parker watches, twice.' },
    'described': { beat: 4, hint: 'With no mask on, knock at the stores hatch, twice.' },
    // Beat 3B, the gate by day (Nathan's rewrite, December 14)
    'robber': { beat: 5, hint: 'Once relieved, try to break into coffin seven while everyone is watching, twice.' }
  };
})();
