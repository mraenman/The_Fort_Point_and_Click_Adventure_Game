/* The Fort: walk frames for the painted figures. Written by tools/cut_npc_walks.py.
   Do not edit by hand. For each figure: 8 frames, packed in one strip by tools/pack_walks.py
   (cell: x, width, height in the strip, in pixels; w, h in scene units at scale 1;
   ax: the base point, as a fraction of the width) and cycle: how far the figure
   moves in one loop of the 8 frames. js/layers.js plays them while the figure walks. */
(function () {
  'use strict';
  var walks = {
    "pike": {
      "frames": [
        {
          "src": "assets/npc/pike_walk.webp",
          "w": 92.6,
          "h": 156.4,
          "ax": 0.461,
          "cell": [
            0,
            204,
            344
          ],
          "strip": [
            1456,
            347
          ]
        },
        {
          "src": "assets/npc/pike_walk.webp",
          "w": 78.4,
          "h": 153.5,
          "ax": 0.6,
          "cell": [
            208,
            172,
            338
          ],
          "strip": [
            1456,
            347
          ]
        },
        {
          "src": "assets/npc/pike_walk.webp",
          "w": 52.5,
          "h": 157.8,
          "ax": 0.573,
          "cell": [
            384,
            115,
            347
          ],
          "strip": [
            1456,
            347
          ]
        },
        {
          "src": "assets/npc/pike_walk.webp",
          "w": 98.4,
          "h": 156.4,
          "ax": 0.52,
          "cell": [
            503,
            217,
            344
          ],
          "strip": [
            1456,
            347
          ]
        },
        {
          "src": "assets/npc/pike_walk.webp",
          "w": 102.4,
          "h": 155.7,
          "ax": 0.516,
          "cell": [
            724,
            225,
            342
          ],
          "strip": [
            1456,
            347
          ]
        },
        {
          "src": "assets/npc/pike_walk.webp",
          "w": 78.4,
          "h": 154.9,
          "ax": 0.588,
          "cell": [
            953,
            172,
            341
          ],
          "strip": [
            1456,
            347
          ]
        },
        {
          "src": "assets/npc/pike_walk.webp",
          "w": 52.9,
          "h": 156.7,
          "ax": 0.538,
          "cell": [
            1129,
            116,
            345
          ],
          "strip": [
            1456,
            347
          ]
        },
        {
          "src": "assets/npc/pike_walk.webp",
          "w": 94.0,
          "h": 156.0,
          "ax": 0.465,
          "cell": [
            1249,
            207,
            343
          ],
          "strip": [
            1456,
            347
          ]
        }
      ],
      "cycle": 154.2
    },
    "hobb": {
      "frames": [
        {
          "src": "assets/npc/hobb_walk.webp",
          "w": 100.8,
          "h": 152.6,
          "ax": 0.505,
          "cell": [
            0,
            222,
            336
          ],
          "strip": [
            1481,
            339
          ]
        },
        {
          "src": "assets/npc/hobb_walk.webp",
          "w": 77.3,
          "h": 149.5,
          "ax": 0.537,
          "cell": [
            226,
            170,
            329
          ],
          "strip": [
            1481,
            339
          ]
        },
        {
          "src": "assets/npc/hobb_walk.webp",
          "w": 64.7,
          "h": 151.2,
          "ax": 0.518,
          "cell": [
            400,
            142,
            333
          ],
          "strip": [
            1481,
            339
          ]
        },
        {
          "src": "assets/npc/hobb_walk.webp",
          "w": 86.8,
          "h": 153.2,
          "ax": 0.373,
          "cell": [
            546,
            191,
            337
          ],
          "strip": [
            1481,
            339
          ]
        },
        {
          "src": "assets/npc/hobb_walk.webp",
          "w": 92.6,
          "h": 151.5,
          "ax": 0.5,
          "cell": [
            741,
            204,
            333
          ],
          "strip": [
            1481,
            339
          ]
        },
        {
          "src": "assets/npc/hobb_walk.webp",
          "w": 72.2,
          "h": 149.5,
          "ax": 0.611,
          "cell": [
            949,
            159,
            329
          ],
          "strip": [
            1481,
            339
          ]
        },
        {
          "src": "assets/npc/hobb_walk.webp",
          "w": 65.4,
          "h": 151.9,
          "ax": 0.516,
          "cell": [
            1112,
            144,
            334
          ],
          "strip": [
            1481,
            339
          ]
        },
        {
          "src": "assets/npc/hobb_walk.webp",
          "w": 100.5,
          "h": 153.9,
          "ax": 0.425,
          "cell": [
            1260,
            221,
            339
          ],
          "strip": [
            1481,
            339
          ]
        }
      ],
      "cycle": 148.2
    },
    "tully": {
      "frames": [
        {
          "src": "assets/npc/tully_walk.webp",
          "w": 112.2,
          "h": 158.7,
          "ax": 0.523,
          "cell": [
            0,
            247,
            349
          ],
          "strip": [
            1681,
            358
          ]
        },
        {
          "src": "assets/npc/tully_walk.webp",
          "w": 88.4,
          "h": 154.2,
          "ax": 0.584,
          "cell": [
            251,
            195,
            339
          ],
          "strip": [
            1681,
            358
          ]
        },
        {
          "src": "assets/npc/tully_walk.webp",
          "w": 71.3,
          "h": 159.8,
          "ax": 0.534,
          "cell": [
            450,
            157,
            351
          ],
          "strip": [
            1681,
            358
          ]
        },
        {
          "src": "assets/npc/tully_walk.webp",
          "w": 110.0,
          "h": 160.5,
          "ax": 0.446,
          "cell": [
            611,
            242,
            353
          ],
          "strip": [
            1681,
            358
          ]
        },
        {
          "src": "assets/npc/tully_walk.webp",
          "w": 117.4,
          "h": 160.9,
          "ax": 0.517,
          "cell": [
            857,
            258,
            354
          ],
          "strip": [
            1681,
            358
          ]
        },
        {
          "src": "assets/npc/tully_walk.webp",
          "w": 80.6,
          "h": 155.7,
          "ax": 0.562,
          "cell": [
            1119,
            177,
            343
          ],
          "strip": [
            1681,
            358
          ]
        },
        {
          "src": "assets/npc/tully_walk.webp",
          "w": 57.2,
          "h": 160.1,
          "ax": 0.562,
          "cell": [
            1300,
            126,
            352
          ],
          "strip": [
            1681,
            358
          ]
        },
        {
          "src": "assets/npc/tully_walk.webp",
          "w": 114.1,
          "h": 162.7,
          "ax": 0.459,
          "cell": [
            1430,
            251,
            358
          ],
          "strip": [
            1681,
            358
          ]
        }
      ],
      "cycle": 182.6
    },
    "brann": {
      "frames": [
        {
          "src": "assets/npc/brann_walk.webp",
          "w": 90.2,
          "h": 142.0,
          "ax": 0.479,
          "cell": [
            0,
            198,
            312
          ],
          "strip": [
            1295,
            319
          ]
        },
        {
          "src": "assets/npc/brann_walk.webp",
          "w": 61.7,
          "h": 138.2,
          "ax": 0.561,
          "cell": [
            202,
            136,
            304
          ],
          "strip": [
            1295,
            319
          ]
        },
        {
          "src": "assets/npc/brann_walk.webp",
          "w": 52.5,
          "h": 143.0,
          "ax": 0.507,
          "cell": [
            342,
            115,
            315
          ],
          "strip": [
            1295,
            319
          ]
        },
        {
          "src": "assets/npc/brann_walk.webp",
          "w": 87.1,
          "h": 144.8,
          "ax": 0.522,
          "cell": [
            461,
            192,
            318
          ],
          "strip": [
            1295,
            319
          ]
        },
        {
          "src": "assets/npc/brann_walk.webp",
          "w": 91.6,
          "h": 143.4,
          "ax": 0.522,
          "cell": [
            657,
            201,
            315
          ],
          "strip": [
            1295,
            319
          ]
        },
        {
          "src": "assets/npc/brann_walk.webp",
          "w": 56.9,
          "h": 138.2,
          "ax": 0.66,
          "cell": [
            862,
            125,
            304
          ],
          "strip": [
            1295,
            319
          ]
        },
        {
          "src": "assets/npc/brann_walk.webp",
          "w": 41.8,
          "h": 143.4,
          "ax": 0.594,
          "cell": [
            991,
            92,
            315
          ],
          "strip": [
            1295,
            319
          ]
        },
        {
          "src": "assets/npc/brann_walk.webp",
          "w": 94.3,
          "h": 145.1,
          "ax": 0.555,
          "cell": [
            1087,
            208,
            319
          ],
          "strip": [
            1295,
            319
          ]
        }
      ],
      "cycle": 142.1
    },
    "soldier_young": {
      "frames": [
        {
          "src": "assets/npc/soldier_young_walk.webp",
          "w": 105.8,
          "h": 155.8,
          "ax": 0.497,
          "cell": [
            0,
            233,
            343
          ],
          "strip": [
            1498,
            345
          ]
        },
        {
          "src": "assets/npc/soldier_young_walk.webp",
          "w": 77.5,
          "h": 153.6,
          "ax": 0.532,
          "cell": [
            237,
            171,
            338
          ],
          "strip": [
            1498,
            345
          ]
        },
        {
          "src": "assets/npc/soldier_young_walk.webp",
          "w": 54.3,
          "h": 156.5,
          "ax": 0.484,
          "cell": [
            412,
            119,
            344
          ],
          "strip": [
            1498,
            345
          ]
        },
        {
          "src": "assets/npc/soldier_young_walk.webp",
          "w": 89.7,
          "h": 156.9,
          "ax": 0.376,
          "cell": [
            535,
            197,
            345
          ],
          "strip": [
            1498,
            345
          ]
        },
        {
          "src": "assets/npc/soldier_young_walk.webp",
          "w": 108.6,
          "h": 156.9,
          "ax": 0.419,
          "cell": [
            736,
            239,
            345
          ],
          "strip": [
            1498,
            345
          ]
        },
        {
          "src": "assets/npc/soldier_young_walk.webp",
          "w": 68.2,
          "h": 152.9,
          "ax": 0.563,
          "cell": [
            979,
            150,
            336
          ],
          "strip": [
            1498,
            345
          ]
        },
        {
          "src": "assets/npc/soldier_young_walk.webp",
          "w": 58.2,
          "h": 155.8,
          "ax": 0.543,
          "cell": [
            1133,
            128,
            343
          ],
          "strip": [
            1498,
            345
          ]
        },
        {
          "src": "assets/npc/soldier_young_walk.webp",
          "w": 106.1,
          "h": 156.9,
          "ax": 0.488,
          "cell": [
            1265,
            233,
            345
          ],
          "strip": [
            1498,
            345
          ]
        }
      ],
      "cycle": 166.9
    },
    "soldier_old": {
      "frames": [
        {
          "src": "assets/npc/soldier_old_walk.webp",
          "w": 105.7,
          "h": 153.8,
          "ax": 0.582,
          "cell": [
            0,
            232,
            338
          ],
          "strip": [
            1473,
            341
          ]
        },
        {
          "src": "assets/npc/soldier_old_walk.webp",
          "w": 80.7,
          "h": 152.4,
          "ax": 0.585,
          "cell": [
            236,
            178,
            335
          ],
          "strip": [
            1473,
            341
          ]
        },
        {
          "src": "assets/npc/soldier_old_walk.webp",
          "w": 55.0,
          "h": 154.9,
          "ax": 0.523,
          "cell": [
            418,
            121,
            341
          ],
          "strip": [
            1473,
            341
          ]
        },
        {
          "src": "assets/npc/soldier_old_walk.webp",
          "w": 87.6,
          "h": 154.9,
          "ax": 0.38,
          "cell": [
            543,
            193,
            341
          ],
          "strip": [
            1473,
            341
          ]
        },
        {
          "src": "assets/npc/soldier_old_walk.webp",
          "w": 103.5,
          "h": 154.5,
          "ax": 0.451,
          "cell": [
            740,
            228,
            340
          ],
          "strip": [
            1473,
            341
          ]
        },
        {
          "src": "assets/npc/soldier_old_walk.webp",
          "w": 62.3,
          "h": 152.7,
          "ax": 0.544,
          "cell": [
            972,
            137,
            336
          ],
          "strip": [
            1473,
            341
          ]
        },
        {
          "src": "assets/npc/soldier_old_walk.webp",
          "w": 56.1,
          "h": 153.8,
          "ax": 0.542,
          "cell": [
            1113,
            123,
            338
          ],
          "strip": [
            1473,
            341
          ]
        },
        {
          "src": "assets/npc/soldier_old_walk.webp",
          "w": 106.0,
          "h": 154.2,
          "ax": 0.531,
          "cell": [
            1240,
            233,
            339
          ],
          "strip": [
            1473,
            341
          ]
        }
      ],
      "cycle": 161.7
    },
    "parker": {
      "frames": [
        {
          "src": "assets/npc/parker_walk.webp",
          "w": 97.1,
          "h": 153.5,
          "ax": 0.467,
          "cell": [
            0,
            214,
            338
          ],
          "strip": [
            1319,
            341
          ]
        },
        {
          "src": "assets/npc/parker_walk.webp",
          "w": 69.6,
          "h": 151.3,
          "ax": 0.613,
          "cell": [
            218,
            153,
            333
          ],
          "strip": [
            1319,
            341
          ]
        },
        {
          "src": "assets/npc/parker_walk.webp",
          "w": 59.2,
          "h": 153.1,
          "ax": 0.575,
          "cell": [
            375,
            130,
            337
          ],
          "strip": [
            1319,
            341
          ]
        },
        {
          "src": "assets/npc/parker_walk.webp",
          "w": 87.4,
          "h": 154.9,
          "ax": 0.443,
          "cell": [
            509,
            192,
            341
          ],
          "strip": [
            1319,
            341
          ]
        },
        {
          "src": "assets/npc/parker_walk.webp",
          "w": 99.6,
          "h": 153.5,
          "ax": 0.504,
          "cell": [
            705,
            219,
            338
          ],
          "strip": [
            1319,
            341
          ]
        },
        {
          "src": "assets/npc/parker_walk.webp",
          "w": 60.7,
          "h": 152.8,
          "ax": 0.615,
          "cell": [
            928,
            133,
            336
          ],
          "strip": [
            1319,
            341
          ]
        },
        {
          "src": "assets/npc/parker_walk.webp",
          "w": 58.2,
          "h": 153.1,
          "ax": 0.604,
          "cell": [
            1065,
            128,
            337
          ],
          "strip": [
            1319,
            341
          ]
        },
        {
          "src": "assets/npc/parker_walk.webp",
          "w": 55.3,
          "h": 154.5,
          "ax": 0.574,
          "cell": [
            1197,
            122,
            340
          ],
          "strip": [
            1319,
            341
          ]
        }
      ],
      "cycle": 149.5
    },
    "corus": {
      "frames": [
        {
          "src": "assets/npc/corus_walk.webp",
          "w": 97.6,
          "h": 143.1,
          "ax": 0.478,
          "cell": [
            0,
            215,
            315
          ],
          "strip": [
            1454,
            315
          ]
        },
        {
          "src": "assets/npc/corus_walk.webp",
          "w": 71.9,
          "h": 139.2,
          "ax": 0.594,
          "cell": [
            219,
            158,
            306
          ],
          "strip": [
            1454,
            315
          ]
        },
        {
          "src": "assets/npc/corus_walk.webp",
          "w": 73.2,
          "h": 140.2,
          "ax": 0.541,
          "cell": [
            381,
            161,
            308
          ],
          "strip": [
            1454,
            315
          ]
        },
        {
          "src": "assets/npc/corus_walk.webp",
          "w": 91.4,
          "h": 142.8,
          "ax": 0.513,
          "cell": [
            546,
            201,
            314
          ],
          "strip": [
            1454,
            315
          ]
        },
        {
          "src": "assets/npc/corus_walk.webp",
          "w": 102.9,
          "h": 141.2,
          "ax": 0.526,
          "cell": [
            751,
            226,
            311
          ],
          "strip": [
            1454,
            315
          ]
        },
        {
          "src": "assets/npc/corus_walk.webp",
          "w": 73.5,
          "h": 139.8,
          "ax": 0.621,
          "cell": [
            981,
            162,
            308
          ],
          "strip": [
            1454,
            315
          ]
        },
        {
          "src": "assets/npc/corus_walk.webp",
          "w": 68.6,
          "h": 141.2,
          "ax": 0.55,
          "cell": [
            1147,
            151,
            311
          ],
          "strip": [
            1454,
            315
          ]
        },
        {
          "src": "assets/npc/corus_walk.webp",
          "w": 69.3,
          "h": 143.1,
          "ax": 0.56,
          "cell": [
            1302,
            152,
            315
          ],
          "strip": [
            1454,
            315
          ]
        }
      ],
      "cycle": 156.6
    },
    "wren": {
      "frames": [
        {
          "src": "assets/npc/wren_walk.webp",
          "w": 109.6,
          "h": 154.2,
          "ax": 0.485,
          "cell": [
            0,
            241,
            339
          ],
          "strip": [
            1508,
            341
          ]
        },
        {
          "src": "assets/npc/wren_walk.webp",
          "w": 64.2,
          "h": 151.0,
          "ax": 0.556,
          "cell": [
            245,
            141,
            332
          ],
          "strip": [
            1508,
            341
          ]
        },
        {
          "src": "assets/npc/wren_walk.webp",
          "w": 54.6,
          "h": 154.5,
          "ax": 0.559,
          "cell": [
            390,
            120,
            340
          ],
          "strip": [
            1508,
            341
          ]
        },
        {
          "src": "assets/npc/wren_walk.webp",
          "w": 108.1,
          "h": 154.5,
          "ax": 0.449,
          "cell": [
            514,
            238,
            340
          ],
          "strip": [
            1508,
            341
          ]
        },
        {
          "src": "assets/npc/wren_walk.webp",
          "w": 104.9,
          "h": 154.9,
          "ax": 0.396,
          "cell": [
            756,
            231,
            341
          ],
          "strip": [
            1508,
            341
          ]
        },
        {
          "src": "assets/npc/wren_walk.webp",
          "w": 109.6,
          "h": 154.2,
          "ax": 0.471,
          "cell": [
            991,
            241,
            339
          ],
          "strip": [
            1508,
            341
          ]
        },
        {
          "src": "assets/npc/wren_walk.webp",
          "w": 69.6,
          "h": 151.3,
          "ax": 0.538,
          "cell": [
            1236,
            153,
            333
          ],
          "strip": [
            1508,
            341
          ]
        },
        {
          "src": "assets/npc/wren_walk.webp",
          "w": 52.5,
          "h": 153.1,
          "ax": 0.507,
          "cell": [
            1393,
            115,
            337
          ],
          "strip": [
            1508,
            341
          ]
        }
      ],
      "cycle": 169.5
    },
    "corporal": {
      "frames": [
        {
          "src": "assets/npc/corporal_walk.webp",
          "w": 99.8,
          "h": 147.5,
          "ax": 0.509,
          "cell": [
            0,
            220,
            325
          ],
          "strip": [
            1528,
            328
          ]
        },
        {
          "src": "assets/npc/corporal_walk.webp",
          "w": 80.2,
          "h": 146.9,
          "ax": 0.633,
          "cell": [
            224,
            177,
            323
          ],
          "strip": [
            1528,
            328
          ]
        },
        {
          "src": "assets/npc/corporal_walk.webp",
          "w": 61.8,
          "h": 147.8,
          "ax": 0.561,
          "cell": [
            405,
            136,
            325
          ],
          "strip": [
            1528,
            328
          ]
        },
        {
          "src": "assets/npc/corporal_walk.webp",
          "w": 98.0,
          "h": 147.8,
          "ax": 0.492,
          "cell": [
            545,
            216,
            325
          ],
          "strip": [
            1528,
            328
          ]
        },
        {
          "src": "assets/npc/corporal_walk.webp",
          "w": 99.8,
          "h": 148.4,
          "ax": 0.524,
          "cell": [
            765,
            220,
            327
          ],
          "strip": [
            1528,
            328
          ]
        },
        {
          "src": "assets/npc/corporal_walk.webp",
          "w": 77.2,
          "h": 147.5,
          "ax": 0.602,
          "cell": [
            989,
            170,
            325
          ],
          "strip": [
            1528,
            328
          ]
        },
        {
          "src": "assets/npc/corporal_walk.webp",
          "w": 58.8,
          "h": 148.1,
          "ax": 0.51,
          "cell": [
            1163,
            129,
            326
          ],
          "strip": [
            1528,
            328
          ]
        },
        {
          "src": "assets/npc/corporal_walk.webp",
          "w": 105.3,
          "h": 149.0,
          "ax": 0.484,
          "cell": [
            1296,
            232,
            328
          ],
          "strip": [
            1528,
            328
          ]
        }
      ],
      "cycle": 160.4
    }
  };
  // The figure seen from the back (Tully and Brann at the fence), Parker writing, Corus
  // frightened, and the kneeling diggers (when they get up and go) walk with the same frames.
  Object.keys(walks).forEach(function (k) {
    [k, k + '_back', k + '_write', k + '_fright', k + '_kneel', k + '_kneel_back'].forEach(function (n) { if (window.Fort.PAINTED[n]) window.Fort.PAINTED[n].walk = walks[k]; });
  });
})();
