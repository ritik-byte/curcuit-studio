# Feasibility fixtures

uno-led-button.project.json is the initial structural contract fixture. Structural
validation permits an incomplete wire graph during editing; electrical/topology
validation before Run is a separate Rust-core responsibility.

avr-programs.ts contains hand-encoded AVR instructions. Expected edge timestamps
are calculated from instruction-cycle counts, not captured from avr8js.
The adapter reports instruction-end observations, not sub-instruction silicon edges.

Reference: [Microchip AVR instruction manual](https://onlinedocs.microchip.com/oxy/GUID-0B644D8F-67E7-49E6-82C9-1B2B9ABE6A0D-en-US-23/index.html).

These small trusted fixture images are not Arduino CLI build results.
They establish neither compiler reproducibility nor arbitrary-firmware safety.

