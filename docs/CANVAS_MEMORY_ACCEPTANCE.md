# Canvas memory cleanup

Chrome reported an Out of Memory tab crash while using the ultrasonic object
testing scene. Repeated redraws reproduced an application resource leak even
before firmware execution.

The canvas removed old drawing containers with `destroy({children:true})`.
In the pinned Pixi implementation, passing an options object without
`context:true` does not destroy an owned GraphicsContext. Its generated geometry
remains registered with the renderer. Component replacement had the same issue.
Per-label TextStyle cleanup was also omitted.

All three drawing cleanup paths now explicitly destroy children, graphics
contexts and text styles. Shared textures are preserved. This releases retired
geometry immediately instead of waiting for the renderer's resource collector.

## Measured regression

`npm.cmd run test:canvas-memory` opens an isolated browser profile, warms the
scene, forces 240 pointer-driven redraws across animation frames, and measures
retained JavaScript heap after browser garbage collection. It also starts the
compiled LCD example, checks a 50 cm reading, and redraws while running.

| Chrome sample | Before fix: retained JS heap | After fix: retained JS heap | Before: active graphics contexts | After: active graphics contexts |
| --- | ---: | ---: | ---: | ---: |
| Warm | 144,588,084 bytes | 20,059,600 bytes | 3,483 | 181 |
| 120 redraws | 585,367,748 bytes | 20,686,936 bytes | 15,483 | 181 |
| 240 redraws | 1,025,962,752 bytes | 21,086,088 bytes | 27,483 | 181 |

Edge also retained about 20–21 MB with 181 active contexts through these samples.
These are measured JavaScript heap values, not total browser/process/GPU memory.
The regression asserts bounded retained heap growth and active resource counts,
along with a working LCD and no page errors/crashes. Results are recorded in
`docs/evidence/canvas-memory-before.json` and `canvas-memory.json`.

The object-testing browser suite verifies live mouse and keyboard changes,
Serial and LCD output, pause/resume and reset after this cleanup change.
TypeScript validation also passes.
