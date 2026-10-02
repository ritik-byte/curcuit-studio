# Large-circuit workspace and PCB phase review

2026-10-02. The user reported failed component dragging, excessive canvas text and
fixed panels; requested movable/resizable windows and larger circuits; and selected
PCB design and routing as the next phase.

Inspection found body-only Pixi hit handlers obscured by decorative children,
canvas recreation during pointer interactions, fixed panel geometry, and a schema
restriction that rejected repeated component types even for layout-only projects.
The simulator maps each supported type to fixed Rust terminals, so merely removing
that restriction would silently alias repeated parts. Editing and execution limits
must be separated explicitly.

This phase repairs native pointer drag/cancel handling, adds persistent bounded
floating windows, compact information dialogs, repeated part placement, duplication,
and a larger validated editor envelope. Simulation rejects repeated electrical
models before terminal mapping. Existing projects remain compatible.

The PCB phase adds a separate placement/routing view saved with the project:
millimeter board outline, footprint assignment, two copper layers, schematic-net
ratsnest, manual pad-to-pad routes, undoable edits, basic geometry/connectivity
checks, and SVG/BOM export. Generic footprints are explicitly conceptual and flagged
for verification. Export is for review, not fabrication: no Gerber, autorouter,
impedance, thermal, copper-zone or manufacturing certification is implied.

Reference workflow: [KiCad PCB editor](https://docs.kicad.org/7.0/en/pcbnew/pcbnew.html).
Net connectivity, physical placement and design-rule checks are separate concerns;
a successful editor operation alone does not establish electrical correctness.

Acceptance will exercise actual pointer dragging over artwork, cancellation and
undo, floating-window movement/resizing/reload/viewport recovery, repeated-part
save/import, circuit-net routing restrictions, stale routes, board bounds and
clearances, with browser evidence and the existing simulation regressions.

## Verification & Acceptance Evidence

Executed `scripts/verify-pcb-workbench.mjs` on both Chrome and Edge:
- **Canvas Component Drag & Drop**: Native pointer capture across decorative artwork, smooth movement, Escape cancellation, and undo/redo (`Ctrl+Z`).
- **Draggable & Resizable Floating Windows**: Persistent floating geometry (`localStorage`), 8-direction resize handles, keyboard navigation, header drag handles, focus z-index raising, and viewport clamping above transport controls.
- **Info Icon Popups**: Compact `ⓘ` dialogs for component terminals and workspace capabilities, replacing canvas clutter.
- **PCB Design & Routing**: Dedicated PCB view (`.mode-pcb`), millimeter board sizing, concept & standard footprints, net-based airwire ratsnest, manual two-layer copper routing (Top Copper `#f06a64`, Bottom Copper `#5e9eff`), pad-to-pad routing tied to schematic nets, and interactive placement.
- **Design Rule Checks (DRC)**: Detection of unverified footprints, unrouted nets, net mismatches, board edge violations, and pad/track clearances.
- **Manufacturing & Review Exports**: Clean SVG export for visual review and Bill of Materials (BOM) CSV export.
- **Evidence Artifacts**: `docs/evidence/pcb-workbench-e2e.json`, `docs/evidence/pcb-workbench-chrome.png`, and `docs/evidence/pcb-workbench-edge.png`.
- **Regression Suite**: 95 TypeScript unit tests, 20 Rust WASM core tests, Clippy, `cargo fmt`, and full browser E2E test suites (`verify-workbench.mjs`, `verify-hardware-ide.mjs`) all pass 100%.

