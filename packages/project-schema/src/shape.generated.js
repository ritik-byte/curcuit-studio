var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// node_modules/ajv/dist/runtime/ucs2length.js
var require_ucs2length = __commonJS({
  "node_modules/ajv/dist/runtime/ucs2length.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    function ucs2length(str) {
      const len = str.length;
      let length = 0;
      let pos = 0;
      let value;
      while (pos < len) {
        length++;
        value = str.charCodeAt(pos++);
        if (value >= 55296 && value <= 56319 && pos < len) {
          value = str.charCodeAt(pos);
          if ((value & 64512) === 56320)
            pos++;
        }
      }
      return length;
    }
    exports.default = ucs2length;
    ucs2length.code = 'require("ajv/dist/runtime/ucs2length").default';
  }
});

// schema.cjs
var require_schema = __commonJS({
  "schema.cjs"(exports, module) {
    module.exports = validate20;
    module.exports.default = validate20;
    var schema31 = { "$schema": "https://json-schema.org/draft/2020-12/schema", "$id": "https://circuit-studio.invalid/schemas/project/v1", "type": "object", "properties": { "schemaVersion": { "const": 1 }, "id": { "type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, "revision": { "type": "integer", "minimum": 1, "maximum": 9007199254740991 }, "title": { "type": "string", "minLength": 1, "maxLength": 200 }, "board": { "type": "object", "oneOf": [{ "properties": { "profile": { "const": "uno-digital-poc-v1" }, "mcu": { "const": "atmega328p" }, "clockHz": { "const": 16e6 }, "flashBytes": { "const": 32768 }, "sramBytes": { "const": 2048 }, "applicationBytes": { "const": 32256 } }, "required": ["profile", "mcu", "clockHz", "flashBytes", "sramBytes", "applicationBytes"], "additionalProperties": false }, { "properties": { "profile": { "const": "nano-digital-poc-v1" }, "mcu": { "const": "atmega328p" }, "clockHz": { "const": 16e6 }, "flashBytes": { "const": 32768 }, "sramBytes": { "const": 2048 }, "applicationBytes": { "enum": [30720, 32256] } }, "required": ["profile", "mcu", "clockHz", "flashBytes", "sramBytes", "applicationBytes"], "additionalProperties": false }, { "properties": { "profile": { "const": "esp32-digital-poc-v1" }, "mcu": { "const": "esp32" }, "clockHz": { "const": 24e7 }, "flashBytes": { "const": 4194304 }, "sramBytes": { "const": 524288 }, "applicationBytes": { "const": 1310720 } }, "required": ["profile", "mcu", "clockHz", "flashBytes", "sramBytes", "applicationBytes"], "additionalProperties": false }] }, "components": { "type": "array", "minItems": 1, "maxItems": 100, "items": { "type": "object", "properties": { "id": { "type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, "type": { "enum": ["uno", "nano", "esp32", "led", "resistor", "button", "switch", "buzzer", "pir", "potentiometer", "photoresistor", "ultrasonic", "dht22", "servo", "stepper", "a4988", "relay", "dc-motor", "l298n", "uln2003", "stepper-unipolar", "stepper-dual", "relay-dpdt", "ntc", "ds18b20", "bmp180", "mpu6050", "mq2", "hx711", "load-cell", "ds1307", "button-mini", "dip-switch", "keypad", "joystick", "slide-pot", "encoder", "rgb-led", "led-bar", "neopixel", "led-ring", "led-strip", "led-matrix", "neopixel-meter", "nlsf595", "lcd1602", "lcd2004", "lcd-i2c", "oled", "sh1107", "nokia5110", "tft", "tft-touch", "epaper", "max7219", "seven-segment", "tm1637", "tv", "ir-receiver", "ir-remote", "rfid", "microsd", "74hc595", "74hc165", "gate-not", "gate-and", "gate-or", "gate-xor", "gate-nand", "mux", "flipflop", "flipflop-dsr", "clock", "analyzer", "supply12", "breadboard", "text"] }, "modelVersion": { "const": "1.0.0" }, "position": { "type": "object", "properties": { "x": { "type": "number", "minimum": -1e5, "maximum": 1e5 }, "y": { "type": "number", "minimum": -1e5, "maximum": 1e5 } }, "required": ["x", "y"], "additionalProperties": false }, "rotation": { "enum": [0, 90, 180, 270] }, "properties": { "type": "object" } }, "required": ["id", "type", "modelVersion", "position", "rotation", "properties"], "additionalProperties": false, "allOf": [{ "if": { "properties": { "type": { "const": "resistor" } } }, "then": { "properties": { "properties": { "type": "object", "properties": { "resistanceOhms": { "const": 220 } }, "required": ["resistanceOhms"], "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "led" } } }, "then": { "properties": { "properties": { "type": "object", "properties": { "color": { "enum": ["red", "green", "blue", "yellow"] } }, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "switch" } } }, "then": { "properties": { "properties": { "type": "object", "properties": { "closed": { "type": "boolean" } }, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "pir" } } }, "then": { "properties": { "properties": { "type": "object", "properties": { "motion": { "type": "boolean" } }, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "potentiometer" } } }, "then": { "properties": { "properties": { "type": "object", "properties": { "value": { "type": "number", "minimum": 0, "maximum": 1023 } }, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "photoresistor" } } }, "then": { "properties": { "properties": { "type": "object", "properties": { "lux": { "type": "number", "minimum": 0, "maximum": 1e4 } }, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "ultrasonic" } } }, "then": { "properties": { "properties": { "type": "object", "properties": { "distanceCm": { "type": "number", "minimum": 2, "maximum": 400 } }, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "dht22" } } }, "then": { "properties": { "properties": { "type": "object", "properties": { "temperatureC": { "type": "number" }, "humidityPercent": { "type": "number", "minimum": 0, "maximum": 100 } }, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "enum": ["uno", "nano", "esp32", "button", "buzzer"] } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "required": [], "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "servo" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "stepper" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "a4988" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "relay" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "dc-motor" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "l298n" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "uln2003" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "stepper-unipolar" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "stepper-dual" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "relay-dpdt" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "ntc" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "ds18b20" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "bmp180" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "mpu6050" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "mq2" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "hx711" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "load-cell" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "ds1307" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "button-mini" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "dip-switch" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "keypad" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "joystick" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "slide-pot" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "encoder" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "rgb-led" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "led-bar" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "neopixel" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "led-ring" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "led-strip" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "led-matrix" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "neopixel-meter" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "nlsf595" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "lcd1602" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "lcd2004" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "lcd-i2c" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "oled" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "sh1107" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "nokia5110" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "tft" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "tft-touch" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "epaper" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "max7219" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "seven-segment" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "tm1637" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "tv" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "ir-receiver" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "ir-remote" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "rfid" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "microsd" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "74hc595" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "74hc165" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "gate-not" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "gate-and" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "gate-or" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "gate-xor" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "gate-nand" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "mux" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "flipflop" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "flipflop-dsr" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "clock" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "analyzer" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "supply12" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "breadboard" } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "text" } } }, "then": { "properties": { "properties": { "type": "object", "properties": { "text": { "type": "string", "maxLength": 200 } }, "additionalProperties": false } } } }] } }, "wires": { "type": "array", "maxItems": 200, "items": { "type": "object", "properties": { "id": { "type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, "from": { "type": "object", "properties": { "componentId": { "type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, "pinId": { "type": "string", "minLength": 1, "maxLength": 16 } }, "required": ["componentId", "pinId"], "additionalProperties": false }, "to": { "type": "object", "properties": { "componentId": { "type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, "pinId": { "type": "string", "minLength": 1, "maxLength": 16 } }, "required": ["componentId", "pinId"], "additionalProperties": false } }, "required": ["id", "from", "to"], "additionalProperties": false } }, "firmware": { "type": "object", "properties": { "entrypoint": { "const": "sketch.ino" }, "files": { "type": "array", "minItems": 1, "maxItems": 1, "items": { "type": "object", "properties": { "path": { "const": "sketch.ino" }, "content": { "type": "string", "maxLength": 65536 } }, "required": ["path", "content"], "additionalProperties": false } }, "target": { "enum": ["arduino:avr:uno", "arduino:avr:nano", "esp32:esp32:esp32", "arduino:avr:nano:cpu=atmega328"] }, "toolchainProfile": { "const": "arduino-cli-1.5.1_avr-1.8.8" } }, "required": ["entrypoint", "files", "target", "toolchainProfile"], "additionalProperties": false }, "simulation": { "type": "object", "properties": { "maxCycles": { "type": "string", "pattern": "^[1-9][0-9]*$", "maxLength": 9 } }, "required": ["maxCycles"], "additionalProperties": false }, "extensions": { "type": "object", "maxProperties": 32, "patternProperties": { "^[a-zA-Z0-9.-]+:[a-zA-Z0-9._-]+$": {} }, "additionalProperties": false } }, "required": ["schemaVersion", "id", "revision", "title", "board", "components", "wires", "firmware", "simulation"], "additionalProperties": false };
    var func1 = Object.prototype.hasOwnProperty;
    var func2 = require_ucs2length().default;
    var pattern4 = new RegExp("^[A-Za-z][A-Za-z0-9_-]{0,63}$", "u");
    var pattern9 = new RegExp("^[1-9][0-9]*$", "u");
    var pattern10 = new RegExp("^[a-zA-Z0-9.-]+:[a-zA-Z0-9._-]+$", "u");
    function validate20(data, { instancePath = "", parentData, parentDataProperty, rootData = data, dynamicAnchors = {} } = {}) {
      ;
      let vErrors = null;
      let errors = 0;
      const evaluated0 = validate20.evaluated;
      if (evaluated0.dynamicProps) {
        evaluated0.props = void 0;
      }
      if (evaluated0.dynamicItems) {
        evaluated0.items = void 0;
      }
      if (errors === 0) {
        if (data && typeof data == "object" && !Array.isArray(data)) {
          let missing0;
          if (data.schemaVersion === void 0 && (missing0 = "schemaVersion") || data.id === void 0 && (missing0 = "id") || data.revision === void 0 && (missing0 = "revision") || data.title === void 0 && (missing0 = "title") || data.board === void 0 && (missing0 = "board") || data.components === void 0 && (missing0 = "components") || data.wires === void 0 && (missing0 = "wires") || data.firmware === void 0 && (missing0 = "firmware") || data.simulation === void 0 && (missing0 = "simulation")) {
            validate20.errors = [{ instancePath, schemaPath: "#/required", keyword: "required", params: { missingProperty: missing0 }, message: "must have required property '" + missing0 + "'" }];
            return false;
          } else {
            const _errs1 = errors;
            for (const key0 in data) {
              if (!func1.call(schema31.properties, key0)) {
                validate20.errors = [{ instancePath, schemaPath: "#/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key0 }, message: "must NOT have additional properties" }];
                return false;
                break;
              }
            }
            if (_errs1 === errors) {
              if (data.schemaVersion !== void 0) {
                const _errs2 = errors;
                if (1 !== data.schemaVersion) {
                  validate20.errors = [{ instancePath: instancePath + "/schemaVersion", schemaPath: "#/properties/schemaVersion/const", keyword: "const", params: { allowedValue: 1 }, message: "must be equal to constant" }];
                  return false;
                }
                var valid0 = _errs2 === errors;
              } else {
                var valid0 = true;
              }
              if (valid0) {
                if (data.id !== void 0) {
                  let data1 = data.id;
                  const _errs3 = errors;
                  if (errors === _errs3) {
                    if (typeof data1 === "string") {
                      if (!pattern4.test(data1)) {
                        validate20.errors = [{ instancePath: instancePath + "/id", schemaPath: "#/properties/id/pattern", keyword: "pattern", params: { pattern: "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, message: 'must match pattern "^[A-Za-z][A-Za-z0-9_-]{0,63}$"' }];
                        return false;
                      }
                    } else {
                      validate20.errors = [{ instancePath: instancePath + "/id", schemaPath: "#/properties/id/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                      return false;
                    }
                  }
                  var valid0 = _errs3 === errors;
                } else {
                  var valid0 = true;
                }
                if (valid0) {
                  if (data.revision !== void 0) {
                    let data2 = data.revision;
                    const _errs5 = errors;
                    if (!(typeof data2 == "number" && (!(data2 % 1) && !isNaN(data2)) && isFinite(data2))) {
                      validate20.errors = [{ instancePath: instancePath + "/revision", schemaPath: "#/properties/revision/type", keyword: "type", params: { type: "integer" }, message: "must be integer" }];
                      return false;
                    }
                    if (errors === _errs5) {
                      if (typeof data2 == "number" && isFinite(data2)) {
                        if (data2 > 9007199254740991 || isNaN(data2)) {
                          validate20.errors = [{ instancePath: instancePath + "/revision", schemaPath: "#/properties/revision/maximum", keyword: "maximum", params: { comparison: "<=", limit: 9007199254740991 }, message: "must be <= 9007199254740991" }];
                          return false;
                        } else {
                          if (data2 < 1 || isNaN(data2)) {
                            validate20.errors = [{ instancePath: instancePath + "/revision", schemaPath: "#/properties/revision/minimum", keyword: "minimum", params: { comparison: ">=", limit: 1 }, message: "must be >= 1" }];
                            return false;
                          }
                        }
                      }
                    }
                    var valid0 = _errs5 === errors;
                  } else {
                    var valid0 = true;
                  }
                  if (valid0) {
                    if (data.title !== void 0) {
                      let data3 = data.title;
                      const _errs7 = errors;
                      if (errors === _errs7) {
                        if (typeof data3 === "string") {
                          if (func2(data3) > 200) {
                            validate20.errors = [{ instancePath: instancePath + "/title", schemaPath: "#/properties/title/maxLength", keyword: "maxLength", params: { limit: 200 }, message: "must NOT have more than 200 characters" }];
                            return false;
                          } else {
                            if (func2(data3) < 1) {
                              validate20.errors = [{ instancePath: instancePath + "/title", schemaPath: "#/properties/title/minLength", keyword: "minLength", params: { limit: 1 }, message: "must NOT have fewer than 1 characters" }];
                              return false;
                            }
                          }
                        } else {
                          validate20.errors = [{ instancePath: instancePath + "/title", schemaPath: "#/properties/title/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                          return false;
                        }
                      }
                      var valid0 = _errs7 === errors;
                    } else {
                      var valid0 = true;
                    }
                    if (valid0) {
                      if (data.board !== void 0) {
                        let data4 = data.board;
                        const _errs9 = errors;
                        if (!(data4 && typeof data4 == "object" && !Array.isArray(data4))) {
                          validate20.errors = [{ instancePath: instancePath + "/board", schemaPath: "#/properties/board/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                          return false;
                        }
                        const _errs11 = errors;
                        let valid1 = false;
                        let passing0 = null;
                        const _errs12 = errors;
                        if (data4 && typeof data4 == "object" && !Array.isArray(data4)) {
                          let missing1;
                          if (data4.profile === void 0 && (missing1 = "profile") || data4.mcu === void 0 && (missing1 = "mcu") || data4.clockHz === void 0 && (missing1 = "clockHz") || data4.flashBytes === void 0 && (missing1 = "flashBytes") || data4.sramBytes === void 0 && (missing1 = "sramBytes") || data4.applicationBytes === void 0 && (missing1 = "applicationBytes")) {
                            const err0 = { instancePath: instancePath + "/board", schemaPath: "#/properties/board/oneOf/0/required", keyword: "required", params: { missingProperty: missing1 }, message: "must have required property '" + missing1 + "'" };
                            if (vErrors === null) {
                              vErrors = [err0];
                            } else {
                              vErrors.push(err0);
                            }
                            errors++;
                          } else {
                            const _errs13 = errors;
                            for (const key1 in data4) {
                              if (!(key1 === "profile" || key1 === "mcu" || key1 === "clockHz" || key1 === "flashBytes" || key1 === "sramBytes" || key1 === "applicationBytes")) {
                                const err1 = { instancePath: instancePath + "/board", schemaPath: "#/properties/board/oneOf/0/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key1 }, message: "must NOT have additional properties" };
                                if (vErrors === null) {
                                  vErrors = [err1];
                                } else {
                                  vErrors.push(err1);
                                }
                                errors++;
                                break;
                              }
                            }
                            if (_errs13 === errors) {
                              if (data4.profile !== void 0) {
                                const _errs14 = errors;
                                if ("uno-digital-poc-v1" !== data4.profile) {
                                  const err2 = { instancePath: instancePath + "/board/profile", schemaPath: "#/properties/board/oneOf/0/properties/profile/const", keyword: "const", params: { allowedValue: "uno-digital-poc-v1" }, message: "must be equal to constant" };
                                  if (vErrors === null) {
                                    vErrors = [err2];
                                  } else {
                                    vErrors.push(err2);
                                  }
                                  errors++;
                                }
                                var valid2 = _errs14 === errors;
                              } else {
                                var valid2 = true;
                              }
                              if (valid2) {
                                if (data4.mcu !== void 0) {
                                  const _errs15 = errors;
                                  if ("atmega328p" !== data4.mcu) {
                                    const err3 = { instancePath: instancePath + "/board/mcu", schemaPath: "#/properties/board/oneOf/0/properties/mcu/const", keyword: "const", params: { allowedValue: "atmega328p" }, message: "must be equal to constant" };
                                    if (vErrors === null) {
                                      vErrors = [err3];
                                    } else {
                                      vErrors.push(err3);
                                    }
                                    errors++;
                                  }
                                  var valid2 = _errs15 === errors;
                                } else {
                                  var valid2 = true;
                                }
                                if (valid2) {
                                  if (data4.clockHz !== void 0) {
                                    const _errs16 = errors;
                                    if (16e6 !== data4.clockHz) {
                                      const err4 = { instancePath: instancePath + "/board/clockHz", schemaPath: "#/properties/board/oneOf/0/properties/clockHz/const", keyword: "const", params: { allowedValue: 16e6 }, message: "must be equal to constant" };
                                      if (vErrors === null) {
                                        vErrors = [err4];
                                      } else {
                                        vErrors.push(err4);
                                      }
                                      errors++;
                                    }
                                    var valid2 = _errs16 === errors;
                                  } else {
                                    var valid2 = true;
                                  }
                                  if (valid2) {
                                    if (data4.flashBytes !== void 0) {
                                      const _errs17 = errors;
                                      if (32768 !== data4.flashBytes) {
                                        const err5 = { instancePath: instancePath + "/board/flashBytes", schemaPath: "#/properties/board/oneOf/0/properties/flashBytes/const", keyword: "const", params: { allowedValue: 32768 }, message: "must be equal to constant" };
                                        if (vErrors === null) {
                                          vErrors = [err5];
                                        } else {
                                          vErrors.push(err5);
                                        }
                                        errors++;
                                      }
                                      var valid2 = _errs17 === errors;
                                    } else {
                                      var valid2 = true;
                                    }
                                    if (valid2) {
                                      if (data4.sramBytes !== void 0) {
                                        const _errs18 = errors;
                                        if (2048 !== data4.sramBytes) {
                                          const err6 = { instancePath: instancePath + "/board/sramBytes", schemaPath: "#/properties/board/oneOf/0/properties/sramBytes/const", keyword: "const", params: { allowedValue: 2048 }, message: "must be equal to constant" };
                                          if (vErrors === null) {
                                            vErrors = [err6];
                                          } else {
                                            vErrors.push(err6);
                                          }
                                          errors++;
                                        }
                                        var valid2 = _errs18 === errors;
                                      } else {
                                        var valid2 = true;
                                      }
                                      if (valid2) {
                                        if (data4.applicationBytes !== void 0) {
                                          const _errs19 = errors;
                                          if (32256 !== data4.applicationBytes) {
                                            const err7 = { instancePath: instancePath + "/board/applicationBytes", schemaPath: "#/properties/board/oneOf/0/properties/applicationBytes/const", keyword: "const", params: { allowedValue: 32256 }, message: "must be equal to constant" };
                                            if (vErrors === null) {
                                              vErrors = [err7];
                                            } else {
                                              vErrors.push(err7);
                                            }
                                            errors++;
                                          }
                                          var valid2 = _errs19 === errors;
                                        } else {
                                          var valid2 = true;
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                        var _valid0 = _errs12 === errors;
                        if (_valid0) {
                          valid1 = true;
                          passing0 = 0;
                          var props0 = true;
                        }
                        const _errs20 = errors;
                        if (data4 && typeof data4 == "object" && !Array.isArray(data4)) {
                          let missing2;
                          if (data4.profile === void 0 && (missing2 = "profile") || data4.mcu === void 0 && (missing2 = "mcu") || data4.clockHz === void 0 && (missing2 = "clockHz") || data4.flashBytes === void 0 && (missing2 = "flashBytes") || data4.sramBytes === void 0 && (missing2 = "sramBytes") || data4.applicationBytes === void 0 && (missing2 = "applicationBytes")) {
                            const err8 = { instancePath: instancePath + "/board", schemaPath: "#/properties/board/oneOf/1/required", keyword: "required", params: { missingProperty: missing2 }, message: "must have required property '" + missing2 + "'" };
                            if (vErrors === null) {
                              vErrors = [err8];
                            } else {
                              vErrors.push(err8);
                            }
                            errors++;
                          } else {
                            const _errs21 = errors;
                            for (const key2 in data4) {
                              if (!(key2 === "profile" || key2 === "mcu" || key2 === "clockHz" || key2 === "flashBytes" || key2 === "sramBytes" || key2 === "applicationBytes")) {
                                const err9 = { instancePath: instancePath + "/board", schemaPath: "#/properties/board/oneOf/1/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key2 }, message: "must NOT have additional properties" };
                                if (vErrors === null) {
                                  vErrors = [err9];
                                } else {
                                  vErrors.push(err9);
                                }
                                errors++;
                                break;
                              }
                            }
                            if (_errs21 === errors) {
                              if (data4.profile !== void 0) {
                                const _errs22 = errors;
                                if ("nano-digital-poc-v1" !== data4.profile) {
                                  const err10 = { instancePath: instancePath + "/board/profile", schemaPath: "#/properties/board/oneOf/1/properties/profile/const", keyword: "const", params: { allowedValue: "nano-digital-poc-v1" }, message: "must be equal to constant" };
                                  if (vErrors === null) {
                                    vErrors = [err10];
                                  } else {
                                    vErrors.push(err10);
                                  }
                                  errors++;
                                }
                                var valid3 = _errs22 === errors;
                              } else {
                                var valid3 = true;
                              }
                              if (valid3) {
                                if (data4.mcu !== void 0) {
                                  const _errs23 = errors;
                                  if ("atmega328p" !== data4.mcu) {
                                    const err11 = { instancePath: instancePath + "/board/mcu", schemaPath: "#/properties/board/oneOf/1/properties/mcu/const", keyword: "const", params: { allowedValue: "atmega328p" }, message: "must be equal to constant" };
                                    if (vErrors === null) {
                                      vErrors = [err11];
                                    } else {
                                      vErrors.push(err11);
                                    }
                                    errors++;
                                  }
                                  var valid3 = _errs23 === errors;
                                } else {
                                  var valid3 = true;
                                }
                                if (valid3) {
                                  if (data4.clockHz !== void 0) {
                                    const _errs24 = errors;
                                    if (16e6 !== data4.clockHz) {
                                      const err12 = { instancePath: instancePath + "/board/clockHz", schemaPath: "#/properties/board/oneOf/1/properties/clockHz/const", keyword: "const", params: { allowedValue: 16e6 }, message: "must be equal to constant" };
                                      if (vErrors === null) {
                                        vErrors = [err12];
                                      } else {
                                        vErrors.push(err12);
                                      }
                                      errors++;
                                    }
                                    var valid3 = _errs24 === errors;
                                  } else {
                                    var valid3 = true;
                                  }
                                  if (valid3) {
                                    if (data4.flashBytes !== void 0) {
                                      const _errs25 = errors;
                                      if (32768 !== data4.flashBytes) {
                                        const err13 = { instancePath: instancePath + "/board/flashBytes", schemaPath: "#/properties/board/oneOf/1/properties/flashBytes/const", keyword: "const", params: { allowedValue: 32768 }, message: "must be equal to constant" };
                                        if (vErrors === null) {
                                          vErrors = [err13];
                                        } else {
                                          vErrors.push(err13);
                                        }
                                        errors++;
                                      }
                                      var valid3 = _errs25 === errors;
                                    } else {
                                      var valid3 = true;
                                    }
                                    if (valid3) {
                                      if (data4.sramBytes !== void 0) {
                                        const _errs26 = errors;
                                        if (2048 !== data4.sramBytes) {
                                          const err14 = { instancePath: instancePath + "/board/sramBytes", schemaPath: "#/properties/board/oneOf/1/properties/sramBytes/const", keyword: "const", params: { allowedValue: 2048 }, message: "must be equal to constant" };
                                          if (vErrors === null) {
                                            vErrors = [err14];
                                          } else {
                                            vErrors.push(err14);
                                          }
                                          errors++;
                                        }
                                        var valid3 = _errs26 === errors;
                                      } else {
                                        var valid3 = true;
                                      }
                                      if (valid3) {
                                        if (data4.applicationBytes !== void 0) {
                                          let data16 = data4.applicationBytes;
                                          const _errs27 = errors;
                                          if (!(data16 === 30720 || data16 === 32256)) {
                                            const err15 = { instancePath: instancePath + "/board/applicationBytes", schemaPath: "#/properties/board/oneOf/1/properties/applicationBytes/enum", keyword: "enum", params: { allowedValues: schema31.properties.board.oneOf[1].properties.applicationBytes.enum }, message: "must be equal to one of the allowed values" };
                                            if (vErrors === null) {
                                              vErrors = [err15];
                                            } else {
                                              vErrors.push(err15);
                                            }
                                            errors++;
                                          }
                                          var valid3 = _errs27 === errors;
                                        } else {
                                          var valid3 = true;
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                        var _valid0 = _errs20 === errors;
                        if (_valid0 && valid1) {
                          valid1 = false;
                          passing0 = [passing0, 1];
                        } else {
                          if (_valid0) {
                            valid1 = true;
                            passing0 = 1;
                            if (props0 !== true) {
                              props0 = true;
                            }
                          }
                          const _errs28 = errors;
                          if (data4 && typeof data4 == "object" && !Array.isArray(data4)) {
                            let missing3;
                            if (data4.profile === void 0 && (missing3 = "profile") || data4.mcu === void 0 && (missing3 = "mcu") || data4.clockHz === void 0 && (missing3 = "clockHz") || data4.flashBytes === void 0 && (missing3 = "flashBytes") || data4.sramBytes === void 0 && (missing3 = "sramBytes") || data4.applicationBytes === void 0 && (missing3 = "applicationBytes")) {
                              const err16 = { instancePath: instancePath + "/board", schemaPath: "#/properties/board/oneOf/2/required", keyword: "required", params: { missingProperty: missing3 }, message: "must have required property '" + missing3 + "'" };
                              if (vErrors === null) {
                                vErrors = [err16];
                              } else {
                                vErrors.push(err16);
                              }
                              errors++;
                            } else {
                              const _errs29 = errors;
                              for (const key3 in data4) {
                                if (!(key3 === "profile" || key3 === "mcu" || key3 === "clockHz" || key3 === "flashBytes" || key3 === "sramBytes" || key3 === "applicationBytes")) {
                                  const err17 = { instancePath: instancePath + "/board", schemaPath: "#/properties/board/oneOf/2/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key3 }, message: "must NOT have additional properties" };
                                  if (vErrors === null) {
                                    vErrors = [err17];
                                  } else {
                                    vErrors.push(err17);
                                  }
                                  errors++;
                                  break;
                                }
                              }
                              if (_errs29 === errors) {
                                if (data4.profile !== void 0) {
                                  const _errs30 = errors;
                                  if ("esp32-digital-poc-v1" !== data4.profile) {
                                    const err18 = { instancePath: instancePath + "/board/profile", schemaPath: "#/properties/board/oneOf/2/properties/profile/const", keyword: "const", params: { allowedValue: "esp32-digital-poc-v1" }, message: "must be equal to constant" };
                                    if (vErrors === null) {
                                      vErrors = [err18];
                                    } else {
                                      vErrors.push(err18);
                                    }
                                    errors++;
                                  }
                                  var valid4 = _errs30 === errors;
                                } else {
                                  var valid4 = true;
                                }
                                if (valid4) {
                                  if (data4.mcu !== void 0) {
                                    const _errs31 = errors;
                                    if ("esp32" !== data4.mcu) {
                                      const err19 = { instancePath: instancePath + "/board/mcu", schemaPath: "#/properties/board/oneOf/2/properties/mcu/const", keyword: "const", params: { allowedValue: "esp32" }, message: "must be equal to constant" };
                                      if (vErrors === null) {
                                        vErrors = [err19];
                                      } else {
                                        vErrors.push(err19);
                                      }
                                      errors++;
                                    }
                                    var valid4 = _errs31 === errors;
                                  } else {
                                    var valid4 = true;
                                  }
                                  if (valid4) {
                                    if (data4.clockHz !== void 0) {
                                      const _errs32 = errors;
                                      if (24e7 !== data4.clockHz) {
                                        const err20 = { instancePath: instancePath + "/board/clockHz", schemaPath: "#/properties/board/oneOf/2/properties/clockHz/const", keyword: "const", params: { allowedValue: 24e7 }, message: "must be equal to constant" };
                                        if (vErrors === null) {
                                          vErrors = [err20];
                                        } else {
                                          vErrors.push(err20);
                                        }
                                        errors++;
                                      }
                                      var valid4 = _errs32 === errors;
                                    } else {
                                      var valid4 = true;
                                    }
                                    if (valid4) {
                                      if (data4.flashBytes !== void 0) {
                                        const _errs33 = errors;
                                        if (4194304 !== data4.flashBytes) {
                                          const err21 = { instancePath: instancePath + "/board/flashBytes", schemaPath: "#/properties/board/oneOf/2/properties/flashBytes/const", keyword: "const", params: { allowedValue: 4194304 }, message: "must be equal to constant" };
                                          if (vErrors === null) {
                                            vErrors = [err21];
                                          } else {
                                            vErrors.push(err21);
                                          }
                                          errors++;
                                        }
                                        var valid4 = _errs33 === errors;
                                      } else {
                                        var valid4 = true;
                                      }
                                      if (valid4) {
                                        if (data4.sramBytes !== void 0) {
                                          const _errs34 = errors;
                                          if (524288 !== data4.sramBytes) {
                                            const err22 = { instancePath: instancePath + "/board/sramBytes", schemaPath: "#/properties/board/oneOf/2/properties/sramBytes/const", keyword: "const", params: { allowedValue: 524288 }, message: "must be equal to constant" };
                                            if (vErrors === null) {
                                              vErrors = [err22];
                                            } else {
                                              vErrors.push(err22);
                                            }
                                            errors++;
                                          }
                                          var valid4 = _errs34 === errors;
                                        } else {
                                          var valid4 = true;
                                        }
                                        if (valid4) {
                                          if (data4.applicationBytes !== void 0) {
                                            const _errs35 = errors;
                                            if (1310720 !== data4.applicationBytes) {
                                              const err23 = { instancePath: instancePath + "/board/applicationBytes", schemaPath: "#/properties/board/oneOf/2/properties/applicationBytes/const", keyword: "const", params: { allowedValue: 1310720 }, message: "must be equal to constant" };
                                              if (vErrors === null) {
                                                vErrors = [err23];
                                              } else {
                                                vErrors.push(err23);
                                              }
                                              errors++;
                                            }
                                            var valid4 = _errs35 === errors;
                                          } else {
                                            var valid4 = true;
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                          var _valid0 = _errs28 === errors;
                          if (_valid0 && valid1) {
                            valid1 = false;
                            passing0 = [passing0, 2];
                          } else {
                            if (_valid0) {
                              valid1 = true;
                              passing0 = 2;
                              if (props0 !== true) {
                                props0 = true;
                              }
                            }
                          }
                        }
                        if (!valid1) {
                          const err24 = { instancePath: instancePath + "/board", schemaPath: "#/properties/board/oneOf", keyword: "oneOf", params: { passingSchemas: passing0 }, message: "must match exactly one schema in oneOf" };
                          if (vErrors === null) {
                            vErrors = [err24];
                          } else {
                            vErrors.push(err24);
                          }
                          errors++;
                          validate20.errors = vErrors;
                          return false;
                        } else {
                          errors = _errs11;
                          if (vErrors !== null) {
                            if (_errs11) {
                              vErrors.length = _errs11;
                            } else {
                              vErrors = null;
                            }
                          }
                        }
                        var valid0 = _errs9 === errors;
                      } else {
                        var valid0 = true;
                      }
                      if (valid0) {
                        if (data.components !== void 0) {
                          let data23 = data.components;
                          const _errs36 = errors;
                          if (errors === _errs36) {
                            if (Array.isArray(data23)) {
                              if (data23.length > 100) {
                                validate20.errors = [{ instancePath: instancePath + "/components", schemaPath: "#/properties/components/maxItems", keyword: "maxItems", params: { limit: 100 }, message: "must NOT have more than 100 items" }];
                                return false;
                              } else {
                                if (data23.length < 1) {
                                  validate20.errors = [{ instancePath: instancePath + "/components", schemaPath: "#/properties/components/minItems", keyword: "minItems", params: { limit: 1 }, message: "must NOT have fewer than 1 items" }];
                                  return false;
                                } else {
                                  var valid5 = true;
                                  const len0 = data23.length;
                                  for (let i0 = 0; i0 < len0; i0++) {
                                    let data24 = data23[i0];
                                    const _errs38 = errors;
                                    const _errs40 = errors;
                                    const _errs41 = errors;
                                    let valid7 = true;
                                    const _errs42 = errors;
                                    if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                      if (data24.type !== void 0) {
                                        if ("resistor" !== data24.type) {
                                          const err25 = {};
                                          if (vErrors === null) {
                                            vErrors = [err25];
                                          } else {
                                            vErrors.push(err25);
                                          }
                                          errors++;
                                        }
                                      }
                                    }
                                    var _valid1 = _errs42 === errors;
                                    errors = _errs41;
                                    if (vErrors !== null) {
                                      if (_errs41) {
                                        vErrors.length = _errs41;
                                      } else {
                                        vErrors = null;
                                      }
                                    }
                                    if (_valid1) {
                                      const _errs44 = errors;
                                      if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                        if (data24.properties !== void 0) {
                                          let data26 = data24.properties;
                                          const _errs45 = errors;
                                          if (errors === _errs45) {
                                            if (data26 && typeof data26 == "object" && !Array.isArray(data26)) {
                                              let missing4;
                                              if (data26.resistanceOhms === void 0 && (missing4 = "resistanceOhms")) {
                                                validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/0/then/properties/properties/required", keyword: "required", params: { missingProperty: missing4 }, message: "must have required property '" + missing4 + "'" }];
                                                return false;
                                              } else {
                                                const _errs47 = errors;
                                                for (const key4 in data26) {
                                                  if (!(key4 === "resistanceOhms")) {
                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/0/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key4 }, message: "must NOT have additional properties" }];
                                                    return false;
                                                    break;
                                                  }
                                                }
                                                if (_errs47 === errors) {
                                                  if (data26.resistanceOhms !== void 0) {
                                                    if (220 !== data26.resistanceOhms) {
                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties/resistanceOhms", schemaPath: "#/properties/components/items/allOf/0/then/properties/properties/properties/resistanceOhms/const", keyword: "const", params: { allowedValue: 220 }, message: "must be equal to constant" }];
                                                      return false;
                                                    }
                                                  }
                                                }
                                              }
                                            } else {
                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/0/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                              return false;
                                            }
                                          }
                                        }
                                      }
                                      var _valid1 = _errs44 === errors;
                                      valid7 = _valid1;
                                      if (valid7) {
                                        var props1 = {};
                                        props1.properties = true;
                                        props1.type = true;
                                      }
                                    }
                                    if (!valid7) {
                                      const err26 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/0/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                      if (vErrors === null) {
                                        vErrors = [err26];
                                      } else {
                                        vErrors.push(err26);
                                      }
                                      errors++;
                                      validate20.errors = vErrors;
                                      return false;
                                    }
                                    var valid6 = _errs40 === errors;
                                    if (valid6) {
                                      const _errs49 = errors;
                                      const _errs50 = errors;
                                      let valid11 = true;
                                      const _errs51 = errors;
                                      if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                        if (data24.type !== void 0) {
                                          if ("led" !== data24.type) {
                                            const err27 = {};
                                            if (vErrors === null) {
                                              vErrors = [err27];
                                            } else {
                                              vErrors.push(err27);
                                            }
                                            errors++;
                                          }
                                        }
                                      }
                                      var _valid2 = _errs51 === errors;
                                      errors = _errs50;
                                      if (vErrors !== null) {
                                        if (_errs50) {
                                          vErrors.length = _errs50;
                                        } else {
                                          vErrors = null;
                                        }
                                      }
                                      if (_valid2) {
                                        const _errs53 = errors;
                                        if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                          if (data24.properties !== void 0) {
                                            let data29 = data24.properties;
                                            const _errs54 = errors;
                                            if (errors === _errs54) {
                                              if (data29 && typeof data29 == "object" && !Array.isArray(data29)) {
                                                const _errs56 = errors;
                                                for (const key5 in data29) {
                                                  if (!(key5 === "color")) {
                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/1/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key5 }, message: "must NOT have additional properties" }];
                                                    return false;
                                                    break;
                                                  }
                                                }
                                                if (_errs56 === errors) {
                                                  if (data29.color !== void 0) {
                                                    let data30 = data29.color;
                                                    if (!(data30 === "red" || data30 === "green" || data30 === "blue" || data30 === "yellow")) {
                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties/color", schemaPath: "#/properties/components/items/allOf/1/then/properties/properties/properties/color/enum", keyword: "enum", params: { allowedValues: schema31.properties.components.items.allOf[1].then.properties.properties.properties.color.enum }, message: "must be equal to one of the allowed values" }];
                                                      return false;
                                                    }
                                                  }
                                                }
                                              } else {
                                                validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/1/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                return false;
                                              }
                                            }
                                          }
                                        }
                                        var _valid2 = _errs53 === errors;
                                        valid11 = _valid2;
                                        if (valid11) {
                                          var props2 = {};
                                          props2.properties = true;
                                          props2.type = true;
                                        }
                                      }
                                      if (!valid11) {
                                        const err28 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/1/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                        if (vErrors === null) {
                                          vErrors = [err28];
                                        } else {
                                          vErrors.push(err28);
                                        }
                                        errors++;
                                        validate20.errors = vErrors;
                                        return false;
                                      }
                                      var valid6 = _errs49 === errors;
                                      if (valid6) {
                                        if (props1 !== true && props2 !== void 0) {
                                          if (props2 === true) {
                                            props1 = true;
                                          } else {
                                            props1 = props1 || {};
                                            Object.assign(props1, props2);
                                          }
                                        }
                                        const _errs58 = errors;
                                        const _errs59 = errors;
                                        let valid15 = true;
                                        const _errs60 = errors;
                                        if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                          if (data24.type !== void 0) {
                                            if ("switch" !== data24.type) {
                                              const err29 = {};
                                              if (vErrors === null) {
                                                vErrors = [err29];
                                              } else {
                                                vErrors.push(err29);
                                              }
                                              errors++;
                                            }
                                          }
                                        }
                                        var _valid3 = _errs60 === errors;
                                        errors = _errs59;
                                        if (vErrors !== null) {
                                          if (_errs59) {
                                            vErrors.length = _errs59;
                                          } else {
                                            vErrors = null;
                                          }
                                        }
                                        if (_valid3) {
                                          const _errs62 = errors;
                                          if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                            if (data24.properties !== void 0) {
                                              let data32 = data24.properties;
                                              const _errs63 = errors;
                                              if (errors === _errs63) {
                                                if (data32 && typeof data32 == "object" && !Array.isArray(data32)) {
                                                  const _errs65 = errors;
                                                  for (const key6 in data32) {
                                                    if (!(key6 === "closed")) {
                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/2/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key6 }, message: "must NOT have additional properties" }];
                                                      return false;
                                                      break;
                                                    }
                                                  }
                                                  if (_errs65 === errors) {
                                                    if (data32.closed !== void 0) {
                                                      if (typeof data32.closed !== "boolean") {
                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties/closed", schemaPath: "#/properties/components/items/allOf/2/then/properties/properties/properties/closed/type", keyword: "type", params: { type: "boolean" }, message: "must be boolean" }];
                                                        return false;
                                                      }
                                                    }
                                                  }
                                                } else {
                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/2/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                  return false;
                                                }
                                              }
                                            }
                                          }
                                          var _valid3 = _errs62 === errors;
                                          valid15 = _valid3;
                                          if (valid15) {
                                            var props3 = {};
                                            props3.properties = true;
                                            props3.type = true;
                                          }
                                        }
                                        if (!valid15) {
                                          const err30 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/2/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                          if (vErrors === null) {
                                            vErrors = [err30];
                                          } else {
                                            vErrors.push(err30);
                                          }
                                          errors++;
                                          validate20.errors = vErrors;
                                          return false;
                                        }
                                        var valid6 = _errs58 === errors;
                                        if (valid6) {
                                          if (props1 !== true && props3 !== void 0) {
                                            if (props3 === true) {
                                              props1 = true;
                                            } else {
                                              props1 = props1 || {};
                                              Object.assign(props1, props3);
                                            }
                                          }
                                          const _errs68 = errors;
                                          const _errs69 = errors;
                                          let valid19 = true;
                                          const _errs70 = errors;
                                          if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                            if (data24.type !== void 0) {
                                              if ("pir" !== data24.type) {
                                                const err31 = {};
                                                if (vErrors === null) {
                                                  vErrors = [err31];
                                                } else {
                                                  vErrors.push(err31);
                                                }
                                                errors++;
                                              }
                                            }
                                          }
                                          var _valid4 = _errs70 === errors;
                                          errors = _errs69;
                                          if (vErrors !== null) {
                                            if (_errs69) {
                                              vErrors.length = _errs69;
                                            } else {
                                              vErrors = null;
                                            }
                                          }
                                          if (_valid4) {
                                            const _errs72 = errors;
                                            if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                              if (data24.properties !== void 0) {
                                                let data35 = data24.properties;
                                                const _errs73 = errors;
                                                if (errors === _errs73) {
                                                  if (data35 && typeof data35 == "object" && !Array.isArray(data35)) {
                                                    const _errs75 = errors;
                                                    for (const key7 in data35) {
                                                      if (!(key7 === "motion")) {
                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/3/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key7 }, message: "must NOT have additional properties" }];
                                                        return false;
                                                        break;
                                                      }
                                                    }
                                                    if (_errs75 === errors) {
                                                      if (data35.motion !== void 0) {
                                                        if (typeof data35.motion !== "boolean") {
                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties/motion", schemaPath: "#/properties/components/items/allOf/3/then/properties/properties/properties/motion/type", keyword: "type", params: { type: "boolean" }, message: "must be boolean" }];
                                                          return false;
                                                        }
                                                      }
                                                    }
                                                  } else {
                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/3/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                    return false;
                                                  }
                                                }
                                              }
                                            }
                                            var _valid4 = _errs72 === errors;
                                            valid19 = _valid4;
                                            if (valid19) {
                                              var props4 = {};
                                              props4.properties = true;
                                              props4.type = true;
                                            }
                                          }
                                          if (!valid19) {
                                            const err32 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/3/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                            if (vErrors === null) {
                                              vErrors = [err32];
                                            } else {
                                              vErrors.push(err32);
                                            }
                                            errors++;
                                            validate20.errors = vErrors;
                                            return false;
                                          }
                                          var valid6 = _errs68 === errors;
                                          if (valid6) {
                                            if (props1 !== true && props4 !== void 0) {
                                              if (props4 === true) {
                                                props1 = true;
                                              } else {
                                                props1 = props1 || {};
                                                Object.assign(props1, props4);
                                              }
                                            }
                                            const _errs78 = errors;
                                            const _errs79 = errors;
                                            let valid23 = true;
                                            const _errs80 = errors;
                                            if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                              if (data24.type !== void 0) {
                                                if ("potentiometer" !== data24.type) {
                                                  const err33 = {};
                                                  if (vErrors === null) {
                                                    vErrors = [err33];
                                                  } else {
                                                    vErrors.push(err33);
                                                  }
                                                  errors++;
                                                }
                                              }
                                            }
                                            var _valid5 = _errs80 === errors;
                                            errors = _errs79;
                                            if (vErrors !== null) {
                                              if (_errs79) {
                                                vErrors.length = _errs79;
                                              } else {
                                                vErrors = null;
                                              }
                                            }
                                            if (_valid5) {
                                              const _errs82 = errors;
                                              if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                if (data24.properties !== void 0) {
                                                  let data38 = data24.properties;
                                                  const _errs83 = errors;
                                                  if (errors === _errs83) {
                                                    if (data38 && typeof data38 == "object" && !Array.isArray(data38)) {
                                                      const _errs85 = errors;
                                                      for (const key8 in data38) {
                                                        if (!(key8 === "value")) {
                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/4/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key8 }, message: "must NOT have additional properties" }];
                                                          return false;
                                                          break;
                                                        }
                                                      }
                                                      if (_errs85 === errors) {
                                                        if (data38.value !== void 0) {
                                                          let data39 = data38.value;
                                                          const _errs86 = errors;
                                                          if (errors === _errs86) {
                                                            if (typeof data39 == "number" && isFinite(data39)) {
                                                              if (data39 > 1023 || isNaN(data39)) {
                                                                validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties/value", schemaPath: "#/properties/components/items/allOf/4/then/properties/properties/properties/value/maximum", keyword: "maximum", params: { comparison: "<=", limit: 1023 }, message: "must be <= 1023" }];
                                                                return false;
                                                              } else {
                                                                if (data39 < 0 || isNaN(data39)) {
                                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties/value", schemaPath: "#/properties/components/items/allOf/4/then/properties/properties/properties/value/minimum", keyword: "minimum", params: { comparison: ">=", limit: 0 }, message: "must be >= 0" }];
                                                                  return false;
                                                                }
                                                              }
                                                            } else {
                                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties/value", schemaPath: "#/properties/components/items/allOf/4/then/properties/properties/properties/value/type", keyword: "type", params: { type: "number" }, message: "must be number" }];
                                                              return false;
                                                            }
                                                          }
                                                        }
                                                      }
                                                    } else {
                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/4/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                      return false;
                                                    }
                                                  }
                                                }
                                              }
                                              var _valid5 = _errs82 === errors;
                                              valid23 = _valid5;
                                              if (valid23) {
                                                var props5 = {};
                                                props5.properties = true;
                                                props5.type = true;
                                              }
                                            }
                                            if (!valid23) {
                                              const err34 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/4/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                              if (vErrors === null) {
                                                vErrors = [err34];
                                              } else {
                                                vErrors.push(err34);
                                              }
                                              errors++;
                                              validate20.errors = vErrors;
                                              return false;
                                            }
                                            var valid6 = _errs78 === errors;
                                            if (valid6) {
                                              if (props1 !== true && props5 !== void 0) {
                                                if (props5 === true) {
                                                  props1 = true;
                                                } else {
                                                  props1 = props1 || {};
                                                  Object.assign(props1, props5);
                                                }
                                              }
                                              const _errs88 = errors;
                                              const _errs89 = errors;
                                              let valid27 = true;
                                              const _errs90 = errors;
                                              if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                if (data24.type !== void 0) {
                                                  if ("photoresistor" !== data24.type) {
                                                    const err35 = {};
                                                    if (vErrors === null) {
                                                      vErrors = [err35];
                                                    } else {
                                                      vErrors.push(err35);
                                                    }
                                                    errors++;
                                                  }
                                                }
                                              }
                                              var _valid6 = _errs90 === errors;
                                              errors = _errs89;
                                              if (vErrors !== null) {
                                                if (_errs89) {
                                                  vErrors.length = _errs89;
                                                } else {
                                                  vErrors = null;
                                                }
                                              }
                                              if (_valid6) {
                                                const _errs92 = errors;
                                                if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                  if (data24.properties !== void 0) {
                                                    let data41 = data24.properties;
                                                    const _errs93 = errors;
                                                    if (errors === _errs93) {
                                                      if (data41 && typeof data41 == "object" && !Array.isArray(data41)) {
                                                        const _errs95 = errors;
                                                        for (const key9 in data41) {
                                                          if (!(key9 === "lux")) {
                                                            validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/5/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key9 }, message: "must NOT have additional properties" }];
                                                            return false;
                                                            break;
                                                          }
                                                        }
                                                        if (_errs95 === errors) {
                                                          if (data41.lux !== void 0) {
                                                            let data42 = data41.lux;
                                                            const _errs96 = errors;
                                                            if (errors === _errs96) {
                                                              if (typeof data42 == "number" && isFinite(data42)) {
                                                                if (data42 > 1e4 || isNaN(data42)) {
                                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties/lux", schemaPath: "#/properties/components/items/allOf/5/then/properties/properties/properties/lux/maximum", keyword: "maximum", params: { comparison: "<=", limit: 1e4 }, message: "must be <= 10000" }];
                                                                  return false;
                                                                } else {
                                                                  if (data42 < 0 || isNaN(data42)) {
                                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties/lux", schemaPath: "#/properties/components/items/allOf/5/then/properties/properties/properties/lux/minimum", keyword: "minimum", params: { comparison: ">=", limit: 0 }, message: "must be >= 0" }];
                                                                    return false;
                                                                  }
                                                                }
                                                              } else {
                                                                validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties/lux", schemaPath: "#/properties/components/items/allOf/5/then/properties/properties/properties/lux/type", keyword: "type", params: { type: "number" }, message: "must be number" }];
                                                                return false;
                                                              }
                                                            }
                                                          }
                                                        }
                                                      } else {
                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/5/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                        return false;
                                                      }
                                                    }
                                                  }
                                                }
                                                var _valid6 = _errs92 === errors;
                                                valid27 = _valid6;
                                                if (valid27) {
                                                  var props6 = {};
                                                  props6.properties = true;
                                                  props6.type = true;
                                                }
                                              }
                                              if (!valid27) {
                                                const err36 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/5/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                if (vErrors === null) {
                                                  vErrors = [err36];
                                                } else {
                                                  vErrors.push(err36);
                                                }
                                                errors++;
                                                validate20.errors = vErrors;
                                                return false;
                                              }
                                              var valid6 = _errs88 === errors;
                                              if (valid6) {
                                                if (props1 !== true && props6 !== void 0) {
                                                  if (props6 === true) {
                                                    props1 = true;
                                                  } else {
                                                    props1 = props1 || {};
                                                    Object.assign(props1, props6);
                                                  }
                                                }
                                                const _errs98 = errors;
                                                const _errs99 = errors;
                                                let valid31 = true;
                                                const _errs100 = errors;
                                                if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                  if (data24.type !== void 0) {
                                                    if ("ultrasonic" !== data24.type) {
                                                      const err37 = {};
                                                      if (vErrors === null) {
                                                        vErrors = [err37];
                                                      } else {
                                                        vErrors.push(err37);
                                                      }
                                                      errors++;
                                                    }
                                                  }
                                                }
                                                var _valid7 = _errs100 === errors;
                                                errors = _errs99;
                                                if (vErrors !== null) {
                                                  if (_errs99) {
                                                    vErrors.length = _errs99;
                                                  } else {
                                                    vErrors = null;
                                                  }
                                                }
                                                if (_valid7) {
                                                  const _errs102 = errors;
                                                  if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                    if (data24.properties !== void 0) {
                                                      let data44 = data24.properties;
                                                      const _errs103 = errors;
                                                      if (errors === _errs103) {
                                                        if (data44 && typeof data44 == "object" && !Array.isArray(data44)) {
                                                          const _errs105 = errors;
                                                          for (const key10 in data44) {
                                                            if (!(key10 === "distanceCm")) {
                                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/6/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key10 }, message: "must NOT have additional properties" }];
                                                              return false;
                                                              break;
                                                            }
                                                          }
                                                          if (_errs105 === errors) {
                                                            if (data44.distanceCm !== void 0) {
                                                              let data45 = data44.distanceCm;
                                                              const _errs106 = errors;
                                                              if (errors === _errs106) {
                                                                if (typeof data45 == "number" && isFinite(data45)) {
                                                                  if (data45 > 400 || isNaN(data45)) {
                                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties/distanceCm", schemaPath: "#/properties/components/items/allOf/6/then/properties/properties/properties/distanceCm/maximum", keyword: "maximum", params: { comparison: "<=", limit: 400 }, message: "must be <= 400" }];
                                                                    return false;
                                                                  } else {
                                                                    if (data45 < 2 || isNaN(data45)) {
                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties/distanceCm", schemaPath: "#/properties/components/items/allOf/6/then/properties/properties/properties/distanceCm/minimum", keyword: "minimum", params: { comparison: ">=", limit: 2 }, message: "must be >= 2" }];
                                                                      return false;
                                                                    }
                                                                  }
                                                                } else {
                                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties/distanceCm", schemaPath: "#/properties/components/items/allOf/6/then/properties/properties/properties/distanceCm/type", keyword: "type", params: { type: "number" }, message: "must be number" }];
                                                                  return false;
                                                                }
                                                              }
                                                            }
                                                          }
                                                        } else {
                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/6/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                          return false;
                                                        }
                                                      }
                                                    }
                                                  }
                                                  var _valid7 = _errs102 === errors;
                                                  valid31 = _valid7;
                                                  if (valid31) {
                                                    var props7 = {};
                                                    props7.properties = true;
                                                    props7.type = true;
                                                  }
                                                }
                                                if (!valid31) {
                                                  const err38 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/6/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                  if (vErrors === null) {
                                                    vErrors = [err38];
                                                  } else {
                                                    vErrors.push(err38);
                                                  }
                                                  errors++;
                                                  validate20.errors = vErrors;
                                                  return false;
                                                }
                                                var valid6 = _errs98 === errors;
                                                if (valid6) {
                                                  if (props1 !== true && props7 !== void 0) {
                                                    if (props7 === true) {
                                                      props1 = true;
                                                    } else {
                                                      props1 = props1 || {};
                                                      Object.assign(props1, props7);
                                                    }
                                                  }
                                                  const _errs108 = errors;
                                                  const _errs109 = errors;
                                                  let valid35 = true;
                                                  const _errs110 = errors;
                                                  if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                    if (data24.type !== void 0) {
                                                      if ("dht22" !== data24.type) {
                                                        const err39 = {};
                                                        if (vErrors === null) {
                                                          vErrors = [err39];
                                                        } else {
                                                          vErrors.push(err39);
                                                        }
                                                        errors++;
                                                      }
                                                    }
                                                  }
                                                  var _valid8 = _errs110 === errors;
                                                  errors = _errs109;
                                                  if (vErrors !== null) {
                                                    if (_errs109) {
                                                      vErrors.length = _errs109;
                                                    } else {
                                                      vErrors = null;
                                                    }
                                                  }
                                                  if (_valid8) {
                                                    const _errs112 = errors;
                                                    if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                      if (data24.properties !== void 0) {
                                                        let data47 = data24.properties;
                                                        const _errs113 = errors;
                                                        if (errors === _errs113) {
                                                          if (data47 && typeof data47 == "object" && !Array.isArray(data47)) {
                                                            const _errs115 = errors;
                                                            for (const key11 in data47) {
                                                              if (!(key11 === "temperatureC" || key11 === "humidityPercent")) {
                                                                validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/7/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key11 }, message: "must NOT have additional properties" }];
                                                                return false;
                                                                break;
                                                              }
                                                            }
                                                            if (_errs115 === errors) {
                                                              if (data47.temperatureC !== void 0) {
                                                                let data48 = data47.temperatureC;
                                                                const _errs116 = errors;
                                                                if (!(typeof data48 == "number" && isFinite(data48))) {
                                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties/temperatureC", schemaPath: "#/properties/components/items/allOf/7/then/properties/properties/properties/temperatureC/type", keyword: "type", params: { type: "number" }, message: "must be number" }];
                                                                  return false;
                                                                }
                                                                var valid38 = _errs116 === errors;
                                                              } else {
                                                                var valid38 = true;
                                                              }
                                                              if (valid38) {
                                                                if (data47.humidityPercent !== void 0) {
                                                                  let data49 = data47.humidityPercent;
                                                                  const _errs118 = errors;
                                                                  if (errors === _errs118) {
                                                                    if (typeof data49 == "number" && isFinite(data49)) {
                                                                      if (data49 > 100 || isNaN(data49)) {
                                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties/humidityPercent", schemaPath: "#/properties/components/items/allOf/7/then/properties/properties/properties/humidityPercent/maximum", keyword: "maximum", params: { comparison: "<=", limit: 100 }, message: "must be <= 100" }];
                                                                        return false;
                                                                      } else {
                                                                        if (data49 < 0 || isNaN(data49)) {
                                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties/humidityPercent", schemaPath: "#/properties/components/items/allOf/7/then/properties/properties/properties/humidityPercent/minimum", keyword: "minimum", params: { comparison: ">=", limit: 0 }, message: "must be >= 0" }];
                                                                          return false;
                                                                        }
                                                                      }
                                                                    } else {
                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties/humidityPercent", schemaPath: "#/properties/components/items/allOf/7/then/properties/properties/properties/humidityPercent/type", keyword: "type", params: { type: "number" }, message: "must be number" }];
                                                                      return false;
                                                                    }
                                                                  }
                                                                  var valid38 = _errs118 === errors;
                                                                } else {
                                                                  var valid38 = true;
                                                                }
                                                              }
                                                            }
                                                          } else {
                                                            validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/7/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                            return false;
                                                          }
                                                        }
                                                      }
                                                    }
                                                    var _valid8 = _errs112 === errors;
                                                    valid35 = _valid8;
                                                    if (valid35) {
                                                      var props8 = {};
                                                      props8.properties = true;
                                                      props8.type = true;
                                                    }
                                                  }
                                                  if (!valid35) {
                                                    const err40 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/7/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                    if (vErrors === null) {
                                                      vErrors = [err40];
                                                    } else {
                                                      vErrors.push(err40);
                                                    }
                                                    errors++;
                                                    validate20.errors = vErrors;
                                                    return false;
                                                  }
                                                  var valid6 = _errs108 === errors;
                                                  if (valid6) {
                                                    if (props1 !== true && props8 !== void 0) {
                                                      if (props8 === true) {
                                                        props1 = true;
                                                      } else {
                                                        props1 = props1 || {};
                                                        Object.assign(props1, props8);
                                                      }
                                                    }
                                                    const _errs120 = errors;
                                                    const _errs121 = errors;
                                                    let valid39 = true;
                                                    const _errs122 = errors;
                                                    if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                      if (data24.type !== void 0) {
                                                        let data50 = data24.type;
                                                        if (!(data50 === "uno" || data50 === "nano" || data50 === "esp32" || data50 === "button" || data50 === "buzzer")) {
                                                          const err41 = {};
                                                          if (vErrors === null) {
                                                            vErrors = [err41];
                                                          } else {
                                                            vErrors.push(err41);
                                                          }
                                                          errors++;
                                                        }
                                                      }
                                                    }
                                                    var _valid9 = _errs122 === errors;
                                                    errors = _errs121;
                                                    if (vErrors !== null) {
                                                      if (_errs121) {
                                                        vErrors.length = _errs121;
                                                      } else {
                                                        vErrors = null;
                                                      }
                                                    }
                                                    if (_valid9) {
                                                      const _errs124 = errors;
                                                      if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                        if (data24.properties !== void 0) {
                                                          let data51 = data24.properties;
                                                          const _errs125 = errors;
                                                          if (errors === _errs125) {
                                                            if (data51 && typeof data51 == "object" && !Array.isArray(data51)) {
                                                              for (const key12 in data51) {
                                                                validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/8/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key12 }, message: "must NOT have additional properties" }];
                                                                return false;
                                                                break;
                                                              }
                                                            } else {
                                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/8/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                              return false;
                                                            }
                                                          }
                                                        }
                                                      }
                                                      var _valid9 = _errs124 === errors;
                                                      valid39 = _valid9;
                                                      if (valid39) {
                                                        var props9 = {};
                                                        props9.properties = true;
                                                        props9.type = true;
                                                      }
                                                    }
                                                    if (!valid39) {
                                                      const err42 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/8/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                      if (vErrors === null) {
                                                        vErrors = [err42];
                                                      } else {
                                                        vErrors.push(err42);
                                                      }
                                                      errors++;
                                                      validate20.errors = vErrors;
                                                      return false;
                                                    }
                                                    var valid6 = _errs120 === errors;
                                                    if (valid6) {
                                                      if (props1 !== true && props9 !== void 0) {
                                                        if (props9 === true) {
                                                          props1 = true;
                                                        } else {
                                                          props1 = props1 || {};
                                                          Object.assign(props1, props9);
                                                        }
                                                      }
                                                      const _errs128 = errors;
                                                      const _errs129 = errors;
                                                      let valid42 = true;
                                                      const _errs130 = errors;
                                                      if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                        if (data24.type !== void 0) {
                                                          if ("servo" !== data24.type) {
                                                            const err43 = {};
                                                            if (vErrors === null) {
                                                              vErrors = [err43];
                                                            } else {
                                                              vErrors.push(err43);
                                                            }
                                                            errors++;
                                                          }
                                                        }
                                                      }
                                                      var _valid10 = _errs130 === errors;
                                                      errors = _errs129;
                                                      if (vErrors !== null) {
                                                        if (_errs129) {
                                                          vErrors.length = _errs129;
                                                        } else {
                                                          vErrors = null;
                                                        }
                                                      }
                                                      if (_valid10) {
                                                        const _errs132 = errors;
                                                        if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                          if (data24.properties !== void 0) {
                                                            let data53 = data24.properties;
                                                            const _errs133 = errors;
                                                            if (errors === _errs133) {
                                                              if (data53 && typeof data53 == "object" && !Array.isArray(data53)) {
                                                                for (const key13 in data53) {
                                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/9/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key13 }, message: "must NOT have additional properties" }];
                                                                  return false;
                                                                  break;
                                                                }
                                                              } else {
                                                                validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/9/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                return false;
                                                              }
                                                            }
                                                          }
                                                        }
                                                        var _valid10 = _errs132 === errors;
                                                        valid42 = _valid10;
                                                        if (valid42) {
                                                          var props10 = {};
                                                          props10.properties = true;
                                                          props10.type = true;
                                                        }
                                                      }
                                                      if (!valid42) {
                                                        const err44 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/9/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                        if (vErrors === null) {
                                                          vErrors = [err44];
                                                        } else {
                                                          vErrors.push(err44);
                                                        }
                                                        errors++;
                                                        validate20.errors = vErrors;
                                                        return false;
                                                      }
                                                      var valid6 = _errs128 === errors;
                                                      if (valid6) {
                                                        if (props1 !== true && props10 !== void 0) {
                                                          if (props10 === true) {
                                                            props1 = true;
                                                          } else {
                                                            props1 = props1 || {};
                                                            Object.assign(props1, props10);
                                                          }
                                                        }
                                                        const _errs136 = errors;
                                                        const _errs137 = errors;
                                                        let valid45 = true;
                                                        const _errs138 = errors;
                                                        if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                          if (data24.type !== void 0) {
                                                            if ("stepper" !== data24.type) {
                                                              const err45 = {};
                                                              if (vErrors === null) {
                                                                vErrors = [err45];
                                                              } else {
                                                                vErrors.push(err45);
                                                              }
                                                              errors++;
                                                            }
                                                          }
                                                        }
                                                        var _valid11 = _errs138 === errors;
                                                        errors = _errs137;
                                                        if (vErrors !== null) {
                                                          if (_errs137) {
                                                            vErrors.length = _errs137;
                                                          } else {
                                                            vErrors = null;
                                                          }
                                                        }
                                                        if (_valid11) {
                                                          const _errs140 = errors;
                                                          if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                            if (data24.properties !== void 0) {
                                                              let data55 = data24.properties;
                                                              const _errs141 = errors;
                                                              if (errors === _errs141) {
                                                                if (data55 && typeof data55 == "object" && !Array.isArray(data55)) {
                                                                  for (const key14 in data55) {
                                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/10/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key14 }, message: "must NOT have additional properties" }];
                                                                    return false;
                                                                    break;
                                                                  }
                                                                } else {
                                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/10/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                  return false;
                                                                }
                                                              }
                                                            }
                                                          }
                                                          var _valid11 = _errs140 === errors;
                                                          valid45 = _valid11;
                                                          if (valid45) {
                                                            var props11 = {};
                                                            props11.properties = true;
                                                            props11.type = true;
                                                          }
                                                        }
                                                        if (!valid45) {
                                                          const err46 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/10/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                          if (vErrors === null) {
                                                            vErrors = [err46];
                                                          } else {
                                                            vErrors.push(err46);
                                                          }
                                                          errors++;
                                                          validate20.errors = vErrors;
                                                          return false;
                                                        }
                                                        var valid6 = _errs136 === errors;
                                                        if (valid6) {
                                                          if (props1 !== true && props11 !== void 0) {
                                                            if (props11 === true) {
                                                              props1 = true;
                                                            } else {
                                                              props1 = props1 || {};
                                                              Object.assign(props1, props11);
                                                            }
                                                          }
                                                          const _errs144 = errors;
                                                          const _errs145 = errors;
                                                          let valid48 = true;
                                                          const _errs146 = errors;
                                                          if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                            if (data24.type !== void 0) {
                                                              if ("a4988" !== data24.type) {
                                                                const err47 = {};
                                                                if (vErrors === null) {
                                                                  vErrors = [err47];
                                                                } else {
                                                                  vErrors.push(err47);
                                                                }
                                                                errors++;
                                                              }
                                                            }
                                                          }
                                                          var _valid12 = _errs146 === errors;
                                                          errors = _errs145;
                                                          if (vErrors !== null) {
                                                            if (_errs145) {
                                                              vErrors.length = _errs145;
                                                            } else {
                                                              vErrors = null;
                                                            }
                                                          }
                                                          if (_valid12) {
                                                            const _errs148 = errors;
                                                            if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                              if (data24.properties !== void 0) {
                                                                let data57 = data24.properties;
                                                                const _errs149 = errors;
                                                                if (errors === _errs149) {
                                                                  if (data57 && typeof data57 == "object" && !Array.isArray(data57)) {
                                                                    for (const key15 in data57) {
                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/11/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key15 }, message: "must NOT have additional properties" }];
                                                                      return false;
                                                                      break;
                                                                    }
                                                                  } else {
                                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/11/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                    return false;
                                                                  }
                                                                }
                                                              }
                                                            }
                                                            var _valid12 = _errs148 === errors;
                                                            valid48 = _valid12;
                                                            if (valid48) {
                                                              var props12 = {};
                                                              props12.properties = true;
                                                              props12.type = true;
                                                            }
                                                          }
                                                          if (!valid48) {
                                                            const err48 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/11/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                            if (vErrors === null) {
                                                              vErrors = [err48];
                                                            } else {
                                                              vErrors.push(err48);
                                                            }
                                                            errors++;
                                                            validate20.errors = vErrors;
                                                            return false;
                                                          }
                                                          var valid6 = _errs144 === errors;
                                                          if (valid6) {
                                                            if (props1 !== true && props12 !== void 0) {
                                                              if (props12 === true) {
                                                                props1 = true;
                                                              } else {
                                                                props1 = props1 || {};
                                                                Object.assign(props1, props12);
                                                              }
                                                            }
                                                            const _errs152 = errors;
                                                            const _errs153 = errors;
                                                            let valid51 = true;
                                                            const _errs154 = errors;
                                                            if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                              if (data24.type !== void 0) {
                                                                if ("relay" !== data24.type) {
                                                                  const err49 = {};
                                                                  if (vErrors === null) {
                                                                    vErrors = [err49];
                                                                  } else {
                                                                    vErrors.push(err49);
                                                                  }
                                                                  errors++;
                                                                }
                                                              }
                                                            }
                                                            var _valid13 = _errs154 === errors;
                                                            errors = _errs153;
                                                            if (vErrors !== null) {
                                                              if (_errs153) {
                                                                vErrors.length = _errs153;
                                                              } else {
                                                                vErrors = null;
                                                              }
                                                            }
                                                            if (_valid13) {
                                                              const _errs156 = errors;
                                                              if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                if (data24.properties !== void 0) {
                                                                  let data59 = data24.properties;
                                                                  const _errs157 = errors;
                                                                  if (errors === _errs157) {
                                                                    if (data59 && typeof data59 == "object" && !Array.isArray(data59)) {
                                                                      for (const key16 in data59) {
                                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/12/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key16 }, message: "must NOT have additional properties" }];
                                                                        return false;
                                                                        break;
                                                                      }
                                                                    } else {
                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/12/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                      return false;
                                                                    }
                                                                  }
                                                                }
                                                              }
                                                              var _valid13 = _errs156 === errors;
                                                              valid51 = _valid13;
                                                              if (valid51) {
                                                                var props13 = {};
                                                                props13.properties = true;
                                                                props13.type = true;
                                                              }
                                                            }
                                                            if (!valid51) {
                                                              const err50 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/12/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                              if (vErrors === null) {
                                                                vErrors = [err50];
                                                              } else {
                                                                vErrors.push(err50);
                                                              }
                                                              errors++;
                                                              validate20.errors = vErrors;
                                                              return false;
                                                            }
                                                            var valid6 = _errs152 === errors;
                                                            if (valid6) {
                                                              if (props1 !== true && props13 !== void 0) {
                                                                if (props13 === true) {
                                                                  props1 = true;
                                                                } else {
                                                                  props1 = props1 || {};
                                                                  Object.assign(props1, props13);
                                                                }
                                                              }
                                                              const _errs160 = errors;
                                                              const _errs161 = errors;
                                                              let valid54 = true;
                                                              const _errs162 = errors;
                                                              if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                if (data24.type !== void 0) {
                                                                  if ("dc-motor" !== data24.type) {
                                                                    const err51 = {};
                                                                    if (vErrors === null) {
                                                                      vErrors = [err51];
                                                                    } else {
                                                                      vErrors.push(err51);
                                                                    }
                                                                    errors++;
                                                                  }
                                                                }
                                                              }
                                                              var _valid14 = _errs162 === errors;
                                                              errors = _errs161;
                                                              if (vErrors !== null) {
                                                                if (_errs161) {
                                                                  vErrors.length = _errs161;
                                                                } else {
                                                                  vErrors = null;
                                                                }
                                                              }
                                                              if (_valid14) {
                                                                const _errs164 = errors;
                                                                if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                  if (data24.properties !== void 0) {
                                                                    let data61 = data24.properties;
                                                                    const _errs165 = errors;
                                                                    if (errors === _errs165) {
                                                                      if (data61 && typeof data61 == "object" && !Array.isArray(data61)) {
                                                                        for (const key17 in data61) {
                                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/13/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key17 }, message: "must NOT have additional properties" }];
                                                                          return false;
                                                                          break;
                                                                        }
                                                                      } else {
                                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/13/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                        return false;
                                                                      }
                                                                    }
                                                                  }
                                                                }
                                                                var _valid14 = _errs164 === errors;
                                                                valid54 = _valid14;
                                                                if (valid54) {
                                                                  var props14 = {};
                                                                  props14.properties = true;
                                                                  props14.type = true;
                                                                }
                                                              }
                                                              if (!valid54) {
                                                                const err52 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/13/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                if (vErrors === null) {
                                                                  vErrors = [err52];
                                                                } else {
                                                                  vErrors.push(err52);
                                                                }
                                                                errors++;
                                                                validate20.errors = vErrors;
                                                                return false;
                                                              }
                                                              var valid6 = _errs160 === errors;
                                                              if (valid6) {
                                                                if (props1 !== true && props14 !== void 0) {
                                                                  if (props14 === true) {
                                                                    props1 = true;
                                                                  } else {
                                                                    props1 = props1 || {};
                                                                    Object.assign(props1, props14);
                                                                  }
                                                                }
                                                                const _errs168 = errors;
                                                                const _errs169 = errors;
                                                                let valid57 = true;
                                                                const _errs170 = errors;
                                                                if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                  if (data24.type !== void 0) {
                                                                    if ("l298n" !== data24.type) {
                                                                      const err53 = {};
                                                                      if (vErrors === null) {
                                                                        vErrors = [err53];
                                                                      } else {
                                                                        vErrors.push(err53);
                                                                      }
                                                                      errors++;
                                                                    }
                                                                  }
                                                                }
                                                                var _valid15 = _errs170 === errors;
                                                                errors = _errs169;
                                                                if (vErrors !== null) {
                                                                  if (_errs169) {
                                                                    vErrors.length = _errs169;
                                                                  } else {
                                                                    vErrors = null;
                                                                  }
                                                                }
                                                                if (_valid15) {
                                                                  const _errs172 = errors;
                                                                  if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                    if (data24.properties !== void 0) {
                                                                      let data63 = data24.properties;
                                                                      const _errs173 = errors;
                                                                      if (errors === _errs173) {
                                                                        if (data63 && typeof data63 == "object" && !Array.isArray(data63)) {
                                                                          for (const key18 in data63) {
                                                                            validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/14/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key18 }, message: "must NOT have additional properties" }];
                                                                            return false;
                                                                            break;
                                                                          }
                                                                        } else {
                                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/14/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                          return false;
                                                                        }
                                                                      }
                                                                    }
                                                                  }
                                                                  var _valid15 = _errs172 === errors;
                                                                  valid57 = _valid15;
                                                                  if (valid57) {
                                                                    var props15 = {};
                                                                    props15.properties = true;
                                                                    props15.type = true;
                                                                  }
                                                                }
                                                                if (!valid57) {
                                                                  const err54 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/14/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                  if (vErrors === null) {
                                                                    vErrors = [err54];
                                                                  } else {
                                                                    vErrors.push(err54);
                                                                  }
                                                                  errors++;
                                                                  validate20.errors = vErrors;
                                                                  return false;
                                                                }
                                                                var valid6 = _errs168 === errors;
                                                                if (valid6) {
                                                                  if (props1 !== true && props15 !== void 0) {
                                                                    if (props15 === true) {
                                                                      props1 = true;
                                                                    } else {
                                                                      props1 = props1 || {};
                                                                      Object.assign(props1, props15);
                                                                    }
                                                                  }
                                                                  const _errs176 = errors;
                                                                  const _errs177 = errors;
                                                                  let valid60 = true;
                                                                  const _errs178 = errors;
                                                                  if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                    if (data24.type !== void 0) {
                                                                      if ("uln2003" !== data24.type) {
                                                                        const err55 = {};
                                                                        if (vErrors === null) {
                                                                          vErrors = [err55];
                                                                        } else {
                                                                          vErrors.push(err55);
                                                                        }
                                                                        errors++;
                                                                      }
                                                                    }
                                                                  }
                                                                  var _valid16 = _errs178 === errors;
                                                                  errors = _errs177;
                                                                  if (vErrors !== null) {
                                                                    if (_errs177) {
                                                                      vErrors.length = _errs177;
                                                                    } else {
                                                                      vErrors = null;
                                                                    }
                                                                  }
                                                                  if (_valid16) {
                                                                    const _errs180 = errors;
                                                                    if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                      if (data24.properties !== void 0) {
                                                                        let data65 = data24.properties;
                                                                        const _errs181 = errors;
                                                                        if (errors === _errs181) {
                                                                          if (data65 && typeof data65 == "object" && !Array.isArray(data65)) {
                                                                            for (const key19 in data65) {
                                                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/15/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key19 }, message: "must NOT have additional properties" }];
                                                                              return false;
                                                                              break;
                                                                            }
                                                                          } else {
                                                                            validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/15/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                            return false;
                                                                          }
                                                                        }
                                                                      }
                                                                    }
                                                                    var _valid16 = _errs180 === errors;
                                                                    valid60 = _valid16;
                                                                    if (valid60) {
                                                                      var props16 = {};
                                                                      props16.properties = true;
                                                                      props16.type = true;
                                                                    }
                                                                  }
                                                                  if (!valid60) {
                                                                    const err56 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/15/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                    if (vErrors === null) {
                                                                      vErrors = [err56];
                                                                    } else {
                                                                      vErrors.push(err56);
                                                                    }
                                                                    errors++;
                                                                    validate20.errors = vErrors;
                                                                    return false;
                                                                  }
                                                                  var valid6 = _errs176 === errors;
                                                                  if (valid6) {
                                                                    if (props1 !== true && props16 !== void 0) {
                                                                      if (props16 === true) {
                                                                        props1 = true;
                                                                      } else {
                                                                        props1 = props1 || {};
                                                                        Object.assign(props1, props16);
                                                                      }
                                                                    }
                                                                    const _errs184 = errors;
                                                                    const _errs185 = errors;
                                                                    let valid63 = true;
                                                                    const _errs186 = errors;
                                                                    if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                      if (data24.type !== void 0) {
                                                                        if ("stepper-unipolar" !== data24.type) {
                                                                          const err57 = {};
                                                                          if (vErrors === null) {
                                                                            vErrors = [err57];
                                                                          } else {
                                                                            vErrors.push(err57);
                                                                          }
                                                                          errors++;
                                                                        }
                                                                      }
                                                                    }
                                                                    var _valid17 = _errs186 === errors;
                                                                    errors = _errs185;
                                                                    if (vErrors !== null) {
                                                                      if (_errs185) {
                                                                        vErrors.length = _errs185;
                                                                      } else {
                                                                        vErrors = null;
                                                                      }
                                                                    }
                                                                    if (_valid17) {
                                                                      const _errs188 = errors;
                                                                      if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                        if (data24.properties !== void 0) {
                                                                          let data67 = data24.properties;
                                                                          const _errs189 = errors;
                                                                          if (errors === _errs189) {
                                                                            if (data67 && typeof data67 == "object" && !Array.isArray(data67)) {
                                                                              for (const key20 in data67) {
                                                                                validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/16/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key20 }, message: "must NOT have additional properties" }];
                                                                                return false;
                                                                                break;
                                                                              }
                                                                            } else {
                                                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/16/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                              return false;
                                                                            }
                                                                          }
                                                                        }
                                                                      }
                                                                      var _valid17 = _errs188 === errors;
                                                                      valid63 = _valid17;
                                                                      if (valid63) {
                                                                        var props17 = {};
                                                                        props17.properties = true;
                                                                        props17.type = true;
                                                                      }
                                                                    }
                                                                    if (!valid63) {
                                                                      const err58 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/16/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                      if (vErrors === null) {
                                                                        vErrors = [err58];
                                                                      } else {
                                                                        vErrors.push(err58);
                                                                      }
                                                                      errors++;
                                                                      validate20.errors = vErrors;
                                                                      return false;
                                                                    }
                                                                    var valid6 = _errs184 === errors;
                                                                    if (valid6) {
                                                                      if (props1 !== true && props17 !== void 0) {
                                                                        if (props17 === true) {
                                                                          props1 = true;
                                                                        } else {
                                                                          props1 = props1 || {};
                                                                          Object.assign(props1, props17);
                                                                        }
                                                                      }
                                                                      const _errs192 = errors;
                                                                      const _errs193 = errors;
                                                                      let valid66 = true;
                                                                      const _errs194 = errors;
                                                                      if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                        if (data24.type !== void 0) {
                                                                          if ("stepper-dual" !== data24.type) {
                                                                            const err59 = {};
                                                                            if (vErrors === null) {
                                                                              vErrors = [err59];
                                                                            } else {
                                                                              vErrors.push(err59);
                                                                            }
                                                                            errors++;
                                                                          }
                                                                        }
                                                                      }
                                                                      var _valid18 = _errs194 === errors;
                                                                      errors = _errs193;
                                                                      if (vErrors !== null) {
                                                                        if (_errs193) {
                                                                          vErrors.length = _errs193;
                                                                        } else {
                                                                          vErrors = null;
                                                                        }
                                                                      }
                                                                      if (_valid18) {
                                                                        const _errs196 = errors;
                                                                        if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                          if (data24.properties !== void 0) {
                                                                            let data69 = data24.properties;
                                                                            const _errs197 = errors;
                                                                            if (errors === _errs197) {
                                                                              if (data69 && typeof data69 == "object" && !Array.isArray(data69)) {
                                                                                for (const key21 in data69) {
                                                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/17/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key21 }, message: "must NOT have additional properties" }];
                                                                                  return false;
                                                                                  break;
                                                                                }
                                                                              } else {
                                                                                validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/17/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                return false;
                                                                              }
                                                                            }
                                                                          }
                                                                        }
                                                                        var _valid18 = _errs196 === errors;
                                                                        valid66 = _valid18;
                                                                        if (valid66) {
                                                                          var props18 = {};
                                                                          props18.properties = true;
                                                                          props18.type = true;
                                                                        }
                                                                      }
                                                                      if (!valid66) {
                                                                        const err60 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/17/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                        if (vErrors === null) {
                                                                          vErrors = [err60];
                                                                        } else {
                                                                          vErrors.push(err60);
                                                                        }
                                                                        errors++;
                                                                        validate20.errors = vErrors;
                                                                        return false;
                                                                      }
                                                                      var valid6 = _errs192 === errors;
                                                                      if (valid6) {
                                                                        if (props1 !== true && props18 !== void 0) {
                                                                          if (props18 === true) {
                                                                            props1 = true;
                                                                          } else {
                                                                            props1 = props1 || {};
                                                                            Object.assign(props1, props18);
                                                                          }
                                                                        }
                                                                        const _errs200 = errors;
                                                                        const _errs201 = errors;
                                                                        let valid69 = true;
                                                                        const _errs202 = errors;
                                                                        if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                          if (data24.type !== void 0) {
                                                                            if ("relay-dpdt" !== data24.type) {
                                                                              const err61 = {};
                                                                              if (vErrors === null) {
                                                                                vErrors = [err61];
                                                                              } else {
                                                                                vErrors.push(err61);
                                                                              }
                                                                              errors++;
                                                                            }
                                                                          }
                                                                        }
                                                                        var _valid19 = _errs202 === errors;
                                                                        errors = _errs201;
                                                                        if (vErrors !== null) {
                                                                          if (_errs201) {
                                                                            vErrors.length = _errs201;
                                                                          } else {
                                                                            vErrors = null;
                                                                          }
                                                                        }
                                                                        if (_valid19) {
                                                                          const _errs204 = errors;
                                                                          if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                            if (data24.properties !== void 0) {
                                                                              let data71 = data24.properties;
                                                                              const _errs205 = errors;
                                                                              if (errors === _errs205) {
                                                                                if (data71 && typeof data71 == "object" && !Array.isArray(data71)) {
                                                                                  for (const key22 in data71) {
                                                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/18/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key22 }, message: "must NOT have additional properties" }];
                                                                                    return false;
                                                                                    break;
                                                                                  }
                                                                                } else {
                                                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/18/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                  return false;
                                                                                }
                                                                              }
                                                                            }
                                                                          }
                                                                          var _valid19 = _errs204 === errors;
                                                                          valid69 = _valid19;
                                                                          if (valid69) {
                                                                            var props19 = {};
                                                                            props19.properties = true;
                                                                            props19.type = true;
                                                                          }
                                                                        }
                                                                        if (!valid69) {
                                                                          const err62 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/18/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                          if (vErrors === null) {
                                                                            vErrors = [err62];
                                                                          } else {
                                                                            vErrors.push(err62);
                                                                          }
                                                                          errors++;
                                                                          validate20.errors = vErrors;
                                                                          return false;
                                                                        }
                                                                        var valid6 = _errs200 === errors;
                                                                        if (valid6) {
                                                                          if (props1 !== true && props19 !== void 0) {
                                                                            if (props19 === true) {
                                                                              props1 = true;
                                                                            } else {
                                                                              props1 = props1 || {};
                                                                              Object.assign(props1, props19);
                                                                            }
                                                                          }
                                                                          const _errs208 = errors;
                                                                          const _errs209 = errors;
                                                                          let valid72 = true;
                                                                          const _errs210 = errors;
                                                                          if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                            if (data24.type !== void 0) {
                                                                              if ("ntc" !== data24.type) {
                                                                                const err63 = {};
                                                                                if (vErrors === null) {
                                                                                  vErrors = [err63];
                                                                                } else {
                                                                                  vErrors.push(err63);
                                                                                }
                                                                                errors++;
                                                                              }
                                                                            }
                                                                          }
                                                                          var _valid20 = _errs210 === errors;
                                                                          errors = _errs209;
                                                                          if (vErrors !== null) {
                                                                            if (_errs209) {
                                                                              vErrors.length = _errs209;
                                                                            } else {
                                                                              vErrors = null;
                                                                            }
                                                                          }
                                                                          if (_valid20) {
                                                                            const _errs212 = errors;
                                                                            if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                              if (data24.properties !== void 0) {
                                                                                let data73 = data24.properties;
                                                                                const _errs213 = errors;
                                                                                if (errors === _errs213) {
                                                                                  if (data73 && typeof data73 == "object" && !Array.isArray(data73)) {
                                                                                    for (const key23 in data73) {
                                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/19/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key23 }, message: "must NOT have additional properties" }];
                                                                                      return false;
                                                                                      break;
                                                                                    }
                                                                                  } else {
                                                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/19/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                    return false;
                                                                                  }
                                                                                }
                                                                              }
                                                                            }
                                                                            var _valid20 = _errs212 === errors;
                                                                            valid72 = _valid20;
                                                                            if (valid72) {
                                                                              var props20 = {};
                                                                              props20.properties = true;
                                                                              props20.type = true;
                                                                            }
                                                                          }
                                                                          if (!valid72) {
                                                                            const err64 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/19/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                            if (vErrors === null) {
                                                                              vErrors = [err64];
                                                                            } else {
                                                                              vErrors.push(err64);
                                                                            }
                                                                            errors++;
                                                                            validate20.errors = vErrors;
                                                                            return false;
                                                                          }
                                                                          var valid6 = _errs208 === errors;
                                                                          if (valid6) {
                                                                            if (props1 !== true && props20 !== void 0) {
                                                                              if (props20 === true) {
                                                                                props1 = true;
                                                                              } else {
                                                                                props1 = props1 || {};
                                                                                Object.assign(props1, props20);
                                                                              }
                                                                            }
                                                                            const _errs216 = errors;
                                                                            const _errs217 = errors;
                                                                            let valid75 = true;
                                                                            const _errs218 = errors;
                                                                            if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                              if (data24.type !== void 0) {
                                                                                if ("ds18b20" !== data24.type) {
                                                                                  const err65 = {};
                                                                                  if (vErrors === null) {
                                                                                    vErrors = [err65];
                                                                                  } else {
                                                                                    vErrors.push(err65);
                                                                                  }
                                                                                  errors++;
                                                                                }
                                                                              }
                                                                            }
                                                                            var _valid21 = _errs218 === errors;
                                                                            errors = _errs217;
                                                                            if (vErrors !== null) {
                                                                              if (_errs217) {
                                                                                vErrors.length = _errs217;
                                                                              } else {
                                                                                vErrors = null;
                                                                              }
                                                                            }
                                                                            if (_valid21) {
                                                                              const _errs220 = errors;
                                                                              if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                if (data24.properties !== void 0) {
                                                                                  let data75 = data24.properties;
                                                                                  const _errs221 = errors;
                                                                                  if (errors === _errs221) {
                                                                                    if (data75 && typeof data75 == "object" && !Array.isArray(data75)) {
                                                                                      for (const key24 in data75) {
                                                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/20/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key24 }, message: "must NOT have additional properties" }];
                                                                                        return false;
                                                                                        break;
                                                                                      }
                                                                                    } else {
                                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/20/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                      return false;
                                                                                    }
                                                                                  }
                                                                                }
                                                                              }
                                                                              var _valid21 = _errs220 === errors;
                                                                              valid75 = _valid21;
                                                                              if (valid75) {
                                                                                var props21 = {};
                                                                                props21.properties = true;
                                                                                props21.type = true;
                                                                              }
                                                                            }
                                                                            if (!valid75) {
                                                                              const err66 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/20/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                              if (vErrors === null) {
                                                                                vErrors = [err66];
                                                                              } else {
                                                                                vErrors.push(err66);
                                                                              }
                                                                              errors++;
                                                                              validate20.errors = vErrors;
                                                                              return false;
                                                                            }
                                                                            var valid6 = _errs216 === errors;
                                                                            if (valid6) {
                                                                              if (props1 !== true && props21 !== void 0) {
                                                                                if (props21 === true) {
                                                                                  props1 = true;
                                                                                } else {
                                                                                  props1 = props1 || {};
                                                                                  Object.assign(props1, props21);
                                                                                }
                                                                              }
                                                                              const _errs224 = errors;
                                                                              const _errs225 = errors;
                                                                              let valid78 = true;
                                                                              const _errs226 = errors;
                                                                              if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                if (data24.type !== void 0) {
                                                                                  if ("bmp180" !== data24.type) {
                                                                                    const err67 = {};
                                                                                    if (vErrors === null) {
                                                                                      vErrors = [err67];
                                                                                    } else {
                                                                                      vErrors.push(err67);
                                                                                    }
                                                                                    errors++;
                                                                                  }
                                                                                }
                                                                              }
                                                                              var _valid22 = _errs226 === errors;
                                                                              errors = _errs225;
                                                                              if (vErrors !== null) {
                                                                                if (_errs225) {
                                                                                  vErrors.length = _errs225;
                                                                                } else {
                                                                                  vErrors = null;
                                                                                }
                                                                              }
                                                                              if (_valid22) {
                                                                                const _errs228 = errors;
                                                                                if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                  if (data24.properties !== void 0) {
                                                                                    let data77 = data24.properties;
                                                                                    const _errs229 = errors;
                                                                                    if (errors === _errs229) {
                                                                                      if (data77 && typeof data77 == "object" && !Array.isArray(data77)) {
                                                                                        for (const key25 in data77) {
                                                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/21/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key25 }, message: "must NOT have additional properties" }];
                                                                                          return false;
                                                                                          break;
                                                                                        }
                                                                                      } else {
                                                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/21/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                        return false;
                                                                                      }
                                                                                    }
                                                                                  }
                                                                                }
                                                                                var _valid22 = _errs228 === errors;
                                                                                valid78 = _valid22;
                                                                                if (valid78) {
                                                                                  var props22 = {};
                                                                                  props22.properties = true;
                                                                                  props22.type = true;
                                                                                }
                                                                              }
                                                                              if (!valid78) {
                                                                                const err68 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/21/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                if (vErrors === null) {
                                                                                  vErrors = [err68];
                                                                                } else {
                                                                                  vErrors.push(err68);
                                                                                }
                                                                                errors++;
                                                                                validate20.errors = vErrors;
                                                                                return false;
                                                                              }
                                                                              var valid6 = _errs224 === errors;
                                                                              if (valid6) {
                                                                                if (props1 !== true && props22 !== void 0) {
                                                                                  if (props22 === true) {
                                                                                    props1 = true;
                                                                                  } else {
                                                                                    props1 = props1 || {};
                                                                                    Object.assign(props1, props22);
                                                                                  }
                                                                                }
                                                                                const _errs232 = errors;
                                                                                const _errs233 = errors;
                                                                                let valid81 = true;
                                                                                const _errs234 = errors;
                                                                                if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                  if (data24.type !== void 0) {
                                                                                    if ("mpu6050" !== data24.type) {
                                                                                      const err69 = {};
                                                                                      if (vErrors === null) {
                                                                                        vErrors = [err69];
                                                                                      } else {
                                                                                        vErrors.push(err69);
                                                                                      }
                                                                                      errors++;
                                                                                    }
                                                                                  }
                                                                                }
                                                                                var _valid23 = _errs234 === errors;
                                                                                errors = _errs233;
                                                                                if (vErrors !== null) {
                                                                                  if (_errs233) {
                                                                                    vErrors.length = _errs233;
                                                                                  } else {
                                                                                    vErrors = null;
                                                                                  }
                                                                                }
                                                                                if (_valid23) {
                                                                                  const _errs236 = errors;
                                                                                  if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                    if (data24.properties !== void 0) {
                                                                                      let data79 = data24.properties;
                                                                                      const _errs237 = errors;
                                                                                      if (errors === _errs237) {
                                                                                        if (data79 && typeof data79 == "object" && !Array.isArray(data79)) {
                                                                                          for (const key26 in data79) {
                                                                                            validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/22/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key26 }, message: "must NOT have additional properties" }];
                                                                                            return false;
                                                                                            break;
                                                                                          }
                                                                                        } else {
                                                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/22/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                          return false;
                                                                                        }
                                                                                      }
                                                                                    }
                                                                                  }
                                                                                  var _valid23 = _errs236 === errors;
                                                                                  valid81 = _valid23;
                                                                                  if (valid81) {
                                                                                    var props23 = {};
                                                                                    props23.properties = true;
                                                                                    props23.type = true;
                                                                                  }
                                                                                }
                                                                                if (!valid81) {
                                                                                  const err70 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/22/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                  if (vErrors === null) {
                                                                                    vErrors = [err70];
                                                                                  } else {
                                                                                    vErrors.push(err70);
                                                                                  }
                                                                                  errors++;
                                                                                  validate20.errors = vErrors;
                                                                                  return false;
                                                                                }
                                                                                var valid6 = _errs232 === errors;
                                                                                if (valid6) {
                                                                                  if (props1 !== true && props23 !== void 0) {
                                                                                    if (props23 === true) {
                                                                                      props1 = true;
                                                                                    } else {
                                                                                      props1 = props1 || {};
                                                                                      Object.assign(props1, props23);
                                                                                    }
                                                                                  }
                                                                                  const _errs240 = errors;
                                                                                  const _errs241 = errors;
                                                                                  let valid84 = true;
                                                                                  const _errs242 = errors;
                                                                                  if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                    if (data24.type !== void 0) {
                                                                                      if ("mq2" !== data24.type) {
                                                                                        const err71 = {};
                                                                                        if (vErrors === null) {
                                                                                          vErrors = [err71];
                                                                                        } else {
                                                                                          vErrors.push(err71);
                                                                                        }
                                                                                        errors++;
                                                                                      }
                                                                                    }
                                                                                  }
                                                                                  var _valid24 = _errs242 === errors;
                                                                                  errors = _errs241;
                                                                                  if (vErrors !== null) {
                                                                                    if (_errs241) {
                                                                                      vErrors.length = _errs241;
                                                                                    } else {
                                                                                      vErrors = null;
                                                                                    }
                                                                                  }
                                                                                  if (_valid24) {
                                                                                    const _errs244 = errors;
                                                                                    if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                      if (data24.properties !== void 0) {
                                                                                        let data81 = data24.properties;
                                                                                        const _errs245 = errors;
                                                                                        if (errors === _errs245) {
                                                                                          if (data81 && typeof data81 == "object" && !Array.isArray(data81)) {
                                                                                            for (const key27 in data81) {
                                                                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/23/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key27 }, message: "must NOT have additional properties" }];
                                                                                              return false;
                                                                                              break;
                                                                                            }
                                                                                          } else {
                                                                                            validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/23/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                            return false;
                                                                                          }
                                                                                        }
                                                                                      }
                                                                                    }
                                                                                    var _valid24 = _errs244 === errors;
                                                                                    valid84 = _valid24;
                                                                                    if (valid84) {
                                                                                      var props24 = {};
                                                                                      props24.properties = true;
                                                                                      props24.type = true;
                                                                                    }
                                                                                  }
                                                                                  if (!valid84) {
                                                                                    const err72 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/23/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                    if (vErrors === null) {
                                                                                      vErrors = [err72];
                                                                                    } else {
                                                                                      vErrors.push(err72);
                                                                                    }
                                                                                    errors++;
                                                                                    validate20.errors = vErrors;
                                                                                    return false;
                                                                                  }
                                                                                  var valid6 = _errs240 === errors;
                                                                                  if (valid6) {
                                                                                    if (props1 !== true && props24 !== void 0) {
                                                                                      if (props24 === true) {
                                                                                        props1 = true;
                                                                                      } else {
                                                                                        props1 = props1 || {};
                                                                                        Object.assign(props1, props24);
                                                                                      }
                                                                                    }
                                                                                    const _errs248 = errors;
                                                                                    const _errs249 = errors;
                                                                                    let valid87 = true;
                                                                                    const _errs250 = errors;
                                                                                    if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                      if (data24.type !== void 0) {
                                                                                        if ("hx711" !== data24.type) {
                                                                                          const err73 = {};
                                                                                          if (vErrors === null) {
                                                                                            vErrors = [err73];
                                                                                          } else {
                                                                                            vErrors.push(err73);
                                                                                          }
                                                                                          errors++;
                                                                                        }
                                                                                      }
                                                                                    }
                                                                                    var _valid25 = _errs250 === errors;
                                                                                    errors = _errs249;
                                                                                    if (vErrors !== null) {
                                                                                      if (_errs249) {
                                                                                        vErrors.length = _errs249;
                                                                                      } else {
                                                                                        vErrors = null;
                                                                                      }
                                                                                    }
                                                                                    if (_valid25) {
                                                                                      const _errs252 = errors;
                                                                                      if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                        if (data24.properties !== void 0) {
                                                                                          let data83 = data24.properties;
                                                                                          const _errs253 = errors;
                                                                                          if (errors === _errs253) {
                                                                                            if (data83 && typeof data83 == "object" && !Array.isArray(data83)) {
                                                                                              for (const key28 in data83) {
                                                                                                validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/24/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key28 }, message: "must NOT have additional properties" }];
                                                                                                return false;
                                                                                                break;
                                                                                              }
                                                                                            } else {
                                                                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/24/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                              return false;
                                                                                            }
                                                                                          }
                                                                                        }
                                                                                      }
                                                                                      var _valid25 = _errs252 === errors;
                                                                                      valid87 = _valid25;
                                                                                      if (valid87) {
                                                                                        var props25 = {};
                                                                                        props25.properties = true;
                                                                                        props25.type = true;
                                                                                      }
                                                                                    }
                                                                                    if (!valid87) {
                                                                                      const err74 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/24/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                      if (vErrors === null) {
                                                                                        vErrors = [err74];
                                                                                      } else {
                                                                                        vErrors.push(err74);
                                                                                      }
                                                                                      errors++;
                                                                                      validate20.errors = vErrors;
                                                                                      return false;
                                                                                    }
                                                                                    var valid6 = _errs248 === errors;
                                                                                    if (valid6) {
                                                                                      if (props1 !== true && props25 !== void 0) {
                                                                                        if (props25 === true) {
                                                                                          props1 = true;
                                                                                        } else {
                                                                                          props1 = props1 || {};
                                                                                          Object.assign(props1, props25);
                                                                                        }
                                                                                      }
                                                                                      const _errs256 = errors;
                                                                                      const _errs257 = errors;
                                                                                      let valid90 = true;
                                                                                      const _errs258 = errors;
                                                                                      if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                        if (data24.type !== void 0) {
                                                                                          if ("load-cell" !== data24.type) {
                                                                                            const err75 = {};
                                                                                            if (vErrors === null) {
                                                                                              vErrors = [err75];
                                                                                            } else {
                                                                                              vErrors.push(err75);
                                                                                            }
                                                                                            errors++;
                                                                                          }
                                                                                        }
                                                                                      }
                                                                                      var _valid26 = _errs258 === errors;
                                                                                      errors = _errs257;
                                                                                      if (vErrors !== null) {
                                                                                        if (_errs257) {
                                                                                          vErrors.length = _errs257;
                                                                                        } else {
                                                                                          vErrors = null;
                                                                                        }
                                                                                      }
                                                                                      if (_valid26) {
                                                                                        const _errs260 = errors;
                                                                                        if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                          if (data24.properties !== void 0) {
                                                                                            let data85 = data24.properties;
                                                                                            const _errs261 = errors;
                                                                                            if (errors === _errs261) {
                                                                                              if (data85 && typeof data85 == "object" && !Array.isArray(data85)) {
                                                                                                for (const key29 in data85) {
                                                                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/25/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key29 }, message: "must NOT have additional properties" }];
                                                                                                  return false;
                                                                                                  break;
                                                                                                }
                                                                                              } else {
                                                                                                validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/25/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                return false;
                                                                                              }
                                                                                            }
                                                                                          }
                                                                                        }
                                                                                        var _valid26 = _errs260 === errors;
                                                                                        valid90 = _valid26;
                                                                                        if (valid90) {
                                                                                          var props26 = {};
                                                                                          props26.properties = true;
                                                                                          props26.type = true;
                                                                                        }
                                                                                      }
                                                                                      if (!valid90) {
                                                                                        const err76 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/25/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                        if (vErrors === null) {
                                                                                          vErrors = [err76];
                                                                                        } else {
                                                                                          vErrors.push(err76);
                                                                                        }
                                                                                        errors++;
                                                                                        validate20.errors = vErrors;
                                                                                        return false;
                                                                                      }
                                                                                      var valid6 = _errs256 === errors;
                                                                                      if (valid6) {
                                                                                        if (props1 !== true && props26 !== void 0) {
                                                                                          if (props26 === true) {
                                                                                            props1 = true;
                                                                                          } else {
                                                                                            props1 = props1 || {};
                                                                                            Object.assign(props1, props26);
                                                                                          }
                                                                                        }
                                                                                        const _errs264 = errors;
                                                                                        const _errs265 = errors;
                                                                                        let valid93 = true;
                                                                                        const _errs266 = errors;
                                                                                        if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                          if (data24.type !== void 0) {
                                                                                            if ("ds1307" !== data24.type) {
                                                                                              const err77 = {};
                                                                                              if (vErrors === null) {
                                                                                                vErrors = [err77];
                                                                                              } else {
                                                                                                vErrors.push(err77);
                                                                                              }
                                                                                              errors++;
                                                                                            }
                                                                                          }
                                                                                        }
                                                                                        var _valid27 = _errs266 === errors;
                                                                                        errors = _errs265;
                                                                                        if (vErrors !== null) {
                                                                                          if (_errs265) {
                                                                                            vErrors.length = _errs265;
                                                                                          } else {
                                                                                            vErrors = null;
                                                                                          }
                                                                                        }
                                                                                        if (_valid27) {
                                                                                          const _errs268 = errors;
                                                                                          if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                            if (data24.properties !== void 0) {
                                                                                              let data87 = data24.properties;
                                                                                              const _errs269 = errors;
                                                                                              if (errors === _errs269) {
                                                                                                if (data87 && typeof data87 == "object" && !Array.isArray(data87)) {
                                                                                                  for (const key30 in data87) {
                                                                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/26/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key30 }, message: "must NOT have additional properties" }];
                                                                                                    return false;
                                                                                                    break;
                                                                                                  }
                                                                                                } else {
                                                                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/26/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                  return false;
                                                                                                }
                                                                                              }
                                                                                            }
                                                                                          }
                                                                                          var _valid27 = _errs268 === errors;
                                                                                          valid93 = _valid27;
                                                                                          if (valid93) {
                                                                                            var props27 = {};
                                                                                            props27.properties = true;
                                                                                            props27.type = true;
                                                                                          }
                                                                                        }
                                                                                        if (!valid93) {
                                                                                          const err78 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/26/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                          if (vErrors === null) {
                                                                                            vErrors = [err78];
                                                                                          } else {
                                                                                            vErrors.push(err78);
                                                                                          }
                                                                                          errors++;
                                                                                          validate20.errors = vErrors;
                                                                                          return false;
                                                                                        }
                                                                                        var valid6 = _errs264 === errors;
                                                                                        if (valid6) {
                                                                                          if (props1 !== true && props27 !== void 0) {
                                                                                            if (props27 === true) {
                                                                                              props1 = true;
                                                                                            } else {
                                                                                              props1 = props1 || {};
                                                                                              Object.assign(props1, props27);
                                                                                            }
                                                                                          }
                                                                                          const _errs272 = errors;
                                                                                          const _errs273 = errors;
                                                                                          let valid96 = true;
                                                                                          const _errs274 = errors;
                                                                                          if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                            if (data24.type !== void 0) {
                                                                                              if ("button-mini" !== data24.type) {
                                                                                                const err79 = {};
                                                                                                if (vErrors === null) {
                                                                                                  vErrors = [err79];
                                                                                                } else {
                                                                                                  vErrors.push(err79);
                                                                                                }
                                                                                                errors++;
                                                                                              }
                                                                                            }
                                                                                          }
                                                                                          var _valid28 = _errs274 === errors;
                                                                                          errors = _errs273;
                                                                                          if (vErrors !== null) {
                                                                                            if (_errs273) {
                                                                                              vErrors.length = _errs273;
                                                                                            } else {
                                                                                              vErrors = null;
                                                                                            }
                                                                                          }
                                                                                          if (_valid28) {
                                                                                            const _errs276 = errors;
                                                                                            if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                              if (data24.properties !== void 0) {
                                                                                                let data89 = data24.properties;
                                                                                                const _errs277 = errors;
                                                                                                if (errors === _errs277) {
                                                                                                  if (data89 && typeof data89 == "object" && !Array.isArray(data89)) {
                                                                                                    for (const key31 in data89) {
                                                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/27/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key31 }, message: "must NOT have additional properties" }];
                                                                                                      return false;
                                                                                                      break;
                                                                                                    }
                                                                                                  } else {
                                                                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/27/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                    return false;
                                                                                                  }
                                                                                                }
                                                                                              }
                                                                                            }
                                                                                            var _valid28 = _errs276 === errors;
                                                                                            valid96 = _valid28;
                                                                                            if (valid96) {
                                                                                              var props28 = {};
                                                                                              props28.properties = true;
                                                                                              props28.type = true;
                                                                                            }
                                                                                          }
                                                                                          if (!valid96) {
                                                                                            const err80 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/27/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                            if (vErrors === null) {
                                                                                              vErrors = [err80];
                                                                                            } else {
                                                                                              vErrors.push(err80);
                                                                                            }
                                                                                            errors++;
                                                                                            validate20.errors = vErrors;
                                                                                            return false;
                                                                                          }
                                                                                          var valid6 = _errs272 === errors;
                                                                                          if (valid6) {
                                                                                            if (props1 !== true && props28 !== void 0) {
                                                                                              if (props28 === true) {
                                                                                                props1 = true;
                                                                                              } else {
                                                                                                props1 = props1 || {};
                                                                                                Object.assign(props1, props28);
                                                                                              }
                                                                                            }
                                                                                            const _errs280 = errors;
                                                                                            const _errs281 = errors;
                                                                                            let valid99 = true;
                                                                                            const _errs282 = errors;
                                                                                            if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                              if (data24.type !== void 0) {
                                                                                                if ("dip-switch" !== data24.type) {
                                                                                                  const err81 = {};
                                                                                                  if (vErrors === null) {
                                                                                                    vErrors = [err81];
                                                                                                  } else {
                                                                                                    vErrors.push(err81);
                                                                                                  }
                                                                                                  errors++;
                                                                                                }
                                                                                              }
                                                                                            }
                                                                                            var _valid29 = _errs282 === errors;
                                                                                            errors = _errs281;
                                                                                            if (vErrors !== null) {
                                                                                              if (_errs281) {
                                                                                                vErrors.length = _errs281;
                                                                                              } else {
                                                                                                vErrors = null;
                                                                                              }
                                                                                            }
                                                                                            if (_valid29) {
                                                                                              const _errs284 = errors;
                                                                                              if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                if (data24.properties !== void 0) {
                                                                                                  let data91 = data24.properties;
                                                                                                  const _errs285 = errors;
                                                                                                  if (errors === _errs285) {
                                                                                                    if (data91 && typeof data91 == "object" && !Array.isArray(data91)) {
                                                                                                      for (const key32 in data91) {
                                                                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/28/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key32 }, message: "must NOT have additional properties" }];
                                                                                                        return false;
                                                                                                        break;
                                                                                                      }
                                                                                                    } else {
                                                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/28/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                      return false;
                                                                                                    }
                                                                                                  }
                                                                                                }
                                                                                              }
                                                                                              var _valid29 = _errs284 === errors;
                                                                                              valid99 = _valid29;
                                                                                              if (valid99) {
                                                                                                var props29 = {};
                                                                                                props29.properties = true;
                                                                                                props29.type = true;
                                                                                              }
                                                                                            }
                                                                                            if (!valid99) {
                                                                                              const err82 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/28/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                              if (vErrors === null) {
                                                                                                vErrors = [err82];
                                                                                              } else {
                                                                                                vErrors.push(err82);
                                                                                              }
                                                                                              errors++;
                                                                                              validate20.errors = vErrors;
                                                                                              return false;
                                                                                            }
                                                                                            var valid6 = _errs280 === errors;
                                                                                            if (valid6) {
                                                                                              if (props1 !== true && props29 !== void 0) {
                                                                                                if (props29 === true) {
                                                                                                  props1 = true;
                                                                                                } else {
                                                                                                  props1 = props1 || {};
                                                                                                  Object.assign(props1, props29);
                                                                                                }
                                                                                              }
                                                                                              const _errs288 = errors;
                                                                                              const _errs289 = errors;
                                                                                              let valid102 = true;
                                                                                              const _errs290 = errors;
                                                                                              if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                if (data24.type !== void 0) {
                                                                                                  if ("keypad" !== data24.type) {
                                                                                                    const err83 = {};
                                                                                                    if (vErrors === null) {
                                                                                                      vErrors = [err83];
                                                                                                    } else {
                                                                                                      vErrors.push(err83);
                                                                                                    }
                                                                                                    errors++;
                                                                                                  }
                                                                                                }
                                                                                              }
                                                                                              var _valid30 = _errs290 === errors;
                                                                                              errors = _errs289;
                                                                                              if (vErrors !== null) {
                                                                                                if (_errs289) {
                                                                                                  vErrors.length = _errs289;
                                                                                                } else {
                                                                                                  vErrors = null;
                                                                                                }
                                                                                              }
                                                                                              if (_valid30) {
                                                                                                const _errs292 = errors;
                                                                                                if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                  if (data24.properties !== void 0) {
                                                                                                    let data93 = data24.properties;
                                                                                                    const _errs293 = errors;
                                                                                                    if (errors === _errs293) {
                                                                                                      if (data93 && typeof data93 == "object" && !Array.isArray(data93)) {
                                                                                                        for (const key33 in data93) {
                                                                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/29/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key33 }, message: "must NOT have additional properties" }];
                                                                                                          return false;
                                                                                                          break;
                                                                                                        }
                                                                                                      } else {
                                                                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/29/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                        return false;
                                                                                                      }
                                                                                                    }
                                                                                                  }
                                                                                                }
                                                                                                var _valid30 = _errs292 === errors;
                                                                                                valid102 = _valid30;
                                                                                                if (valid102) {
                                                                                                  var props30 = {};
                                                                                                  props30.properties = true;
                                                                                                  props30.type = true;
                                                                                                }
                                                                                              }
                                                                                              if (!valid102) {
                                                                                                const err84 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/29/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                if (vErrors === null) {
                                                                                                  vErrors = [err84];
                                                                                                } else {
                                                                                                  vErrors.push(err84);
                                                                                                }
                                                                                                errors++;
                                                                                                validate20.errors = vErrors;
                                                                                                return false;
                                                                                              }
                                                                                              var valid6 = _errs288 === errors;
                                                                                              if (valid6) {
                                                                                                if (props1 !== true && props30 !== void 0) {
                                                                                                  if (props30 === true) {
                                                                                                    props1 = true;
                                                                                                  } else {
                                                                                                    props1 = props1 || {};
                                                                                                    Object.assign(props1, props30);
                                                                                                  }
                                                                                                }
                                                                                                const _errs296 = errors;
                                                                                                const _errs297 = errors;
                                                                                                let valid105 = true;
                                                                                                const _errs298 = errors;
                                                                                                if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                  if (data24.type !== void 0) {
                                                                                                    if ("joystick" !== data24.type) {
                                                                                                      const err85 = {};
                                                                                                      if (vErrors === null) {
                                                                                                        vErrors = [err85];
                                                                                                      } else {
                                                                                                        vErrors.push(err85);
                                                                                                      }
                                                                                                      errors++;
                                                                                                    }
                                                                                                  }
                                                                                                }
                                                                                                var _valid31 = _errs298 === errors;
                                                                                                errors = _errs297;
                                                                                                if (vErrors !== null) {
                                                                                                  if (_errs297) {
                                                                                                    vErrors.length = _errs297;
                                                                                                  } else {
                                                                                                    vErrors = null;
                                                                                                  }
                                                                                                }
                                                                                                if (_valid31) {
                                                                                                  const _errs300 = errors;
                                                                                                  if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                    if (data24.properties !== void 0) {
                                                                                                      let data95 = data24.properties;
                                                                                                      const _errs301 = errors;
                                                                                                      if (errors === _errs301) {
                                                                                                        if (data95 && typeof data95 == "object" && !Array.isArray(data95)) {
                                                                                                          for (const key34 in data95) {
                                                                                                            validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/30/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key34 }, message: "must NOT have additional properties" }];
                                                                                                            return false;
                                                                                                            break;
                                                                                                          }
                                                                                                        } else {
                                                                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/30/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                          return false;
                                                                                                        }
                                                                                                      }
                                                                                                    }
                                                                                                  }
                                                                                                  var _valid31 = _errs300 === errors;
                                                                                                  valid105 = _valid31;
                                                                                                  if (valid105) {
                                                                                                    var props31 = {};
                                                                                                    props31.properties = true;
                                                                                                    props31.type = true;
                                                                                                  }
                                                                                                }
                                                                                                if (!valid105) {
                                                                                                  const err86 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/30/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                  if (vErrors === null) {
                                                                                                    vErrors = [err86];
                                                                                                  } else {
                                                                                                    vErrors.push(err86);
                                                                                                  }
                                                                                                  errors++;
                                                                                                  validate20.errors = vErrors;
                                                                                                  return false;
                                                                                                }
                                                                                                var valid6 = _errs296 === errors;
                                                                                                if (valid6) {
                                                                                                  if (props1 !== true && props31 !== void 0) {
                                                                                                    if (props31 === true) {
                                                                                                      props1 = true;
                                                                                                    } else {
                                                                                                      props1 = props1 || {};
                                                                                                      Object.assign(props1, props31);
                                                                                                    }
                                                                                                  }
                                                                                                  const _errs304 = errors;
                                                                                                  const _errs305 = errors;
                                                                                                  let valid108 = true;
                                                                                                  const _errs306 = errors;
                                                                                                  if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                    if (data24.type !== void 0) {
                                                                                                      if ("slide-pot" !== data24.type) {
                                                                                                        const err87 = {};
                                                                                                        if (vErrors === null) {
                                                                                                          vErrors = [err87];
                                                                                                        } else {
                                                                                                          vErrors.push(err87);
                                                                                                        }
                                                                                                        errors++;
                                                                                                      }
                                                                                                    }
                                                                                                  }
                                                                                                  var _valid32 = _errs306 === errors;
                                                                                                  errors = _errs305;
                                                                                                  if (vErrors !== null) {
                                                                                                    if (_errs305) {
                                                                                                      vErrors.length = _errs305;
                                                                                                    } else {
                                                                                                      vErrors = null;
                                                                                                    }
                                                                                                  }
                                                                                                  if (_valid32) {
                                                                                                    const _errs308 = errors;
                                                                                                    if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                      if (data24.properties !== void 0) {
                                                                                                        let data97 = data24.properties;
                                                                                                        const _errs309 = errors;
                                                                                                        if (errors === _errs309) {
                                                                                                          if (data97 && typeof data97 == "object" && !Array.isArray(data97)) {
                                                                                                            for (const key35 in data97) {
                                                                                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/31/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key35 }, message: "must NOT have additional properties" }];
                                                                                                              return false;
                                                                                                              break;
                                                                                                            }
                                                                                                          } else {
                                                                                                            validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/31/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                            return false;
                                                                                                          }
                                                                                                        }
                                                                                                      }
                                                                                                    }
                                                                                                    var _valid32 = _errs308 === errors;
                                                                                                    valid108 = _valid32;
                                                                                                    if (valid108) {
                                                                                                      var props32 = {};
                                                                                                      props32.properties = true;
                                                                                                      props32.type = true;
                                                                                                    }
                                                                                                  }
                                                                                                  if (!valid108) {
                                                                                                    const err88 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/31/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                    if (vErrors === null) {
                                                                                                      vErrors = [err88];
                                                                                                    } else {
                                                                                                      vErrors.push(err88);
                                                                                                    }
                                                                                                    errors++;
                                                                                                    validate20.errors = vErrors;
                                                                                                    return false;
                                                                                                  }
                                                                                                  var valid6 = _errs304 === errors;
                                                                                                  if (valid6) {
                                                                                                    if (props1 !== true && props32 !== void 0) {
                                                                                                      if (props32 === true) {
                                                                                                        props1 = true;
                                                                                                      } else {
                                                                                                        props1 = props1 || {};
                                                                                                        Object.assign(props1, props32);
                                                                                                      }
                                                                                                    }
                                                                                                    const _errs312 = errors;
                                                                                                    const _errs313 = errors;
                                                                                                    let valid111 = true;
                                                                                                    const _errs314 = errors;
                                                                                                    if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                      if (data24.type !== void 0) {
                                                                                                        if ("encoder" !== data24.type) {
                                                                                                          const err89 = {};
                                                                                                          if (vErrors === null) {
                                                                                                            vErrors = [err89];
                                                                                                          } else {
                                                                                                            vErrors.push(err89);
                                                                                                          }
                                                                                                          errors++;
                                                                                                        }
                                                                                                      }
                                                                                                    }
                                                                                                    var _valid33 = _errs314 === errors;
                                                                                                    errors = _errs313;
                                                                                                    if (vErrors !== null) {
                                                                                                      if (_errs313) {
                                                                                                        vErrors.length = _errs313;
                                                                                                      } else {
                                                                                                        vErrors = null;
                                                                                                      }
                                                                                                    }
                                                                                                    if (_valid33) {
                                                                                                      const _errs316 = errors;
                                                                                                      if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                        if (data24.properties !== void 0) {
                                                                                                          let data99 = data24.properties;
                                                                                                          const _errs317 = errors;
                                                                                                          if (errors === _errs317) {
                                                                                                            if (data99 && typeof data99 == "object" && !Array.isArray(data99)) {
                                                                                                              for (const key36 in data99) {
                                                                                                                validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/32/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key36 }, message: "must NOT have additional properties" }];
                                                                                                                return false;
                                                                                                                break;
                                                                                                              }
                                                                                                            } else {
                                                                                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/32/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                              return false;
                                                                                                            }
                                                                                                          }
                                                                                                        }
                                                                                                      }
                                                                                                      var _valid33 = _errs316 === errors;
                                                                                                      valid111 = _valid33;
                                                                                                      if (valid111) {
                                                                                                        var props33 = {};
                                                                                                        props33.properties = true;
                                                                                                        props33.type = true;
                                                                                                      }
                                                                                                    }
                                                                                                    if (!valid111) {
                                                                                                      const err90 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/32/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                      if (vErrors === null) {
                                                                                                        vErrors = [err90];
                                                                                                      } else {
                                                                                                        vErrors.push(err90);
                                                                                                      }
                                                                                                      errors++;
                                                                                                      validate20.errors = vErrors;
                                                                                                      return false;
                                                                                                    }
                                                                                                    var valid6 = _errs312 === errors;
                                                                                                    if (valid6) {
                                                                                                      if (props1 !== true && props33 !== void 0) {
                                                                                                        if (props33 === true) {
                                                                                                          props1 = true;
                                                                                                        } else {
                                                                                                          props1 = props1 || {};
                                                                                                          Object.assign(props1, props33);
                                                                                                        }
                                                                                                      }
                                                                                                      const _errs320 = errors;
                                                                                                      const _errs321 = errors;
                                                                                                      let valid114 = true;
                                                                                                      const _errs322 = errors;
                                                                                                      if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                        if (data24.type !== void 0) {
                                                                                                          if ("rgb-led" !== data24.type) {
                                                                                                            const err91 = {};
                                                                                                            if (vErrors === null) {
                                                                                                              vErrors = [err91];
                                                                                                            } else {
                                                                                                              vErrors.push(err91);
                                                                                                            }
                                                                                                            errors++;
                                                                                                          }
                                                                                                        }
                                                                                                      }
                                                                                                      var _valid34 = _errs322 === errors;
                                                                                                      errors = _errs321;
                                                                                                      if (vErrors !== null) {
                                                                                                        if (_errs321) {
                                                                                                          vErrors.length = _errs321;
                                                                                                        } else {
                                                                                                          vErrors = null;
                                                                                                        }
                                                                                                      }
                                                                                                      if (_valid34) {
                                                                                                        const _errs324 = errors;
                                                                                                        if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                          if (data24.properties !== void 0) {
                                                                                                            let data101 = data24.properties;
                                                                                                            const _errs325 = errors;
                                                                                                            if (errors === _errs325) {
                                                                                                              if (data101 && typeof data101 == "object" && !Array.isArray(data101)) {
                                                                                                                for (const key37 in data101) {
                                                                                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/33/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key37 }, message: "must NOT have additional properties" }];
                                                                                                                  return false;
                                                                                                                  break;
                                                                                                                }
                                                                                                              } else {
                                                                                                                validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/33/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                return false;
                                                                                                              }
                                                                                                            }
                                                                                                          }
                                                                                                        }
                                                                                                        var _valid34 = _errs324 === errors;
                                                                                                        valid114 = _valid34;
                                                                                                        if (valid114) {
                                                                                                          var props34 = {};
                                                                                                          props34.properties = true;
                                                                                                          props34.type = true;
                                                                                                        }
                                                                                                      }
                                                                                                      if (!valid114) {
                                                                                                        const err92 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/33/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                        if (vErrors === null) {
                                                                                                          vErrors = [err92];
                                                                                                        } else {
                                                                                                          vErrors.push(err92);
                                                                                                        }
                                                                                                        errors++;
                                                                                                        validate20.errors = vErrors;
                                                                                                        return false;
                                                                                                      }
                                                                                                      var valid6 = _errs320 === errors;
                                                                                                      if (valid6) {
                                                                                                        if (props1 !== true && props34 !== void 0) {
                                                                                                          if (props34 === true) {
                                                                                                            props1 = true;
                                                                                                          } else {
                                                                                                            props1 = props1 || {};
                                                                                                            Object.assign(props1, props34);
                                                                                                          }
                                                                                                        }
                                                                                                        const _errs328 = errors;
                                                                                                        const _errs329 = errors;
                                                                                                        let valid117 = true;
                                                                                                        const _errs330 = errors;
                                                                                                        if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                          if (data24.type !== void 0) {
                                                                                                            if ("led-bar" !== data24.type) {
                                                                                                              const err93 = {};
                                                                                                              if (vErrors === null) {
                                                                                                                vErrors = [err93];
                                                                                                              } else {
                                                                                                                vErrors.push(err93);
                                                                                                              }
                                                                                                              errors++;
                                                                                                            }
                                                                                                          }
                                                                                                        }
                                                                                                        var _valid35 = _errs330 === errors;
                                                                                                        errors = _errs329;
                                                                                                        if (vErrors !== null) {
                                                                                                          if (_errs329) {
                                                                                                            vErrors.length = _errs329;
                                                                                                          } else {
                                                                                                            vErrors = null;
                                                                                                          }
                                                                                                        }
                                                                                                        if (_valid35) {
                                                                                                          const _errs332 = errors;
                                                                                                          if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                            if (data24.properties !== void 0) {
                                                                                                              let data103 = data24.properties;
                                                                                                              const _errs333 = errors;
                                                                                                              if (errors === _errs333) {
                                                                                                                if (data103 && typeof data103 == "object" && !Array.isArray(data103)) {
                                                                                                                  for (const key38 in data103) {
                                                                                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/34/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key38 }, message: "must NOT have additional properties" }];
                                                                                                                    return false;
                                                                                                                    break;
                                                                                                                  }
                                                                                                                } else {
                                                                                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/34/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                  return false;
                                                                                                                }
                                                                                                              }
                                                                                                            }
                                                                                                          }
                                                                                                          var _valid35 = _errs332 === errors;
                                                                                                          valid117 = _valid35;
                                                                                                          if (valid117) {
                                                                                                            var props35 = {};
                                                                                                            props35.properties = true;
                                                                                                            props35.type = true;
                                                                                                          }
                                                                                                        }
                                                                                                        if (!valid117) {
                                                                                                          const err94 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/34/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                          if (vErrors === null) {
                                                                                                            vErrors = [err94];
                                                                                                          } else {
                                                                                                            vErrors.push(err94);
                                                                                                          }
                                                                                                          errors++;
                                                                                                          validate20.errors = vErrors;
                                                                                                          return false;
                                                                                                        }
                                                                                                        var valid6 = _errs328 === errors;
                                                                                                        if (valid6) {
                                                                                                          if (props1 !== true && props35 !== void 0) {
                                                                                                            if (props35 === true) {
                                                                                                              props1 = true;
                                                                                                            } else {
                                                                                                              props1 = props1 || {};
                                                                                                              Object.assign(props1, props35);
                                                                                                            }
                                                                                                          }
                                                                                                          const _errs336 = errors;
                                                                                                          const _errs337 = errors;
                                                                                                          let valid120 = true;
                                                                                                          const _errs338 = errors;
                                                                                                          if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                            if (data24.type !== void 0) {
                                                                                                              if ("neopixel" !== data24.type) {
                                                                                                                const err95 = {};
                                                                                                                if (vErrors === null) {
                                                                                                                  vErrors = [err95];
                                                                                                                } else {
                                                                                                                  vErrors.push(err95);
                                                                                                                }
                                                                                                                errors++;
                                                                                                              }
                                                                                                            }
                                                                                                          }
                                                                                                          var _valid36 = _errs338 === errors;
                                                                                                          errors = _errs337;
                                                                                                          if (vErrors !== null) {
                                                                                                            if (_errs337) {
                                                                                                              vErrors.length = _errs337;
                                                                                                            } else {
                                                                                                              vErrors = null;
                                                                                                            }
                                                                                                          }
                                                                                                          if (_valid36) {
                                                                                                            const _errs340 = errors;
                                                                                                            if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                              if (data24.properties !== void 0) {
                                                                                                                let data105 = data24.properties;
                                                                                                                const _errs341 = errors;
                                                                                                                if (errors === _errs341) {
                                                                                                                  if (data105 && typeof data105 == "object" && !Array.isArray(data105)) {
                                                                                                                    for (const key39 in data105) {
                                                                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/35/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key39 }, message: "must NOT have additional properties" }];
                                                                                                                      return false;
                                                                                                                      break;
                                                                                                                    }
                                                                                                                  } else {
                                                                                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/35/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                    return false;
                                                                                                                  }
                                                                                                                }
                                                                                                              }
                                                                                                            }
                                                                                                            var _valid36 = _errs340 === errors;
                                                                                                            valid120 = _valid36;
                                                                                                            if (valid120) {
                                                                                                              var props36 = {};
                                                                                                              props36.properties = true;
                                                                                                              props36.type = true;
                                                                                                            }
                                                                                                          }
                                                                                                          if (!valid120) {
                                                                                                            const err96 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/35/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                            if (vErrors === null) {
                                                                                                              vErrors = [err96];
                                                                                                            } else {
                                                                                                              vErrors.push(err96);
                                                                                                            }
                                                                                                            errors++;
                                                                                                            validate20.errors = vErrors;
                                                                                                            return false;
                                                                                                          }
                                                                                                          var valid6 = _errs336 === errors;
                                                                                                          if (valid6) {
                                                                                                            if (props1 !== true && props36 !== void 0) {
                                                                                                              if (props36 === true) {
                                                                                                                props1 = true;
                                                                                                              } else {
                                                                                                                props1 = props1 || {};
                                                                                                                Object.assign(props1, props36);
                                                                                                              }
                                                                                                            }
                                                                                                            const _errs344 = errors;
                                                                                                            const _errs345 = errors;
                                                                                                            let valid123 = true;
                                                                                                            const _errs346 = errors;
                                                                                                            if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                              if (data24.type !== void 0) {
                                                                                                                if ("led-ring" !== data24.type) {
                                                                                                                  const err97 = {};
                                                                                                                  if (vErrors === null) {
                                                                                                                    vErrors = [err97];
                                                                                                                  } else {
                                                                                                                    vErrors.push(err97);
                                                                                                                  }
                                                                                                                  errors++;
                                                                                                                }
                                                                                                              }
                                                                                                            }
                                                                                                            var _valid37 = _errs346 === errors;
                                                                                                            errors = _errs345;
                                                                                                            if (vErrors !== null) {
                                                                                                              if (_errs345) {
                                                                                                                vErrors.length = _errs345;
                                                                                                              } else {
                                                                                                                vErrors = null;
                                                                                                              }
                                                                                                            }
                                                                                                            if (_valid37) {
                                                                                                              const _errs348 = errors;
                                                                                                              if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                if (data24.properties !== void 0) {
                                                                                                                  let data107 = data24.properties;
                                                                                                                  const _errs349 = errors;
                                                                                                                  if (errors === _errs349) {
                                                                                                                    if (data107 && typeof data107 == "object" && !Array.isArray(data107)) {
                                                                                                                      for (const key40 in data107) {
                                                                                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/36/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key40 }, message: "must NOT have additional properties" }];
                                                                                                                        return false;
                                                                                                                        break;
                                                                                                                      }
                                                                                                                    } else {
                                                                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/36/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                      return false;
                                                                                                                    }
                                                                                                                  }
                                                                                                                }
                                                                                                              }
                                                                                                              var _valid37 = _errs348 === errors;
                                                                                                              valid123 = _valid37;
                                                                                                              if (valid123) {
                                                                                                                var props37 = {};
                                                                                                                props37.properties = true;
                                                                                                                props37.type = true;
                                                                                                              }
                                                                                                            }
                                                                                                            if (!valid123) {
                                                                                                              const err98 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/36/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                              if (vErrors === null) {
                                                                                                                vErrors = [err98];
                                                                                                              } else {
                                                                                                                vErrors.push(err98);
                                                                                                              }
                                                                                                              errors++;
                                                                                                              validate20.errors = vErrors;
                                                                                                              return false;
                                                                                                            }
                                                                                                            var valid6 = _errs344 === errors;
                                                                                                            if (valid6) {
                                                                                                              if (props1 !== true && props37 !== void 0) {
                                                                                                                if (props37 === true) {
                                                                                                                  props1 = true;
                                                                                                                } else {
                                                                                                                  props1 = props1 || {};
                                                                                                                  Object.assign(props1, props37);
                                                                                                                }
                                                                                                              }
                                                                                                              const _errs352 = errors;
                                                                                                              const _errs353 = errors;
                                                                                                              let valid126 = true;
                                                                                                              const _errs354 = errors;
                                                                                                              if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                if (data24.type !== void 0) {
                                                                                                                  if ("led-strip" !== data24.type) {
                                                                                                                    const err99 = {};
                                                                                                                    if (vErrors === null) {
                                                                                                                      vErrors = [err99];
                                                                                                                    } else {
                                                                                                                      vErrors.push(err99);
                                                                                                                    }
                                                                                                                    errors++;
                                                                                                                  }
                                                                                                                }
                                                                                                              }
                                                                                                              var _valid38 = _errs354 === errors;
                                                                                                              errors = _errs353;
                                                                                                              if (vErrors !== null) {
                                                                                                                if (_errs353) {
                                                                                                                  vErrors.length = _errs353;
                                                                                                                } else {
                                                                                                                  vErrors = null;
                                                                                                                }
                                                                                                              }
                                                                                                              if (_valid38) {
                                                                                                                const _errs356 = errors;
                                                                                                                if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                  if (data24.properties !== void 0) {
                                                                                                                    let data109 = data24.properties;
                                                                                                                    const _errs357 = errors;
                                                                                                                    if (errors === _errs357) {
                                                                                                                      if (data109 && typeof data109 == "object" && !Array.isArray(data109)) {
                                                                                                                        for (const key41 in data109) {
                                                                                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/37/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key41 }, message: "must NOT have additional properties" }];
                                                                                                                          return false;
                                                                                                                          break;
                                                                                                                        }
                                                                                                                      } else {
                                                                                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/37/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                        return false;
                                                                                                                      }
                                                                                                                    }
                                                                                                                  }
                                                                                                                }
                                                                                                                var _valid38 = _errs356 === errors;
                                                                                                                valid126 = _valid38;
                                                                                                                if (valid126) {
                                                                                                                  var props38 = {};
                                                                                                                  props38.properties = true;
                                                                                                                  props38.type = true;
                                                                                                                }
                                                                                                              }
                                                                                                              if (!valid126) {
                                                                                                                const err100 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/37/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                if (vErrors === null) {
                                                                                                                  vErrors = [err100];
                                                                                                                } else {
                                                                                                                  vErrors.push(err100);
                                                                                                                }
                                                                                                                errors++;
                                                                                                                validate20.errors = vErrors;
                                                                                                                return false;
                                                                                                              }
                                                                                                              var valid6 = _errs352 === errors;
                                                                                                              if (valid6) {
                                                                                                                if (props1 !== true && props38 !== void 0) {
                                                                                                                  if (props38 === true) {
                                                                                                                    props1 = true;
                                                                                                                  } else {
                                                                                                                    props1 = props1 || {};
                                                                                                                    Object.assign(props1, props38);
                                                                                                                  }
                                                                                                                }
                                                                                                                const _errs360 = errors;
                                                                                                                const _errs361 = errors;
                                                                                                                let valid129 = true;
                                                                                                                const _errs362 = errors;
                                                                                                                if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                  if (data24.type !== void 0) {
                                                                                                                    if ("led-matrix" !== data24.type) {
                                                                                                                      const err101 = {};
                                                                                                                      if (vErrors === null) {
                                                                                                                        vErrors = [err101];
                                                                                                                      } else {
                                                                                                                        vErrors.push(err101);
                                                                                                                      }
                                                                                                                      errors++;
                                                                                                                    }
                                                                                                                  }
                                                                                                                }
                                                                                                                var _valid39 = _errs362 === errors;
                                                                                                                errors = _errs361;
                                                                                                                if (vErrors !== null) {
                                                                                                                  if (_errs361) {
                                                                                                                    vErrors.length = _errs361;
                                                                                                                  } else {
                                                                                                                    vErrors = null;
                                                                                                                  }
                                                                                                                }
                                                                                                                if (_valid39) {
                                                                                                                  const _errs364 = errors;
                                                                                                                  if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                    if (data24.properties !== void 0) {
                                                                                                                      let data111 = data24.properties;
                                                                                                                      const _errs365 = errors;
                                                                                                                      if (errors === _errs365) {
                                                                                                                        if (data111 && typeof data111 == "object" && !Array.isArray(data111)) {
                                                                                                                          for (const key42 in data111) {
                                                                                                                            validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/38/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key42 }, message: "must NOT have additional properties" }];
                                                                                                                            return false;
                                                                                                                            break;
                                                                                                                          }
                                                                                                                        } else {
                                                                                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/38/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                          return false;
                                                                                                                        }
                                                                                                                      }
                                                                                                                    }
                                                                                                                  }
                                                                                                                  var _valid39 = _errs364 === errors;
                                                                                                                  valid129 = _valid39;
                                                                                                                  if (valid129) {
                                                                                                                    var props39 = {};
                                                                                                                    props39.properties = true;
                                                                                                                    props39.type = true;
                                                                                                                  }
                                                                                                                }
                                                                                                                if (!valid129) {
                                                                                                                  const err102 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/38/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                  if (vErrors === null) {
                                                                                                                    vErrors = [err102];
                                                                                                                  } else {
                                                                                                                    vErrors.push(err102);
                                                                                                                  }
                                                                                                                  errors++;
                                                                                                                  validate20.errors = vErrors;
                                                                                                                  return false;
                                                                                                                }
                                                                                                                var valid6 = _errs360 === errors;
                                                                                                                if (valid6) {
                                                                                                                  if (props1 !== true && props39 !== void 0) {
                                                                                                                    if (props39 === true) {
                                                                                                                      props1 = true;
                                                                                                                    } else {
                                                                                                                      props1 = props1 || {};
                                                                                                                      Object.assign(props1, props39);
                                                                                                                    }
                                                                                                                  }
                                                                                                                  const _errs368 = errors;
                                                                                                                  const _errs369 = errors;
                                                                                                                  let valid132 = true;
                                                                                                                  const _errs370 = errors;
                                                                                                                  if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                    if (data24.type !== void 0) {
                                                                                                                      if ("neopixel-meter" !== data24.type) {
                                                                                                                        const err103 = {};
                                                                                                                        if (vErrors === null) {
                                                                                                                          vErrors = [err103];
                                                                                                                        } else {
                                                                                                                          vErrors.push(err103);
                                                                                                                        }
                                                                                                                        errors++;
                                                                                                                      }
                                                                                                                    }
                                                                                                                  }
                                                                                                                  var _valid40 = _errs370 === errors;
                                                                                                                  errors = _errs369;
                                                                                                                  if (vErrors !== null) {
                                                                                                                    if (_errs369) {
                                                                                                                      vErrors.length = _errs369;
                                                                                                                    } else {
                                                                                                                      vErrors = null;
                                                                                                                    }
                                                                                                                  }
                                                                                                                  if (_valid40) {
                                                                                                                    const _errs372 = errors;
                                                                                                                    if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                      if (data24.properties !== void 0) {
                                                                                                                        let data113 = data24.properties;
                                                                                                                        const _errs373 = errors;
                                                                                                                        if (errors === _errs373) {
                                                                                                                          if (data113 && typeof data113 == "object" && !Array.isArray(data113)) {
                                                                                                                            for (const key43 in data113) {
                                                                                                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/39/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key43 }, message: "must NOT have additional properties" }];
                                                                                                                              return false;
                                                                                                                              break;
                                                                                                                            }
                                                                                                                          } else {
                                                                                                                            validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/39/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                            return false;
                                                                                                                          }
                                                                                                                        }
                                                                                                                      }
                                                                                                                    }
                                                                                                                    var _valid40 = _errs372 === errors;
                                                                                                                    valid132 = _valid40;
                                                                                                                    if (valid132) {
                                                                                                                      var props40 = {};
                                                                                                                      props40.properties = true;
                                                                                                                      props40.type = true;
                                                                                                                    }
                                                                                                                  }
                                                                                                                  if (!valid132) {
                                                                                                                    const err104 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/39/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                    if (vErrors === null) {
                                                                                                                      vErrors = [err104];
                                                                                                                    } else {
                                                                                                                      vErrors.push(err104);
                                                                                                                    }
                                                                                                                    errors++;
                                                                                                                    validate20.errors = vErrors;
                                                                                                                    return false;
                                                                                                                  }
                                                                                                                  var valid6 = _errs368 === errors;
                                                                                                                  if (valid6) {
                                                                                                                    if (props1 !== true && props40 !== void 0) {
                                                                                                                      if (props40 === true) {
                                                                                                                        props1 = true;
                                                                                                                      } else {
                                                                                                                        props1 = props1 || {};
                                                                                                                        Object.assign(props1, props40);
                                                                                                                      }
                                                                                                                    }
                                                                                                                    const _errs376 = errors;
                                                                                                                    const _errs377 = errors;
                                                                                                                    let valid135 = true;
                                                                                                                    const _errs378 = errors;
                                                                                                                    if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                      if (data24.type !== void 0) {
                                                                                                                        if ("nlsf595" !== data24.type) {
                                                                                                                          const err105 = {};
                                                                                                                          if (vErrors === null) {
                                                                                                                            vErrors = [err105];
                                                                                                                          } else {
                                                                                                                            vErrors.push(err105);
                                                                                                                          }
                                                                                                                          errors++;
                                                                                                                        }
                                                                                                                      }
                                                                                                                    }
                                                                                                                    var _valid41 = _errs378 === errors;
                                                                                                                    errors = _errs377;
                                                                                                                    if (vErrors !== null) {
                                                                                                                      if (_errs377) {
                                                                                                                        vErrors.length = _errs377;
                                                                                                                      } else {
                                                                                                                        vErrors = null;
                                                                                                                      }
                                                                                                                    }
                                                                                                                    if (_valid41) {
                                                                                                                      const _errs380 = errors;
                                                                                                                      if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                        if (data24.properties !== void 0) {
                                                                                                                          let data115 = data24.properties;
                                                                                                                          const _errs381 = errors;
                                                                                                                          if (errors === _errs381) {
                                                                                                                            if (data115 && typeof data115 == "object" && !Array.isArray(data115)) {
                                                                                                                              for (const key44 in data115) {
                                                                                                                                validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/40/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key44 }, message: "must NOT have additional properties" }];
                                                                                                                                return false;
                                                                                                                                break;
                                                                                                                              }
                                                                                                                            } else {
                                                                                                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/40/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                              return false;
                                                                                                                            }
                                                                                                                          }
                                                                                                                        }
                                                                                                                      }
                                                                                                                      var _valid41 = _errs380 === errors;
                                                                                                                      valid135 = _valid41;
                                                                                                                      if (valid135) {
                                                                                                                        var props41 = {};
                                                                                                                        props41.properties = true;
                                                                                                                        props41.type = true;
                                                                                                                      }
                                                                                                                    }
                                                                                                                    if (!valid135) {
                                                                                                                      const err106 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/40/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                      if (vErrors === null) {
                                                                                                                        vErrors = [err106];
                                                                                                                      } else {
                                                                                                                        vErrors.push(err106);
                                                                                                                      }
                                                                                                                      errors++;
                                                                                                                      validate20.errors = vErrors;
                                                                                                                      return false;
                                                                                                                    }
                                                                                                                    var valid6 = _errs376 === errors;
                                                                                                                    if (valid6) {
                                                                                                                      if (props1 !== true && props41 !== void 0) {
                                                                                                                        if (props41 === true) {
                                                                                                                          props1 = true;
                                                                                                                        } else {
                                                                                                                          props1 = props1 || {};
                                                                                                                          Object.assign(props1, props41);
                                                                                                                        }
                                                                                                                      }
                                                                                                                      const _errs384 = errors;
                                                                                                                      const _errs385 = errors;
                                                                                                                      let valid138 = true;
                                                                                                                      const _errs386 = errors;
                                                                                                                      if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                        if (data24.type !== void 0) {
                                                                                                                          if ("lcd1602" !== data24.type) {
                                                                                                                            const err107 = {};
                                                                                                                            if (vErrors === null) {
                                                                                                                              vErrors = [err107];
                                                                                                                            } else {
                                                                                                                              vErrors.push(err107);
                                                                                                                            }
                                                                                                                            errors++;
                                                                                                                          }
                                                                                                                        }
                                                                                                                      }
                                                                                                                      var _valid42 = _errs386 === errors;
                                                                                                                      errors = _errs385;
                                                                                                                      if (vErrors !== null) {
                                                                                                                        if (_errs385) {
                                                                                                                          vErrors.length = _errs385;
                                                                                                                        } else {
                                                                                                                          vErrors = null;
                                                                                                                        }
                                                                                                                      }
                                                                                                                      if (_valid42) {
                                                                                                                        const _errs388 = errors;
                                                                                                                        if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                          if (data24.properties !== void 0) {
                                                                                                                            let data117 = data24.properties;
                                                                                                                            const _errs389 = errors;
                                                                                                                            if (errors === _errs389) {
                                                                                                                              if (data117 && typeof data117 == "object" && !Array.isArray(data117)) {
                                                                                                                                for (const key45 in data117) {
                                                                                                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/41/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key45 }, message: "must NOT have additional properties" }];
                                                                                                                                  return false;
                                                                                                                                  break;
                                                                                                                                }
                                                                                                                              } else {
                                                                                                                                validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/41/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                return false;
                                                                                                                              }
                                                                                                                            }
                                                                                                                          }
                                                                                                                        }
                                                                                                                        var _valid42 = _errs388 === errors;
                                                                                                                        valid138 = _valid42;
                                                                                                                        if (valid138) {
                                                                                                                          var props42 = {};
                                                                                                                          props42.properties = true;
                                                                                                                          props42.type = true;
                                                                                                                        }
                                                                                                                      }
                                                                                                                      if (!valid138) {
                                                                                                                        const err108 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/41/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                        if (vErrors === null) {
                                                                                                                          vErrors = [err108];
                                                                                                                        } else {
                                                                                                                          vErrors.push(err108);
                                                                                                                        }
                                                                                                                        errors++;
                                                                                                                        validate20.errors = vErrors;
                                                                                                                        return false;
                                                                                                                      }
                                                                                                                      var valid6 = _errs384 === errors;
                                                                                                                      if (valid6) {
                                                                                                                        if (props1 !== true && props42 !== void 0) {
                                                                                                                          if (props42 === true) {
                                                                                                                            props1 = true;
                                                                                                                          } else {
                                                                                                                            props1 = props1 || {};
                                                                                                                            Object.assign(props1, props42);
                                                                                                                          }
                                                                                                                        }
                                                                                                                        const _errs392 = errors;
                                                                                                                        const _errs393 = errors;
                                                                                                                        let valid141 = true;
                                                                                                                        const _errs394 = errors;
                                                                                                                        if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                          if (data24.type !== void 0) {
                                                                                                                            if ("lcd2004" !== data24.type) {
                                                                                                                              const err109 = {};
                                                                                                                              if (vErrors === null) {
                                                                                                                                vErrors = [err109];
                                                                                                                              } else {
                                                                                                                                vErrors.push(err109);
                                                                                                                              }
                                                                                                                              errors++;
                                                                                                                            }
                                                                                                                          }
                                                                                                                        }
                                                                                                                        var _valid43 = _errs394 === errors;
                                                                                                                        errors = _errs393;
                                                                                                                        if (vErrors !== null) {
                                                                                                                          if (_errs393) {
                                                                                                                            vErrors.length = _errs393;
                                                                                                                          } else {
                                                                                                                            vErrors = null;
                                                                                                                          }
                                                                                                                        }
                                                                                                                        if (_valid43) {
                                                                                                                          const _errs396 = errors;
                                                                                                                          if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                            if (data24.properties !== void 0) {
                                                                                                                              let data119 = data24.properties;
                                                                                                                              const _errs397 = errors;
                                                                                                                              if (errors === _errs397) {
                                                                                                                                if (data119 && typeof data119 == "object" && !Array.isArray(data119)) {
                                                                                                                                  for (const key46 in data119) {
                                                                                                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/42/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key46 }, message: "must NOT have additional properties" }];
                                                                                                                                    return false;
                                                                                                                                    break;
                                                                                                                                  }
                                                                                                                                } else {
                                                                                                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/42/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                  return false;
                                                                                                                                }
                                                                                                                              }
                                                                                                                            }
                                                                                                                          }
                                                                                                                          var _valid43 = _errs396 === errors;
                                                                                                                          valid141 = _valid43;
                                                                                                                          if (valid141) {
                                                                                                                            var props43 = {};
                                                                                                                            props43.properties = true;
                                                                                                                            props43.type = true;
                                                                                                                          }
                                                                                                                        }
                                                                                                                        if (!valid141) {
                                                                                                                          const err110 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/42/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                          if (vErrors === null) {
                                                                                                                            vErrors = [err110];
                                                                                                                          } else {
                                                                                                                            vErrors.push(err110);
                                                                                                                          }
                                                                                                                          errors++;
                                                                                                                          validate20.errors = vErrors;
                                                                                                                          return false;
                                                                                                                        }
                                                                                                                        var valid6 = _errs392 === errors;
                                                                                                                        if (valid6) {
                                                                                                                          if (props1 !== true && props43 !== void 0) {
                                                                                                                            if (props43 === true) {
                                                                                                                              props1 = true;
                                                                                                                            } else {
                                                                                                                              props1 = props1 || {};
                                                                                                                              Object.assign(props1, props43);
                                                                                                                            }
                                                                                                                          }
                                                                                                                          const _errs400 = errors;
                                                                                                                          const _errs401 = errors;
                                                                                                                          let valid144 = true;
                                                                                                                          const _errs402 = errors;
                                                                                                                          if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                            if (data24.type !== void 0) {
                                                                                                                              if ("lcd-i2c" !== data24.type) {
                                                                                                                                const err111 = {};
                                                                                                                                if (vErrors === null) {
                                                                                                                                  vErrors = [err111];
                                                                                                                                } else {
                                                                                                                                  vErrors.push(err111);
                                                                                                                                }
                                                                                                                                errors++;
                                                                                                                              }
                                                                                                                            }
                                                                                                                          }
                                                                                                                          var _valid44 = _errs402 === errors;
                                                                                                                          errors = _errs401;
                                                                                                                          if (vErrors !== null) {
                                                                                                                            if (_errs401) {
                                                                                                                              vErrors.length = _errs401;
                                                                                                                            } else {
                                                                                                                              vErrors = null;
                                                                                                                            }
                                                                                                                          }
                                                                                                                          if (_valid44) {
                                                                                                                            const _errs404 = errors;
                                                                                                                            if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                              if (data24.properties !== void 0) {
                                                                                                                                let data121 = data24.properties;
                                                                                                                                const _errs405 = errors;
                                                                                                                                if (errors === _errs405) {
                                                                                                                                  if (data121 && typeof data121 == "object" && !Array.isArray(data121)) {
                                                                                                                                    for (const key47 in data121) {
                                                                                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/43/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key47 }, message: "must NOT have additional properties" }];
                                                                                                                                      return false;
                                                                                                                                      break;
                                                                                                                                    }
                                                                                                                                  } else {
                                                                                                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/43/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                    return false;
                                                                                                                                  }
                                                                                                                                }
                                                                                                                              }
                                                                                                                            }
                                                                                                                            var _valid44 = _errs404 === errors;
                                                                                                                            valid144 = _valid44;
                                                                                                                            if (valid144) {
                                                                                                                              var props44 = {};
                                                                                                                              props44.properties = true;
                                                                                                                              props44.type = true;
                                                                                                                            }
                                                                                                                          }
                                                                                                                          if (!valid144) {
                                                                                                                            const err112 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/43/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                            if (vErrors === null) {
                                                                                                                              vErrors = [err112];
                                                                                                                            } else {
                                                                                                                              vErrors.push(err112);
                                                                                                                            }
                                                                                                                            errors++;
                                                                                                                            validate20.errors = vErrors;
                                                                                                                            return false;
                                                                                                                          }
                                                                                                                          var valid6 = _errs400 === errors;
                                                                                                                          if (valid6) {
                                                                                                                            if (props1 !== true && props44 !== void 0) {
                                                                                                                              if (props44 === true) {
                                                                                                                                props1 = true;
                                                                                                                              } else {
                                                                                                                                props1 = props1 || {};
                                                                                                                                Object.assign(props1, props44);
                                                                                                                              }
                                                                                                                            }
                                                                                                                            const _errs408 = errors;
                                                                                                                            const _errs409 = errors;
                                                                                                                            let valid147 = true;
                                                                                                                            const _errs410 = errors;
                                                                                                                            if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                              if (data24.type !== void 0) {
                                                                                                                                if ("oled" !== data24.type) {
                                                                                                                                  const err113 = {};
                                                                                                                                  if (vErrors === null) {
                                                                                                                                    vErrors = [err113];
                                                                                                                                  } else {
                                                                                                                                    vErrors.push(err113);
                                                                                                                                  }
                                                                                                                                  errors++;
                                                                                                                                }
                                                                                                                              }
                                                                                                                            }
                                                                                                                            var _valid45 = _errs410 === errors;
                                                                                                                            errors = _errs409;
                                                                                                                            if (vErrors !== null) {
                                                                                                                              if (_errs409) {
                                                                                                                                vErrors.length = _errs409;
                                                                                                                              } else {
                                                                                                                                vErrors = null;
                                                                                                                              }
                                                                                                                            }
                                                                                                                            if (_valid45) {
                                                                                                                              const _errs412 = errors;
                                                                                                                              if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                if (data24.properties !== void 0) {
                                                                                                                                  let data123 = data24.properties;
                                                                                                                                  const _errs413 = errors;
                                                                                                                                  if (errors === _errs413) {
                                                                                                                                    if (data123 && typeof data123 == "object" && !Array.isArray(data123)) {
                                                                                                                                      for (const key48 in data123) {
                                                                                                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/44/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key48 }, message: "must NOT have additional properties" }];
                                                                                                                                        return false;
                                                                                                                                        break;
                                                                                                                                      }
                                                                                                                                    } else {
                                                                                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/44/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                      return false;
                                                                                                                                    }
                                                                                                                                  }
                                                                                                                                }
                                                                                                                              }
                                                                                                                              var _valid45 = _errs412 === errors;
                                                                                                                              valid147 = _valid45;
                                                                                                                              if (valid147) {
                                                                                                                                var props45 = {};
                                                                                                                                props45.properties = true;
                                                                                                                                props45.type = true;
                                                                                                                              }
                                                                                                                            }
                                                                                                                            if (!valid147) {
                                                                                                                              const err114 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/44/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                              if (vErrors === null) {
                                                                                                                                vErrors = [err114];
                                                                                                                              } else {
                                                                                                                                vErrors.push(err114);
                                                                                                                              }
                                                                                                                              errors++;
                                                                                                                              validate20.errors = vErrors;
                                                                                                                              return false;
                                                                                                                            }
                                                                                                                            var valid6 = _errs408 === errors;
                                                                                                                            if (valid6) {
                                                                                                                              if (props1 !== true && props45 !== void 0) {
                                                                                                                                if (props45 === true) {
                                                                                                                                  props1 = true;
                                                                                                                                } else {
                                                                                                                                  props1 = props1 || {};
                                                                                                                                  Object.assign(props1, props45);
                                                                                                                                }
                                                                                                                              }
                                                                                                                              const _errs416 = errors;
                                                                                                                              const _errs417 = errors;
                                                                                                                              let valid150 = true;
                                                                                                                              const _errs418 = errors;
                                                                                                                              if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                if (data24.type !== void 0) {
                                                                                                                                  if ("sh1107" !== data24.type) {
                                                                                                                                    const err115 = {};
                                                                                                                                    if (vErrors === null) {
                                                                                                                                      vErrors = [err115];
                                                                                                                                    } else {
                                                                                                                                      vErrors.push(err115);
                                                                                                                                    }
                                                                                                                                    errors++;
                                                                                                                                  }
                                                                                                                                }
                                                                                                                              }
                                                                                                                              var _valid46 = _errs418 === errors;
                                                                                                                              errors = _errs417;
                                                                                                                              if (vErrors !== null) {
                                                                                                                                if (_errs417) {
                                                                                                                                  vErrors.length = _errs417;
                                                                                                                                } else {
                                                                                                                                  vErrors = null;
                                                                                                                                }
                                                                                                                              }
                                                                                                                              if (_valid46) {
                                                                                                                                const _errs420 = errors;
                                                                                                                                if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                  if (data24.properties !== void 0) {
                                                                                                                                    let data125 = data24.properties;
                                                                                                                                    const _errs421 = errors;
                                                                                                                                    if (errors === _errs421) {
                                                                                                                                      if (data125 && typeof data125 == "object" && !Array.isArray(data125)) {
                                                                                                                                        for (const key49 in data125) {
                                                                                                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/45/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key49 }, message: "must NOT have additional properties" }];
                                                                                                                                          return false;
                                                                                                                                          break;
                                                                                                                                        }
                                                                                                                                      } else {
                                                                                                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/45/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                        return false;
                                                                                                                                      }
                                                                                                                                    }
                                                                                                                                  }
                                                                                                                                }
                                                                                                                                var _valid46 = _errs420 === errors;
                                                                                                                                valid150 = _valid46;
                                                                                                                                if (valid150) {
                                                                                                                                  var props46 = {};
                                                                                                                                  props46.properties = true;
                                                                                                                                  props46.type = true;
                                                                                                                                }
                                                                                                                              }
                                                                                                                              if (!valid150) {
                                                                                                                                const err116 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/45/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                if (vErrors === null) {
                                                                                                                                  vErrors = [err116];
                                                                                                                                } else {
                                                                                                                                  vErrors.push(err116);
                                                                                                                                }
                                                                                                                                errors++;
                                                                                                                                validate20.errors = vErrors;
                                                                                                                                return false;
                                                                                                                              }
                                                                                                                              var valid6 = _errs416 === errors;
                                                                                                                              if (valid6) {
                                                                                                                                if (props1 !== true && props46 !== void 0) {
                                                                                                                                  if (props46 === true) {
                                                                                                                                    props1 = true;
                                                                                                                                  } else {
                                                                                                                                    props1 = props1 || {};
                                                                                                                                    Object.assign(props1, props46);
                                                                                                                                  }
                                                                                                                                }
                                                                                                                                const _errs424 = errors;
                                                                                                                                const _errs425 = errors;
                                                                                                                                let valid153 = true;
                                                                                                                                const _errs426 = errors;
                                                                                                                                if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                  if (data24.type !== void 0) {
                                                                                                                                    if ("nokia5110" !== data24.type) {
                                                                                                                                      const err117 = {};
                                                                                                                                      if (vErrors === null) {
                                                                                                                                        vErrors = [err117];
                                                                                                                                      } else {
                                                                                                                                        vErrors.push(err117);
                                                                                                                                      }
                                                                                                                                      errors++;
                                                                                                                                    }
                                                                                                                                  }
                                                                                                                                }
                                                                                                                                var _valid47 = _errs426 === errors;
                                                                                                                                errors = _errs425;
                                                                                                                                if (vErrors !== null) {
                                                                                                                                  if (_errs425) {
                                                                                                                                    vErrors.length = _errs425;
                                                                                                                                  } else {
                                                                                                                                    vErrors = null;
                                                                                                                                  }
                                                                                                                                }
                                                                                                                                if (_valid47) {
                                                                                                                                  const _errs428 = errors;
                                                                                                                                  if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                    if (data24.properties !== void 0) {
                                                                                                                                      let data127 = data24.properties;
                                                                                                                                      const _errs429 = errors;
                                                                                                                                      if (errors === _errs429) {
                                                                                                                                        if (data127 && typeof data127 == "object" && !Array.isArray(data127)) {
                                                                                                                                          for (const key50 in data127) {
                                                                                                                                            validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/46/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key50 }, message: "must NOT have additional properties" }];
                                                                                                                                            return false;
                                                                                                                                            break;
                                                                                                                                          }
                                                                                                                                        } else {
                                                                                                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/46/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                          return false;
                                                                                                                                        }
                                                                                                                                      }
                                                                                                                                    }
                                                                                                                                  }
                                                                                                                                  var _valid47 = _errs428 === errors;
                                                                                                                                  valid153 = _valid47;
                                                                                                                                  if (valid153) {
                                                                                                                                    var props47 = {};
                                                                                                                                    props47.properties = true;
                                                                                                                                    props47.type = true;
                                                                                                                                  }
                                                                                                                                }
                                                                                                                                if (!valid153) {
                                                                                                                                  const err118 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/46/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                  if (vErrors === null) {
                                                                                                                                    vErrors = [err118];
                                                                                                                                  } else {
                                                                                                                                    vErrors.push(err118);
                                                                                                                                  }
                                                                                                                                  errors++;
                                                                                                                                  validate20.errors = vErrors;
                                                                                                                                  return false;
                                                                                                                                }
                                                                                                                                var valid6 = _errs424 === errors;
                                                                                                                                if (valid6) {
                                                                                                                                  if (props1 !== true && props47 !== void 0) {
                                                                                                                                    if (props47 === true) {
                                                                                                                                      props1 = true;
                                                                                                                                    } else {
                                                                                                                                      props1 = props1 || {};
                                                                                                                                      Object.assign(props1, props47);
                                                                                                                                    }
                                                                                                                                  }
                                                                                                                                  const _errs432 = errors;
                                                                                                                                  const _errs433 = errors;
                                                                                                                                  let valid156 = true;
                                                                                                                                  const _errs434 = errors;
                                                                                                                                  if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                    if (data24.type !== void 0) {
                                                                                                                                      if ("tft" !== data24.type) {
                                                                                                                                        const err119 = {};
                                                                                                                                        if (vErrors === null) {
                                                                                                                                          vErrors = [err119];
                                                                                                                                        } else {
                                                                                                                                          vErrors.push(err119);
                                                                                                                                        }
                                                                                                                                        errors++;
                                                                                                                                      }
                                                                                                                                    }
                                                                                                                                  }
                                                                                                                                  var _valid48 = _errs434 === errors;
                                                                                                                                  errors = _errs433;
                                                                                                                                  if (vErrors !== null) {
                                                                                                                                    if (_errs433) {
                                                                                                                                      vErrors.length = _errs433;
                                                                                                                                    } else {
                                                                                                                                      vErrors = null;
                                                                                                                                    }
                                                                                                                                  }
                                                                                                                                  if (_valid48) {
                                                                                                                                    const _errs436 = errors;
                                                                                                                                    if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                      if (data24.properties !== void 0) {
                                                                                                                                        let data129 = data24.properties;
                                                                                                                                        const _errs437 = errors;
                                                                                                                                        if (errors === _errs437) {
                                                                                                                                          if (data129 && typeof data129 == "object" && !Array.isArray(data129)) {
                                                                                                                                            for (const key51 in data129) {
                                                                                                                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/47/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key51 }, message: "must NOT have additional properties" }];
                                                                                                                                              return false;
                                                                                                                                              break;
                                                                                                                                            }
                                                                                                                                          } else {
                                                                                                                                            validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/47/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                            return false;
                                                                                                                                          }
                                                                                                                                        }
                                                                                                                                      }
                                                                                                                                    }
                                                                                                                                    var _valid48 = _errs436 === errors;
                                                                                                                                    valid156 = _valid48;
                                                                                                                                    if (valid156) {
                                                                                                                                      var props48 = {};
                                                                                                                                      props48.properties = true;
                                                                                                                                      props48.type = true;
                                                                                                                                    }
                                                                                                                                  }
                                                                                                                                  if (!valid156) {
                                                                                                                                    const err120 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/47/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                    if (vErrors === null) {
                                                                                                                                      vErrors = [err120];
                                                                                                                                    } else {
                                                                                                                                      vErrors.push(err120);
                                                                                                                                    }
                                                                                                                                    errors++;
                                                                                                                                    validate20.errors = vErrors;
                                                                                                                                    return false;
                                                                                                                                  }
                                                                                                                                  var valid6 = _errs432 === errors;
                                                                                                                                  if (valid6) {
                                                                                                                                    if (props1 !== true && props48 !== void 0) {
                                                                                                                                      if (props48 === true) {
                                                                                                                                        props1 = true;
                                                                                                                                      } else {
                                                                                                                                        props1 = props1 || {};
                                                                                                                                        Object.assign(props1, props48);
                                                                                                                                      }
                                                                                                                                    }
                                                                                                                                    const _errs440 = errors;
                                                                                                                                    const _errs441 = errors;
                                                                                                                                    let valid159 = true;
                                                                                                                                    const _errs442 = errors;
                                                                                                                                    if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                      if (data24.type !== void 0) {
                                                                                                                                        if ("tft-touch" !== data24.type) {
                                                                                                                                          const err121 = {};
                                                                                                                                          if (vErrors === null) {
                                                                                                                                            vErrors = [err121];
                                                                                                                                          } else {
                                                                                                                                            vErrors.push(err121);
                                                                                                                                          }
                                                                                                                                          errors++;
                                                                                                                                        }
                                                                                                                                      }
                                                                                                                                    }
                                                                                                                                    var _valid49 = _errs442 === errors;
                                                                                                                                    errors = _errs441;
                                                                                                                                    if (vErrors !== null) {
                                                                                                                                      if (_errs441) {
                                                                                                                                        vErrors.length = _errs441;
                                                                                                                                      } else {
                                                                                                                                        vErrors = null;
                                                                                                                                      }
                                                                                                                                    }
                                                                                                                                    if (_valid49) {
                                                                                                                                      const _errs444 = errors;
                                                                                                                                      if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                        if (data24.properties !== void 0) {
                                                                                                                                          let data131 = data24.properties;
                                                                                                                                          const _errs445 = errors;
                                                                                                                                          if (errors === _errs445) {
                                                                                                                                            if (data131 && typeof data131 == "object" && !Array.isArray(data131)) {
                                                                                                                                              for (const key52 in data131) {
                                                                                                                                                validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/48/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key52 }, message: "must NOT have additional properties" }];
                                                                                                                                                return false;
                                                                                                                                                break;
                                                                                                                                              }
                                                                                                                                            } else {
                                                                                                                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/48/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                              return false;
                                                                                                                                            }
                                                                                                                                          }
                                                                                                                                        }
                                                                                                                                      }
                                                                                                                                      var _valid49 = _errs444 === errors;
                                                                                                                                      valid159 = _valid49;
                                                                                                                                      if (valid159) {
                                                                                                                                        var props49 = {};
                                                                                                                                        props49.properties = true;
                                                                                                                                        props49.type = true;
                                                                                                                                      }
                                                                                                                                    }
                                                                                                                                    if (!valid159) {
                                                                                                                                      const err122 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/48/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                      if (vErrors === null) {
                                                                                                                                        vErrors = [err122];
                                                                                                                                      } else {
                                                                                                                                        vErrors.push(err122);
                                                                                                                                      }
                                                                                                                                      errors++;
                                                                                                                                      validate20.errors = vErrors;
                                                                                                                                      return false;
                                                                                                                                    }
                                                                                                                                    var valid6 = _errs440 === errors;
                                                                                                                                    if (valid6) {
                                                                                                                                      if (props1 !== true && props49 !== void 0) {
                                                                                                                                        if (props49 === true) {
                                                                                                                                          props1 = true;
                                                                                                                                        } else {
                                                                                                                                          props1 = props1 || {};
                                                                                                                                          Object.assign(props1, props49);
                                                                                                                                        }
                                                                                                                                      }
                                                                                                                                      const _errs448 = errors;
                                                                                                                                      const _errs449 = errors;
                                                                                                                                      let valid162 = true;
                                                                                                                                      const _errs450 = errors;
                                                                                                                                      if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                        if (data24.type !== void 0) {
                                                                                                                                          if ("epaper" !== data24.type) {
                                                                                                                                            const err123 = {};
                                                                                                                                            if (vErrors === null) {
                                                                                                                                              vErrors = [err123];
                                                                                                                                            } else {
                                                                                                                                              vErrors.push(err123);
                                                                                                                                            }
                                                                                                                                            errors++;
                                                                                                                                          }
                                                                                                                                        }
                                                                                                                                      }
                                                                                                                                      var _valid50 = _errs450 === errors;
                                                                                                                                      errors = _errs449;
                                                                                                                                      if (vErrors !== null) {
                                                                                                                                        if (_errs449) {
                                                                                                                                          vErrors.length = _errs449;
                                                                                                                                        } else {
                                                                                                                                          vErrors = null;
                                                                                                                                        }
                                                                                                                                      }
                                                                                                                                      if (_valid50) {
                                                                                                                                        const _errs452 = errors;
                                                                                                                                        if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                          if (data24.properties !== void 0) {
                                                                                                                                            let data133 = data24.properties;
                                                                                                                                            const _errs453 = errors;
                                                                                                                                            if (errors === _errs453) {
                                                                                                                                              if (data133 && typeof data133 == "object" && !Array.isArray(data133)) {
                                                                                                                                                for (const key53 in data133) {
                                                                                                                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/49/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key53 }, message: "must NOT have additional properties" }];
                                                                                                                                                  return false;
                                                                                                                                                  break;
                                                                                                                                                }
                                                                                                                                              } else {
                                                                                                                                                validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/49/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                                return false;
                                                                                                                                              }
                                                                                                                                            }
                                                                                                                                          }
                                                                                                                                        }
                                                                                                                                        var _valid50 = _errs452 === errors;
                                                                                                                                        valid162 = _valid50;
                                                                                                                                        if (valid162) {
                                                                                                                                          var props50 = {};
                                                                                                                                          props50.properties = true;
                                                                                                                                          props50.type = true;
                                                                                                                                        }
                                                                                                                                      }
                                                                                                                                      if (!valid162) {
                                                                                                                                        const err124 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/49/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                        if (vErrors === null) {
                                                                                                                                          vErrors = [err124];
                                                                                                                                        } else {
                                                                                                                                          vErrors.push(err124);
                                                                                                                                        }
                                                                                                                                        errors++;
                                                                                                                                        validate20.errors = vErrors;
                                                                                                                                        return false;
                                                                                                                                      }
                                                                                                                                      var valid6 = _errs448 === errors;
                                                                                                                                      if (valid6) {
                                                                                                                                        if (props1 !== true && props50 !== void 0) {
                                                                                                                                          if (props50 === true) {
                                                                                                                                            props1 = true;
                                                                                                                                          } else {
                                                                                                                                            props1 = props1 || {};
                                                                                                                                            Object.assign(props1, props50);
                                                                                                                                          }
                                                                                                                                        }
                                                                                                                                        const _errs456 = errors;
                                                                                                                                        const _errs457 = errors;
                                                                                                                                        let valid165 = true;
                                                                                                                                        const _errs458 = errors;
                                                                                                                                        if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                          if (data24.type !== void 0) {
                                                                                                                                            if ("max7219" !== data24.type) {
                                                                                                                                              const err125 = {};
                                                                                                                                              if (vErrors === null) {
                                                                                                                                                vErrors = [err125];
                                                                                                                                              } else {
                                                                                                                                                vErrors.push(err125);
                                                                                                                                              }
                                                                                                                                              errors++;
                                                                                                                                            }
                                                                                                                                          }
                                                                                                                                        }
                                                                                                                                        var _valid51 = _errs458 === errors;
                                                                                                                                        errors = _errs457;
                                                                                                                                        if (vErrors !== null) {
                                                                                                                                          if (_errs457) {
                                                                                                                                            vErrors.length = _errs457;
                                                                                                                                          } else {
                                                                                                                                            vErrors = null;
                                                                                                                                          }
                                                                                                                                        }
                                                                                                                                        if (_valid51) {
                                                                                                                                          const _errs460 = errors;
                                                                                                                                          if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                            if (data24.properties !== void 0) {
                                                                                                                                              let data135 = data24.properties;
                                                                                                                                              const _errs461 = errors;
                                                                                                                                              if (errors === _errs461) {
                                                                                                                                                if (data135 && typeof data135 == "object" && !Array.isArray(data135)) {
                                                                                                                                                  for (const key54 in data135) {
                                                                                                                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/50/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key54 }, message: "must NOT have additional properties" }];
                                                                                                                                                    return false;
                                                                                                                                                    break;
                                                                                                                                                  }
                                                                                                                                                } else {
                                                                                                                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/50/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                                  return false;
                                                                                                                                                }
                                                                                                                                              }
                                                                                                                                            }
                                                                                                                                          }
                                                                                                                                          var _valid51 = _errs460 === errors;
                                                                                                                                          valid165 = _valid51;
                                                                                                                                          if (valid165) {
                                                                                                                                            var props51 = {};
                                                                                                                                            props51.properties = true;
                                                                                                                                            props51.type = true;
                                                                                                                                          }
                                                                                                                                        }
                                                                                                                                        if (!valid165) {
                                                                                                                                          const err126 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/50/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                          if (vErrors === null) {
                                                                                                                                            vErrors = [err126];
                                                                                                                                          } else {
                                                                                                                                            vErrors.push(err126);
                                                                                                                                          }
                                                                                                                                          errors++;
                                                                                                                                          validate20.errors = vErrors;
                                                                                                                                          return false;
                                                                                                                                        }
                                                                                                                                        var valid6 = _errs456 === errors;
                                                                                                                                        if (valid6) {
                                                                                                                                          if (props1 !== true && props51 !== void 0) {
                                                                                                                                            if (props51 === true) {
                                                                                                                                              props1 = true;
                                                                                                                                            } else {
                                                                                                                                              props1 = props1 || {};
                                                                                                                                              Object.assign(props1, props51);
                                                                                                                                            }
                                                                                                                                          }
                                                                                                                                          const _errs464 = errors;
                                                                                                                                          const _errs465 = errors;
                                                                                                                                          let valid168 = true;
                                                                                                                                          const _errs466 = errors;
                                                                                                                                          if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                            if (data24.type !== void 0) {
                                                                                                                                              if ("seven-segment" !== data24.type) {
                                                                                                                                                const err127 = {};
                                                                                                                                                if (vErrors === null) {
                                                                                                                                                  vErrors = [err127];
                                                                                                                                                } else {
                                                                                                                                                  vErrors.push(err127);
                                                                                                                                                }
                                                                                                                                                errors++;
                                                                                                                                              }
                                                                                                                                            }
                                                                                                                                          }
                                                                                                                                          var _valid52 = _errs466 === errors;
                                                                                                                                          errors = _errs465;
                                                                                                                                          if (vErrors !== null) {
                                                                                                                                            if (_errs465) {
                                                                                                                                              vErrors.length = _errs465;
                                                                                                                                            } else {
                                                                                                                                              vErrors = null;
                                                                                                                                            }
                                                                                                                                          }
                                                                                                                                          if (_valid52) {
                                                                                                                                            const _errs468 = errors;
                                                                                                                                            if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                              if (data24.properties !== void 0) {
                                                                                                                                                let data137 = data24.properties;
                                                                                                                                                const _errs469 = errors;
                                                                                                                                                if (errors === _errs469) {
                                                                                                                                                  if (data137 && typeof data137 == "object" && !Array.isArray(data137)) {
                                                                                                                                                    for (const key55 in data137) {
                                                                                                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/51/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key55 }, message: "must NOT have additional properties" }];
                                                                                                                                                      return false;
                                                                                                                                                      break;
                                                                                                                                                    }
                                                                                                                                                  } else {
                                                                                                                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/51/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                                    return false;
                                                                                                                                                  }
                                                                                                                                                }
                                                                                                                                              }
                                                                                                                                            }
                                                                                                                                            var _valid52 = _errs468 === errors;
                                                                                                                                            valid168 = _valid52;
                                                                                                                                            if (valid168) {
                                                                                                                                              var props52 = {};
                                                                                                                                              props52.properties = true;
                                                                                                                                              props52.type = true;
                                                                                                                                            }
                                                                                                                                          }
                                                                                                                                          if (!valid168) {
                                                                                                                                            const err128 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/51/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                            if (vErrors === null) {
                                                                                                                                              vErrors = [err128];
                                                                                                                                            } else {
                                                                                                                                              vErrors.push(err128);
                                                                                                                                            }
                                                                                                                                            errors++;
                                                                                                                                            validate20.errors = vErrors;
                                                                                                                                            return false;
                                                                                                                                          }
                                                                                                                                          var valid6 = _errs464 === errors;
                                                                                                                                          if (valid6) {
                                                                                                                                            if (props1 !== true && props52 !== void 0) {
                                                                                                                                              if (props52 === true) {
                                                                                                                                                props1 = true;
                                                                                                                                              } else {
                                                                                                                                                props1 = props1 || {};
                                                                                                                                                Object.assign(props1, props52);
                                                                                                                                              }
                                                                                                                                            }
                                                                                                                                            const _errs472 = errors;
                                                                                                                                            const _errs473 = errors;
                                                                                                                                            let valid171 = true;
                                                                                                                                            const _errs474 = errors;
                                                                                                                                            if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                              if (data24.type !== void 0) {
                                                                                                                                                if ("tm1637" !== data24.type) {
                                                                                                                                                  const err129 = {};
                                                                                                                                                  if (vErrors === null) {
                                                                                                                                                    vErrors = [err129];
                                                                                                                                                  } else {
                                                                                                                                                    vErrors.push(err129);
                                                                                                                                                  }
                                                                                                                                                  errors++;
                                                                                                                                                }
                                                                                                                                              }
                                                                                                                                            }
                                                                                                                                            var _valid53 = _errs474 === errors;
                                                                                                                                            errors = _errs473;
                                                                                                                                            if (vErrors !== null) {
                                                                                                                                              if (_errs473) {
                                                                                                                                                vErrors.length = _errs473;
                                                                                                                                              } else {
                                                                                                                                                vErrors = null;
                                                                                                                                              }
                                                                                                                                            }
                                                                                                                                            if (_valid53) {
                                                                                                                                              const _errs476 = errors;
                                                                                                                                              if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                if (data24.properties !== void 0) {
                                                                                                                                                  let data139 = data24.properties;
                                                                                                                                                  const _errs477 = errors;
                                                                                                                                                  if (errors === _errs477) {
                                                                                                                                                    if (data139 && typeof data139 == "object" && !Array.isArray(data139)) {
                                                                                                                                                      for (const key56 in data139) {
                                                                                                                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/52/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key56 }, message: "must NOT have additional properties" }];
                                                                                                                                                        return false;
                                                                                                                                                        break;
                                                                                                                                                      }
                                                                                                                                                    } else {
                                                                                                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/52/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                                      return false;
                                                                                                                                                    }
                                                                                                                                                  }
                                                                                                                                                }
                                                                                                                                              }
                                                                                                                                              var _valid53 = _errs476 === errors;
                                                                                                                                              valid171 = _valid53;
                                                                                                                                              if (valid171) {
                                                                                                                                                var props53 = {};
                                                                                                                                                props53.properties = true;
                                                                                                                                                props53.type = true;
                                                                                                                                              }
                                                                                                                                            }
                                                                                                                                            if (!valid171) {
                                                                                                                                              const err130 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/52/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                              if (vErrors === null) {
                                                                                                                                                vErrors = [err130];
                                                                                                                                              } else {
                                                                                                                                                vErrors.push(err130);
                                                                                                                                              }
                                                                                                                                              errors++;
                                                                                                                                              validate20.errors = vErrors;
                                                                                                                                              return false;
                                                                                                                                            }
                                                                                                                                            var valid6 = _errs472 === errors;
                                                                                                                                            if (valid6) {
                                                                                                                                              if (props1 !== true && props53 !== void 0) {
                                                                                                                                                if (props53 === true) {
                                                                                                                                                  props1 = true;
                                                                                                                                                } else {
                                                                                                                                                  props1 = props1 || {};
                                                                                                                                                  Object.assign(props1, props53);
                                                                                                                                                }
                                                                                                                                              }
                                                                                                                                              const _errs480 = errors;
                                                                                                                                              const _errs481 = errors;
                                                                                                                                              let valid174 = true;
                                                                                                                                              const _errs482 = errors;
                                                                                                                                              if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                if (data24.type !== void 0) {
                                                                                                                                                  if ("tv" !== data24.type) {
                                                                                                                                                    const err131 = {};
                                                                                                                                                    if (vErrors === null) {
                                                                                                                                                      vErrors = [err131];
                                                                                                                                                    } else {
                                                                                                                                                      vErrors.push(err131);
                                                                                                                                                    }
                                                                                                                                                    errors++;
                                                                                                                                                  }
                                                                                                                                                }
                                                                                                                                              }
                                                                                                                                              var _valid54 = _errs482 === errors;
                                                                                                                                              errors = _errs481;
                                                                                                                                              if (vErrors !== null) {
                                                                                                                                                if (_errs481) {
                                                                                                                                                  vErrors.length = _errs481;
                                                                                                                                                } else {
                                                                                                                                                  vErrors = null;
                                                                                                                                                }
                                                                                                                                              }
                                                                                                                                              if (_valid54) {
                                                                                                                                                const _errs484 = errors;
                                                                                                                                                if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                  if (data24.properties !== void 0) {
                                                                                                                                                    let data141 = data24.properties;
                                                                                                                                                    const _errs485 = errors;
                                                                                                                                                    if (errors === _errs485) {
                                                                                                                                                      if (data141 && typeof data141 == "object" && !Array.isArray(data141)) {
                                                                                                                                                        for (const key57 in data141) {
                                                                                                                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/53/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key57 }, message: "must NOT have additional properties" }];
                                                                                                                                                          return false;
                                                                                                                                                          break;
                                                                                                                                                        }
                                                                                                                                                      } else {
                                                                                                                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/53/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                                        return false;
                                                                                                                                                      }
                                                                                                                                                    }
                                                                                                                                                  }
                                                                                                                                                }
                                                                                                                                                var _valid54 = _errs484 === errors;
                                                                                                                                                valid174 = _valid54;
                                                                                                                                                if (valid174) {
                                                                                                                                                  var props54 = {};
                                                                                                                                                  props54.properties = true;
                                                                                                                                                  props54.type = true;
                                                                                                                                                }
                                                                                                                                              }
                                                                                                                                              if (!valid174) {
                                                                                                                                                const err132 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/53/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                                if (vErrors === null) {
                                                                                                                                                  vErrors = [err132];
                                                                                                                                                } else {
                                                                                                                                                  vErrors.push(err132);
                                                                                                                                                }
                                                                                                                                                errors++;
                                                                                                                                                validate20.errors = vErrors;
                                                                                                                                                return false;
                                                                                                                                              }
                                                                                                                                              var valid6 = _errs480 === errors;
                                                                                                                                              if (valid6) {
                                                                                                                                                if (props1 !== true && props54 !== void 0) {
                                                                                                                                                  if (props54 === true) {
                                                                                                                                                    props1 = true;
                                                                                                                                                  } else {
                                                                                                                                                    props1 = props1 || {};
                                                                                                                                                    Object.assign(props1, props54);
                                                                                                                                                  }
                                                                                                                                                }
                                                                                                                                                const _errs488 = errors;
                                                                                                                                                const _errs489 = errors;
                                                                                                                                                let valid177 = true;
                                                                                                                                                const _errs490 = errors;
                                                                                                                                                if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                  if (data24.type !== void 0) {
                                                                                                                                                    if ("ir-receiver" !== data24.type) {
                                                                                                                                                      const err133 = {};
                                                                                                                                                      if (vErrors === null) {
                                                                                                                                                        vErrors = [err133];
                                                                                                                                                      } else {
                                                                                                                                                        vErrors.push(err133);
                                                                                                                                                      }
                                                                                                                                                      errors++;
                                                                                                                                                    }
                                                                                                                                                  }
                                                                                                                                                }
                                                                                                                                                var _valid55 = _errs490 === errors;
                                                                                                                                                errors = _errs489;
                                                                                                                                                if (vErrors !== null) {
                                                                                                                                                  if (_errs489) {
                                                                                                                                                    vErrors.length = _errs489;
                                                                                                                                                  } else {
                                                                                                                                                    vErrors = null;
                                                                                                                                                  }
                                                                                                                                                }
                                                                                                                                                if (_valid55) {
                                                                                                                                                  const _errs492 = errors;
                                                                                                                                                  if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                    if (data24.properties !== void 0) {
                                                                                                                                                      let data143 = data24.properties;
                                                                                                                                                      const _errs493 = errors;
                                                                                                                                                      if (errors === _errs493) {
                                                                                                                                                        if (data143 && typeof data143 == "object" && !Array.isArray(data143)) {
                                                                                                                                                          for (const key58 in data143) {
                                                                                                                                                            validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/54/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key58 }, message: "must NOT have additional properties" }];
                                                                                                                                                            return false;
                                                                                                                                                            break;
                                                                                                                                                          }
                                                                                                                                                        } else {
                                                                                                                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/54/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                                          return false;
                                                                                                                                                        }
                                                                                                                                                      }
                                                                                                                                                    }
                                                                                                                                                  }
                                                                                                                                                  var _valid55 = _errs492 === errors;
                                                                                                                                                  valid177 = _valid55;
                                                                                                                                                  if (valid177) {
                                                                                                                                                    var props55 = {};
                                                                                                                                                    props55.properties = true;
                                                                                                                                                    props55.type = true;
                                                                                                                                                  }
                                                                                                                                                }
                                                                                                                                                if (!valid177) {
                                                                                                                                                  const err134 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/54/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                                  if (vErrors === null) {
                                                                                                                                                    vErrors = [err134];
                                                                                                                                                  } else {
                                                                                                                                                    vErrors.push(err134);
                                                                                                                                                  }
                                                                                                                                                  errors++;
                                                                                                                                                  validate20.errors = vErrors;
                                                                                                                                                  return false;
                                                                                                                                                }
                                                                                                                                                var valid6 = _errs488 === errors;
                                                                                                                                                if (valid6) {
                                                                                                                                                  if (props1 !== true && props55 !== void 0) {
                                                                                                                                                    if (props55 === true) {
                                                                                                                                                      props1 = true;
                                                                                                                                                    } else {
                                                                                                                                                      props1 = props1 || {};
                                                                                                                                                      Object.assign(props1, props55);
                                                                                                                                                    }
                                                                                                                                                  }
                                                                                                                                                  const _errs496 = errors;
                                                                                                                                                  const _errs497 = errors;
                                                                                                                                                  let valid180 = true;
                                                                                                                                                  const _errs498 = errors;
                                                                                                                                                  if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                    if (data24.type !== void 0) {
                                                                                                                                                      if ("ir-remote" !== data24.type) {
                                                                                                                                                        const err135 = {};
                                                                                                                                                        if (vErrors === null) {
                                                                                                                                                          vErrors = [err135];
                                                                                                                                                        } else {
                                                                                                                                                          vErrors.push(err135);
                                                                                                                                                        }
                                                                                                                                                        errors++;
                                                                                                                                                      }
                                                                                                                                                    }
                                                                                                                                                  }
                                                                                                                                                  var _valid56 = _errs498 === errors;
                                                                                                                                                  errors = _errs497;
                                                                                                                                                  if (vErrors !== null) {
                                                                                                                                                    if (_errs497) {
                                                                                                                                                      vErrors.length = _errs497;
                                                                                                                                                    } else {
                                                                                                                                                      vErrors = null;
                                                                                                                                                    }
                                                                                                                                                  }
                                                                                                                                                  if (_valid56) {
                                                                                                                                                    const _errs500 = errors;
                                                                                                                                                    if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                      if (data24.properties !== void 0) {
                                                                                                                                                        let data145 = data24.properties;
                                                                                                                                                        const _errs501 = errors;
                                                                                                                                                        if (errors === _errs501) {
                                                                                                                                                          if (data145 && typeof data145 == "object" && !Array.isArray(data145)) {
                                                                                                                                                            for (const key59 in data145) {
                                                                                                                                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/55/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key59 }, message: "must NOT have additional properties" }];
                                                                                                                                                              return false;
                                                                                                                                                              break;
                                                                                                                                                            }
                                                                                                                                                          } else {
                                                                                                                                                            validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/55/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                                            return false;
                                                                                                                                                          }
                                                                                                                                                        }
                                                                                                                                                      }
                                                                                                                                                    }
                                                                                                                                                    var _valid56 = _errs500 === errors;
                                                                                                                                                    valid180 = _valid56;
                                                                                                                                                    if (valid180) {
                                                                                                                                                      var props56 = {};
                                                                                                                                                      props56.properties = true;
                                                                                                                                                      props56.type = true;
                                                                                                                                                    }
                                                                                                                                                  }
                                                                                                                                                  if (!valid180) {
                                                                                                                                                    const err136 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/55/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                                    if (vErrors === null) {
                                                                                                                                                      vErrors = [err136];
                                                                                                                                                    } else {
                                                                                                                                                      vErrors.push(err136);
                                                                                                                                                    }
                                                                                                                                                    errors++;
                                                                                                                                                    validate20.errors = vErrors;
                                                                                                                                                    return false;
                                                                                                                                                  }
                                                                                                                                                  var valid6 = _errs496 === errors;
                                                                                                                                                  if (valid6) {
                                                                                                                                                    if (props1 !== true && props56 !== void 0) {
                                                                                                                                                      if (props56 === true) {
                                                                                                                                                        props1 = true;
                                                                                                                                                      } else {
                                                                                                                                                        props1 = props1 || {};
                                                                                                                                                        Object.assign(props1, props56);
                                                                                                                                                      }
                                                                                                                                                    }
                                                                                                                                                    const _errs504 = errors;
                                                                                                                                                    const _errs505 = errors;
                                                                                                                                                    let valid183 = true;
                                                                                                                                                    const _errs506 = errors;
                                                                                                                                                    if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                      if (data24.type !== void 0) {
                                                                                                                                                        if ("rfid" !== data24.type) {
                                                                                                                                                          const err137 = {};
                                                                                                                                                          if (vErrors === null) {
                                                                                                                                                            vErrors = [err137];
                                                                                                                                                          } else {
                                                                                                                                                            vErrors.push(err137);
                                                                                                                                                          }
                                                                                                                                                          errors++;
                                                                                                                                                        }
                                                                                                                                                      }
                                                                                                                                                    }
                                                                                                                                                    var _valid57 = _errs506 === errors;
                                                                                                                                                    errors = _errs505;
                                                                                                                                                    if (vErrors !== null) {
                                                                                                                                                      if (_errs505) {
                                                                                                                                                        vErrors.length = _errs505;
                                                                                                                                                      } else {
                                                                                                                                                        vErrors = null;
                                                                                                                                                      }
                                                                                                                                                    }
                                                                                                                                                    if (_valid57) {
                                                                                                                                                      const _errs508 = errors;
                                                                                                                                                      if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                        if (data24.properties !== void 0) {
                                                                                                                                                          let data147 = data24.properties;
                                                                                                                                                          const _errs509 = errors;
                                                                                                                                                          if (errors === _errs509) {
                                                                                                                                                            if (data147 && typeof data147 == "object" && !Array.isArray(data147)) {
                                                                                                                                                              for (const key60 in data147) {
                                                                                                                                                                validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/56/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key60 }, message: "must NOT have additional properties" }];
                                                                                                                                                                return false;
                                                                                                                                                                break;
                                                                                                                                                              }
                                                                                                                                                            } else {
                                                                                                                                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/56/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                                              return false;
                                                                                                                                                            }
                                                                                                                                                          }
                                                                                                                                                        }
                                                                                                                                                      }
                                                                                                                                                      var _valid57 = _errs508 === errors;
                                                                                                                                                      valid183 = _valid57;
                                                                                                                                                      if (valid183) {
                                                                                                                                                        var props57 = {};
                                                                                                                                                        props57.properties = true;
                                                                                                                                                        props57.type = true;
                                                                                                                                                      }
                                                                                                                                                    }
                                                                                                                                                    if (!valid183) {
                                                                                                                                                      const err138 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/56/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                                      if (vErrors === null) {
                                                                                                                                                        vErrors = [err138];
                                                                                                                                                      } else {
                                                                                                                                                        vErrors.push(err138);
                                                                                                                                                      }
                                                                                                                                                      errors++;
                                                                                                                                                      validate20.errors = vErrors;
                                                                                                                                                      return false;
                                                                                                                                                    }
                                                                                                                                                    var valid6 = _errs504 === errors;
                                                                                                                                                    if (valid6) {
                                                                                                                                                      if (props1 !== true && props57 !== void 0) {
                                                                                                                                                        if (props57 === true) {
                                                                                                                                                          props1 = true;
                                                                                                                                                        } else {
                                                                                                                                                          props1 = props1 || {};
                                                                                                                                                          Object.assign(props1, props57);
                                                                                                                                                        }
                                                                                                                                                      }
                                                                                                                                                      const _errs512 = errors;
                                                                                                                                                      const _errs513 = errors;
                                                                                                                                                      let valid186 = true;
                                                                                                                                                      const _errs514 = errors;
                                                                                                                                                      if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                        if (data24.type !== void 0) {
                                                                                                                                                          if ("microsd" !== data24.type) {
                                                                                                                                                            const err139 = {};
                                                                                                                                                            if (vErrors === null) {
                                                                                                                                                              vErrors = [err139];
                                                                                                                                                            } else {
                                                                                                                                                              vErrors.push(err139);
                                                                                                                                                            }
                                                                                                                                                            errors++;
                                                                                                                                                          }
                                                                                                                                                        }
                                                                                                                                                      }
                                                                                                                                                      var _valid58 = _errs514 === errors;
                                                                                                                                                      errors = _errs513;
                                                                                                                                                      if (vErrors !== null) {
                                                                                                                                                        if (_errs513) {
                                                                                                                                                          vErrors.length = _errs513;
                                                                                                                                                        } else {
                                                                                                                                                          vErrors = null;
                                                                                                                                                        }
                                                                                                                                                      }
                                                                                                                                                      if (_valid58) {
                                                                                                                                                        const _errs516 = errors;
                                                                                                                                                        if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                          if (data24.properties !== void 0) {
                                                                                                                                                            let data149 = data24.properties;
                                                                                                                                                            const _errs517 = errors;
                                                                                                                                                            if (errors === _errs517) {
                                                                                                                                                              if (data149 && typeof data149 == "object" && !Array.isArray(data149)) {
                                                                                                                                                                for (const key61 in data149) {
                                                                                                                                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/57/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key61 }, message: "must NOT have additional properties" }];
                                                                                                                                                                  return false;
                                                                                                                                                                  break;
                                                                                                                                                                }
                                                                                                                                                              } else {
                                                                                                                                                                validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/57/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                                                return false;
                                                                                                                                                              }
                                                                                                                                                            }
                                                                                                                                                          }
                                                                                                                                                        }
                                                                                                                                                        var _valid58 = _errs516 === errors;
                                                                                                                                                        valid186 = _valid58;
                                                                                                                                                        if (valid186) {
                                                                                                                                                          var props58 = {};
                                                                                                                                                          props58.properties = true;
                                                                                                                                                          props58.type = true;
                                                                                                                                                        }
                                                                                                                                                      }
                                                                                                                                                      if (!valid186) {
                                                                                                                                                        const err140 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/57/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                                        if (vErrors === null) {
                                                                                                                                                          vErrors = [err140];
                                                                                                                                                        } else {
                                                                                                                                                          vErrors.push(err140);
                                                                                                                                                        }
                                                                                                                                                        errors++;
                                                                                                                                                        validate20.errors = vErrors;
                                                                                                                                                        return false;
                                                                                                                                                      }
                                                                                                                                                      var valid6 = _errs512 === errors;
                                                                                                                                                      if (valid6) {
                                                                                                                                                        if (props1 !== true && props58 !== void 0) {
                                                                                                                                                          if (props58 === true) {
                                                                                                                                                            props1 = true;
                                                                                                                                                          } else {
                                                                                                                                                            props1 = props1 || {};
                                                                                                                                                            Object.assign(props1, props58);
                                                                                                                                                          }
                                                                                                                                                        }
                                                                                                                                                        const _errs520 = errors;
                                                                                                                                                        const _errs521 = errors;
                                                                                                                                                        let valid189 = true;
                                                                                                                                                        const _errs522 = errors;
                                                                                                                                                        if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                          if (data24.type !== void 0) {
                                                                                                                                                            if ("74hc595" !== data24.type) {
                                                                                                                                                              const err141 = {};
                                                                                                                                                              if (vErrors === null) {
                                                                                                                                                                vErrors = [err141];
                                                                                                                                                              } else {
                                                                                                                                                                vErrors.push(err141);
                                                                                                                                                              }
                                                                                                                                                              errors++;
                                                                                                                                                            }
                                                                                                                                                          }
                                                                                                                                                        }
                                                                                                                                                        var _valid59 = _errs522 === errors;
                                                                                                                                                        errors = _errs521;
                                                                                                                                                        if (vErrors !== null) {
                                                                                                                                                          if (_errs521) {
                                                                                                                                                            vErrors.length = _errs521;
                                                                                                                                                          } else {
                                                                                                                                                            vErrors = null;
                                                                                                                                                          }
                                                                                                                                                        }
                                                                                                                                                        if (_valid59) {
                                                                                                                                                          const _errs524 = errors;
                                                                                                                                                          if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                            if (data24.properties !== void 0) {
                                                                                                                                                              let data151 = data24.properties;
                                                                                                                                                              const _errs525 = errors;
                                                                                                                                                              if (errors === _errs525) {
                                                                                                                                                                if (data151 && typeof data151 == "object" && !Array.isArray(data151)) {
                                                                                                                                                                  for (const key62 in data151) {
                                                                                                                                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/58/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key62 }, message: "must NOT have additional properties" }];
                                                                                                                                                                    return false;
                                                                                                                                                                    break;
                                                                                                                                                                  }
                                                                                                                                                                } else {
                                                                                                                                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/58/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                                                  return false;
                                                                                                                                                                }
                                                                                                                                                              }
                                                                                                                                                            }
                                                                                                                                                          }
                                                                                                                                                          var _valid59 = _errs524 === errors;
                                                                                                                                                          valid189 = _valid59;
                                                                                                                                                          if (valid189) {
                                                                                                                                                            var props59 = {};
                                                                                                                                                            props59.properties = true;
                                                                                                                                                            props59.type = true;
                                                                                                                                                          }
                                                                                                                                                        }
                                                                                                                                                        if (!valid189) {
                                                                                                                                                          const err142 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/58/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                                          if (vErrors === null) {
                                                                                                                                                            vErrors = [err142];
                                                                                                                                                          } else {
                                                                                                                                                            vErrors.push(err142);
                                                                                                                                                          }
                                                                                                                                                          errors++;
                                                                                                                                                          validate20.errors = vErrors;
                                                                                                                                                          return false;
                                                                                                                                                        }
                                                                                                                                                        var valid6 = _errs520 === errors;
                                                                                                                                                        if (valid6) {
                                                                                                                                                          if (props1 !== true && props59 !== void 0) {
                                                                                                                                                            if (props59 === true) {
                                                                                                                                                              props1 = true;
                                                                                                                                                            } else {
                                                                                                                                                              props1 = props1 || {};
                                                                                                                                                              Object.assign(props1, props59);
                                                                                                                                                            }
                                                                                                                                                          }
                                                                                                                                                          const _errs528 = errors;
                                                                                                                                                          const _errs529 = errors;
                                                                                                                                                          let valid192 = true;
                                                                                                                                                          const _errs530 = errors;
                                                                                                                                                          if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                            if (data24.type !== void 0) {
                                                                                                                                                              if ("74hc165" !== data24.type) {
                                                                                                                                                                const err143 = {};
                                                                                                                                                                if (vErrors === null) {
                                                                                                                                                                  vErrors = [err143];
                                                                                                                                                                } else {
                                                                                                                                                                  vErrors.push(err143);
                                                                                                                                                                }
                                                                                                                                                                errors++;
                                                                                                                                                              }
                                                                                                                                                            }
                                                                                                                                                          }
                                                                                                                                                          var _valid60 = _errs530 === errors;
                                                                                                                                                          errors = _errs529;
                                                                                                                                                          if (vErrors !== null) {
                                                                                                                                                            if (_errs529) {
                                                                                                                                                              vErrors.length = _errs529;
                                                                                                                                                            } else {
                                                                                                                                                              vErrors = null;
                                                                                                                                                            }
                                                                                                                                                          }
                                                                                                                                                          if (_valid60) {
                                                                                                                                                            const _errs532 = errors;
                                                                                                                                                            if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                              if (data24.properties !== void 0) {
                                                                                                                                                                let data153 = data24.properties;
                                                                                                                                                                const _errs533 = errors;
                                                                                                                                                                if (errors === _errs533) {
                                                                                                                                                                  if (data153 && typeof data153 == "object" && !Array.isArray(data153)) {
                                                                                                                                                                    for (const key63 in data153) {
                                                                                                                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/59/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key63 }, message: "must NOT have additional properties" }];
                                                                                                                                                                      return false;
                                                                                                                                                                      break;
                                                                                                                                                                    }
                                                                                                                                                                  } else {
                                                                                                                                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/59/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                                                    return false;
                                                                                                                                                                  }
                                                                                                                                                                }
                                                                                                                                                              }
                                                                                                                                                            }
                                                                                                                                                            var _valid60 = _errs532 === errors;
                                                                                                                                                            valid192 = _valid60;
                                                                                                                                                            if (valid192) {
                                                                                                                                                              var props60 = {};
                                                                                                                                                              props60.properties = true;
                                                                                                                                                              props60.type = true;
                                                                                                                                                            }
                                                                                                                                                          }
                                                                                                                                                          if (!valid192) {
                                                                                                                                                            const err144 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/59/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                                            if (vErrors === null) {
                                                                                                                                                              vErrors = [err144];
                                                                                                                                                            } else {
                                                                                                                                                              vErrors.push(err144);
                                                                                                                                                            }
                                                                                                                                                            errors++;
                                                                                                                                                            validate20.errors = vErrors;
                                                                                                                                                            return false;
                                                                                                                                                          }
                                                                                                                                                          var valid6 = _errs528 === errors;
                                                                                                                                                          if (valid6) {
                                                                                                                                                            if (props1 !== true && props60 !== void 0) {
                                                                                                                                                              if (props60 === true) {
                                                                                                                                                                props1 = true;
                                                                                                                                                              } else {
                                                                                                                                                                props1 = props1 || {};
                                                                                                                                                                Object.assign(props1, props60);
                                                                                                                                                              }
                                                                                                                                                            }
                                                                                                                                                            const _errs536 = errors;
                                                                                                                                                            const _errs537 = errors;
                                                                                                                                                            let valid195 = true;
                                                                                                                                                            const _errs538 = errors;
                                                                                                                                                            if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                              if (data24.type !== void 0) {
                                                                                                                                                                if ("gate-not" !== data24.type) {
                                                                                                                                                                  const err145 = {};
                                                                                                                                                                  if (vErrors === null) {
                                                                                                                                                                    vErrors = [err145];
                                                                                                                                                                  } else {
                                                                                                                                                                    vErrors.push(err145);
                                                                                                                                                                  }
                                                                                                                                                                  errors++;
                                                                                                                                                                }
                                                                                                                                                              }
                                                                                                                                                            }
                                                                                                                                                            var _valid61 = _errs538 === errors;
                                                                                                                                                            errors = _errs537;
                                                                                                                                                            if (vErrors !== null) {
                                                                                                                                                              if (_errs537) {
                                                                                                                                                                vErrors.length = _errs537;
                                                                                                                                                              } else {
                                                                                                                                                                vErrors = null;
                                                                                                                                                              }
                                                                                                                                                            }
                                                                                                                                                            if (_valid61) {
                                                                                                                                                              const _errs540 = errors;
                                                                                                                                                              if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                                if (data24.properties !== void 0) {
                                                                                                                                                                  let data155 = data24.properties;
                                                                                                                                                                  const _errs541 = errors;
                                                                                                                                                                  if (errors === _errs541) {
                                                                                                                                                                    if (data155 && typeof data155 == "object" && !Array.isArray(data155)) {
                                                                                                                                                                      for (const key64 in data155) {
                                                                                                                                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/60/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key64 }, message: "must NOT have additional properties" }];
                                                                                                                                                                        return false;
                                                                                                                                                                        break;
                                                                                                                                                                      }
                                                                                                                                                                    } else {
                                                                                                                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/60/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                                                      return false;
                                                                                                                                                                    }
                                                                                                                                                                  }
                                                                                                                                                                }
                                                                                                                                                              }
                                                                                                                                                              var _valid61 = _errs540 === errors;
                                                                                                                                                              valid195 = _valid61;
                                                                                                                                                              if (valid195) {
                                                                                                                                                                var props61 = {};
                                                                                                                                                                props61.properties = true;
                                                                                                                                                                props61.type = true;
                                                                                                                                                              }
                                                                                                                                                            }
                                                                                                                                                            if (!valid195) {
                                                                                                                                                              const err146 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/60/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                                              if (vErrors === null) {
                                                                                                                                                                vErrors = [err146];
                                                                                                                                                              } else {
                                                                                                                                                                vErrors.push(err146);
                                                                                                                                                              }
                                                                                                                                                              errors++;
                                                                                                                                                              validate20.errors = vErrors;
                                                                                                                                                              return false;
                                                                                                                                                            }
                                                                                                                                                            var valid6 = _errs536 === errors;
                                                                                                                                                            if (valid6) {
                                                                                                                                                              if (props1 !== true && props61 !== void 0) {
                                                                                                                                                                if (props61 === true) {
                                                                                                                                                                  props1 = true;
                                                                                                                                                                } else {
                                                                                                                                                                  props1 = props1 || {};
                                                                                                                                                                  Object.assign(props1, props61);
                                                                                                                                                                }
                                                                                                                                                              }
                                                                                                                                                              const _errs544 = errors;
                                                                                                                                                              const _errs545 = errors;
                                                                                                                                                              let valid198 = true;
                                                                                                                                                              const _errs546 = errors;
                                                                                                                                                              if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                                if (data24.type !== void 0) {
                                                                                                                                                                  if ("gate-and" !== data24.type) {
                                                                                                                                                                    const err147 = {};
                                                                                                                                                                    if (vErrors === null) {
                                                                                                                                                                      vErrors = [err147];
                                                                                                                                                                    } else {
                                                                                                                                                                      vErrors.push(err147);
                                                                                                                                                                    }
                                                                                                                                                                    errors++;
                                                                                                                                                                  }
                                                                                                                                                                }
                                                                                                                                                              }
                                                                                                                                                              var _valid62 = _errs546 === errors;
                                                                                                                                                              errors = _errs545;
                                                                                                                                                              if (vErrors !== null) {
                                                                                                                                                                if (_errs545) {
                                                                                                                                                                  vErrors.length = _errs545;
                                                                                                                                                                } else {
                                                                                                                                                                  vErrors = null;
                                                                                                                                                                }
                                                                                                                                                              }
                                                                                                                                                              if (_valid62) {
                                                                                                                                                                const _errs548 = errors;
                                                                                                                                                                if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                                  if (data24.properties !== void 0) {
                                                                                                                                                                    let data157 = data24.properties;
                                                                                                                                                                    const _errs549 = errors;
                                                                                                                                                                    if (errors === _errs549) {
                                                                                                                                                                      if (data157 && typeof data157 == "object" && !Array.isArray(data157)) {
                                                                                                                                                                        for (const key65 in data157) {
                                                                                                                                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/61/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key65 }, message: "must NOT have additional properties" }];
                                                                                                                                                                          return false;
                                                                                                                                                                          break;
                                                                                                                                                                        }
                                                                                                                                                                      } else {
                                                                                                                                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/61/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                                                        return false;
                                                                                                                                                                      }
                                                                                                                                                                    }
                                                                                                                                                                  }
                                                                                                                                                                }
                                                                                                                                                                var _valid62 = _errs548 === errors;
                                                                                                                                                                valid198 = _valid62;
                                                                                                                                                                if (valid198) {
                                                                                                                                                                  var props62 = {};
                                                                                                                                                                  props62.properties = true;
                                                                                                                                                                  props62.type = true;
                                                                                                                                                                }
                                                                                                                                                              }
                                                                                                                                                              if (!valid198) {
                                                                                                                                                                const err148 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/61/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                                                if (vErrors === null) {
                                                                                                                                                                  vErrors = [err148];
                                                                                                                                                                } else {
                                                                                                                                                                  vErrors.push(err148);
                                                                                                                                                                }
                                                                                                                                                                errors++;
                                                                                                                                                                validate20.errors = vErrors;
                                                                                                                                                                return false;
                                                                                                                                                              }
                                                                                                                                                              var valid6 = _errs544 === errors;
                                                                                                                                                              if (valid6) {
                                                                                                                                                                if (props1 !== true && props62 !== void 0) {
                                                                                                                                                                  if (props62 === true) {
                                                                                                                                                                    props1 = true;
                                                                                                                                                                  } else {
                                                                                                                                                                    props1 = props1 || {};
                                                                                                                                                                    Object.assign(props1, props62);
                                                                                                                                                                  }
                                                                                                                                                                }
                                                                                                                                                                const _errs552 = errors;
                                                                                                                                                                const _errs553 = errors;
                                                                                                                                                                let valid201 = true;
                                                                                                                                                                const _errs554 = errors;
                                                                                                                                                                if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                                  if (data24.type !== void 0) {
                                                                                                                                                                    if ("gate-or" !== data24.type) {
                                                                                                                                                                      const err149 = {};
                                                                                                                                                                      if (vErrors === null) {
                                                                                                                                                                        vErrors = [err149];
                                                                                                                                                                      } else {
                                                                                                                                                                        vErrors.push(err149);
                                                                                                                                                                      }
                                                                                                                                                                      errors++;
                                                                                                                                                                    }
                                                                                                                                                                  }
                                                                                                                                                                }
                                                                                                                                                                var _valid63 = _errs554 === errors;
                                                                                                                                                                errors = _errs553;
                                                                                                                                                                if (vErrors !== null) {
                                                                                                                                                                  if (_errs553) {
                                                                                                                                                                    vErrors.length = _errs553;
                                                                                                                                                                  } else {
                                                                                                                                                                    vErrors = null;
                                                                                                                                                                  }
                                                                                                                                                                }
                                                                                                                                                                if (_valid63) {
                                                                                                                                                                  const _errs556 = errors;
                                                                                                                                                                  if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                                    if (data24.properties !== void 0) {
                                                                                                                                                                      let data159 = data24.properties;
                                                                                                                                                                      const _errs557 = errors;
                                                                                                                                                                      if (errors === _errs557) {
                                                                                                                                                                        if (data159 && typeof data159 == "object" && !Array.isArray(data159)) {
                                                                                                                                                                          for (const key66 in data159) {
                                                                                                                                                                            validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/62/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key66 }, message: "must NOT have additional properties" }];
                                                                                                                                                                            return false;
                                                                                                                                                                            break;
                                                                                                                                                                          }
                                                                                                                                                                        } else {
                                                                                                                                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/62/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                                                          return false;
                                                                                                                                                                        }
                                                                                                                                                                      }
                                                                                                                                                                    }
                                                                                                                                                                  }
                                                                                                                                                                  var _valid63 = _errs556 === errors;
                                                                                                                                                                  valid201 = _valid63;
                                                                                                                                                                  if (valid201) {
                                                                                                                                                                    var props63 = {};
                                                                                                                                                                    props63.properties = true;
                                                                                                                                                                    props63.type = true;
                                                                                                                                                                  }
                                                                                                                                                                }
                                                                                                                                                                if (!valid201) {
                                                                                                                                                                  const err150 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/62/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                                                  if (vErrors === null) {
                                                                                                                                                                    vErrors = [err150];
                                                                                                                                                                  } else {
                                                                                                                                                                    vErrors.push(err150);
                                                                                                                                                                  }
                                                                                                                                                                  errors++;
                                                                                                                                                                  validate20.errors = vErrors;
                                                                                                                                                                  return false;
                                                                                                                                                                }
                                                                                                                                                                var valid6 = _errs552 === errors;
                                                                                                                                                                if (valid6) {
                                                                                                                                                                  if (props1 !== true && props63 !== void 0) {
                                                                                                                                                                    if (props63 === true) {
                                                                                                                                                                      props1 = true;
                                                                                                                                                                    } else {
                                                                                                                                                                      props1 = props1 || {};
                                                                                                                                                                      Object.assign(props1, props63);
                                                                                                                                                                    }
                                                                                                                                                                  }
                                                                                                                                                                  const _errs560 = errors;
                                                                                                                                                                  const _errs561 = errors;
                                                                                                                                                                  let valid204 = true;
                                                                                                                                                                  const _errs562 = errors;
                                                                                                                                                                  if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                                    if (data24.type !== void 0) {
                                                                                                                                                                      if ("gate-xor" !== data24.type) {
                                                                                                                                                                        const err151 = {};
                                                                                                                                                                        if (vErrors === null) {
                                                                                                                                                                          vErrors = [err151];
                                                                                                                                                                        } else {
                                                                                                                                                                          vErrors.push(err151);
                                                                                                                                                                        }
                                                                                                                                                                        errors++;
                                                                                                                                                                      }
                                                                                                                                                                    }
                                                                                                                                                                  }
                                                                                                                                                                  var _valid64 = _errs562 === errors;
                                                                                                                                                                  errors = _errs561;
                                                                                                                                                                  if (vErrors !== null) {
                                                                                                                                                                    if (_errs561) {
                                                                                                                                                                      vErrors.length = _errs561;
                                                                                                                                                                    } else {
                                                                                                                                                                      vErrors = null;
                                                                                                                                                                    }
                                                                                                                                                                  }
                                                                                                                                                                  if (_valid64) {
                                                                                                                                                                    const _errs564 = errors;
                                                                                                                                                                    if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                                      if (data24.properties !== void 0) {
                                                                                                                                                                        let data161 = data24.properties;
                                                                                                                                                                        const _errs565 = errors;
                                                                                                                                                                        if (errors === _errs565) {
                                                                                                                                                                          if (data161 && typeof data161 == "object" && !Array.isArray(data161)) {
                                                                                                                                                                            for (const key67 in data161) {
                                                                                                                                                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/63/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key67 }, message: "must NOT have additional properties" }];
                                                                                                                                                                              return false;
                                                                                                                                                                              break;
                                                                                                                                                                            }
                                                                                                                                                                          } else {
                                                                                                                                                                            validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/63/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                                                            return false;
                                                                                                                                                                          }
                                                                                                                                                                        }
                                                                                                                                                                      }
                                                                                                                                                                    }
                                                                                                                                                                    var _valid64 = _errs564 === errors;
                                                                                                                                                                    valid204 = _valid64;
                                                                                                                                                                    if (valid204) {
                                                                                                                                                                      var props64 = {};
                                                                                                                                                                      props64.properties = true;
                                                                                                                                                                      props64.type = true;
                                                                                                                                                                    }
                                                                                                                                                                  }
                                                                                                                                                                  if (!valid204) {
                                                                                                                                                                    const err152 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/63/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                                                    if (vErrors === null) {
                                                                                                                                                                      vErrors = [err152];
                                                                                                                                                                    } else {
                                                                                                                                                                      vErrors.push(err152);
                                                                                                                                                                    }
                                                                                                                                                                    errors++;
                                                                                                                                                                    validate20.errors = vErrors;
                                                                                                                                                                    return false;
                                                                                                                                                                  }
                                                                                                                                                                  var valid6 = _errs560 === errors;
                                                                                                                                                                  if (valid6) {
                                                                                                                                                                    if (props1 !== true && props64 !== void 0) {
                                                                                                                                                                      if (props64 === true) {
                                                                                                                                                                        props1 = true;
                                                                                                                                                                      } else {
                                                                                                                                                                        props1 = props1 || {};
                                                                                                                                                                        Object.assign(props1, props64);
                                                                                                                                                                      }
                                                                                                                                                                    }
                                                                                                                                                                    const _errs568 = errors;
                                                                                                                                                                    const _errs569 = errors;
                                                                                                                                                                    let valid207 = true;
                                                                                                                                                                    const _errs570 = errors;
                                                                                                                                                                    if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                                      if (data24.type !== void 0) {
                                                                                                                                                                        if ("gate-nand" !== data24.type) {
                                                                                                                                                                          const err153 = {};
                                                                                                                                                                          if (vErrors === null) {
                                                                                                                                                                            vErrors = [err153];
                                                                                                                                                                          } else {
                                                                                                                                                                            vErrors.push(err153);
                                                                                                                                                                          }
                                                                                                                                                                          errors++;
                                                                                                                                                                        }
                                                                                                                                                                      }
                                                                                                                                                                    }
                                                                                                                                                                    var _valid65 = _errs570 === errors;
                                                                                                                                                                    errors = _errs569;
                                                                                                                                                                    if (vErrors !== null) {
                                                                                                                                                                      if (_errs569) {
                                                                                                                                                                        vErrors.length = _errs569;
                                                                                                                                                                      } else {
                                                                                                                                                                        vErrors = null;
                                                                                                                                                                      }
                                                                                                                                                                    }
                                                                                                                                                                    if (_valid65) {
                                                                                                                                                                      const _errs572 = errors;
                                                                                                                                                                      if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                                        if (data24.properties !== void 0) {
                                                                                                                                                                          let data163 = data24.properties;
                                                                                                                                                                          const _errs573 = errors;
                                                                                                                                                                          if (errors === _errs573) {
                                                                                                                                                                            if (data163 && typeof data163 == "object" && !Array.isArray(data163)) {
                                                                                                                                                                              for (const key68 in data163) {
                                                                                                                                                                                validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/64/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key68 }, message: "must NOT have additional properties" }];
                                                                                                                                                                                return false;
                                                                                                                                                                                break;
                                                                                                                                                                              }
                                                                                                                                                                            } else {
                                                                                                                                                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/64/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                                                              return false;
                                                                                                                                                                            }
                                                                                                                                                                          }
                                                                                                                                                                        }
                                                                                                                                                                      }
                                                                                                                                                                      var _valid65 = _errs572 === errors;
                                                                                                                                                                      valid207 = _valid65;
                                                                                                                                                                      if (valid207) {
                                                                                                                                                                        var props65 = {};
                                                                                                                                                                        props65.properties = true;
                                                                                                                                                                        props65.type = true;
                                                                                                                                                                      }
                                                                                                                                                                    }
                                                                                                                                                                    if (!valid207) {
                                                                                                                                                                      const err154 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/64/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                                                      if (vErrors === null) {
                                                                                                                                                                        vErrors = [err154];
                                                                                                                                                                      } else {
                                                                                                                                                                        vErrors.push(err154);
                                                                                                                                                                      }
                                                                                                                                                                      errors++;
                                                                                                                                                                      validate20.errors = vErrors;
                                                                                                                                                                      return false;
                                                                                                                                                                    }
                                                                                                                                                                    var valid6 = _errs568 === errors;
                                                                                                                                                                    if (valid6) {
                                                                                                                                                                      if (props1 !== true && props65 !== void 0) {
                                                                                                                                                                        if (props65 === true) {
                                                                                                                                                                          props1 = true;
                                                                                                                                                                        } else {
                                                                                                                                                                          props1 = props1 || {};
                                                                                                                                                                          Object.assign(props1, props65);
                                                                                                                                                                        }
                                                                                                                                                                      }
                                                                                                                                                                      const _errs576 = errors;
                                                                                                                                                                      const _errs577 = errors;
                                                                                                                                                                      let valid210 = true;
                                                                                                                                                                      const _errs578 = errors;
                                                                                                                                                                      if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                                        if (data24.type !== void 0) {
                                                                                                                                                                          if ("mux" !== data24.type) {
                                                                                                                                                                            const err155 = {};
                                                                                                                                                                            if (vErrors === null) {
                                                                                                                                                                              vErrors = [err155];
                                                                                                                                                                            } else {
                                                                                                                                                                              vErrors.push(err155);
                                                                                                                                                                            }
                                                                                                                                                                            errors++;
                                                                                                                                                                          }
                                                                                                                                                                        }
                                                                                                                                                                      }
                                                                                                                                                                      var _valid66 = _errs578 === errors;
                                                                                                                                                                      errors = _errs577;
                                                                                                                                                                      if (vErrors !== null) {
                                                                                                                                                                        if (_errs577) {
                                                                                                                                                                          vErrors.length = _errs577;
                                                                                                                                                                        } else {
                                                                                                                                                                          vErrors = null;
                                                                                                                                                                        }
                                                                                                                                                                      }
                                                                                                                                                                      if (_valid66) {
                                                                                                                                                                        const _errs580 = errors;
                                                                                                                                                                        if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                                          if (data24.properties !== void 0) {
                                                                                                                                                                            let data165 = data24.properties;
                                                                                                                                                                            const _errs581 = errors;
                                                                                                                                                                            if (errors === _errs581) {
                                                                                                                                                                              if (data165 && typeof data165 == "object" && !Array.isArray(data165)) {
                                                                                                                                                                                for (const key69 in data165) {
                                                                                                                                                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/65/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key69 }, message: "must NOT have additional properties" }];
                                                                                                                                                                                  return false;
                                                                                                                                                                                  break;
                                                                                                                                                                                }
                                                                                                                                                                              } else {
                                                                                                                                                                                validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/65/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                                                                return false;
                                                                                                                                                                              }
                                                                                                                                                                            }
                                                                                                                                                                          }
                                                                                                                                                                        }
                                                                                                                                                                        var _valid66 = _errs580 === errors;
                                                                                                                                                                        valid210 = _valid66;
                                                                                                                                                                        if (valid210) {
                                                                                                                                                                          var props66 = {};
                                                                                                                                                                          props66.properties = true;
                                                                                                                                                                          props66.type = true;
                                                                                                                                                                        }
                                                                                                                                                                      }
                                                                                                                                                                      if (!valid210) {
                                                                                                                                                                        const err156 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/65/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                                                        if (vErrors === null) {
                                                                                                                                                                          vErrors = [err156];
                                                                                                                                                                        } else {
                                                                                                                                                                          vErrors.push(err156);
                                                                                                                                                                        }
                                                                                                                                                                        errors++;
                                                                                                                                                                        validate20.errors = vErrors;
                                                                                                                                                                        return false;
                                                                                                                                                                      }
                                                                                                                                                                      var valid6 = _errs576 === errors;
                                                                                                                                                                      if (valid6) {
                                                                                                                                                                        if (props1 !== true && props66 !== void 0) {
                                                                                                                                                                          if (props66 === true) {
                                                                                                                                                                            props1 = true;
                                                                                                                                                                          } else {
                                                                                                                                                                            props1 = props1 || {};
                                                                                                                                                                            Object.assign(props1, props66);
                                                                                                                                                                          }
                                                                                                                                                                        }
                                                                                                                                                                        const _errs584 = errors;
                                                                                                                                                                        const _errs585 = errors;
                                                                                                                                                                        let valid213 = true;
                                                                                                                                                                        const _errs586 = errors;
                                                                                                                                                                        if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                                          if (data24.type !== void 0) {
                                                                                                                                                                            if ("flipflop" !== data24.type) {
                                                                                                                                                                              const err157 = {};
                                                                                                                                                                              if (vErrors === null) {
                                                                                                                                                                                vErrors = [err157];
                                                                                                                                                                              } else {
                                                                                                                                                                                vErrors.push(err157);
                                                                                                                                                                              }
                                                                                                                                                                              errors++;
                                                                                                                                                                            }
                                                                                                                                                                          }
                                                                                                                                                                        }
                                                                                                                                                                        var _valid67 = _errs586 === errors;
                                                                                                                                                                        errors = _errs585;
                                                                                                                                                                        if (vErrors !== null) {
                                                                                                                                                                          if (_errs585) {
                                                                                                                                                                            vErrors.length = _errs585;
                                                                                                                                                                          } else {
                                                                                                                                                                            vErrors = null;
                                                                                                                                                                          }
                                                                                                                                                                        }
                                                                                                                                                                        if (_valid67) {
                                                                                                                                                                          const _errs588 = errors;
                                                                                                                                                                          if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                                            if (data24.properties !== void 0) {
                                                                                                                                                                              let data167 = data24.properties;
                                                                                                                                                                              const _errs589 = errors;
                                                                                                                                                                              if (errors === _errs589) {
                                                                                                                                                                                if (data167 && typeof data167 == "object" && !Array.isArray(data167)) {
                                                                                                                                                                                  for (const key70 in data167) {
                                                                                                                                                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/66/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key70 }, message: "must NOT have additional properties" }];
                                                                                                                                                                                    return false;
                                                                                                                                                                                    break;
                                                                                                                                                                                  }
                                                                                                                                                                                } else {
                                                                                                                                                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/66/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                                                                  return false;
                                                                                                                                                                                }
                                                                                                                                                                              }
                                                                                                                                                                            }
                                                                                                                                                                          }
                                                                                                                                                                          var _valid67 = _errs588 === errors;
                                                                                                                                                                          valid213 = _valid67;
                                                                                                                                                                          if (valid213) {
                                                                                                                                                                            var props67 = {};
                                                                                                                                                                            props67.properties = true;
                                                                                                                                                                            props67.type = true;
                                                                                                                                                                          }
                                                                                                                                                                        }
                                                                                                                                                                        if (!valid213) {
                                                                                                                                                                          const err158 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/66/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                                                          if (vErrors === null) {
                                                                                                                                                                            vErrors = [err158];
                                                                                                                                                                          } else {
                                                                                                                                                                            vErrors.push(err158);
                                                                                                                                                                          }
                                                                                                                                                                          errors++;
                                                                                                                                                                          validate20.errors = vErrors;
                                                                                                                                                                          return false;
                                                                                                                                                                        }
                                                                                                                                                                        var valid6 = _errs584 === errors;
                                                                                                                                                                        if (valid6) {
                                                                                                                                                                          if (props1 !== true && props67 !== void 0) {
                                                                                                                                                                            if (props67 === true) {
                                                                                                                                                                              props1 = true;
                                                                                                                                                                            } else {
                                                                                                                                                                              props1 = props1 || {};
                                                                                                                                                                              Object.assign(props1, props67);
                                                                                                                                                                            }
                                                                                                                                                                          }
                                                                                                                                                                          const _errs592 = errors;
                                                                                                                                                                          const _errs593 = errors;
                                                                                                                                                                          let valid216 = true;
                                                                                                                                                                          const _errs594 = errors;
                                                                                                                                                                          if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                                            if (data24.type !== void 0) {
                                                                                                                                                                              if ("flipflop-dsr" !== data24.type) {
                                                                                                                                                                                const err159 = {};
                                                                                                                                                                                if (vErrors === null) {
                                                                                                                                                                                  vErrors = [err159];
                                                                                                                                                                                } else {
                                                                                                                                                                                  vErrors.push(err159);
                                                                                                                                                                                }
                                                                                                                                                                                errors++;
                                                                                                                                                                              }
                                                                                                                                                                            }
                                                                                                                                                                          }
                                                                                                                                                                          var _valid68 = _errs594 === errors;
                                                                                                                                                                          errors = _errs593;
                                                                                                                                                                          if (vErrors !== null) {
                                                                                                                                                                            if (_errs593) {
                                                                                                                                                                              vErrors.length = _errs593;
                                                                                                                                                                            } else {
                                                                                                                                                                              vErrors = null;
                                                                                                                                                                            }
                                                                                                                                                                          }
                                                                                                                                                                          if (_valid68) {
                                                                                                                                                                            const _errs596 = errors;
                                                                                                                                                                            if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                                              if (data24.properties !== void 0) {
                                                                                                                                                                                let data169 = data24.properties;
                                                                                                                                                                                const _errs597 = errors;
                                                                                                                                                                                if (errors === _errs597) {
                                                                                                                                                                                  if (data169 && typeof data169 == "object" && !Array.isArray(data169)) {
                                                                                                                                                                                    for (const key71 in data169) {
                                                                                                                                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/67/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key71 }, message: "must NOT have additional properties" }];
                                                                                                                                                                                      return false;
                                                                                                                                                                                      break;
                                                                                                                                                                                    }
                                                                                                                                                                                  } else {
                                                                                                                                                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/67/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                                                                    return false;
                                                                                                                                                                                  }
                                                                                                                                                                                }
                                                                                                                                                                              }
                                                                                                                                                                            }
                                                                                                                                                                            var _valid68 = _errs596 === errors;
                                                                                                                                                                            valid216 = _valid68;
                                                                                                                                                                            if (valid216) {
                                                                                                                                                                              var props68 = {};
                                                                                                                                                                              props68.properties = true;
                                                                                                                                                                              props68.type = true;
                                                                                                                                                                            }
                                                                                                                                                                          }
                                                                                                                                                                          if (!valid216) {
                                                                                                                                                                            const err160 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/67/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                                                            if (vErrors === null) {
                                                                                                                                                                              vErrors = [err160];
                                                                                                                                                                            } else {
                                                                                                                                                                              vErrors.push(err160);
                                                                                                                                                                            }
                                                                                                                                                                            errors++;
                                                                                                                                                                            validate20.errors = vErrors;
                                                                                                                                                                            return false;
                                                                                                                                                                          }
                                                                                                                                                                          var valid6 = _errs592 === errors;
                                                                                                                                                                          if (valid6) {
                                                                                                                                                                            if (props1 !== true && props68 !== void 0) {
                                                                                                                                                                              if (props68 === true) {
                                                                                                                                                                                props1 = true;
                                                                                                                                                                              } else {
                                                                                                                                                                                props1 = props1 || {};
                                                                                                                                                                                Object.assign(props1, props68);
                                                                                                                                                                              }
                                                                                                                                                                            }
                                                                                                                                                                            const _errs600 = errors;
                                                                                                                                                                            const _errs601 = errors;
                                                                                                                                                                            let valid219 = true;
                                                                                                                                                                            const _errs602 = errors;
                                                                                                                                                                            if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                                              if (data24.type !== void 0) {
                                                                                                                                                                                if ("clock" !== data24.type) {
                                                                                                                                                                                  const err161 = {};
                                                                                                                                                                                  if (vErrors === null) {
                                                                                                                                                                                    vErrors = [err161];
                                                                                                                                                                                  } else {
                                                                                                                                                                                    vErrors.push(err161);
                                                                                                                                                                                  }
                                                                                                                                                                                  errors++;
                                                                                                                                                                                }
                                                                                                                                                                              }
                                                                                                                                                                            }
                                                                                                                                                                            var _valid69 = _errs602 === errors;
                                                                                                                                                                            errors = _errs601;
                                                                                                                                                                            if (vErrors !== null) {
                                                                                                                                                                              if (_errs601) {
                                                                                                                                                                                vErrors.length = _errs601;
                                                                                                                                                                              } else {
                                                                                                                                                                                vErrors = null;
                                                                                                                                                                              }
                                                                                                                                                                            }
                                                                                                                                                                            if (_valid69) {
                                                                                                                                                                              const _errs604 = errors;
                                                                                                                                                                              if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                                                if (data24.properties !== void 0) {
                                                                                                                                                                                  let data171 = data24.properties;
                                                                                                                                                                                  const _errs605 = errors;
                                                                                                                                                                                  if (errors === _errs605) {
                                                                                                                                                                                    if (data171 && typeof data171 == "object" && !Array.isArray(data171)) {
                                                                                                                                                                                      for (const key72 in data171) {
                                                                                                                                                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/68/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key72 }, message: "must NOT have additional properties" }];
                                                                                                                                                                                        return false;
                                                                                                                                                                                        break;
                                                                                                                                                                                      }
                                                                                                                                                                                    } else {
                                                                                                                                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/68/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                                                                      return false;
                                                                                                                                                                                    }
                                                                                                                                                                                  }
                                                                                                                                                                                }
                                                                                                                                                                              }
                                                                                                                                                                              var _valid69 = _errs604 === errors;
                                                                                                                                                                              valid219 = _valid69;
                                                                                                                                                                              if (valid219) {
                                                                                                                                                                                var props69 = {};
                                                                                                                                                                                props69.properties = true;
                                                                                                                                                                                props69.type = true;
                                                                                                                                                                              }
                                                                                                                                                                            }
                                                                                                                                                                            if (!valid219) {
                                                                                                                                                                              const err162 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/68/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                                                              if (vErrors === null) {
                                                                                                                                                                                vErrors = [err162];
                                                                                                                                                                              } else {
                                                                                                                                                                                vErrors.push(err162);
                                                                                                                                                                              }
                                                                                                                                                                              errors++;
                                                                                                                                                                              validate20.errors = vErrors;
                                                                                                                                                                              return false;
                                                                                                                                                                            }
                                                                                                                                                                            var valid6 = _errs600 === errors;
                                                                                                                                                                            if (valid6) {
                                                                                                                                                                              if (props1 !== true && props69 !== void 0) {
                                                                                                                                                                                if (props69 === true) {
                                                                                                                                                                                  props1 = true;
                                                                                                                                                                                } else {
                                                                                                                                                                                  props1 = props1 || {};
                                                                                                                                                                                  Object.assign(props1, props69);
                                                                                                                                                                                }
                                                                                                                                                                              }
                                                                                                                                                                              const _errs608 = errors;
                                                                                                                                                                              const _errs609 = errors;
                                                                                                                                                                              let valid222 = true;
                                                                                                                                                                              const _errs610 = errors;
                                                                                                                                                                              if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                                                if (data24.type !== void 0) {
                                                                                                                                                                                  if ("analyzer" !== data24.type) {
                                                                                                                                                                                    const err163 = {};
                                                                                                                                                                                    if (vErrors === null) {
                                                                                                                                                                                      vErrors = [err163];
                                                                                                                                                                                    } else {
                                                                                                                                                                                      vErrors.push(err163);
                                                                                                                                                                                    }
                                                                                                                                                                                    errors++;
                                                                                                                                                                                  }
                                                                                                                                                                                }
                                                                                                                                                                              }
                                                                                                                                                                              var _valid70 = _errs610 === errors;
                                                                                                                                                                              errors = _errs609;
                                                                                                                                                                              if (vErrors !== null) {
                                                                                                                                                                                if (_errs609) {
                                                                                                                                                                                  vErrors.length = _errs609;
                                                                                                                                                                                } else {
                                                                                                                                                                                  vErrors = null;
                                                                                                                                                                                }
                                                                                                                                                                              }
                                                                                                                                                                              if (_valid70) {
                                                                                                                                                                                const _errs612 = errors;
                                                                                                                                                                                if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                                                  if (data24.properties !== void 0) {
                                                                                                                                                                                    let data173 = data24.properties;
                                                                                                                                                                                    const _errs613 = errors;
                                                                                                                                                                                    if (errors === _errs613) {
                                                                                                                                                                                      if (data173 && typeof data173 == "object" && !Array.isArray(data173)) {
                                                                                                                                                                                        for (const key73 in data173) {
                                                                                                                                                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/69/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key73 }, message: "must NOT have additional properties" }];
                                                                                                                                                                                          return false;
                                                                                                                                                                                          break;
                                                                                                                                                                                        }
                                                                                                                                                                                      } else {
                                                                                                                                                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/69/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                                                                        return false;
                                                                                                                                                                                      }
                                                                                                                                                                                    }
                                                                                                                                                                                  }
                                                                                                                                                                                }
                                                                                                                                                                                var _valid70 = _errs612 === errors;
                                                                                                                                                                                valid222 = _valid70;
                                                                                                                                                                                if (valid222) {
                                                                                                                                                                                  var props70 = {};
                                                                                                                                                                                  props70.properties = true;
                                                                                                                                                                                  props70.type = true;
                                                                                                                                                                                }
                                                                                                                                                                              }
                                                                                                                                                                              if (!valid222) {
                                                                                                                                                                                const err164 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/69/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                                                                if (vErrors === null) {
                                                                                                                                                                                  vErrors = [err164];
                                                                                                                                                                                } else {
                                                                                                                                                                                  vErrors.push(err164);
                                                                                                                                                                                }
                                                                                                                                                                                errors++;
                                                                                                                                                                                validate20.errors = vErrors;
                                                                                                                                                                                return false;
                                                                                                                                                                              }
                                                                                                                                                                              var valid6 = _errs608 === errors;
                                                                                                                                                                              if (valid6) {
                                                                                                                                                                                if (props1 !== true && props70 !== void 0) {
                                                                                                                                                                                  if (props70 === true) {
                                                                                                                                                                                    props1 = true;
                                                                                                                                                                                  } else {
                                                                                                                                                                                    props1 = props1 || {};
                                                                                                                                                                                    Object.assign(props1, props70);
                                                                                                                                                                                  }
                                                                                                                                                                                }
                                                                                                                                                                                const _errs616 = errors;
                                                                                                                                                                                const _errs617 = errors;
                                                                                                                                                                                let valid225 = true;
                                                                                                                                                                                const _errs618 = errors;
                                                                                                                                                                                if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                                                  if (data24.type !== void 0) {
                                                                                                                                                                                    if ("supply12" !== data24.type) {
                                                                                                                                                                                      const err165 = {};
                                                                                                                                                                                      if (vErrors === null) {
                                                                                                                                                                                        vErrors = [err165];
                                                                                                                                                                                      } else {
                                                                                                                                                                                        vErrors.push(err165);
                                                                                                                                                                                      }
                                                                                                                                                                                      errors++;
                                                                                                                                                                                    }
                                                                                                                                                                                  }
                                                                                                                                                                                }
                                                                                                                                                                                var _valid71 = _errs618 === errors;
                                                                                                                                                                                errors = _errs617;
                                                                                                                                                                                if (vErrors !== null) {
                                                                                                                                                                                  if (_errs617) {
                                                                                                                                                                                    vErrors.length = _errs617;
                                                                                                                                                                                  } else {
                                                                                                                                                                                    vErrors = null;
                                                                                                                                                                                  }
                                                                                                                                                                                }
                                                                                                                                                                                if (_valid71) {
                                                                                                                                                                                  const _errs620 = errors;
                                                                                                                                                                                  if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                                                    if (data24.properties !== void 0) {
                                                                                                                                                                                      let data175 = data24.properties;
                                                                                                                                                                                      const _errs621 = errors;
                                                                                                                                                                                      if (errors === _errs621) {
                                                                                                                                                                                        if (data175 && typeof data175 == "object" && !Array.isArray(data175)) {
                                                                                                                                                                                          for (const key74 in data175) {
                                                                                                                                                                                            validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/70/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key74 }, message: "must NOT have additional properties" }];
                                                                                                                                                                                            return false;
                                                                                                                                                                                            break;
                                                                                                                                                                                          }
                                                                                                                                                                                        } else {
                                                                                                                                                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/70/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                                                                          return false;
                                                                                                                                                                                        }
                                                                                                                                                                                      }
                                                                                                                                                                                    }
                                                                                                                                                                                  }
                                                                                                                                                                                  var _valid71 = _errs620 === errors;
                                                                                                                                                                                  valid225 = _valid71;
                                                                                                                                                                                  if (valid225) {
                                                                                                                                                                                    var props71 = {};
                                                                                                                                                                                    props71.properties = true;
                                                                                                                                                                                    props71.type = true;
                                                                                                                                                                                  }
                                                                                                                                                                                }
                                                                                                                                                                                if (!valid225) {
                                                                                                                                                                                  const err166 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/70/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                                                                  if (vErrors === null) {
                                                                                                                                                                                    vErrors = [err166];
                                                                                                                                                                                  } else {
                                                                                                                                                                                    vErrors.push(err166);
                                                                                                                                                                                  }
                                                                                                                                                                                  errors++;
                                                                                                                                                                                  validate20.errors = vErrors;
                                                                                                                                                                                  return false;
                                                                                                                                                                                }
                                                                                                                                                                                var valid6 = _errs616 === errors;
                                                                                                                                                                                if (valid6) {
                                                                                                                                                                                  if (props1 !== true && props71 !== void 0) {
                                                                                                                                                                                    if (props71 === true) {
                                                                                                                                                                                      props1 = true;
                                                                                                                                                                                    } else {
                                                                                                                                                                                      props1 = props1 || {};
                                                                                                                                                                                      Object.assign(props1, props71);
                                                                                                                                                                                    }
                                                                                                                                                                                  }
                                                                                                                                                                                  const _errs624 = errors;
                                                                                                                                                                                  const _errs625 = errors;
                                                                                                                                                                                  let valid228 = true;
                                                                                                                                                                                  const _errs626 = errors;
                                                                                                                                                                                  if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                                                    if (data24.type !== void 0) {
                                                                                                                                                                                      if ("breadboard" !== data24.type) {
                                                                                                                                                                                        const err167 = {};
                                                                                                                                                                                        if (vErrors === null) {
                                                                                                                                                                                          vErrors = [err167];
                                                                                                                                                                                        } else {
                                                                                                                                                                                          vErrors.push(err167);
                                                                                                                                                                                        }
                                                                                                                                                                                        errors++;
                                                                                                                                                                                      }
                                                                                                                                                                                    }
                                                                                                                                                                                  }
                                                                                                                                                                                  var _valid72 = _errs626 === errors;
                                                                                                                                                                                  errors = _errs625;
                                                                                                                                                                                  if (vErrors !== null) {
                                                                                                                                                                                    if (_errs625) {
                                                                                                                                                                                      vErrors.length = _errs625;
                                                                                                                                                                                    } else {
                                                                                                                                                                                      vErrors = null;
                                                                                                                                                                                    }
                                                                                                                                                                                  }
                                                                                                                                                                                  if (_valid72) {
                                                                                                                                                                                    const _errs628 = errors;
                                                                                                                                                                                    if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                                                      if (data24.properties !== void 0) {
                                                                                                                                                                                        let data177 = data24.properties;
                                                                                                                                                                                        const _errs629 = errors;
                                                                                                                                                                                        if (errors === _errs629) {
                                                                                                                                                                                          if (data177 && typeof data177 == "object" && !Array.isArray(data177)) {
                                                                                                                                                                                            for (const key75 in data177) {
                                                                                                                                                                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/71/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key75 }, message: "must NOT have additional properties" }];
                                                                                                                                                                                              return false;
                                                                                                                                                                                              break;
                                                                                                                                                                                            }
                                                                                                                                                                                          } else {
                                                                                                                                                                                            validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/71/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                                                                            return false;
                                                                                                                                                                                          }
                                                                                                                                                                                        }
                                                                                                                                                                                      }
                                                                                                                                                                                    }
                                                                                                                                                                                    var _valid72 = _errs628 === errors;
                                                                                                                                                                                    valid228 = _valid72;
                                                                                                                                                                                    if (valid228) {
                                                                                                                                                                                      var props72 = {};
                                                                                                                                                                                      props72.properties = true;
                                                                                                                                                                                      props72.type = true;
                                                                                                                                                                                    }
                                                                                                                                                                                  }
                                                                                                                                                                                  if (!valid228) {
                                                                                                                                                                                    const err168 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/71/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                                                                    if (vErrors === null) {
                                                                                                                                                                                      vErrors = [err168];
                                                                                                                                                                                    } else {
                                                                                                                                                                                      vErrors.push(err168);
                                                                                                                                                                                    }
                                                                                                                                                                                    errors++;
                                                                                                                                                                                    validate20.errors = vErrors;
                                                                                                                                                                                    return false;
                                                                                                                                                                                  }
                                                                                                                                                                                  var valid6 = _errs624 === errors;
                                                                                                                                                                                  if (valid6) {
                                                                                                                                                                                    if (props1 !== true && props72 !== void 0) {
                                                                                                                                                                                      if (props72 === true) {
                                                                                                                                                                                        props1 = true;
                                                                                                                                                                                      } else {
                                                                                                                                                                                        props1 = props1 || {};
                                                                                                                                                                                        Object.assign(props1, props72);
                                                                                                                                                                                      }
                                                                                                                                                                                    }
                                                                                                                                                                                    const _errs632 = errors;
                                                                                                                                                                                    const _errs633 = errors;
                                                                                                                                                                                    let valid231 = true;
                                                                                                                                                                                    const _errs634 = errors;
                                                                                                                                                                                    if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                                                      if (data24.type !== void 0) {
                                                                                                                                                                                        if ("text" !== data24.type) {
                                                                                                                                                                                          const err169 = {};
                                                                                                                                                                                          if (vErrors === null) {
                                                                                                                                                                                            vErrors = [err169];
                                                                                                                                                                                          } else {
                                                                                                                                                                                            vErrors.push(err169);
                                                                                                                                                                                          }
                                                                                                                                                                                          errors++;
                                                                                                                                                                                        }
                                                                                                                                                                                      }
                                                                                                                                                                                    }
                                                                                                                                                                                    var _valid73 = _errs634 === errors;
                                                                                                                                                                                    errors = _errs633;
                                                                                                                                                                                    if (vErrors !== null) {
                                                                                                                                                                                      if (_errs633) {
                                                                                                                                                                                        vErrors.length = _errs633;
                                                                                                                                                                                      } else {
                                                                                                                                                                                        vErrors = null;
                                                                                                                                                                                      }
                                                                                                                                                                                    }
                                                                                                                                                                                    if (_valid73) {
                                                                                                                                                                                      const _errs636 = errors;
                                                                                                                                                                                      if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                                                                                                                                                        if (data24.properties !== void 0) {
                                                                                                                                                                                          let data179 = data24.properties;
                                                                                                                                                                                          const _errs637 = errors;
                                                                                                                                                                                          if (errors === _errs637) {
                                                                                                                                                                                            if (data179 && typeof data179 == "object" && !Array.isArray(data179)) {
                                                                                                                                                                                              const _errs639 = errors;
                                                                                                                                                                                              for (const key76 in data179) {
                                                                                                                                                                                                if (!(key76 === "text")) {
                                                                                                                                                                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/72/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key76 }, message: "must NOT have additional properties" }];
                                                                                                                                                                                                  return false;
                                                                                                                                                                                                  break;
                                                                                                                                                                                                }
                                                                                                                                                                                              }
                                                                                                                                                                                              if (_errs639 === errors) {
                                                                                                                                                                                                if (data179.text !== void 0) {
                                                                                                                                                                                                  let data180 = data179.text;
                                                                                                                                                                                                  const _errs640 = errors;
                                                                                                                                                                                                  if (errors === _errs640) {
                                                                                                                                                                                                    if (typeof data180 === "string") {
                                                                                                                                                                                                      if (func2(data180) > 200) {
                                                                                                                                                                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties/text", schemaPath: "#/properties/components/items/allOf/72/then/properties/properties/properties/text/maxLength", keyword: "maxLength", params: { limit: 200 }, message: "must NOT have more than 200 characters" }];
                                                                                                                                                                                                        return false;
                                                                                                                                                                                                      }
                                                                                                                                                                                                    } else {
                                                                                                                                                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties/text", schemaPath: "#/properties/components/items/allOf/72/then/properties/properties/properties/text/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                                                                                                                                                                      return false;
                                                                                                                                                                                                    }
                                                                                                                                                                                                  }
                                                                                                                                                                                                }
                                                                                                                                                                                              }
                                                                                                                                                                                            } else {
                                                                                                                                                                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/72/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                                                                                                                                                              return false;
                                                                                                                                                                                            }
                                                                                                                                                                                          }
                                                                                                                                                                                        }
                                                                                                                                                                                      }
                                                                                                                                                                                      var _valid73 = _errs636 === errors;
                                                                                                                                                                                      valid231 = _valid73;
                                                                                                                                                                                      if (valid231) {
                                                                                                                                                                                        var props73 = {};
                                                                                                                                                                                        props73.properties = true;
                                                                                                                                                                                        props73.type = true;
                                                                                                                                                                                      }
                                                                                                                                                                                    }
                                                                                                                                                                                    if (!valid231) {
                                                                                                                                                                                      const err170 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/72/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                                                                                                                                                                      if (vErrors === null) {
                                                                                                                                                                                        vErrors = [err170];
                                                                                                                                                                                      } else {
                                                                                                                                                                                        vErrors.push(err170);
                                                                                                                                                                                      }
                                                                                                                                                                                      errors++;
                                                                                                                                                                                      validate20.errors = vErrors;
                                                                                                                                                                                      return false;
                                                                                                                                                                                    }
                                                                                                                                                                                    var valid6 = _errs632 === errors;
                                                                                                                                                                                    if (valid6) {
                                                                                                                                                                                      if (props1 !== true && props73 !== void 0) {
                                                                                                                                                                                        if (props73 === true) {
                                                                                                                                                                                          props1 = true;
                                                                                                                                                                                        } else {
                                                                                                                                                                                          props1 = props1 || {};
                                                                                                                                                                                          Object.assign(props1, props73);
                                                                                                                                                                                        }
                                                                                                                                                                                      }
                                                                                                                                                                                    }
                                                                                                                                                                                  }
                                                                                                                                                                                }
                                                                                                                                                                              }
                                                                                                                                                                            }
                                                                                                                                                                          }
                                                                                                                                                                        }
                                                                                                                                                                      }
                                                                                                                                                                    }
                                                                                                                                                                  }
                                                                                                                                                                }
                                                                                                                                                              }
                                                                                                                                                            }
                                                                                                                                                          }
                                                                                                                                                        }
                                                                                                                                                      }
                                                                                                                                                    }
                                                                                                                                                  }
                                                                                                                                                }
                                                                                                                                              }
                                                                                                                                            }
                                                                                                                                          }
                                                                                                                                        }
                                                                                                                                      }
                                                                                                                                    }
                                                                                                                                  }
                                                                                                                                }
                                                                                                                              }
                                                                                                                            }
                                                                                                                          }
                                                                                                                        }
                                                                                                                      }
                                                                                                                    }
                                                                                                                  }
                                                                                                                }
                                                                                                              }
                                                                                                            }
                                                                                                          }
                                                                                                        }
                                                                                                      }
                                                                                                    }
                                                                                                  }
                                                                                                }
                                                                                              }
                                                                                            }
                                                                                          }
                                                                                        }
                                                                                      }
                                                                                    }
                                                                                  }
                                                                                }
                                                                              }
                                                                            }
                                                                          }
                                                                        }
                                                                      }
                                                                    }
                                                                  }
                                                                }
                                                              }
                                                            }
                                                          }
                                                        }
                                                      }
                                                    }
                                                  }
                                                }
                                              }
                                            }
                                          }
                                        }
                                      }
                                    }
                                    if (errors === _errs38) {
                                      if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                        let missing5;
                                        if (data24.id === void 0 && (missing5 = "id") || data24.type === void 0 && (missing5 = "type") || data24.modelVersion === void 0 && (missing5 = "modelVersion") || data24.position === void 0 && (missing5 = "position") || data24.rotation === void 0 && (missing5 = "rotation") || data24.properties === void 0 && (missing5 = "properties")) {
                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/required", keyword: "required", params: { missingProperty: missing5 }, message: "must have required property '" + missing5 + "'" }];
                                          return false;
                                        } else {
                                          const _errs642 = errors;
                                          for (const key77 in data24) {
                                            if (!(key77 === "id" || key77 === "type" || key77 === "modelVersion" || key77 === "position" || key77 === "rotation" || key77 === "properties")) {
                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key77 }, message: "must NOT have additional properties" }];
                                              return false;
                                              break;
                                            }
                                          }
                                          if (_errs642 === errors) {
                                            if (data24.id !== void 0) {
                                              let data181 = data24.id;
                                              const _errs643 = errors;
                                              if (errors === _errs643) {
                                                if (typeof data181 === "string") {
                                                  if (!pattern4.test(data181)) {
                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/id", schemaPath: "#/properties/components/items/properties/id/pattern", keyword: "pattern", params: { pattern: "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, message: 'must match pattern "^[A-Za-z][A-Za-z0-9_-]{0,63}$"' }];
                                                    return false;
                                                  }
                                                } else {
                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/id", schemaPath: "#/properties/components/items/properties/id/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                  return false;
                                                }
                                              }
                                              var valid235 = _errs643 === errors;
                                            } else {
                                              var valid235 = true;
                                            }
                                            if (valid235) {
                                              if (data24.type !== void 0) {
                                                let data182 = data24.type;
                                                const _errs645 = errors;
                                                if (!(data182 === "uno" || data182 === "nano" || data182 === "esp32" || data182 === "led" || data182 === "resistor" || data182 === "button" || data182 === "switch" || data182 === "buzzer" || data182 === "pir" || data182 === "potentiometer" || data182 === "photoresistor" || data182 === "ultrasonic" || data182 === "dht22" || data182 === "servo" || data182 === "stepper" || data182 === "a4988" || data182 === "relay" || data182 === "dc-motor" || data182 === "l298n" || data182 === "uln2003" || data182 === "stepper-unipolar" || data182 === "stepper-dual" || data182 === "relay-dpdt" || data182 === "ntc" || data182 === "ds18b20" || data182 === "bmp180" || data182 === "mpu6050" || data182 === "mq2" || data182 === "hx711" || data182 === "load-cell" || data182 === "ds1307" || data182 === "button-mini" || data182 === "dip-switch" || data182 === "keypad" || data182 === "joystick" || data182 === "slide-pot" || data182 === "encoder" || data182 === "rgb-led" || data182 === "led-bar" || data182 === "neopixel" || data182 === "led-ring" || data182 === "led-strip" || data182 === "led-matrix" || data182 === "neopixel-meter" || data182 === "nlsf595" || data182 === "lcd1602" || data182 === "lcd2004" || data182 === "lcd-i2c" || data182 === "oled" || data182 === "sh1107" || data182 === "nokia5110" || data182 === "tft" || data182 === "tft-touch" || data182 === "epaper" || data182 === "max7219" || data182 === "seven-segment" || data182 === "tm1637" || data182 === "tv" || data182 === "ir-receiver" || data182 === "ir-remote" || data182 === "rfid" || data182 === "microsd" || data182 === "74hc595" || data182 === "74hc165" || data182 === "gate-not" || data182 === "gate-and" || data182 === "gate-or" || data182 === "gate-xor" || data182 === "gate-nand" || data182 === "mux" || data182 === "flipflop" || data182 === "flipflop-dsr" || data182 === "clock" || data182 === "analyzer" || data182 === "supply12" || data182 === "breadboard" || data182 === "text")) {
                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/type", schemaPath: "#/properties/components/items/properties/type/enum", keyword: "enum", params: { allowedValues: schema31.properties.components.items.properties.type.enum }, message: "must be equal to one of the allowed values" }];
                                                  return false;
                                                }
                                                var valid235 = _errs645 === errors;
                                              } else {
                                                var valid235 = true;
                                              }
                                              if (valid235) {
                                                if (data24.modelVersion !== void 0) {
                                                  const _errs646 = errors;
                                                  if ("1.0.0" !== data24.modelVersion) {
                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/modelVersion", schemaPath: "#/properties/components/items/properties/modelVersion/const", keyword: "const", params: { allowedValue: "1.0.0" }, message: "must be equal to constant" }];
                                                    return false;
                                                  }
                                                  var valid235 = _errs646 === errors;
                                                } else {
                                                  var valid235 = true;
                                                }
                                                if (valid235) {
                                                  if (data24.position !== void 0) {
                                                    let data184 = data24.position;
                                                    const _errs647 = errors;
                                                    if (errors === _errs647) {
                                                      if (data184 && typeof data184 == "object" && !Array.isArray(data184)) {
                                                        let missing6;
                                                        if (data184.x === void 0 && (missing6 = "x") || data184.y === void 0 && (missing6 = "y")) {
                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position", schemaPath: "#/properties/components/items/properties/position/required", keyword: "required", params: { missingProperty: missing6 }, message: "must have required property '" + missing6 + "'" }];
                                                          return false;
                                                        } else {
                                                          const _errs649 = errors;
                                                          for (const key78 in data184) {
                                                            if (!(key78 === "x" || key78 === "y")) {
                                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position", schemaPath: "#/properties/components/items/properties/position/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key78 }, message: "must NOT have additional properties" }];
                                                              return false;
                                                              break;
                                                            }
                                                          }
                                                          if (_errs649 === errors) {
                                                            if (data184.x !== void 0) {
                                                              let data185 = data184.x;
                                                              const _errs650 = errors;
                                                              if (errors === _errs650) {
                                                                if (typeof data185 == "number" && isFinite(data185)) {
                                                                  if (data185 > 1e5 || isNaN(data185)) {
                                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position/x", schemaPath: "#/properties/components/items/properties/position/properties/x/maximum", keyword: "maximum", params: { comparison: "<=", limit: 1e5 }, message: "must be <= 100000" }];
                                                                    return false;
                                                                  } else {
                                                                    if (data185 < -1e5 || isNaN(data185)) {
                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position/x", schemaPath: "#/properties/components/items/properties/position/properties/x/minimum", keyword: "minimum", params: { comparison: ">=", limit: -1e5 }, message: "must be >= -100000" }];
                                                                      return false;
                                                                    }
                                                                  }
                                                                } else {
                                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position/x", schemaPath: "#/properties/components/items/properties/position/properties/x/type", keyword: "type", params: { type: "number" }, message: "must be number" }];
                                                                  return false;
                                                                }
                                                              }
                                                              var valid236 = _errs650 === errors;
                                                            } else {
                                                              var valid236 = true;
                                                            }
                                                            if (valid236) {
                                                              if (data184.y !== void 0) {
                                                                let data186 = data184.y;
                                                                const _errs652 = errors;
                                                                if (errors === _errs652) {
                                                                  if (typeof data186 == "number" && isFinite(data186)) {
                                                                    if (data186 > 1e5 || isNaN(data186)) {
                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position/y", schemaPath: "#/properties/components/items/properties/position/properties/y/maximum", keyword: "maximum", params: { comparison: "<=", limit: 1e5 }, message: "must be <= 100000" }];
                                                                      return false;
                                                                    } else {
                                                                      if (data186 < -1e5 || isNaN(data186)) {
                                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position/y", schemaPath: "#/properties/components/items/properties/position/properties/y/minimum", keyword: "minimum", params: { comparison: ">=", limit: -1e5 }, message: "must be >= -100000" }];
                                                                        return false;
                                                                      }
                                                                    }
                                                                  } else {
                                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position/y", schemaPath: "#/properties/components/items/properties/position/properties/y/type", keyword: "type", params: { type: "number" }, message: "must be number" }];
                                                                    return false;
                                                                  }
                                                                }
                                                                var valid236 = _errs652 === errors;
                                                              } else {
                                                                var valid236 = true;
                                                              }
                                                            }
                                                          }
                                                        }
                                                      } else {
                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position", schemaPath: "#/properties/components/items/properties/position/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                        return false;
                                                      }
                                                    }
                                                    var valid235 = _errs647 === errors;
                                                  } else {
                                                    var valid235 = true;
                                                  }
                                                  if (valid235) {
                                                    if (data24.rotation !== void 0) {
                                                      let data187 = data24.rotation;
                                                      const _errs654 = errors;
                                                      if (!(data187 === 0 || data187 === 90 || data187 === 180 || data187 === 270)) {
                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/rotation", schemaPath: "#/properties/components/items/properties/rotation/enum", keyword: "enum", params: { allowedValues: schema31.properties.components.items.properties.rotation.enum }, message: "must be equal to one of the allowed values" }];
                                                        return false;
                                                      }
                                                      var valid235 = _errs654 === errors;
                                                    } else {
                                                      var valid235 = true;
                                                    }
                                                    if (valid235) {
                                                      if (data24.properties !== void 0) {
                                                        let data188 = data24.properties;
                                                        const _errs655 = errors;
                                                        if (!(data188 && typeof data188 == "object" && !Array.isArray(data188))) {
                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                          return false;
                                                        }
                                                        var valid235 = _errs655 === errors;
                                                      } else {
                                                        var valid235 = true;
                                                      }
                                                    }
                                                  }
                                                }
                                              }
                                            }
                                          }
                                        }
                                      } else {
                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                        return false;
                                      }
                                    }
                                    var valid5 = _errs38 === errors;
                                    if (!valid5) {
                                      break;
                                    }
                                  }
                                }
                              }
                            } else {
                              validate20.errors = [{ instancePath: instancePath + "/components", schemaPath: "#/properties/components/type", keyword: "type", params: { type: "array" }, message: "must be array" }];
                              return false;
                            }
                          }
                          var valid0 = _errs36 === errors;
                        } else {
                          var valid0 = true;
                        }
                        if (valid0) {
                          if (data.wires !== void 0) {
                            let data189 = data.wires;
                            const _errs657 = errors;
                            if (errors === _errs657) {
                              if (Array.isArray(data189)) {
                                if (data189.length > 200) {
                                  validate20.errors = [{ instancePath: instancePath + "/wires", schemaPath: "#/properties/wires/maxItems", keyword: "maxItems", params: { limit: 200 }, message: "must NOT have more than 200 items" }];
                                  return false;
                                } else {
                                  var valid237 = true;
                                  const len1 = data189.length;
                                  for (let i1 = 0; i1 < len1; i1++) {
                                    let data190 = data189[i1];
                                    const _errs659 = errors;
                                    if (errors === _errs659) {
                                      if (data190 && typeof data190 == "object" && !Array.isArray(data190)) {
                                        let missing7;
                                        if (data190.id === void 0 && (missing7 = "id") || data190.from === void 0 && (missing7 = "from") || data190.to === void 0 && (missing7 = "to")) {
                                          validate20.errors = [{ instancePath: instancePath + "/wires/" + i1, schemaPath: "#/properties/wires/items/required", keyword: "required", params: { missingProperty: missing7 }, message: "must have required property '" + missing7 + "'" }];
                                          return false;
                                        } else {
                                          const _errs661 = errors;
                                          for (const key79 in data190) {
                                            if (!(key79 === "id" || key79 === "from" || key79 === "to")) {
                                              validate20.errors = [{ instancePath: instancePath + "/wires/" + i1, schemaPath: "#/properties/wires/items/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key79 }, message: "must NOT have additional properties" }];
                                              return false;
                                              break;
                                            }
                                          }
                                          if (_errs661 === errors) {
                                            if (data190.id !== void 0) {
                                              let data191 = data190.id;
                                              const _errs662 = errors;
                                              if (errors === _errs662) {
                                                if (typeof data191 === "string") {
                                                  if (!pattern4.test(data191)) {
                                                    validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/id", schemaPath: "#/properties/wires/items/properties/id/pattern", keyword: "pattern", params: { pattern: "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, message: 'must match pattern "^[A-Za-z][A-Za-z0-9_-]{0,63}$"' }];
                                                    return false;
                                                  }
                                                } else {
                                                  validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/id", schemaPath: "#/properties/wires/items/properties/id/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                  return false;
                                                }
                                              }
                                              var valid238 = _errs662 === errors;
                                            } else {
                                              var valid238 = true;
                                            }
                                            if (valid238) {
                                              if (data190.from !== void 0) {
                                                let data192 = data190.from;
                                                const _errs664 = errors;
                                                if (errors === _errs664) {
                                                  if (data192 && typeof data192 == "object" && !Array.isArray(data192)) {
                                                    let missing8;
                                                    if (data192.componentId === void 0 && (missing8 = "componentId") || data192.pinId === void 0 && (missing8 = "pinId")) {
                                                      validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from", schemaPath: "#/properties/wires/items/properties/from/required", keyword: "required", params: { missingProperty: missing8 }, message: "must have required property '" + missing8 + "'" }];
                                                      return false;
                                                    } else {
                                                      const _errs666 = errors;
                                                      for (const key80 in data192) {
                                                        if (!(key80 === "componentId" || key80 === "pinId")) {
                                                          validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from", schemaPath: "#/properties/wires/items/properties/from/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key80 }, message: "must NOT have additional properties" }];
                                                          return false;
                                                          break;
                                                        }
                                                      }
                                                      if (_errs666 === errors) {
                                                        if (data192.componentId !== void 0) {
                                                          let data193 = data192.componentId;
                                                          const _errs667 = errors;
                                                          if (errors === _errs667) {
                                                            if (typeof data193 === "string") {
                                                              if (!pattern4.test(data193)) {
                                                                validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from/componentId", schemaPath: "#/properties/wires/items/properties/from/properties/componentId/pattern", keyword: "pattern", params: { pattern: "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, message: 'must match pattern "^[A-Za-z][A-Za-z0-9_-]{0,63}$"' }];
                                                                return false;
                                                              }
                                                            } else {
                                                              validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from/componentId", schemaPath: "#/properties/wires/items/properties/from/properties/componentId/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                              return false;
                                                            }
                                                          }
                                                          var valid239 = _errs667 === errors;
                                                        } else {
                                                          var valid239 = true;
                                                        }
                                                        if (valid239) {
                                                          if (data192.pinId !== void 0) {
                                                            let data194 = data192.pinId;
                                                            const _errs669 = errors;
                                                            if (errors === _errs669) {
                                                              if (typeof data194 === "string") {
                                                                if (func2(data194) > 16) {
                                                                  validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from/pinId", schemaPath: "#/properties/wires/items/properties/from/properties/pinId/maxLength", keyword: "maxLength", params: { limit: 16 }, message: "must NOT have more than 16 characters" }];
                                                                  return false;
                                                                } else {
                                                                  if (func2(data194) < 1) {
                                                                    validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from/pinId", schemaPath: "#/properties/wires/items/properties/from/properties/pinId/minLength", keyword: "minLength", params: { limit: 1 }, message: "must NOT have fewer than 1 characters" }];
                                                                    return false;
                                                                  }
                                                                }
                                                              } else {
                                                                validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from/pinId", schemaPath: "#/properties/wires/items/properties/from/properties/pinId/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                                return false;
                                                              }
                                                            }
                                                            var valid239 = _errs669 === errors;
                                                          } else {
                                                            var valid239 = true;
                                                          }
                                                        }
                                                      }
                                                    }
                                                  } else {
                                                    validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from", schemaPath: "#/properties/wires/items/properties/from/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                    return false;
                                                  }
                                                }
                                                var valid238 = _errs664 === errors;
                                              } else {
                                                var valid238 = true;
                                              }
                                              if (valid238) {
                                                if (data190.to !== void 0) {
                                                  let data195 = data190.to;
                                                  const _errs671 = errors;
                                                  if (errors === _errs671) {
                                                    if (data195 && typeof data195 == "object" && !Array.isArray(data195)) {
                                                      let missing9;
                                                      if (data195.componentId === void 0 && (missing9 = "componentId") || data195.pinId === void 0 && (missing9 = "pinId")) {
                                                        validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to", schemaPath: "#/properties/wires/items/properties/to/required", keyword: "required", params: { missingProperty: missing9 }, message: "must have required property '" + missing9 + "'" }];
                                                        return false;
                                                      } else {
                                                        const _errs673 = errors;
                                                        for (const key81 in data195) {
                                                          if (!(key81 === "componentId" || key81 === "pinId")) {
                                                            validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to", schemaPath: "#/properties/wires/items/properties/to/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key81 }, message: "must NOT have additional properties" }];
                                                            return false;
                                                            break;
                                                          }
                                                        }
                                                        if (_errs673 === errors) {
                                                          if (data195.componentId !== void 0) {
                                                            let data196 = data195.componentId;
                                                            const _errs674 = errors;
                                                            if (errors === _errs674) {
                                                              if (typeof data196 === "string") {
                                                                if (!pattern4.test(data196)) {
                                                                  validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to/componentId", schemaPath: "#/properties/wires/items/properties/to/properties/componentId/pattern", keyword: "pattern", params: { pattern: "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, message: 'must match pattern "^[A-Za-z][A-Za-z0-9_-]{0,63}$"' }];
                                                                  return false;
                                                                }
                                                              } else {
                                                                validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to/componentId", schemaPath: "#/properties/wires/items/properties/to/properties/componentId/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                                return false;
                                                              }
                                                            }
                                                            var valid240 = _errs674 === errors;
                                                          } else {
                                                            var valid240 = true;
                                                          }
                                                          if (valid240) {
                                                            if (data195.pinId !== void 0) {
                                                              let data197 = data195.pinId;
                                                              const _errs676 = errors;
                                                              if (errors === _errs676) {
                                                                if (typeof data197 === "string") {
                                                                  if (func2(data197) > 16) {
                                                                    validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to/pinId", schemaPath: "#/properties/wires/items/properties/to/properties/pinId/maxLength", keyword: "maxLength", params: { limit: 16 }, message: "must NOT have more than 16 characters" }];
                                                                    return false;
                                                                  } else {
                                                                    if (func2(data197) < 1) {
                                                                      validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to/pinId", schemaPath: "#/properties/wires/items/properties/to/properties/pinId/minLength", keyword: "minLength", params: { limit: 1 }, message: "must NOT have fewer than 1 characters" }];
                                                                      return false;
                                                                    }
                                                                  }
                                                                } else {
                                                                  validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to/pinId", schemaPath: "#/properties/wires/items/properties/to/properties/pinId/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                                  return false;
                                                                }
                                                              }
                                                              var valid240 = _errs676 === errors;
                                                            } else {
                                                              var valid240 = true;
                                                            }
                                                          }
                                                        }
                                                      }
                                                    } else {
                                                      validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to", schemaPath: "#/properties/wires/items/properties/to/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                      return false;
                                                    }
                                                  }
                                                  var valid238 = _errs671 === errors;
                                                } else {
                                                  var valid238 = true;
                                                }
                                              }
                                            }
                                          }
                                        }
                                      } else {
                                        validate20.errors = [{ instancePath: instancePath + "/wires/" + i1, schemaPath: "#/properties/wires/items/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                        return false;
                                      }
                                    }
                                    var valid237 = _errs659 === errors;
                                    if (!valid237) {
                                      break;
                                    }
                                  }
                                }
                              } else {
                                validate20.errors = [{ instancePath: instancePath + "/wires", schemaPath: "#/properties/wires/type", keyword: "type", params: { type: "array" }, message: "must be array" }];
                                return false;
                              }
                            }
                            var valid0 = _errs657 === errors;
                          } else {
                            var valid0 = true;
                          }
                          if (valid0) {
                            if (data.firmware !== void 0) {
                              let data198 = data.firmware;
                              const _errs678 = errors;
                              if (errors === _errs678) {
                                if (data198 && typeof data198 == "object" && !Array.isArray(data198)) {
                                  let missing10;
                                  if (data198.entrypoint === void 0 && (missing10 = "entrypoint") || data198.files === void 0 && (missing10 = "files") || data198.target === void 0 && (missing10 = "target") || data198.toolchainProfile === void 0 && (missing10 = "toolchainProfile")) {
                                    validate20.errors = [{ instancePath: instancePath + "/firmware", schemaPath: "#/properties/firmware/required", keyword: "required", params: { missingProperty: missing10 }, message: "must have required property '" + missing10 + "'" }];
                                    return false;
                                  } else {
                                    const _errs680 = errors;
                                    for (const key82 in data198) {
                                      if (!(key82 === "entrypoint" || key82 === "files" || key82 === "target" || key82 === "toolchainProfile")) {
                                        validate20.errors = [{ instancePath: instancePath + "/firmware", schemaPath: "#/properties/firmware/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key82 }, message: "must NOT have additional properties" }];
                                        return false;
                                        break;
                                      }
                                    }
                                    if (_errs680 === errors) {
                                      if (data198.entrypoint !== void 0) {
                                        const _errs681 = errors;
                                        if ("sketch.ino" !== data198.entrypoint) {
                                          validate20.errors = [{ instancePath: instancePath + "/firmware/entrypoint", schemaPath: "#/properties/firmware/properties/entrypoint/const", keyword: "const", params: { allowedValue: "sketch.ino" }, message: "must be equal to constant" }];
                                          return false;
                                        }
                                        var valid241 = _errs681 === errors;
                                      } else {
                                        var valid241 = true;
                                      }
                                      if (valid241) {
                                        if (data198.files !== void 0) {
                                          let data200 = data198.files;
                                          const _errs682 = errors;
                                          if (errors === _errs682) {
                                            if (Array.isArray(data200)) {
                                              if (data200.length > 1) {
                                                validate20.errors = [{ instancePath: instancePath + "/firmware/files", schemaPath: "#/properties/firmware/properties/files/maxItems", keyword: "maxItems", params: { limit: 1 }, message: "must NOT have more than 1 items" }];
                                                return false;
                                              } else {
                                                if (data200.length < 1) {
                                                  validate20.errors = [{ instancePath: instancePath + "/firmware/files", schemaPath: "#/properties/firmware/properties/files/minItems", keyword: "minItems", params: { limit: 1 }, message: "must NOT have fewer than 1 items" }];
                                                  return false;
                                                } else {
                                                  var valid242 = true;
                                                  const len2 = data200.length;
                                                  for (let i2 = 0; i2 < len2; i2++) {
                                                    let data201 = data200[i2];
                                                    const _errs684 = errors;
                                                    if (errors === _errs684) {
                                                      if (data201 && typeof data201 == "object" && !Array.isArray(data201)) {
                                                        let missing11;
                                                        if (data201.path === void 0 && (missing11 = "path") || data201.content === void 0 && (missing11 = "content")) {
                                                          validate20.errors = [{ instancePath: instancePath + "/firmware/files/" + i2, schemaPath: "#/properties/firmware/properties/files/items/required", keyword: "required", params: { missingProperty: missing11 }, message: "must have required property '" + missing11 + "'" }];
                                                          return false;
                                                        } else {
                                                          const _errs686 = errors;
                                                          for (const key83 in data201) {
                                                            if (!(key83 === "path" || key83 === "content")) {
                                                              validate20.errors = [{ instancePath: instancePath + "/firmware/files/" + i2, schemaPath: "#/properties/firmware/properties/files/items/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key83 }, message: "must NOT have additional properties" }];
                                                              return false;
                                                              break;
                                                            }
                                                          }
                                                          if (_errs686 === errors) {
                                                            if (data201.path !== void 0) {
                                                              const _errs687 = errors;
                                                              if ("sketch.ino" !== data201.path) {
                                                                validate20.errors = [{ instancePath: instancePath + "/firmware/files/" + i2 + "/path", schemaPath: "#/properties/firmware/properties/files/items/properties/path/const", keyword: "const", params: { allowedValue: "sketch.ino" }, message: "must be equal to constant" }];
                                                                return false;
                                                              }
                                                              var valid243 = _errs687 === errors;
                                                            } else {
                                                              var valid243 = true;
                                                            }
                                                            if (valid243) {
                                                              if (data201.content !== void 0) {
                                                                let data203 = data201.content;
                                                                const _errs688 = errors;
                                                                if (errors === _errs688) {
                                                                  if (typeof data203 === "string") {
                                                                    if (func2(data203) > 65536) {
                                                                      validate20.errors = [{ instancePath: instancePath + "/firmware/files/" + i2 + "/content", schemaPath: "#/properties/firmware/properties/files/items/properties/content/maxLength", keyword: "maxLength", params: { limit: 65536 }, message: "must NOT have more than 65536 characters" }];
                                                                      return false;
                                                                    }
                                                                  } else {
                                                                    validate20.errors = [{ instancePath: instancePath + "/firmware/files/" + i2 + "/content", schemaPath: "#/properties/firmware/properties/files/items/properties/content/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                                    return false;
                                                                  }
                                                                }
                                                                var valid243 = _errs688 === errors;
                                                              } else {
                                                                var valid243 = true;
                                                              }
                                                            }
                                                          }
                                                        }
                                                      } else {
                                                        validate20.errors = [{ instancePath: instancePath + "/firmware/files/" + i2, schemaPath: "#/properties/firmware/properties/files/items/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                        return false;
                                                      }
                                                    }
                                                    var valid242 = _errs684 === errors;
                                                    if (!valid242) {
                                                      break;
                                                    }
                                                  }
                                                }
                                              }
                                            } else {
                                              validate20.errors = [{ instancePath: instancePath + "/firmware/files", schemaPath: "#/properties/firmware/properties/files/type", keyword: "type", params: { type: "array" }, message: "must be array" }];
                                              return false;
                                            }
                                          }
                                          var valid241 = _errs682 === errors;
                                        } else {
                                          var valid241 = true;
                                        }
                                        if (valid241) {
                                          if (data198.target !== void 0) {
                                            let data204 = data198.target;
                                            const _errs690 = errors;
                                            if (!(data204 === "arduino:avr:uno" || data204 === "arduino:avr:nano" || data204 === "esp32:esp32:esp32" || data204 === "arduino:avr:nano:cpu=atmega328")) {
                                              validate20.errors = [{ instancePath: instancePath + "/firmware/target", schemaPath: "#/properties/firmware/properties/target/enum", keyword: "enum", params: { allowedValues: schema31.properties.firmware.properties.target.enum }, message: "must be equal to one of the allowed values" }];
                                              return false;
                                            }
                                            var valid241 = _errs690 === errors;
                                          } else {
                                            var valid241 = true;
                                          }
                                          if (valid241) {
                                            if (data198.toolchainProfile !== void 0) {
                                              const _errs691 = errors;
                                              if ("arduino-cli-1.5.1_avr-1.8.8" !== data198.toolchainProfile) {
                                                validate20.errors = [{ instancePath: instancePath + "/firmware/toolchainProfile", schemaPath: "#/properties/firmware/properties/toolchainProfile/const", keyword: "const", params: { allowedValue: "arduino-cli-1.5.1_avr-1.8.8" }, message: "must be equal to constant" }];
                                                return false;
                                              }
                                              var valid241 = _errs691 === errors;
                                            } else {
                                              var valid241 = true;
                                            }
                                          }
                                        }
                                      }
                                    }
                                  }
                                } else {
                                  validate20.errors = [{ instancePath: instancePath + "/firmware", schemaPath: "#/properties/firmware/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                  return false;
                                }
                              }
                              var valid0 = _errs678 === errors;
                            } else {
                              var valid0 = true;
                            }
                            if (valid0) {
                              if (data.simulation !== void 0) {
                                let data206 = data.simulation;
                                const _errs692 = errors;
                                if (errors === _errs692) {
                                  if (data206 && typeof data206 == "object" && !Array.isArray(data206)) {
                                    let missing12;
                                    if (data206.maxCycles === void 0 && (missing12 = "maxCycles")) {
                                      validate20.errors = [{ instancePath: instancePath + "/simulation", schemaPath: "#/properties/simulation/required", keyword: "required", params: { missingProperty: missing12 }, message: "must have required property '" + missing12 + "'" }];
                                      return false;
                                    } else {
                                      const _errs694 = errors;
                                      for (const key84 in data206) {
                                        if (!(key84 === "maxCycles")) {
                                          validate20.errors = [{ instancePath: instancePath + "/simulation", schemaPath: "#/properties/simulation/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key84 }, message: "must NOT have additional properties" }];
                                          return false;
                                          break;
                                        }
                                      }
                                      if (_errs694 === errors) {
                                        if (data206.maxCycles !== void 0) {
                                          let data207 = data206.maxCycles;
                                          const _errs695 = errors;
                                          if (errors === _errs695) {
                                            if (typeof data207 === "string") {
                                              if (func2(data207) > 9) {
                                                validate20.errors = [{ instancePath: instancePath + "/simulation/maxCycles", schemaPath: "#/properties/simulation/properties/maxCycles/maxLength", keyword: "maxLength", params: { limit: 9 }, message: "must NOT have more than 9 characters" }];
                                                return false;
                                              } else {
                                                if (!pattern9.test(data207)) {
                                                  validate20.errors = [{ instancePath: instancePath + "/simulation/maxCycles", schemaPath: "#/properties/simulation/properties/maxCycles/pattern", keyword: "pattern", params: { pattern: "^[1-9][0-9]*$" }, message: 'must match pattern "^[1-9][0-9]*$"' }];
                                                  return false;
                                                }
                                              }
                                            } else {
                                              validate20.errors = [{ instancePath: instancePath + "/simulation/maxCycles", schemaPath: "#/properties/simulation/properties/maxCycles/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                              return false;
                                            }
                                          }
                                        }
                                      }
                                    }
                                  } else {
                                    validate20.errors = [{ instancePath: instancePath + "/simulation", schemaPath: "#/properties/simulation/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                    return false;
                                  }
                                }
                                var valid0 = _errs692 === errors;
                              } else {
                                var valid0 = true;
                              }
                              if (valid0) {
                                if (data.extensions !== void 0) {
                                  let data208 = data.extensions;
                                  const _errs697 = errors;
                                  if (errors === _errs697) {
                                    if (data208 && typeof data208 == "object" && !Array.isArray(data208)) {
                                      if (Object.keys(data208).length > 32) {
                                        validate20.errors = [{ instancePath: instancePath + "/extensions", schemaPath: "#/properties/extensions/maxProperties", keyword: "maxProperties", params: { limit: 32 }, message: "must NOT have more than 32 properties" }];
                                        return false;
                                      } else {
                                        for (const key85 in data208) {
                                          if (!pattern10.test(key85)) {
                                            validate20.errors = [{ instancePath: instancePath + "/extensions", schemaPath: "#/properties/extensions/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key85 }, message: "must NOT have additional properties" }];
                                            return false;
                                            break;
                                          }
                                        }
                                      }
                                    } else {
                                      validate20.errors = [{ instancePath: instancePath + "/extensions", schemaPath: "#/properties/extensions/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                      return false;
                                    }
                                  }
                                  var valid0 = _errs697 === errors;
                                } else {
                                  var valid0 = true;
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        } else {
          validate20.errors = [{ instancePath, schemaPath: "#/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
          return false;
        }
      }
      validate20.errors = vErrors;
      return errors === 0;
    }
    validate20.evaluated = { "props": true, "dynamicProps": false, "dynamicItems": false };
  }
});
export default require_schema();
