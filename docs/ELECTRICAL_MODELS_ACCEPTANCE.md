# Electrical models and specifications — 5 October 2026

This phase adds three temperature-sensor models, nominal LED electrical calculations,
component documentation, and direct supply-net checks. It does not introduce ESP32,
STM32 or RP2040 firmware execution, or a general circuit solver.

## User workflow

- **Examples → Temperature lab example → Build sketch → Run** starts a compiled
  Uno sketch reading LM35 on A0, TMP36 on A1 and NTC on A2. Open **Serial** for raw
  ADC values and calculated temperatures. Change each sensor independently through
  **Properties → Temperature (°C)**, including while paused. Reset restores project
  temperatures; live run adjustments do not rewrite saved initial conditions.
- A component's **ⓘ**, in the library or Properties, opens a draggable, resizable
  specifications panel. Ratings, wiring instructions, model scope, omissions and
  manufacturer links are separate. Generic entries without verified vendor data
  explicitly disclose this. No information banner permanently occupies the canvas.
- **Circuit → Electrical checks** shows supply-net issues, supported AVR topology
  errors, nominal LED ON currents, individual resistor dissipation and temperature
  output voltages. It also flags potential combined GPIO LED overloads. Results are
  a snapshot; run the check again after editing or changing live inputs.
- Resistor resistance and wattage are editable in Properties and persist through
  save/export/import. LED Properties show current and a nominal brightness scale;
  resistor Properties show calculated power while the LED is on.
- Menus/tools remain above the canvas. Unsupported boards display **Layout only**
  and **Execution unavailable**, with Build disabled.

## Models and numerical contract

| Model | Implemented behavior | Limits |
| --- | --- | --- |
| LM35 | Vout = 10 mV/°C, 2–150°C, board 5V supply | Basic single-supply circuit only; negative temperatures and alternate packages/circuits are not modeled |
| TMP36 | Vout = 500 mV + 10 mV/°C, −40–125°C, 3.3V/5V supply | Nominal transfer only |
| NTC module | 10 kΩ fixed resistor to VCC, 10 kΩ R25 thermistor to GND; B25/50 = 3380 K | Uses nominal Murata NCP18XH103F03RB parameters; three-terminal module is a simulator construction, not a Murata module |
| LED | Fixed Vf: red 2.0V, yellow 2.1V, green 2.2V, blue 3.2V; I = max(0, 5−Vf)/ΣR | Generic assumed forward drops; no exponential diode curve, tolerance or reverse leakage |
| RGB / digit | Separate resistor per wired channel; RGB Vf as above, digit Vf 2.0V | Boolean channel display; no calibrated optical/PWM model |
| Resistor | 1 Ω–10 MΩ, I²R per series resistor; power rating 0.01–10W, default 0.25W | Supported LED branches only, not arbitrary resistor networks |

Exported traces identify this model revision as `nominal-electrical-v1`.

Temperature voltages are rounded to 1 mV and fed into the existing AVR ADC with
its fixed 5V reference. Negative and fractional Celsius inputs retain their values
in scheduled input records. The NTC uses:

```text
R(T) = 10000 × exp[3380 × (1/(T+273.15) − 1/298.15)]
Vout = VCC × R(T)/(10000 + R(T))
```

Constant beta is an approximation, not the manufacturer's complete R/T curve.
No sensor noise, self-heating, thermal delay or output loading is calculated.

An LED branch above 20 mA or a resistor above its configured wattage is rejected
before execution. During execution, simultaneously active modeled LED loads above
20 mA on one GPIO stop the simulation and retain a partial trace. This is a
conservative simulator policy, not a universal absolute maximum rating. It does
not include other loads, aggregate MCU/package/port current, regulator heating or
supply droop. GPIO HIGH/LOW remain ideal voltage sources.

The earlier large repeated-parts test had 200 × 220Ω LED branches on one GPIO.
That overload is no longer treated as a valid circuit. Its capacity test now uses
100kΩ per branch (6 mA combined nominal red-LED current); a separate test verifies
that overloading a shared GPIO produces `GPIO_CURRENT`. LEDs retain per-instance
state; there is no one-LED restriction.

## Board and electrical-check scope

Uno, Nano and Mega retain compiled AVR execution. ESP32 DevKit, Nucleo L031K6 and
Pico retain layout support and now have manufacturer references and electrical
domain guidance. Their compilers and CPU/peripheral engines are still absent.
No new board architecture is marked runnable.

Supply checks follow direct wires, board ground/3.3V aliases and individual
breadboard strips. Known rails are treated as ideal powered rails; the ESP32
DevKit check assumes a USB-powered 5V VIN, and Pico VBUS is treated as USB 5V.
They detect incompatible rail joins, known sensor supply-range violations and
direct supply connections above the GPIO logic-domain policy. STM32 checks are
conservative and do not implement every pin's 5V-tolerance exceptions. They do not
solve resistor dividers, indirect paths through arbitrary components, missing
grounds on every layout-only device, all signal-to-signal voltage compatibility,
or complete power-source presence/ownership. A clean report is not proof of a
safe or functional circuit.

The catalog contains 95 entries: 27 marked simulation, 56 layout-only, 12 planned.
Only entries backed by implemented models execute. DHT22, HC-SR04 and the remaining
protocol-based sensors still require separate device implementations. Batteries
remain ideal; no discharge/current/regulator-transient model was added.

## Sources reviewed

Source links are also embedded in `packages/project-schema/src/specifications.ts`.
These are specifications for real parts; they do not imply all specified behavior
is simulated.

- [Texas Instruments LM35, Rev H](https://www.ti.com/lit/ds/symlink/lm35.pdf)
- [Analog Devices TMP35/36/37, Rev H](https://www.analog.com/media/en/technical-documentation/data-sheets/tmp35_36_37.pdf)
- [Murata NCP18XH103F03RB](https://www.murata.com/en-sg/products/productdetail?cate=luNTCforTempeSenso&partno=NCP18XH103F03RB)
- [Espressif ESP32-WROOM-32](https://www.espressif.com/sites/default/files/documentation/esp32-wroom-32_datasheet_en.pdf)
- [Raspberry Pi Pico official documentation](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html)
- [ST STM32L031x4/6](https://www.st.com/resource/en/datasheet/stm32l031k6.pdf)
- [Arduino Uno](https://docs.arduino.cc/resources/datasheets/A000066-datasheet.pdf),
  [Nano](https://docs.arduino.cc/resources/datasheets/A000005-datasheet.pdf),
  [Mega](https://docs.arduino.cc/resources/datasheets/A000067-datasheet.pdf)
- [Allegro A4988 datasheet](https://www.pololu.com/file/0J450/a4988_DMOS_microstepping_driver_with_translator.pdf)
- [Hitachi HD44780U](https://cdn-shop.adafruit.com/datasheets/HD44780.pdf)

## Validation

- 137 TypeScript tests pass, including six new electrical/temperature tests.
- Real local-builder firmware produces ADC counts `51,153,337` at 25°C. Scheduled
  100°C LM35, −40°C TMP36 and 50°C NTC produce `204,20,198`. Runs replay identically
  with instruction quanta 32 and 4096; reset restores initial readings.
- Tests cover wrong supply, missing return, conflicting ADC drivers, value bounds,
  current/power telemetry, resistor overload, combined GPIO overload/partial trace,
  and breadboard-aware overvoltage checks on all three layout board families.
- Chrome 153.0.8010.54 and Edge 154.0.4258.53 pass the new electrical browser suite:
  build/run, independent live temperatures, reset, manufacturer links, resistor
  save/reload, live current, supply error messages, Pico voltage checks, top menu
  placement and mobile page width. No page errors were observed.
- Display/IDE and repeated-parts Chrome/Edge regressions pass: compiled Mega LCD,
  A15, LiquidCrystal inclusion/save, both LCD sizes, RGB, seven-segment, multiple
  LED/button/ADC instances and clear compiler diagnostics.

Evidence: `docs/evidence/electrical-models-e2e.json`, associated screenshots,
`displays-ide-e2e.json`, `multiple-parts-e2e.json`, and compiled source/firmware/hash
metadata in `tests/fixtures/compiled/temperature-lab`.

## Subsequent engineering work

Each new architecture needs a pinned CPU engine, matching compiler/toolchain,
peripheral mappings, reset/interrupt/ADC/UART tests with real firmware, and worker
resource limits before its runnable badge can change. A general analog solver
needs a separate netlist contract, device models and numerical convergence tests.
These are remaining development tasks, not completed capabilities of this phase.
