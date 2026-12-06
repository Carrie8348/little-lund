# Phase 03 verification

## Implemented

- A dedicated mobile-first camera entry point, bundled MindAR runtime, and one Three.js anchor for the entire approved miniature and all seasonal effects.
- A transparent WebGL canvas layered over the live video. The model's up-axis follows the postcard normal, with scale calibrated to the target aspect ratio.
- The V0.4.1 wake sequence, seasonal controls and lighting. Loss hides the MindAR group and pauses its animation time. Return restores the same sequence and finishes a short scale settle. Exit stops camera tracks, shuts down rendering and removes the resize listener.
- The development-only compiler runs locally, records the exact PNG hash and generates the target binary and feature report together. No public deployment or QR code was created.

## Verified

- Desktop Chrome successfully compiled an offline synthetic PNG fixture and exposed both downloads. This checked the actual browser compiler, including its feature report and binary re-import.
- The MindAR decoder parsed an existing test fixture with matching and tracking data. That fixture is outside this package and was never shipped as a postcard target.
- JavaScript syntax, preservation of the approved model sources, and the archive were checked. The only model-source change is an optional world transform for the original emergence clipping plane, used exclusively by AR.
- The offline preview was preserved from V0.4.1. The Phase 03 project root requires HTTPS or localhost for camera use. The vendored MindAR wrapper was adapted for guarded camera startup, shutdown and loading the already-validated target bytes. The detector and tracking algorithms were left intact.

## Approved borderless photograph

Desktop Chrome compiled the exact 1560 × 1008 approved PNG. The compiler re-imported the binary and recorded dimensions, feature counts and SHA-256 hashes in `ar/assets/target-lock.json`. An independent read of the saved binary with the bundled MindAR decoder confirmed a single target, matching and tracking data, and the original dimensions. The packaged PNG is byte-for-byte identical to the supplied file. The AR runtime already points at the new binary’s path, `ar/assets/targets.mind`.

Result: compilation and target loading passed. Live camera recognition, pose stability and physical-phone tracking remain to be tested over HTTPS. No deployment was performed.

## Phase 04 mobile AR patch

### Evidence from the original iPhone recording

Reviewed the 35-second recording from the existing published build. The model stays attached to the recognized postcard as it moves. The tabletop view shows the roof disproportionately, while shallower handheld views show more of the front. The volume analysis of the recording's audio stream returned −91 dBFS peak. This confirms silence in the recording. It cannot identify the device's output route, audio session or AudioContext state.

### Orientation

The original 90-degree local rotation was valid for placing the model's base parallel to a horizontal card. Under a steep look-down angle it foreshortened the front, and the same rotation on an upright card pointed the building's up-axis outward. The AR mount now computes a bounded pitch from the camera position in MindAR's target coordinates. It adapts only around the target's local horizontal axis, preserving anchor tracking, yaw, roll, and the shared transform for animations, lights and hit testing. The base's rear underside stays just in front of the card. The emergence clipping plane follows the resulting model transform. Head-on scans favor the façade with a slight view of the roof. Low-angle tabletop scans approach the original physically upright pose.

### Audio

The earlier Web Audio code tried to resume the context once at Start and dropped cues whenever it was still suspended or interrupted. The new AR path synchronously primes the same engine with a silent buffer during the trusted gesture, requests the playback audio session where the API is available, and tries recovery on camera startup, target acquisition, return to the foreground and subsequent user gestures. A recent cue can wait briefly for the context to start. Mute, lost tracking, backgrounding and exit cancel pending sound. The recording establishes the symptom. The exact iPhone-level cause remains unconfirmed.

### Verification status

- Simulated five camera/target poses including tabletop overhead, oblique and low angles, plus upright and tilted handheld views. Checked coordinate transformations, façade exposure, base-plane clearance and pitch smoothing.
- Simulated a delayed/suspended and interrupted AudioContext. Checked gesture priming, recognition, emergence, wake and season-change cues, mute/unmute, tracking-loss fade, hidden-page cancellation, recovery and cleanup. Separately checked seasonal scheduling, loss and reacquisition.
- The previous iPhone recording was reviewed. This updated package has not been run on a physical iPhone or deployed. Re-test on the same handset with the postcard flat, upright, and moving between the two positions. Test audio from Start through scan, wake, seasonal sounds, season change and mute/unmute.
- The published URL, QR and postcard artwork were not modified. The existing target, vendors, 3D source, UI and standalone preview remain byte-identical to the Phase 03 package.

### Modified files

- `ar/ar.js` wires the adaptive mount and AR audio lifecycle.
- `ar/card-pose.js` defines the new local pitch, smoothing and base clearance.
- `ar/soundscape.js` handles startup, playback-session preference, recovery and short-lived queued cues. Sound synthesis is unchanged.
- `AR-VERIFICATION.md` records this patch and its test results.

## Mobile tracking and Explore in 3D

Reviewed the 21-second iPhone recording. The previous build loses the miniature and displays the reacquisition prompt at several points while the phone and postcard move. A screen recording does not expose pose samples, so it cannot isolate how much jitter came from the tracker versus hand motion. The prior build rendered every MindAR pose immediately and hid its anchor as soon as MindAR reported a lost target.

MindAR's minimum cutoff stays at 0.001. Its beta is now 650 instead of the bundled 1000, and warmup tolerance is three frames instead of four. The existing four-frame miss tolerance is unchanged. The renderer filters position, quaternion rotation and scale separately, responding faster to larger pose changes. The model holds the last measured pose for up to 240 ms after the last valid update. A short gap blends toward the restored pose without hiding the building. A longer gap hides it, then places it at the newly measured pose with the existing short scale recovery. During the grace period the retained pose is an estimate and can briefly lag a moving card.

After recognition and awakening, **Explore in 3D** moves the same miniature into the existing Preview renderer and touch controls. It releases the camera and its tracking session. One finger orbits, two fingers pinch to zoom, and **Reset View** restores the starting view. **Back to AR** restarts the camera and requests the postcard again. The same miniature and sound scheduler persist across modes, so the selected season, already-awake state and mute preference carry over. The existing AR pitch logic now reads the filtered tracked pose.

### Verification status

- Node simulated position, rotation and scale jitter, faster following on a large movement, grace expiry and reacquisition.
- Synthetic touch pointer events drove the actual vendored OrbitControls. One-finger drag changed the camera angle and two-finger pinch changed camera distance.
- A simulated camera and renderer exercised the WebAR entry points for the unlock gate, camera release and restart, Reset View, preserved season/wake/mute, no duplicate recognition or wake cue, and Exit.
- These tests are simulations. The updated package has not been deployed or run on a physical iPhone. The previous recording was the only real-device evidence reviewed for this update.

### Modified files

- `ar/ar.js` — camera/Explore lifecycle and tracked rendering.
- `ar/tracking-pose.js` — adaptive pose filtering and grace period.
- `ar/index.html`, `ar/ar.css` — the Explore canvas and mode controls.
- `src/studio.js` — renderer, observer and controls cleanup.
- `AR-VERIFICATION.md` — findings and verification status.
