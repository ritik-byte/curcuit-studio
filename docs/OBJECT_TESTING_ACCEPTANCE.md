# Interactive ultrasonic object testing

Canvas rendering now releases retired graphics contexts and label styles on
redraw. See [memory regression evidence](CANVAS_MEMORY_ACCEPTANCE.md) for the
Out of Memory fix and Chrome/Edge checks.

Open **Ultrasonic object testing** on the landing page or in Examples. Build
sketch, Run, and drag the yellow target using Select (V). The included sketch
measures the sensor's timed Echo with `pulseInLong`, then writes the result through
Serial and the LiquidCrystal library to the wired LCD1602. No monitor reading is
assigned directly from target coordinates.

Properties contains **Use movable objects**, a target selector, add/remove
controls, object names, positions and dimensions. Up to 32 rectangular target
objects can be created. They are separate from electrical components, so targets
remain movable while the circuit and source are locked during a run. Arrow keys
move the selected target by 5 cm; Shift uses 20 cm. Pan and zoom do not change
measurements. Fit includes targets in the visible bounds.

## Geometry and model limits

Object-testing mode uses one canvas world unit per centimeter. These are schematic
coordinates; circuit component drawings do not represent actual physical size.
The sensor's measuring origin is its front face (local x=70, y=12) and its forward
direction is upward in the unrotated diagram. Rotating the sensor rotates the
sensing area.

Targets are clipped against a 15-degree cone in the 2D plane. The closest surface
point within the cone wins; a nearer target occludes farther targets. Distances
are rounded to 0.1 cm and passed to the existing 58 µs/cm Echo timing model.
An empty cone, a target behind the sensor, a nearest surface closer than 2 cm,
or a nearest surface farther than 400 cm produces no echo. The cone angle and
perfect reflectivity are explicit simulator assumptions, not a calibrated
acoustic field.

This is an ideal 2D environment for testing firmware decisions and outputs. It
does not model 3D meshes, surface materials, multipath reflections, temperature,
sound attenuation, moving-target Doppler effects or noise. Electrical components
and wires are not automatically treated as physical obstacles. Other working
sensors now have optional [interactive source scenes](INTERACTIVE_SENSOR_SCENES.md):
light and shadow, PIR motion, heat, humidity and gas. The original manual controls
remain available with the scene disabled.

## Persistence and lifecycle

Initial objects are saved/exported under `extensions["bytelab:range-scene"]`, with
version, enabled state and bounded object dimensions/coordinates. Imports reject
invalid scenes. Firmware initialization derives each ultrasonic sensor's distance
from the saved scene in the Worker.

During Running or Paused, scene changes update live geometry and schedule changed
sensor distances through the existing ordered input queue. No firmware rebuild
is needed. The currently active Echo pulse retains its original sampled distance;
the next trigger uses the new one. Pause freezes cycles, and queued changes apply
after Resume. Reset/Stop restore saved object positions. Live motion does not
overwrite the saved project. To save a new initial arrangement, move targets
while stopped, then save/export.

Trace exports retain the immutable initial scene and accepted distance inputs
with their cycles and sequence numbers. Replaying those inputs reproduces
firmware readings; the trace does not contain a complete object-motion animation.

## Validation

- `node scripts/compile-object-testing-fixture.mjs` compiles the supplied sketch
  through the isolated Arduino builder and records hashes and its LCD dependency.
- Geometry tests cover surface distance, nearest-object occlusion, rotation,
  independent sensor poses, cone edges, 2/400 cm boundaries, no-echo cases,
  persistence and malformed scene rejection.
- Compiled-firmware tests check Serial and LCD readings at 50/20 cm and No echo,
  deterministic event replay at two instruction quanta, and reset to 50 cm.
- `npm.cmd run test:object-testing` uses Chrome and Edge to verify landing-page
  launch, scene save/reload, real mouse dragging, keyboard movement, zoom,
  add/remove targets, Serial/LCD output, out-of-cone timeout, paused motion,
  reset, accepted distance inputs and unchanged electrical components with a
  single sketch build. It runs in isolated browser profiles.
- All 184 automated tests and TypeScript validation passed. Browser results are
  in `docs/evidence/object-testing-e2e.json`; screenshots are saved alongside it.
