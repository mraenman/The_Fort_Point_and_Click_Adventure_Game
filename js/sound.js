/* The Fort: sound. Music, ambience and sound effects.

   Files (the sound doc, "The Fort: sound"):
     assets/sound/music/<nn>_<name>.ogg   music, one piece per place (MUSIC_FOR below)
     assets/sound/sfx/<group>_<name>.ogg  sound effects, made by tools/make_sfx.py

   Browsers play no sound until the player clicks or presses a key, so nothing starts before
   the first click (the title menu's "New game" is one).

   What plays when:
   - Music: the piece for the current place, or the title piece on the title menu and the
     opening slides. During a Procedure, the Procedure piece plays instead. A change of piece
     crossfades over 2.5 seconds. A piece that is not made yet (not in MUSIC_READY) is silence.
   - Ambience: one loop per place (AMBIENCE_FOR), quiet, under everything.
   - Sound effects: footsteps from js/actor.js, lines of narration (CUES, matched on the line's
     words), flags as they change (FLAG_CUES), and the hooks at the end of this file (items,
     the ledger, deaths, dares, kneeling, the Procedure).

   Settings: F.meta.sound = { music: true, sfx: true }, switched from the menus (js/menu.js). */
(function () {
  'use strict';

  var F = window.Fort;
  var S = F.Sound = {};

  var SFX_DIR = 'assets/sound/sfx/';
  var MUSIC_DIR = 'assets/sound/music/';
  // Full-scale levels. The player's volume sliders (0..1, in F.meta.sound) scale these.
  // Defaults: music 100%, sound effects 70%, ambience 80% (December 15: effects were
  // drowning the music).
  var LEVEL = { music: 0.42, amb: 0.45, sfx: 0.85 };
  var DEFAULT_VOL = { music: 1, sfx: 0.7, amb: 0.8 };
  var FADE_MS = 2500;
  var LOOP_XFADE = 3.0;   // seconds: music crossfades into its own start this long before its end

  // ---------- What plays where ----------

  // The pieces made so far. The rest are silence until they arrive.
  var MUSIC_READY = {
    '01_long_night': true, '02_gate': true, '03_pines': true, '04_vigil': true, '06_grey_road': true,
    '05_shelves': true, '07_pen': true, '08_day_sentry': true, '09_round_the_wall': true, '10_shegra': true, '11_procedure': true, '12_inside': true
  };
  var MUSIC_FOR = {
    gate: '02_gate', road1: '02_gate', lampline: '02_gate',
    treeline: '03_pines',
    burial1: '04_vigil', burial: '04_vigil', graves: '04_vigil',
    shed: '05_shelves', ossuary: '05_shelves',
    road: '06_grey_road', gatedawn: '06_grey_road',
    pen: '07_pen', tent: '07_pen',
    gate3b: '08_day_sentry', pen3b: '08_day_sentry', stores3b: '08_day_sentry',
    ditch: '09_round_the_wall', stores: '09_round_the_wall',
    inside: '12_inside', inside3: '12_inside', seam3b: '12_inside'
  };
  var TITLE_MUSIC = '01_long_night';
  var NO_LOOP = { '12_inside': true };
  // While Shegra is on screen (any figure keyed 'shegra'), her piece plays instead of the place's.
  var SHEGRA_MUSIC = '10_shegra';
  var shegraOn = false;
  var PROCEDURE_MUSIC = '11_procedure';

  var AMBIENCE_FOR = {
    gate: 'world_wind', road1: 'world_wind', lampline: 'world_wind', treeline: 'world_wind',
    burial1: 'world_wind', burial: 'world_wind', graves: 'world_wind', ditch: 'world_wind', stores: 'world_wind',
    road: 'world_rain', gatedawn: 'world_rain',
    gate3b: 'world_wind', pen: 'world_wind', pen3b: 'world_wind',
    shed: 'world_flame', tent: 'world_flame', inside: 'world_flame',
    ossuary: 'world_ossuary'
  };
  // The burial ground once the pyre burns.
  function ambienceFor(id) {
    var f = F.state && F.state.flags;
    if ((id === 'burial' || id === 'burial1') && f && f.pyreLit && !f.embers) return 'world_pyre';
    return AMBIENCE_FOR[id] || null;
  }

  var SURFACE = {
    shed: 'wood', stores: 'wood', stores3b: 'wood',
    ditch: 'stone', inside3: 'stone'
  };

  // Lines of narration that carry a sound, matched on their words. When a line is rewritten,
  // check that its cue still matches (or add one here).
  var CUES = [
    [/\bknocks?\b/i, 'world_knock'],
    [/rifle bolt|bolt slides home|works the bolt/i, 'arms_bolt'],
    [/whistle/i, 'arms_whistle'],
    [/stores bell|bell tolls|bell clang|alarm bell/i, 'world_bell_alarm'],
    [/rings? the (pen )?bell|hand bell|the bell rings/i, 'world_bell_hand'],
    [/postern (bangs|opens|swings)/i, 'world_postern'],
    [/strikes a match|touches a taper/i, 'world_lamp_lit'],
    [/lantern skids|lantern .{0,30}dies/i, 'world_lamp_out'],
    [/hammer|nails? (it|the lid|home|down)/i, 'world_nail'],
    [/(lid|lids) (lifts|slides|scrapes|swings|grinds)|throws back the lid|shoves the lid/i, 'world_lid'],
    [/iron wheels|cart jolts|wheels groan/i, 'world_cart'],
    [/horse (snorts|stamps|blows)/i, 'world_horse_snort'],
    [/begins to rumble|growl/i, 'world_wolf'],
    [/the rat goes flat|rat squeals|one sharp squeal/i, 'world_rat'],
    [/irons/i, 'arms_irons']
  ];

  // Flags that carry a sound when they turn on.
  var FLAG_CUES = {
    cartArrived: 'world_cart',
    lamp4Lit: 'world_lamp_lit',
    lamp8Out: 'world_lamp_out',
    nailedSeven: 'world_nail',
    nailedSix: 'world_nail',
    wolfSeen: 'world_wolf',
    lanternUp: 'world_thing',
    climbedOut: 'world_lid',
    noticePosted: 'edgar_paper',
    procWindow: 'proc_window'
  };

  var PAPER = { gateOrders: 1, notice: 1, manifest: 1, letter: 1, docket: 1, orders: 1, requisition: 1 };

  // ---------- Settings ----------

  // F.meta.sound: { music, sfx, amb }, each a volume from 0 to 1. Older saves kept true or
  // false; true becomes the default volume and false becomes 0.
  function settings() {
    var s = F.meta.sound = F.meta.sound || {};
    ['music', 'sfx', 'amb'].forEach(function (k) {
      if (s[k] === true || s[k] === undefined) s[k] = k === 'amb' && s.sfx === false ? 0 : DEFAULT_VOL[k];
      else if (s[k] === false) s[k] = 0;
    });
    return s;
  }
  S.on = function (kind) { return settings()[kind] > 0; };
  S.volume = function (kind) { return settings()[kind]; };
  S.setVolume = function (kind, v) {
    var s = settings();
    var was = s[kind] > 0;
    s[kind] = Math.max(0, Math.min(1, v));
    if (F.saveMeta) F.saveMeta();
    applyVolumes(was !== s[kind] > 0 ? kind : null);
  };
  // Kept for older callers: off, or back to the default volume.
  S.toggle = function (kind) {
    S.setVolume(kind, S.on(kind) ? 0 : DEFAULT_VOL[kind]);
    return S.on(kind);
  };
  function applyVolumes(switched) {
    if (!ctx) return;
    var s = settings();
    sfxBus.gain.setTargetAtTime(LEVEL.sfx * s.sfx, ctx.currentTime, 0.05);
    ambBus.gain.setTargetAtTime(LEVEL.amb * s.amb, ctx.currentTime, 0.05);
    if (amb.el) amb.el.volume = Math.min(1, LEVEL.amb * s.amb);
    if (current && s.music > 0) fadeTo(current, Math.min(1, LEVEL.music * s.music), 250);
    if (switched === 'music') updateMusic(true);
    if (switched === 'amb') updateAmbience(true);
  }

  // ---------- Audio context and loading ----------

  var ctx = null, sfxBus = null, ambBus = null;
  var buffers = {}, loading = {};

  function unlock() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    sfxBus = ctx.createGain(); sfxBus.gain.value = LEVEL.sfx * S.volume('sfx'); sfxBus.connect(ctx.destination);
    ambBus = ctx.createGain(); ambBus.gain.value = LEVEL.amb * S.volume('amb'); ambBus.connect(ctx.destination);
    // Load the short, common sounds now, so the first of each plays on time.
    ['ui_click', 'ui_gain', 'ui_ledger', 'ui_warning', 'ui_death', 'edgar_take', 'edgar_paper', 'edgar_kneel',
      'edgar_step_mud_1', 'edgar_step_mud_2', 'edgar_step_mud_3', 'edgar_step_mud_4',
      'edgar_step_wood_1', 'edgar_step_wood_2', 'edgar_step_wood_3', 'edgar_step_wood_4',
      'edgar_step_stone_1', 'edgar_step_stone_2', 'edgar_step_stone_3', 'edgar_step_stone_4',
      'arms_shot', 'proc_start', 'proc_step', 'proc_heart', 'voice_use'].forEach(load);
    updateMusic(true);
    updateAmbience(true);
  }
  ['pointerdown', 'keydown'].forEach(function (ev) { window.addEventListener(ev, unlock, true); });

  function load(name) {
    if (buffers[name] || loading[name] || !ctx) return loading[name];
    // A page opened from a file cannot fetch: use the <audio> element at once.
    if (location.protocol === 'file:') { buffers[name] = HTML; loading[name] = Promise.resolve(HTML); return loading[name]; }
    loading[name] = fetch(SFX_DIR + name + '.ogg')
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(function (data) { return new Promise(function (ok, bad) { ctx.decodeAudioData(data, ok, bad); }); })
      .then(function (b) { buffers[name] = b; return b; })
      // Where fetch is not allowed (a page opened from a file, or a strict host), the sound
      // plays through an <audio> element instead: HTML.
      .catch(function () { buffers[name] = HTML; return HTML; });
    return loading[name];
  }
  var HTML = { html: true };
  function htmlPlay(name, volume, loop, rate) {
    var a = new Audio(SFX_DIR + name + '.ogg');
    a.volume = Math.max(0, Math.min(1, volume));
    a.loop = !!loop;
    if (rate) { a.playbackRate = rate; a.preservesPitch = false; }
    var pr = a.play();
    if (pr && pr.catch) pr.catch(function () {});
    return a;
  }

  // ---------- Sound effects ----------

  // Play a sound effect. opts: { volume (0..1), rate (playback speed), delay (seconds) }.
  S.play = function (name, opts) {
    if (!ctx || !S.on('sfx') || !name) return;
    opts = opts || {};
    function go(b) {
      if (!b) return;
      if (b === HTML) {
        var v = (opts.volume === undefined ? 1 : opts.volume) * LEVEL.sfx * S.volume('sfx');
        if (opts.delay) setTimeout(function () { htmlPlay(name, v, false, opts.rate); }, opts.delay * 1000);
        else htmlPlay(name, v, false, opts.rate);
        return;
      }
      var src = ctx.createBufferSource();
      src.buffer = b;
      src.playbackRate.value = opts.rate || 1;
      var g = ctx.createGain();
      g.gain.value = opts.volume === undefined ? 1 : opts.volume;
      src.connect(g); g.connect(sfxBus);
      src.start(ctx.currentTime + (opts.delay || 0));
    }
    if (buffers[name] !== undefined) go(buffers[name]);
    else load(name).then(go);
  };

  // One of the numbered variants, at a slightly random pitch, so repeats do not sound alike.
  S.variant = function (base, n, opts) {
    opts = opts || {};
    opts.rate = (opts.rate || 1) * (0.94 + Math.random() * 0.12);
    S.play(base + '_' + (1 + Math.floor(Math.random() * n)), opts);
  };

  // A footstep for the place Edgar is in (js/actor.js calls this at each footfall).
  S.step = function () {
    var id = F.state && F.state.scene;
    S.variant('edgar_step_' + (SURFACE[id] || 'mud'), 4, { volume: 0.45 });
  };

  // ---------- Ambience: one loop per place ----------

  var amb = { name: null, src: null, gain: null };
  function updateAmbience(now) {
    if (!ctx) return;
    var want = S.on('amb') && F.state && !overlayTitle() ? ambienceFor(F.state.scene) : null;
    if (want === amb.name) return;
    var old = amb;
    if (old.gain) {
      old.gain.gain.setTargetAtTime(0, ctx.currentTime, now ? 0.2 : 0.6);
      setTimeout(function () { try { old.src.stop(); } catch (e) { /* already stopped */ } }, 3000);
    }
    amb = { name: want, src: null, gain: null };
    if (!want) return;
    var mine = amb;
    load(want).then(function (b) {
      if (!b || amb !== mine) return;
      if (b === HTML) {
        var el = htmlPlay(want, LEVEL.amb * S.volume('amb'), true);
        mine.el = el;
        mine.src = { stop: function () { el.pause(); } };
        mine.gain = { gain: { setTargetAtTime: function () { el.volume = 0; } } };
        return;
      }
      var src = ctx.createBufferSource();
      src.buffer = b; src.loop = true;
      var g = ctx.createGain();
      g.gain.value = 0;
      g.gain.setTargetAtTime(1, ctx.currentTime, 0.6);
      src.connect(g); g.connect(ambBus);
      src.start();
      mine.src = src; mine.gain = g;
    });
  }

  // ---------- Music: two players, crossfaded ----------

  var players = [], current = null, currentName = null;
  function player() {
    var a = new Audio();
    a.preload = 'auto';
    a.volume = 0;
    var p = { el: a, target: 0, timer: 0, name: null };
    // Loop by crossfading into a fresh start a little before the end.
    a.addEventListener('timeupdate', function () {
      if (p !== current || !a.duration || a.duration - a.currentTime > LOOP_XFADE) return;
      if (NO_LOOP[p.name]) return;   // a piece that plays once and ends in silence
      if (p.looping) return;
      p.looping = true;
      startPiece(p.name, true);
    });
    return p;
  }
  function fadeTo(p, vol, ms) {
    clearInterval(p.timer);
    var from = p.el.volume, t0 = performance.now();
    p.timer = setInterval(function () {
      var k = Math.min(1, (performance.now() - t0) / ms);
      p.el.volume = Math.max(0, Math.min(1, from + (vol - from) * k));
      if (k >= 1) {
        clearInterval(p.timer);
        if (vol === 0) { p.el.pause(); p.name = null; }
      }
    }, 50);
  }
  function startPiece(name, loopRestart) {
    if (!players.length) players = [player(), player()];
    var next = players[0] === current ? players[1] : players[0];
    if (current) fadeTo(current, 0, loopRestart ? LOOP_XFADE * 1000 : FADE_MS);
    current = null;
    currentName = name;
    if (!name) return;
    next.name = name;
    next.looping = false;
    if (next.el.getAttribute('src') !== MUSIC_DIR + name + '.ogg') next.el.src = MUSIC_DIR + name + '.ogg';
    next.el.currentTime = 0;
    next.el.volume = 0;
    var pr = next.el.play();
    if (pr && pr.catch) pr.catch(function () { /* not unlocked yet: the next update retries */ });
    fadeTo(next, Math.min(1, LEVEL.music * S.volume('music')), loopRestart ? LOOP_XFADE * 1000 : FADE_MS);
    current = next;
  }

  var titleOn = false;
  function overlayTitle() { return titleOn; }
  function wantedMusic() {
    if (!S.on('music')) return null;
    if (F.Procedure && F.Procedure.active) return PROCEDURE_MUSIC;
    var name = titleOn ? TITLE_MUSIC : shegraOn ? SHEGRA_MUSIC : (F.state && MUSIC_FOR[F.state.scene]);
    return name && MUSIC_READY[name] ? name : null;
  }
  function updateMusic(force) {
    if (!ctx) return;
    var want = wantedMusic();
    if (want === currentName && !force) return;
    if (want === currentName && current && !current.el.paused) return;
    startPiece(want, false);
  }

  // The title menu and the opening slides (js/menu.js) play the title piece. The title ends
  // when a place shows with no card and no slides over it (S.tick, from every F.render).
  S.title = function (on) { titleOn = !!on; updateMusic(); updateAmbience(); };
  var shegraCheck = 0;
  S.tick = function () {
    // After the render has placed the new layer: is Shegra (a figure keyed 'shegra') there?
    clearTimeout(shegraCheck);
    shegraCheck = setTimeout(function () {
      var el = document.querySelector('#stage [data-key="shegra"]');
      var sh = !!el && !el.hasAttribute('data-leaving');
      if (sh !== shegraOn) { shegraOn = sh; updateMusic(); }
    }, 50);
    if (!titleOn) return;
    var o = document.getElementById('overlay');
    if (o && o.classList.contains('hidden') && !document.getElementById('slides')) S.title(false);
  };
  // A new place (js/engine.js F.render), or the Procedure starting or ending.
  S.scene = function () { updateMusic(); updateAmbience(); };

  // ---------- Lines of narration ----------

  S.line = function (entry) {
    if (!entry || !entry.text || entry.who === 'Edgar') return;
    for (var i = 0; i < CUES.length; i++) {
      if (CUES[i][0].test(entry.text)) { S.play(CUES[i][1], { volume: 0.8 }); return; }
    }
  };

  // ---------- Hooks into the rest of the game ----------

  function wrap(obj, key, after) {
    var fn = obj && obj[key];
    if (typeof fn !== 'function') return;
    obj[key] = function () {
      var r = fn.apply(this, arguments);
      after.apply(this, [r].concat(Array.prototype.slice.call(arguments)));
      return r;
    };
  }

  // Flags that carry a sound, when they turn on.
  var flagFn = F.flag;
  F.flag = function (key, value) {
    if (arguments.length > 1 && value && FLAG_CUES[key] && F.state && !F.state.flags[key]) S.play(FLAG_CUES[key]);
    var r = arguments.length > 1 ? flagFn(key, value) : flagFn(key);
    if (key === 'pyreLit' || key === 'embers') updateAmbience();
    return r;
  };

  // Items: paper rustles, the rest is a cloth rustle; a soft tone with the message.
  var giveFn = F.give;
  F.give = function (id, quiet) {
    var had = F.state && F.has(id);
    var r = giveFn.apply(this, arguments);
    if (!quiet && !had && F.has(id)) {
      S.play(PAPER[id] ? 'edgar_paper' : 'edgar_take', { volume: 0.8 });
      S.play('ui_gain', { volume: 0.5, delay: 0.15 });
    }
    return r;
  };

  wrap(F, 'addLedger', function () { S.play('ui_ledger', { volume: 0.7 }); });

  // Deaths: a shot for the endings that are shots, then the death toll.
  wrap(F, 'showEnding', function (r, d) {
    var shot = d && /^Shot|Relieved|Discharged/.test(d.title || '');
    if (shot) S.play('arms_shot');
    S.play('ui_death', { delay: shot ? 1.2 : 0.3 });
  });

  if (F.Deaths) {
    var dareFn = F.Deaths.dare;
    F.Deaths.dare = function (key) {
      var first = !(F.state.flags['dare_' + key]);
      var r = dareFn.apply(this, arguments);
      if (first) S.play('ui_warning', { volume: 0.7 });
      return r;
    };
  }

  if (F.Actor) wrap(F.Actor, 'pose', function (r, name) { if (name === 'kneel') S.play('edgar_kneel', { volume: 0.7 }); });

  // Clicks on buttons (menus, dialogue choices, exits).
  document.addEventListener('click', function (e) {
    if (e.target && e.target.closest && e.target.closest('button')) S.play('ui_click', { volume: 0.6 });
  }, true);

  // ---------- The Procedure (js/procedure.js calls these) ----------

  var heart = { src: null, gain: null };
  S.procedure = function (event, data) {
    if (event === 'start') {
      if (data && data.voice) S.play('voice_use');
      S.play('proc_start', { delay: data && data.voice ? 1.0 : 0 });
      startHeart();
      updateMusic();
    } else if (event === 'step') {
      S.play('proc_step', { volume: 0.8 });
      if (heart.src) heart.src.playbackRate.value = Math.min(1.9, 1 + 0.15 * (data || 0));
    } else if (event === 'escape') {
      S.play('proc_escape');
    }
    if (event === 'end' || event === 'escape') { stopHeart(); setTimeout(updateMusic, 50); }
  };
  function startHeart() {
    if (!ctx || !S.on('sfx')) return;
    stopHeart();
    load('proc_heart').then(function (b) {
      if (!b || b === HTML || !(F.Procedure && F.Procedure.active)) return;
      var src = ctx.createBufferSource();
      src.buffer = b; src.loop = true;
      var g = ctx.createGain(); g.gain.value = 0.8;
      src.connect(g); g.connect(sfxBus);
      src.start();
      heart = { src: src, gain: g };
    });
  }
  function stopHeart() {
    if (heart.src) { try { heart.src.stop(); } catch (e) { /* stopped */ } }
    heart = { src: null, gain: null };
  }

  // For tests: what is playing.
  S.status = function () {
    return { unlocked: !!ctx, music: currentName, playing: !!(current && !current.el.paused), volume: current ? +current.el.volume.toFixed(2) : 0, time: current ? +current.el.currentTime.toFixed(1) : 0, ambience: amb.name, title: titleOn, settings: settings() };
  };
})();
