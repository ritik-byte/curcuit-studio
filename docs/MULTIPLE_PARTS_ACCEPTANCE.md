# Multiple-part simulation acceptance

Date: 2026-10-02. Local WSL2 app: http://127.0.0.1:8787.

## Problem and behavior

Previously, terminal numbers and live state were assigned by component type. A
second LED would alias the first, so Run explicitly rejected repeated electrical
models. Removing only that guard would produce incorrect circuits.

The runtime now builds a net graph keyed by component ID and pin ID. Breadboard
five-hole strips share nets within their own board instance; opposite sides and
columns stay isolated. Board ground aliases are intentional. Each LED branch,
input, analog sensor and actuator is validated and retains its own state. GPIO
D2–D13 is observed and executed on the real avr8js B/D ports. Unsupported GPIO and
peripheral operations still fail explicitly.

A six-component, seven-wire example contains Uno, two LEDs, two series resistors
and a breadboard common ground. Compiled Arduino code alternates red D13 and green
D12 every second. Open Examples → Red / green LEDs example → Build sketch → Run.
Existing saved circuits retain their IDs and need no migration.

## Supported instances

- LEDs: one dedicated resistor branch per LED, with one or more series 220-ohm
  resistors, on either side; source or sink GPIO connections, or a fixed 5V branch.
  Several independent branches may share a GPIO. State is Boolean, not current/brightness.
- Buttons and switches: independent GPIO or parallel contacts on one input;
  INPUT_PULLUP is required for an otherwise floating contact input.
- PIR modules: independent powered active-HIGH input levels. Conflicting active
  drivers or a contact tied to a PIR output are rejected.
- Potentiometer/LDR modules: independent values and ADC channels; power is verified.
  Two active analog outputs cannot share a channel. The existing ideal divider
  equations remain in use.
- Active buzzers: independent visual activity. Servo and relay modules: independent
  ideal angle/contact state. A4988/stepper instances: verified power, coils, STEP/DIR,
  static straps and independent ideal positions.
- Breadboards and text annotations: repeatable layout/conduction support as before.

The canvas reads LED, buzzer and input state by ID; buttons can be held directly on
the canvas, switches/PIR can be clicked separately, and property sliders target
the selected sensor. The footer reports the count of LEDs on. Reset clears every
instance and restores initial sensor/switch settings.

## Runtime ownership and bounds

Rust WASM continues to own lifecycle, instruction-boundary time, scheduling,
generation, replay ordering, and cycle/event/input queue limits. Its pure sensor
voltage functions are reused. The Worker-local TypeScript hardware planner owns
instance net validation; the runtime owns the per-ID payload/state maps and ideal
actuator updates. The legacy standalone Rust topology/robotics exports remain
characterization APIs; they are no longer the project net planner.

Input scheduling retains Rust's queue bounds and rejects conflicting duplicate
IDs before forwarding a scheduling placeholder. Accepted inputs and device events
carry component IDs. Outputs are indexed by GPIO so unrelated components are not
scanned on each pin observation. Partial trace events remain available on failure.

Editor limits remain 500 parts / 2,000 wires / 1 MiB. Runs retain the 60 simulated
second and 100,000 event limits. More parts generate more events, so event quota
can be reached sooner. The 200 LED/200 resistor test establishes independent state
at larger scale; it does not claim a real MCU can supply those currents.

## Verification

- 121 TypeScript tests pass, including independent GPIO LEDs, a 401-part circuit,
  shared output branches, sink LEDs, series resistors, button input IDs, independent
  PIR levels, analog values, repeated buzzers/relays/servos/stepper systems, reset,
  deterministic instruction quanta, and short/reverse/bypass/conflict failures.
- TypeScript typecheck passes.
- Chrome and Edge compile and run the six-part example, show different LED states,
  reset correctly, and run a ten-part circuit with two direct canvas buttons and
  two independently adjustable ADC inputs.
- Existing servo, stepper, relay, pause/reset, compiler diagnostics, panel, catalog,
  photo, PNG export and responsive-layout browser checks pass.
- [Multiple-part browser evidence](evidence/multiple-parts-e2e.json).
- [LED screenshot](evidence/multiple-leds-chrome.png).
- [Larger circuit screenshot](evidence/multiple-inputs-chrome.png).

Commands: `npm test`, `npm run typecheck`, `npm run test:multiple-parts`,
`npm run test:workbench`.

## Remaining fidelity limits

One Uno/Nano MCU per project. D0/D1 GPIO, hardware PWM, Servo.h/timer interrupts
beyond Timer0, serial RX, SPI/I2C, generic analog networks, arbitrary resistor loads,
current/thermal effects, motor mechanics and switched relay load solving remain
outside this profile. ESP32 and catalog parts labeled layout-only still need their
own engines/models. Breadboard power-rail artwork is not an electrical terminal.
Invalid or unconnected modeled parts still block Run with wiring diagnostics.
