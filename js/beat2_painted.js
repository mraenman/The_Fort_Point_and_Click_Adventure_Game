/* The Fort: painted art for Beat 2. Written by tools/cut_beat2.py. Do not edit by hand.
   w, h: size in scene units at scale 1. ax: the base point, as a fraction of the width.
   drop (seated figures): the distance from the seat down to the base point. */
(function () {
  'use strict';
  var F = window.Fort;
  var painted = {
    "wicker": {
      "src": "assets/npc/wicker.png",
      "w": 48.2,
      "h": 150,
      "ax": 0.489,
      "talk": {
        "src": "assets/npc/wicker_talk.png",
        "w": 62.1,
        "h": 150,
        "ax": 0.402
      }
    },
    "tully": {
      "src": "assets/npc/tully.png",
      "w": 66.8,
      "h": 166,
      "ax": 0.536
    },
    "tully_back": {
      "src": "assets/npc/tully_back.png",
      "w": 74.7,
      "h": 166,
      "ax": 0.474
    },
    "tully_sit": {
      "src": "assets/npc/tully_sit.png",
      "w": 84.2,
      "h": 134.6,
      "ax": 0.507,
      "drop": 41.0
    },
    "brann": {
      "src": "assets/npc/brann.png",
      "w": 54.6,
      "h": 148,
      "ax": 0.552
    },
    "brann_back": {
      "src": "assets/npc/brann_back.png",
      "w": 55.3,
      "h": 148,
      "ax": 0.519
    },
    "brann_sit": {
      "src": "assets/npc/brann_sit.png",
      "w": 60.5,
      "h": 117.3,
      "ax": 0.52,
      "drop": 39.8
    },
    "lectern": {
      "src": "assets/props/lectern.png",
      "w": 89.8,
      "h": 112,
      "ax": 0.469,
      "lantern": [
        33.7,
        -74.2
      ]
    }
  };
  Object.keys(painted).forEach(function (k) { F.PAINTED[k] = painted[k]; });
  var props = {"fire": {"src": "assets/props/fire.png", "aspect": 0.4911}, "coffinArt": {"closed": {"src": "assets/props/coffin_closed.png", "aspect": 0.4357}, "open": {"src": "assets/props/coffin_open.png", "aspect": 0.6456, "wRatio": 1.0548}}, "ghoul": {"idle": {"src": "assets/props/ghoul_idle.png", "w": 114.6, "h": 118.0, "ax": 0.5, "ay": 1.0}, "reach": {"src": "assets/props/ghoul_reach.png", "w": 145.8, "h": 114.6, "ax": 0.608, "ay": 1.0}, "grab": {"src": "assets/props/ghoul_grab.png", "w": 122.8, "h": 114.1, "ax": 0.532, "ay": 1.0}, "still": {"src": "assets/props/ghoul_still.png", "w": 114.4, "h": 116.8, "ax": 0.498, "ay": 0.899}}};
  Object.keys(props).forEach(function (k) { F.PROPS[k] = props[k]; });
})();
