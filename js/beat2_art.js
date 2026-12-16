/* The Fort: art sizes for Beat 2. Written by tools/build_beat2_art.py. Do not edit by hand.
   The painted figures and backgrounds for Beat 2 are in js/beat2_painted.js (tools/cut_beat2.py). */
(function () {
  'use strict';
  var F = window.Fort;
  var painted = {"dunmore_stand": {"src": "assets/npc/dunmore_stand.png", "w": 48.4, "h": 160, "ax": 0.504, "talk": {"src": "assets/npc/dunmore_stand_talk.png", "w": 68.6, "h": 160, "ax": 0.392}}};
  Object.keys(painted).forEach(function (k) { F.PAINTED[k] = painted[k]; });
  var props = {"cartEmpty": {"src": "assets/props/cart_empty.png", "w": 322.9, "h": 100.9, "left": -140.0, "foot": [73.0, -58.0], "seat": [54.8, -73.2], "bed": [-85.2, -70.6]}, "coffin": {"src": "assets/props/coffin.png", "w": 50.1, "h": 16.3}};
  Object.keys(props).forEach(function (k) { F.PROPS[k] = props[k]; });
})();
