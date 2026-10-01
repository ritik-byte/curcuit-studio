# ADR-0002: avr8js characterization boundary and timing correction

Status: implemented for private feasibility; full Uno compatibility NOT established.
Date: 2026-09-30.

Pin avr8js 0.21.1, upstream commit bee6f0a94e0e27786f6bc21aee3c775849fb50fd.
No upstream package files are changed.

Tests identified that CBI consumes one cycle in this pinned engine while the
classic AVR core needs two. The adapter adds one cycle after avrInstruction and
before cpu.tick. It preserves independently calculated trace expectations.
This shim is part of the adapter version and must be reviewed on every engine
upgrade; removing it requires the same golden tests to pass.

Evidence:
- [Pinned instruction source](https://github.com/wokwi/avr8js/blob/bee6f0a94e0e27786f6bc21aee3c775849fb50fd/src/cpu/instruction.ts)
- [Microchip CBI cycle table](https://onlinedocs.microchip.com/oxy/GUID-0B644D8F-67E7-49E6-82C9-1B2B9ABE6A0D-en-US-23/GUID-B9B4CBBA-8957-496E-BF4E-94390ABC0955.html)
- [ATmega328P datasheet](https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf)

Observations use instruction-end cycle timestamps. No sub-instruction electrical
timing or whole-ISA correctness is claimed. Reset reconstructs CPU, memory,
peripherals, hooks and pending observations. Snapshot data is copied.

Update 2026-10-01: the guard admits characterized Arduino AVR 1.8.8 startup,
Timer0 and exposed GPIO/CPU registers. It rejects unknown/unsupported opcode
families, truncated operands, invalid fetch/flash/data/stack access and active
unsupported peripherals. Timer1/2 startup register values are retained without
running unobservable timers. A private loopback build endpoint is now exposed.
This is an execution guard for the documented profile, not static certification
of arbitrary C++, exhaustive instruction conformance or full Uno compatibility.

Rust WASM owns lifecycle, accepted progress, generation and event sequence.
The initial ABI uses scalar exports and one instance per run, with no imports,
callbacks or wasm-bindgen dependency. This is a smaller implementation of the
approved Rust/JS boundary. Bounded batches now pass identical trace tests.
The adapter contains no custom AVR instruction interpreter.

Rust now owns topology validation, net resolution, scheduled input ordering and
same-boundary input settlement. Actual compiled firmware, ten fresh Chrome/Edge
traces and Worker throughput checks pass. Phase 0 is accepted; Phase 1 evidence
is recorded in PHASE1_ACCEPTANCE.md. Physical equivalence remains unclaimed.
