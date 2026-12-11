# LITTLE LUND · No.001 — The Library

Phase 01 interactive Three.js prototype · V0.4.1

## Open the preview

Extract the ZIP contents directly into `/Users/hicarrie/Downloads/little-lund`. Open **Preview.html** in a WebGL-enabled browser. The standalone preview works offline and needs no server, dependency installation, or account.

Choose a season, then click the building or **Wake me up** after the entrance animation. Drag to orbit and scroll or pinch to zoom. **Day / Dusk**, **Transparent Preview**, **Replay Experience**, and **Reset View** help test the scene.

## Edit the source

Edit `index.html`, `style.css`, and the modules in `src/`. With Python 3, run `python3 -m http.server 4173 --bind 127.0.0.1` from the project directory and open [the local server](http://127.0.0.1:4173/). Alternatively run `node build-preview.mjs` to regenerate the double-clickable HTML. The static source uses relative paths and can later be hosted from a GitHub Pages project subdirectory.

| Module | Responsibility |
| --- | --- |
| `studio.js`, `preview.js` | Alpha renderer, lighting, camera controls, and preview UI |
| `miniature.js`, `library.js` | Ground anchor, scene assembly, and the library geometry |
| `art.js`, `ivy.js` | Procedural shapes, materials, instancing, vines and leaves |
| `seasons.js`, `decorations.js`, `particles.js` | Stockholm season selection, seasonal styles, objects and effects |
| `awakening.js` | Discovery, emergence, sleep, progressive lighting, replay |

The Three.js r160 dependency and its MIT license are included under `vendor/three/`. All miniature artwork is generated from code.

## Phase 03 · WebAR integration

The WebAR entry point is `ar/index.html`. Serve the project root on HTTPS, or use [localhost](http://127.0.0.1:4173/ar/) for a desktop development test. From the project root, run `python3 -m http.server 4173 --bind 127.0.0.1` for localhost. Keep relative paths intact when testing on GitHub Pages. There are no CDN runtime dependencies. The regular `Preview.html` still opens directly and needs no server.

The print and scan target is the approved borderless photograph, stored byte-for-byte as `ar/assets/postcard-front.png`. The AR page loads its compiled target at `ar/assets/targets.mind`. The accompanying `target-lock.json` records the SHA-256 hashes, dimensions and detected features. Print or display the supplied PNG at its original aspect ratio.

On HTTPS, start AR, grant camera access and scan the final postcard. Verify the reveal, tap to wake, switch through all four seasons, move the card, remove it from the frame, reintroduce it and exit. Start a second time to verify camera release and a fresh session.

## Seasonal soundscape

Use the speaker button in the camera view to turn sound on or off. The sound design, licensing and verification are documented in [ar/AUDIO.md](ar/AUDIO.md).

## Test sound from the offline preview

Open **Preview.html** directly in Chrome. The speaker at the upper left of the 3D view toggles sound and remembers your preference when local browser storage is available. Click **Replay Experience** with sound on to hear the emergence cue after the browser unlocks audio. Then click **Wake me up** and wait for an intermittent seasonal sound, or select a different season to hear the transition cue. Reduced-motion mode skips the emergence animation and its cue.

The offline preview embeds the existing sound engine and needs no camera, tracking, server or internet connection. Chrome showed its Audio playing indicator on the actual local Preview.html after Replay Experience.
