# LITTLE LUND / No.004 — The Botanical Garden

*One postcard. A world in bloom.*

Start at [the printed QR destination](https://carrie8348.github.io/little-lund/004/ar/). Use the matching horizontal postcard. Step Inside releases the camera and opens five plant choices. Explore in 3D opens the free garden view. Return to Greenhouse shows the habitat of the chosen plant. Back to AR reopens the camera. Either Exit control returns to the start screen.

![Approved miniature garden](garden.png)

## Implementation

Run `node build.mjs` in this directory after editing the source. It builds the offline Preview.html and the garden module used by ar/index.html. Serve this directory over HTTPS or localhost for camera access. The garden and experiments share a renderer, a gesture-unlocked audio context and the same V0.3.5 scene code. The independent camera tracker uses the No.003 tracking filters and 240 ms grace period. The phone should see a flat, unobstructed postcard in even light.

[Scientific references](SOURCES.md) · [Sound credits](AUDIO.md) · [Test notes](VERIFICATION.md) · [Target lock](ar/target-lock.json)

## Photograph and rights

[“Lund botanical garden flowers”](https://commons.wikimedia.org/wiki/File:Lund_botanical_garden_flowers.jpg) by Polibil, via Wikimedia Commons, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The postcard adaptation of this photograph is shared under the same licence. The supplied print PNG was used unchanged for tracking. The compiler creates internal grayscale scales. The PNG and compiled file are in ar/. The lock records their SHA-256 digests, dimensions and feature counts.

[Three.js](three/Three-LICENSE.txt) and [MindAR](ar/vendor/LICENSE-MindAR.txt) retain their own licences. No blanket licence is granted. The two static historical and sporting figures are educational scale references. Review likeness rights before commercial distribution. No endorsements or official partnerships are implied.

Concept, design & development by Carrie Qian.

Designed in Lund, Sweden.
