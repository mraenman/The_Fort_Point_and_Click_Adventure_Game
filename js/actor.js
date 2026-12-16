/* The Fort: Edgar on the stage.
   Edgar is drawn from frames cut out of his model sheet (assets/edgar, sizes in
   js/edgar_frames.js). He walks inside each scene's walk band, scales with depth,
   and changes pose for what he is doing.

   A scene's walk band: { x1, x2, y1, y2, s1, s2 }. y1 is the far edge of the ground
   and y2 the near edge. s1 and s2 are his scale at y1 and y2.

   Which frame shows, in order of priority:
   0. turning round: the front view, for a moment, between one side and the other;
   1. walking: the walk cycle, one frame per part of a stride, so his feet do not slide;
   2. a held pose, such as kneeling in the Procedure;
   3. a short reaction to an action (look, pick up, use) or to a line (horror);
   4. talking, while one of his lines is on screen;
   5. standing still: the four breathing frames, in a slow loop.

   Reactions and held poses are short sequences of frames (see MOVES). A sequence goes
   in, holds its last frame, and comes back out to the idle frame. When the player does
   nothing for a while, Edgar crosses his arms and taps his foot. */
(function () {
  'use strict';

  var F = window.Fort;
  var A = F.Actor = {};

  var SPEED = 165;        // scene units per second at scale 1; slower when he is further away.
                          // About three steps a second: brisk, but the legs no longer race.
  var HEIGHT = 156;       // Edgar's height in scene units at scale 1
  // How far Edgar's body moves while each walk frame shows, in scene units at scale 1.
  // Measured from the sheet: the distance the foot on the ground moves back between one
  // frame and the next, averaged half-and-half with the mean to smooth out drawing errors.
  // The frames are drawn with uneven steps, so even timing made his feet slide.
  // The steps come from js/edgar_frames.js (tools/cut_edgar2.py). The old list is a fallback.
  var WALK_STEPS = F.EDGAR_WALK_STEPS || [20.4, 37.3, 34.1, 27.6, 24.7, 29.8, 31.9, 17.2];
  var STRIDE = WALK_STEPS.reduce(function (a, b) { return a + b; }, 0);   // one full cycle

  function walkFrame(covered) {
    var c = covered % STRIDE;
    for (var i = 0; i < WALK_STEPS.length; i++) {
      if (c < WALK_STEPS[i]) return i;
      c -= WALK_STEPS[i];
    }
    return 0;
  }

  var node = null;
  var anim = null;        // the current walk, if any
  var held = null;        // a held pose, or null
  var reaction = null;    // { name, until }
  var speaking = false;
  var talkIndex = 0;      // which of the four talk frames shows
  var talkTimer = null;
  var TALK_MS = 240;      // time per talk frame
  // A turn: the front view shows for a moment between facing one way and the other.
  var TURN_MS = 140;
  var turning = null;     // { face, timer } while a turn is under way

  // The sequences for reactions and held poses (frames from tools/cut_edgar3.py).
  // into: shown one after another, STEP_MS each; the last one holds.
  // loop: shown over and over while the move holds (in place of the last 'into' frame).
  // out: shown one after another, STEP_MS each, on the way back to the idle frame.
  var STEP_MS = 120;
  var MOVES = {
    look: { into: ['look_1', 'look_2'], out: ['look_1'] },
    pickup: { into: ['pickup_1', 'pickup_2'], out: ['pickup_3', 'pickup_3', 'pickup_3'] },
    use: { into: ['use_1', 'use_2'], out: ['use_3', 'use_3'] },
    horror_a: { into: ['horror_1'], out: [] },
    horror_b: { into: ['horror_1', 'horror_2'], out: ['horror_1'] },
    impatient: { into: ['impatient_0'], loop: ['impatient_1', 'impatient_2'], loopMs: 260, out: ['impatient_0'] },
    kneel: { into: ['kneel_1', 'kneel_2', 'kneel_3'], out: ['kneel_2', 'kneel_1'] }
  };
  MOVES.point = MOVES.use;   // the old name for the use reaction

  // Breathing: the idle frames in a slow loop.
  var BREATH = ['idle', 'idle_1', 'idle_2', 'idle_3'];
  var BREATH_MS = 700;
  // After this long with no clicks or keys, he taps his foot (once, until the next click).
  var FIDGET_AFTER_MS = 14000;
  var FIDGET_MS = 2600;
  var lastInput = performance.now();
  var fidgeted = false;

  // Every frame is its own <image>, and only one is shown at a time. Changing the href of
  // one image instead makes some browsers show nothing for a moment while the new frame
  // loads, which looked like flicker.
  var images = {};
  var warmImages = [];
  var warmNow = -1;

  // Fade the warm copies in or out for where he stands.
  function updateWarmth() {
    var w = F.warmth(F.state.edgar.x, F.state.edgar.y);
    if (Math.abs(w - warmNow) < 0.01) return;
    warmNow = w;
    for (var i = 0; i < warmImages.length; i++) warmImages[i].setAttribute('opacity', w.toFixed(2));
  }

  A.init = function (svgLayer) {
    var html = '<g id="edgar" pointer-events="none"><g class="e-flip">' +
      '<ellipse cx="0" cy="0" rx="26" ry="5.5" fill="#000" opacity="0.42"/>';
    // Three sets of frames: the masked set, the hand-over-face set and the brass-mask set
    // (see look() below). A frame of another set is keyed '<set>:<name>', as 'hand:idle'.
    [['', F.EDGAR_FRAMES], ['hand', F.EDGAR_FRAMES_HAND || {}], ['brass', F.EDGAR_FRAMES_BRASS || {}]].forEach(function (set) {
      Object.keys(set[1]).forEach(function (name) {
        var f = set[1][name];
        var key = set[0] ? set[0] + ':' + name : name;
        var pos = ' x="' + (-f.ax * f.k).toFixed(2) + '" y="' + (-f.ay * f.k).toFixed(2) + '"' +
          ' width="' + (f.w * f.k).toFixed(2) + '" height="' + (f.h * f.k).toFixed(2) + '"';
        // Each frame is one cell of its set's sheet (tools/pack_edgar.py): a window onto the
        // sheet. A warm copy (the lamplight filter) sits on top, faded in near a lamp.
        var sheet = F.EDGAR_SHEETS[set[0] || 'masked'];
        var c = sheet.cells[name];
        function cell(extra) {
          return '<svg' + pos + ' viewBox="' + c[0] + ' ' + c[1] + ' ' + c[2] + ' ' + c[3] + '" preserveAspectRatio="none" overflow="hidden"' + (extra || '') + '>' +
            '<image href="' + sheet.src + '" x="0" y="0" width="' + sheet.w + '" height="' + sheet.h + '"' + (extra ? F.WARM : '') + '/></svg>';
        }
        html += '<g data-frame="' + key + '" display="none">' + cell() + cell(' class="warm" opacity="0"') + '</g>';
      });
    });
    svgLayer.innerHTML = html + '</g></g>';
    node = svgLayer.querySelector('#edgar');
    Array.prototype.forEach.call(node.querySelectorAll('[data-frame]'), function (g) { images[g.getAttribute('data-frame')] = g; });
    warmImages = node.querySelectorAll('.warm');
    setFrame('idle');
  };

  // Which set of frames he shows. In Beat 3C he can wear Corus's brass mask ('brass'). With
  // no mask on at all (the lamp run, until he puts the brass one on) he covers his face with
  // his hand ('hand'). Everywhere else he wears Morrow's rubber mask (the masked set, '').
  function look() {
    var s = F.state;
    if (!s || s.beat !== 4) return '';
    if (s.flags && s.flags.wearBrass) return 'brass';
    if (!(s.inv && s.inv.items.indexOf('mask') >= 0)) return 'hand';
    return '';
  }
  A.look = look;

  var current = null;
  function setFrame(name) {
    var set = look();
    if (set && images[set + ':' + name]) name = set + ':' + name;
    if (!node || name === current || !images[name]) return;
    if (current) images[current].setAttribute('display', 'none');
    images[name].setAttribute('display', 'inline');
    current = name;
  }

  // Edgar lives inside the scene layer, so that people and things nearer the camera can
  // stand in front of him. The engine calls attach() each time it draws a new scene layer.
  A.attach = function (svg) {
    if (!node || !svg) return;
    svg.appendChild(node);
    restack();
  };

  // Put Edgar just before the first thing that stands nearer the camera than he does.
  // Things with a data-depth attribute are sorted by it (the y of their base point).
  function restack() {
    var svg = node && node.parentNode;
    if (!svg || !F.state) return;
    var y = F.state.edgar.y;
    var target = null;
    var kids = svg.children;
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (k === node || !k.hasAttribute('data-depth')) continue;
      if (parseFloat(k.getAttribute('data-depth')) > y) { target = k; break; }
    }
    if (target ? node.nextSibling !== target : svg.lastChild !== node) svg.insertBefore(node, target);
  }
  A.restack = restack;

  // Choose the frame for everything except walking, which sets its own frames.
  // A timeline: a list of { frame, at } (ms from the start), plus a loop for the hold.
  function timeline(move, ms) {
    var list = [], t = 0;
    move.into.forEach(function (f, i) {
      list.push({ frame: f, at: t });
      if (i < move.into.length - 1) t += STEP_MS;
    });
    var holdFrom = t;
    var outMs = (move.out || []).length * STEP_MS;
    var holdTo = ms === Infinity ? Infinity : Math.max(holdFrom + STEP_MS, ms - outMs);
    var tl = { list: list, holdFrom: holdFrom, holdTo: holdTo, loop: move.loop, loopMs: move.loopMs || 250, out: move.out || [] };
    tl.until = holdTo === Infinity ? Infinity : holdTo + outMs;
    return tl;
  }

  // The frame a timeline shows at time t (ms from its start).
  function frameAt(tl, t) {
    if (t >= tl.holdTo) {
      var i = Math.floor((t - tl.holdTo) / STEP_MS);
      return tl.out[Math.min(i, tl.out.length - 1)];
    }
    if (tl.loop && t >= tl.holdFrom + STEP_MS) {
      return tl.loop[Math.floor((t - tl.holdFrom - STEP_MS) / tl.loopMs) % tl.loop.length];
    }
    var f = tl.list[0].frame;
    for (var j = 0; j < tl.list.length; j++) if (tl.list[j].at <= t) f = tl.list[j].frame;
    return f;
  }

  function settle() {
    if (anim) return;
    var now = performance.now();
    if (turning) { setFrame('turn'); return; }
    if (held) { setFrame(held.tl ? frameAt(held.tl, now - held.start) : held.name); return; }
    if (reaction && now < reaction.start + reaction.tl.until) { setFrame(frameAt(reaction.tl, now - reaction.start)); return; }
    reaction = null;
    // With his hand over his face, his near hand does the talking (the hand set's talk sheet).
    if (speaking) { setFrame('talk_' + talkIndex); return; }
    setFrame(F.EDGAR_FRAMES.idle_1 ? BREATH[Math.floor(now / BREATH_MS) % BREATH.length] : 'idle');
  }

  // One clock for everything that changes frame on its own: sequences, breathing and the
  // foot tap. It also starts the foot tap when the player has done nothing for a while.
  function tick() {
    if (!node) return;
    if (!anim && !held && !reaction && !speaking && !turning && quiet()) {
      if (!fidgeted && performance.now() - lastInput > FIDGET_AFTER_MS) {
        fidgeted = true;
        A.react('impatient', FIDGET_MS);
        return;
      }
    }
    settle();
  }
  setInterval(tick, 60);

  // Nothing else is going on: no lines, no menu, no card, and a scene where he shows.
  function quiet() {
    var o = document.getElementById('overlay');
    return F.state && F.ui && !F.ui.talking && !F.ui.dialogue && !F.ui.busy &&
      !(o && !o.classList.contains('hidden')) && !document.hidden &&
      !F.text(F.scenes[F.state.scene].noEdgar);
  }
  ['pointerdown', 'keydown'].forEach(function (ev) {
    document.addEventListener(ev, function () {
      lastInput = performance.now();
      fidgeted = false;
      if (reaction && reaction.name === 'impatient' && reaction.idle) { reaction = null; settle(); }
    }, true);
  });

  function band() { return F.scenes[F.state.scene].walk; }

  function scaleAt(y) {
    var w = band();
    // A scene can give its own size for ground behind the band (w.far), where the picture's
    // perspective is steeper than a straight line from the band (the dawn road's footpath).
    if (w.far && y < w.y1) return w.far(y);
    var t = (y - w.y1) / Math.max(1, w.y2 - w.y1);
    // Normal walks stay in the band. A scripted walk (A.walkTo with free) can go a little
    // further back, so his size keeps shrinking with the same perspective there.
    t = Math.min(Math.max(t, -1), 1);
    return w.s1 + (w.s2 - w.s1) * t;
  }

  A.place = function () {
    if (!node || !F.state) return;
    var e = F.state.edgar;
    var s = scaleAt(e.y);
    node.setAttribute('transform', 'translate(' + e.x.toFixed(1) + ' ' + e.y.toFixed(1) + ') scale(' + s.toFixed(3) + ')');
    node.querySelector('.e-flip').setAttribute('transform', e.face === 'left' ? 'scale(-1 1)' : '');
    node.style.display = F.text(F.scenes[F.state.scene].noEdgar) ? 'none' : '';
    restack();
    updateWarmth();
    settle();
  };

  // Turn to face a point on the stage (js/npc.js uses this to face whoever speaks).
  // He does not turn while he walks, and a turn of less than a few units is ignored.
  A.faceTowards = function (x) {
    if (!node || !F.state || anim) return;
    var e = F.state.edgar;
    if (Math.abs(x - e.x) < 6) return;
    turnTo(x < e.x ? 'left' : 'right');
  };

  // Turn round on the spot: the front view for a moment, then the new side. A held pose
  // (kneeling) turns at once, because he cannot turn round on his knees.
  function turnTo(face) {
    var e = F.state.edgar;
    if (turning ? turning.face === face : face === e.face) return;
    if (turning) clearTimeout(turning.timer);
    function finish() {
      turning = null;
      e.face = face;
      node.querySelector('.e-flip').setAttribute('transform', face === 'left' ? 'scale(-1 1)' : '');
      settle();
    }
    if (held || !F.EDGAR_FRAMES.turn) { finish(); return; }
    turning = { face: face, timer: setTimeout(finish, TURN_MS) };
    settle();
  }

  // The point above his head, where his lines appear.
  A.headPosition = function () {
    var e = F.state.edgar;
    return { x: e.x, y: e.y - HEIGHT * scaleAt(e.y) - 14 };
  };

  A.stop = function () {
    if (anim) cancelAnimationFrame(anim.raf);
    anim = null;
    settle();
  };

  // ---------- Walking around things ----------
  // A scene can list the ground that solid things stand on (walk.blocks), as rectangles
  // { x1, y1, x2, y2 } in scene units. Edgar walks around them, not through them.
  var MARGIN = 6;

  function blocks() {
    var w = band();
    return w.blocks ? w.blocks(F.state) || [] : [];
  }

  function grow(r, m) { return { x1: r.x1 - m, y1: r.y1 - m, x2: r.x2 + m, y2: r.y2 + m }; }
  function inside(r, x, y) { return x > r.x1 && x < r.x2 && y > r.y1 && y < r.y2; }

  // True if the straight line from a to b passes through the rectangle (Liang-Barsky).
  function crosses(r, ax, ay, bx, by) {
    var t0 = 0, t1 = 1, dx = bx - ax, dy = by - ay;
    var p = [-dx, dx, -dy, dy], q = [ax - r.x1, r.x2 - ax, ay - r.y1, r.y2 - ay];
    for (var i = 0; i < 4; i++) {
      if (p[i] === 0) { if (q[i] <= 0) return false; continue; }
      var t = q[i] / p[i];
      if (p[i] < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
    }
    return t1 - t0 > 1e-6;
  }

  function clear(rs, ax, ay, bx, by) {
    for (var i = 0; i < rs.length; i++) if (crosses(rs[i], ax, ay, bx, by)) return false;
    return true;
  }

  // The nearest point outside a rectangle, kept on the walking ground.
  function pushOut(r, x, y, w) {
    var opts = [
      { x: r.x1, y: y }, { x: r.x2, y: y }, { x: x, y: r.y1 }, { x: x, y: r.y2 }
    ].filter(function (o) { return o.x >= w.x1 && o.x <= w.x2 && o.y >= w.y1 && o.y <= w.y2; });
    if (!opts.length) return { x: x, y: y };
    opts.sort(function (a, b) { return Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y); });
    return opts[0];
  }

  // The shortest way from (sx, sy) to (tx, ty) round the blocks: a list of points, ending at the target.
  // The corners of the blocks (a little outside them) are the only turning points.
  function route(sx, sy, tx, ty) {
    var w = band();
    // Ignore a block that Edgar already stands in, so he can always walk out of it.
    var rs = blocks().filter(function (r) { return !inside(grow(r, MARGIN / 2), sx, sy); });
    var core = rs.map(function (r) { return grow(r, MARGIN / 2); });
    rs.forEach(function (r) {
      var g = grow(r, MARGIN);
      if (inside(g, tx, ty)) { var o = pushOut(g, tx, ty, w); tx = o.x; ty = o.y; }
    });
    if (clear(core, sx, sy, tx, ty)) return [{ x: tx, y: ty }];
    var pts = [{ x: sx, y: sy }, { x: tx, y: ty }];
    rs.forEach(function (r) {
      var g = grow(r, MARGIN);
      [[g.x1, g.y1], [g.x2, g.y1], [g.x1, g.y2], [g.x2, g.y2]].forEach(function (c) {
        if (c[0] >= w.x1 && c[0] <= w.x2 && c[1] >= w.y1 && c[1] <= w.y2) pts.push({ x: c[0], y: c[1] });
      });
    });
    // Dijkstra over the points that can see each other.
    var n = pts.length, dist = [], prev = [], done = [];
    for (var i = 0; i < n; i++) { dist[i] = Infinity; prev[i] = -1; done[i] = false; }
    dist[0] = 0;
    for (var k = 0; k < n; k++) {
      var u = -1;
      for (var j = 0; j < n; j++) if (!done[j] && (u < 0 || dist[j] < dist[u])) u = j;
      if (u < 0 || dist[u] === Infinity) break;
      done[u] = true;
      if (u === 1) break;
      for (var v = 0; v < n; v++) {
        if (done[v]) continue;
        if (!clear(core, pts[u].x, pts[u].y, pts[v].x, pts[v].y)) continue;
        var d = dist[u] + Math.hypot(pts[v].x - pts[u].x, pts[v].y - pts[u].y);
        if (d < dist[v]) { dist[v] = d; prev[v] = u; }
      }
    }
    // No way round: walk straight, as before.
    if (dist[1] === Infinity) return [{ x: tx, y: ty }];
    var path = [];
    for (var p = 1; p > 0; p = prev[p]) path.unshift(pts[p]);
    return path;
  }

  // Walk to a point, clamped to the band, then run the callback.
  // free: a scripted walk to a point off the band (behind the horse, for example).
  // The point is not clamped, and the walk goes in a straight line.
  A.walkTo = function (x, y, done, face, free) {
    A.stop();
    reaction = null;
    var w = band();
    var e = F.state.edgar;
    var tx = free ? x : Math.min(Math.max(x, w.x1), w.x2);
    var ty = free ? y : Math.min(Math.max(y, w.y1), w.y2);
    // A scene can narrow the band further, for ground that is not a rectangle.
    if (w.clamp && !free) { var c = w.clamp(tx, ty); tx = c.x; ty = c.y; }
    function arrive() {
      anim = null;
      A.place();
      if (face) turnTo(face);
      if (done) done();
    }
    if (Math.hypot(tx - e.x, ty - e.y) < 4 || held) { arrive(); return; }
    // The legs of the walk. Further away, he is smaller and covers less ground per second.
    var legs = [];
    var px = e.x, py = e.y, total = 0, totalMs = 0;
    (free ? [{ x: tx, y: ty }] : route(e.x, e.y, tx, ty)).forEach(function (pt) {
      var len = Math.hypot(pt.x - px, pt.y - py);
      if (len < 0.5) return;
      var ms = len / (SPEED * (scaleAt(py) + scaleAt(pt.y)) / 2) * 1000;
      legs.push({ x0: px, y0: py, x1: pt.x, y1: pt.y, len: len, ms: ms, d0: total, t0: totalMs });
      total += len; totalMs += ms;
      px = pt.x; py = pt.y;
    });
    if (!legs.length) { arrive(); return; }
    // If the walk starts the other way, he turns round first.
    var startFace = Math.abs(legs[0].x1 - legs[0].x0) > 2 ? (legs[0].x1 < legs[0].x0 ? 'left' : 'right') : e.face;
    if (turning) { clearTimeout(turning.timer); turning = null; }
    var lead = startFace !== e.face && F.EDGAR_FRAMES.turn ? TURN_MS : 0;
    var t0 = performance.now() + lead;
    var me = { raf: 0 };
    anim = me;
    function step(now) {
      if (anim !== me) return;
      // Before t0 he is still turning round.
      if (now < t0) { setFrame('turn'); me.raf = requestAnimationFrame(step); return; }
      var t = now - t0;
      var i = 0;
      while (i < legs.length - 1 && t >= legs[i].t0 + legs[i].ms) i++;
      var leg = legs[i];
      var p = Math.min(1, (t - leg.t0) / leg.ms);
      e.x = leg.x0 + (leg.x1 - leg.x0) * p;
      e.y = leg.y0 + (leg.y1 - leg.y0) * p;
      if (Math.abs(leg.x1 - leg.x0) > 2) e.face = leg.x1 < leg.x0 ? 'left' : 'right';
      // The walk frame follows the distance covered, measured in strides at his current size.
      var wf = walkFrame((leg.d0 + leg.len * p) / scaleAt(e.y));
      // A footstep as each foot comes down (frames 0 and 4 of the cycle): js/sound.js.
      if (wf !== me.lastFrame && (wf === 0 || wf === 4) && me.lastFrame !== undefined && F.Sound) F.Sound.step();
      me.lastFrame = wf;
      setFrame('walk_' + wf);
      A.place();
      if (t < totalMs) me.raf = requestAnimationFrame(step);
      else arrive();
    }
    me.raf = requestAnimationFrame(step);
  };
  A.isWalking = function () { return !!anim; };

  // A held pose: 'kneel' for the Procedure, or null to stand again.
  // Kneeling plays the way down; standing again plays the way up.
  A.pose = function (name) {
    if (!node) return;
    var was = held;
    var move = name && MOVES[name];
    if (name && was && was.name === name) return;
    if (move) held = { name: name, start: performance.now(), tl: timeline(move, Infinity) };
    else held = name && F.EDGAR_FRAMES[name] ? { name: name } : null;
    if (!held && was && MOVES[was.name] && MOVES[was.name].out.length) {
      // The way up: only the 'out' frames, then the idle frame.
      var up = { into: [MOVES[was.name].out[0]], out: MOVES[was.name].out.slice(1) };
      reaction = { name: was.name + '_up', start: performance.now(), tl: timeline(up, MOVES[was.name].out.length * STEP_MS) };
    }
    A.stop();
  };

  // A short reaction: 'look', 'pickup', 'use', 'horror_a', 'horror_b', 'impatient'.
  // ms: how long it lasts, from the first frame to the return to the idle frame.
  A.react = function (name, ms) {
    var move = MOVES[name] || (F.EDGAR_FRAMES[name] && { into: [name], out: [] });
    if (!move) return;
    ms = ms || 1100;
    reaction = { name: name, start: performance.now(), tl: timeline(move, ms) };
    // The foot tap that starts on its own stops at the next click; one asked for by a scene does not.
    reaction.idle = name === 'impatient' && fidgeted;
    settle();
  };

  // The engine calls this when one of Edgar's lines appears or goes.
  A.speaking = function (on) {
    // While a line shows, the four talk frames loop. Each line starts at a different frame.
    if (on && !speaking) {
      talkIndex = (talkIndex + 1) % 4;
      clearInterval(talkTimer);
      talkTimer = setInterval(function () { talkIndex = (talkIndex + 1) % 4; settle(); }, TALK_MS);
    }
    if (!on) clearInterval(talkTimer);
    speaking = !!on;
    settle();
  };
})();
