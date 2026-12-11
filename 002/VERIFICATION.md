# Final A6 test postcard verification

The approved 1495 × 1052 source was center-cropped to 1480 × 1050 pixels and tagged at 254 ppi, giving an exact 148 × 105 mm print size. The crop trims fifteen columns and two rows at the edges. Both towers, the entrance and the full visible cathedral are retained.

The bundled MindAR compiler exported and re-imported the new target from the exact packaged PNG. It reported 435 full-size matching features across all four quadrants, with 46 and 40 tracking features on the two tracking levels. Both file digests match the included target lock.

Desktop Chrome used a synthetic camera stream containing the finalized PNG. The actual MindAR pipeline loaded it, showed the A6 scanning guide, recognized it and rendered the cathedral with both towers and the base in frame. The model followed a test translation, rotation and reduction in image size. Removing the image restored the scanning guide. Returning the image reacquired the model. The HARNESS pages are excluded from delivery.

The AR application logic, models, audio, tracking and offline preview are byte-identical to the Phase 02 baseline. Physical A6 print and iPhone camera, audio and touch behavior were not retested this turn. No deployment was performed.

---

# Phase 02 verification

## Desktop Chrome with synthetic camera input

A development-only harness supplied a canvas stream with the included PNG to the actual camera entry point. The vendored MindAR detector loaded the packaged binary and tracked that feed. The harness did not inject pose matrices or replace the tracker. The harness and audio meter are excluded from delivery.

- Verified camera initialization, scanning guide, target recognition, tracked cathedral rendering and complete tower framing on the test feed.
- Verified the bells invitation, ringing, hidden-entrance invitation, clock transition, the clock-performance prompt and replay control. Verified the Explore invitation appears as its own dismissible hint.
- Hid the target during the clock performance and saw the scan guide after sustained loss. Restored the target and verified the Clock view and live performance controls recovered. No.001's adaptive smoothing and 240 ms display grace remain in the local tracking module.
- Switched from a tracked clock into Explore, observed camera removal, used Reset View and returned to AR, which reacquired the same Clock view. Checked that Midnight and mute persisted on a separate Cathedral-to-Explore switch.
- Measured a live bell signal of 0.22090 full scale and a live organ signal of 0.08968 in sample windows; mute produced zero output. This is a measurement at the browser audio destination, separate from listening on a physical speaker.
- Reopened the browser build after reducing the mount scale to avoid tower clipping when the test target fills the camera frame.
- The target compiled and independently decoded in the vendored MindAR compiler. Its 384 px and 192 px tracking levels have 41 and 27 features. The image and binary SHA-256 values match the included lock.

## Source and device scope

The Cathedral, astronomical clock, local effects and entrance modules were compared byte-for-byte against V0.3. The playback source includes the same synthesized content, with shared audio resume and pause handling. The offline preview bundle and local compiler were rebuilt and ZIP integrity checked. AR uses a transparent camera background and locally lit scene roots in the shared controller.

Physical iPhone/Safari testing was not performed. Camera permission on device, audio unlock and loudspeaker playback, actual finger pinch, motion jitter and tabletop/handheld behavior on a printed target require device verification. Desktop simulation does not establish tracking quality for the unapproved final photograph. No files were deployed and No.001 was left untouched.

## Progressive discovery patch

Desktop Chrome verified the first-time sequence in standalone Preview: the automatic Dusk peal kept the clock locked; explicit Ring the Bells showed interim feedback while the peal played; after completion, the entrance action and hint appeared; the clock opened with Bring Time to Life; starting the performance cleared the hint; returning kept the entrance unlocked. Chrome with a synthetic postcard camera feed and real MindAR verified the tracked AR initial, peal and unlock states plus preservation of unlock in Explore in 3D. A final exclusivity guard defers contextual hints while the initial Explore gesture guide is visible. This patch was not tested on a physical iPhone.

## Enhanced interaction visibility

Visually verified the rebuilt standalone Preview at 1280 × 720 for Ring the Bells, Discover the Clock, and Bring Time to Life. Each screenshot showed the centered 55 px button below its tooltip and arrow, clear of the 3D canvas. Checked that the peal feedback had no arrow and performance launch returned the action to the regular controls. Visually checked Explore in 3D at 393 px portrait width, including the handoff from the gesture guide to the main recommendation. The camera view uses the same recommendation component with its existing safe-area dock. Live camera AR and physical iPhone were not retested for this patch.
