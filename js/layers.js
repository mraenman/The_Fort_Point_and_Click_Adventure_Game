/* The Fort: how the scene layer changes on screen.
   1. Loading: every picture is loaded and decoded before the game starts.
   2. Swapping: a new scene layer is drawn on top of the old one, and the old one is
      removed only when the new pictures are ready. Nothing goes blank in between.
   3. Depth: people and props with a data-depth attribute (the y of their base point)
      are sorted, so whoever stands nearer the camera is drawn in front.
   4. Arrivals and departures: a person or prop with a data-key that appears or goes
      while the scene stays the same walks, rolls or fades, as its data-enter or
      data-exit attribute says. Without one, it fades.
      Format: "move:<dx>:walk" (with a step), "move:<dx>:roll" (smooth), add ":flip" to
      face the other way while moving, "fade:<ms>", or "cut" for no animation.
      For data-enter, dx is where the move starts, relative to where it ends.
      "path:<x>/<y>/<s>,<x>/<y>/<s>": a walk along a line of points, each with the figure's
      scale there. For data-enter the points come before the figure's own place; for
      data-exit, after it. Add ":fast" for a brisk walk.
      "fade:<ms>:after:<ms>": a fade that waits first.
      A figure with walk frames (a data-cycle group, beside its data-standing group) shows
      them while it walks or rolls, and faces the way it goes.
   5. A change of scene cuts to black and fades in when the new background is ready. */
(function () {
  'use strict';

  var F = window.Fort;
  var L = F.Layers = {};

  var WALK_SPEED = 85;   // scene units per second for people walking off
  var ROLL_SPEED = 90;   // and for the cart
  var PATH_SPEED = 95;   // for a walk along a path, at scale 1 (slower further away)
  var FAST = 1.5;        // ":fast" walks this much quicker

  // ---------- 1. Loading ----------

  F.imageCache = [];

  L.assetList = function () {
    var list = [];
    function add(u) { if (u && list.indexOf(u) < 0) list.push(u); }
    Object.keys(F.scenes).forEach(function (id) { add(F.scenes[id].bg); add(F.scenes[id].fg); });
    function addFigure(src) { add(src); }
    Object.keys(F.PAINTED || {}).forEach(function (k) {
      addFigure(F.PAINTED[k].src);
      if (F.PAINTED[k].talk) addFigure(F.PAINTED[k].talk.src);
      if (F.PAINTED[k].walk) F.PAINTED[k].walk.frames.forEach(function (fr) { addFigure(fr.src); });
    });
    if (F.PROPS) {
      add(F.PROPS.cart.src); add(F.PROPS.horse.body); add(F.PROPS.horse.head);
      if (F.PROPS.horseHitched) {
        add(F.PROPS.horseHitched.body); add(F.PROPS.horseHitched.head);
        F.PROPS.horseHitched.walk.frames.forEach(add);
      }
      (F.PROPS.cart.wheels || []).forEach(function (w) { add(w.src); });
      if (F.PROPS.cart.nearShaft) add(F.PROPS.cart.nearShaft.src);
      if (F.PROPS.coffin) add(F.PROPS.coffin.src);
      if (F.PROPS.coffinArt) { add(F.PROPS.coffinArt.closed.src); add(F.PROPS.coffinArt.open.src); }
      if (F.PROPS.cartEmpty) add(F.PROPS.cartEmpty.src);
      add('assets/props/dropped_lantern.webp');
      add('assets/props/ossuary_thing.webp');
      if (F.PROPS.fire) add(F.PROPS.fire.src);
      if (F.PROPS.ghoul) Object.keys(F.PROPS.ghoul).forEach(function (k) { add(F.PROPS.ghoul[k].src); });
    }
    (F.INTRO || []).forEach(function (sl) { if (sl.ready) add(sl.art); });
    if (F.LAMP8) Object.keys(F.LAMP8).forEach(function (k) { add(F.LAMP8[k].src); });
    if (F.PROPS3C) Object.keys(F.PROPS3C).forEach(function (k) { add(F.PROPS3C[k].src); });
    Object.keys(F.EDGAR_SHEETS || {}).forEach(function (k) { add(F.EDGAR_SHEETS[k].src); });
    Object.keys(F.SPRITES).forEach(function (k) { if (!(F.PAINTED && F.PAINTED[k])) add('assets/sprites/' + k + '.svg'); });
    ['assets/painted/lamp4_dark.png', 'assets/painted/lamp4_lit.png',
      'assets/overlays/board_notice.png', 'assets/overlays/board_verse.png'].forEach(add);
    return list;
  };

  // Load and decode every picture. onProgress(done, total) is called as they arrive.
  L.preload = function (onProgress, onDone) {
    var list = L.assetList();
    var done = 0;
    if (!list.length) { onDone(); return; }
    list.forEach(function (u) {
      var im = new Image();
      F.imageCache.push(im);    // keep a reference, so the browser keeps the decoded picture
      var finished = false;
      function finish() {
        if (finished) return;
        finished = true;
        done++;
        if (onProgress) onProgress(done, list.length);
        if (done === list.length) onDone();
      }
      im.onload = function () {
        if (im.decode) im.decode().then(finish, finish); else finish();
      };
      im.onerror = finish;
      im.src = u;
    });
  };

  // ---------- 2 and 4. Swapping the scene layer ----------

  var currentLayer = null;

  // Draw markup as the new scene layer and return its <svg>.
  L.swap = function (container, markup, sceneChanged) {
    var old = currentLayer;
    var layer = document.createElement('div');
    layer.className = 'scene-layer';
    layer.innerHTML = markup;
    container.appendChild(layer);
    currentLayer = layer;
    var svg = layer.querySelector('svg');
    sortDepth(svg);
    if (old) {
      old.style.pointerEvents = 'none';
      var oldSvg = old.querySelector('svg');
      animateChanges(oldSvg, svg, sceneChanged);
      removeWhenReady(layer, old);
    }
    if (F.Actor && F.Actor.attach) F.Actor.attach(svg);
    if (sceneChanged) fadeIn();
    return svg;
  };

  // Remove the old layer when every picture in the new one has loaded, or after a short
  // wait at most. The pictures are already decoded, so this is usually one frame.
  function removeWhenReady(layer, old) {
    var imgs = layer.querySelectorAll('image');
    var pending = imgs.length;
    var gone = false;
    function drop() {
      if (gone) return;
      gone = true;
      if (old.parentNode) old.parentNode.removeChild(old);
    }
    if (!pending) { drop(); return; }
    Array.prototype.forEach.call(imgs, function (im) {
      function one() { pending--; if (pending <= 0) requestAnimationFrame(drop); }
      im.addEventListener('load', one, { once: true });
      im.addEventListener('error', one, { once: true });
    });
    setTimeout(drop, 300);
  }

  // ---------- 3. Depth ----------

  function sortDepth(svg) {
    var kids = Array.prototype.filter.call(svg.children, function (k) { return k.hasAttribute('data-depth'); });
    kids.sort(function (a, b) { return parseFloat(a.getAttribute('data-depth')) - parseFloat(b.getAttribute('data-depth')); });
    kids.forEach(function (k) { svg.appendChild(k); });
  }
  L.sortDepth = sortDepth;

  // ---------- 4. Arrivals and departures ----------

  function keyed(svg) {
    var map = {};
    Array.prototype.forEach.call(svg.querySelectorAll('[data-key]'), function (n) { map[n.getAttribute('data-key')] = n; });
    return map;
  }

  function parse(spec, fallback) {
    var p = (spec || fallback).split(':');
    if (p[0] === 'move') return { kind: 'move', dx: parseFloat(p[1]), walk: p[2] === 'walk', flip: p.indexOf('flip') >= 0 };
    if (p[0] === 'fade') return { kind: 'fade', ms: parseFloat(p[1]) || 500, after: p[2] === 'after' ? parseFloat(p[3]) || 0 : 0 };
    if (p[0] === 'path') {
      return {
        kind: 'path', fast: p.indexOf('fast') >= 0,
        points: p[1].split(',').map(function (t) { var v = t.split('/').map(parseFloat); return { x: v[0], y: v[1], s: v[2] }; })
      };
    }
    return { kind: 'cut' };
  }

  // The base transform of a figure: translate(x y) scale(sx sy).
  function baseOf(n) {
    var m = /translate\(([-\d.]+)[ ,]+([-\d.]+)\)\s*scale\(([-\d.]+)[ ,]*([-\d.]*)\)/.exec(n.getAttribute('transform') || '');
    if (!m) return null;
    return { x: parseFloat(m[1]), y: parseFloat(m[2]), sx: parseFloat(m[3]), sy: parseFloat(m[4] || m[3]) };
  }

  // The points of a path walk, from start to end, and how long each part takes.
  function pathLegs(points, fast) {
    var legs = [], t = 0;
    for (var i = 1; i < points.length; i++) {
      var a = points[i - 1], b = points[i];
      var len = Math.hypot(b.x - a.x, b.y - a.y);
      var ms = len / (PATH_SPEED * (fast ? FAST : 1) * (a.s + b.s) / 2) * 1000;
      legs.push({ a: a, b: b, len: len, ms: ms, t0: t });
      t += ms;
    }
    return { legs: legs, ms: t };
  }
  // How long a path walk takes, so a scene can time what follows it.
  L.pathMs = function (points, fast) { return pathLegs(points, fast).ms; };

  // Show the walk frames (or the standing figure, when walking is false). dist: how far
  // the figure has walked, in its own units (scene units at scale 1).
  function showCycle(n, walking, dist) {
    Array.prototype.forEach.call(n.querySelectorAll('[data-cycle]'), function (cy) {
      var standing = cy.parentNode.querySelector('[data-standing]');
      cy.setAttribute('display', walking ? 'inline' : 'none');
      if (standing) standing.setAttribute('display', walking ? 'none' : 'inline');
      if (!walking) return;
      var frames = cy.children;
      var i = Math.floor(dist / (parseFloat(cy.getAttribute('data-cycle')) / frames.length)) % frames.length;
      for (var j = 0; j < frames.length; j++) frames[j].setAttribute('display', j === i ? 'inline' : 'none');
    });
  }

  // A walk along a path: position, scale, facing and depth change on every frame.
  function playPath(n, spec, entering) {
    var b = baseOf(n);
    if (!b) return;
    var here = { x: b.x, y: b.y, s: Math.abs(b.sy) };
    var points = entering ? spec.points.concat([here]) : [here].concat(spec.points);
    var route = pathLegs(points, spec.fast);
    var base = n.getAttribute('transform');
    var depth = n.getAttribute('data-depth');
    var svg = n.parentNode;
    var face = b.sx < 0 ? -1 : 1;
    var t0 = performance.now();
    function frame(now) {
      if (!n.isConnected) return;
      var t = Math.min(route.ms, now - t0), dist = 0, pos = here, s = here.s;
      for (var i = 0; i < route.legs.length; i++) {
        var lg = route.legs[i];
        if (t > lg.t0 + lg.ms && i < route.legs.length - 1) { dist += lg.len / ((lg.a.s + lg.b.s) / 2); continue; }
        var q = lg.ms ? Math.min(1, (t - lg.t0) / lg.ms) : 1;
        pos = { x: lg.a.x + (lg.b.x - lg.a.x) * q, y: lg.a.y + (lg.b.y - lg.a.y) * q };
        s = lg.a.s + (lg.b.s - lg.a.s) * q;
        dist += lg.len * q / ((lg.a.s + lg.b.s) / 2);
        if (Math.abs(lg.b.x - lg.a.x) > 2) face = lg.b.x < lg.a.x ? -1 : 1;
        break;
      }
      var p = route.ms ? t / route.ms : 1;
      var op = entering ? Math.min(1, p / 0.12) : (p < 0.85 ? 1 : 1 - (p - 0.85) / 0.15);
      n.setAttribute('opacity', op.toFixed(3));
      n.setAttribute('transform', 'translate(' + pos.x.toFixed(1) + ' ' + pos.y.toFixed(1) + ') scale(' + (face * s).toFixed(3) + ' ' + s.toFixed(3) + ')');
      n.setAttribute('data-depth', pos.y.toFixed(1));
      if (svg && svg.isConnected) { sortDepth(svg); if (F.Actor && F.Actor.restack) F.Actor.restack(); }
      showCycle(n, p < 1, dist);
      if (p < 1) { requestAnimationFrame(frame); return; }
      if (entering) {
        n.removeAttribute('opacity');
        n.setAttribute('transform', base);
        n.setAttribute('data-depth', depth);
        if (svg && svg.isConnected) { sortDepth(svg); if (F.Actor && F.Actor.restack) F.Actor.restack(); }
      } else if (n.parentNode) {
        n.parentNode.removeChild(n);
      }
    }
    if (entering) n.setAttribute('opacity', '0');
    requestAnimationFrame(frame);
  }

  function animateChanges(oldSvg, newSvg, sceneChanged) {
    if (!oldSvg || sceneChanged) return;
    var before = keyed(oldSvg);
    var after = keyed(newSvg);
    Object.keys(before).forEach(function (k) {
      if (after[k]) return;
      var to = before[k].getAttribute('data-exit-to');
      var spec = parse(to && after[to] ? before[k].getAttribute('data-exit-alt') : before[k].getAttribute('data-exit'), 'fade:500');
      if (spec.kind === 'cut') return;
      // A copy of the departing figure plays its exit in the new layer, then is removed.
      var ghost = before[k].cloneNode(true);
      ghost.removeAttribute('data-hs');
      ghost.removeAttribute('data-key');
      Array.prototype.forEach.call(ghost.querySelectorAll('[data-hs]'), function (n) { n.removeAttribute('data-hs'); });
      ghost.setAttribute('pointer-events', 'none');
      newSvg.appendChild(ghost);
      sortDepth(newSvg);
      play(ghost, spec, false);
    });
    Object.keys(after).forEach(function (k) {
      if (before[k]) return;
      var from = after[k].getAttribute('data-enter-from');
      var spec = parse(from && before[from] ? after[k].getAttribute('data-enter-alt') : after[k].getAttribute('data-enter'), 'fade:400');
      if (spec.kind !== 'cut') play(after[k], spec, true);
    });
  }

  function play(n, spec, entering) {
    if (spec.kind === 'path') { playPath(n, spec, entering); return; }
    var base = n.getAttribute('transform') || '';
    var ms = spec.kind === 'move' ? Math.abs(spec.dx) / (spec.walk ? WALK_SPEED : ROLL_SPEED) * 1000 : spec.ms;
    var walker = spec.kind === 'move' && spec.walk && !!n.querySelector('[data-cycle]');
    var b = walker ? baseOf(n) : null;
    var t0 = performance.now() + (spec.after || 0);
    if (spec.after) n.setAttribute('opacity', '0');
    function frame(now) {
      if (!n.isConnected) return;
      if (now < t0) { requestAnimationFrame(frame); return; }
      var p = Math.min(1, (now - t0) / ms);
      var op = entering ? Math.min(1, p / 0.25) : (p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3);
      if (spec.kind === 'fade') op = entering ? p : 1 - p;
      n.setAttribute('opacity', op.toFixed(3));
      if (spec.kind === 'move') {
        var off = entering ? spec.dx * (1 - p) : spec.dx * p;
        var bob = spec.walk && !walker ? -1.4 * Math.abs(Math.sin((now - t0) / 1000 * Math.PI * 1.8)) : 0;
        var flip = spec.flip && p < 1 ? ' scale(-1 1)' : '';
        if (walker) {
          // Face the way he walks. The figure's own mirror is in its base transform.
          var dir = (entering ? -spec.dx : spec.dx) < 0 ? -1 : 1;
          flip = p < 1 && dir !== (b && b.sx < 0 ? -1 : 1) ? ' scale(-1 1)' : '';
          showCycle(n, p < 1, Math.abs(spec.dx) * p / Math.abs(b ? b.sy : 1));
        }
        n.setAttribute('transform', 'translate(' + off.toFixed(1) + ' ' + bob.toFixed(2) + ') ' + base + flip);
        // Wheels turn by the distance rolled: one turn for every 2 pi r of road.
        Array.prototype.forEach.call(n.querySelectorAll('[data-wheel]'), function (w) {
          var deg = off / parseFloat(w.getAttribute('data-wheel')) * 180 / Math.PI;
          w.setAttribute('transform', 'rotate(' + deg.toFixed(1) + ' ' + w.getAttribute('data-hub') + ')');
        });
        // A walk cycle (the cart horse): while it moves, the walk frames replace the standing
        // picture. The frame follows the distance covered: one cycle per data-cycle units.
        if (!walker) showCycle(n, p < 1, Math.abs(spec.dx) * p);
      }
      if (p < 1) { requestAnimationFrame(frame); return; }
      if (entering) {
        Array.prototype.forEach.call(n.querySelectorAll('[data-wheel]'), function (w) { w.removeAttribute('transform'); });
        n.removeAttribute('opacity');
        n.setAttribute('transform', base);
        if (!base) n.removeAttribute('transform');
      } else if (n.parentNode) {
        n.parentNode.removeChild(n);
      }
    }
    if (entering) n.setAttribute('opacity', '0');
    requestAnimationFrame(frame);
  }

  // ---------- 5. Scene changes ----------

  function fadeIn() {
    var fade = document.getElementById('fade');
    var bg = document.getElementById('bg');
    if (!fade) return;
    fade.style.transition = 'none';
    fade.style.opacity = '1';
    function show() {
      requestAnimationFrame(function () {
        fade.style.transition = 'opacity 0.35s ease-out';
        fade.style.opacity = '0';
      });
    }
    if (bg && bg.decode) bg.decode().then(show, show); else show();
  }
})();
