# SPICE analog analysis

The application includes ngspice-backed circuit analysis alongside its existing
interactive DC and AVR modes. The validated local package is Ubuntu
`ngspice=42+ds-3build1`; the model revision is `ngspice-analog-v1`.
The actual engine version, generated deck, complete numerical results and
diagnostics are included in analysis exports.

## Use the application

Select the **Analog analysis** tab on the compact home page for seven wired
labs, analysis capabilities and an on-demand custom circuit guide. Examples
are searchable and paginated. **How to build your own** opens a five-step
guide with component locations, wiring and a custom RC experiment.
Choose **Build your own analog circuit** to start with an empty canvas and
Components filtered to the **Analog analysis** category. No example circuit
is loaded. Add your own parts, set their values in Properties, wire a ground
reference, and open Circuit → Analog analysis to solve.

1. Run `npm.cmd start`. The launcher installs the validated analog engine in
   the dedicated `CircuitStudioBuild` distribution if it is absent. It does
   not install ngspice into Windows or other WSL distributions.
2. Open `http://127.0.0.1:8787`, then Examples and any **SPICE:** example.
3. Use Properties to configure component values. Pins and wires, including
   breadboard strips, determine connectivity. Connect Analog ground to the
   circuit return. Existing battery projects can use battery negative as the
   implicit reference.
4. Press Run to open Analog analysis, or choose Circuit → Analog analysis.
   Select operating point, transient, AC or small-signal noise and press
   **Solve circuit**.
5. Select a waveform and move the sample cursor or click the plot. The table
   shows the solved voltages, terminal currents, motor speed and battery SOC.
   Real transient samples also feed the canvas readings and voltage meter.
6. Export CSV, the reproducible analysis JSON, or the generated SPICE deck.

Seven examples demonstrate RC charging/filtering, RLC ringing, a transistor
amplifier, op-amp feedback, motor inductance/flyback, battery discharge and
sensor noise/filtering. Saved contacts are held at their saved positions;
use a pulse source for time-dependent switching excitation. Momentary buttons
are released in batch analysis. This is analysis of a saved circuit, not
simultaneous execution of an Arduino sketch.

## Device equations and assumptions

| Component | Implemented model |
| --- | --- |
| Resistor | Ohm's law, thermal noise in small-signal noise analysis |
| Capacitor | `I = C dV/dt`, configured initial voltage |
| Inductor | `V = L dI/dt`, series winding resistance and initial current |
| Diode | SPICE exponential junction, series resistance, junction capacitance, transit time and breakdown; temperature handled by ngspice |
| LED | Generic exponential junction calibrated to the color's nominal forward junction voltage at 20 mA, plus 15 Ω resistance; differs from the live DC fixed-drop model |
| NPN/PNP | SPICE BJT model with configurable IS, forward beta, Early voltage, junction capacitance and forward transit time; generic reverse beta is 1 |
| NMOS/PMOS | Level-1 MOS equations, configurable threshold, KP and channel modulation; bulk tied to source, added gate-source capacitance |
| Op-amp | Finite open-loop gain, one dominant pole determined by GBW, differential input resistance, output resistance and clipping to actual supply rails minus headroom |
| Voltage source | DC, sine or pulse excitation; separate AC magnitude and phase |
| Motor | `V = RI + L dI/dt + kω`, `J dω/dt = kI − bω − τload tanh(ω/0.01)` |
| Flyback | Explicitly wire a diode across the inductive load; inductive and diode equations determine current decay |
| Battery equivalent circuit | `dSOC/dt = −Idischarge/(3600 capacityAh)`, linear OCV between configured empty/full voltages, series resistance and a polarization R‖C section |
| LM35/TMP36 | Powered nominal temperature-to-voltage source, configurable output resistance, additive calibration offset and optional sampled output noise |
| NTC | Actual 10 kΩ divider, beta equation R25=10 kΩ and B=3380 K; configurable output loading, offset and optional output noise |
| Sensor/noise source | Configurable nominal voltage, output resistance and seeded Gaussian samples interpolated linearly in time |

Current is positive **into the first listed component terminal**. Supply
current is normally negative while supplying energy. Two-terminal power is
`V I`, positive when absorbed. Power and current ceilings produce rating
warnings for resistors, LEDs and configured battery trips; batch SPICE does
not stop at these warnings or invent a physical protection device.

Op-amp supply quiescent current, slew/current limits, input protection,
offset/drift and full internal power accounting are not in this generic
macromodel. A Level-1 MOS model is not a modern power-MOSFET vendor model;
switching loss or precise reverse recovery predictions require appropriate
device data. Sensor supply current and thermal response are not inferred.
LM35 output is suppressed below 4 V supply; TMP36 below 2.7 V. The configured
sensor temperature is independent of the analysis semiconductor temperature.

The motor load is smoothly regularized near zero speed, not exact static
friction. Motor speed is represented by the saved `v(omegaN)` vector in rad/s;
the application converts it to RPM. Saved `v(socN)` represents dimensionless
state of charge, despite the raw SPICE node variable's `voltage` type.

Battery SOC is initialized for transient analysis; the initial-condition
option is required. Operating-point and AC/noise analyses hold SOC fixed
at the configured initial value. Transient results outside SOC 0–1 are
rejected; shorten the run or change the initial charge/capacity. This is an
equivalent circuit, **not an electrochemical or charging-safety simulation**.
There is no aging, diffusion chemistry, hysteresis or temperature-dependent
capacity. Manufacturer OCV/impedance curves are needed for device calibration.

Noise RMS specifies the Gaussian **sample** standard deviation, not V/√Hz.
Linear interpolation changes continuous-time RMS and spectral shape. Samples
are generated from the analysis seed and component ID, independent of solver
adaptive timesteps. A measured sensor noise distribution/bandwidth must be
used to calibrate these settings. Small-signal noise mode calculates ngspice
device/resistor noise spectra around the bias point; the sampled transient
noise source does not add its sample RMS as a spectral density. Supply an
input voltage reference source and output node for noise analysis.

## Numerical behavior and service controls

ngspice performs its nonlinear solves and adaptive transient integration,
using Gear integration with `reltol=1e-5`, `abstol=1e-12 A` and
`vntol=1e-7 V`. Maximum timestep is an upper bound; the engine may take
smaller steps. With initial conditions enabled, capacitor/inductor state is
used without solving a quiescent operating point. Disable it to start ordinary
analog circuits from their DC operating point.

The API accepts typed numeric elements, not raw netlists, scripts, arbitrary
model cards, file includes or SPICE commands. The server generates internal
node/device names and validates model parameters against the same definitions
used by Properties and project imports. Unsupported components and disconnected
networks fail explicitly rather than being omitted. Convergence failures,
incomplete or nonfinite results are rejected.

Analyses require the existing same-origin session. Two analyses can execute
concurrently without holding the session/build mutex. Each process has a
6-second deadline, a 512 MiB address-space limit, a CPU limit and an 8 MiB
file limit. Bubblewrap isolates the process with no network, a read-only system
runtime, dropped capabilities and only its private scratch directory writable.
That directory is cleaned on completion.
Client cancellation terminates its server request/process. Input is capped
at 256 KiB, 128 modeled elements and node numbers 0–512. Transient requests
allow up to 20,000 nominal intervals and 60 seconds; results allow up to
50,000 adaptive points and 500,000 scalar values. Noise sources have sample
budgets. Analyses exceeding these limits return an error, not truncated data.

## Verification and reproducibility

- `npm.cmd test`: project validation, connectivity, analysis samples/exports,
  and existing DC/AVR/sensor regressions.
- `npm.cmd run test:analog-engine`: runs the actual ngspice analytical model
  and authenticated API tests inside the dedicated WSL distribution.
- `npm.cmd run typecheck` and `npm.cmd run build:web`.
- With the local app running, `npm.cmd run test:analog`: Chrome and Edge tests
  of all seven examples, waveform cursor, AC/phase and noise spectra, repeatable
  noise, discharge, exports, settings invalidation and mobile layout.
- `npm.cmd run test:home-analog`: opens every home-page analyzer lab and builds
  a custom RC circuit using the component library and wiring controls; checks
  its solved response against the analytical 1 ms time constant in both browsers.

Engine tests compare RC/RL transients and RC AC response to analytical
solutions, check node current and power balance, temperature direction and
reverse diode leakage, both transistor polarities, MOS saturation current,
op-amp feedback/bandwidth/rail limits, motor acceleration/flyback, battery
discharge and repeatable noise, powered sensors and output loading. Malformed
input, floating networks and invalid raw output also have regression checks.

Browser evidence: [results](evidence/analog-e2e.json),
[Chrome view](evidence/analog-chrome.png), [Edge view](evidence/analog-edge.png).
These checks validate the stated models; they do not certify arbitrary real
hardware or establish manufacturer accuracy.

References: [ngspice manual and model equations](https://ngspice.sourceforge.io/docs/ngspice-manual.pdf)
and [official analysis documentation](https://ngspice.sourceforge.io/docs.html).
ngspice is installed as a system package; it is not copied into the web bundle.
Its license/copyright notices are available in the installed package under
`/usr/share/doc/ngspice/copyright`.
