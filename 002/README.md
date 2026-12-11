# LITTLE LUND · No.002 — The Cathedral
## V0.3 — The Hidden Astronomical Clock

Extract the ZIP and open **Preview.html** in a WebGL-enabled desktop or mobile browser. The preview bundles Three.js, controls, geometry, styling and lighting inline and makes no network requests. Desktop controls are drag, scroll, and the zoom buttons. On touch, drag with one finger and pinch with two. Reset View restores the opening camera angle. With the viewport focused, arrow keys orbit and plus/minus zoom.

Click a tower or **Ring the Bells** for a peal. Choose **Dawn**, **Noon**, **Dusk** or **Midnight** manually, or use **Play a Day** for one 30-second pass. **Stop Day** or a manual time selection cancels the automatic sequence. The sound toggle remembers the setting where the browser supports storage for local files. Sound is activated by a click or tap on an experience control.

After the first bell peal, look for the warm glow at the west entrance or **Discover the Clock**. **Bring Time to Life** starts the 18-second performance. **Replay Performance** restarts it. **Back to Cathedral** restores the previous time-of-day selection, camera and mute setting. Entering the clock ends any running **Play a Day** cycle at its current time.

## Source and coordinates

- `src/cathedral.js` builds the complete procedural exterior, display base and component hierarchy with Three.js.
- `src/preview.js` implements the studio, camera controls, tower picking and day playback.
- `src/time.js` implements the local effects and lighting transitions.
- `src/audio.js` synthesizes bell, environmental, organ and mechanical sounds.
- `src/clock.js` builds the standalone clock and contains its mechanical timeline.
- `src/entrance.js` adds portal hinges, light and the interactive entrance without editing the cathedral source.
- `index.html` and `style.css` are the editable page template.
- `vendor/three/` contains the local Three.js and OrbitControls modules and MIT license.
- `npm run build` regenerates Preview.html using Node.js alone. There is no dependency installation step.

The root is centered horizontally on the display base. Its origin is the underside of the base at **Y = 0**. Up is **+Y**, west and the main entrance face **+Z**, east and the apse face **−Z**, south is **+X**. The building footprint sits at **Y = 0.46**. The camera, floor and studio lights live outside the collectible root so an eventual AR implementation can attach just the collectible.

Tower bell pivots and a pigeon origin are named nodes. Doors, arch openings, roofs and major exterior volumes are individually named in the hierarchy. Window inserts use a dedicated material within the openings. Pigeons, bells, mist, wave rings, moon and stars are children of the collectible root. The CSS studio gradient and the shadow floor are preview-only.

See **CLOCK-REFERENCES.md** for sources and artistic interpretation, and **VERIFICATION.md** for test notes.

## Phase 02 WebAR

Open **ar/** on a local web server or future HTTPS host. See **DEPLOYMENT.md** for the approved A6 test postcard, target compiler and independent No.002 upload path. The approved V0.3 cathedral and clock are shared by the AR camera, Explore in 3D and the standalone preview.
