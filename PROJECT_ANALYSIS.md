# Circuit Studio — pre-development engineering review

Review date: **2026-09-30**  
Workspace: **C:\Users\rtkwi\Desktop\Simulation**  
Status: **Analysis complete; implementation not authorized.**

Read with [DEPENDENCY_AUDIT.md](DEPENDENCY_AUDIT.md). This report proposes changes; it does not supersede the supplied documents without approval.

Evidence vocabulary used throughout:

- **Verified fact:** observed in local files or cited upstream material.
- **Engineering recommendation:** proposed behavior, architecture or gate; not implemented.
- **Assumption:** temporary planning premise requiring confirmation.
- **Open question:** unresolved choice or missing evidence.
- **Risk:** a plausible failure and its consequence.
- **Unverified:** evidence was unavailable or no experiment was run.

No compiler, simulator, test suite, sandbox, benchmark or application was run. Metadata retrieval and document consistency checks are not product test results.

## 1. Executive summary

**Recommendation: approve a bounded feasibility slice first, then a private digital POC only if its gates pass.** The proposed product is technically plausible. The documents give a sound separation between product APIs, simulation, and presentation, but do not yet specify an implementable simulation profile or enforceable sandbox deployment.

The narrow POC should support one 16 MHz ATmega328P Uno profile, one external LED, one 220-ohm series resistor, one momentary button, wires, local project save/open, firmware editing, sandboxed compilation, GPIO feedback, and start/pause/resume/stop/reset. It should model a deliberately limited digital circuit, not analog current or physical device safety.

Keep SolidJS/TypeScript, PixiJS, Monaco, Go, and Rust. Prototype avr8js inside the same browser Worker as the Rust WASM core. Go owns build policy; Rust owns circuit semantics, run lifecycle and accepted input/event order; avr8js owns AVR instruction/peripheral execution. There is no Rust web service or cloud simulation service in this POC.

The most consequential findings are:

1. **Time representation needs correction.** A 16 MHz cycle is 62.5 ns. A timestamp restricted to integer nanoseconds cannot represent every cycle exactly.
2. **The JS/Rust boundary needs a working proof.** avr8js is a JS engine; choosing Rust does not turn it into a native Rust adapter or WASM emulator. Crossing the boundary per instruction may be expensive.
3. **Upstream examples are not the target specification.** The avr8js demo memory allocation and default SRAM size must be overridden; reset must recreate complete state. See the pinned source findings in the dependency audit.
4. **“LED + resistor” does not imply a general electrical solver.** The POC needs an explicit approved wiring motif and visible limitations.
5. **The browser is authoritative for local simulation, not for server authorization.** The docs currently require every transition to be server-validated while also preferring local execution.
6. **License and sandbox clearance remain gates.** Top-level metadata was reviewed; complete artifact/transitive audits and sandbox tests were not performed.
7. **The ngspice reference register is stale.** Use the official SourceForge acquisition path when analog work begins. [Official download guidance](https://ngspice.sourceforge.io/download.html).

The trade-off is a small supported envelope with honest errors, instead of a large apparent catalog with weak correctness evidence.

## 2. Repository inspection findings

**Verified:** the initial workspace had exactly 18 Markdown files under circuit_studio_project_docs and no other project files visible to rg --files -uu.

| Area | Observed state | Implication |
|---|---|---|
| Git | git rev-parse --show-toplevel and git status --short --branch both returned “not a git repository” | No branch, commit baseline or Git diff available; cannot describe working tree as clean |
| Source/scaffolding | None | No reusable application code or existing architectural implementation |
| Dependencies/configuration | No package manifest, Go module, Cargo manifest, lockfile, container file or environment file | All runtime compatibility and build reproducibility remain untested |
| Tests/CI | None | No existing test results; no CI gates implemented |
| Licenses/assets | No project license, notices, component art or asset inventory | Product distribution/license model is unresolved |
| Instructions | Supplied master prompt plus docs 14, 15, 17; no workspace AGENTS.md found; checked user/Desktop ancestor locations | Analysis-first approval gate applies |
| Documentation | Files 00 through 17, all read | Review inventory appears below |
| Reusable work | Product scope, requirement IDs, ADR intentions, quality strategy, risk register | Preserve these inputs; amend after approval |

Inspection commands included Get-ChildItem, rg --files -uu, Get-Content -Encoding UTF8, git rev-parse, git status, read-only upstream HTTP requests, and git ls-remote. No Git initialization, repository clone, package installation, scaffolding or source change occurred.

Created only analysis artifacts: this report, the dependency audit, upstream metadata evidence and document hashes. [ANALYSIS_DOCUMENT_HASHES.json](ANALYSIS_DOCUMENT_HASHES.json) records the supplied files for subsequent preservation checks.

## 3. Documentation review findings

All 18 supplied documents were read. Findings are document-specific so omissions and proposed amendments are reviewable.

| Document | Useful baseline | Gap, contradiction or required correction |
|---|---|---|
| 00 START HERE | Clearly separates baseline from approval | Sequence says create repository before giving agent prompt; make analysis approval precede repository creation |
| 01 IDEA AND PRODUCT BRIEF | Learner focus; truthful fidelity and deterministic behavior | Define first-use success task/time/sample; distinguish deterministic replay from identical live human interaction |
| 02 REQUIREMENTS | 16 FR and 10 NFR with IDs | NFRs lack phase/priority/budgets; FR-003 migration appears P0 while phase plan puts migration in Phase 2; clarify minimal version rejection now and real migrations when a prior schema exists |
| 03 ASSUMPTIONS AND OPEN QUESTIONS | Names genuine unresolved choices | Product name/domain/geography need not block an offline/private technical spike; public audience/privacy and licensing do block release |
| 04 TECH STACK AND ADR | Go/Rust separation; reuse; profiles | “Rust service/core” should not force a deployed Rust service; specify JS avr8js adapter in Worker; no versions or approval evidence recorded |
| 05 ARCHITECTURE | Immutable inputs, bounded queues, failure separation | POC topology is too cloud-heavy; local graph/artifacts need provenance; Worker must explicitly contain both JS engine and WASM core |
| 06 SYSTEM DESIGN | Stable IDs; adapter capabilities; isolation concerns | Integer ns precision, JS numeric bounds, input ordering, driver conflicts and full reset unspecified; build lifecycle conflated with browser run lifecycle; no pause/reset API in outline |
| 07 TDD AND QUALITY STRATEGY | Good test pyramid and negative cases | Missing trustworthy golden oracle, exact same-time tests and numeric budgets; cloud tenant test conflicts with optional account-free POC; adapt to session/job isolation now |
| 08 REPOSITORY STRUCTURE | Feature ownership and schema authority | Too many small Rust crates before proven boundaries; Rust avr-adapter naming suggests an engine language mismatch; no generic UI package until reused |
| 09 REUSABLE COMPONENTS AND OPEN SOURCE | Good licensing/provenance caution | Candidate list is not an audit; require exact artifacts and compiler/core/runtime licenses, separate artwork provenance |
| 10 PHASE PLAN | Narrow vertical slice and gated growth | Phase 0 includes executable spike, which needs approval; sandbox/cancellation occur too late in task order; pause omitted from explicit POC list; analog “phase 2” elsewhere means Phase 4 here |
| 11 RISKS AND THREAT MODEL | Covers major host/tenant/data risks | Browser Worker is not a network or hard memory sandbox; add origin attacks on local API, cache authorization, capability revocation and malformed firmware |
| 12 OPERATIONS AND OBSERVABILITY | Correlation, restore and rollback are sound | No SLOs, retention windows, backup RPO/RTO, telemetry policy, cardinality bounds or disconnect policy |
| 13 DECISION LOG AND GLOSSARY | Shared terms and ADR template | No accepted ADR files, decision owners or evidence dates; add simulator observation time and input replay definitions |
| 14 MASTER AGENT PROMPT | Explicit approval gate and evidence standards | Stop conditions must not prevent completing analysis; unanswered choices are reported, not guessed into accepted decisions |
| 15 AGENT EXECUTION CHECKLIST | Preserve work and report actual results | Record no Git baseline as N/A with evidence; “completed license review” must distinguish internal spike from production distribution clearance |
| 16 REFERENCE REGISTER | Comprehensive starting points | ngspice GitHub link stale; all links need version/license/maintenance evidence; ADC/GPIO claims must reference selected engine source/profile |
| 17 DEFINITION OF READY AND DONE | Observable outcomes and reproducibility | “tests ... where practical” is weaker than user's strict TDD instruction; user instruction wins; release risk-acceptance wording conflicts with unconditional blockers in doc 11 |

**Recommendation:** retain document 11's strict public-release blockers for sandbox escape, cross-tenant access, data loss and material license/fidelity defects; other issue severities need an explicit exception policy. No blanket “risk acceptance” should silently bypass these gates.

Decision dependencies: execution location determines sandbox/runtime; board profile determines compiler and adapter; driver/time semantics determine goldens; persistence scope determines authorization/retention; distribution model determines license review; browser/hardware matrix determines performance gates. Resolve in that order.

## 4. Confirmed facts versus assumptions

| Item | Classification | Evidence or action |
|---|---|---|
| Workspace is documentation-only and not a Git repository | Verified fact | Local inventory and Git errors |
| avr8js targets ATmega328P and runs as JS in browser/Node | Verified fact | [Upstream](https://github.com/wokwi/avr8js) and pinned source reviewed |
| Physical ATmega328P has 32 KB flash, 2 KB SRAM and 1 KB EEPROM | Verified fact | [Manufacturer](https://www.microchip.com/en-us/product/atmega328p) |
| Rust can own a core while JS executes the emulator in one Worker | Engineering recommendation | Concrete adapter proposed below; project-level performance and conformance **Unverified** |
| Same project alone determines the run | False/incomplete assumption | Need firmware bytes, engine/core/model versions, initialization, accepted input log and config |
| Arduino CLI is automatically harmless because source targets AVR | False assumption | Compiler/build system parse hostile inputs and spawn host processes |
| User wants accounts or hosting immediately | Open question | Recommend private local project storage and account-free POC |
| Every listed peripheral is supported by the product | False assumption | Upstream capability is only a candidate; require conformance per exposed feature |
| Full commercial license clearance exists | Unverified | Need intended licensing/distribution model and full artifact review |
| Windows host can run chosen hardened Linux sandbox directly | Unverified | Linux VM/remote worker path needed; KVM availability and deployment untested |
| Performance targets have been met | Unverified | Proposed gates only; no benchmarks run |

## 5. Technical feasibility assessment

| Area | Assessment | Evidence still required / trade-off |
|---|---|---|
| 2D editor and firmware editor | Plausible with selected libraries | Worker/CSP loading, accessibility and package compatibility; mature UI libraries do not supply circuit semantics |
| Uno firmware compilation | Plausible with pinned Arduino packages | Clean offline build, malicious input isolation, safe diagnostics, identical program-byte hash from two builds |
| Digital MCU + button + LED | Plausible, highest-priority spike | Pin direction, Timer0 behavior, memory bounds, unknown peripheral traps and interrupt/event ordering |
| Rust + avr8js | Plausible but unproven integration | Measure per-instruction FFI cost; optimize only after trace equivalence. No custom emulator needed |
| Local repeatability | Feasible within declared profile | Ten repeated traces including replay input schedule and fresh reset; differential batch-size tests |
| Cross-browser repeatability | Not yet established | Exact traces across approved browser builds; engine/platform metadata retained |
| Arbitrary circuits/analog | Out of POC | Requires approved solver and electrical semantics; simplified LED motif must be labeled |
| Public hostile compilation | Not ready | Isolation implementation, adversarial tests, operator runbooks and completed licenses |
| Native/cloud execution of same engine | Deferred | Rust core alone cannot execute JS avr8js; later requires audited JS host or another validated adapter |

**Go/no-go rule:** if the engine cannot expose reliable GPIO/time and fail explicitly for unsupported operations within the approved envelope, stop after the spike and report the failing fixtures. Do not hide the limitation, port the emulator into Rust, or quietly expand scope.

## 6. Technology stack validation

Recommended POC: SolidJS 1.9.15, TypeScript 7.0.2 compatibility evaluation, PixiJS 8.21.0, Monaco 0.57.0, Go 1.27.1, Rust 1.98.1, avr8js 0.21.1, and the audited wasm-bindgen pairing. These are **evaluation candidates**, not a compatibility-tested lockset. Exact provenance and maintenance evidence are in [DEPENDENCY_AUDIT.md](DEPENDENCY_AUDIT.md).

Recommended firmware evaluation tuple: Arduino CLI 1.5.1 + arduino:avr 1.8.8 + declared AVR-GCC 7.3.0-atmel3.6.1-arduino7 + FQBN arduino:avr:uno. Host binary checksums, base image digest and full dependency licenses remain to be verified before executing the approved spike. [CLI release](https://github.com/arduino/arduino-cli/releases/tag/v1.5.1), [Arduino package index](https://downloads.arduino.cc/packages/package_index.json).

- **Go:** sole product/control API. Initially local/session build requests, quotas and safe artifact retrieval; later accounts/projects.
- **Rust:** one core crate containing circuit validation/net resolution, event/lifecycle semantics, input log and trace production. It compiles to WASM, not a second API.
- **JS adapter:** trusted Worker code owns upstream CPU/peripheral objects. It performs only engine translation, stepping and callbacks; circuit policy remains Rust-owned.
- **C/C++:** compiler and later solver dependencies only. No new native layer without demonstrated need.
- **PostgreSQL:** sound cloud persistence choice, deferred if local-only POC is accepted.
- **Redis, gRPC, Tokio, Axum, Tonic, Wasmtime:** no current POC requirement.
- **Three.js, xterm, ECharts:** later UX features, not prerequisites for the first meaningful run.
- **Renode/QEMU:** not selected for Uno GPIO POC. QEMU's documented AVR peripheral coverage is too limited for the proposed role; Renode's exact AVR/browser compatibility remains Unverified. [QEMU AVR documentation](https://www.qemu.org/docs/master/system/target-avr.html).
- **ngspice:** preferred future analog candidate; prototype coupling before adoption. Browser wrappers are separate audit subjects.

## 7. Open-source dependency and license audit

[DEPENDENCY_AUDIT.md](DEPENDENCY_AUDIT.md) covers all 27 named projects in the reference register, plus TypeScript, storage, build-package and sandbox candidates. It records official sources, exact evaluation versions/commits where obtainable, maintenance evidence, preliminary license status, functionality, browser fit, integration cost, limitations, security and adoption decision.

**Verified limitations of this review:** GitHub API returned 403 partway through; remaining repository HEADs were obtained with git ls-remote where possible, but missing maintenance/license fields remain Unverified. The ngspice archive was not downloaded, and no package tarball, container image or transitive graph was installed or scanned.

**Build specifically:** canonical schema, validated graph/net model, product capability profile, Rust orchestration, JS adapter, safe job contract, error model, UI integration and conformance suite.

**Reuse:** established MCU engine, compiler/core, UI/rendering/editor, platform Worker/WASM, and later SPICE. Debugger integration and CAD formats remain research; do not copy upstream art, fonts, component symbols or code without provenance.

**License recommendation:** record distribution mode for browser bundles, WASM, server binaries, compiler images and generated firmware separately. Preserve notices and investigate source/relinking obligations where applicable. A process or WASM boundary is not a licensing exemption. Arduino CLI's own README describes GPL and commercial licensing; obtain review of the actual intended arrangement before distribution. [Arduino upstream licensing statement](https://github.com/arduino/arduino-cli#license).

## 8. Architecture review with diagrams

All diagrams describe a **proposed** architecture.

### System context

```mermaid
flowchart LR
  User["Learner / maker"] --> Product["Circuit Studio"]
  Product --> BrowserStore["Local project storage"]
  Product --> Build["Isolated firmware build capability"]
  Maintainer["Maintainer"] --> Registry["Approved immutable toolchain and component registry"]
  Registry --> Product
  Registry --> Build
  Product -. "later" .-> Cloud["Account and cloud project service"]
```

### Containers and responsibilities

```mermaid
flowchart TB
  subgraph Browser["Browser"]
    UI["SolidJS + PixiJS + Monaco"]
    Store["IndexedDB project adapter"]
    Worker["Dedicated Worker: Rust WASM core + JS avr8js adapter"]
    UI <--> Store
    UI <--> Worker
  end
  UI -->|"bounded HTTPS or protected loopback API"| Go["Go control plane"]
  Go -->|"job descriptor"| Supervisor["Build supervisor outside API"]
  Supervisor -->|"ephemeral isolated job"| Compiler["Pinned Arduino CLI / AVR toolchain"]
  Compiler -->|"bounded artifacts and diagnostics"| Supervisor
  Supervisor --> Go
  Go -. "cloud phase only" .-> PG[("PostgreSQL")]
  Go -. "cloud phase only" .-> Objects[("Private artifact storage")]
```

### Simulation components

```mermaid
flowchart LR
  Protocol["Versioned input/event schema"] --> Bridge["Worker protocol bridge"]
  Bridge --> Core["Rust lifecycle and scheduler"]
  Core --> Nets["Net resolver and approved component rules"]
  Core --> Port["Engine adapter contract"]
  Port --> Adapter["Trusted JS avr8js adapter"]
  Adapter --> AVR["avr8js CPU / timers / GPIO"]
  AVR -->|"ordered observations"| Adapter
  Adapter -->|"buffered return, no reentrant Rust call"| Core
  Core --> Trace["Canonical events and bounded trace"]
  Trace --> Bridge
```

### Data flow

```mermaid
flowchart LR
  Edit["Circuit and firmware edits"] --> Snapshot["Validate immutable project snapshot"]
  Snapshot --> BuildReq["Source + target + toolchain digest"]
  BuildReq --> Sandbox["Offline sandboxed compile"]
  Sandbox --> Artifact["Program bytes + hash + build manifest"]
  Snapshot --> Run["Run manifest"]
  Artifact --> Run
  Inputs["Accepted input log"] --> Runtime["Rust core + MCU adapter"]
  Run --> Runtime
  Runtime --> Canonical["Ordered GPIO / net / component events"]
  Canonical --> Render["Coalesced visual snapshots"]
  Canonical --> Golden["Bounded canonical trace and digest"]
```

### Simulation execution sequence

```mermaid
sequenceDiagram
  participant U as User
  participant UI as UI
  participant API as Go API
  participant B as Build supervisor
  participant W as Worker / Rust core
  participant A as JS MCU adapter
  U->>UI: Run
  UI->>UI: Freeze and validate revision
  UI->>API: Build(source hash, target, session, idempotency key)
  API->>B: Authorized bounded job
  B-->>API: Artifact hash, manifest, safe diagnostics
  API-->>UI: Authorized artifact
  UI->>W: Prepare(manifest, graph, program bytes)
  W->>A: Create exact target memory and peripherals
  W-->>UI: Ready + initial snapshot
  UI->>W: Start
  loop Each bounded execution unit
    W->>A: Apply due input; step with timing contract
    A-->>W: Actual cycles and ordered GPIO observations
    W->>W: Resolve nets; validate; record events
    W-->>UI: Sequence-checked event batch / snapshot
  end
  U->>UI: Press button
  UI->>W: Input(command id, state)
  W-->>UI: Accepted logical timestamp and sequence
  U->>UI: Pause
  UI->>W: Pause(command id)
  W-->>UI: Paused at acknowledged boundary
```

### Deployment

```mermaid
flowchart TB
  subgraph PrivatePOC["Private POC"]
    Win["Windows desktop browser"] --> API["Protected loopback Go API"]
    API --> VM["Dedicated Linux VM or approved remote Linux build host"]
    VM --> Supervisor["Supervisor + per-job isolated environment"]
  end
  subgraph LaterBeta["Later public beta - separate gate"]
    CDN["Static assets / CDN"] --> PublicAPI["Go API behind TLS"]
    PublicAPI --> DB[("PostgreSQL")]
    PublicAPI --> Blob[("Private object store")]
    PublicAPI --> Pool["Isolated compiler worker pool"]
    Pool --> Jobs["Per-job hardened sandbox / evaluated microVM"]
    Obs["Logs / metrics / traces"] --- PublicAPI
    Obs --- Pool
  end
```

Private POC must select and prove a real isolation mechanism before compiling submitted source. Windows Docker packaging is not evidence of Linux microVM support. Start with one job at a time; PostgreSQL-backed durable jobs can precede a separate queue service when cloud persistence is introduced.

### Trust boundaries

```mermaid
flowchart LR
  subgraph Untrusted["Untrusted input"]
    P["Project JSON / firmware / input commands"]
  end
  subgraph BrowserBoundary["Browser application origin"]
    V["Size/schema validation"]
    W["Trusted Worker runtime processing untrusted firmware bytes"]
  end
  subgraph Control["Control-plane boundary"]
    A["Go auth / quotas / artifact authorization"]
  end
  subgraph Host["Worker host boundary"]
    S["Privileged supervisor with narrow job interface"]
    subgraph Job["Disposable job isolation boundary"]
      C["Compiler + scratch filesystem; no network"]
    end
  end
  P --> V
  V --> W
  V --> A
  A --> S
  S --> C
  C -->|"validated bounded outputs"| S
  S --> A
```

A Worker is not a separate tenant security boundary. The trusted JS runtime receives data, never project-supplied JS, dynamic modules or custom executable models.

### Failure-handling flow

```mermaid
flowchart TD
  Start["Build or run request"] --> Validate{"Input/profile valid?"}
  Validate -- No --> Error["Stable actionable error; retain editable project"]
  Validate -- Yes --> Execute["Execute with quotas and correlation IDs"]
  Execute --> State{"Outcome"}
  State -- Success --> Result["Store or display verified artifact / final state"]
  State -- "Compiler diagnostics" --> Error
  State -- "Unsupported register / wiring" --> Halt["Stop at recorded boundary; safe capability error"]
  State -- "Quota / timeout / cancel / crash" --> Kill["Supervisor kill or Worker termination"]
  Kill --> Clean["Reap process tree; revoke capability; clean scratch"]
  Clean --> Terminal["One terminal status; reject stale results"]
  Terminal --> Retry{"User requests retry?"}
  Retry -- Yes --> New["New job or run from immutable inputs"]
  New --> Validate
```

**Dependency direction:** schemas/protocol have no UI or engine dependency. UI uses contracts and a worker bridge; core owns semantics and defines adapter abstractions; integration code implements them. Go validates public requests independently against the same canonical schema. Avoid Rust importing UI types, core importing avr8js internals, or model metadata executing rendering code.

**Scaling risks:** compile capacity and download/cache size before API throughput; per-instruction JS/WASM crossings before Rust arithmetic; event copying/storage before LED rendering; large canvas hit testing before nominal component count. No Redis, Kubernetes, gRPC, generic plugin loader, server simulation fleet or multi-crate decomposition is justified by this POC.

## 9. Simulation feasibility and fidelity analysis

### Exact first profile: proposed uno-digital-poc-v1

| Aspect | Supported envelope / explicit limit |
|---|---|
| Board | Exactly one Uno-class ATmega328P, arduino:avr:uno, nominal 16,000,000 Hz |
| Memory | 32768 flash bytes, 2048 SRAM bytes; application program limited to 32256 bytes for Uno build compatibility; no bootloader execution |
| Initial state | New engine at program address zero; flash initialized predictably then loaded; SRAM/register baseline explicitly fixture-defined; no attempt to reproduce random power-on RAM |
| Firmware | One sketch source plus approved pinned core; fixed build recipe, no custom platform/library installation or user build scripts |
| Pins | Exposed circuit terminals D2/PD2 input, D13/PB5 output and GND; other board pins shown unavailable or omitted in this first profile |
| MCU subset | Instruction engine plus GPIO ports and timer machinery needed for core startup and Timer0-based delay/millis/micros; actual compatibility is a spike gate |
| Components | One external LED with anode/cathode, one fixed 220-ohm resistor, one two-terminal momentary button, ideal wires |
| LED motif | D13 through resistor and forward LED to GND, either resistor order; binary visible ON only for driven HIGH and valid complete motif; LOW/Z => OFF; invalid/unknown => explicit error |
| Button motif | D2 configured INPUT_PULLUP; ideal closed contact pulls to GND; open contact allows weak pull-up HIGH. No physical bounce or analog contact resistance |
| Timer fidelity | Follow pinned upstream instruction/peripheral behavior; no claim of every sub-instruction hardware edge or exact silicon behavior |
| Unsupported | ADC conversions, external analog voltages, SPI, I2C, UART use, external interrupts as a product feature, EEPROM persistence, watchdog, sleep/power states, bootloader/fuses, PWM brightness, arbitrary resistor networks, multiple MCUs, sensors and motors |
| UI labels | “Digital approximation”; “resistor required for supported wiring; current and brightness are not calculated”; per-component capability and error status |
| Run scope | Fixed deterministic initialization/config; no random model in POC; maximum virtual duration proposed as 60 seconds per run |

The resistor rule is a **topology validation rule**, not Ohm's-law or thermal simulation. The board's decorative onboard LED is not automatically another modeled component. Incomplete editing graphs can be saved; Run is blocked until the supported topology is valid. Reversed LED, absent/bypassed resistor, floating button input, power short and output contention produce distinct actionable errors.

This profile intentionally exposes only two useful signal pins. Supporting the other Uno headers is a later profile revision with tests, even if upstream can emulate them.

**Unsupported firmware detection is a feasibility gate.** Source-text filtering alone cannot reliably identify arbitrary C++ peripheral access. Inventory instruction and I/O accesses at the adapter boundary; permit exact harmless core initialization writes needed by the pinned core, and trap unsupported active use with an address/capability diagnostic. Prove coverage of relevant read/write instruction paths; direct data-array access can bypass high-level hooks. If complete detection cannot be demonstrated, restrict the accepted firmware envelope further and seek approval; do not claim all arbitrary sketches are validated.

### Circuit and net semantics

Project files carry stable component/pin/wire IDs and versioned model IDs. Build electrical nets from connectivity, separately from drawing coordinates/routes. Canonicalize traversal by stable IDs so array insertion order cannot change outcomes.

The minimal resolver uses driver values LOW, HIGH, Z and UNKNOWN plus strong/weak drive strength. Equal strong drivers resolve to their shared level; opposing strong drivers are a contention error, not “last writer wins.” A strong LOW overrides a weak pull-up. No driver produces floating/UNKNOWN; a sampled unknown input is an error under this profile. Ideal button closure joins nets; it is not an arbitrary UI boolean wired directly to the CPU without circuit validation.

The LED/resistor motif is recognized as a load branch; the resistor must not be unioned as an ideal wire to ground. Do not invent voltages for this branch. Component model versions bind these rules to the run.

### Time, event ordering and engine synchronization

**Recommendation:** canonical simulation time is unsigned integer **MCU cycles** with a declared 16 MHz frequency. Serialize time and sequence as decimal strings in JSON; use u64 in Rust and checked safe integers/BigInt at JS boundaries. Display conversion can express 125/2 ns per cycle, without rounding the canonical trace. Bound runs below the upstream JS cycle counter's safe range.

Separate three time notions: MCU logical cycles, scheduler accepted input boundaries, and wall-clock pacing/timeout. A slow browser may take longer to simulate one second but must not skip MCU work to “catch up.”

Proposed event identity: protocol version, run ID, reset generation, logical cycle, delta round, phase, monotonic sequence, event kind and payload. Sequence is assigned by the authoritative core; UI never invents it.

At an instruction boundary:

1. Process control commands in accepted sequence. Pause/stop can prevent a new instruction.
2. Apply due external input commands in recorded input order. For the same button at the same boundary, the last accepted command defines final contact state; record all commands. This rule does not apply to conflicting electrical drivers.
3. Resolve net changes and inject supported input levels before executing the next instruction.
4. Execute the next upstream instruction and its documented peripheral tick step. Buffer output callbacks in their upstream order.
5. Assign observations the adapter's documented logical observation time, resolve affected nets, then emit component-state changes.
6. Repeat deterministic delta settlement only where needed; terminate with NON_CONVERGENT_DIGITAL after a proposed maximum 32 rounds.
7. Publish a bounded batch and yield to the browser event loop as needed.

**Critical limitation:** MCU instructions are not arbitrarily splittable. A requested future input time falling inside an instruction is accepted at the first eligible instruction boundary, with requested and actual times recorded. Never falsely claim exact arbitrary-cycle injection. Adapter contracts return actual progress, not a fabricated deadline. GPIO callback timing must be characterized against instruction semantics; if the timestamp is an instruction-boundary observation, label it as such.

The first adapter may cross JS/WASM for each instruction to prove correctness. Optimize to batches only if it preserves every interaction boundary and identical traces. Reentrant JS callbacks into an actively mutably borrowed Rust core are avoided: JS buffers observations and returns them, then Rust resolves them. For this narrow topology, MCU output drives only a visual LED, so output feedback to a second CPU pin is absent. That makes safe batching simpler, but does not establish general circuit coupling.

**Do not replace avr8js internal scheduling with a second competing scheduler.** Rust owns external inputs/components and run order; upstream owns AVR timer/interrupt execution. Golden traces bind both versions. Same-time events internal to the engine retain upstream order, even if that order differs from the product's external phase order.

### Lifecycle and live interaction

Separate build states (QUEUED, BUILDING, SUCCEEDED, FAILED, CANCELLED, TIMED_OUT) from browser run states (CREATED, VALIDATING, READY, RUNNING, PAUSED, STOPPED, COMPLETED, FAILED, TIMED_OUT). Go validates build/job transitions; the Rust core validates local run transitions. Browser reports are not trusted evidence for billing, authorization or server persisted correctness.

- Start prepares/runs an immutable input revision; repeat command IDs return the prior acknowledgement without duplicate execution.
- Pause acknowledges an instruction boundary and advances no virtual time afterward. The UI shows “pausing” until acknowledgement.
- Input while paused is queued and recorded at the paused logical boundary; it is applied before the next instruction on resume. UI distinguishes pending contact intent from simulated state.
- Stop is terminal and releases runtime resources; it is distinct from Pause.
- Reset destroys the old engine and creates a fresh generation at cycle zero with released button and initial baseline. It clears pending input, output buffers and model state, retains source/artifact, and returns READY.
- Start after Stop creates a new run; terminal runs never silently restart.
- Circuit/firmware edits during a run change the editor revision, not active run inputs; show “changes require restart.”
- Hidden tabs request auto-pause; browser scheduling may delay delivery, so record the actual acknowledgement. On navigation/reload, local run is lost and marked interrupted when recoverable metadata exists; there is no state restoration claim.
- Build client disconnect requests cancellation; lease expiry enforces cleanup if the browser disappears. No automatic infinite retry.

### Batching, backpressure and reproducibility

Proposed limits: publish at most 256 canonical events or 64 KiB per batch; cap unacknowledged transport at 1 MiB; cap in-memory trace at 8 MiB or 100,000 events, whichever is first. Measure overhead before freezing these numbers.

At high water, pause advancement between instructions until acknowledgements drain transport. Never drop canonical events while calling a trace complete. At trace quota, stop with TRACE_LIMIT and mark trace partial. Visual snapshots can be coalesced to the newest state; rendering may skip frames but not mutate the canonical history. Late/out-of-generation batches are rejected. Sequence gaps request a state snapshot for presentation and invalidate continuity of a full trace.

A run manifest includes schema/profile/model versions, project revision/content hash, firmware program-byte hash, complete toolchain recipe/digests, Rust core hash, JS adapter and avr8js versions, protocol version, initialization config, accepted input-log hash, seed policy and browser environment. Live human clicks are not repeatable wall-clock facts; replay the **accepted logical input log**.

Golden digest excludes opaque run IDs, wall timestamps and UI coordinates; it includes relevant canonical events and logical times. Circuit semantic hashing excludes layout while project storage retains it. Build artifact hashing distinguishes program bytes from ELF/debug metadata. A new process/Worker per repeat avoids hidden retained state.

### Analog and mixed-signal later

Do not attach SPICE by sampling “once per animation frame.” Define units, reference ground, pin drive impedance, ADC/DAC thresholds/hysteresis, voltage supplies and component models first. Rust would negotiate synchronization horizons; solver advances only to approved boundaries, returns convergence/threshold information, and scheduled digital events cannot be silently crossed.

Prototype an RC step and a digital threshold crossing against analytic/reference results. Define absolute/relative tolerances and event-time bounds. If solver rollback/snapshot is unavailable, use conservative stepping or reject a coupling algorithm requiring rollback. Bound convergence iterations and report solver failure without showing fabricated values. Analog determinism is tolerance-based within a pinned solver/config/platform profile. [ngspice shared interface](https://ngspice.sourceforge.io/shared.html).

## 10. Security and threat-model review

The threat model assumes firmware source, project JSON, compiler diagnostics, generated artifacts and future imports may be hostile. The POC accepts no user JS, executable component models, archives, external libraries or binary uploads. Generated HEX is still parsed as untrusted input.

| Boundary / threat | Required control | Verification and phase |
|---|---|---|
| Browser to local/public Go API | Exact origin/Host checks, session capability, CSRF protection where cookies apply, strict CORS; bind loopback for private use | Foreign origin, missing token, spoofed Host and another session's job access rejected; POC |
| Source to compiler | Fixed argv, no shell interpolation; allowlisted file names; prohibit user recipes/hooks/flags; immutable offline toolchain | Malicious filename, path traversal, extra property and unsupported dependency fixtures fail; POC |
| Compiler to host | Dedicated Linux job isolation, unprivileged identity, read-only toolchain, private bounded scratch, no host secrets/socket/mounts, denied egress and metadata endpoints | Network/file/process probes, fork/output/disk exhaustion, timeout and crash tests; POC before compiling submissions |
| Supervisor to job | Job lease and capability scoped to exact operation/artifact; host-side process-tree kill and reaping | Cancellation race, expired token and killed parent leave no process or accessible scratch; POC |
| Firmware bytes to JS engine | HEX checksum/type/range/overlap/EOF validation, size cap, target mismatch rejection, explicit flash/SRAM sizes | Malformed HEX, out-of-range addresses, invalid opcodes and target fixtures; POC |
| Simulation to browser resources | Bounded graph/events/trace, virtual-cycle ceiling, short yield slices, watchdog and Worker termination, WASM memory maximum where supported | Infinite firmware, event flood, slow consumer and blocked Worker; POC |
| Tenant to tenant | Server-side authorization on every project/job/artifact; cache key includes compiler/source/config but access checks remain per requester | Owner/nonowner read/write/run/download tests; session boundary POC, account boundary cloud phase |
| Project metadata to UI/logs | Plain text rendering, reject executable properties, validate URLs, safe diagnostics with stable codes; no raw terminal HTML | Stored XSS, HTML diagnostic and host-path/token redaction fixtures; POC |
| Job retry and cache | Immutable input hash, session-scoped idempotency; lease fencing prevents stale worker from winning; authorized cache reads | Duplicate submissions create one active job; old attempt cannot replace later result; POC |
| Supply chain | Reviewed exact artifacts, lockfiles, checksum verification, SBOM, notices, restricted update process, no install-time network in job | Tampered artifact rejected; all shipping components inventoried; selection before spike, full gate before release |
| Operators / secrets | Secrets outside source and build jobs; scoped credentials, redaction, access logging | Job env contains no control credentials; secret scan/log tests; before hosted beta |
| Storage / deletion / recovery | Retention schedule, tombstones/expiry, artifact lifecycle, tested restore and rollback | Deletion and restore drills; local clear/quota tests POC, hosted storage gate before beta |

**Proposed initial quotas (recommendations, not measured safe defaults):** 1 MiB total source/project request, 100 components and 200 wires as parser hard caps even though POC accepts fewer model instances, 64 JSON nesting levels, 1 active and 2 queued builds per session, 2 vCPU allocation, 512 MiB RAM, 64 processes, 128 MiB writable scratch, 60-second build wall timeout, 256 KiB diagnostics, 2 MiB collected artifacts with each file allowlisted. A toolchain that cannot operate under a limit must produce evidence for a revised approved quota; it must not disable limits.

Cancel: request cooperative termination, then kill the entire job process group/cgroup after a proposed 1-second grace; expire worker lease after 30 seconds without heartbeat. Browser simulation: yield within a proposed 10 ms work slice under normal load, acknowledge controls within 100 ms p95 on the reference device, terminate an unresponsive Worker after a 2-second watchdog interval. Browser scheduling makes this watchdog best-effort; it is not an OS resource-isolation guarantee. A private POC can cap workloads conservatively, but cannot claim a hard per-Worker JS heap limit.

**Mandatory before public beta:** proven hostile-build isolation; authorization on all stored resources; API abuse limits and quotas; secret/redaction controls; current dependency vulnerability/license review; immutable toolchain and asset provenance; backup/restore and rollback drills; deletion/retention policy; published fidelity matrix; accessible errors; queue/worker/DB monitoring; incident and engine-regression runbooks; geography/age/privacy and telemetry policy. If these are unresolved, keep the POC private.

**Recommended private-POC retention:** source in browser IndexedDB until explicit local deletion; no analytics and no cloud project save; compiler input/scratch deleted immediately after terminal cleanup; ephemeral artifacts available for up to one hour then deleted; bounded operational metadata up to 24 hours without source/tokens. These durations need product approval. Clearing browser data loses local projects; make this visible. Hosted backup retention/deletion semantics require a separate policy, not a promise of instant removal from backups.

**Observability:** correlate request, project revision, build and local run using opaque IDs. Record counts, duration, queue age, outcome, resource-limit reason, event lag and dropped visual-snapshot count. Do not put project/run IDs in metric labels; put them in bounded structured logs/traces. Separate user-safe diagnostics from restricted operator details. For beta, proposed restore targets are RPO <=24 hours and RTO <=4 hours, subject to product approval and a timed restore drill.

## 11. Requirements-to-test traceability matrix

All 26 stable IDs in document 02 are covered below. Test IDs are proposed, not existing tests. “Blocked” means the acceptance definition/evidence depends on an identified decision; no test pass is implied.

Phase labels: P0 feasibility after approval; P1 vertical POC; P2 reliable editor/project format; P3 component/firmware expansion; P4 analog; P5 3D/collaboration.

| Requirement | Expected behavior | Architecture module | Test type and proposed case | Measurable acceptance criterion | Phase / dependency |
|---|---|---|---|---|---|
| FR-001 | Create, reopen, edit and save local project | UI project domain + IndexedDB adapter | Unit/integration/E2E T-FR001 round-trip, reload, failed write | Schema-valid semantic content and source preserved across reload; failed/quota write never reports saved | P1; B1 local scope |
| FR-002 | Place supported parts; connect stable pin IDs | Pixi UI + graph domain | Interaction/property T-FR002 place/wire/delete/reorder | Supported motif created by pointer and keyboard-accessible controls; dangling/duplicate references rejected | P1 |
| FR-003 | Store board, components, pins, wires, firmware, model and schema versions | Canonical project schema | Schema/contract T-FR003 completeness/version | All mandatory fields round-trip; unknown major rejected; optional metadata preserved only in bounded namespaced fields; real migration fixture added on schema change | P1 version policy; P2 migrations |
| FR-004 | Firmware edits persist and receive diagnostics | Monaco + project store | Integration T-FR004 edit/save/reopen/diagnostic range | Exact source preserved, correct file/line diagnostic mapping; dispose/reopen does not duplicate editors/workers | P1 |
| FR-005 | Deterministic build artifact or safe compiler failure | Go jobs + sandbox compiler | Integration/security T-FR005 valid, invalid, cancelled, reproducible build | Exit status/diagnostics accurate; two clean builds yield equal program-byte hashes; no host paths/tokens exposed | P0/P1; B3/B5/B6 |
| FR-006 | Run exact Uno profile | JS AVR adapter + Rust core | Contract/golden T-FR006 boot/Timer0/GPIO/memory | Pinned fixture reaches expected GPIO sequence; flash/SRAM sizes exact; unsupported profile rejected | P0/P1; B2 and engine gate |
| FR-007 | Timestamp GPIO direction/level changes | Adapter observation + event protocol | Unit/golden T-FR007 port bits/direction/timestamp | Logical cycles monotonic, sequence unique, each modeled change accounted for; fractional-ns loss impossible in cycle representation | P0/P1; boundary semantics gate |
| FR-008 | LED visual reflects simulation component state | Core model + event reducer + render | Integration/E2E T-FR008 button/LED/pause/stale batch | Valid LED ON/OFF agrees with authoritative component events; no independent UI timer; old generations ignored | P1 |
| FR-009 | Start, pause, resume, stop and clean reset | Rust lifecycle + UI controller | Unit/contract T-FR009 all transitions/races | Pause freezes cycles after ack; duplicate command idempotent; reset equals fresh run; terminal cannot resume | P0/P1 |
| FR-010 | Explain invalid/unsupported components and firmware behavior | Capability registry + validators + I/O guard | Negative/security T-FR010 wrong board, ADC, contention, missing resistor | Stable capability/wiring error before misleading output; unsupported execution stops at recorded boundary | P0/P1; full guard coverage Unverified |
| FR-011 | Explicit interoperable export/import | Project schema + import/export adapter | Schema/property/security T-FR011 versions/size/round-trip | Valid exported project reimports semantically equal; unsupported major and oversized file rejected; compatibility policy published | P2; deferred compatibility policy |
| FR-012 | Approved analog solver with honest failures | Rust coupling + SPICE adapter | Integration/numeric/golden T-FR012 RC/DC/convergence | Approved fixture suite within per-fixture absolute/relative and event-time tolerances; nonconvergence visible | P4; solver/model/tolerance decisions BLOCKED |
| FR-013 | Display simulated UART output | AVR UART adapter + serial UI | Contract/E2E T-FR013 byte stream/overflow | Exact bytes/order for golden program and stated framing configuration; bounded display and explicit overflow | P3; baud/framing profile BLOCKED |
| FR-014 | Inspect captured pin/signal traces | Trace store + visualization | Integration/property T-FR014 capture/filter/gap/downsample | Full retained canonical events match source; visible gaps/partial traces; plotting never rewrites data | P3; P1 internal trace fixture only |
| FR-015 | Selected 3D assembly view maps parts accurately | Three.js + approved asset map | Visual/integration/browser T-FR015 pin/model association | Each supported component/pin maps to approved model transform; fallback and GPU budget pass | P5; assets/device budget BLOCKED |
| FR-016 | Collaboration honors permissions and concurrent edits | Go auth + revisions + collaboration protocol | Security/concurrency E2E T-FR016 owner/editor/viewer/conflict | Role matrix denied/allowed actions exact; concurrent edits converge or expose deterministic conflict, never silent loss | P5; roles/merge policy BLOCKED |
| NFR-001 | Simulation independent of wall pacing | Rust scheduler + worker bridge | Unit/property T-NFR001 varying yield/batch/delay | Identical canonical trace for same input schedule under varied wall delays and batch sizes | P0/P1 |
| NFR-002 | Profile-specific reproducibility | Manifest + core + fixtures | Golden/differential T-NFR002 ten fresh runs/reset | Ten digital trace digests match within each approved browser; cross-browser equality required for published shared profile | P0/P1; analog tolerance later |
| NFR-003 | Bound and isolate untrusted workloads | Supervisor + sandbox + Worker limits | Security/integration T-NFR003 egress/files/fork/CPU/memory/output | Every server quota enforced; no forbidden network/host access; job fully reaped; browser run/trace limits and termination demonstrated | P0/P1; B5 |
| NFR-004 | Version public API/project contracts | Contracts + Go/API validators | Contract/schema T-NFR004 unknown version/compatibility | Unsupported major rejected with code; old supported fixture read without data loss; new migrations preserve source semantics | P1/P2 |
| NFR-005 | Engine/compiler failure does not crash API | Process/Worker boundary + supervisor | Fault injection T-NFR005 compiler crash/worker death/WASM trap | API stays available; one terminal outcome; fresh independent job can succeed after failure | P1 |
| NFR-006 | Errors actionable and free of secret/host-path leaks | Error contract + diagnostic sanitizer | Unit/security T-NFR006 seeded paths/tokens/markup | Sensitive sentinels absent from user responses; stable code, component/location and corrective action present | P1 |
| NFR-007 | Correlated bounded observability | Go job logs + browser run manifest | Integration T-NFR007 correlation/redaction/cardinality | Each fixture can be followed request-to-artifact-to-run via opaque IDs; no source dumps/high-cardinality metric labels | P1; full distributed traces beta |
| NFR-008 | Versions/licenses/provenance recorded | Build manifest + release pipeline | Supply-chain T-NFR008 inventory completeness/tamper | Every shipped direct/transitive dependency and asset accounted for; hashes verify; no unresolved blocking license issue | Before selected spike deps; full release gate |
| NFR-009 | Usable declared browser/device matrix | UI + Worker + accessibility | Browser/performance T-NFR009 flow/keyboard/context-loss | Complete POC flow on approved exact browser builds; interaction and control budgets below; no dead UI after context loss | P1; B4 |
| NFR-010 | Retention/deletion/backup/privacy documented | Storage adapters + operations | Operational/integration T-NFR010 deletion/quota/restore | POC data policy visible and local deletion tested; hosted deletion + restore achieve approved RPO/RTO before beta | P1 local policy; beta hosted BLOCKED on product policy |

Additional POC acceptance gates in document 02 map as follows: board/component scene -> FR-002/006; pinned build -> FR-005/NFR-008; timestamped LED output -> FR-007/008; firmware-visible button -> T-SIM-BUTTON below; control/invalid wiring -> FR-009/010; stable golden -> NFR-002; resource isolation -> NFR-003/005; explicit limitations -> FR-010; performance/go-no-go memo -> NFR-009 and Phase 1 exit.

### Required simulation fixtures beyond the matrix

| Test ID | Behavior under test | Expected evidence |
|---|---|---|
| T-SIM-BUTTON | Open pull-up HIGH, pressed LOW, released HIGH; input affects branch controlling LED | Accepted input cycle/order and firmware-visible read plus LED events agree |
| T-SIM-TIE | Button input and GPIO/timer observation share a logical boundary | Declared input/engine/net/observation ordering; no accidental arrival-order dependence |
| T-SIM-CONFLICT | Opposing strong drivers, floating input, weak pull-up versus ground | Explicit contention/floating diagnostic; strong LOW wins over weak HIGH |
| T-SIM-RESET | Dirty SRAM, timer/cycle state, queued button input and pending events | Reset new generation exactly equals fresh fixture run; old batch discarded |
| T-SIM-BOUNDARY | Input requested inside multi-cycle instruction | Actual accepted boundary recorded; no time rollback or fabricated exact injection |
| T-SIM-COREINIT | Arduino core initialization touches timer/ADC control registers | Only documented harmless initialization permitted; later unsupported active ADC operation fails |
| T-SIM-OVERFLOW | Event flood, trace full, missing ack, sequence gap | Bounded memory/backpressure; canonical trace marked partial on quota; UI recovers |
| T-SIM-REPLAY | Different wall delays and batch sizes with same accepted log | Equal canonical digest, including direction and net events |
| T-SIM-LOAD | Malformed HEX, overlapping/out-of-range records, wrong firmware hash | Load rejected before engine execution; no partially initialized run |

## 12. Recommended repository structure

Create only after approval, one directory when its first real file is needed. Keep supplied docs intact until approved amendments are made.

| Path | Purpose and ownership | Dependency rule / timing |
|---|---|---|
| apps/web | SolidJS app, circuit/firmware UI, state reducer, accessible controls, Worker entrypoint | Frontend owner; consumes schema/protocol; no electrical policy duplicated in renderer |
| packages/project-schema | Canonical versioned schema, compatibility rules and cross-language fixtures | Domain/contracts owner; no Go/Rust/UI imports; validators generated/implemented against same fixtures |
| packages/simulation-protocol | Message/event schemas, versioning and language conformance fixtures | Simulation owner; no dependency on upstream engine types |
| packages/component-sdk | Data-only component contract and validation | Add when component contract needs independent reuse; initial schema can live with project-schema |
| services/api-go | HTTP policy, sessions/auth, builds/jobs and safe artifact delivery | Backend owner; imports contracts, never imports emulator into API |
| engines/simulation-rust | Initially one crate with modules for graph, models, scheduler, lifecycle, events and adapter contract | Simulation owner; compiles WASM; split crates only for real ownership/build reasons |
| integrations/avr8js | Trusted TypeScript adapter, engine configuration, loader and conformance tests | Integration owner; imports protocol/engine; callback buffers keep core reentrancy safe |
| integrations/toolchains | Approved build recipes/manifests and license evidence | Build/security owner; no user-supplied recipes |
| components | Small catalog, data models and original/licensed assets with provenance | Component owner; core semantics independent of display assets |
| tests/fixtures | Canonical project/source/input logs/expected traces/manifests | Quality owner; language-neutral test data, one source of truth |
| infra | Actual build isolation configuration and later deployment/observability | Operations/security owner; no empty cloud hierarchy |
| docs/decisions | Accepted/rejected ADRs with evidence and date | Product/engineering owners approve material changes |
| .github/workflows or chosen CI | Required checks and reproducible evidence upload | Build owner; provider is a later implementation choice |

Root project license/security/contribution files should reflect an actual ownership/distribution decision. Do not copy a license template into the project before that choice. Avoid a generic shared/ui package, six tiny Rust crates, a plugin runtime or parallel Go/Rust service framework.

## 13. TDD implementation strategy

For **every** approved feature: define observable acceptance criteria -> write the failing test -> run and confirm the expected behavioral failure -> implement the minimum -> run and confirm pass -> refactor -> run focused/impacted checks -> update docs -> record actual commands/results. A missing dependency or syntax error is not the intended Red evidence.

Test layers and oracles:

- Unit: graph reference validity, digital resolution, stable ordering, lifecycle, error sanitization and quotas.
- Property-based: graph serialization/reordering, no dangling references after edits, order monotonicity, no terminal-to-running transition, bounded queue invariants. Record failing seeds and shrink counterexamples.
- Schema/contract: shared JSON fixtures through TS, Go and Rust; string-encoded u64 edge cases; unsupported major versions and required fields; malformed engine callbacks.
- Integration: offline build -> validated firmware -> adapter -> core events; process crash and cancellation; source persistence.
- Golden: small AVR instruction fixtures with hand-reviewed expected timing from instruction documentation; separately pin a compiled Arduino blink/button program. Never create expected results solely by blessing first engine output.
- Differential: execution with varying batch/yield sizes and fresh/reset initial states; compare exact digital traces. Physical measurements can later inform fidelity, not prove universal equivalence.
- E2E/browser: create, wire, edit, save/reopen, compile, start, press/release, pause/resume, reset and fail safely; include keyboard controls and WebGL context-loss recovery.
- Security: hostile build/resource fixtures, malformed data, origin/session attacks, stale capabilities, artifact authorization and secret redaction.
- Performance: declared hardware/browser/build mode, bounded fixtures, warm-up policy and sample count; report p50/p95, event rate, virtual-time throughput and peak memory where measurable.

Golden changes need a reason and reviewer approval. Store raw canonical traces and manifest hashes so diff review can locate the changed cycle and pin. Expected Arduino timing should come from a pinned build and independently reviewed instruction/timer behavior; do not assert the LED toggles at exactly 1000 ms merely because the source uses delay(1000).

**Proposed commands after tooling exists, not executed now:** cargo test / cargo fmt --check / cargo clippy; go test ./... / go vet ./...; the approved frontend package manager's typecheck/unit/browser commands; sandbox integration runner and two-clean-build comparison. Actual command strings and environment pins must be documented when the first slice selects tooling.

**CI gates:** formatting, lint/typecheck, unit/contracts, supported-engine integration/goldens, sandbox isolation, browser smoke, reproducible build, schema compatibility, SBOM/license/provenance, dependency/image/secret scans. Run expensive adversarial/compatibility suites on the relevant changes and before releases. Never mark a mandatory check skipped as passed.

No application tests were written or run in this analysis-only stage.

## 14. POC task breakdown

Every row is a small slice using the Red -> Green -> Refactor workflow above. Dependencies are explicit. Approval of the plan authorizes only this scope; scope-changing results require a revised decision.

| Order | Slice and first failing tests | Minimal result | Acceptance / dependency |
|---|---|---|---|
| 0 | Record approved decisions, exact artifact/license/security evidence and reference machine; no feature code yet | Accepted ADRs and complete spike pins | B1-B6 resolved to permit private spike; no install before artifact choice |
| 1 | Profile/schema negatives and string-time round-trip tests | Minimal contract and one fixed fixture | Wrong memory/profile/version rejected; no editor/scaffolding beyond test harness needed yet |
| 2 | Adapter memory, known instruction/GPIO and full-reset tests | JS avr8js harness + minimal Rust contract boundary | Exact target memory; source-level findings tested; no custom emulator |
| 3 | Boundary/tie/pause/replay/unsupported-I/O tests | Rust lifecycle/event/input policy and adapter characterization | T-SIM tests pass; measured JS/WASM overhead; hard no-go if guard/timing infeasible |
| 4 | Sandbox network/filesystem/resource/cancel tests with controlled probes | Isolated job executor and fixed toolchain recipe | Isolation demonstrated before arbitrary source compilation |
| 5 | Good/bad sketch, safe diagnostic and double-build tests | Go build job API plus authorized artifact flow | Equal program-byte hashes, bounded cancel, origin/session denial tests |
| 6 | Graph topology and button/LED model tests | Validated net graph and approved motif rules | Open/closed button and LED rules work without a renderer |
| 7 | Project round-trip/quota and minimal canvas interaction tests | Local project storage and basic 2D place/connect editor | Save/reopen exact source/graph, invalid circuit errors |
| 8 | Firmware editor persistence/diagnostic mapping tests | Monaco integration | Correct source/range mapping and clean disposal |
| 9 | Event reducer/stale-generation/E2E tests | Live GPIO-driven visuals and full control panel | UI follows simulation; pause/stop/reset distinguishable |
| 10 | Cross-browser/performance/fault/security acceptance tests | POC evidence bundle and go/no-go memo | Every P1 gate below met or explicit failed verdict; no automatic next-phase expansion |

Prefer proving the headless firmware-to-event path before building elaborate editor interactions. This addresses the highest technical risk first. Move sandbox evidence before real build handling, rather than bolting it on at the end.

After each feature, report files changed, tests written first, exact commands, actual Red/Green results, limitations, remaining risks and next task. Do not report planned tests as completed.

## 15. Phase-wise roadmap and exit criteria

| Phase | Scope | Measurable exit gate |
|---|---|---|
| Analysis (this report) | Read pack, inspect workspace, review sources, design and traceability | All 18 docs and 26 requirements accounted for; decisions and Unverified evidence explicit; user approval pending |
| P0 feasibility, after approval | Exact profile, minimal Rust/JS adapter, compiler isolation and pinned build path | One known firmware-to-GPIO path; correct SRAM/flash/reset; unsupported-use trap demonstrated; ten repeat traces equal; two isolated builds produce same program bytes; required quota/egress tests pass; measured performance report |
| P1 vertical POC | Approved circuit editor, local save, firmware editor/build, simulation controls and visuals | All P0 FRs and POC-relevant NFRs pass; complete E2E on declared matrix; all negative fixture errors visible; no unsafe unbounded worker or false supported-capability claim |
| P2 reliable editor/format | Selection, snapping, undo/redo, autosave conflict policy, import/export and real schema migration | Round-trip/property/migration suite passes; interrupted/quota save never silently loses acknowledged data; keyboard workflows pass |
| P3 validated components/firmware | UART/trace UX and selected new profiles/models | Each new model has owner, exact capability matrix, golden/negative tests, bounded resources and approved assets; no untested catalog expansion |
| P4 analog/hybrid | Approved SPICE adapter and coupling model | DC/RC/nonlinear fixtures pass approved numeric tolerances; threshold timing and convergence failures tested; no unsupported rollback claim |
| P5 3D/collaboration/education | Approved assets, roles, sharing/concurrency and learning flows | Permission denial and concurrent-edit suite passes; declared GPU/accessibility budgets; content/age/privacy review before intended audience |
| P6 HIL/professional | Local bridge and hardware profiles | Device allowlist, bridge authentication, failure/safety interlocks and documented compatibility field tests; separate security approval |

**Public beta is a release gate, not an automatic phase number.** Cloud accounts/persistence can be added after P1 as a separately approved slice before collaboration; they require PostgreSQL, project authorization, retention, backup/restore and hosted worker controls. A private POC passing simulation tests does not authorize public access.

Proposed POC performance gate to approve:

- Reference: desktop Windows 11 x64, at least four logical CPU cores and 8 GiB RAM; record actual CPU/GPU, RAM, OS, power mode and exact browser builds.
- Matrix: Chrome and Edge stable at test time for POC; Firefox/Safari evaluated before claiming broader desktop support. This is narrower than a general “all browsers” promise.
- Editor/control latency <=100 ms p95 over 100 scripted actions on approved fixture; active rendering median >=30 FPS with 100 displayed supported primitives, measured without background-tab throttling.
- Simulate 10 virtual seconds of pinned blink/button fixture in <=20 wall seconds on the reference device; keep interactions responsive. This is a proposed 0.5x floor, not a measured or hardware-accuracy claim.
- Correctness gate: ten fresh repetitions yield the same canonical trace in each browser and across approved browser builds.
- Warm-toolchain build of the fixture <=30 seconds p95 over ten builds; hard timeout remains 60 seconds. Exclude network fetch because jobs are offline.
- No queue/trace cap exceeded silently; no progressive growth in live Worker count across 100 reset/stop cycles. Record browser memory using supported instrumentation rather than claiming a portable exact heap measure.

If a performance target fails, report measurements and options; do not drop trace events or weaken virtual-time semantics to pass. If minimum hardware is unavailable, the performance gate remains Unverified.

Calendar estimates are intentionally withheld until adapter throughput, sandbox availability, team capacity and supported environment are known.

## 16. Critical risks and mitigations

| Risk | Severity / owner | Mitigation and stop condition |
|---|---|---|
| Engine event times or unsupported peripheral behavior misrepresented | Critical / simulation lead | Characterization and guard tests before UI integration; stop if supported envelope cannot be enforced |
| Wrong memory/reset copied from demo | High / adapter owner | Exact allocation and full recreation fixtures; source reviewed, runtime result pending |
| Rust/JS crossings miss responsiveness budget | High / simulation lead | Measure narrow vertical path; optimize batches with differential traces; never silently remove Rust authority |
| Simplified resistor model mistaken for electrical correctness | High / product + simulation | Fixed supported motif, visible approximation label, reject arbitrary networks |
| Compiler/sandbox escape or cross-tenant access | Critical / security + operations | Proven isolation and supervisor limits; private until release blockers pass |
| Toolchain/core licenses incompatible with distribution | Critical / product/legal owner | Exact archive/transitive inventory and intended license model; select alternative only after documented review |
| Golden tests merely reproduce an engine bug | High / quality lead | Independent hand-reviewed instruction traces, manufacturer documentation and reference fixtures |
| Old or misleading upstream source reference | High / dependency owner | Official-source provenance and pin; stale ngspice GitHub path excluded |
| Local storage eviction or failed save loses work | High / frontend/product | Explicit save failure states, visible storage limitation, tested reload/quota; portable export in P2 |
| Immutable runs accidentally incorporate new edits | High / domain owner | Snapshot hashes and stale-artifact rejection; editor changes require new run |
| Late job completion resurrects cancelled work | High / backend owner | Lease/attempt fencing and single terminal-state tests |
| Browser throttling changes live interaction time | Medium / simulation + UX | Record accepted logical input times; auto-pause policy; do not promise wall-time-identical replay |
| Too many frameworks/services delay correctness | Medium / architecture owner | One Go service, one Rust crate, one Worker, no Redis/gRPC/cloud simulation in POC |
| Unknown minors/geography/privacy obligations | High before public release / product owner | Keep private; decide intended audience, telemetry and retention before beta |

## 17. Blocking decisions requiring user input

Approving the recommended options below is sufficient to set the private POC product scope. It does not assert the outstanding technical/license checks have passed.

| ID | Decision | Recommended option and trade-off |
|---|---|---|
| B1 | POC deployment/accounts/persistence | Private single-user POC; local browser save; session-protected Go build API; no cloud accounts/database yet. Smaller scope, but local storage is not backed up |
| B2 | Exact fidelity and supported circuit | Approve uno-digital-poc-v1 from section 9: D13 LED + 220-ohm resistor, D2 pull-up button, no analog or peripheral expansion. Narrow circuit, easier to validate honestly |
| B3 | Engine/toolchain approach | Approve evaluating avr8js 0.21.1 + Rust WASM and Arduino CLI 1.5.1 / AVR core 1.8.8 tuple. Adoption depends on compatibility, license and isolation evidence |
| B4 | Browser/hardware/performance policy | Approve Chrome/Edge Windows desktop POC and proposed budgets in section 15. Other browsers remain unclaimed until tested |
| B5 | Build environment | Approve a dedicated Linux isolation environment for the private POC. Actual available VM/host mechanism must be inspected and selected before builds; no unsandboxed fallback |
| B6 | Intended product license/distribution | Private evaluation only for initial authorization; public/proprietary/open-source distribution decision remains required before shipping copyleft-bearing artifacts or service arrangements needing review |

**Technical blockers are not user preferences to waive:** exact host artifact checksums and license evidence; selected package compatibility; actual sandbox mechanism/availability; engine I/O-guard completeness; timestamp characterization; and measured throughput. Resolve these in the approved bounded P0 work. If any require a material profile/security/license change, stop with concrete evidence and a revised choice.

Approval should explicitly permit P0 feasibility implementation; it can also authorize progression into the specified P1 scope **only after P0 gates pass**. Neither authorizes later phases or a public deployment.

## 18. Non-blocking decisions that can be deferred

- Product name/domain/branding for public use; keep a neutral working title meanwhile.
- PostgreSQL/cloud account design, sharing permissions and collaboration merge policy until the cloud slice.
- Redis, gRPC, server simulation runtime and autoscaling until workload evidence justifies them.
- General component SDK packaging until a second independently maintained model needs it.
- Portable export compatibility specifics for FR-011, real schema migrations, UART framing and trace-chart library until their phases; reserve explicit schema versioning now.
- Analog solver build, coupling/tolerances, Three.js assets, CAD import and HIL until approved prerequisites pass.
- Broad browser support and touch/mobile UI; label the initial matrix precisely.
- Public telemetry/consent, geography/age and hosted retention/RPO/RTO; mandatory before beta, not before a private headless spike.

## 19. Proposed documentation corrections

No supplied document was rewritten. Apply these amendments after approval and preserve original requirement IDs.

1. **00/10/14/15:** make approval explicitly precede repository scaffolding and executable Phase 0; move isolation tests before submitted firmware compilation.
2. **02:** include pause/resume in every POC scope statement; assign NFR phases; distinguish local save from cloud save, internal trace fixtures from trace-inspection UX, and initial version validation from later migration.
3. **03:** separate private feasibility blockers from public-release choices; record accepted B1-B6 decisions with owners/evidence.
4. **04/05:** specify JS avr8js plus Rust WASM in one Worker; Go remains only product API; remove mandatory Rust service/Redis/PostgreSQL from private POC topology.
5. **06:** replace canonical integer-nanosecond-only event time with cycle count/frequency and precise string serialization; add delta/phase/generation semantics, instruction-boundary observations and accepted input logs.
6. **06:** split build job and local run state machines; add pause/resume/stop/reset acknowledgement, stale generation handling, hidden-tab/disconnect policy and immutable edited revision behavior.
7. **06/09:** define the LED/resistor/button motif, driver strength/conflict rules, valid pin subset, unsupported-register enforcement and no hardware-equivalence claim.
8. **07/17:** enforce the user's strict test-first policy; document independent golden oracles, actual Red/Green evidence, property seeds and requirements coverage.
9. **08:** start with one Rust crate and one TypeScript adapter; add directories/services only when implemented; fixtures have one language-neutral home.
10. **09/16:** add dependency audit with exact evaluation pins, artifact checksums, intended distribution mode, compiler/core/runtime and asset provenance; replace stale ngspice acquisition link.
11. **10:** consistently call analog integration Phase 4, not “phase 2”; attach measurable gates and a public-beta gate separate from features.
12. **11/12:** add origin/session protection for local API, browser sandbox limits, build cache authorization, job fencing, concrete quotas, retention/restore targets and bounded metrics.
13. **13:** introduce ADRs for target profile, JS/Rust ownership, timing/inputs, compiler isolation, project storage, licensing/distribution, browser matrix and failure semantics.
14. **11/17:** reconcile non-waivable public-release blockers and severity exception policy.

## 20. Final implementation recommendation and approval gate

**Proceed only with the scoped P0 feasibility work, followed by P1 if evidence passes.** The product direction is feasible enough to justify a narrow experiment, not yet validated enough for a production promise.

The exact proposed POC is: one Uno/ATmega328P 16 MHz profile; one D13 LED with fixed 220-ohm series resistor; one D2 INPUT_PULLUP button; wires and basic 2D editing; local create/open/edit/save; embedded firmware editor; pinned isolated Arduino compilation; browser avr8js + Rust WASM execution; timestamped GPIO/component feedback; start, pause, resume, stop, reset; strict TDD and automated acceptance tests.

Architecture decisions for approval: SolidJS/TypeScript/PixiJS/Monaco; one Go control plane; one Rust simulation core; JS engine adapter in the same Worker; cycle-based canonical time and deterministic input replay; private local project storage; isolated Linux build execution. Analog, 3D, collaboration, custom models/binaries, cloud accounts and other MCU profiles remain outside this approval.

First implementation tasks after approval: complete selected artifact/environment checks and ADRs; write profile/schema and adapter memory/reset tests; demonstrate a known firmware-to-GPIO trace through the Rust/JS boundary; prove unsupported-use detection and build isolation before connecting the editor.

**Unresolved blockers:** B1-B6 approval; exact host artifact/license clearance; sandbox availability; adapter timing/guard proof; package compatibility and measured performance. An approval authorizes resolving these through the bounded spike, not ignoring them.

**Approval requested:** approve the recommended B1-B6 scope and P0 plan, with P1 progression conditional on its acceptance gates. If the desired account, analog, browser or distribution scope differs, revise those decisions before implementation.

The reason for stopping here is the user's supplied master prompt, section 13: “Do not begin implementation until I explicitly approve it.” No implementation has begun.

### Analysis verification record

- Read all 18 supplied documents and the attached master prompt.
- Inspected workspace inventory and attempted Git branch/status; no repository exists.
- Reviewed primary upstream pages, pinned source snippets, package metadata and repository heads.
- Recorded failed/missing evidence as Unverified; no claim of completed legal/security clearance.
- Created the report, dependency audit and two evidence JSON files only.
- Planned all 26 requirement verification paths and eight requested diagram types.
- Application tests, firmware builds, security probes and benchmarks: **not run**.

