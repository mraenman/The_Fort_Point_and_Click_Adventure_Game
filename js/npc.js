/* The Fort: small movements for the painted NPC figures.
   Every figure drawn with a speaker name (F.art.sprite with opts.who) breathes slowly.
   While that person's line is on screen (F.speaker), the figure also sways a little,
   so the player can see who speaks. The movement pivots at the figure's feet.
   Two people in a conversation face each other. When a line appears, the speaker turns to
   the person they talk to (whoever spoke before them, or Edgar), and that person turns to
   the speaker. Everyone else stays as they are. Edgar follows the same rule. The painted
   figures all face right, so a turn is a mirror image, made at once.
   The scene layer is redrawn from time to time, so the figures are found again on every frame. */
(function () {
  'use strict';

  var F = window.Fort;

  // A fixed offset per name, so two figures do not breathe in step.
  function phase(name) {
    var h = 0;
    for (var i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 1000;
    return h / 1000 * Math.PI * 2;
  }

  // ---------- Who faces whom ----------

  var facing = {};         // name -> 1 (right) or -1 (left), for figures that have turned
  var edgarLook = null;    // the x Edgar should turn to, while the current line shows
  var recent = [];         // the last people to speak, newest first, no repeats
  var lastScene = null;
  // Tags for game messages, not people.
  var NOT_PEOPLE = { sys: 1, gain: 1, action: 1 };

  // The person a speaker talks to: whoever spoke before them, or Edgar.
  function addressee(who) {
    for (var i = 0; i < recent.length; i++) if (recent[i] !== who) return recent[i];
    return who === 'Edgar' ? null : 'Edgar';
  }

  function figures() { return document.querySelectorAll('#scene [data-who]'); }

  // Where a person stands, in scene units: Edgar, a figure on screen, or the scene's
  // speech point for someone heard but not seen.
  function xOf(who) {
    if (!who) return null;
    var sc = F.scenes[F.state.scene];
    if (who === 'Edgar') return F.text(sc.noEdgar) ? null : F.state.edgar.x;
    var nodes = figures();
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].getAttribute('data-who') === who) return parseFloat(nodes[i].getAttribute('data-x'));
    }
    var a = sc.speakerAnchor && sc.speakerAnchor(who);
    return a ? a.x : null;
  }

  // Turn one person towards another. Figures that must not turn are left alone.
  function turn(who, towards) {
    var from = xOf(who), to = xOf(towards);
    if (from === null || to === null || Math.abs(to - from) < 6) return;
    if (who === 'Edgar') { edgarLook = to; return; }
    facing[who] = to < from ? -1 : 1;
  }

  function resetIfNewScene() {
    if (F.state && F.state.scene !== lastScene) {
      lastScene = F.state.scene;
      facing = {}; recent = []; edgarLook = null;
    }
  }

  // The engine calls this as each line appears, so a skipped line still turns the right people.
  F.onLineShown = function (who) {
    edgarLook = null;
    if (!F.state || !who || NOT_PEOPLE[who]) return;
    resetIfNewScene();
    var to = addressee(who);
    recent = [who].concat(recent.filter(function (n) { return n !== who; })).slice(0, 4);
    if (!to) return;
    turn(who, to);
    turn(to, who);
  };

  function frame(now) {
    var t = now / 1000;
    resetIfNewScene();
    // A conversation ends when no line shows and no choice is open. The next one starts fresh,
    // so its first speaker talks to Edgar, not to whoever spoke last time.
    if (F.ui && !F.ui.talking && !F.ui.dialogue) recent = [];
    var nodes = figures();
    // Edgar turns when the line is to him or from him. He cannot turn while he walks,
    // so he turns when he stops, if the line still shows.
    if (edgarLook !== null && F.speaker && F.Actor && F.Actor.faceTowards) F.Actor.faceTowards(edgarLook);
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      var who = n.getAttribute('data-who');
      var talking = F.speaker === who;
      // A figure with a speaking frame shows it while it speaks.
      var tf = n.querySelector('[data-frame="talk"]');
      if (tf) {
        tf.setAttribute('display', talking ? 'inline' : 'none');
        n.querySelector('[data-frame="idle"]').setAttribute('display', talking ? 'none' : 'inline');
      }
      // A still figure (Shegra) does not breathe, sway or turn. It is the only thing here that does not.
      if (n.hasAttribute('data-still')) continue;
      // Facing. data-flip is the figure's own mirror (-1 if it is drawn mirrored to start with).
      // The outer group already carries that mirror, so the inner one undoes it.
      var fx = 1;
      if (!n.hasAttribute('data-noturn') && facing[who] !== undefined) {
        fx = facing[who] * parseFloat(n.getAttribute('data-flip') || '1');
      }
      var ph = phase(who);
      var sy = 1 + 0.007 * Math.sin(t * 1.6 + ph);
      var rot = 0;
      if (talking) {
        sy += 0.006 * Math.abs(Math.sin(t * 6.5));
        rot = 1.1 * Math.sin(t * 4.2);
      }
      n.setAttribute('transform', 'rotate(' + rot.toFixed(2) + ') scale(' + fx.toFixed(3) + ' ' + sy.toFixed(4) + ')');
    }
    // Animals: a part that turns about its own pivot. The horse's head dips slowly,
    // and gives a small shake every few seconds.
    var parts = document.querySelectorAll('#scene [data-sway]');
    for (var j = 0; j < parts.length; j++) {
      var pv = parts[j].getAttribute('data-pivot');
      var a = 2.2 * Math.sin(t * 0.8) + 0.9 * Math.max(0, Math.sin(t * 0.37)) * Math.sin(t * 9);
      parts[j].setAttribute('transform', 'rotate(' + a.toFixed(2) + ' ' + pv + ')');
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
