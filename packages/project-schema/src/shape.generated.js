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

// node_modules/fast-deep-equal/index.js
var require_fast_deep_equal = __commonJS({
  "node_modules/fast-deep-equal/index.js"(exports, module) {
    "use strict";
    module.exports = function equal(a, b) {
      if (a === b) return true;
      if (a && b && typeof a == "object" && typeof b == "object") {
        if (a.constructor !== b.constructor) return false;
        var length, i, keys;
        if (Array.isArray(a)) {
          length = a.length;
          if (length != b.length) return false;
          for (i = length; i-- !== 0; )
            if (!equal(a[i], b[i])) return false;
          return true;
        }
        if (a.constructor === RegExp) return a.source === b.source && a.flags === b.flags;
        if (a.valueOf !== Object.prototype.valueOf) return a.valueOf() === b.valueOf();
        if (a.toString !== Object.prototype.toString) return a.toString() === b.toString();
        keys = Object.keys(a);
        length = keys.length;
        if (length !== Object.keys(b).length) return false;
        for (i = length; i-- !== 0; )
          if (!Object.prototype.hasOwnProperty.call(b, keys[i])) return false;
        for (i = length; i-- !== 0; ) {
          var key = keys[i];
          if (!equal(a[key], b[key])) return false;
        }
        return true;
      }
      return a !== a && b !== b;
    };
  }
});

// node_modules/ajv/dist/runtime/equal.js
var require_equal = __commonJS({
  "node_modules/ajv/dist/runtime/equal.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var equal = require_fast_deep_equal();
    equal.code = 'require("ajv/dist/runtime/equal").default';
    exports.default = equal;
  }
});

// schema.cjs
var require_schema = __commonJS({
  "schema.cjs"(exports, module) {
    module.exports = validate20;
    module.exports.default = validate20;
    var schema31 = { "$schema": "https://json-schema.org/draft/2020-12/schema", "$id": "https://circuit-studio.invalid/schemas/project/v1", "type": "object", "properties": { "schemaVersion": { "const": 1 }, "id": { "type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, "revision": { "type": "integer", "minimum": 1, "maximum": 9007199254740991 }, "title": { "type": "string", "minLength": 1, "maxLength": 200 }, "board": { "const": { "profile": "uno-digital-poc-v1", "mcu": "atmega328p", "clockHz": 16e6, "flashBytes": 32768, "sramBytes": 2048, "applicationBytes": 32256 } }, "components": { "type": "array", "minItems": 1, "maxItems": 100, "items": { "type": "object", "properties": { "id": { "type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, "type": { "enum": ["uno", "led", "resistor", "button", "switch", "buzzer", "pir"] }, "modelVersion": { "const": "1.0.0" }, "position": { "type": "object", "properties": { "x": { "type": "number", "minimum": -1e5, "maximum": 1e5 }, "y": { "type": "number", "minimum": -1e5, "maximum": 1e5 } }, "required": ["x", "y"], "additionalProperties": false }, "rotation": { "enum": [0, 90, 180, 270] }, "properties": { "type": "object" } }, "required": ["id", "type", "modelVersion", "position", "rotation", "properties"], "additionalProperties": false, "allOf": [{ "if": { "properties": { "type": { "const": "resistor" } } }, "then": { "properties": { "properties": { "type": "object", "properties": { "resistanceOhms": { "const": 220 } }, "required": ["resistanceOhms"], "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "led" } } }, "then": { "properties": { "properties": { "type": "object", "properties": { "color": { "enum": ["red", "green", "blue", "yellow"] } }, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "switch" } } }, "then": { "properties": { "properties": { "type": "object", "properties": { "closed": { "type": "boolean" } }, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "const": "pir" } } }, "then": { "properties": { "properties": { "type": "object", "properties": { "motion": { "type": "boolean" } }, "additionalProperties": false } } } }, { "if": { "properties": { "type": { "enum": ["uno", "button", "buzzer"] } } }, "then": { "properties": { "properties": { "type": "object", "properties": {}, "required": [], "additionalProperties": false } } } }] } }, "wires": { "type": "array", "maxItems": 200, "items": { "type": "object", "properties": { "id": { "type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, "from": { "type": "object", "properties": { "componentId": { "type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, "pinId": { "type": "string", "minLength": 1, "maxLength": 16 } }, "required": ["componentId", "pinId"], "additionalProperties": false }, "to": { "type": "object", "properties": { "componentId": { "type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, "pinId": { "type": "string", "minLength": 1, "maxLength": 16 } }, "required": ["componentId", "pinId"], "additionalProperties": false } }, "required": ["id", "from", "to"], "additionalProperties": false } }, "firmware": { "type": "object", "properties": { "entrypoint": { "const": "sketch.ino" }, "files": { "type": "array", "minItems": 1, "maxItems": 1, "items": { "type": "object", "properties": { "path": { "const": "sketch.ino" }, "content": { "type": "string", "maxLength": 1048576 } }, "required": ["path", "content"], "additionalProperties": false } }, "target": { "const": "arduino:avr:uno" }, "toolchainProfile": { "const": "arduino-cli-1.5.1_avr-1.8.8" } }, "required": ["entrypoint", "files", "target", "toolchainProfile"], "additionalProperties": false }, "simulation": { "type": "object", "properties": { "maxCycles": { "type": "string", "pattern": "^[1-9][0-9]*$", "maxLength": 9 } }, "required": ["maxCycles"], "additionalProperties": false }, "extensions": { "type": "object", "maxProperties": 32, "patternProperties": { "^[a-zA-Z0-9.-]+:[a-zA-Z0-9._-]+$": {} }, "additionalProperties": false } }, "required": ["schemaVersion", "id", "revision", "title", "board", "components", "wires", "firmware", "simulation"], "additionalProperties": false };
    var func1 = Object.prototype.hasOwnProperty;
    var func2 = require_ucs2length().default;
    var func0 = require_equal().default;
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
                        const _errs9 = errors;
                        if (!func0(data.board, schema31.properties.board.const)) {
                          validate20.errors = [{ instancePath: instancePath + "/board", schemaPath: "#/properties/board/const", keyword: "const", params: { allowedValue: schema31.properties.board.const }, message: "must be equal to constant" }];
                          return false;
                        }
                        var valid0 = _errs9 === errors;
                      } else {
                        var valid0 = true;
                      }
                      if (valid0) {
                        if (data.components !== void 0) {
                          let data5 = data.components;
                          const _errs10 = errors;
                          if (errors === _errs10) {
                            if (Array.isArray(data5)) {
                              if (data5.length > 100) {
                                validate20.errors = [{ instancePath: instancePath + "/components", schemaPath: "#/properties/components/maxItems", keyword: "maxItems", params: { limit: 100 }, message: "must NOT have more than 100 items" }];
                                return false;
                              } else {
                                if (data5.length < 1) {
                                  validate20.errors = [{ instancePath: instancePath + "/components", schemaPath: "#/properties/components/minItems", keyword: "minItems", params: { limit: 1 }, message: "must NOT have fewer than 1 items" }];
                                  return false;
                                } else {
                                  var valid1 = true;
                                  const len0 = data5.length;
                                  for (let i0 = 0; i0 < len0; i0++) {
                                    let data6 = data5[i0];
                                    const _errs12 = errors;
                                    const _errs14 = errors;
                                    const _errs15 = errors;
                                    let valid3 = true;
                                    const _errs16 = errors;
                                    if (data6 && typeof data6 == "object" && !Array.isArray(data6)) {
                                      if (data6.type !== void 0) {
                                        if ("resistor" !== data6.type) {
                                          const err0 = {};
                                          if (vErrors === null) {
                                            vErrors = [err0];
                                          } else {
                                            vErrors.push(err0);
                                          }
                                          errors++;
                                        }
                                      }
                                    }
                                    var _valid0 = _errs16 === errors;
                                    errors = _errs15;
                                    if (vErrors !== null) {
                                      if (_errs15) {
                                        vErrors.length = _errs15;
                                      } else {
                                        vErrors = null;
                                      }
                                    }
                                    if (_valid0) {
                                      const _errs18 = errors;
                                      if (data6 && typeof data6 == "object" && !Array.isArray(data6)) {
                                        if (data6.properties !== void 0) {
                                          let data8 = data6.properties;
                                          const _errs19 = errors;
                                          if (errors === _errs19) {
                                            if (data8 && typeof data8 == "object" && !Array.isArray(data8)) {
                                              let missing1;
                                              if (data8.resistanceOhms === void 0 && (missing1 = "resistanceOhms")) {
                                                validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/0/then/properties/properties/required", keyword: "required", params: { missingProperty: missing1 }, message: "must have required property '" + missing1 + "'" }];
                                                return false;
                                              } else {
                                                const _errs21 = errors;
                                                for (const key1 in data8) {
                                                  if (!(key1 === "resistanceOhms")) {
                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/0/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key1 }, message: "must NOT have additional properties" }];
                                                    return false;
                                                    break;
                                                  }
                                                }
                                                if (_errs21 === errors) {
                                                  if (data8.resistanceOhms !== void 0) {
                                                    if (220 !== data8.resistanceOhms) {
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
                                      var _valid0 = _errs18 === errors;
                                      valid3 = _valid0;
                                      if (valid3) {
                                        var props0 = {};
                                        props0.properties = true;
                                        props0.type = true;
                                      }
                                    }
                                    if (!valid3) {
                                      const err1 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/0/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                      if (vErrors === null) {
                                        vErrors = [err1];
                                      } else {
                                        vErrors.push(err1);
                                      }
                                      errors++;
                                      validate20.errors = vErrors;
                                      return false;
                                    }
                                    var valid2 = _errs14 === errors;
                                    if (valid2) {
                                      const _errs23 = errors;
                                      const _errs24 = errors;
                                      let valid7 = true;
                                      const _errs25 = errors;
                                      if (data6 && typeof data6 == "object" && !Array.isArray(data6)) {
                                        if (data6.type !== void 0) {
                                          if ("led" !== data6.type) {
                                            const err2 = {};
                                            if (vErrors === null) {
                                              vErrors = [err2];
                                            } else {
                                              vErrors.push(err2);
                                            }
                                            errors++;
                                          }
                                        }
                                      }
                                      var _valid1 = _errs25 === errors;
                                      errors = _errs24;
                                      if (vErrors !== null) {
                                        if (_errs24) {
                                          vErrors.length = _errs24;
                                        } else {
                                          vErrors = null;
                                        }
                                      }
                                      if (_valid1) {
                                        const _errs27 = errors;
                                        if (data6 && typeof data6 == "object" && !Array.isArray(data6)) {
                                          if (data6.properties !== void 0) {
                                            let data11 = data6.properties;
                                            const _errs28 = errors;
                                            if (errors === _errs28) {
                                              if (data11 && typeof data11 == "object" && !Array.isArray(data11)) {
                                                const _errs30 = errors;
                                                for (const key2 in data11) {
                                                  if (!(key2 === "color")) {
                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/1/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key2 }, message: "must NOT have additional properties" }];
                                                    return false;
                                                    break;
                                                  }
                                                }
                                                if (_errs30 === errors) {
                                                  if (data11.color !== void 0) {
                                                    let data12 = data11.color;
                                                    if (!(data12 === "red" || data12 === "green" || data12 === "blue" || data12 === "yellow")) {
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
                                        var _valid1 = _errs27 === errors;
                                        valid7 = _valid1;
                                        if (valid7) {
                                          var props1 = {};
                                          props1.properties = true;
                                          props1.type = true;
                                        }
                                      }
                                      if (!valid7) {
                                        const err3 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/1/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                        if (vErrors === null) {
                                          vErrors = [err3];
                                        } else {
                                          vErrors.push(err3);
                                        }
                                        errors++;
                                        validate20.errors = vErrors;
                                        return false;
                                      }
                                      var valid2 = _errs23 === errors;
                                      if (valid2) {
                                        if (props0 !== true && props1 !== void 0) {
                                          if (props1 === true) {
                                            props0 = true;
                                          } else {
                                            props0 = props0 || {};
                                            Object.assign(props0, props1);
                                          }
                                        }
                                        const _errs32 = errors;
                                        const _errs33 = errors;
                                        let valid11 = true;
                                        const _errs34 = errors;
                                        if (data6 && typeof data6 == "object" && !Array.isArray(data6)) {
                                          if (data6.type !== void 0) {
                                            if ("switch" !== data6.type) {
                                              const err4 = {};
                                              if (vErrors === null) {
                                                vErrors = [err4];
                                              } else {
                                                vErrors.push(err4);
                                              }
                                              errors++;
                                            }
                                          }
                                        }
                                        var _valid2 = _errs34 === errors;
                                        errors = _errs33;
                                        if (vErrors !== null) {
                                          if (_errs33) {
                                            vErrors.length = _errs33;
                                          } else {
                                            vErrors = null;
                                          }
                                        }
                                        if (_valid2) {
                                          const _errs36 = errors;
                                          if (data6 && typeof data6 == "object" && !Array.isArray(data6)) {
                                            if (data6.properties !== void 0) {
                                              let data14 = data6.properties;
                                              const _errs37 = errors;
                                              if (errors === _errs37) {
                                                if (data14 && typeof data14 == "object" && !Array.isArray(data14)) {
                                                  const _errs39 = errors;
                                                  for (const key3 in data14) {
                                                    if (!(key3 === "closed")) {
                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/2/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key3 }, message: "must NOT have additional properties" }];
                                                      return false;
                                                      break;
                                                    }
                                                  }
                                                  if (_errs39 === errors) {
                                                    if (data14.closed !== void 0) {
                                                      if (typeof data14.closed !== "boolean") {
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
                                          var _valid2 = _errs36 === errors;
                                          valid11 = _valid2;
                                          if (valid11) {
                                            var props2 = {};
                                            props2.properties = true;
                                            props2.type = true;
                                          }
                                        }
                                        if (!valid11) {
                                          const err5 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/2/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                          if (vErrors === null) {
                                            vErrors = [err5];
                                          } else {
                                            vErrors.push(err5);
                                          }
                                          errors++;
                                          validate20.errors = vErrors;
                                          return false;
                                        }
                                        var valid2 = _errs32 === errors;
                                        if (valid2) {
                                          if (props0 !== true && props2 !== void 0) {
                                            if (props2 === true) {
                                              props0 = true;
                                            } else {
                                              props0 = props0 || {};
                                              Object.assign(props0, props2);
                                            }
                                          }
                                          const _errs42 = errors;
                                          const _errs43 = errors;
                                          let valid15 = true;
                                          const _errs44 = errors;
                                          if (data6 && typeof data6 == "object" && !Array.isArray(data6)) {
                                            if (data6.type !== void 0) {
                                              if ("pir" !== data6.type) {
                                                const err6 = {};
                                                if (vErrors === null) {
                                                  vErrors = [err6];
                                                } else {
                                                  vErrors.push(err6);
                                                }
                                                errors++;
                                              }
                                            }
                                          }
                                          var _valid3 = _errs44 === errors;
                                          errors = _errs43;
                                          if (vErrors !== null) {
                                            if (_errs43) {
                                              vErrors.length = _errs43;
                                            } else {
                                              vErrors = null;
                                            }
                                          }
                                          if (_valid3) {
                                            const _errs46 = errors;
                                            if (data6 && typeof data6 == "object" && !Array.isArray(data6)) {
                                              if (data6.properties !== void 0) {
                                                let data17 = data6.properties;
                                                const _errs47 = errors;
                                                if (errors === _errs47) {
                                                  if (data17 && typeof data17 == "object" && !Array.isArray(data17)) {
                                                    const _errs49 = errors;
                                                    for (const key4 in data17) {
                                                      if (!(key4 === "motion")) {
                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/3/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key4 }, message: "must NOT have additional properties" }];
                                                        return false;
                                                        break;
                                                      }
                                                    }
                                                    if (_errs49 === errors) {
                                                      if (data17.motion !== void 0) {
                                                        if (typeof data17.motion !== "boolean") {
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
                                            var _valid3 = _errs46 === errors;
                                            valid15 = _valid3;
                                            if (valid15) {
                                              var props3 = {};
                                              props3.properties = true;
                                              props3.type = true;
                                            }
                                          }
                                          if (!valid15) {
                                            const err7 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/3/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                            if (vErrors === null) {
                                              vErrors = [err7];
                                            } else {
                                              vErrors.push(err7);
                                            }
                                            errors++;
                                            validate20.errors = vErrors;
                                            return false;
                                          }
                                          var valid2 = _errs42 === errors;
                                          if (valid2) {
                                            if (props0 !== true && props3 !== void 0) {
                                              if (props3 === true) {
                                                props0 = true;
                                              } else {
                                                props0 = props0 || {};
                                                Object.assign(props0, props3);
                                              }
                                            }
                                            const _errs52 = errors;
                                            const _errs53 = errors;
                                            let valid19 = true;
                                            const _errs54 = errors;
                                            if (data6 && typeof data6 == "object" && !Array.isArray(data6)) {
                                              if (data6.type !== void 0) {
                                                let data19 = data6.type;
                                                if (!(data19 === "uno" || data19 === "button" || data19 === "buzzer")) {
                                                  const err8 = {};
                                                  if (vErrors === null) {
                                                    vErrors = [err8];
                                                  } else {
                                                    vErrors.push(err8);
                                                  }
                                                  errors++;
                                                }
                                              }
                                            }
                                            var _valid4 = _errs54 === errors;
                                            errors = _errs53;
                                            if (vErrors !== null) {
                                              if (_errs53) {
                                                vErrors.length = _errs53;
                                              } else {
                                                vErrors = null;
                                              }
                                            }
                                            if (_valid4) {
                                              const _errs56 = errors;
                                              if (data6 && typeof data6 == "object" && !Array.isArray(data6)) {
                                                if (data6.properties !== void 0) {
                                                  let data20 = data6.properties;
                                                  const _errs57 = errors;
                                                  if (errors === _errs57) {
                                                    if (data20 && typeof data20 == "object" && !Array.isArray(data20)) {
                                                      for (const key5 in data20) {
                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/4/then/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key5 }, message: "must NOT have additional properties" }];
                                                        return false;
                                                        break;
                                                      }
                                                    } else {
                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/4/then/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                      return false;
                                                    }
                                                  }
                                                }
                                              }
                                              var _valid4 = _errs56 === errors;
                                              valid19 = _valid4;
                                              if (valid19) {
                                                var props4 = {};
                                                props4.properties = true;
                                                props4.type = true;
                                              }
                                            }
                                            if (!valid19) {
                                              const err9 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/4/if", keyword: "if", params: { failingKeyword: "then" }, message: 'must match "then" schema' };
                                              if (vErrors === null) {
                                                vErrors = [err9];
                                              } else {
                                                vErrors.push(err9);
                                              }
                                              errors++;
                                              validate20.errors = vErrors;
                                              return false;
                                            }
                                            var valid2 = _errs52 === errors;
                                            if (valid2) {
                                              if (props0 !== true && props4 !== void 0) {
                                                if (props4 === true) {
                                                  props0 = true;
                                                } else {
                                                  props0 = props0 || {};
                                                  Object.assign(props0, props4);
                                                }
                                              }
                                            }
                                          }
                                        }
                                      }
                                    }
                                    if (errors === _errs12) {
                                      if (data6 && typeof data6 == "object" && !Array.isArray(data6)) {
                                        let missing2;
                                        if (data6.id === void 0 && (missing2 = "id") || data6.type === void 0 && (missing2 = "type") || data6.modelVersion === void 0 && (missing2 = "modelVersion") || data6.position === void 0 && (missing2 = "position") || data6.rotation === void 0 && (missing2 = "rotation") || data6.properties === void 0 && (missing2 = "properties")) {
                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/required", keyword: "required", params: { missingProperty: missing2 }, message: "must have required property '" + missing2 + "'" }];
                                          return false;
                                        } else {
                                          const _errs60 = errors;
                                          for (const key6 in data6) {
                                            if (!(key6 === "id" || key6 === "type" || key6 === "modelVersion" || key6 === "position" || key6 === "rotation" || key6 === "properties")) {
                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key6 }, message: "must NOT have additional properties" }];
                                              return false;
                                              break;
                                            }
                                          }
                                          if (_errs60 === errors) {
                                            if (data6.id !== void 0) {
                                              let data21 = data6.id;
                                              const _errs61 = errors;
                                              if (errors === _errs61) {
                                                if (typeof data21 === "string") {
                                                  if (!pattern4.test(data21)) {
                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/id", schemaPath: "#/properties/components/items/properties/id/pattern", keyword: "pattern", params: { pattern: "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, message: 'must match pattern "^[A-Za-z][A-Za-z0-9_-]{0,63}$"' }];
                                                    return false;
                                                  }
                                                } else {
                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/id", schemaPath: "#/properties/components/items/properties/id/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                  return false;
                                                }
                                              }
                                              var valid22 = _errs61 === errors;
                                            } else {
                                              var valid22 = true;
                                            }
                                            if (valid22) {
                                              if (data6.type !== void 0) {
                                                let data22 = data6.type;
                                                const _errs63 = errors;
                                                if (!(data22 === "uno" || data22 === "led" || data22 === "resistor" || data22 === "button" || data22 === "switch" || data22 === "buzzer" || data22 === "pir")) {
                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/type", schemaPath: "#/properties/components/items/properties/type/enum", keyword: "enum", params: { allowedValues: schema31.properties.components.items.properties.type.enum }, message: "must be equal to one of the allowed values" }];
                                                  return false;
                                                }
                                                var valid22 = _errs63 === errors;
                                              } else {
                                                var valid22 = true;
                                              }
                                              if (valid22) {
                                                if (data6.modelVersion !== void 0) {
                                                  const _errs64 = errors;
                                                  if ("1.0.0" !== data6.modelVersion) {
                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/modelVersion", schemaPath: "#/properties/components/items/properties/modelVersion/const", keyword: "const", params: { allowedValue: "1.0.0" }, message: "must be equal to constant" }];
                                                    return false;
                                                  }
                                                  var valid22 = _errs64 === errors;
                                                } else {
                                                  var valid22 = true;
                                                }
                                                if (valid22) {
                                                  if (data6.position !== void 0) {
                                                    let data24 = data6.position;
                                                    const _errs65 = errors;
                                                    if (errors === _errs65) {
                                                      if (data24 && typeof data24 == "object" && !Array.isArray(data24)) {
                                                        let missing3;
                                                        if (data24.x === void 0 && (missing3 = "x") || data24.y === void 0 && (missing3 = "y")) {
                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position", schemaPath: "#/properties/components/items/properties/position/required", keyword: "required", params: { missingProperty: missing3 }, message: "must have required property '" + missing3 + "'" }];
                                                          return false;
                                                        } else {
                                                          const _errs67 = errors;
                                                          for (const key7 in data24) {
                                                            if (!(key7 === "x" || key7 === "y")) {
                                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position", schemaPath: "#/properties/components/items/properties/position/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key7 }, message: "must NOT have additional properties" }];
                                                              return false;
                                                              break;
                                                            }
                                                          }
                                                          if (_errs67 === errors) {
                                                            if (data24.x !== void 0) {
                                                              let data25 = data24.x;
                                                              const _errs68 = errors;
                                                              if (errors === _errs68) {
                                                                if (typeof data25 == "number" && isFinite(data25)) {
                                                                  if (data25 > 1e5 || isNaN(data25)) {
                                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position/x", schemaPath: "#/properties/components/items/properties/position/properties/x/maximum", keyword: "maximum", params: { comparison: "<=", limit: 1e5 }, message: "must be <= 100000" }];
                                                                    return false;
                                                                  } else {
                                                                    if (data25 < -1e5 || isNaN(data25)) {
                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position/x", schemaPath: "#/properties/components/items/properties/position/properties/x/minimum", keyword: "minimum", params: { comparison: ">=", limit: -1e5 }, message: "must be >= -100000" }];
                                                                      return false;
                                                                    }
                                                                  }
                                                                } else {
                                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position/x", schemaPath: "#/properties/components/items/properties/position/properties/x/type", keyword: "type", params: { type: "number" }, message: "must be number" }];
                                                                  return false;
                                                                }
                                                              }
                                                              var valid23 = _errs68 === errors;
                                                            } else {
                                                              var valid23 = true;
                                                            }
                                                            if (valid23) {
                                                              if (data24.y !== void 0) {
                                                                let data26 = data24.y;
                                                                const _errs70 = errors;
                                                                if (errors === _errs70) {
                                                                  if (typeof data26 == "number" && isFinite(data26)) {
                                                                    if (data26 > 1e5 || isNaN(data26)) {
                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position/y", schemaPath: "#/properties/components/items/properties/position/properties/y/maximum", keyword: "maximum", params: { comparison: "<=", limit: 1e5 }, message: "must be <= 100000" }];
                                                                      return false;
                                                                    } else {
                                                                      if (data26 < -1e5 || isNaN(data26)) {
                                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position/y", schemaPath: "#/properties/components/items/properties/position/properties/y/minimum", keyword: "minimum", params: { comparison: ">=", limit: -1e5 }, message: "must be >= -100000" }];
                                                                        return false;
                                                                      }
                                                                    }
                                                                  } else {
                                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position/y", schemaPath: "#/properties/components/items/properties/position/properties/y/type", keyword: "type", params: { type: "number" }, message: "must be number" }];
                                                                    return false;
                                                                  }
                                                                }
                                                                var valid23 = _errs70 === errors;
                                                              } else {
                                                                var valid23 = true;
                                                              }
                                                            }
                                                          }
                                                        }
                                                      } else {
                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position", schemaPath: "#/properties/components/items/properties/position/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                        return false;
                                                      }
                                                    }
                                                    var valid22 = _errs65 === errors;
                                                  } else {
                                                    var valid22 = true;
                                                  }
                                                  if (valid22) {
                                                    if (data6.rotation !== void 0) {
                                                      let data27 = data6.rotation;
                                                      const _errs72 = errors;
                                                      if (!(data27 === 0 || data27 === 90 || data27 === 180 || data27 === 270)) {
                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/rotation", schemaPath: "#/properties/components/items/properties/rotation/enum", keyword: "enum", params: { allowedValues: schema31.properties.components.items.properties.rotation.enum }, message: "must be equal to one of the allowed values" }];
                                                        return false;
                                                      }
                                                      var valid22 = _errs72 === errors;
                                                    } else {
                                                      var valid22 = true;
                                                    }
                                                    if (valid22) {
                                                      if (data6.properties !== void 0) {
                                                        let data28 = data6.properties;
                                                        const _errs73 = errors;
                                                        if (!(data28 && typeof data28 == "object" && !Array.isArray(data28))) {
                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                          return false;
                                                        }
                                                        var valid22 = _errs73 === errors;
                                                      } else {
                                                        var valid22 = true;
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
                                    var valid1 = _errs12 === errors;
                                    if (!valid1) {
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
                          var valid0 = _errs10 === errors;
                        } else {
                          var valid0 = true;
                        }
                        if (valid0) {
                          if (data.wires !== void 0) {
                            let data29 = data.wires;
                            const _errs75 = errors;
                            if (errors === _errs75) {
                              if (Array.isArray(data29)) {
                                if (data29.length > 200) {
                                  validate20.errors = [{ instancePath: instancePath + "/wires", schemaPath: "#/properties/wires/maxItems", keyword: "maxItems", params: { limit: 200 }, message: "must NOT have more than 200 items" }];
                                  return false;
                                } else {
                                  var valid24 = true;
                                  const len1 = data29.length;
                                  for (let i1 = 0; i1 < len1; i1++) {
                                    let data30 = data29[i1];
                                    const _errs77 = errors;
                                    if (errors === _errs77) {
                                      if (data30 && typeof data30 == "object" && !Array.isArray(data30)) {
                                        let missing4;
                                        if (data30.id === void 0 && (missing4 = "id") || data30.from === void 0 && (missing4 = "from") || data30.to === void 0 && (missing4 = "to")) {
                                          validate20.errors = [{ instancePath: instancePath + "/wires/" + i1, schemaPath: "#/properties/wires/items/required", keyword: "required", params: { missingProperty: missing4 }, message: "must have required property '" + missing4 + "'" }];
                                          return false;
                                        } else {
                                          const _errs79 = errors;
                                          for (const key8 in data30) {
                                            if (!(key8 === "id" || key8 === "from" || key8 === "to")) {
                                              validate20.errors = [{ instancePath: instancePath + "/wires/" + i1, schemaPath: "#/properties/wires/items/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key8 }, message: "must NOT have additional properties" }];
                                              return false;
                                              break;
                                            }
                                          }
                                          if (_errs79 === errors) {
                                            if (data30.id !== void 0) {
                                              let data31 = data30.id;
                                              const _errs80 = errors;
                                              if (errors === _errs80) {
                                                if (typeof data31 === "string") {
                                                  if (!pattern4.test(data31)) {
                                                    validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/id", schemaPath: "#/properties/wires/items/properties/id/pattern", keyword: "pattern", params: { pattern: "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, message: 'must match pattern "^[A-Za-z][A-Za-z0-9_-]{0,63}$"' }];
                                                    return false;
                                                  }
                                                } else {
                                                  validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/id", schemaPath: "#/properties/wires/items/properties/id/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                  return false;
                                                }
                                              }
                                              var valid25 = _errs80 === errors;
                                            } else {
                                              var valid25 = true;
                                            }
                                            if (valid25) {
                                              if (data30.from !== void 0) {
                                                let data32 = data30.from;
                                                const _errs82 = errors;
                                                if (errors === _errs82) {
                                                  if (data32 && typeof data32 == "object" && !Array.isArray(data32)) {
                                                    let missing5;
                                                    if (data32.componentId === void 0 && (missing5 = "componentId") || data32.pinId === void 0 && (missing5 = "pinId")) {
                                                      validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from", schemaPath: "#/properties/wires/items/properties/from/required", keyword: "required", params: { missingProperty: missing5 }, message: "must have required property '" + missing5 + "'" }];
                                                      return false;
                                                    } else {
                                                      const _errs84 = errors;
                                                      for (const key9 in data32) {
                                                        if (!(key9 === "componentId" || key9 === "pinId")) {
                                                          validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from", schemaPath: "#/properties/wires/items/properties/from/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key9 }, message: "must NOT have additional properties" }];
                                                          return false;
                                                          break;
                                                        }
                                                      }
                                                      if (_errs84 === errors) {
                                                        if (data32.componentId !== void 0) {
                                                          let data33 = data32.componentId;
                                                          const _errs85 = errors;
                                                          if (errors === _errs85) {
                                                            if (typeof data33 === "string") {
                                                              if (!pattern4.test(data33)) {
                                                                validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from/componentId", schemaPath: "#/properties/wires/items/properties/from/properties/componentId/pattern", keyword: "pattern", params: { pattern: "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, message: 'must match pattern "^[A-Za-z][A-Za-z0-9_-]{0,63}$"' }];
                                                                return false;
                                                              }
                                                            } else {
                                                              validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from/componentId", schemaPath: "#/properties/wires/items/properties/from/properties/componentId/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                              return false;
                                                            }
                                                          }
                                                          var valid26 = _errs85 === errors;
                                                        } else {
                                                          var valid26 = true;
                                                        }
                                                        if (valid26) {
                                                          if (data32.pinId !== void 0) {
                                                            let data34 = data32.pinId;
                                                            const _errs87 = errors;
                                                            if (errors === _errs87) {
                                                              if (typeof data34 === "string") {
                                                                if (func2(data34) > 16) {
                                                                  validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from/pinId", schemaPath: "#/properties/wires/items/properties/from/properties/pinId/maxLength", keyword: "maxLength", params: { limit: 16 }, message: "must NOT have more than 16 characters" }];
                                                                  return false;
                                                                } else {
                                                                  if (func2(data34) < 1) {
                                                                    validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from/pinId", schemaPath: "#/properties/wires/items/properties/from/properties/pinId/minLength", keyword: "minLength", params: { limit: 1 }, message: "must NOT have fewer than 1 characters" }];
                                                                    return false;
                                                                  }
                                                                }
                                                              } else {
                                                                validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from/pinId", schemaPath: "#/properties/wires/items/properties/from/properties/pinId/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                                return false;
                                                              }
                                                            }
                                                            var valid26 = _errs87 === errors;
                                                          } else {
                                                            var valid26 = true;
                                                          }
                                                        }
                                                      }
                                                    }
                                                  } else {
                                                    validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from", schemaPath: "#/properties/wires/items/properties/from/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                    return false;
                                                  }
                                                }
                                                var valid25 = _errs82 === errors;
                                              } else {
                                                var valid25 = true;
                                              }
                                              if (valid25) {
                                                if (data30.to !== void 0) {
                                                  let data35 = data30.to;
                                                  const _errs89 = errors;
                                                  if (errors === _errs89) {
                                                    if (data35 && typeof data35 == "object" && !Array.isArray(data35)) {
                                                      let missing6;
                                                      if (data35.componentId === void 0 && (missing6 = "componentId") || data35.pinId === void 0 && (missing6 = "pinId")) {
                                                        validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to", schemaPath: "#/properties/wires/items/properties/to/required", keyword: "required", params: { missingProperty: missing6 }, message: "must have required property '" + missing6 + "'" }];
                                                        return false;
                                                      } else {
                                                        const _errs91 = errors;
                                                        for (const key10 in data35) {
                                                          if (!(key10 === "componentId" || key10 === "pinId")) {
                                                            validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to", schemaPath: "#/properties/wires/items/properties/to/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key10 }, message: "must NOT have additional properties" }];
                                                            return false;
                                                            break;
                                                          }
                                                        }
                                                        if (_errs91 === errors) {
                                                          if (data35.componentId !== void 0) {
                                                            let data36 = data35.componentId;
                                                            const _errs92 = errors;
                                                            if (errors === _errs92) {
                                                              if (typeof data36 === "string") {
                                                                if (!pattern4.test(data36)) {
                                                                  validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to/componentId", schemaPath: "#/properties/wires/items/properties/to/properties/componentId/pattern", keyword: "pattern", params: { pattern: "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, message: 'must match pattern "^[A-Za-z][A-Za-z0-9_-]{0,63}$"' }];
                                                                  return false;
                                                                }
                                                              } else {
                                                                validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to/componentId", schemaPath: "#/properties/wires/items/properties/to/properties/componentId/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                                return false;
                                                              }
                                                            }
                                                            var valid27 = _errs92 === errors;
                                                          } else {
                                                            var valid27 = true;
                                                          }
                                                          if (valid27) {
                                                            if (data35.pinId !== void 0) {
                                                              let data37 = data35.pinId;
                                                              const _errs94 = errors;
                                                              if (errors === _errs94) {
                                                                if (typeof data37 === "string") {
                                                                  if (func2(data37) > 16) {
                                                                    validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to/pinId", schemaPath: "#/properties/wires/items/properties/to/properties/pinId/maxLength", keyword: "maxLength", params: { limit: 16 }, message: "must NOT have more than 16 characters" }];
                                                                    return false;
                                                                  } else {
                                                                    if (func2(data37) < 1) {
                                                                      validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to/pinId", schemaPath: "#/properties/wires/items/properties/to/properties/pinId/minLength", keyword: "minLength", params: { limit: 1 }, message: "must NOT have fewer than 1 characters" }];
                                                                      return false;
                                                                    }
                                                                  }
                                                                } else {
                                                                  validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to/pinId", schemaPath: "#/properties/wires/items/properties/to/properties/pinId/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                                  return false;
                                                                }
                                                              }
                                                              var valid27 = _errs94 === errors;
                                                            } else {
                                                              var valid27 = true;
                                                            }
                                                          }
                                                        }
                                                      }
                                                    } else {
                                                      validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to", schemaPath: "#/properties/wires/items/properties/to/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                      return false;
                                                    }
                                                  }
                                                  var valid25 = _errs89 === errors;
                                                } else {
                                                  var valid25 = true;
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
                                    var valid24 = _errs77 === errors;
                                    if (!valid24) {
                                      break;
                                    }
                                  }
                                }
                              } else {
                                validate20.errors = [{ instancePath: instancePath + "/wires", schemaPath: "#/properties/wires/type", keyword: "type", params: { type: "array" }, message: "must be array" }];
                                return false;
                              }
                            }
                            var valid0 = _errs75 === errors;
                          } else {
                            var valid0 = true;
                          }
                          if (valid0) {
                            if (data.firmware !== void 0) {
                              let data38 = data.firmware;
                              const _errs96 = errors;
                              if (errors === _errs96) {
                                if (data38 && typeof data38 == "object" && !Array.isArray(data38)) {
                                  let missing7;
                                  if (data38.entrypoint === void 0 && (missing7 = "entrypoint") || data38.files === void 0 && (missing7 = "files") || data38.target === void 0 && (missing7 = "target") || data38.toolchainProfile === void 0 && (missing7 = "toolchainProfile")) {
                                    validate20.errors = [{ instancePath: instancePath + "/firmware", schemaPath: "#/properties/firmware/required", keyword: "required", params: { missingProperty: missing7 }, message: "must have required property '" + missing7 + "'" }];
                                    return false;
                                  } else {
                                    const _errs98 = errors;
                                    for (const key11 in data38) {
                                      if (!(key11 === "entrypoint" || key11 === "files" || key11 === "target" || key11 === "toolchainProfile")) {
                                        validate20.errors = [{ instancePath: instancePath + "/firmware", schemaPath: "#/properties/firmware/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key11 }, message: "must NOT have additional properties" }];
                                        return false;
                                        break;
                                      }
                                    }
                                    if (_errs98 === errors) {
                                      if (data38.entrypoint !== void 0) {
                                        const _errs99 = errors;
                                        if ("sketch.ino" !== data38.entrypoint) {
                                          validate20.errors = [{ instancePath: instancePath + "/firmware/entrypoint", schemaPath: "#/properties/firmware/properties/entrypoint/const", keyword: "const", params: { allowedValue: "sketch.ino" }, message: "must be equal to constant" }];
                                          return false;
                                        }
                                        var valid28 = _errs99 === errors;
                                      } else {
                                        var valid28 = true;
                                      }
                                      if (valid28) {
                                        if (data38.files !== void 0) {
                                          let data40 = data38.files;
                                          const _errs100 = errors;
                                          if (errors === _errs100) {
                                            if (Array.isArray(data40)) {
                                              if (data40.length > 1) {
                                                validate20.errors = [{ instancePath: instancePath + "/firmware/files", schemaPath: "#/properties/firmware/properties/files/maxItems", keyword: "maxItems", params: { limit: 1 }, message: "must NOT have more than 1 items" }];
                                                return false;
                                              } else {
                                                if (data40.length < 1) {
                                                  validate20.errors = [{ instancePath: instancePath + "/firmware/files", schemaPath: "#/properties/firmware/properties/files/minItems", keyword: "minItems", params: { limit: 1 }, message: "must NOT have fewer than 1 items" }];
                                                  return false;
                                                } else {
                                                  var valid29 = true;
                                                  const len2 = data40.length;
                                                  for (let i2 = 0; i2 < len2; i2++) {
                                                    let data41 = data40[i2];
                                                    const _errs102 = errors;
                                                    if (errors === _errs102) {
                                                      if (data41 && typeof data41 == "object" && !Array.isArray(data41)) {
                                                        let missing8;
                                                        if (data41.path === void 0 && (missing8 = "path") || data41.content === void 0 && (missing8 = "content")) {
                                                          validate20.errors = [{ instancePath: instancePath + "/firmware/files/" + i2, schemaPath: "#/properties/firmware/properties/files/items/required", keyword: "required", params: { missingProperty: missing8 }, message: "must have required property '" + missing8 + "'" }];
                                                          return false;
                                                        } else {
                                                          const _errs104 = errors;
                                                          for (const key12 in data41) {
                                                            if (!(key12 === "path" || key12 === "content")) {
                                                              validate20.errors = [{ instancePath: instancePath + "/firmware/files/" + i2, schemaPath: "#/properties/firmware/properties/files/items/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key12 }, message: "must NOT have additional properties" }];
                                                              return false;
                                                              break;
                                                            }
                                                          }
                                                          if (_errs104 === errors) {
                                                            if (data41.path !== void 0) {
                                                              const _errs105 = errors;
                                                              if ("sketch.ino" !== data41.path) {
                                                                validate20.errors = [{ instancePath: instancePath + "/firmware/files/" + i2 + "/path", schemaPath: "#/properties/firmware/properties/files/items/properties/path/const", keyword: "const", params: { allowedValue: "sketch.ino" }, message: "must be equal to constant" }];
                                                                return false;
                                                              }
                                                              var valid30 = _errs105 === errors;
                                                            } else {
                                                              var valid30 = true;
                                                            }
                                                            if (valid30) {
                                                              if (data41.content !== void 0) {
                                                                let data43 = data41.content;
                                                                const _errs106 = errors;
                                                                if (errors === _errs106) {
                                                                  if (typeof data43 === "string") {
                                                                    if (func2(data43) > 1048576) {
                                                                      validate20.errors = [{ instancePath: instancePath + "/firmware/files/" + i2 + "/content", schemaPath: "#/properties/firmware/properties/files/items/properties/content/maxLength", keyword: "maxLength", params: { limit: 1048576 }, message: "must NOT have more than 1048576 characters" }];
                                                                      return false;
                                                                    }
                                                                  } else {
                                                                    validate20.errors = [{ instancePath: instancePath + "/firmware/files/" + i2 + "/content", schemaPath: "#/properties/firmware/properties/files/items/properties/content/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                                    return false;
                                                                  }
                                                                }
                                                                var valid30 = _errs106 === errors;
                                                              } else {
                                                                var valid30 = true;
                                                              }
                                                            }
                                                          }
                                                        }
                                                      } else {
                                                        validate20.errors = [{ instancePath: instancePath + "/firmware/files/" + i2, schemaPath: "#/properties/firmware/properties/files/items/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                        return false;
                                                      }
                                                    }
                                                    var valid29 = _errs102 === errors;
                                                    if (!valid29) {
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
                                          var valid28 = _errs100 === errors;
                                        } else {
                                          var valid28 = true;
                                        }
                                        if (valid28) {
                                          if (data38.target !== void 0) {
                                            const _errs108 = errors;
                                            if ("arduino:avr:uno" !== data38.target) {
                                              validate20.errors = [{ instancePath: instancePath + "/firmware/target", schemaPath: "#/properties/firmware/properties/target/const", keyword: "const", params: { allowedValue: "arduino:avr:uno" }, message: "must be equal to constant" }];
                                              return false;
                                            }
                                            var valid28 = _errs108 === errors;
                                          } else {
                                            var valid28 = true;
                                          }
                                          if (valid28) {
                                            if (data38.toolchainProfile !== void 0) {
                                              const _errs109 = errors;
                                              if ("arduino-cli-1.5.1_avr-1.8.8" !== data38.toolchainProfile) {
                                                validate20.errors = [{ instancePath: instancePath + "/firmware/toolchainProfile", schemaPath: "#/properties/firmware/properties/toolchainProfile/const", keyword: "const", params: { allowedValue: "arduino-cli-1.5.1_avr-1.8.8" }, message: "must be equal to constant" }];
                                                return false;
                                              }
                                              var valid28 = _errs109 === errors;
                                            } else {
                                              var valid28 = true;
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
                              var valid0 = _errs96 === errors;
                            } else {
                              var valid0 = true;
                            }
                            if (valid0) {
                              if (data.simulation !== void 0) {
                                let data46 = data.simulation;
                                const _errs110 = errors;
                                if (errors === _errs110) {
                                  if (data46 && typeof data46 == "object" && !Array.isArray(data46)) {
                                    let missing9;
                                    if (data46.maxCycles === void 0 && (missing9 = "maxCycles")) {
                                      validate20.errors = [{ instancePath: instancePath + "/simulation", schemaPath: "#/properties/simulation/required", keyword: "required", params: { missingProperty: missing9 }, message: "must have required property '" + missing9 + "'" }];
                                      return false;
                                    } else {
                                      const _errs112 = errors;
                                      for (const key13 in data46) {
                                        if (!(key13 === "maxCycles")) {
                                          validate20.errors = [{ instancePath: instancePath + "/simulation", schemaPath: "#/properties/simulation/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key13 }, message: "must NOT have additional properties" }];
                                          return false;
                                          break;
                                        }
                                      }
                                      if (_errs112 === errors) {
                                        if (data46.maxCycles !== void 0) {
                                          let data47 = data46.maxCycles;
                                          const _errs113 = errors;
                                          if (errors === _errs113) {
                                            if (typeof data47 === "string") {
                                              if (func2(data47) > 9) {
                                                validate20.errors = [{ instancePath: instancePath + "/simulation/maxCycles", schemaPath: "#/properties/simulation/properties/maxCycles/maxLength", keyword: "maxLength", params: { limit: 9 }, message: "must NOT have more than 9 characters" }];
                                                return false;
                                              } else {
                                                if (!pattern9.test(data47)) {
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
                                var valid0 = _errs110 === errors;
                              } else {
                                var valid0 = true;
                              }
                              if (valid0) {
                                if (data.extensions !== void 0) {
                                  let data48 = data.extensions;
                                  const _errs115 = errors;
                                  if (errors === _errs115) {
                                    if (data48 && typeof data48 == "object" && !Array.isArray(data48)) {
                                      if (Object.keys(data48).length > 32) {
                                        validate20.errors = [{ instancePath: instancePath + "/extensions", schemaPath: "#/properties/extensions/maxProperties", keyword: "maxProperties", params: { limit: 32 }, message: "must NOT have more than 32 properties" }];
                                        return false;
                                      } else {
                                        for (const key14 in data48) {
                                          if (!pattern10.test(key14)) {
                                            validate20.errors = [{ instancePath: instancePath + "/extensions", schemaPath: "#/properties/extensions/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key14 }, message: "must NOT have additional properties" }];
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
                                  var valid0 = _errs115 === errors;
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
