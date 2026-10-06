# ByteLab measurement instruments

Implemented 2026-10-06; deployed to the local WSL2 app.

## Using the meter

Open **Instruments** in the top toolbar, **Simulation → Measurement instruments**,
or **Output → Open instruments**. The window can be moved and resized with the
same controls as the other workspace panels.

1. **DC voltage:** Run a supported code-free DC circuit. Choose red and black
   terminals from the selectors, or use **Pick on canvas** and click a pin.
   The display shows red minus black. **Swap probes** reverses polarity.
2. **DC current:** Select a component branch. This is non-invasive inspection of
   solver current, not a simulated series-connected physical ammeter. Supported
   DC branches are resistors, LEDs, motors and buzzers; battery supply current is
   also available starting with DC model v3. AVR LED branches expose
   the existing nominal current estimate; other AVR branch currents are absent.
3. **Continuity:** Stop simulation. The offline test isolates virtual sources and
   finds equivalent resistance through wires, breadboard strips, saved closed
   switches, resistors and the generic motor's 18-ohm winding. A path at or below
   30 ohms is marked continuous. Optional sound plays briefly when such a path
   is detected. Pushbuttons are released in this offline test.

**Hold reading** freezes a reading and its simulation timestamp. Mode/probe/branch
changes, project changes, reset, closing the panel, and stopping/failing simulation
release Hold. Paused samples are explicitly labeled. Escape cancels probe placement.
Placing probes does not add wires, change the saved project or create undo entries.

## Measurement boundaries

- Live terminal voltage currently uses the code-free DC solver. AVR terminal
  voltage and layout-only board measurements are unavailable, not zero.
- Different floating islands have no defined voltage difference. Same-island
  differences use the solver's reference. No physical meter loading is modeled.
- Continuity is a passive-network calculation with sources isolated, not a live
  ohmmeter connected to a powered circuit. Semiconductors and module internals
  are excluded. **OL** means no modeled passive path, not proof of physical
  electrical isolation. The internal-node limit is 128.
- Branch current uses the existing model, including motor back-EMF. No physical
  fuse, burden voltage, lead resistance, tolerance or AC/RMS behavior is modeled.
  Three displayed decimals are formatting, not a hardware accuracy specification.
- Readings are sampled simulation output. The worker sends only the requested
  terminals and supported branch readings while Instruments is open. Samples are
  UI telemetry and do not consume trace events or alter deterministic replay.
- For physical instrument conventions, see the official
  [Fluke multimeter guide](https://www.fluke.com/en-au/learn/blog/maintenance-monitoring/how-to-use-a-multimeter-guide).
  ByteLab's offline continuity workflow isolates sources virtually; actual
  resistance/continuity tests require the physical circuit to be de-energized.

## Validation

- 150 existing and new Node tests passed. New cases cover 9V polarity, a known
  voltage divider and Ohm's law, floating islands, reset, switch states, motor
  winding resistance, series/parallel equivalent resistance, breadboard strip
  isolation, and excluded source/semiconductor internals.
- After restricting telemetry to selected terminals, all 13 targeted DC and
  instrument tests passed. TypeScript and production web build passed.
- Chrome and Edge acceptance covers actual canvas probe placement during Run,
  unchanged wiring, positive/negative readings, Hold, paused state, continuity
  interlock, open/closed paths, motor winding, Escape, moving both axes, resizing,
  reset, actual AVR compilation/current, and mobile widths 320/390/768.
- Existing Chrome/Edge canvas wiring acceptance passed, including click/drag and
  touch wiring, breadboard terminals, bends, wire reuse, zoom, undo, save/reload,
  and preserving endpoints when components move or rotate.

Evidence: [browser results](evidence/instruments-e2e.json),
[desktop](evidence/instruments-chrome.png),
[mobile](evidence/instruments-mobile-chrome.png).
