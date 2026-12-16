/* The Fort: engine.
   Holds the game state, draws the scene and the interface, routes clicks,
   and shows speech. Edgar himself (his sprite and his walking) lives in actor.js.
   Scenes register themselves with Fort.scene(); item text lives in defs.js. */
(function () {
  'use strict';

  var F = window.Fort = window.Fort || {};

  F.scenes = {};
  F.defs = { items: {}, facts: {}, orders: {} };
  F.endings = {};          // id -> title, registered by scene files
  // The number of endings: every one the scenes register in F.endings.
  F.endingsTotal = function () { return Object.keys(F.endings).length; };

  // The notebook's limit, in the manner of Layton's hint coins: blank pages.
  // Edgar starts with a few and finds the rest by looking at things.
  F.PAGES_START = 2;
  F.HINT_COSTS = [1, 1, 2];  // the third hint is the answer, so it costs more

  // The verb grid, in the SCUMM tradition. Walk to is the default verb.
  F.VERBS = [
    { id: 'walk', label: 'Walk to' },
    { id: 'look', label: 'Look at' },
    { id: 'take', label: 'Pick up' },
    { id: 'use', label: 'Use' },
    { id: 'talk', label: 'Talk to' },
    { id: 'voice', label: 'The voice' }
  ];
  var VERB_PHRASE = { walk: 'Walk to', look: 'Look at', take: 'Pick up', use: 'Use', talk: 'Talk to', voice: 'Use the voice on' };
  var TAB_LABELS = { items: 'Items', facts: 'Facts', orders: 'Orders' };
  var KIND_LABELS = { items: 'Item', facts: 'Fact', orders: 'Order' };

  // Colours for spoken lines over each speaker's head.
  var SPEAKER_COLOURS = { edgar: '#cfe6f2', shegra: '#8fd1ad' };
  var OTHER_COLOUR = '#f2cf8c';

  // Interface state. This is not saved: it resets when a snapshot is restored.
  F.ui = { verb: 'walk', held: null, tab: 'items', disabled: {}, busy: false, dialogue: null, talking: false };

  // Meta survives retries and restarts: endings found, Procedures seen, settings.
  F.meta = (function () {
    try {
      var m = JSON.parse(localStorage.getItem('fort-meta') || 'null');
      if (m) return m;
    } catch (e) { /* storage can be unavailable; that is fine */ }
    return { endings: {}, procSeen: {}, relaxed: false };
  })();
  F.saveMeta = function () {
    try { localStorage.setItem('fort-meta', JSON.stringify(F.meta)); } catch (e) { /* ignore */ }
  };

  var el = {};
  F.el = el;
  function $(id) { return document.getElementById(id); }

  // ---------- State ----------

  F.newState = function () {
    return {
      scene: 'gate',
      flags: {},
      inv: { items: [], facts: [], orders: [] },
      ledger: [],
      change: 0,          // how far the Shadow Lords' change has gone in Edgar
      edgar: { x: 120, y: 490, face: 'right' },
      hintTier: {},       // aim id -> hints revealed
      hintsUsed: 0,
      pages: F.PAGES_START,
      pagesFound: {},     // page id -> true
      log: []
    };
  };

  F.flag = function (key, value) {
    if (arguments.length > 1) F.state.flags[key] = value;
    return F.state.flags[key];
  };

  F.kindOf = function (id) {
    for (var k in F.defs) if (F.defs[k][id]) return k;
    return null;
  };
  F.def = function (id) {
    var k = F.kindOf(id);
    return k ? F.defs[k][id] : null;
  };
  F.has = function (id) {
    var inv = F.state.inv;
    return inv.items.indexOf(id) >= 0 || inv.facts.indexOf(id) >= 0 || inv.orders.indexOf(id) >= 0;
  };
  F.give = function (id, quiet) {
    var kind = F.kindOf(id);
    if (!kind || F.has(id)) return;
    F.state.inv[kind].push(id);
    if (!quiet) {
      F.say(KIND_LABELS[kind] + ' gained: ' + F.def(id).name, 'gain');
      F.ui.tab = kind;
    }
  };
  F.remove = function (id) {
    var inv = F.state.inv;
    ['items', 'facts', 'orders'].forEach(function (k) {
      var i = inv[k].indexOf(id);
      if (i >= 0) inv[k].splice(i, 1);
    });
    if (F.ui.held === id) F.ui.held = null;
  };

  // A value that may be a plain string or a function of the state.
  F.text = function (v) { return typeof v === 'function' ? v(F.state) : v; };
  F.pick = function (list) { return list[Math.floor(Math.random() * list.length)]; };

  F.snapshot = function () { return JSON.stringify(F.state); };
  F.restore = function (json) {
    if (F.resetView) F.resetView();
    F.state = JSON.parse(json);
    F.ui.held = null;
    F.ui.disabled = {};
    F.ui.busy = false;
    F.ui.dialogue = null;
    F.ui.verb = 'walk';
    clearSpeech();
    F.renderLog(true);
    F.render();
  };

  // ---------- The journal ----------
  // Entry kinds: 'action' (a header for what the player did), 'gain', 'sys',
  // narration (who is null), or a speaker's name.

  // onShow, if given, runs when the line appears on screen, not when it is queued.
  // Use it for changes to the scene that the line describes, such as a person leaving,
  // so nobody disappears while their lines are still playing.
  // A line goes into the journal when it appears on screen, not when it is queued, so the
  // journal never runs ahead of the captions. Toasts (gain, sys) and action headers have no
  // caption: they show at once, and go into the journal after the lines queued before them.
  F.say = function (text, who, onShow) {
    var entry = { text: text, who: who || null };
    if (entry.who === 'gain' || entry.who === 'sys') toast(entry.text, entry.who);
    if (entry.who !== 'gain' && entry.who !== 'sys' && entry.who !== 'action') {
      enqueueSpeech({ text: entry.text, who: entry.who, onShow: onShow, log: entry });
      return;
    }
    if (F.ui.talking || queue.length) queue.push({ logOnly: entry });
    else addLog(entry);
    if (onShow) onShow();
  };
  function addLog(entry) {
    F.state.log.push(entry);
    if (F.state.log.length > 300) F.state.log.shift();
    F.renderLog(false);
  }
  // Many lines at once: [['Edgar', 'Line.'], [null, 'Narration.', onShow]]
  F.lines = function (list) {
    list.forEach(function (l) { F.say(F.text(l[1]), l[0], l[2]); });
  };
  // A header in the journal, so the player can see what each block of text answers.
  F.beginAction = function (text) {
    var log = F.state.log;
    var lastEntry = log[log.length - 1];
    if (lastEntry && lastEntry.who === 'action' && lastEntry.text === text) return;
    F.say(text, 'action');
  };

  function logNode(entry) {
    var p = document.createElement('p');
    if (entry.who === 'action') {
      p.className = 'action';
      p.textContent = entry.text;
      return p;
    }
    if (entry.who === 'gain' || entry.who === 'sys') {
      p.className = entry.who;
      p.textContent = entry.text;
      return p;
    }
    if (entry.who) {
      var who = document.createElement('span');
      who.className = 'who ' + entry.who.toLowerCase().split(' ')[0];
      who.textContent = entry.who;
      p.appendChild(who);
      p.className = 'line';
    } else {
      p.className = 'narr';
    }
    p.appendChild(document.createTextNode(entry.text));
    return p;
  }

  F.renderLog = function (full) {
    var log = F.state.log;
    if (full) {
      el.log.innerHTML = '';
      log.forEach(function (e) { el.log.appendChild(logNode(e)); });
    } else if (log.length) {
      el.log.appendChild(logNode(log[log.length - 1]));
      while (el.log.children.length > 300) el.log.removeChild(el.log.firstChild);
    }
    el.log.scrollTop = el.log.scrollHeight;
    if (F.ui.dialogue) renderDialogueLog();
  };

  // ---------- Speech over heads, and the narrator's caption ----------
  // Lines play one at a time. A click on the stage skips to the next line.
  // During the Procedure, lines show at once, because the fort does not wait.

  var queue = [];
  var speechTimer = null;

  function lineTime(text) {
    return Math.max(1700, 1000 + text.length * 48) * (F.meta.relaxed ? 1.5 : 1);
  }

  function runOnShow(entry) {
    if (!entry.onShow) return;
    entry.onShow();
    F.render();
  }

  function enqueueSpeech(entry) {
    if (F.Procedure && F.Procedure.active) {
      queue.forEach(function (q) { if (q.logOnly) addLog(q.logOnly); });
      queue = [];
      showLine(entry);
      addLog(entry.log);
      runOnShow(entry);
      clearTimeout(speechTimer);
      speechTimer = setTimeout(hideLine, lineTime(entry.text));
      return;
    }
    queue.push(entry);
    if (!F.ui.talking) nextLine();
  }

  function nextLine() {
    clearTimeout(speechTimer);
    var entry = queue.shift();
    while (entry && entry.logOnly) { addLog(entry.logOnly); entry = queue.shift(); }
    if (!entry) {
      hideLine();
      if (F.ui.talking) {
        F.ui.talking = false;
        if (F.ui.dialogue) renderDialogue();
      }
      runQuiet();
      return;
    }
    F.ui.talking = true;
    if (F.ui.dialogue) renderDialogue();
    showLine(entry);
    addLog(entry.log);
    runOnShow(entry);
    speechTimer = setTimeout(nextLine, lineTime(entry.text));
  }
  F.skipLine = function () { if (F.ui.talking) nextLine(); };

  // Run something once every queued line has been shown, such as an end card.
  var quietCallbacks = [];
  function runQuiet() {
    var list = quietCallbacks;
    quietCallbacks = [];
    list.forEach(function (fn) { fn(); });
  }
  F.whenQuiet = function (fn) {
    if (!F.ui.talking && !queue.length) fn();
    else quietCallbacks.push(fn);
  };

  function clearSpeech() {
    queue = [];
    quietCallbacks = [];
    clearTimeout(speechTimer);
    F.ui.talking = false;
    hideLine();
  }
  F.clearSpeech = clearSpeech;

  function hideLine() {
    el.speech.innerHTML = '';
    el.caption.classList.add('hidden');
    if (F.Actor && F.Actor.speaking) F.Actor.speaking(false);
    F.speaker = null;
  }

  function showLine(entry) {
    hideLine();
    if (entry.who === 'Edgar') F.Actor.speaking(true);
    F.speaker = entry.who || null;   // js/npc.js moves a painted figure while this name speaks
    if (F.onLineShown) F.onLineShown(entry.who || null);   // js/npc.js: who turns to face whom
    if (F.Sound) F.Sound.line(entry);                      // js/sound.js: a line that carries a sound
    var anchor = entry.who ? F.anchorFor(entry.who) : null;
    if (!anchor) {
      el.caption.textContent = entry.who ? entry.who + ': ' + entry.text : entry.text;
      el.caption.classList.toggle('spoken', !!entry.who);
      el.caption.classList.remove('hidden');
      return;
    }
    var b = document.createElement('div');
    b.className = 'bubble';
    b.textContent = entry.text;
    b.style.color = SPEAKER_COLOURS[entry.who.toLowerCase()] || OTHER_COLOUR;
    b.style.left = (anchor.x / 960 * 100) + '%';
    b.style.top = (anchor.y / 540 * 100) + '%';
    el.speech.appendChild(b);
    keepInside(b);
  }

  // Measure the line after it is placed, and push it back inside the stage
  // if a speaker stands near an edge or near the top.
  function keepInside(b) {
    var margin = 8;
    var stage = el.speech.getBoundingClientRect();
    var r = b.getBoundingClientRect();
    var dx = 0;
    var dy = 0;
    if (r.left < stage.left + margin) dx = stage.left + margin - r.left;
    else if (r.right > stage.right - margin) dx = stage.right - margin - r.right;
    if (r.top < stage.top + margin) dy = stage.top + margin - r.top;
    else if (r.bottom > stage.bottom - margin) dy = stage.bottom - margin - r.bottom;
    b.style.transform = 'translate(calc(-50% + ' + dx.toFixed(1) + 'px), calc(-100% + ' + dy.toFixed(1) + 'px))';
  }

  // Where a speaker's head is, in scene units. Scenes answer for their own people.
  F.anchorFor = function (who) {
    if (who === 'Edgar') return F.Actor.headPosition();
    var sc = F.scenes[F.state.scene];
    return sc.speakerAnchor ? sc.speakerAnchor(who) : null;
  };

  // ---------- Blank pages ----------
  // A hotspot or an item can carry page: { id, text }, or a function that returns
  // one (or null when the page is not there yet). The first Look at finds it.

  F.findPage = function (page) {
    if (!page || F.state.pagesFound[page.id]) return;
    F.state.pagesFound[page.id] = true;
    F.state.pages += 1;
    F.say(page.text);
    F.say('Blank page found. Pages for the notebook: ' + F.state.pages, 'gain');
  };

  // Every page in the content, so the notebook can say how many are left to find.
  F.pageTotal = function () {
    var ids = {};
    Object.keys(F.scenes).forEach(function (sid) {
      var hs = F.scenes[sid].hs;
      Object.keys(hs).forEach(function (k) { if (hs[k].pageId) ids[hs[k].pageId] = true; });
    });
    Object.keys(F.defs.items).forEach(function (k) { if (F.defs.items[k].pageId) ids[F.defs.items[k].pageId] = true; });
    return Object.keys(ids).length;
  };
  F.pagesFoundCount = function () { return Object.keys(F.state.pagesFound).length; };

  // ---------- Endings that are not the Procedure ----------
  // d: { id, title, text }. snap: the state to return to. retry: the button label.
  // note: the line shown after the return. after: called after the return, for example to
  // open a choice menu again, because menus are not part of the saved state.
  F.showEnding = function (d, snap, retry, note, after) {
    F.meta.endings[d.id] = true;
    F.saveMeta();
    F.ui.busy = true;
    F.whenQuiet(function () {
      F.ui.busy = false;
      F.showOverlay({
        kind: 'death',
        title: d.title,
        body: F.text(d.text),
        footer: 'Endings found: ' + Object.keys(F.meta.endings).length + ' of ' + F.endingsTotal(),
        buttons: [
          { label: retry, fn: function () {
            F.hideOverlay();
            F.restore(snap);
            F.say(note || 'He has not signed anything yet. He can still pick a better name.', 'sys');
            if (after) after();
          } },
          { label: 'Start over', fn: function () { F.restart(F.state && F.state.beat); } }
        ]
      });
    });
  };

  // ---------- Notices ----------

  var toastTimer = null;
  function toast(text, kind) {
    el.toast.textContent = text;
    el.toast.className = kind;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.toast.className = 'hidden'; }, 2600);
  }

  // ---------- Dialogue ----------

  // options: [{ text, say?, show?(state), then() }]. 'say' is what Edgar actually says,
  // when it differs from the menu text (false for none). 'then' runs after Edgar's line.
  F.dialogue = function (head, options) {
    F.ui.dialogue = { head: head, options: options };
    renderDialogue();
  };
  F.endDialogue = function () {
    F.ui.dialogue = null;
    el.dialogue.classList.add('hidden');
    F.render();
  };

  function renderDialogueLog() {
    var box = el.dialogue.querySelector('.dlog');
    if (!box) return;
    box.innerHTML = '';
    F.state.log.slice(-10).forEach(function (e) { box.appendChild(logNode(e)); });
    box.scrollTop = box.scrollHeight;
  }

  function renderDialogue() {
    var d = F.ui.dialogue;
    if (!d) return;
    el.dialogue.innerHTML = '';
    var left = document.createElement('div');
    left.className = 'dlog';
    var right = document.createElement('div');
    right.className = 'choices';
    var head = document.createElement('div');
    head.className = 'head';
    head.textContent = d.head;
    right.appendChild(head);
    if (F.ui.talking) {
      var wait = document.createElement('div');
      wait.className = 'listening';
      wait.textContent = 'Listening. Click the scene to skip a line.';
      right.appendChild(wait);
    } else {
      d.options.forEach(function (o) {
        if (o.show && !o.show(F.state)) return;
        var b = document.createElement('button');
        b.type = 'button';
        b.textContent = F.text(o.text);
        b.addEventListener('click', function () {
          if (o.say !== false) F.say(F.text(o.say || o.text), 'Edgar');
          if (o.then) o.then(); else F.endDialogue();
          if (F.ui.dialogue === d) renderDialogue();
          F.render();
        });
        right.appendChild(b);
      });
    }
    el.dialogue.appendChild(left);
    el.dialogue.appendChild(right);
    el.dialogue.classList.remove('hidden');
    renderDialogueLog();
  }

  // ---------- Scenes ----------

  // def: { name, svg(state), hs: { id: handlers }, exits(state), onEnter(state),
  //        walk: { x1, x2, y1, y2, s1, s2 }, entry(fromScene), speakerAnchor(who) }
  // Hotspot handlers: name, at {x, y}, face, look, take, talk, use(heldId), voice.
  // Each handler may be a string or a function.
  F.scene = function (id, def) { F.scenes[id] = def; };

  F.go = function (id) {
    var from = F.state.scene;
    F.state.scene = id;
    var sc = F.scenes[id];
    var start = sc.entry ? sc.entry(from) : { x: 480, y: 490, face: 'right' };
    F.state.edgar = { x: start.x, y: start.y, face: start.face || 'right' };
    F.render();
    if (sc.onEnter) sc.onEnter(F.state);
    F.render();
  };

  function hsName(sc, id) {
    var h = sc.hs[id];
    return h ? F.text(h.name) : id;
  }

  function sentence(verb, name) {
    if (verb === 'use' && F.ui.held) return 'Use ' + F.def(F.ui.held).name + (name ? ' on ' + name : ' on');
    return VERB_PHRASE[verb] + (name ? ' ' + name : '');
  }
  function setSentence(name) { el.sentence.textContent = sentence(F.ui.verb, name); }

  // The voice works once a day, and the demo is one night (js/procedure.js sets voiceUsed).
  var VOICE_SPENT = 'The voice is spent. He has used it once already, and it will not answer again.';
  F.VOICE_SPENT = VOICE_SPENT;

  var DEFAULTS = {
    look: ['Edgar looks it over. Nothing changes for the better.'],
    take: ['He would rather not.', 'Not his, and for once someone is watching.', 'His pockets are full enough.'],
    talk: ['No answer. Fair enough.', 'He has had better talks with padlocks.'],
    use: ['Nothing happens. Edgar expected as much.', 'He tries. The fort declines.'],
    voice: ['Not worth the cost. Almost nothing is.']
  };

  function run(handler, arg) {
    if (handler === undefined || handler === null) return false;
    if (typeof handler === 'function') {
      var r = handler(arg);
      if (typeof r === 'string') { F.say(r); return true; }
      return r !== false;
    }
    F.say(handler);
    return true;
  }

  function perform(id, verb, held) {
    var sc = F.scenes[F.state.scene];
    var h = sc.hs[id];
    if (!h) return;
    if (verb === 'walk') return;
    if (verb === 'voice' && F.state.flags.voiceUsed) { F.say(VOICE_SPENT, 'sys'); return; }
    F.ui.held = held;
    F.beginAction(sentence(verb, hsName(sc, id)));
    // Edgar's pose for the action, if it has one.
    var poseFor = { look: 'look', take: 'pickup', use: 'use' };
    if (poseFor[verb]) F.Actor.react(poseFor[verb], 1200);
    var done;
    if (verb === 'use') {
      done = run(h.use, held);
      if (!done && held) {
        F.say('Edgar tries the ' + F.def(held).name.toLowerCase() + ' on the ' + hsName(sc, id).toLowerCase() + '. Neither one cooperates.');
        done = true;
      }
    } else {
      done = run(h[verb], F.state);
    }
    if (!done) F.say(F.pick(DEFAULTS[verb]));
    if (verb === 'look' && h.page) F.findPage(F.text(h.page));
    // After each action the verb returns to Walk to, as in the old SCUMM games.
    if (!F.Procedure.active) { F.ui.verb = 'walk'; F.ui.held = null; }
    F.render();
  }

  F.click = function (id, verbOverride) {
    if (F.ui.dialogue) return;
    if (F.Procedure && F.Procedure.active) { F.Procedure.click(verbOverride || F.ui.verb, id); F.render(); return; }
    if (F.ui.talking) { F.skipLine(); return; }
    if (F.ui.busy) return;
    var sc = F.scenes[F.state.scene];
    var h = sc.hs[id];
    if (!h) return;
    var verb = verbOverride || F.ui.verb;
    var held = F.ui.held;
    var at = F.text(h.at);
    if (at) {
      F.Actor.walkTo(at.x, at.y, function () { perform(id, verb, held); }, F.text(h.face));
    } else {
      perform(id, verb, held);
    }
  };

  // A click on open ground: skip a line, or walk there.
  F.clickFloor = function (x, y) {
    if (F.ui.dialogue || F.ui.busy) return;
    if (F.Procedure && F.Procedure.active) return;
    if (F.ui.talking) { F.skipLine(); return; }
    F.Actor.walkTo(x, y, null);
  };

  // ---------- Inventory ----------

  // Use the held item on Edgar himself (the mask, the oil): by clicking Edgar, or by a
  // second click on the held item.
  function useOnSelf(id) {
    var d = F.def(id);
    F.ui.held = null;
    F.ui.verb = 'walk';
    F.beginAction('Use ' + d.name + ' on himself');
    var r = d.useSelf ? d.useSelf(F.state) : null;
    if (typeof r === 'string') F.say(r);
    else if (!r) F.say('Edgar has no use for the ' + d.name.toLowerCase() + ' on himself.');
    F.render();
  }

  // Is the point (client pixels) on Edgar's figure? Only while he is on screen.
  function overEdgar(evt) {
    var e = document.getElementById('edgar');
    if (!e || e.getAttribute('display') === 'none' || e.style.display === 'none') return false;
    var r = e.getBoundingClientRect();
    if (!r.width) return false;
    // The box is padded by the frame; take the middle 70% of its width as Edgar.
    var padX = r.width * 0.15;
    return evt.clientX > r.left + padX && evt.clientX < r.right - padX && evt.clientY > r.top && evt.clientY < r.bottom;
  }
  function selfTarget(evt) {
    return F.ui.verb === 'use' && F.ui.held && !F.ui.dialogue && !F.ui.busy && !F.ui.talking &&
      !(F.Procedure && F.Procedure.active) && overEdgar(evt);
  }

  F.clickInventory = function (id) {
    if (F.ui.dialogue || F.ui.busy) return;
    var d = F.def(id);
    var v = F.ui.verb;
    if (v === 'use') {
      // A second click on the held item uses it on Edgar himself, if it can be (the mask,
      // the oil). Otherwise the second click puts it down again.
      if (F.ui.held === id && d.useSelf) { useOnSelf(id); return; }
      F.ui.held = F.ui.held === id ? null : id;
      F.render();
      return;
    }
    if (v === 'walk' || v === 'look') {
      F.beginAction('Look at ' + d.name);
      F.say(F.text(d.desc));
      if (d.page) F.findPage(F.text(d.page));
      if (d.onLook) d.onLook(F.state);   // reading something can teach Edgar a fact
    } else if (v === 'voice') {
      F.say('He does not turn the voice on his own gear.');
    } else if (v === 'talk') {
      F.say('He is not talking to his ' + d.name.toLowerCase() + '. Not tonight.');
    } else {
      F.say('Already in his pockets. One thing that went right.');
    }
    F.ui.verb = 'walk';
    F.render();
  };

  F.renderInventory = function () {
    el.tabs.innerHTML = '';
    Object.keys(TAB_LABELS).forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tab' + (F.ui.tab === k ? ' active' : '');
      b.textContent = TAB_LABELS[k] + ' ' + F.state.inv[k].length;
      b.addEventListener('click', function () { F.ui.tab = k; F.renderInventory(); });
      el.tabs.appendChild(b);
    });
    el.invlist.innerHTML = '';
    var list = F.state.inv[F.ui.tab];
    if (!list.length) {
      var li = document.createElement('li');
      li.className = 'empty';
      li.textContent = 'Nothing yet.';
      el.invlist.appendChild(li);
    }
    list.forEach(function (id) {
      var li = document.createElement('li');
      li.textContent = F.def(id).name;
      if (F.ui.held === id) li.className = 'held';
      li.addEventListener('click', function () { F.clickInventory(id); });
      li.addEventListener('mouseenter', function () {
        el.sentence.textContent = F.ui.verb === 'use' && !F.ui.held ? 'Use ' + F.def(id).name : sentence(F.ui.verb === 'walk' ? 'look' : F.ui.verb, F.def(id).name);
      });
      li.addEventListener('mouseleave', function () { setSentence(); });
      el.invlist.appendChild(li);
    });
  };

  // ---------- Verbs ----------

  F.setVerb = function (v) {
    if (F.ui.disabled[v]) return;
    // A spent voice cannot be chosen. The button says why.
    if (v === 'voice' && F.state && F.state.flags.voiceUsed) {
      F.beginAction('The voice');
      F.say(VOICE_SPENT, 'sys');
      F.render();
      return;
    }
    F.ui.verb = v;
    if (v !== 'use') F.ui.held = null;
    F.render();
  };

  F.renderVerbs = function () {
    el.verbs.innerHTML = '';
    F.VERBS.forEach(function (v) {
      var b = document.createElement('button');
      b.type = 'button';
      // During the Procedure's escape window, the Use button pulses (js/procedure.js).
      var cue = v.id === 'use' && F.state && F.state.flags.procWindow && F.ui.verb !== 'use';
      var spent = v.id === 'voice' && F.state && F.state.flags.voiceUsed;
      b.className = 'verb verb-' + v.id + (F.ui.verb === v.id ? ' active' : '') + (cue ? ' cue' : '') + (spent ? ' spent' : '');
      if (spent) b.title = 'Spent. The voice works once a day.';
      b.textContent = v.label;
      b.disabled = !!F.ui.disabled[v.id];
      b.addEventListener('click', function () { F.setVerb(v.id); });
      el.verbs.appendChild(b);
    });
  };

  // ---------- Overlay ----------

  // opts: { kind, title, sub, body (blank lines between paragraphs), entries, sections, footer, buttons }
  F.showOverlay = function (opts) {
    var card = document.createElement('div');
    card.className = 'card' + (opts.kind ? ' ' + opts.kind : '');
    function add(tag, cls, text) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      n.textContent = text;
      card.appendChild(n);
      return n;
    }
    if (opts.title) add('h1', null, opts.title);
    if (opts.sub) add('h2', null, opts.sub);
    (opts.body || '').split('\n\n').forEach(function (para) { if (para) add('p', null, para); });
    (opts.entries || []).forEach(function (t) { add('div', 'entry', t); });
    (opts.sections || []).forEach(function (s) {
      add('h3', null, s.head);
      if (s.items && s.items.length) {
        var ul = document.createElement('ul');
        s.items.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
        card.appendChild(ul);
      } else if (s.empty) {
        add('p', 'muted', s.empty);
      }
    });
    // Sliders: [{ label, value (0..100), input(v) }]. input runs while the slider moves.
    (opts.sliders || []).forEach(function (sd) {
      var lab = document.createElement('label');
      lab.className = 'slider';
      var name = document.createElement('span');
      name.className = 'slider-name';
      name.textContent = sd.label;
      var r = document.createElement('input');
      r.type = 'range'; r.min = '0'; r.max = '100'; r.step = '5';
      r.value = String(sd.value);
      var num = document.createElement('span');
      num.className = 'slider-value';
      num.textContent = sd.value + '%';
      r.addEventListener('input', function () { num.textContent = r.value + '%'; sd.input(Number(r.value)); });
      if (sd.change) r.addEventListener('change', function () { sd.change(Number(r.value)); });
      lab.appendChild(name); lab.appendChild(r); lab.appendChild(num);
      card.appendChild(lab);
    });
    if (opts.footer) add('div', 'footer', opts.footer);
    var row = document.createElement('div');
    row.className = 'buttons';
    (opts.buttons || []).forEach(function (bd) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = bd.label;
      b.disabled = !!bd.disabled;
      b.addEventListener('click', bd.fn);
      row.appendChild(b);
    });
    card.appendChild(row);
    el.overlay.innerHTML = '';
    el.overlay.appendChild(card);
    el.overlay.classList.remove('hidden');
  };
  F.hideOverlay = function () { el.overlay.classList.add('hidden'); el.overlay.innerHTML = ''; };

  // ---------- Ledger ----------

  // opts.unidentified: the entry does not describe Edgar (no name, no patch), so the run is
  // not marked. Beat 3 sends only marked runs round the wall (js/scenes/beat3.js).
  F.addLedger = function (entry, opts) {
    F.state.ledger.push(entry);
    if (!(opts && opts.unidentified)) F.flag('marked', true);
    F.say('A new entry has been written in the fort\'s ledger.', 'sys');
    el.ledgerBtn.classList.remove('pulse');
    void el.ledgerBtn.offsetWidth; // restart the animation
    el.ledgerBtn.classList.add('pulse');
  };

  function showLedger() {
    if (F.Procedure && F.Procedure.active) return;
    var entries = F.state.ledger;
    F.showOverlay({
      kind: 'ledger',
      title: 'The fort\'s ledger',
      sub: 'Entries that concern him, under any name',
      body: entries.length ? '' : 'No entry under any of his names. Yet.',
      entries: entries,
      buttons: [{ label: 'Close', fn: F.hideOverlay }]
    });
  }

  // ---------- Notebook: aim, what he has done, and hints ----------
  // Content comes from notebook.js: Fort.notebook = { aim(state), done(state) }.

  function showNotebook() {
    if (F.Procedure && F.Procedure.active) return;
    if (!F.notebook) return;
    var aim = F.notebook.aim(F.state);
    var revealed = aim ? (F.state.hintTier[aim.id] || 0) : 0;
    var hints = aim ? aim.hints.slice(0, revealed) : [];
    var buttons = [];
    if (aim && revealed < aim.hints.length) {
      var cost = F.HINT_COSTS[revealed] || 1;
      var afford = F.state.pages >= cost;
      buttons.push({
        label: afford
          ? 'Think it through: hint ' + (revealed + 1) + ' of ' + aim.hints.length + ' (' + cost + (cost === 1 ? ' page)' : ' pages)')
          : 'Not enough pages (hint ' + (revealed + 1) + ' needs ' + cost + ')',
        disabled: !afford,
        fn: function () {
          F.state.pages -= cost;
          F.state.hintTier[aim.id] = revealed + 1;
          F.state.hintsUsed += 1;
          showNotebook();
        }
      });
    }
    buttons.push({ label: 'Close', fn: F.hideOverlay });
    F.showOverlay({
      kind: 'notebook',
      title: 'Edgar\'s notebook',
      sub: 'Blank pages left: ' + F.state.pages + '. Each hint fills some of them.',
      sections: [
        { head: 'Now', items: aim ? [aim.text] : [], empty: 'Nothing. For once.' },
        { head: 'His reasoning', items: hints, empty: 'He hasn\'t stopped to think it through yet.' },
        { head: 'Done so far', items: F.notebook.done(F.state), empty: 'Nothing yet, unless walking up a road counts.' }
      ],
      footer: 'Pages found: ' + F.pagesFoundCount() + ' of ' + F.pageTotal() + ' hidden in this build. Hints used: ' + F.state.hintsUsed + '. Blank pages turn up wherever a careful man looks.',
      buttons: buttons
    });
  }

  // ---------- Vision and stun, used by the Procedure ----------

  F.setVision = function (pct) {
    el.vision.style.setProperty('--vision', (pct === null || pct === undefined ? 140 : pct) + '%');
  };
  F.setStun = function (on) { el.stage.classList.toggle('stunned', !!on); };

  // ---------- Drawing ----------

  function svgPoint(svg, evt) {
    var pt = svg.createSVGPoint();
    pt.x = evt.clientX;
    pt.y = evt.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  }

  var lastMarkup = null;
  var lastScene = null;

  // Forget what is on screen, so the next render draws the scene as new: no arrivals or
  // departures are animated, and the view fades in. Used after a restart or a restore.
  F.resetView = function () { lastScene = null; lastMarkup = null; };

  F.render = function () {
    if (!F.state) return;
    var sc = F.scenes[F.state.scene];
    var sceneChanged = lastScene !== F.state.scene;
    // The background and foreground are image files, set only when the scene changes.
    if (sceneChanged) {
      el.bg.setAttribute('src', sc.bg || '');
      if (sc.fg) el.fg.setAttribute('src', sc.fg); else el.fg.removeAttribute('src');
      // A scene can show its art mirrored, so its geography matches the screen next to it.
      el.bg.style.transform = el.fg.style.transform = sc.flip ? 'scaleX(-1)' : '';
      // A closing picture can ask for the narrator's caption at the bottom, off the faces.
      el.caption.classList.toggle('low', !!sc.captionLow);
      lastScene = F.state.scene;
      if (F.Sound) F.Sound.scene();
    }
    if (F.Sound) F.Sound.tick();
    // The scene layer is redrawn only when what it shows has changed, so sprites
    // do not reload on every click.
    // js/layers.js draws the new layer over the old one and animates who arrives or leaves.
    var markup = sc.svg(F.state);
    if (markup !== lastMarkup || sceneChanged) {
      var svg = F.Layers.swap(el.scene, markup, sceneChanged);
      lastMarkup = markup;
      bindScene(sc, svg);
    }
    finishRender(sc);
  };

  function bindScene(sc, svg) {
    svg.addEventListener('click', function (evt) {
      if (evt.target.closest('[data-hs]')) return;
      if (selfTarget(evt)) { useOnSelf(F.ui.held); return; }
      var p = svgPoint(svg, evt);
      F.clickFloor(p.x, p.y);
    });
    // With an item held, pointing at Edgar offers to use it on him.
    var onEdgar = false;
    svg.addEventListener('mousemove', function (evt) {
      if (evt.target.closest('[data-hs]')) { onEdgar = false; return; }
      var now = !!selfTarget(evt);
      if (now !== onEdgar) { onEdgar = now; setSentence(now ? 'Edgar' : undefined); }
    });
    var nodes = svg.querySelectorAll('[data-hs]');
    Array.prototype.forEach.call(nodes, function (n) {
      var id = n.getAttribute('data-hs');
      n.classList.add('hs');
      n.addEventListener('mouseenter', function () { setSentence(hsName(sc, id)); });
      n.addEventListener('mouseleave', function () { setSentence(); });
      n.addEventListener('click', function () { F.click(id); });
      n.addEventListener('contextmenu', function (evt) { evt.preventDefault(); F.click(id, 'look'); });
    });
  }

  function finishRender(sc) {
    setSentence();

    el.exits.innerHTML = '';
    var exits = sc.exits ? sc.exits(F.state) : [];
    exits.forEach(function (x) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'exit ' + x.side + (x.upper ? ' upper' : '') + (x.top ? ' top' : '');
      b.textContent = x.side === 'left' ? '‹ ' + x.label : x.label + ' ›';
      b.addEventListener('click', function () {
        if (F.ui.dialogue || F.ui.busy) return;
        if (F.ui.talking) { F.skipLine(); return; }
        // Edgar walks to the exit's own point if it has one, or to the edge of the ground.
        var w = sc.walk;
        var to = x.walk || { x: x.side === 'left' ? w.x1 : w.x2, y: F.state.edgar.y };
        F.Actor.walkTo(to.x, to.y, function () {
          var blocked = x.blocked ? x.blocked(F.state) : null;
          F.beginAction('Walk to ' + x.label);
          // blocked: a line to say, or true when the exit has already handled it (a dare).
          if (blocked === true) { F.render(); return; }
          if (blocked) { F.say(blocked); F.render(); return; }
          // run: an exit that starts something other than a plain change of scene (a new beat).
          if (x.run) { x.run(); return; }
          F.go(x.to);
        });
      });
      el.exits.appendChild(b);
    });

    F.renderVerbs();
    F.renderInventory();
    F.Actor.place();
    el.ledgerBtn.classList.toggle('has-entries', F.state.ledger.length > 0);
  };

  // ---------- Boot ----------

  F.init = function () {
    ['stage', 'bg', 'fg', 'scene', 'actors', 'vision', 'speech', 'caption', 'toast', 'exits', 'overlay',
      'sentence', 'verbs', 'log', 'tabs', 'invlist', 'dialogue'].forEach(function (id) { el[id] = $(id); });
    el.ledgerBtn = $('ledger-btn');
    el.ledgerBtn.addEventListener('click', showLedger);
    $('notebook-btn').addEventListener('click', showNotebook);
    // A click on a line of speech or the caption also skips it.
    el.speech.addEventListener('click', F.skipLine);
    el.caption.addEventListener('click', F.skipLine);
    // While a line is on screen, a click anywhere on the stage skips it: on the floor, on a
    // person, on an exit, in a cutscene or out of one. Not on a menu or an end card, and not
    // on a hotspot during a Procedure, where a click can be the escape.
    el.stage.addEventListener('click', function (evt) {
      if (!F.ui.talking || F.ui.dialogue) return;
      if (evt.target.closest('#overlay')) return;
      if (F.Procedure && F.Procedure.active && evt.target.closest('[data-hs]')) return;
      evt.stopPropagation();
      evt.preventDefault();
      F.skipLine();
    }, true);
    var relaxed = $('relaxed');
    relaxed.checked = !!F.meta.relaxed;
    relaxed.addEventListener('change', function () { F.meta.relaxed = relaxed.checked; F.saveMeta(); });
    F.Actor.init(el.actors);
  };

  // ---------- Shared art helpers ----------

  // ---------- Lamplight ----------

  // How warm the light is at a point on the ground, from 0 (moonlight) to WARM_MAX.
  // Each scene can list its lamps' pools of light: { x, y, r } on the ground.
  // Distances towards and away from the camera count double, because the ground is foreshortened.
  var WARM_MAX = 0.75;
  F.warmth = function (x, y) {
    if (!F.state) return 0;
    var sc = F.scenes[F.state.scene];
    var lights = sc && sc.lights ? sc.lights(F.state) : [];
    var best = 0;
    lights.forEach(function (l) {
      var dx = x - l.x, dy = (y - l.y) * 2;
      var t = 1 - Math.sqrt(dx * dx + dy * dy) / l.r;
      if (t > best) best = t;
    });
    return WARM_MAX * Math.pow(best, 0.8);
  };
  // Shegra is a giant: about eight feet tall. Edgar is about six feet three (156 scene units
  // at scale 1), so she stands 1.28 times his height (96 in / 75 in) wherever she appears. Her painted
  // figure is 192 units tall at scale 1. Give this Edgar's scale at the y where she stands.
  F.SHEGRA_TALL = 1.28;
  F.shegraScale = function (edgarScale) { return F.SHEGRA_TALL * 156 / F.PAINTED.shegra.h * edgarScale; };

  // The warm copy of a figure is the same picture through the lamplight filter (#warmlight in
  // index.html), so there are no separate warm files.
  F.warmSrc = function (src) { return src; };
  F.WARM = ' filter="url(#warmlight)"';

  F.art = {
    // A sprite from assets/sprites, placed by its base point (bottom centre).
    // opts: { hs, scale, flip, opacity, cls }
    // A painted figure (js/npc_art.js) is used in place of the vector sprite of the same name.
    // opts.who: the speaker name, so the figure moves while that person speaks (js/npc.js).
    // opts.shadow: false for a figure that does not stand on the ground.
    // opts.depth: the y used to sort it against Edgar (default: y, its base point).
    // opts.key, opts.enter, opts.exit: see js/layers.js, for figures that arrive or leave.
    sprite: function (name, x, y, opts) {
      var o = opts || {};
      // opts.attrs: more attributes for the figure's group, as a string (a clip-path, say).
      var extra = F.art.layerAttrs(o, y) + (o.attrs || '');
      var p = F.PAINTED && F.PAINTED[name];
      if (p) {
        var ps = o.scale || 1;
        var pg = '<g' + extra + (o.hs ? ' data-hs="' + o.hs + '"' : '') + (o.cls ? ' class="' + o.cls + '"' : '') +
          (o.opacity !== undefined ? ' opacity="' + o.opacity + '"' : '') +
          ' transform="translate(' + x + ' ' + y + ') scale(' + (o.flip ? -ps : ps) + ' ' + ps + ')">';
        if (o.shadow !== false) pg += '<ellipse cx="0" cy="0" rx="' + (p.w * 0.42).toFixed(1) + '" ry="5.5" fill="#000" opacity="0.4"/>';
        // Near a lamp, a warm copy of the figure (tools/make_warm.py) is blended over it.
        var warmth = o.warmth !== undefined ? o.warmth : F.warmth(x, y);
        // data-x and data-flip let js/npc.js turn the figure towards whoever speaks.
        // A figure seen from the back (opts.noTurn) keeps its facing.
        pg += '<g data-standing="1"' + (o.who ? ' data-who="' + o.who + '" data-x="' + x + '" data-flip="' + (o.flip ? -1 : 1) + '"' : '') +
          (o.noTurn ? ' data-noturn="1"' : '') + (p.still ? ' data-still="1"' : '') + '>';
        pg += '<g data-frame="idle">' + F.art.figureImage(p, warmth) + '</g>';
        // A second frame for speaking, if the figure has one. js/npc.js shows it while the figure speaks.
        if (p.talk) pg += '<g data-frame="talk" display="none">' + F.art.figureImage(p.talk, warmth) + '</g>';
        pg += '</g>';
        // Walk frames (js/npc_walk.js), hidden until js/layers.js walks the figure somewhere.
        if (p.walk) {
          pg += '<g data-cycle="' + p.walk.cycle + '" display="none">' + p.walk.frames.map(function (fr) {
            return '<g display="none">' + F.art.figureImage(fr, warmth) + '</g>';
          }).join('') + '</g>';
        }
        return pg + '</g>';
      }
      var size = F.SPRITES[name];
      var s = o.scale || 1;
      var g = '<g' + extra + (o.hs ? ' data-hs="' + o.hs + '"' : '') + (o.cls ? ' class="' + o.cls + '"' : '') +
        (o.opacity !== undefined ? ' opacity="' + o.opacity + '"' : '') +
        ' transform="translate(' + x + ' ' + y + ') scale(' + (o.flip ? -s : s) + ' ' + s + ')">';
      g += '<image href="assets/sprites/' + name + '.svg" x="' + (-size.w / 2) + '" y="' + (-size.h) + '" width="' + size.w + '" height="' + size.h + '"/>';
      return g + '</g>';
    },
    // One frame of a painted figure, with its warm copy on top when it stands in lamplight.
    // A frame with a cell (walk frames, tools/pack_walks.py) shows one cell of a strip image.
    figureImage: function (f, warmth) {
      var pos = ' x="' + (-f.w * f.ax).toFixed(1) + '" y="' + (-f.h) + '" width="' + f.w + '" height="' + f.h + '"';
      function img(src, op, warm) {
        var o = op === undefined ? '' : ' opacity="' + op + '"';
        var w = warm ? F.WARM : '';
        if (!f.cell) return '<image href="' + src + '"' + pos + o + w + '/>';
        return '<svg' + pos + ' viewBox="' + f.cell[0] + ' 0 ' + f.cell[1] + ' ' + f.cell[2] + '" preserveAspectRatio="none" overflow="hidden"' + o + '>' +
          '<image href="' + src + '" x="0" y="0" width="' + f.strip[0] + '" height="' + f.strip[1] + '"' + w + '/></svg>';
      }
      var out = img(f.src);
      if (warmth > 0.02) out += img(f.src, warmth.toFixed(2), true);
      return out;
    },
    // Attributes for depth sorting and for arrivals and departures. A sprite that cannot
    // be clicked lets clicks through to what is behind it.
    layerAttrs: function (o, y) {
      var a = ' data-depth="' + (o.depth !== undefined ? o.depth : y) + '"';
      if (o.key) a += ' data-key="' + o.key + '"';
      if (o.enter) a += ' data-enter="' + o.enter + '"';
      if (o.exit) a += ' data-exit="' + o.exit + '"';
      // A different arrival or departure when the figure turns into, or out of, another
      // keyed figure in the same change (a digger leaving the cart for the fence, say).
      // opts.from: { key, enter }, opts.to: { key, exit }.
      if (o.from) a += ' data-enter-from="' + o.from.key + '" data-enter-alt="' + o.from.enter + '"';
      if (o.to) a += ' data-exit-to="' + o.to.key + '" data-exit-alt="' + o.to.exit + '"';
      if (!o.hs) a += ' pointer-events="none"';
      return a;
    },
    // An invisible clickable area for something drawn in the background.
    area: function (hs, d) { return '<path data-hs="' + hs + '" d="' + d + '" fill="transparent"/>'; },
    rect: function (hs, x, y, w, h) { return '<rect data-hs="' + hs + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="transparent"/>'; },
    // The start of every scene layer: a transparent floor that takes walk clicks.
    open: function () {
      return '<svg viewBox="0 0 960 540" xmlns="http://www.w3.org/2000/svg"><defs>' + F.art.defs() + '</defs>' +
        '<rect class="floor" width="960" height="540" fill="transparent"/>';
    },
    // Shared gradient definitions. Every scene includes this in its <defs>.
    defs: function () {
      return '<radialGradient id="lampglow"><stop offset="0" stop-color="#f2c46b" stop-opacity="0.55"/><stop offset="1" stop-color="#f2c46b" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="moonglow"><stop offset="0" stop-color="#e8e6dc" stop-opacity="0.35"/><stop offset="1" stop-color="#e8e6dc" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1f2b"/><stop offset="1" stop-color="#3b4150"/></linearGradient>';
    }
  };
})();
