# 09 — Reusable Components & Open-Source Reuse Plan

## Reuse philosophy
Reuse stable engines and libraries where they fit; build the product-specific glue, schema, UX, validation and tests. “Open source” does not automatically mean compatible with every commercial/distribution model. Verify the exact version, license, dependencies, assets, notices, patent terms, and maintenance state before adoption.

## Candidate inventory (evaluate; not blanket approval)
| Need | Candidate | Potential use | Due diligence |
|---|---|---|---|
| AVR MCU simulation | avr8js | Browser/Node AVR8 simulation; potential Uno-class POC | Verify exact MCU/peripheral coverage, timing, license, maintenance, tests |
| MCU/SoC emulation | Renode | Broader embedded platforms and peripheral models | Check supported target, integration boundary, runtime needs, model fidelity |
| CPU/system emulation | QEMU | Selected supported architectures/systems | Not a universal MCU simulator; GPL and component licensing review |
| Analog/mixed-signal | ngspice | Established SPICE engine | License obligations, build/WASM feasibility, model compatibility |
| Browser SPICE reference | EEcircuit / ngspice-wasm | Study browser packaging patterns | Audit upstream maintenance, license, and limitations |
| Rust mixed-signal research | Repath | Evaluate architecture ideas/prototype suitability | Maturity, numerical validation, license, fit; not presumed production-ready |
| 2D rendering | PixiJS | Canvas rendering | License, accessibility strategy, performance |
| 3D rendering | Three.js | Later 3D view | Asset licensing and rendering budget |
| Code editor | Monaco | Firmware editor | Bundle size, worker/CSP configuration |
| UI | SolidJS | App framework | Ecosystem and team familiarity |
| Build tools | Arduino CLI / PlatformIO | Reproducible firmware toolchain | Board package pinning, license, network and sandbox policy |
| PCB/CAD references | KiCad, LibrePCB, FreeCAD, OpenSCAD | Later interchange/workflow research | Do not copy code/assets without license and architecture review |

## Build vs buy/reuse
**Build:** project schema, circuit graph semantics, component capability registry, adapter interfaces, deterministic scheduler contract, UX, trace format, conformance suite, project migration, sandbox orchestration.

**Reuse:** UI/rendering/editor libraries, compiler toolchains, established MCU/SoC simulators, SPICE solver, telemetry/observability infrastructure.

**Avoid in MVP:** own SPICE solver, own general MCU emulator, custom compiler, custom 3D engine, arbitrary user plugin execution.

## Component SDK contract
A component definition should declare:
- stable type and semantic version;
- display metadata and licensed assets;
- pins with stable IDs and electrical/digital capabilities;
- property schema with defaults and validation;
- simulation capabilities and limitations;
- model adapter identifier/version;
- editor footprint/rendering metadata;
- examples and conformance tests.

Keep presentation metadata separate from electrical/simulation semantics. A component can render without being simulatable, but UI must show that status.

## License governance
- Maintain `THIRD_PARTY_NOTICES.md`, SPDX identifiers, dependency lockfiles and SBOM.
- Record exact upstream URL, version/commit, license file hash, modifications and distribution method.
- Review transitive dependencies and bundled assets/fonts/icons.
- Legal review before distributing binaries or offering hosted access where obligations are unclear.
- Do not assume wrapping a library in a process or WASM boundary eliminates license obligations.
