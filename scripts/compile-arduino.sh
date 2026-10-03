#!/bin/bash
set -euo pipefail
umask 077
target=${1:-arduino:avr:uno}
case "$target" in
  arduino:avr:uno|arduino:avr:nano:cpu=atmega328|arduino:avr:mega) ;;
  *) echo 'Unsupported compilation target' >&2; exit 2 ;;
esac
mkdir -p /work/sketch /work/build /work/out /work/downloads /work/user /work/cache
cp /input/sketch.ino /work/sketch/sketch.ino
export ARDUINO_DIRECTORIES_DATA=/toolchain/data
export ARDUINO_DIRECTORIES_DOWNLOADS=/work/downloads
export ARDUINO_DIRECTORIES_USER=/work/user
export ARDUINO_BUILD_CACHE_PATH=/work/cache
/toolchain/cli/arduino-cli compile --fqbn "$target" --jobs 2 --clean \
  --libraries /toolchain/libraries --build-path /work/build --output-dir /work/out --no-color --warnings all /work/sketch
cp /work/out/sketch.ino.elf /work/firmware.elf
cp /work/out/sketch.ino.hex /work/firmware.hex
/toolchain/data/packages/arduino/tools/avr-gcc/7.3.0-atmel3.6.1-arduino7/bin/avr-objcopy \
  -O binary -R .eeprom /work/firmware.elf /work/firmware.bin
