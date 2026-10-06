# Arduino sketch library notices

ByteLab installs unmodified library sources from the exact Arduino-registry URLs
and SHA-256 checksums in `config/arduino-libraries.lock.json`. Archives retain their
original notices. Files beside this README are verbatim copies of license files
from those archives; the Stepper source notice and LiquidCrystal README are also
included because those packages do not contain a standalone license file.

- LiquidCrystal 1.0.7: LGPL-2.1-or-later, declared in its README.
- Servo 1.3.0: LGPL-2.1 license supplied in the archive.
- Stepper 1.1.3: LGPL-2.1-or-later source notice.
- Bounce2 2.71.0: MIT.
- ArduinoJson 7.4.3: MIT.
- DHT sensor library 1.4.7: MIT.
- Adafruit Unified Sensor 1.1.15: Apache-2.0.
- Adafruit BusIO 1.17.4: MIT.
- Adafruit GFX Library 1.12.6: BSD-2-Clause.
- Adafruit SSD1306 2.5.17: BSD-3-Clause.

Wire, SPI, EEPROM and SoftwareSerial are unmodified libraries bundled with the
already pinned Arduino AVR 1.8.8 core; their source headers and core license files
remain in that installed package. Library code is compiled into user sketches
when referenced, not bundled into ByteLab's browser JavaScript.
