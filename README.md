# LITTLE LUND

*Bringing local heritage to life, one postcard at a time.*

LITTLE LUND is an independent interactive cultural tourism project that transforms physical postcards into miniature augmented reality experiences inspired by Lund, Sweden.

## Collection 01 — Discover Lund

<table>
<tr>
<td width="50%" valign="top">
<a href="https://carrie8348.github.io/little-lund/ar/"><img src="docs/assets/collection-01/001-library.jpg" width="100%" alt="Lund University Library covered in green summer ivy"></a>
<p><strong>No.001 — The Library</strong> · Nature<br>
<em>One postcard. Four seasons.</em></p>
<p>Light the windows of Lund University Library and watch the ivy change through four seasons.</p>
<a href="https://carrie8348.github.io/little-lund/ar/">Wake the Library in AR →</a>
</td>
<td width="50%" valign="top">
<a href="https://carrie8348.github.io/little-lund/002/ar/"><img src="docs/assets/collection-01/002-cathedral.jpg" width="100%" alt="Lund Cathedral with its twin towers and rounded apse"></a>
<p><strong>No.002 — The Cathedral</strong> · Time<br>
<em>One postcard. A thousand moments.</em></p>
<p>Ring the bells, watch daylight move across the stone and discover the astronomical clock.</p>
<a href="https://carrie8348.github.io/little-lund/002/ar/">Ring the bells in AR →</a>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://carrie8348.github.io/little-lund/003/ar/"><img src="docs/assets/collection-01/003-kulturen.jpg" width="100%" alt="The open Thomander house with furnished rooms and miniature residents"></a>
<p><strong>No.003 — Kulturen</strong> · Humanity<br>
<em>One postcard. Many lives.</em></p>
<p>Visit a croft and the Thomander home. Turn the spinning wheel or play a tune on the piano.</p>
<a href="https://carrie8348.github.io/little-lund/003/ar/">Step inside in AR →</a>
</td>
<td width="50%" valign="top">
<a href="https://carrie8348.github.io/little-lund/004/ar/"><img src="docs/assets/collection-01/004-garden.jpg" width="100%" alt="The glasshouses of the Botanical Garden surrounded by flower beds"></a>
<p><strong>No.004 — The Botanical Garden</strong> · Life<br>
<em>One postcard. A world in bloom.</em></p>
<p>Choose from five plants. Test a giant waterlily, make chocolate or coax a cactus into bloom.</p>
<a href="https://carrie8348.github.io/little-lund/004/ar/">Explore the garden in AR →</a>
</td>
</tr>
</table>

## A souvenir you can revisit

Each card offers a small invitation to look closer. Follow the ivy through four seasons, listen to the cathedral bells, compare a croft with a professor’s home or step inside the greenhouse. Visitors can revisit a place after leaving Lund and share it with someone who has never been there.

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

[Collection 01 verification report](docs/assets/collection-01/VERIFICATION.md)

Each experience resolves its own files. Serve the repository over HTTPS or use localhost for camera testing.

## Rights and credits

See the [Library photograph credit](ar/PHOTO-CREDIT.md), [seasonal audio notes](ar/AUDIO.md), [Cathedral architectural references](002/ARCHITECTURAL-REFERENCES.md), [clock references](002/CLOCK-REFERENCES.md) and [Kulturen recording credits](003/Audio.md). The Kulturen piano uses edited Salamander Grand Piano samples by Alexander Holm under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).

The [Botanical Garden postcard photograph](https://commons.wikimedia.org/wiki/File:Lund_botanical_garden_flowers.jpg) by Polibil and its postcard adaptation are shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The human miniatures are illustrative scale references. Review likeness rights before commercial distribution.

The bundled [Three.js](vendor/three/Three-LICENSE.txt) and [MindAR](ar/vendor/LICENSE-MindAR.txt) distributions retain their own notices. Third-party works remain subject to their respective terms. No project-wide licence is granted for the original artwork, postcard designs, text or code.

Concept, design & development by Carrie Qian.

Designed in Lund, Sweden.
