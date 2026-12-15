# No.003 — Kulturen

[Open Kulturen](https://carrie8348.github.io/little-lund/003/ar/) · One postcard. Many lives.

## Runtime

The V0.6.2 scene includes both household interiors, six figures, the desk and coffee refinements and the crown correction. Start from `ar/index.html` on HTTPS or localhost. This entry loads the viewer markup from `../index.html`. Its import map resolves Three.js and the CSS renderer locally. MindAR reads `./targets.mind` at index 0. No other postcard directory is needed.

The camera uses filtered card transforms and a 240 ms grace period after the last sample. The inverse pose places the viewer in model coordinates, keeping the lights and picking rays in the same space. The selected house and open state survive mode changes. Room selection opens a camera-free detail view. Back to AR requests a fresh camera stream. Leaving the camera or hiding the page stops tracking and active sounds. The mute setting is stored locally.

## Printed image

[Target lock](ar/target-lock.json) records the source PNG and descriptor SHA-256 values, dimensions and feature counts. The original 1703 × 1208 RGB image in `ar/postcard-front.png` is unchanged. The embedded front image in the supplied print PDF matched all 6,171,672 decoded RGB bytes. The decoded RGB SHA-256 is `b16eb40a8b8391fc1e0945cc6c320e8cf506686ef0fe7f489a45d347287fd161`. MindAR imported one target with 401 full-resolution matches and 39 and 27 tracking points. The existing target was reused.

## Development and evidence

Run `node build.mjs` in this folder for the self-contained offline Preview.html. Run `node verify.mjs`, `node verify-patch.mjs` and `node test-motion.mjs` with Node 24. See [prototype checks](Verification.md). A local simulated camera using the postcard image exercised MindAR recognition, house switching, opening, a coffee hotspot and transfer to Explore. Test printed-card glare, motion, loss and reacquisition, Safari audio and thermal performance on physical devices.

- [Room evidence and limits](Kulturen_V0.4_References.md)
- [Activity references](Kulturen_V0.5_History.md)
- [Interpreted residents](Characters.md)
- [Audio sources, edits and licences](Audio.md)
- [Three.js terms](vendor/three/Three-LICENSE.txt) and [MindAR terms](ar/vendor/LICENSE-MindAR.txt)
