/* The Fort: the title menu, the opening slides, saving, and the list of endings.

   The title menu: New game (the opening slides, then Beat 1), Continue (the saved game),
   the skips to later beats once they are reached, Endings, How to play, Sound, Credits, and Erase
   save data (once there is something to erase).
   Saving: one slot in the browser's storage (localStorage). The Save button in the top bar
   saves at any quiet moment. It refuses in the middle of lines, a menu or the Procedure,
   because none of those can be restored half way.
   Endings: every ending in the game, by beat. Found ones show their titles. Missed ones show
   a hint (js/endings.js). */
(function () {
  'use strict';

  var F = window.Fort;
  var M = F.Menu = {};
  // Beat 3C (round the wall) is beat 4 inside the game.
  F.beatLabel = function (b) { return b === 4 ? '3C' : b === 5 ? '3B' : String(b || 1); };
  var SAVE_KEY = 'fort-save';
  var loaded = false;

  // ---------- Saving ----------

  function readSave() {
    try { return JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { return null; }
  }

  M.canSave = function () {
    var o = document.getElementById('overlay');
    return !!F.state && !F.ui.busy && !F.ui.dialogue && !F.ui.talking && !(F.Procedure && F.Procedure.active) &&
      !(o && !o.classList.contains('hidden')) && !document.getElementById('slides');
  };

  M.save = function () {
    if (!M.canSave()) { F.say('Not now. Finish what is happening first.', 'sys'); return false; }
    var sc = F.scenes[F.state.scene];
    var data = { v: 1, at: Date.now(), beat: F.state.beat || 1, place: sc ? F.text(sc.name) : '', state: F.snapshot() };
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch (e) {
      F.say('The game could not be saved in this browser.', 'sys');
      return false;
    }
    F.say('Saved.', 'sys');
    return true;
  };

  M.load = function () {
    var data = readSave();
    if (!data) return false;
    F.hideOverlay();
    F.restore(data.state);
    F.say('Loaded the saved game.', 'sys');
    return true;
  };

  function saveLabel(data) {
    var d = new Date(data.at);
    var when = d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + ', ' +
      d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    return 'Continue: Beat ' + F.beatLabel(data.beat) + (data.place ? ', ' + data.place : '') + ' (' + when + ')';
  }

  // ---------- The list of endings ----------

  var BEATS = { 1: 'Beat 1: The Gate', 2: 'Beat 2: The Burial Ground', 3: 'Beat 3: The Examination', 5: 'Beat 3B: The gate by day', 4: 'Beat 3C: Round the wall' };

  // Found endings show their titles. Missed ones show a row of dashes and a Hint button,
  // so the player sees a hint only when they ask for it.
  M.endings = function (back) {
    var info = F.ENDING_INFO || {};
    var found = F.meta.endings || {};
    var ids = Object.keys(info).filter(function (id) { return F.endings[id]; });
    Object.keys(F.endings).forEach(function (id) { if (ids.indexOf(id) < 0) ids.push(id); });
    var count = ids.filter(function (id) { return found[id]; }).length;
    F.showOverlay({
      kind: 'endings',
      title: 'Endings',
      sub: count + ' of ' + F.endingsTotal() + ' found',
      buttons: [{ label: back ? 'Back' : 'Close', fn: function () { if (back) back(); else F.hideOverlay(); } }]
    });
    var card = document.querySelector('#overlay .card');
    var row = card.querySelector('.buttons');
    [1, 2, 3, 5, 4].forEach(function (b) {   // 5 is Beat 3B, shown before 3C
      var mine = ids.filter(function (id) { return (info[id] ? info[id].beat : 1) === b; });
      var h = document.createElement('h3');
      h.textContent = BEATS[b] + ' (' + mine.filter(function (id) { return found[id]; }).length + ' of ' + mine.length + ')';
      card.insertBefore(h, row);
      var ul = document.createElement('ul');
      ul.className = 'end-list';
      mine.forEach(function (id) {
        var li = document.createElement('li');
        if (found[id]) {
          li.className = 'found';
          li.textContent = F.endings[id];
        } else {
          li.className = 'missed';
          var dash = document.createElement('span');
          dash.textContent = '? ? ?';
          li.appendChild(dash);
          var hb = document.createElement('button');
          hb.type = 'button';
          hb.className = 'hint-btn';
          hb.textContent = 'Hint';
          hb.addEventListener('click', function () {
            var t = document.createElement('span');
            t.className = 'hint';
            t.textContent = info[id] ? info[id].hint : 'Keep looking.';
            li.replaceChild(t, hb);
          });
          li.appendChild(hb);
        }
        ul.appendChild(li);
      });
      card.insertBefore(ul, row);
    });
  };

  // ---------- How to play ----------

  function howToPlay(back) {
    F.showOverlay({
      title: 'How to play',
      body: 'Click the ground to walk. Pick a verb, then click the scene. Right-click anything for a quick Look at.\n\nTo use an item, fact, or order, pick Use, click it in your inventory, then click a target. Click the same item twice to use it on Edgar himself. Click anywhere to skip a line.\n\nHis notebook tracks his current aim for free. Hints cost blank pages. He starts with two; look closely to find more.\n\nThe voice works only once in an entire playthrough. After that, it is spent. Pick your moment.\n\nSave during any quiet moment with the Save button. The Menu button (or Esc) opens the endings list, hints for missed endings, and the return to title.',
      buttons: [{ label: 'Back', fn: back || M.title }]
    });
  }

  // ---------- The title ----------

  M.title = function () {
    if (F.Sound) F.Sound.title(true);
    var save = readSave();
    var buttons = [{ label: 'New game', fn: function () { F.hideOverlay(); M.intro(beginBeat1); } }];
    if (save) buttons.push({ label: saveLabel(save), fn: M.load });
    if (F.meta.beat1Done) buttons.push({ label: 'Skip to Beat 2', fn: function () { F.hideOverlay(); F.startBeat2(null); } });
    if (F.meta.beat2Done) buttons.push({ label: 'Skip to Beat 3', fn: function () { F.hideOverlay(); F.startBeat3(null); } });
    if (F.meta.reached3B) buttons.push({ label: 'Skip to Beat 3B', fn: function () { F.hideOverlay(); F.startBeat3B(null); } });
    if (F.meta.reached3C) buttons.push({ label: 'Skip to Beat 3C', fn: function () { F.hideOverlay(); F.startBeat3C(null, 'lamp'); } });
    buttons.push({ label: 'Endings', fn: function () { M.endings(M.title); } });
    buttons.push({ label: 'How to play', fn: function () { howToPlay(M.title); } });
    buttons.push({ label: 'Sound', fn: function () { M.sound(M.title); } });
    buttons.push({ label: 'Credits', fn: function () { M.credits(M.title); } });
    if (save || hasProgress()) buttons.push({ label: 'Erase save data', fn: function () { M.erase(M.title); } });
    F.showOverlay({
      kind: 'title',
      title: 'The Fort',
      sub: 'A demo set in the world of The Wolfkin\'s Daughter',
      footer: 'This build contains Beat 1: The Gate, Beat 2: The Burial Ground, the first part of Beat 3: The Examination, Beat 3B: The gate by day, and Beat 3C: Round the wall.',
      buttons: buttons
    });
    // Every picture loads before the game starts, so nothing appears half drawn later.
    var btns = document.querySelectorAll('#overlay .buttons button');
    if (loaded || !btns.length) return;
    var first = btns[0];
    Array.prototype.forEach.call(btns, function (b) { b.disabled = true; });
    first.textContent = 'Loading pictures…';
    F.Layers.preload(function (done, total) {
      first.textContent = 'Loading pictures: ' + done + ' of ' + total;
    }, function () {
      loaded = true;
      Array.prototype.forEach.call(btns, function (b) { b.disabled = false; });
      first.textContent = 'New game';
    });
  };

  function beginBeat1() {
    F.restart(1, true);
    F.lines([
      [null, 'Amber lights bleed through the treeline. Edgar walks up the road in a dead man\'s coat and a dead man\'s mask, trying to wear both like he earned them.']
    ]);
  }

  // ---------- The opening slides ----------

  // Plays Fort.INTRO over the stage, then calls done. Click, Space, Enter or the right arrow
  // moves on; Skip or Escape ends it at once.
  M.intro = function (done) {
    var slides = F.INTRO || [];
    var stage = document.getElementById('stage');
    var box = document.createElement('div');
    box.id = 'slides';
    box.innerHTML = '<div class="slide-pic"></div><div class="slide-band"><p class="slide-text"></p>' +
      '<div class="slide-foot"><span class="slide-count"></span><span class="slide-more">Click to continue</span></div></div>' +
      '<button type="button" class="topbtn slide-skip">Skip</button>';
    stage.appendChild(box);
    var pic = box.querySelector('.slide-pic');
    var text = box.querySelector('.slide-text');
    var count = box.querySelector('.slide-count');
    var i = -1;
    var finished = false;

    function finish() {
      if (finished) return;
      finished = true;
      document.removeEventListener('keydown', onKey, true);
      box.classList.add('out');
      setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); done(); }, 400);
    }
    function show(n) {
      var s = slides[n];
      box.classList.add('turning');
      setTimeout(function () {
        pic.innerHTML = '';
        var img = new Image();
        img.alt = s.label;
        img.onerror = function () {
          // No art yet: a dark stand-in panel that says what the picture will show.
          pic.innerHTML = '<div class="slide-standin"><span>' + s.label.replace(/[<&]/g, '') + '</span></div>';
        };
        if (s.ready) { img.src = s.art; pic.appendChild(img); } else img.onerror();
        text.textContent = s.text;
        count.textContent = (n + 1) + ' of ' + slides.length;
        box.classList.remove('turning');
      }, i < 1 ? 0 : 260);
    }
    function next() {
      i += 1;
      if (i >= slides.length) { finish(); return; }
      show(i);
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); finish(); }
      else if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); next(); }
    }
    box.addEventListener('click', function (e) {
      if (e.target.classList.contains('slide-skip')) { finish(); return; }
      next();
    });
    document.addEventListener('keydown', onKey, true);
    if (!slides.length) { finish(); return; }
    next();
  };

  // ---------- The game menu ----------

  // Opened with the Menu button or the Escape key, at any time in play. Saving needs a quiet
  // moment; quitting to the title does not.
  function quiet() { return M.canSave(); }

  // fromMenu: true when a page of the menu (Endings, How to play) goes back to it.
  M.pause = function (fromMenu) {
    if (document.getElementById('slides') || !F.state) return;
    var o = document.getElementById('overlay');
    // Another card (the title, an ending, the notebook) has its own buttons: leave it be.
    if (fromMenu !== true && o && !o.classList.contains('hidden') && !o.querySelector('.card.menu')) return;
    var save = readSave();
    var canSave = quiet() || !!((fromMenu === true || (o && o.querySelector('.card.menu'))) && !F.ui.busy && !F.ui.talking && !F.ui.dialogue && !(F.Procedure && F.Procedure.active));
    F.showOverlay({
      kind: 'menu',
      title: 'Menu',
      sub: 'Beat ' + F.beatLabel(F.state.beat) + ': ' + F.text(F.scenes[F.state.scene].name),
      buttons: [
        { label: 'Resume', fn: resume },
        { label: 'Save', disabled: !canSave, fn: function () { F.hideOverlay(); M.save(); } },
        { label: 'Load the saved game', disabled: !save, fn: function () { confirmLeave('Load the saved game?', M.load); } },
        { label: 'Endings', fn: function () { M.endings(backToMenu); } },
        { label: 'How to play', fn: function () { howToPlay(backToMenu); } },
        { label: 'Sound', fn: function () { M.sound(backToMenu); } },
        { label: 'Quit to the title', fn: function () { confirmLeave('Quit to the title?', quitToTitle); } }
      ],
      footer: canSave ? 'Esc closes this menu.' : 'Saving waits for a quiet moment: no lines, menus or Procedure in progress.'
    });
  };

  function backToMenu() { M.pause(true); }

  // Credits (title menu). The full list, with each music track and its licence, is CREDITS.txt.
  M.credits = function (back) {
    F.showOverlay({
      kind: 'endings',
      title: 'Credits',
      sub: 'The Fort: a demo set in the world of The Wolfkin\'s Daughter',
      sections: [
        { head: 'Story concept', items: ['Aden Edey, from his novella The Wolfkin\'s Daughter: the world, the story and the characters'] },
        { head: 'Writing', items: ['Aden Edey'] },
        { head: 'Game design', items: ['Aden Edey and Claude (Anthropic)'] },
        { head: 'Art', items: ['Aden Edey, made with ChatGPT image generation (OpenAI)', 'Art prompts, cutting, sprite sheets and lamplight: Claude (Anthropic)'] },
        { head: 'Music', items: ['Aden Edey, made with Suno: 12 pieces', 'Music prompts: Claude (Anthropic)'] },
        { head: 'Sound effects', items: ['Claude (Anthropic), made with code for this game'] },
        { head: 'Programming', items: ['Aden Edey, with assistance from Claude (Anthropic)'] },
        { head: 'Testing', items: ['Playtesting: Nathan Raymond Rae', 'Automated tests: Claude (Anthropic)'] },
        { head: 'Fonts', items: ['Alegreya, Alegreya Sans and Alegreya Sans SC by Juan Pablo del Peral (Huerta Tipogr\u00e1fica), SIL Open Font License, from Google Fonts'] }
      ],
      footer: 'The full credits, with each music track and its licence, are in CREDITS.txt.',
      buttons: [{ label: 'Back', fn: back }]
    });
  };

  // Erase save data (title menu only): the saved game alone, or everything the browser keeps
  // for the game (the save, the endings found, the beats reached, the Procedures seen).
  // Sound and timing settings stay. Each choice asks once more before it erases.
  function hasProgress() {
    var m = F.meta || {};
    return Object.keys(m.endings || {}).length > 0 || Object.keys(m.procSeen || {}).length > 0 ||
      !!(m.beat1Done || m.beat2Done || m.beat3Done || m.beat3BDone || m.beat3CDone || m.reached3B || m.reached3C);
  }
  function eraseSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ } }
  function eraseAll() {
    eraseSave();
    var keep = { endings: {}, procSeen: {}, relaxed: !!F.meta.relaxed };
    if (F.meta.sound) keep.sound = F.meta.sound;
    F.meta = keep;
    F.saveMeta();
  }
  function confirmErase(question, body, go, back) {
    F.showOverlay({
      kind: 'menu',
      title: question,
      body: body,
      buttons: [
        { label: 'Erase', fn: function () { go(); M.title(); } },
        { label: 'Cancel', fn: function () { M.erase(back); } }
      ]
    });
  }
  M.erase = function (back) {
    var save = readSave();
    F.showOverlay({
      kind: 'menu',
      title: 'Erase save data',
      body: 'Erased data cannot be brought back. Sound and timing settings stay as they are.',
      buttons: [
        { label: 'Erase the saved game', disabled: !save, fn: function () {
          confirmErase('Erase the saved game?', 'Continue goes away. The endings you found stay.', eraseSave, back);
        } },
        { label: 'Erase everything', fn: function () {
          confirmErase('Erase everything?', 'The saved game, every ending you found, and every beat you reached. The game starts as new.', eraseAll, back);
        } },
        { label: 'Back', fn: back }
      ]
    });
  };

  // Sound: a volume slider each for music, sound effects and ambience (js/sound.js). 0 is off.
  // Moving the effects slider plays a click at the new level, so the player can hear it.
  M.sound = function (back) {
    var S = F.Sound;
    function pc(kind) { return S ? Math.round(S.volume(kind) * 100) : 100; }
    function set(kind) { return function (v) { if (S) S.setVolume(kind, v / 100); }; }
    F.showOverlay({
      kind: 'menu',
      title: 'Sound',
      body: 'Music and sound start with your first click or key press. Move a slider to 0% to turn that sound off.',
      sliders: [
        { label: 'Music', value: pc('music'), input: set('music') },
        { label: 'Sound effects', value: pc('sfx'), input: set('sfx'), change: function () { if (S) S.play('ui_click'); } },
        { label: 'Ambience', value: pc('amb'), input: set('amb') }
      ],
      buttons: [
        { label: 'Back', fn: back }
      ]
    });
  };
  function resume() { F.hideOverlay(); }

  function confirmLeave(question, go) {
    F.showOverlay({
      kind: 'menu',
      title: question,
      body: 'Anything since your last save will be lost.',
      buttons: [
        { label: 'Save first', disabled: F.ui.busy || F.ui.talking || !!F.ui.dialogue || !!(F.Procedure && F.Procedure.active), fn: function () { F.hideOverlay(); if (M.save()) go(); } },
        { label: 'Yes', fn: go },
        { label: 'Cancel', fn: backToMenu }
      ]
    });
  }

  function quitToTitle() {
    if (F.Procedure) F.Procedure.abort();
    if (F.setVision) F.setVision(null);
    F.endDialogue();
    F.restart(1);
  }

  // ---------- The top bar ----------

  document.addEventListener('DOMContentLoaded', function () {
    var save = document.getElementById('save-btn');
    var menu = document.getElementById('menu-btn');
    if (save) save.addEventListener('click', M.save);
    if (menu) menu.addEventListener('click', function () { M.pause(); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || document.getElementById('slides')) return;
      var o = document.getElementById('overlay');
      var open = o && !o.classList.contains('hidden');
      if (open && o.querySelector('.card.menu')) { e.preventDefault(); resume(); return; }
      if (!open) { e.preventDefault(); M.pause(); }
    });
  });
})();
