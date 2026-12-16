/* The Fort: boot.
   Builds a new game and shows the title menu (js/menu.js). */
(function () {
  'use strict';

  var F = window.Fort;

  // Start over. A run in Beat 2 or 3 starts over at the start of its beat. A run in Beat 1
  // goes back to the title menu (js/menu.js), unless quiet is true (New game, after the
  // opening slides, starts Beat 1 at once).
  F.restart = function (beat, quiet) {
    // Clear whatever card or Procedure dimming is showing (a death card's Start over, say).
    F.hideOverlay();
    if (F.setVision) F.setVision(null);
    if (beat === 2 && F.startBeat2) { F.startBeat2(null); return; }
    if (beat === 3 && F.startBeat3) { F.startBeat3(null); return; }
    // Beat 3C starts again from the run that came into it (js/scenes/beat3c.js).
    // Beat 3B starts again from the end of the argument (js/scenes/beat3b.js).
    if (beat === 5 && F.startBeat3B) {
      var st3b = F.start3B || { carry: null };
      F.startBeat3B(st3b.carry ? JSON.parse(st3b.carry) : null);
      return;
    }
    if (beat === 4 && F.startBeat3C) {
      var st = F.start3C || { carry: null, from: 'lamp' };
      F.startBeat3C(st.carry ? JSON.parse(st.carry) : null, st.from);
      return;
    }
    F.state = F.newState();
    if (F.resetView) F.resetView();
    F.ui.verb = 'walk';
    if (F.clearSpeech) F.clearSpeech();
    F.ui.held = null;
    F.ui.tab = 'items';
    F.ui.disabled = {};
    F.ui.busy = false;
    F.ui.dialogue = null;
    ['knife', 'uniform', 'mask', 'vinson', 'shadowlight', 'procedure'].forEach(function (id) { F.give(id, true); });
    F.renderLog(true);
    F.hideOverlay();
    F.render();
    if (!quiet) F.Menu.title();
  };

  document.addEventListener('DOMContentLoaded', function () {
    F.init();
    F.restart();
  });
})();
