# 2K RNG Gauntlet & Prospect Lab

A single-page NBA roguelike. Spin a 12-slot board, lock one player at a time, then fight an 8-team gauntlet of historic squads in 7-game series. Endless mode unlocks after you beat the boss.

**Play:** open `index.html` in a browser (or serve the repo root with any static server / GitHub Pages). No build step, no dependencies to install.

## Modes
- **Gauntlet Run** - draft, shops at fights 3/5/7, spoils, perks, offense schemes, in-game decision popups.
- **Prospect Lab** - build your own MyPLAYER.
- **Collection** - every card you have pulled (Iron to Dark Matter).
- **Run History** - past squads and how far each got. **Resume Playthrough** restores an unfinished run (saved in your browser only).

## Layout
```
index.html          the whole game (HTML + CSS + vanilla JS)
rng-gauntlet.html   identical copy of index.html (kept for old links)
assets/css          cards, court, shot-FX styles
assets/js           cards.js (card art), court.js (court), shotfx.js (shot FX + win-prob), fx.js (GSAP/Lottie layer)
assets/vendor       GSAP + lottie-web (see vendor/README.md)
assets/animations   local Lottie JSON
files/              mirror of the same game (index.html + assets); safe to ignore or move later
```
`index.html` and `files/` are kept in sync. If you edit the game, edit `index.html` and copy it over the others.

Player art is original procedural cartoon art; the `PHOTO["Player Name"]` hook in `assets/js/cards.js` is where licensed or user-supplied images can be plugged in.
