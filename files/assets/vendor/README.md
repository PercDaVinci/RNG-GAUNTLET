# Vendored libraries

Each library exists exactly once in the project. Loaded via plain `<script src>` tags (no bundler, no npm).

| File | Library | Version | License |
|------|---------|---------|---------|
| `gsap.min.js` | GSAP core | 3.15.1 | GSAP "Standard no charge" license - https://gsap.com/standard-license |
| `lottie_light.min.js` | lottie-web (light build, SVG renderer only) | 5.13.0 | MIT |

To upgrade: replace the file, keep the same name, and run the game over http(s) to confirm `FX.ok` is true in the console.
