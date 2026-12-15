# RNG Gauntlet & Prospect Lab: guide for Claude Code

> Source of this copy: the claude.ai artifact "2K RNG Gauntlet & Prospect Lab"
> (slug 97e29344-3d84-4f36-bfb9-8613de346870, version 1797329956-5391), pulled 2026-12-15.
> Windows machine with Git 2.56, Python 3.13 and Node 26 (installed 2026-12-15 via winget). Use `python`, not `python3`.
> Local git repo starts from the artifact import commit; it is not yet connected to a GitHub remote.
> Quick syntax check after editing: `node tools/check.js` (parses every inline script + assets/js, warns if the mirror is out of sync).

A browser NBA roguelike in **vanilla HTML/CSS/JS** (no framework, no build step).
You spin a 12-slot roster board and lock one player per spin, then pick a GM persona.
Next you fight an 8-stage gauntlet of historic teams in 7-game series. Each game is a
possession-by-possession sim. Shops, spoils, perks, an Endless mode, a Prospect Lab
(create-a-player) and a card Collection sit around that core loop.

## Run it

```bash
cd files && python -m http.server 8802     # then open http://localhost:8802/index.html
```
(`.claude/launch.json` has this as the "game" preview config.)
There is nothing to build. Edit a file and refresh the browser.

## Layout

```
files/index.html            main game: one big <style> + one big <script> (~1,100 lines, dense one-liners)
files/rng-gauntlet.html     MIRROR of index.html. Keep in sync: `cp index.html rng-gauntlet.html`
files/assets/css/
  cards.css    card system v3 (hex OVR badge, team crest, rarity materials r0-r7, hover stats panel, collection, draft grid)
  court.css    court/shot-chart base
  shotfx.css   live shot FX HUD, scoreboard, win-probability overlay
  pack.css     pack-opening overlay
  hexui.css    LAST stylesheet: cyberpunk "hex UI" layer (chamfered neon panels, top nav, versus banner, shop, live layout)
files/assets/js/
  cards.js     window.CV: CV.card() renderer, procedural cartoon art, team colours (TEAMC/PT_TXT), collection (localStorage)
  court.js / shotfx.js   live court + shot FX + win probability
  fx.js        GSAP/Lottie effects, hover tilt, slam animations
  pack.js      window.PK: manual pack opening (tear / zip / peel), Diamond+ pulls only
files/assets/vendor/        gsap.min.js, lottie_light.min.js (local copies)
files/assets/animations/    Lottie JSON (check-pop, confetti, glow-pulse, loading-ball, sparkle-burst)
tools/check.js              syntax check for every inline script + assets/js; warns if the mirror is stale
tools/calib.js              sim win-rate calibration harness
```
Stylesheet order is index `<style>`, then Google Font, cards, court, shotfx, pack, **hexui**.
`hexui.css` wins most conflicts on purpose.

## How the main script works (read this before editing index.html)

- **Global state** is `S` (`reset()` builds it). The phase is `S.ph`: `front | name | check | draft | map | shop | series | won | lost | over | champ`.
  The top tabs use `S.tab` (`draft | lab | col | hist`). The start menu uses the global `MENU` flag.
- **`render()`** rewrites `#app.innerHTML` from template strings on every state change. Handlers are inline `onclick="..."` strings.
- **Override convention:** the file is layered. A later `function foo(){}` declaration silently replaces an
  earlier one. Dead overridden copies were removed on 2026-12-15, but layering is still how changes are added.
  **New code and overrides go near the bottom of the last `<script>`, before the final line
  `reset();labReset();render();`.** To find the live version of a function, search for the LAST occurrence (`rfind`).
- `render` is wrapped at the tail: `const __r0=render;render=function(){... pkPost(); mxPost() ...}`
  (pack overlay mounting + sticky ✕ close buttons on every `.mo` modal).
- Several helpers are `const` arrow functions (e.g. `mkTeam`, `lastN`, `abbr`). You **can't** reassign them,
  and they are **not** on `window`, so code in `assets/js/*.js` can't see them unless you expose them explicitly.

### Key systems and where they live (search these names)
| Area | Functions / data |
|---|---|
| Draft | `spin`, `stop` (pack glue override), `pick`, `card(i)`, `board()`, `checkH`/`dropP` (keep or drop one) |
| Sim | `simGameG` (generator, possession loop), `simGame`, `mkTeam`, `SCH` (defensive schemes), `OFS`/`OFO` (offenses), `SIMK` constants |
| Tendencies | `TEND`, `TDC` (named-player overrides), `TDA` (archetype pools), `tendOf`, `tdInit`, `tdM` (FG% modifier hook), `tdRec` (streak tracking). Hooked into `simGameG` at `pc=cl(pc+tdM(...)` and `made=tdRec(...)` |
| Synergy | `syn(items,full)`, `syn.ALL`, `SYD` descriptions, `chem()`, `pow()` |
| Map | `webH()` (nodes, routes, shops, trophy shelf), `globeSVG()` + `gpj()` (orthographic Earth backdrop, cached), `medal()`, `caravan()` (iridescent shop badge), `tcol()`/`TCOL` (team colours) |
| Team header | `teamBar()`, `hudP()` |
| Series screen | `vsBan()` versus banner, `ctlH()` speed controls, `live()` + `ctLive()` (court/stats, tabbed on phones via `S.lvT`) |
| Squad popup | `squadM()` with tabs `S.sq` = `min | ros | off | syn`; `lockIn()` before a series |
| Shop | `shopH()` (tabs `S.shT` = `mk | up`), `mkGen`, `mkBuy`, `SH` items |
| Spoils / perks | `wonH()`, `slotUI`, `PERKS`, `perk(k)` |
| Scouting | `scoutC()` (docked sheet), `hovSel()` |
| Cards | `CV.card({p,rr,ovr,slot,icon,archetype,desc,cls,onclick,locked,chips})`. `ovr:null` shows `??` (unrevealed draft card) |

Rarity index `rr = rar(ovr)`: 0 Iron, 1 Bronze, 2 Silver, 3 Gold, 4 Diamond, 5 Emerald, 6 Galaxy Opal, 7 Dark Matter.

## Pitfalls that already caused bugs

- **CSS class name collisions.** `.ctw` and `.ct` belong to the live court. Naming a map class `ctw` made the
  shot chart flash grey, and a wrapper class `ct` forced it to a fixed 560px height. Grep a class name before reusing it.
- Inserting text with Python `str.replace` on a comment marker hit an identical marker in the `<style>` block first.
  Use unique anchors and check `count()==1`.
- After editing, run `node tools/check.js` (a syntax error blanks the whole game).
- The game also runs as a claude.ai artifact, where `confirm/alert/prompt` are blocked. Use `tap2(key,msg)` (tap twice) instead.
- Files have CRLF line endings (git autocrlf), so multi-line anchors need `\r?\n`.
- Don't use `sed` with a `|` delimiter on patterns that contain `||`.

## Testing

The old Playwright tests were not carried over. Test in the browser preview instead: start the "game" preview and drive
the game from JS (`MENU=false; reset(); startDraft(GMO[0]); ...spin/tick/stop/pick..., nameGo(), playSeries(0,0), lockIn(),
S.pop=false; skipSeries(); skipSeries()`). Collect `window` errors and expect `[]`. Hard-reload after CSS edits, because
the preview caches stylesheets.

## Balance knobs
`SIMCAL` (win-rate calibration), `FATK` (fatigue: drain, bench recovery, overworked threshold 88, between-game carry),
`SH` (shop prices, ~$35-45 per point of team power), `mkPrice`, `PKT`/`PKS` (perk tiers and sell prices).
`pow()` power: +1 is about +5% win chance per game.

## Design rules (from the owner)

- Vanilla JS + GSAP + Lottie + Canvas/SVG only. No React or build tooling. Respect `prefers-reduced-motion`.
- **No real photos or realistic likenesses of real players.** Cards use original procedural cartoon art.
  `window.PHOTO['Name']=url` is a hook for licensed art only.
- Take inspiration from references (NBA 2K MyTEAM, Pokémon full-art cards, Showdown globe, cyberpunk hex UI kits),
  but **never copy their logos, branding or assets.**
- **Screens should fit without scrolling. Switch tabs instead** (squad, shop, live game, collection, draft all do this now).
  Long lists inside one panel may scroll.
- Gacha feel: glowy buttons, packs for Diamond+ pulls only, big slams for rare moments.
- Condensed display font: `var(--fd)` (Barlow Condensed via Google Fonts, falling back to Arial Narrow).

## Git

Work on `master` (local only, no GitHub remote yet). Don't push to `main` unless the owner asks.
Commit as `-c user.name="Claude" -c user.email="noreply@anthropic.com"`. Sync the mirror before committing.
The owner play-tests through the public claude.ai artifact above. Publish only when they ask.

## Open ideas
- Prospect Lab becomes its own game mode later (for now it is a one-use shop unlock for the Gauntlet).
- Consider splitting `index.html` into modules (state, sim, ui).
