THE FORT: A DEMO
The game files, copied December 15, 2026.

TO PLAY
  Open index.html in Chrome or Edge.
  The game also plays from the published artifact, "The Fort: a demo".
  From this folder, the fonts need an internet connection. With no
  connection, the browser uses its own fonts.

WHAT IS HERE
  index.html            The page that starts the game.
  css/style.css         The look of the screen, the cards and the buttons.
  js/                   The game code. Start with js/engine.js (scenes,
                        walking, speech, the inventory), then js/main.js.
  js/scenes/            One file for each group of places. All the game's
                        text is in these files.
  assets/               Art, music and sound effects. Only the files that
                        the game loads are published; the folders of
                        single Edgar frames are the sources for the sheets
                        in assets/edgar_sheets.
  tools/                Python tools: cut the art, pack Edgar's sheets,
                        make the sound effects (make_sfx.py), export the
                        master script (export_script.py).
  tests/                The automated tests (Python and Playwright). They
                        were written for Claude's workspace, so their file
                        paths need changes before they run here.
  90_script_master.txt  Every line of text in the game, in story order.
  CREDITS.txt           Who made what, and the licence of each music track.
  LICENSE.txt           Copyright and permissions. All rights reserved, with
                        the exceptions it lists.
