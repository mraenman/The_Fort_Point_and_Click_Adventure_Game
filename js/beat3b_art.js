/* The Fort: painted Beat 3B figures (the stores corporal, Commander Rundle) and Tully,
   Brann and Dunmore kneeling. Written by tools/cut_beat3b.py. Do not edit by hand. w, h in scene units
   at scale 1; ax: the base point, as a fraction of the width. */
(function () {
  'use strict';
  var F = window.Fort;
  var P = F.PAINTED;
  P["corporal"] = {"src": "assets/npc/corporal.png", "w": 56.1, "h": 152, "ax": 0.5, "talk": {"src": "assets/npc/corporal_talk.png", "w": 80.3, "h": 152, "ax": 0.423}};
  P["rundle"] = {"src": "assets/npc/rundle.png", "w": 53.1, "h": 164, "ax": 0.57, "talk": {"src": "assets/npc/rundle_talk.png", "w": 83.6, "h": 164, "ax": 0.334}};
  P["tully_kneel_back"] = {"src": "assets/npc/tully_kneel_back.png", "w": 64.9, "h": 117, "ax": 0.494};
  P["tully_kneel"] = {"src": "assets/npc/tully_kneel.png", "w": 81.8, "h": 121, "ax": 0.428};
  P["brann_kneel_back"] = {"src": "assets/npc/brann_kneel_back.png", "w": 50.0, "h": 104, "ax": 0.463};
  P["brann_kneel"] = {"src": "assets/npc/brann_kneel.png", "w": 59.8, "h": 100, "ax": 0.39};
  P["dunmore_kneel"] = {"src": "assets/npc/dunmore_kneel.png", "w": 74.3, "h": 116, "ax": 0.498, "talk": {"src": "assets/npc/dunmore_kneel_talk.png", "w": 72.4, "h": 116, "ax": 0.498}};
})();
