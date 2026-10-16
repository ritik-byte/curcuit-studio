# Arduino sketch library expansion

Delivered 2026-10-06; installed in the local WSL2 compiler and web application.

Open **Code → Libraries**, or **View → Sketch libraries**. Search by library,
author or header, filter by category/support, and select **Use** to add an include.
Existing sketch contents are retained and duplicate includes are avoided.
The five simulation entries also offer complete example projects through the
existing save-preserving project-switch workflow.

The workflow follows Arduino's documented search, description, include and example
patterns: [Install libraries in Arduino IDE](https://support.arduino.cc/hc/en-us/articles/5145457742236-Install-libraries-in-the-Arduino-IDE).
ByteLab uses its own UI and a provisioned library set. It is not a copy of the
Arduino IDE or an unrestricted online/ZIP library installer.

## Installed set

| Library | Version | Runtime scope |
| --- | --- | --- |
| LiquidCrystal | 1.0.7 | Existing parallel LCD simulation profile |
| Bounce2 | 2.71.0 | Verified D2 button and D13 LED example |
| ArduinoJson | 7.4.3 | Verified JSON serialization and Serial output |
| Servo | 1.3.0 | Timer-driven execution on Uno/Nano/Mega; see [Servo phase](SERVO_LIBRARY_ACCEPTANCE.md) |
| Stepper | 1.1.3 | Compile only; direct coil-drive model unavailable |
| DHT sensor library | 1.4.7 | DHT22 timed response, signed temperature, humidity and checksum; DHT11 unsupported |
| Adafruit Unified Sensor | 1.1.15 | Compile only; sensor interface dependency |
| Adafruit BusIO | 1.17.4 | Compile only; I2C/SPI execution unavailable |
| Adafruit GFX Library | 1.12.6 | Compile only; display protocols unavailable |
| Adafruit SSD1306 | 2.5.17 | Compile only; OLED execution unavailable |
| Wire | 1.0 | Bundled with AVR 1.8.8; compile only |
| SPI | 1.0 | Bundled with AVR 1.8.8; compile only |
| EEPROM | 2.0 | Bundled with AVR 1.8.8; compile only |
| SoftwareSerial | 1.0 | Bundled with AVR 1.8.8; compile only |

The five supported profiles do not certify every API or circuit configuration.
Bounce2 sees ideal contact transitions, not generated mechanical bounce.
ArduinoJson is constrained by the selected AVR's RAM. Unsupported peripheral
access continues to fail through the existing execution guards.

## Provenance and provisioning

The authoritative lock is `config/arduino-libraries.lock.json`. Registry archives
come from [Arduino's library index](https://downloads.arduino.cc/libraries/library_index.json.gz)
and match its SHA-256 checksums. Versions were selected on the review date;
LiquidCrystal remains at its existing version. Bounce2's archive identifies
itself as 2.71, while Arduino's registry normalizes it to 2.71.0; both are pinned.
All declared registry dependencies are installed. Wire/SPI are supplied by the
existing pinned core. Compiler jobs remain offline with a read-only toolchain.

The installer stages and validates every archive before publishing new folders.
Checks include checksum, package name/version, public headers, expansion bounds,
path traversal, absolute paths, unexpected roots and symlinks. Existing same-version
directories must match the pinned source files before installation can continue.
License files are retained in installed archives and copied to
[the library notices directory](licenses/arduino-libraries/README.md).

New deployments must run the updated library provisioner with this lock before
serving the new UI. The UI catalog describes that provisioned set; it does not
query a remote compiler's live inventory or install packages from the browser.
Projects retain include statements, but do not yet lock dependencies individually.

## Original library-manager validation

The subsequent Servo phase adds execution coverage and increases the Node suite
to 169 tests; see [its acceptance report](SERVO_LIBRARY_ACCEPTANCE.md).

- **42 actual isolated compiler builds:** every entry exercised on Uno, classic
  Nano and Mega. Sketches instantiate/call the relevant APIs and dependencies.
- Compiled Bounce2 firmware processes two timed presses and toggles the wired LED
  once per press. Compiled ArduinoJson firmware emits the expected document and
  repeats after reset. Firmware/source/hash fixtures are retained.
- **161 Node tests**, TypeScript and production build passed.
- **4 installer tests on the Linux provisioner** passed, including malformed
  archives and checksum/identity rejection. Windows normalizes ZIP backslashes,
  so that specific malformed-entry test runs on Linux.
- Chrome and Edge passed catalog counts, search/filter/empty states, dependency
  labels, compile-only scope, no-code guards, duplicate-free includes, preserving
  source, save/reload, both actual build/run examples, and mobile overflow checks.

Evidence: [compiler builds](evidence/library-builds.json),
[browser checks](evidence/sketch-libraries-e2e.json),
[desktop UI](evidence/sketch-libraries-chrome.png), and
[mobile UI](evidence/sketch-libraries-mobile-chrome.png).
