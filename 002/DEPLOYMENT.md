# No.002 development and deployment

This package is staged for **little-lund/002/ar/**. Nothing has been published.

## Open locally

- Offline studio: open **002/Preview.html** in a WebGL-enabled browser. It contains the cathedral, clock and audio. No camera, server or internet is needed.
- Local WebAR on a desktop: start a static server from the ZIP root, e.g. \`python3 -m http.server 8000\`, then open \`http://localhost:8000/002/ar/\`. Choose **Start AR Experience** and grant camera access. The landing-page **Explore in 3D** also works without camera access.
- Show **002/ar/assets/postcard-front.png** in full on a second screen or print it at **148 × 105 mm**, actual size, with the complete PNG visible. Disable borderless enlargement or any fit setting that crops the image. Avoid glare, start with the whole target in view and move it slowly.
- Phone testing requires HTTPS from the phone's point of view. A Mac's ordinary HTTP LAN address does not provide the phone with a secure camera context. Use an authorized HTTPS test location when ready.

## Approved test artwork and future replacement

The included 1480 × 1050 PNG at 254 ppi is the approved A6 landscape test artwork. The binary was compiled from this exact PNG.

1. Lock the exact front PNG that will be printed. Preserve its crop and aspect ratio.
2. Open **002/ar/tools/Compile-Target.html** in a current desktop browser. If the browser restricts local-file APIs, serve the package from localhost and open **/002/ar/tools/compiler.html**. Select the PNG, compile, and download **targets.mind** and **target-lock.json**.
3. Replace **002/ar/assets/targets.mind** and **target-lock.json** as a pair and store the approved PNG beside them. If the approved PNG uses a different filename, update the postcard link in **002/ar/index.html**. The runtime reads dimensions from the compiled target. No 3D source edits are required.
4. Verify the SHA-256 values in the lock, inspect feature coverage, and test the printed image in varied light, at oblique angles and after losing and reacquiring tracking. Calibrate AR scale from the physical print if needed.

## Future static hosting

When authorized, add only the packaged **002/** directory to the existing site root. Preserve the relative paths to **002/src**, **002/vendor**, **002/ar/vendor** and **002/ar/assets**. Use static HTTPS hosting that serves JavaScript modules and the binary target. The intended entry is **/little-lund/002/ar/** for the existing GitHub Pages project path. Nothing needs to be copied into the existing No.001 **ar/** directory. The Library URL and printed QR codes require no changes.

Build the standalone preview with \`node 002/build-preview.mjs\` from the package root. Build the offline target compiler with \`node 002/ar/tools/build-compiler.mjs\`. All runtime dependencies are local.
