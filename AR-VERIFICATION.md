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
