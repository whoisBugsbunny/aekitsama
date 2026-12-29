# aekitsama, the manga

My portfolio as a manga volume with subtitles. Plain HTML, CSS and JavaScript: no libraries and no build step.

## Run it

Open the folder in VS Code and start **Live Server**. Opening `index.html` directly will not work, because browsers block JavaScript modules from `file://`.

## Where things are

| To change | Edit |
| --- | --- |
| Projects, texts and links | `index.html` |
| Subtitles, English and Hindi | `scripts/subtitles.js` |
| **Times and other settings** | `scripts/config.js` |
| Colours, fonts and paper | `styles/base.css` |
| The cover | `styles/cover.css`, `scripts/cover.js` |
| Panels and chapters | `styles/pages.css` |
| The three working models | `scripts/demos.js` |
| The chess puzzles and insults | `scripts/chess.js` |
| How things move and appear | `scripts/motion.js`, `styles/motion.css` |
| The Galvan and his ship | `scripts/galvan.js`, `scripts/alien.js` |
| Drawings on the graphics card | `scripts/shader.js` starts them |
| The pen cursor | `scripts/cursor.js` |
| The time machine | `scripts/timemachine.js`, `styles/timemachine.css` |
| The old versions it visits | `past/`, built by `tools/past.py` from the git history |
| Shadow possession | `scripts/shadow.js` |
| The star map | `scripts/sky.js`, real stars in `scripts/stars.js` |
| Meanings of Japanese words | `scripts/dictionary.js` |
| Pictures | `art/` |

After adding Japanese or Hindi text, run `python tools/fonts.py`. The font files contain only the letters the site uses.

## How it stays light

- The portrait is one small shader. It draws only when the mouse or the page moves, then stops.
- Demos move only while they are on screen.
- The page burns in a canvas that is thrown away afterwards.

## Secrets

There are ten, and the clues are on the last page. The answers are in `scripts/tricks.js`, `scripts/sky.js`, `scripts/fire.js` and `scripts/pages.js`, if you must.
