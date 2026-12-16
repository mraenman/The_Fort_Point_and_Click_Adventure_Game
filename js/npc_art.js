/* The Fort: painted NPC figures. Written by tools/cut_npcs.py. Do not edit by hand.
   w, h: size in scene units at scale 1. ax: the base point, as a fraction of the width. */
(function () {
  'use strict';
  window.Fort.PAINTED = {
    "hobb": {
      "src": "assets/npc/hobb.png",
      "w": 54.6,
      "h": 157,
      "ax": 0.517
    },
    "pike": {
      "src": "assets/npc/pike.png",
      "w": 56.0,
      "h": 161,
      "ax": 0.497
    },
    "dunmore": {
      "src": "assets/npc/dunmore.png",
      "w": 85.8,
      "h": 137,
      "ax": 0.787
    },
    "soldier_young": {
      "src": "assets/npc/soldier_young.png",
      "w": 66.3,
      "h": 160,
      "ax": 0.555
    },
    "soldier_old": {
      "src": "assets/npc/soldier_old.png",
      "w": 68.8,
      "h": 158,
      "ax": 0.549
    },
    "shegra": {
      "src": "assets/npc/shegra.png",
      "w": 62.6,
      "h": 192,
      "ax": 0.496,
      "talk": {
        "src": "assets/npc/shegra_talk.png",
        "w": 84.6,
        "h": 192,
        "ax": 0.411
      },
      "still": true
    }
  };
})();
