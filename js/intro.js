/* The Fort: the opening slides. What happened in "The Wolfkin's Daughter", and why Edgar is
   walking up to the fort in a dead man's coat. Draft text, for Nathan to rewrite.

   Each slide: art (a picture in assets/intro/, 16:9), ready (true once that picture exists;
   until then the game shows a dark stand-in panel with the label), label (what the picture shows, for the stand-in), and
   text (one short paragraph under the picture). js/menu.js plays them. */
(function () {
  'use strict';

  window.Fort.INTRO = [
    {
      art: 'assets/intro/slide1.webp',
      ready: true,
      label: 'Edgar Rayman in his own clothes: top hat, long black coat, gas mask, lantern',
      text: 'No living soul remembers a true day. Under the long night, Edgar Rayman trades in secrets. The Doctrine prefers shorter names for him: fugitive, heretic, murderer.'
    },
    {
      art: 'assets/intro/slide2.webp',
      ready: true,
      label: 'Burrow: the clockmaker Michael Hellerman, and Sasha half in shadow',
      text: 'In the town of Burrow, his old friend Michael Hellerman, a clockmaker, asked a favour. His daughter Sasha had begun to change, just as her mother Margaret had before vanishing into the wilds. In a Doctrine town, a wolfkin child does not reach adulthood. Michael offered a train pass and a letter for Margaret. Edgar took the work.'
    },
    {
      art: 'assets/intro/slide3.webp',
      ready: true,
      label: 'Riders in the dark, and something tearing itself out of Edgar',
      text: 'Soldiers caught them before they could clear the town. Edgar called on the Shadow Lords, and something tore loose from under his ribs to answer. Once, his voice can unmake a man. Every word leaves less of Edgar behind.'
    },
    {
      art: 'assets/intro/slide4.webp',
      ready: true,
      label: 'The riverbank: soldiers at the treeline, Edgar charging them bare-handed',
      text: 'More soldiers cornered them on a riverbank. The water had taken Edgar\'s mask and everything he carried. He told Sasha to run and threw himself bare-handed at five rifles. Sasha took a bullet in the leg before she reached the trees.'
    },
    {
      art: 'assets/intro/slide5.webp',
      ready: true,
      label: 'A cell: Edgar shackled, a rod across his mouth, Rundle in the doorway',
      text: 'Edgar woke in a fort cell with an iron bit locked between his teeth. Commander Lionel Rundle stood in the doorway and read out the names of the dead outside Burrow. Sasha would serve as bait to draw her mother\'s clan into a slaughter. Edgar would ride to Harrowdon in a nailed coffin, to stand trial and hang.'
    },
    {
      art: 'assets/intro/slide6.webp',
      ready: true,
      label: 'The convoy on the road, and the wolfkin coming out of the dark',
      text: 'The wolfkin hit the convoy on the road. Margaret pried the bit from Edgar\'s jaws. Sasha went home with her mother.'
    },
    {
      art: 'assets/intro/slide7.webp',
      ready: true,
      label: 'The fort on the horizon, its lamps amber, a lone figure on the road',
      text: 'Edgar turns south again, back toward the fort. His gear is locked inside. So are a map that will wipe out a clan, a letter that will hang a clockmaker, and the commander holding both.'
    },
    {
      art: 'assets/intro/slide8.webp',
      ready: true,
      label: 'Edgar at the treeline in a dead soldier\'s greatcoat and gas mask',
      text: 'He wears a dead soldier\'s coat, a dead soldier\'s mask, and a dead soldier\'s name: Private Morrow. The plan is to get inside. That is the whole plan.'
    }
  ];
})();
