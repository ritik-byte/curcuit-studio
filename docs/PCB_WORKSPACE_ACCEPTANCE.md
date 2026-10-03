> Runtime update: the repeated-electrical-part restriction recorded in this milestone
> has been replaced by instance-based simulation. See [MULTIPLE_PARTS_ACCEPTANCE.md](MULTIPLE_PARTS_ACCEPTANCE.md).

# Large-circuit workspace and PCB phase acceptance

2026-10-02. Implements the user's requests for free component movement, reusable
parts, breadboards, information on demand, movable/resizable windows and the next
PCB design phase. Analysis: [PCB_WORKSPACE_REVIEW.md](PCB_WORKSPACE_REVIEW.md).

## Editor changes

Component dragging uses native pointer capture and explicit canvas coordinates.
Dragging over chip artwork works on both axes, including at different zoom levels.
Escape, pointer cancellation and focus loss cancel an incomplete move. A completed
move creates one history entry. Rendering reuses component artwork while positions
and wires update. Selection has a visible outline; double-click opens Properties.

Components, Properties, Code, Serial, Examples, Output, Help and Information are
floating windows. Drag their headers, resize from an edge/corner, or use arrow keys
on the header and bottom-right resize handle. Geometry persists in this browser.
Bounds adapt to a smaller viewport. View → Reset window layout restores defaults.
Window coordinates are relative to the viewport rather than an offset parent.

Routine guidance and component descriptions open through information icons. The
old permanent canvas message is removed. A compact status icon exposes the latest
message and changes to a warning icon on errors; status remains available to screen
readers. At 1600 × 1000, the circuit viewport is 1600 × 786, beginning at y=150,
compared with the prior approximately 1600 × 706 at y=218.

Repeated part types now have distinct identities. Add from the catalog, drag a
card onto the canvas, or duplicate the selected part with Ctrl+D. Position fields
and keyboard arrows remain available. The validated envelope is 500 components,
2,000 wires and the existing 1 MiB project file limit. One board per circuit still
applies. The AVR engine explicitly rejects repeated electrical model types before
terminal mapping; layout support does not imply arbitrary large-circuit simulation.

## Breadboards

Breadboards can be added repeatedly from Add Part or the library. Each board has
100 addressable holes: ten numbered columns, with a–e connected in each column and
f–j connected separately. The center gap, neighboring columns and different board
instances remain isolated. Decorative red/blue rail markings have no electrical
terminals in this miniature model. Wire endpoints through these strips are reduced
to electrical nets before the existing Rust topology checks run.

Examples → Breadboard blink example is fully wired and executes a real locally
compiled sketch. Build sketch → Run shows the D13 LED changing through breadboard
connections. This is a functional miniature breadboard, not a full-size physical
footprint or an analog circuit solver.

## PCB phase delivered

The PCB tab provides a separate board layout saved in the project extension
`circuit-studio:pcb`, preserving old project compatibility. It includes:

- Adjustable rectangular outline, 20–500 mm per side, and millimeter coordinates.
- Footprint placement, 0.5 mm snapping, rotation, pan and pointer-centered zoom.
- Concept footprints plus selectable 2.54 mm headers, 10.16 mm axial and 2.54 mm
  two-pin LED layouts. These nominal geometries require physical verification.
- Circuit-derived nets, including breadboard tie connections; unrouted connection
  lines disappear when valid pad-to-pad routes connect their groups.
- Manual routes with optional clicked bend points, top/bottom copper selection,
  0.15–3 mm track widths, and accessible endpoint selectors. Wrong-net connections
  are rejected. Through-hole pads connect layers; vias are not implemented.
- Undo/redo and project save/import/export for board placement and routes.
- Basic checks for board-edge clearance, pad/track clearance, same-layer crossing,
  changed circuit nets, missing endpoints, unrouted nets, footprint pin count and
  concept footprints. Clearance defaults to 0.25 mm. Checks bound computational
  work and explicitly report CHECK_LIMIT if the board exceeds that checking budget.
- BOM CSV and PCB SVG review exports in File. Breadboards conduct prototype nets
  but are not automatically treated as fabricated PCB footprints.

This is the first PCB placement/routing phase. SVG is a review drawing, not Gerber
or manufacturing output. Physical package verification, vias, copper zones,
interactive shove routing, net classes, impedance/thermal analysis and complete
fabrication DRC remain future work. Board checks do not certify manufacturability.
AVR simulation still runs the circuit's functional netlist rather than solving
PCB copper resistance, parasitics or arbitrary analog networks.

## Verification and evidence

Chrome and Edge passed actual pointer movement on both axes, zoomed dragging,
cancel/undo/redo, all six primary tool windows moving/resizing, window persistence,
small-screen recovery, repeated breadboards, catalog drag-and-drop, duplication,
PCB placement/routing, wrong-net rejection, PCB undo/save/reload and SVG export.
The Breadboard blink example compiled locally and ran in both browsers.

A 250-component circuit imported and fitted in approximately 1.2 seconds on this
host in each browser. This is an acceptance observation, not a universal benchmark.
Unit tests validate the full 500-component boundary and reject the 501st. Dedicated
model tests cover breadboard continuity/isolation, simulation duplicate rejection,
PCB extension validation, stale nets, overlap/crossing checks, rotation and BOM
references. All 107 TypeScript tests and 20 actual-WASM tests pass, along with
strict TypeScript checking. Existing robotics/workbench and application failure
regressions pass in Chrome and Edge.
The hardware/IDE suite also passed in both browsers. The control stress suite
passed 100 reset/stop cycles per browser with zero remaining simulation Workers,
approximately 60 fps, and control p95 of 20 ms (Chrome) / 19.5 ms (Edge).

Evidence: [workspace-pcb-e2e.json](evidence/workspace-pcb-e2e.json),
[circuit screenshot](evidence/workspace-chrome.png),
[breadboard screenshot](evidence/breadboard-chrome.png),
[PCB screenshot](evidence/pcb-chrome.png).

The earlier [WORKBENCH_ACCEPTANCE.md](WORKBENCH_ACCEPTANCE.md) is historical; this
phase supersedes its layout-instance restriction and breadboard artwork-only limit.
