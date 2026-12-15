# Kulturen V0.6.1 · Townhouse patch

The desk interaction lasts 8.7 seconds. Reading precedes one page turn at 2.55–3.41 s. The reader looks towards a separate sheet and makes five ink marks starting at 5.22 s. The pen is an interpretive wooden dip pen. Its recorded Foley is actual pen writing, without a verified historical nib type.

The six-second coffee action grasps the original jug before lifting. The handle rotates towards the server. The round lower edge of the tilted rim is the outlet because the approved jug has no projecting spout. Tilt peaks at 55.4 degrees. The stream and sound run from 2.36 to 4.12 s. The jug lands at 5.22 s. The receiving cup keeps its outer profile. Its solid top was opened to make the rising liquid visible. Steam uses three low-opacity ribbons. Ink and fill reset for replay.

## Evidence
- Inspected front, side and detail software renders of both scenes. These views omit some walls and do not simulate browser transparency. The existing camera and controls are unchanged.
- verify-patch.mjs samples two consecutive plays per action at 60 Hz. It checks a single turn, the pen tip path, handle grip, stream alignment with the rim and cup, rising liquid, cleanup and replay.
- Rendered the production Web Audio graph with node-web-audio-api 2.3.0 and listened to both full cues, with monitoring gain. Confirmed one turn, five separated writing sounds, contact, flow and set-down. Timing was checked against scene samples, not measured at a physical phone speaker. No live iPhone or browser capture in this patch.
- Compared embedded recordings with V0.6. Only book and coffee differ. The existing duplicate-action guard and single-voice engine are unchanged. The simulated offline UI and room checks passed. No proof of collision-free geometry at every orbit angle is implied.
