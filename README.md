# LITTLE LUND

*Bringing local heritage to life, one postcard at a time.*

LITTLE LUND is an independent interactive cultural tourism project that transforms physical postcards into miniature augmented reality experiences inspired by Lund, Sweden.

## Collection 01 — Discover Lund

| Postcard | Story | Theme | Experience |
| --- | --- | --- | --- |
| **No.001 — The Library** | One postcard. Four seasons. | Nature | [Wake the Library](https://carrie8348.github.io/little-lund/ar/) |
| **No.002 — The Cathedral** | One postcard. A thousand moments. | Time | [Ring the bells](https://carrie8348.github.io/little-lund/002/ar/) |
| **No.003 — Kulturen** | One postcard. Many lives. | Humanity | [Step inside](https://carrie8348.github.io/little-lund/003/ar/) |
| **No.004 — The Botanical Garden** | One postcard. A world in bloom. | Life | [Deployed · Explore the garden](https://carrie8348.github.io/little-lund/004/ar/) |

## A souvenir you can revisit

Each card offers a small invitation to look closer. Follow the ivy through four seasons, listen to the cathedral bells or compare a croft with a professor’s home. Visitors can revisit a place after leaving Lund and share it with someone who has never been there.

In the Botanical Garden, choose any of five plants. Test a giant waterlily’s floating leaf, explore a cycad’s reproductive structures, turn cacao beans into chocolate, compare a wax palm with people or water a golden barrel cactus. The flowering reward compresses time for illustration.

![The Botanical Garden miniature](004/garden.png)

## How to explore

Scan the QR code, tap **Start AR Experience** and allow camera access. Frame the front of the matching postcard in even light. Choose **Explore in 3D** to set the postcard aside and rotate or enlarge the miniature. No separate app is required.

## Miniatures and historical interpretation

Soft surfaces, sculpted details and restrained movements give the models the character of handmade objects. In Kulturen, a turning page and a treadle connect the architecture to everyday work. The [room inventory](003/Kulturen_V0.4_References.md), [household stories](003/Kulturen_V0.5_History.md) and [character notes](003/Characters.md) distinguish source evidence from interpretation. Faces and performances are artistic studies.

This independent project claims no affiliation with or endorsement by Kulturen, Visit Lund, Lunds kommun or Lund University.

## Code and technical guides

JavaScript and Three.js render the miniatures. MindAR tracks the printed image, Web Audio plays locally bundled cues, and GitHub Pages serves the static files.

| Location | Technical documentation |
| --- | --- |
| Root, including `ar/`, `src/` and `vendor/` | [The Library](LIBRARY.md) · [AR checks](AR-VERIFICATION.md) |
| `002/` | [The Cathedral](002/README.md) · [Deployment](002/DEPLOYMENT.md) |
| `003/` | [Kulturen](003/README.md) · [Image target](003/ar/target-lock.json) |
| `004/` | [The Botanical Garden](004/README.md) · [Image target](004/ar/target-lock.json) · [Botanical references](004/SOURCES.md) · [Sound credits](004/AUDIO.md) |

Each experience resolves its own files. Serve the repository over HTTPS or use localhost for camera testing.

## Rights and credits

See the [Library photograph credit](ar/PHOTO-CREDIT.md), [seasonal audio notes](ar/AUDIO.md), [Cathedral architectural references](002/ARCHITECTURAL-REFERENCES.md), [clock references](002/CLOCK-REFERENCES.md) and [Kulturen recording credits](003/Audio.md). The Kulturen piano uses edited Salamander Grand Piano samples by Alexander Holm under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).

The [Botanical Garden postcard photograph](https://commons.wikimedia.org/wiki/File:Lund_botanical_garden_flowers.jpg) by Polibil and its postcard adaptation are shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The human miniatures are illustrative scale references. Review likeness rights before commercial distribution.

The bundled [Three.js](vendor/three/Three-LICENSE.txt) and [MindAR](ar/vendor/LICENSE-MindAR.txt) distributions retain their own notices. Third-party works remain subject to their respective terms. No project-wide licence is granted for the original artwork, postcard designs, text or code.

Concept, design & development by Carrie Qian.

Designed in Lund, Sweden.
