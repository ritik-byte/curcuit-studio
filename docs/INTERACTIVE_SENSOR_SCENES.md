# Interactive scenes for working sensors

The landing page and workspace Examples offer five additional wired labs. Each
uses actual compiled Arduino reads and LiquidCrystal output, with Serial output
as a second monitor. Select a lab, Build sketch, Run, then drag its sources with
Select (V). Movement changes sensor inputs through the existing ordered queue;
the UI does not write readings directly to the LCD.

## Building your own circuit

The workspace toolbar has a **Test objects** button. It opens a searchable object library, with cards like the component library,
even before a sensor has been added. Add an actual supported sensor
through **Components** first, wire it to the MCU and configure its pins in your
sketch. Then select Test objects and click Add or drag an object card onto the canvas:

| Palette choice | Use with |
| --- | --- |
| Target box | Ultrasonic reflection or a photoresistor shadow |
| Lamp | Photoresistor / light sensor |
| Heater | LM35, TMP36, NTC or DHT22 |
| Humidifier | DHT22 humidity |
| Gas source | MQ-2 |
| Person | PIR motion |

Choosing an object automatically enables the scene and places the object near a
suitable sensor. It does not replace the circuit or sketch. Objects are auxiliary
scene elements and need no electrical wires. The library selects the new object and the movement tool. Add buttons place it
near a sensor and fit the canvas; dragging places it at the drop location. Open
Properties to change its name, size, strength or power.
Multiple objects can be added, including heater and humidifier together.

Save/export preserves the initial arrangement. Build sketch, Run, and drag the
objects to test your code's Serial output or connected display. The sketch must
read the sensor and write to the chosen monitor. A display is not updated without
firmware. Stop before adding the first scene object to a circuit that is already
running without a scene; additional objects can be added during an active scene.

`npm.cmd run test:objects-scratch` verifies this path in Chrome and Edge starting
from an empty Uno: add and wire a DHT22 through the UI, discover all six palette
choices, place heater/humidifier without additional wires, save/reload, compile
a sketch, drag the heater, check independent Serial values and switch its power.
Evidence is saved in `docs/evidence/test-objects-scratch-e2e.json`.

| Lab | Interaction | Firmware measurements and display |
| --- | --- | --- |
| Light and shadow testing | Move a lamp, switch its power, or put a box between lamp and sensor | Photoresistor divider → real ADC → light ADC value on LCD/Serial |
| PIR motion testing | Move an enabled person into the marked zone | Active-HIGH GPIO → Motion/Clear on LCD/Serial; two-second hold |
| Temperature source testing | Move a heater near three independently positioned sensors | LM35/TMP36/NTC → separate ADC channels → converted temperatures on LCD2004/Serial |
| DHT22 climate testing | Move a heater and humidifier independently | Timed DHT22 protocol → installed DHT.h → temperature and relative humidity on LCD/Serial |
| MQ-2 gas leak testing | Move a gas source, change power/strength or alarm threshold | Analog level and active-LOW digital comparator → ADC/alarm on LCD/Serial |

## Source model

The version-1 scene extension now accepts optional source kinds `box`, `lamp`,
`heater`, `humidifier`, `gas`, and `person`. Old objects without a kind remain
boxes. Sources have optional on/off state and strength (0–100%). Ambient settings
can set temperature (-40–80 °C), humidity (0–100%), light (0–10,000 lux) and generic
gas level (0–1023). Imports validate these bounds.

One canvas world unit represents one centimeter; component drawings are
schematic, not physical-size models. Source and sensor centers determine a
declared influence of `strength/100 / (1 + (distanceCm/100)^2)`: full strength at
zero distance and half strength at 100 cm. This softened falloff is an educational
model, not a calibrated photometric, heat-transfer, humidity-transport or
gas-diffusion solver.

- Lamps add up to 1,000 lux times influence. An enabled box intersecting the
  lamp-to-sensor line blocks that lamp completely. Ambient light remains.
- Heaters add up to 75 °C times influence to ambient temperature. Values clamp
  to each sensor's supported range and round to 0.1 °C before ADC/DHT conversion.
- Humidifiers add up to 60 percentage points times influence. Humidity clamps to
  0–100% and rounds to 0.1%. Temperature and humidity channels are independent.
- Gas sources add up to 1,000 generic level units times influence. The sum clamps
  to 0–1023. This is not ppm or a chemical/heater model. The MQ-2 comparator keeps
  its independently adjustable threshold.
- Disabled sources have no field contribution. Disabled boxes cast no shadow
  and produce no ultrasonic reflection in the ideal scene.

No noise, response lag, moving air, material-dependent reflection, sensor
tolerance or source energy consumption is modeled. The fields provide predictable
firmware experiments; they do not replace physical sensor calibration.

## PIR motion

Scene PIR mode begins clear, including when a stationary person is present.
A changed enabled person's position/size or appearance inside a 120-degree
forward zone within 300 cm triggers motion. Sensor rotation rotates the zone.
Non-person sources and motion outside the zone do not trigger it.

The runtime holds HIGH for 32,000,000 cycles (two seconds at 16 MHz). Additional
movement retriggers that deadline. Timing is independent of browser timers;
pause freezes it. Expiry drives LOW and emits an active-state event for the
canvas. Recorded input events reproduce the same behavior with the saved scene.
These are declared generic PIR assumptions, not a specific module's optical or
warm-up specification. Manual mode keeps its original explicit control.

## Lifecycle and validation

Initial inputs are derived in the hardware planner, so reload/reset match the
canvas. Live edits do not rebuild firmware or modify the saved electrical circuit.
Changes are recorded as ordered accepted sensor inputs. Reset/Stop restore saved
sources. Move sources while stopped, then save/export to retain a new initial
arrangement. The original manual examples remain available; scene-driven primary
controls are hidden or disabled to prevent competing inputs.

`node scripts/compile-interactive-sensor-fixtures.mjs` builds all five sketches in
the isolated Arduino builder, recording hashes and dependencies. Unit tests cover
falloff, power, shadows, independent channels, bounds, rotated PIR geometry,
persistence and validation. Compiled tests cover LCD/Serial output, live changes,
reset and PIR expiry/retrigger replay at two instruction quanta.

`npm.cmd run test:interactive-sensors` tests all five labs in isolated Chrome and
Edge profiles: real builds, mouse dragging, LCD/Serial, power/shadows or paused PIR
retriggering, reset, immutable circuits, accepted inputs, retained heap and active
graphics-context limits. Evidence is in `docs/evidence/interactive-sensors-e2e.json`
and `scene-{kind}-{browser}.png`. All 194 automated tests and TypeScript validation
also passed. The existing memory regression is `npm.cmd run test:canvas-memory`.
