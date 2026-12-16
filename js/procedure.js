/* The Fort: the voice Procedure.
   When Edgar uses the voice where people can see him, the fort does not panic.
   It follows the Doctrine Procedure for the Shadow-Bound, one step at a time.

   A Procedure config looks like this:
   {
     id: 'gate',                      // remembered, so a repeat goes faster
     kill: [[who, text], ...],        // the short, ugly moment of the voice
     steps: [{ who, say, narr, sys, vision, disable: ['use'], dur }],
     window: { step: 1, hotspot: 'darkgap', verb: 'use', missed: 'text', cue: 'text' },
     escape: function (state) {},     // what happens if the player finds the window
     death: { id, title, text }       // what happens if the player does not
   }
   The scene draws the escape hotspot when Fort.flag('procWindow') is true, with a pale
   pulsing ring round it (class window-cue).

   The way out must be clear to the player, so the voice never feels like a game-over button:
   - when the window opens, a toast says so (window.cue), and the Use button pulses;
   - the first time the player meets a Procedure, the window stays open until he escapes,
     and after NUDGE_MS a second toast says exactly what to do;
   - after that, the window is timed, and the steps before it go fast.
   The fact 'The Procedure' (js/defs.js) tells the player this before it ever happens. */
(function () {
  'use strict';

  var F = window.Fort;
  var P = F.Procedure = { active: null };

  var KILL_MS = 4200;
  var FAST_MS = 900;   // used for every step before the window, on a repeat
  var NUDGE_MS = 9000; // the first time: how long before the plain instruction appears
  var DEFAULT_CUE = 'The dark is close. He can still reach it.';
  var NUDGE = 'Choose Use, then click the dark.';

  function scaled(ms) { return ms * (F.meta.relaxed ? 2 : 1); }

  function later(ms, fn) {
    var a = P.active;
    a.timers.push(setTimeout(function () { if (P.active === a) fn(); }, scaled(ms)));
  }

  function firstEnabledVerb() {
    var list = F.VERBS.filter(function (v) { return !F.ui.disabled[v.id]; });
    return list.length ? list[0].id : 'look';
  }

  P.start = function (cfg, victim) {
    if (P.active) return;
    F.endDialogue();
    var snap = F.snapshot();           // the state from before he spoke
    F.flag('procVictim', victim);
    // The voice works once a day, and the demo is one night, so once in a playthrough.
    // A Procedure with a victim is the voice
    // (the lamp Procedure in Beat 3 has none). A death returns to the snapshot, from before
    // the voice, so a retry has not spent it.
    if (victim) F.flag('voiceUsed', true);
    P.active = {
      cfg: cfg,
      snap: snap,
      step: -1,
      timers: [],
      windowOpen: false,
      seen: !!F.meta.procSeen[cfg.id]
    };
    F.ui.busy = true;
    F.ui.held = null;
    F.ui.disabled = { voice: true };
    F.ui.verb = 'look';
    document.body.classList.add('procedure');

    F.Actor.pose('kneel');
    F.setStun(true);
    if (F.Sound) F.Sound.procedure('start', { voice: !!victim });
    F.lines(cfg.kill);
    F.render();
    later(P.active.seen ? FAST_MS : KILL_MS, function () {
      F.setStun(false);
      next();
    });
  };

  function next() {
    var a = P.active;
    a.step++;
    var s = a.cfg.steps[a.step];
    if (!s) { die(); return; }

    if (F.Sound) F.Sound.procedure('step', a.step);
    if (s.say) F.say(F.text(s.say), F.text(s.who) || 'Officer');
    if (s.narr) F.say(F.text(s.narr));
    if (s.sys) F.say(s.sys, 'sys');
    if (s.vision !== undefined) F.setVision(s.vision);
    (s.disable || []).forEach(function (v) { F.ui.disabled[v] = true; });
    if (F.ui.disabled[F.ui.verb]) F.ui.verb = firstEnabledVerb();
    if (F.ui.disabled.use) F.ui.held = null;

    var isWindow = a.cfg.window && a.cfg.window.step === a.step;
    a.windowOpen = !!isWindow;
    F.flag('procWindow', !!isWindow);
    F.flag('procStep', a.step);
    if (isWindow) F.say(F.text(a.cfg.window.cue) || DEFAULT_CUE, 'sys');
    F.render();

    // The first time, the window does not close. The Procedure waits for him.
    if (isWindow && !a.seen) {
      later(NUDGE_MS, function () { if (a.windowOpen) F.say(NUDGE, 'sys'); });
      return;
    }

    var fast = a.seen && a.cfg.window && a.step < a.cfg.window.step;
    later(fast ? FAST_MS : (s.dur || 5000), function () {
      if (isWindow) {
        a.windowOpen = false;
        F.flag('procWindow', false);
        if (a.cfg.window.missed) F.say(F.text(a.cfg.window.missed));
      }
      next();
    });
  }

  // During the Procedure, clicks either find the window or fail against the iron.
  P.click = function (verb, id) {
    var a = P.active;
    var w = a.cfg.window;
    if (a.windowOpen && w && id === w.hotspot && verb === w.verb) { escape(); return; }

    var sc = F.scenes[F.state.scene];
    var h = sc.hs[id];
    if (verb === 'look' && h) {
      F.say(F.text(h.procLook || h.look || 'Nothing here but lamplight and iron.'));
      return;
    }
    if (a.windowOpen && id === (w && w.hotspot)) {
      F.say('That won\'t get him into the dark. Something else might.');
      return;
    }
    F.say(F.pick([
      'His body will not answer him.',
      'No time for that.',
      'The lamps stay fixed. For a heartbeat, so does he.'
    ]));
  };

  function clear() {
    var a = P.active;
    a.timers.forEach(clearTimeout);
    P.active = null;
    F.ui.busy = false;
    F.ui.disabled = {};
    F.ui.verb = 'walk';
    F.Actor.pose(null);
    F.flag('procWindow', false);
    F.flag('procStep', null);
    F.setVision(null);
    F.setStun(false);
    document.body.classList.remove('procedure');
    return a;
  }

  // Quitting to the title in the middle of a Procedure (js/menu.js): stop it, with no ending.
  P.abort = function () { if (P.active) { clear(); if (F.Sound) F.Sound.procedure('end'); } };

  function escape() {
    var a = clear();
    if (F.Sound) F.Sound.procedure('escape');
    F.meta.procSeen[a.cfg.id] = true;
    F.saveMeta();
    a.cfg.escape(F.state, a.snap);
    F.render();
  }

  function die() {
    var a = clear();
    if (F.Sound) { F.Sound.procedure('end'); F.Sound.play('ui_death', { delay: 0.3 }); }
    var d = a.cfg.death;
    F.meta.procSeen[a.cfg.id] = true;
    F.meta.endings[d.id] = true;
    F.saveMeta();
    F.render();
    F.setVision(0);
    var found = Object.keys(F.meta.endings).length;
    F.showOverlay({
      kind: 'death',
      title: d.title,
      body: F.text(d.text),
      footer: 'Endings found: ' + found + ' of ' + F.endingsTotal(),
      buttons: [
        {
          label: 'Return to before the voice',
          fn: function () {
            F.setVision(null);
            F.hideOverlay();
            F.restore(a.snap);
            F.say('He has not spoken yet. He can still choose silence.', 'sys');
          }
        },
        { label: 'Start over', fn: function () { F.setVision(null); F.restart(F.state && F.state.beat); } }
      ]
    });
  }
})();
