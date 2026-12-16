/* The Fort: painted Beat 3C figures and lamp eight. Written by tools/cut_beat3c.py.
   Do not edit by hand. Figures: w, h in scene units at scale 1; ax: the base point,
   as a fraction of the width. LAMP8: w and h as fractions of the lamp's height. */
(function () {
  'use strict';
  var F = window.Fort;
  var P = F.PAINTED;
  P["parker"] = {"src": "assets/npc/parker.png", "w": 54.2, "h": 158, "ax": 0.545, "talk": {"src": "assets/npc/parker_talk.png", "w": 60.6, "h": 158, "ax": 0.519}};
  P["parker_write"] = {"src": "assets/npc/parker_write.png", "w": 70.3, "h": 158, "ax": 0.246};
  P["corus"] = {"src": "assets/npc/corus.png", "w": 59.4, "h": 146, "ax": 0.529, "talk": {"src": "assets/npc/corus_talk.png", "w": 63.6, "h": 146, "ax": 0.519}};
  P["corus_fright"] = {"src": "assets/npc/corus_fright.png", "w": 78.6, "h": 146, "ax": 0.544};
  P["millman"] = {"src": "assets/npc/millman.png", "w": 61.9, "h": 62, "ax": 0.501, "talk": {"src": "assets/npc/millman_talk.png", "w": 61.9, "h": 62, "ax": 0.508}, "still": true};
  F.LAMP8 = {"lit": {"src": "assets/painted/lamp8_lit.webp", "w": 0.1645, "h": 1.0, "ax": 0.4982}, "dark": {"src": "assets/painted/lamp8_dark.webp", "w": 0.1684, "h": 1.0013, "ax": 0.4997}, "coat": {"src": "assets/painted/lamp8_coat.webp", "w": 0.2842, "h": 0.9697, "ax": 0.5395}};
  F.PROPS3C = {"corus_mask_ground": {"src": "assets/props/corus_mask_ground.webp", "w": 38, "h": 31.2}, "corus_can_docket": {"src": "assets/props/corus_can_docket.webp", "w": 33, "h": 27.7}};
})();
