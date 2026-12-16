# Collection 01 verification report

The four public entry points opened with their own titles and experiences. The project owner also confirmed initial recognition of the printed No.004 postcard on an iPhone. The remaining checks below were browser tests or simulations.

## Published views

The README uses 3:2 screenshots from the deployed 3D views. Each link in the middle column opens the source experience.

| Postcard | Screenshot source and state | Browser checks |
| --- | --- | --- |
| [No.001](https://carrie8348.github.io/little-lund/ar/) | [Library](https://carrie8348.github.io/little-lund/) in summer | Start AR, camera permission fallback and summer selection |
| [No.002](https://carrie8348.github.io/little-lund/002/ar/) | [Cathedral](https://carrie8348.github.io/little-lund/002/) exterior at noon | 3D fallback with camera access denied and bell interaction |
| [No.003](https://carrie8348.github.io/little-lund/003/ar/) | [Kulturen](https://carrie8348.github.io/little-lund/003/) with the Thomander house open | Enter and exit 3D, select the house and open its furnished rooms |
| [No.004](https://carrie8348.github.io/little-lund/004/ar/) | [Botanical Garden](https://carrie8348.github.io/little-lund/004/Preview.html) with the full greenhouse and grounds | Scanning guidance, mode changes, sound preference and five plant activities |

## No.004 release checks

- **Navigation.** At 390 × 844 CSS pixels, the scanning frame and moving line appeared. Back to AR measured 56 pixels high and secondary controls measured 44. Exit worked from both modes. A fresh session retained the mute preference.
- **Discovery.** The greenhouse frog clue and five plant choices were accessible. Checks covered the waterlily load swap, male and female cycad structures, cacao processing through the chocolate pour, both palm comparison views and biographies, and watering the golden barrel cactus through seven blooms. Flowering is an artistic time compression.
- **Tracking.** The [target record](../../../004/ar/target-lock.json) identifies the 1927 × 1367 postcard. The compiled file contained one target with 13 matching levels. A simulated interruption retained the pose at 210 ms and released it after 260 ms.
- **Field coverage.** The initial iPhone result covers recognition. Low light, prolonged tracking loss and the full interaction sequence on physical devices remain unverified.

## Documentation scope

The showcase update is limited to the root README, these four screenshots and this report. The [technical guides and credits](../../../README.md#code-and-technical-guides) remain in the root documentation.
