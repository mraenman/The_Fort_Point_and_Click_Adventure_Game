/* The Fort: painted props. Written by tools/cut_cart.py and tools/cut_horse2.py. Do not edit by hand.
   Sizes and points are in scene units at scale 1, measured from the base point:
   the middle of the bottom edge. */
(function () {
  'use strict';
  window.Fort.PROPS = {
    "cart": {
      "src": "assets/props/cart.png",
      "w": 323.1,
      "h": 102.1,
      "left": -140.15,
      "harness": 93.0,
      "foot": [
        73.04,
        -58.28
      ],
      "seat": [
        54.78,
        -73.5
      ],
      "wheels": [
        {
          "src": "assets/props/wheel_0.png",
          "x": -120.52,
          "y": -56.0,
          "w": 52.5,
          "h": 55.24,
          "hub": [
            -95.41,
            -27.39
          ],
          "r": 27.24
        },
        {
          "src": "assets/props/wheel_1.png",
          "x": -17.35,
          "y": -54.93,
          "w": 54.33,
          "h": 54.93,
          "hub": [
            9.59,
            -27.09
          ],
          "r": 27.09
        }
      ],
      "nearShaft": {
        "src": "assets/props/cart_near_shaft.png",
        "x": 89.78,
        "y": -48.09,
        "w": 93.13,
        "h": 10.65
      }
    },
    "horse": {
      "body": "assets/props/horse_body.png",
      "head": "assets/props/horse_head.png",
      "w": 150.7,
      "h": 94,
      "pivot": [
        35.5,
        -73.4
      ]
    },
    "horseHitched": {
      "body": "assets/props/horse_hitched_body.png",
      "head": "assets/props/horse_hitched_head.png",
      "w": 154.0,
      "h": 94,
      "pivot": [
        35.3,
        -73.9
      ],
      "rump": -64.1,
      "walk": {
        "frames": [
          "assets/props/horse_walk_0.png",
          "assets/props/horse_walk_1.png",
          "assets/props/horse_walk_2.png",
          "assets/props/horse_walk_3.png",
          "assets/props/horse_walk_4.png",
          "assets/props/horse_walk_5.png",
          "assets/props/horse_walk_6.png",
          "assets/props/horse_walk_7.png"
        ],
        "x": -74.0,
        "y": -97.8,
        "w": 145.7,
        "h": 97.8,
        "cycle": 86.3
      }
    }
  };
})();
