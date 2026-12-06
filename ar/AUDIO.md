# LITTLE LUND seasonal soundscape

The sound toggle is in the upper-left corner of the camera view. Sound is on by default and the toggle preference is remembered on the same origin when browser storage is available.

## Sound sources and licensing

Every cue and seasonal effect is an original procedural Web Audio sound, synthesized locally from waveforms, filtered noise and envelopes in `soundscape.js`. The app uses no third-party recordings, music, paid assets, audio downloads or streaming. There are no third-party audio attribution obligations. The underlying WebAR vendor licenses are unchanged. Additional cost was 0 SEK.

Spring uses birds and soft air. Summer adds a bee pass, green-leaf rustle and garden insects. Autumn uses dry leaves, wind and distant bells. Winter uses Christmas bells, sleigh bells, wind and light chimes. Each sound is a one-shot under two seconds. The scheduler leaves several seconds of silence between playback and avoids playing the same effect twice in succession. Recognition and emergence cues run once per AR session, subject to tracking, visibility and mute. Reduced motion skips the emergence cue when it skips the visual emergence.

## Verification

- Desktop Chrome played the same audio module through a real AudioContext unlocked by a click. A Web Audio analyser measured audible-range signal below the gain ceiling.
- With simulated AR events, verified the awake gate, randomized scheduling, immediate mute including mid-fade, season switching, tracking-loss fade, reacquisition, hidden-page silence and context shutdown on Exit. The browser test accelerated the seasonal timers while checking the actual configured delay range. It did not use a physical camera.
- Confirmed byte-for-byte preservation of the approved PNG, target binary, offline preview, 3D assets, seasonal animation source and MindAR vendor runtime. The AR page adds the sound control and audio hooks only.
- Mobile handset and camera-tracking tests remain open. On the existing HTTPS deployment, open `/ar/` on iPhone Safari or Android Chrome. Tap **Start AR Experience**, scan the approved photograph and tap the model. Check the first-scan and wake cues, wait for a seasonal one-shot, switch seasons, and toggle sound. Then remove and reintroduce the target, background and reopen the tab, and exit AR. The recognition and emergence cues should stay quiet on reacquisition.
