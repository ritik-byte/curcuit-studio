# DHT22 and MQ-2 simulation

Both sensors have examples on the landing page and in the workspace. Select an
example, Build sketch, Run, then select its sensor in Properties. Live changes
are ordered by the existing Rust input scheduler; reset restores the project.

## DHT22

The three-pin module connects VCC to 5V, GND to ground and DATA to D2 in the
example. It assumes an ideal onboard pull-up. Bare hardware needs an external
pull-up. Temperature ranges from -40 to 80 °C and humidity from 0 to 100 % RH,
rounded to tenths when encoded.

A host LOW lasting at least 1 ms requests a reading. The sensor starts its
response after 30 µs with 80 µs LOW, 80 µs HIGH, then 40 bits. Each bit has 50 µs
LOW and 26 µs (zero) or 70 µs (one) HIGH. Humidity and sign-magnitude temperature
occupy two bytes each, followed by the low byte of their sum. A trailing 50 µs
LOW ends the transaction. Values are latched at request time; another request
within 2 seconds is ignored. Reset clears the transaction and read interval.

The example runs the installed Adafruit DHT sensor library 1.4.7 and reads every
2.1 seconds. Its library entry offers this example and labels DHT22 as supported.
DHT11, power-up warm-up, noise, accuracy tolerances, condensation and thermal lag
are not modeled. GPIO transitions occur at instruction boundaries.

Reference: [Aosong DHT22 datasheet](https://cdn-shop.adafruit.com/datasheets/DHT22.pdf).

## MQ-2 module

VCC connects to 5V and GND to ground. AO connects to A0 and DO to D2 in the
example; either signal can also be used independently. The declared generic
module model drives AO to `round(5000 * level / 1023)` mV, which the firmware
reads through the real emulated ADC. DO is active LOW when `level >= threshold`.
Both controls are integers from 0 to 1023 and can change independently live.

The setting is a simulated analog level, not calibrated ppm. No gas chemistry,
gas selectivity, heater current, warm-up, drift or environmental compensation is
modeled. Comparator threshold and polarity are module assumptions, not universal
manufacturer specifications. These limits appear in the controls and component
information.

Reference: [Winsen MQ-2 manual](https://www.winsen-sensor.com/d/files/manual/mq-2.pdf).

## Validation

- `node scripts/compile-environment-fixtures.mjs` compiles the included sketches
  in the existing isolated builder and records hashes with the binary fixtures.
- `npm.cmd test` covers protocol timing and checksum, signed temperature and
  humidity endpoints decoded by DHT.h, live independent properties, input bounds,
  pause/reset, MQ-2 analog and alarm changes, deterministic replay and bad wiring.
- `npm.cmd run typecheck` checks TypeScript.
- `npm.cmd run test:environment-sensors` checks both landing-page launches and
  filters, real builds, live readings, traces, pause/resume, reset and Worker
  release in Chrome and Edge with isolated browser profiles. JSON evidence and
  per-sensor screenshots are saved under `docs/evidence`.

Numeric input traces may include `property` to distinguish humidity and alarm
threshold from a sensor's primary value. Replay passes that optional property
back to `Runtime.analog`; older primary-value inputs remain compatible.
