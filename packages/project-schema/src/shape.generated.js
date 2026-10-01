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
    var schema31 = { "$schema": "https://json-schema.org/draft/2020-12/schema", "$id": "https://circuit-studio.invalid/schemas/project/v1", "type": "object", "properties": { "schemaVersion": { "const": 1 }, "id": { "type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, "revision": { "type": "integer", "minimum": 1, "maximum": 9007199254740991 }, "title": { "type": "string", "minLength": 1, "maxLength": 200 }, "board": { "type": "object", "oneOf": [{ "properties": { "profile": { "const": "uno-digital-poc-v1" }, "mcu": { "const": "atmega328p" }, "clockHz": { "const": 16e6 }, "flashBytes": { "const": 32768 }, "sramBytes": { "const": 2048 }, "applicationBytes": { "const": 32256 } }, "required": ["profile", "mcu", "clockHz", "flashBytes", "sramBytes", "applicationBytes"], "additionalProperties": false }, { "properties": { "profile": { "const": "nano-digital-poc-v1" }, "mcu": { "const": "atmega328p" }, "clockHz": { "const": 16e6 }, "flashBytes": { "const": 32768 }, "sramBytes": { "const": 2048 }, "applicationBytes": { "const": 32256 } }, "required": ["profile", "mcu", "clockHz", "flashBytes", "sramBytes", "applicationBytes"], "additionalProperties": false }, { "properties": { "profile": { "const": "esp32-digital-poc-v1" }, "mcu": { "const": "esp32" }, "clockHz": { "const": 24e7 }, "flashBytes": { "const": 4194304 }, "sramBytes": { "const": 524288 }, "applicationBytes": { "const": 1310720 } }, "required": ["profile", "mcu", "clockHz", "flashBytes", "sramBytes", "applicationBytes"], "additionalProperties": false }] }, "components": { "type": "array", "minItems": 1, "maxItems": 100, "items": { "type": "object", "properties": { "id": { "type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, "type": { "enum": ["uno", "nano", "esp32", "led", "resistor", "button", "switch", "buzzer", "pir", "potentiometer", "photoresistor", "ultrasonic", "dht22"] }, "modelVersion": { "const": "1.0.0" }, "position": { "type": "object", "properties": { "x": { "type": "number", "minimum": -1e5, "maximum": 1e5 }, "y": { "type": "number", "minimum": -1e5, "maximum": 1e5 } }, "required": ["x", "y"], "additionalProperties": false }, "rotation": { "enum": [0, 90, 180, 270] }, "properties": { "type": "object" } }, "required": ["id", "type", "modelVersion", "position", "rotation", "properties"], "additionalProperties": false, "allOf": [{ "if": { "properties": { "type": { "const": "resistor" } } }, "then": { "properties": { "properties": { "type": "object", "properties": { "resistanceOhms": { "const": 220 } }, "required": ["resistanceOhms"], "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "led" } } }, "then": { "properties": { "properties": { "type": "object", "properties": { "color": { "enum": ["red", "green", "blue", "yellow"] } }, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "switch" } } }, "then": { "properties": { "properties": { "type": "object", "properties": { "closed": { "type": "boolean" } }, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "pir" } } }, "then": { "properties": { "properties": { "type": "object", "properties": { "motion": { "type": "boolean" } }, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "potentiometer" } } }, "then": { "properties": { "properties": { "type": "object", "properties": { "value": { "type": "number", "minimum": 0, "maximum": 1023 } }, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "photoresistor" } } }, "then": { "properties": { "properties": { "type": "object", "properties": { "lux": { "type": "number", "minimum": 0, "maximum": 1e4 } }, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "ultrasonic" } } }, "then": { "properties": { "properties": { "type": "object", "properties": { "distanceCm": { "type": "number", "minimum": 2, "maximum": 400 } }, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "dht22" } } }, "then": { "properties": { "properties": { "type": "object", "properties": { "temperatureC": { "type": "number" }, "humidityPercent": { "type": "number", "minimum": 0, "maximum": 100 } }, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "enum": ["uno", "nano", "esp32", "button", "buzzer"] } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "required": [], "additionalProperties": false } } } }] } }, "wires": { "type": "array", "maxItems": 200, "items": { "type": "object", "properties": { "id": { "type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, "from": { "type": "object", "properties": { "componentId": { "type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, "pinId": { "type": "string", "minLength": 1, "maxLength": 16 } }, "required": ["componentId", "pinId"], "additionalProperties": false }, "to": { "type": "object", "properties": { "componentId": { "type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, "pinId": { "type": "string", "minLength": 1, "maxLength": 16 } }, "required": ["componentId", "pinId"], "additionalProperties": false } }, "required": ["id", "from", "to"], "additionalProperties": false } }, "firmware": { "type": "object", "properties": { "entrypoint": { "const": "sketch.ino" }, "files": { "type": "array", "minItems": 1, "maxItems": 1, "items": { "type": "object", "properties": { "path": { "const": "sketch.ino" }, "content": { "type": "string", "maxLength": 65536 } }, "required": ["path", "content"], "additionalProperties": false } }, "target": { "enum": ["arduino:avr:uno", "arduino:avr:nano", "esp32:esp32:esp32"] }, "toolchainProfile": { "const": "arduino-cli-1.5.1_avr-1.8.8" } }, "required": ["entrypoint", "files", "target", "toolchainProfile"], "additionalProperties": false }, "simulation": { "type": "object", "properties": { "maxCycles": { "type": "string", "pattern": "^[1-9][0-9]*$", "maxLength": 9 } }, "required": ["maxCycles"], "additionalProperties": false }, "extensions": { "type": "object", "maxProperties": 32, "patternProperties": { "^[a-zA-Z0-9.-]+:[a-zA-Z0-9._-]+$": {} }, "additionalProperties": false } }, "required": ["schemaVersion", "id", "revision", "title", "board", "components", "wires", "firmware", "simulation"], "additionalProperties": false };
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
                                          const _errs27 = errors;
                                          if (32256 !== data4.applicationBytes) {
                                            const err15 = { instancePath: instancePath + "/board/applicationBytes", schemaPath: "#/properties/board/oneOf/1/properties/applicationBytes/const", keyword: "const", params: { allowedValue: 32256 }, message: "must be equal to constant" };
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
                                          const _errs128 = errors;
                                          for (const key13 in data24) {
                                            if (!(key13 === "id" || key13 === "type" || key13 === "modelVersion" || key13 === "position" || key13 === "rotation" || key13 === "properties")) {
                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key13 }, message: "must NOT have additional properties" }];
                                              return false;
                                              break;
                                            }
                                          }
                                          if (_errs128 === errors) {
                                            if (data24.id !== void 0) {
                                              let data52 = data24.id;
                                              const _errs129 = errors;
                                              if (errors === _errs129) {
                                                if (typeof data52 === "string") {
                                                  if (!pattern4.test(data52)) {
                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/id", schemaPath: "#/properties/components/items/properties/id/pattern", keyword: "pattern", params: { pattern: "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, message: 'must match pattern "^[A-Za-z][A-Za-z0-9_-]{0,63}$"' }];
                                                    return false;
                                                  }
                                                } else {
                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/id", schemaPath: "#/properties/components/items/properties/id/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                  return false;
                                                }
                                              }
                                              var valid42 = _errs129 === errors;
                                            } else {
                                              var valid42 = true;
                                            }
                                            if (valid42) {
                                              if (data24.type !== void 0) {
                                                let data53 = data24.type;
                                                const _errs131 = errors;
                                                if (!(data53 === "uno" || data53 === "nano" || data53 === "esp32" || data53 === "led" || data53 === "resistor" || data53 === "button" || data53 === "switch" || data53 === "buzzer" || data53 === "pir" || data53 === "potentiometer" || data53 === "photoresistor" || data53 === "ultrasonic" || data53 === "dht22")) {
                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/type", schemaPath: "#/properties/components/items/properties/type/enum", keyword: "enum", params: { allowedValues: schema31.properties.components.items.properties.type.enum }, message: "must be equal to one of the allowed values" }];
                                                  return false;
                                                }
                                                var valid42 = _errs131 === errors;
                                              } else {
                                                var valid42 = true;
                                              }
                                              if (valid42) {
                                                if (data24.modelVersion !== void 0) {
                                                  const _errs132 = errors;
                                                  if ("1.0.0" !== data24.modelVersion) {
                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/modelVersion", schemaPath: "#/properties/components/items/properties/modelVersion/const", keyword: "const", params: { allowedValue: "1.0.0" }, message: "must be equal to constant" }];
                                                    return false;
                                                  }
                                                  var valid42 = _errs132 === errors;
                                                } else {
                                                  var valid42 = true;
                                                }
                                                if (valid42) {
                                                  if (data24.position !== void 0) {
                                                    let data55 = data24.position;
                                                    const _errs133 = errors;
                                                    if (errors === _errs133) {
                                                      if (data55 && typeof data55 == "object" && !Array.isArray(data55)) {
                                                        let missing6;
                                                        if (data55.x === void 0 && (missing6 = "x") || data55.y === void 0 && (missing6 = "y")) {
                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position", schemaPath: "#/properties/components/items/properties/position/required", keyword: "required", params: { missingProperty: missing6 }, message: "must have required property '" + missing6 + "'" }];
                                                          return false;
                                                        } else {
                                                          const _errs135 = errors;
                                                          for (const key14 in data55) {
                                                            if (!(key14 === "x" || key14 === "y")) {
                                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position", schemaPath: "#/properties/components/items/properties/position/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key14 }, message: "must NOT have additional properties" }];
                                                              return false;
                                                              break;
                                                            }
                                                          }
                                                          if (_errs135 === errors) {
                                                            if (data55.x !== void 0) {
                                                              let data56 = data55.x;
                                                              const _errs136 = errors;
                                                              if (errors === _errs136) {
                                                                if (typeof data56 == "number" && isFinite(data56)) {
                                                                  if (data56 > 1e5 || isNaN(data56)) {
                                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position/x", schemaPath: "#/properties/components/items/properties/position/properties/x/maximum", keyword: "maximum", params: { comparison: "<=", limit: 1e5 }, message: "must be <= 100000" }];
                                                                    return false;
                                                                  } else {
                                                                    if (data56 < -1e5 || isNaN(data56)) {
                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position/x", schemaPath: "#/properties/components/items/properties/position/properties/x/minimum", keyword: "minimum", params: { comparison: ">=", limit: -1e5 }, message: "must be >= -100000" }];
                                                                      return false;
                                                                    }
                                                                  }
                                                                } else {
                                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position/x", schemaPath: "#/properties/components/items/properties/position/properties/x/type", keyword: "type", params: { type: "number" }, message: "must be number" }];
                                                                  return false;
                                                                }
                                                              }
                                                              var valid43 = _errs136 === errors;
                                                            } else {
                                                              var valid43 = true;
                                                            }
                                                            if (valid43) {
                                                              if (data55.y !== void 0) {
                                                                let data57 = data55.y;
                                                                const _errs138 = errors;
                                                                if (errors === _errs138) {
                                                                  if (typeof data57 == "number" && isFinite(data57)) {
                                                                    if (data57 > 1e5 || isNaN(data57)) {
                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position/y", schemaPath: "#/properties/components/items/properties/position/properties/y/maximum", keyword: "maximum", params: { comparison: "<=", limit: 1e5 }, message: "must be <= 100000" }];
                                                                      return false;
                                                                    } else {
                                                                      if (data57 < -1e5 || isNaN(data57)) {
                                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position/y", schemaPath: "#/properties/components/items/properties/position/properties/y/minimum", keyword: "minimum", params: { comparison: ">=", limit: -1e5 }, message: "must be >= -100000" }];
                                                                        return false;
                                                                      }
                                                                    }
                                                                  } else {
                                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position/y", schemaPath: "#/properties/components/items/properties/position/properties/y/type", keyword: "type", params: { type: "number" }, message: "must be number" }];
                                                                    return false;
                                                                  }
                                                                }
                                                                var valid43 = _errs138 === errors;
                                                              } else {
                                                                var valid43 = true;
                                                              }
                                                            }
                                                          }
                                                        }
                                                      } else {
                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position", schemaPath: "#/properties/components/items/properties/position/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                        return false;
                                                      }
                                                    }
                                                    var valid42 = _errs133 === errors;
                                                  } else {
                                                    var valid42 = true;
                                                  }
                                                  if (valid42) {
                                                    if (data24.rotation !== void 0) {
                                                      let data58 = data24.rotation;
                                                      const _errs140 = errors;
                                                      if (!(data58 === 0 || data58 === 90 || data58 === 180 || data58 === 270)) {
                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/rotation", schemaPath: "#/properties/components/items/properties/rotation/enum", keyword: "enum", params: { allowedValues: schema31.properties.components.items.properties.rotation.enum }, message: "must be equal to one of the allowed values" }];
                                                        return false;
                                                      }
                                                      var valid42 = _errs140 === errors;
                                                    } else {
                                                      var valid42 = true;
                                                    }
                                                    if (valid42) {
                                                      if (data24.properties !== void 0) {
                                                        let data59 = data24.properties;
                                                        const _errs141 = errors;
                                                        if (!(data59 && typeof data59 == "object" && !Array.isArray(data59))) {
                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                          return false;
                                                        }
                                                        var valid42 = _errs141 === errors;
                                                      } else {
                                                        var valid42 = true;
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
                            let data60 = data.wires;
                            const _errs143 = errors;
                            if (errors === _errs143) {
                              if (Array.isArray(data60)) {
                                if (data60.length > 200) {
                                  validate20.errors = [{ instancePath: instancePath + "/wires", schemaPath: "#/properties/wires/maxItems", keyword: "maxItems", params: { limit: 200 }, message: "must NOT have more than 200 items" }];
                                  return false;
                                } else {
                                  var valid44 = true;
                                  const len1 = data60.length;
                                  for (let i1 = 0; i1 < len1; i1++) {
                                    let data61 = data60[i1];
                                    const _errs145 = errors;
                                    if (errors === _errs145) {
                                      if (data61 && typeof data61 == "object" && !Array.isArray(data61)) {
                                        let missing7;
                                        if (data61.id === void 0 && (missing7 = "id") || data61.from === void 0 && (missing7 = "from") || data61.to === void 0 && (missing7 = "to")) {
                                          validate20.errors = [{ instancePath: instancePath + "/wires/" + i1, schemaPath: "#/properties/wires/items/required", keyword: "required", params: { missingProperty: missing7 }, message: "must have required property '" + missing7 + "'" }];
                                          return false;
                                        } else {
                                          const _errs147 = errors;
                                          for (const key15 in data61) {
                                            if (!(key15 === "id" || key15 === "from" || key15 === "to")) {
                                              validate20.errors = [{ instancePath: instancePath + "/wires/" + i1, schemaPath: "#/properties/wires/items/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key15 }, message: "must NOT have additional properties" }];
                                              return false;
                                              break;
                                            }
                                          }
                                          if (_errs147 === errors) {
                                            if (data61.id !== void 0) {
                                              let data62 = data61.id;
                                              const _errs148 = errors;
                                              if (errors === _errs148) {
                                                if (typeof data62 === "string") {
                                                  if (!pattern4.test(data62)) {
                                                    validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/id", schemaPath: "#/properties/wires/items/properties/id/pattern", keyword: "pattern", params: { pattern: "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, message: 'must match pattern "^[A-Za-z][A-Za-z0-9_-]{0,63}$"' }];
                                                    return false;
                                                  }
                                                } else {
                                                  validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/id", schemaPath: "#/properties/wires/items/properties/id/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                  return false;
                                                }
                                              }
                                              var valid45 = _errs148 === errors;
                                            } else {
                                              var valid45 = true;
                                            }
                                            if (valid45) {
                                              if (data61.from !== void 0) {
                                                let data63 = data61.from;
                                                const _errs150 = errors;
                                                if (errors === _errs150) {
                                                  if (data63 && typeof data63 == "object" && !Array.isArray(data63)) {
                                                    let missing8;
                                                    if (data63.componentId === void 0 && (missing8 = "componentId") || data63.pinId === void 0 && (missing8 = "pinId")) {
                                                      validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from", schemaPath: "#/properties/wires/items/properties/from/required", keyword: "required", params: { missingProperty: missing8 }, message: "must have required property '" + missing8 + "'" }];
                                                      return false;
                                                    } else {
                                                      const _errs152 = errors;
                                                      for (const key16 in data63) {
                                                        if (!(key16 === "componentId" || key16 === "pinId")) {
                                                          validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from", schemaPath: "#/properties/wires/items/properties/from/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key16 }, message: "must NOT have additional properties" }];
                                                          return false;
                                                          break;
                                                        }
                                                      }
                                                      if (_errs152 === errors) {
                                                        if (data63.componentId !== void 0) {
                                                          let data64 = data63.componentId;
                                                          const _errs153 = errors;
                                                          if (errors === _errs153) {
                                                            if (typeof data64 === "string") {
                                                              if (!pattern4.test(data64)) {
                                                                validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from/componentId", schemaPath: "#/properties/wires/items/properties/from/properties/componentId/pattern", keyword: "pattern", params: { pattern: "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, message: 'must match pattern "^[A-Za-z][A-Za-z0-9_-]{0,63}$"' }];
                                                                return false;
                                                              }
                                                            } else {
                                                              validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from/componentId", schemaPath: "#/properties/wires/items/properties/from/properties/componentId/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                              return false;
                                                            }
                                                          }
                                                          var valid46 = _errs153 === errors;
                                                        } else {
                                                          var valid46 = true;
                                                        }
                                                        if (valid46) {
                                                          if (data63.pinId !== void 0) {
                                                            let data65 = data63.pinId;
                                                            const _errs155 = errors;
                                                            if (errors === _errs155) {
                                                              if (typeof data65 === "string") {
                                                                if (func2(data65) > 16) {
                                                                  validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from/pinId", schemaPath: "#/properties/wires/items/properties/from/properties/pinId/maxLength", keyword: "maxLength", params: { limit: 16 }, message: "must NOT have more than 16 characters" }];
                                                                  return false;
                                                                } else {
                                                                  if (func2(data65) < 1) {
                                                                    validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from/pinId", schemaPath: "#/properties/wires/items/properties/from/properties/pinId/minLength", keyword: "minLength", params: { limit: 1 }, message: "must NOT have fewer than 1 characters" }];
                                                                    return false;
                                                                  }
                                                                }
                                                              } else {
                                                                validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from/pinId", schemaPath: "#/properties/wires/items/properties/from/properties/pinId/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                                return false;
                                                              }
                                                            }
                                                            var valid46 = _errs155 === errors;
                                                          } else {
                                                            var valid46 = true;
                                                          }
                                                        }
                                                      }
                                                    }
                                                  } else {
                                                    validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from", schemaPath: "#/properties/wires/items/properties/from/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                    return false;
                                                  }
                                                }
                                                var valid45 = _errs150 === errors;
                                              } else {
                                                var valid45 = true;
                                              }
                                              if (valid45) {
                                                if (data61.to !== void 0) {
                                                  let data66 = data61.to;
                                                  const _errs157 = errors;
                                                  if (errors === _errs157) {
                                                    if (data66 && typeof data66 == "object" && !Array.isArray(data66)) {
                                                      let missing9;
                                                      if (data66.componentId === void 0 && (missing9 = "componentId") || data66.pinId === void 0 && (missing9 = "pinId")) {
                                                        validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to", schemaPath: "#/properties/wires/items/properties/to/required", keyword: "required", params: { missingProperty: missing9 }, message: "must have required property '" + missing9 + "'" }];
                                                        return false;
                                                      } else {
                                                        const _errs159 = errors;
                                                        for (const key17 in data66) {
                                                          if (!(key17 === "componentId" || key17 === "pinId")) {
                                                            validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to", schemaPath: "#/properties/wires/items/properties/to/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key17 }, message: "must NOT have additional properties" }];
                                                            return false;
                                                            break;
                                                          }
                                                        }
                                                        if (_errs159 === errors) {
                                                          if (data66.componentId !== void 0) {
                                                            let data67 = data66.componentId;
                                                            const _errs160 = errors;
                                                            if (errors === _errs160) {
                                                              if (typeof data67 === "string") {
                                                                if (!pattern4.test(data67)) {
                                                                  validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to/componentId", schemaPath: "#/properties/wires/items/properties/to/properties/componentId/pattern", keyword: "pattern", params: { pattern: "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, message: 'must match pattern "^[A-Za-z][A-Za-z0-9_-]{0,63}$"' }];
                                                                  return false;
                                                                }
                                                              } else {
                                                                validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to/componentId", schemaPath: "#/properties/wires/items/properties/to/properties/componentId/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                                return false;
                                                              }
                                                            }
                                                            var valid47 = _errs160 === errors;
                                                          } else {
                                                            var valid47 = true;
                                                          }
                                                          if (valid47) {
                                                            if (data66.pinId !== void 0) {
                                                              let data68 = data66.pinId;
                                                              const _errs162 = errors;
                                                              if (errors === _errs162) {
                                                                if (typeof data68 === "string") {
                                                                  if (func2(data68) > 16) {
                                                                    validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to/pinId", schemaPath: "#/properties/wires/items/properties/to/properties/pinId/maxLength", keyword: "maxLength", params: { limit: 16 }, message: "must NOT have more than 16 characters" }];
                                                                    return false;
                                                                  } else {
                                                                    if (func2(data68) < 1) {
                                                                      validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to/pinId", schemaPath: "#/properties/wires/items/properties/to/properties/pinId/minLength", keyword: "minLength", params: { limit: 1 }, message: "must NOT have fewer than 1 characters" }];
                                                                      return false;
                                                                    }
                                                                  }
                                                                } else {
                                                                  validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to/pinId", schemaPath: "#/properties/wires/items/properties/to/properties/pinId/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                                  return false;
                                                                }
                                                              }
                                                              var valid47 = _errs162 === errors;
                                                            } else {
                                                              var valid47 = true;
                                                            }
                                                          }
                                                        }
                                                      }
                                                    } else {
                                                      validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to", schemaPath: "#/properties/wires/items/properties/to/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                      return false;
                                                    }
                                                  }
                                                  var valid45 = _errs157 === errors;
                                                } else {
                                                  var valid45 = true;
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
                                    var valid44 = _errs145 === errors;
                                    if (!valid44) {
                                      break;
                                    }
                                  }
                                }
                              } else {
                                validate20.errors = [{ instancePath: instancePath + "/wires", schemaPath: "#/properties/wires/type", keyword: "type", params: { type: "array" }, message: "must be array" }];
                                return false;
                              }
                            }
                            var valid0 = _errs143 === errors;
                          } else {
                            var valid0 = true;
                          }
                          if (valid0) {
                            if (data.firmware !== void 0) {
                              let data69 = data.firmware;
                              const _errs164 = errors;
                              if (errors === _errs164) {
                                if (data69 && typeof data69 == "object" && !Array.isArray(data69)) {
                                  let missing10;
                                  if (data69.entrypoint === void 0 && (missing10 = "entrypoint") || data69.files === void 0 && (missing10 = "files") || data69.target === void 0 && (missing10 = "target") || data69.toolchainProfile === void 0 && (missing10 = "toolchainProfile")) {
                                    validate20.errors = [{ instancePath: instancePath + "/firmware", schemaPath: "#/properties/firmware/required", keyword: "required", params: { missingProperty: missing10 }, message: "must have required property '" + missing10 + "'" }];
                                    return false;
                                  } else {
                                    const _errs166 = errors;
                                    for (const key18 in data69) {
                                      if (!(key18 === "entrypoint" || key18 === "files" || key18 === "target" || key18 === "toolchainProfile")) {
                                        validate20.errors = [{ instancePath: instancePath + "/firmware", schemaPath: "#/properties/firmware/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key18 }, message: "must NOT have additional properties" }];
                                        return false;
                                        break;
                                      }
                                    }
                                    if (_errs166 === errors) {
                                      if (data69.entrypoint !== void 0) {
                                        const _errs167 = errors;
                                        if ("sketch.ino" !== data69.entrypoint) {
                                          validate20.errors = [{ instancePath: instancePath + "/firmware/entrypoint", schemaPath: "#/properties/firmware/properties/entrypoint/const", keyword: "const", params: { allowedValue: "sketch.ino" }, message: "must be equal to constant" }];
                                          return false;
                                        }
                                        var valid48 = _errs167 === errors;
                                      } else {
                                        var valid48 = true;
                                      }
                                      if (valid48) {
                                        if (data69.files !== void 0) {
                                          let data71 = data69.files;
                                          const _errs168 = errors;
                                          if (errors === _errs168) {
                                            if (Array.isArray(data71)) {
                                              if (data71.length > 1) {
                                                validate20.errors = [{ instancePath: instancePath + "/firmware/files", schemaPath: "#/properties/firmware/properties/files/maxItems", keyword: "maxItems", params: { limit: 1 }, message: "must NOT have more than 1 items" }];
                                                return false;
                                              } else {
                                                if (data71.length < 1) {
                                                  validate20.errors = [{ instancePath: instancePath + "/firmware/files", schemaPath: "#/properties/firmware/properties/files/minItems", keyword: "minItems", params: { limit: 1 }, message: "must NOT have fewer than 1 items" }];
                                                  return false;
                                                } else {
                                                  var valid49 = true;
                                                  const len2 = data71.length;
                                                  for (let i2 = 0; i2 < len2; i2++) {
                                                    let data72 = data71[i2];
                                                    const _errs170 = errors;
                                                    if (errors === _errs170) {
                                                      if (data72 && typeof data72 == "object" && !Array.isArray(data72)) {
                                                        let missing11;
                                                        if (data72.path === void 0 && (missing11 = "path") || data72.content === void 0 && (missing11 = "content")) {
                                                          validate20.errors = [{ instancePath: instancePath + "/firmware/files/" + i2, schemaPath: "#/properties/firmware/properties/files/items/required", keyword: "required", params: { missingProperty: missing11 }, message: "must have required property '" + missing11 + "'" }];
                                                          return false;
                                                        } else {
                                                          const _errs172 = errors;
                                                          for (const key19 in data72) {
                                                            if (!(key19 === "path" || key19 === "content")) {
                                                              validate20.errors = [{ instancePath: instancePath + "/firmware/files/" + i2, schemaPath: "#/properties/firmware/properties/files/items/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key19 }, message: "must NOT have additional properties" }];
                                                              return false;
                                                              break;
                                                            }
                                                          }
                                                          if (_errs172 === errors) {
                                                            if (data72.path !== void 0) {
                                                              const _errs173 = errors;
                                                              if ("sketch.ino" !== data72.path) {
                                                                validate20.errors = [{ instancePath: instancePath + "/firmware/files/" + i2 + "/path", schemaPath: "#/properties/firmware/properties/files/items/properties/path/const", keyword: "const", params: { allowedValue: "sketch.ino" }, message: "must be equal to constant" }];
                                                                return false;
                                                              }
                                                              var valid50 = _errs173 === errors;
                                                            } else {
                                                              var valid50 = true;
                                                            }
                                                            if (valid50) {
                                                              if (data72.content !== void 0) {
                                                                let data74 = data72.content;
                                                                const _errs174 = errors;
                                                                if (errors === _errs174) {
                                                                  if (typeof data74 === "string") {
                                                                    if (func2(data74) > 65536) {
                                                                      validate20.errors = [{ instancePath: instancePath + "/firmware/files/" + i2 + "/content", schemaPath: "#/properties/firmware/properties/files/items/properties/content/maxLength", keyword: "maxLength", params: { limit: 65536 }, message: "must NOT have more than 65536 characters" }];
                                                                      return false;
                                                                    }
                                                                  } else {
                                                                    validate20.errors = [{ instancePath: instancePath + "/firmware/files/" + i2 + "/content", schemaPath: "#/properties/firmware/properties/files/items/properties/content/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                                    return false;
                                                                  }
                                                                }
                                                                var valid50 = _errs174 === errors;
                                                              } else {
                                                                var valid50 = true;
                                                              }
                                                            }
                                                          }
                                                        }
                                                      } else {
                                                        validate20.errors = [{ instancePath: instancePath + "/firmware/files/" + i2, schemaPath: "#/properties/firmware/properties/files/items/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                        return false;
                                                      }
                                                    }
                                                    var valid49 = _errs170 === errors;
                                                    if (!valid49) {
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
                                          var valid48 = _errs168 === errors;
                                        } else {
                                          var valid48 = true;
                                        }
                                        if (valid48) {
                                          if (data69.target !== void 0) {
                                            let data75 = data69.target;
                                            const _errs176 = errors;
                                            if (!(data75 === "arduino:avr:uno" || data75 === "arduino:avr:nano" || data75 === "esp32:esp32:esp32")) {
                                              validate20.errors = [{ instancePath: instancePath + "/firmware/target", schemaPath: "#/properties/firmware/properties/target/enum", keyword: "enum", params: { allowedValues: schema31.properties.firmware.properties.target.enum }, message: "must be equal to one of the allowed values" }];
                                              return false;
                                            }
                                            var valid48 = _errs176 === errors;
                                          } else {
                                            var valid48 = true;
                                          }
                                          if (valid48) {
                                            if (data69.toolchainProfile !== void 0) {
                                              const _errs177 = errors;
                                              if ("arduino-cli-1.5.1_avr-1.8.8" !== data69.toolchainProfile) {
                                                validate20.errors = [{ instancePath: instancePath + "/firmware/toolchainProfile", schemaPath: "#/properties/firmware/properties/toolchainProfile/const", keyword: "const", params: { allowedValue: "arduino-cli-1.5.1_avr-1.8.8" }, message: "must be equal to constant" }];
                                                return false;
                                              }
                                              var valid48 = _errs177 === errors;
                                            } else {
                                              var valid48 = true;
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
                              var valid0 = _errs164 === errors;
                            } else {
                              var valid0 = true;
                            }
                            if (valid0) {
                              if (data.simulation !== void 0) {
                                let data77 = data.simulation;
                                const _errs178 = errors;
                                if (errors === _errs178) {
                                  if (data77 && typeof data77 == "object" && !Array.isArray(data77)) {
                                    let missing12;
                                    if (data77.maxCycles === void 0 && (missing12 = "maxCycles")) {
                                      validate20.errors = [{ instancePath: instancePath + "/simulation", schemaPath: "#/properties/simulation/required", keyword: "required", params: { missingProperty: missing12 }, message: "must have required property '" + missing12 + "'" }];
                                      return false;
                                    } else {
                                      const _errs180 = errors;
                                      for (const key20 in data77) {
                                        if (!(key20 === "maxCycles")) {
                                          validate20.errors = [{ instancePath: instancePath + "/simulation", schemaPath: "#/properties/simulation/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key20 }, message: "must NOT have additional properties" }];
                                          return false;
                                          break;
                                        }
                                      }
                                      if (_errs180 === errors) {
                                        if (data77.maxCycles !== void 0) {
                                          let data78 = data77.maxCycles;
                                          const _errs181 = errors;
                                          if (errors === _errs181) {
                                            if (typeof data78 === "string") {
                                              if (func2(data78) > 9) {
                                                validate20.errors = [{ instancePath: instancePath + "/simulation/maxCycles", schemaPath: "#/properties/simulation/properties/maxCycles/maxLength", keyword: "maxLength", params: { limit: 9 }, message: "must NOT have more than 9 characters" }];
                                                return false;
                                              } else {
                                                if (!pattern9.test(data78)) {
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
                                var valid0 = _errs178 === errors;
                              } else {
                                var valid0 = true;
                              }
                              if (valid0) {
                                if (data.extensions !== void 0) {
                                  let data79 = data.extensions;
                                  const _errs183 = errors;
                                  if (errors === _errs183) {
                                    if (data79 && typeof data79 == "object" && !Array.isArray(data79)) {
                                      if (Object.keys(data79).length > 32) {
                                        validate20.errors = [{ instancePath: instancePath + "/extensions", schemaPath: "#/properties/extensions/maxProperties", keyword: "maxProperties", params: { limit: 32 }, message: "must NOT have more than 32 properties" }];
                                        return false;
                                      } else {
                                        for (const key21 in data79) {
                                          if (!pattern10.test(key21)) {
                                            validate20.errors = [{ instancePath: instancePath + "/extensions", schemaPath: "#/properties/extensions/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key21 }, message: "must NOT have additional properties" }];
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
                                  var valid0 = _errs183 === errors;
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
