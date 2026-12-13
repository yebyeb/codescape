# Contributing

Thanks for helping. Good first contributions:

- **Visual logic fixes.** Every scene must obey the design rules in the README (nothing floats, rivers come from the horizon, no empty gaps). Open an issue with scene, time and seed, or send a fix.
- **New scenes.** Add a scene to `src/core.mjs` (`SAHNE` table) and an English name in `src/index.mjs`. Keep it pure nature: no people, animals, buildings or symbols. Art must be drawn by code; no external images.
- **Performance.** Smaller SVG output for the same picture is always welcome.

## Before you send a pull request

```sh
node test.mjs            # renders every scene x time x seed; must print ok
node src/cli.mjs <scene> --time sunset --out out/   # look at your change
```

Output must stay deterministic: same scene, time and seed gives byte-identical SVG. Use the seeded random in `arac()`; never `Math.random()` or `sort(() => r() - .5)`.
