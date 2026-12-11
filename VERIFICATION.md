# Implementation and verification · No.001

## Architecture and visual decisions

V0.3.2 source and its executable preview were unavailable. The reconstruction follows the approved brief and available conversation notes. The stepped central and side gables, red brick, tall arched openings, entrance stair, balcony and facade ivy were checked against photos and reference material. The wings, fenestration, roof pitch, rear and side elevations, and planting beds are miniature approximations. The exact V0.3.2 silhouette and proportions remain open for visual comparison.

- [Facade photograph](https://upload.wikimedia.org/wikipedia/commons/b/b9/Universitetsbiblioteket_080508.jpg)
- [Frontal library photograph, Lund University Library presentation](https://koha.se/wp-content/uploads/2019/10/2019-Lund-Snorre-Briem-Hur-Lund-anv%C3%A4nder-Navet.pdf#page=1)

One architectural group serves four seasons. Spring's small, narrow leaf silhouettes expose the branch network. Summer has broader greens and a saturated flower palette. Its ACES exposure is 0.88 in day mode, with shadows retained and no extra light intensity. Autumn has the widest leaf silhouettes and dense red and amber ivy. Winter keeps mostly bare branch lines and adds snow, Christmas scenery and Advent stars. Leaf density, size, width, tint and lawn color tween on season changes. Seasonal props swap immediately.

The library rises through a clipping plane at the ground surface before it waits for input. Awakening staggers 50 window materials and enables season-specific animation. Reduced motion skips emergence, finishes lighting in one step and suppresses airborne and sway effects. The clock stops while the document is hidden. Repeated static geometry is batched, with instanced leaves, brick details and flower beds.

The alpha canvas sits over a CSS studio backdrop or checkerboard. Both are outside the 3D scene. The anchor contains the landscaping, model, seasonal geometry and effects. For a future MindAR phase, attach this group under an image anchor, calibrate postcard scale and orientation, bind track-found/lost to the controller and animation clock, transform the emergence plane with the anchor, and tune a localized contact shadow for the camera feed. Camera access and tracking remain outside this phase.

## Verification

- Node syntax checks passed for the editable modules. The offline preview was rebuilt from the same sources.
- Scene tests passed for the Stockholm default, discovery and clipping during emergence, the unlit sleeping state, staggered lighting, all four seasonal groups, persistence of lighting across switches, and reduced-motion replay. Settled ivy instance counts were 896, 2,578, 2,690 and 35 for spring through winter.
- Desktop Chrome rendered the offline file and displayed the winter emergence. See the final delivery note for additional desktop interaction checks if completed.
- Physical phone performance, thermal behavior, mobile Safari rendering and real multi-touch testing remain open. No paid services or assets were used.

The requested Downloads directory existed and was empty. This session received “Operation not permitted” when creating project files there. The final package contains the project files at its root for direct extraction into that folder.

## V0.4.1 seasonal motion

The current offline `Preview.html` opened directly in desktop Chrome. I used **Wake me up** in Winter, switched to Spring, Summer and Autumn with **Transparent Preview** enabled, then returned to Winter on the studio backdrop. The awake status and lit windows persisted during every switch. Snow, the drifting petals, the butterflies and bees, and the autumn leaves were visible in the preview.

Scene checks compared particle transforms and rotations between frames, insect movement and wing flaps, flower sway, bell and balloon swing, and separate tree-light twinkle phases. The checks also covered the awake gate, season changes, replay and reduced motion. All moving objects live inside the miniature's 3D hierarchy. Physical-device testing remains open.

The architecture, ivy source, palette settings, studio lighting, awakening code and preview UI match the approved V0.4 files byte for byte.
