# assets

```
assets/
  vendor/       third-party libraries (GSAP, lottie-web) - see vendor/README.md
  animations/   local Lottie JSON files (generated, original artwork, no third-party license)
  css/          cards.css, court.css, shotfx.css
  js/cards.js   premium rarity cards + cartoon avatars (window.CV)
  js/court.js   full-court renderer (window.PC)
  js/shotfx.js  shot FX, win-probability overlay (window.SF)
  js/fx.js      the FX layer (window.FX) - all GSAP/Lottie usage lives here
```

## Animations
| File | Used for |
|------|----------|
| `loading-ball.json` | looping basketball while spoils/lab/series are rolling |
| `check-pop.json` | "Fight won" banner check mark |
| `glow-pulse.json` | perk offer + gauntlet-cleared glow, Legendary reveal aura |
| `sparkle-burst.json` | rare reveal burst, heavy slam landings |
| `confetti.json` | series won / gauntlet cleared |

## How FX works
* `FX.tag(name,{size,loop,fallback})` returns an inline placeholder; `FX.post()` (end of `render()`) seats the Lottie, keyed so it survives re-renders.
* GSAP: draft slam (rarity-specific), pack -> tear -> 3D flip reveal for Diamond+ pulls, menu/modal transitions, card hover tilt.
* Progressive enhancement: if GSAP/Lottie/JSON are unavailable (blocked, or opened via `file://`, where Lottie is skipped), the original CSS animations and emoji fallbacks are used.
* Honours `prefers-reduced-motion` (no particles/confetti/transitions, reveal shows instantly).
* Uses its own RNG; never calls `Math.random`, so gameplay randomness is unchanged.
* Test locally: `cd files && python3 -m http.server 8000`.
