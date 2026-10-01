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
    var schema31 = { "$schema": "https://json-schema.org/draft/2020-12/schema", "$id": "https://circuit-studio.invalid/schemas/project/v1", "type": "object", "properties": { "schemaVersion": { "const": 1 }, "id": { "type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, "revision": { "type": "integer", "minimum": 1, "maximum": 9007199254740991 }, "title": { "type": "string", "minLength": 1, "maxLength": 200 }, "board": { "const": { "profile": "uno-digital-poc-v1", "mcu": "atmega328p", "clockHz": 16e6, "flashBytes": 32768, "sramBytes": 2048, "applicationBytes": 32256 } }, "components": { "type": "array", "minItems": 1, "maxItems": 100, "items": { "type": "object", "properties": { "id": { "type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, "type": { "enum": ["uno", "led", "resistor", "button"] }, "modelVersion": { "const": "1.0.0" }, "position": { "type": "object", "properties": { "x": { "type": "number", "minimum": -1e5, "maximum": 1e5 }, "y": { "type": "number", "minimum": -1e5, "maximum": 1e5 } }, "required": ["x", "y"], "additionalProperties": false }, "rotation": { "enum": [0, 90, 180, 270] }, "properties": { "type": "object" } }, "required": ["id", "type", "modelVersion", "position", "rotation", "properties"], "additionalProperties": false, "allOf": [{ "if": { "properties": { "type": { "const": "resistor" } } }, "then": { "properties": { "properties": { "type": "object", "properties": { "resistanceOhms": { "const": 220 } }, "required": ["resistanceOhms"], "additionalProperties": false } } }, "else": { "properties": { "properties": { "type": "object", "properties": {}, "required": [], "additionalProperties": false } } } }] } }, "wires": { "type": "array", "maxItems": 200, "items": { "type": "object", "properties": { "id": { "type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, "from": { "type": "object", "properties": { "componentId": { "type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, "pinId": { "type": "string", "minLength": 1, "maxLength": 16 } }, "required": ["componentId", "pinId"], "additionalProperties": false }, "to": { "type": "object", "properties": { "componentId": { "type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, "pinId": { "type": "string", "minLength": 1, "maxLength": 16 } }, "required": ["componentId", "pinId"], "additionalProperties": false } }, "required": ["id", "from", "to"], "additionalProperties": false } }, "firmware": { "type": "object", "properties": { "entrypoint": { "const": "sketch.ino" }, "files": { "type": "array", "minItems": 1, "maxItems": 1, "items": { "type": "object", "properties": { "path": { "const": "sketch.ino" }, "content": { "type": "string", "maxLength": 1048576 } }, "required": ["path", "content"], "additionalProperties": false } }, "target": { "const": "arduino:avr:uno" }, "toolchainProfile": { "const": "arduino-cli-1.5.1_avr-1.8.8" } }, "required": ["entrypoint", "files", "target", "toolchainProfile"], "additionalProperties": false }, "simulation": { "type": "object", "properties": { "maxCycles": { "type": "string", "pattern": "^[1-9][0-9]*$", "maxLength": 9 } }, "required": ["maxCycles"], "additionalProperties": false }, "extensions": { "type": "object", "maxProperties": 32, "patternProperties": { "^[a-zA-Z0-9.-]+:[a-zA-Z0-9._-]+$": {} }, "additionalProperties": false } }, "required": ["schemaVersion", "id", "revision", "title", "board", "components", "wires", "firmware", "simulation"], "additionalProperties": false };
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
                                    let ifClause0;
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
                                      ifClause0 = "then";
                                    } else {
                                      const _errs23 = errors;
                                      if (data6 && typeof data6 == "object" && !Array.isArray(data6)) {
                                        if (data6.properties !== void 0) {
                                          let data10 = data6.properties;
                                          const _errs24 = errors;
                                          if (errors === _errs24) {
                                            if (data10 && typeof data10 == "object" && !Array.isArray(data10)) {
                                              for (const key2 in data10) {
                                                validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/0/else/properties/properties/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key2 }, message: "must NOT have additional properties" }];
                                                return false;
                                                break;
                                              }
                                            } else {
                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/allOf/0/else/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                              return false;
                                            }
                                          }
                                        }
                                      }
                                      var _valid0 = _errs23 === errors;
                                      valid3 = _valid0;
                                      if (valid3) {
                                        if (props0 !== true) {
                                          props0 = props0 || {};
                                          props0.properties = true;
                                        }
                                      }
                                      ifClause0 = "else";
                                    }
                                    if (!valid3) {
                                      const err1 = { instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/allOf/0/if", keyword: "if", params: { failingKeyword: ifClause0 }, message: 'must match "' + ifClause0 + '" schema' };
                                      if (vErrors === null) {
                                        vErrors = [err1];
                                      } else {
                                        vErrors.push(err1);
                                      }
                                      errors++;
                                      validate20.errors = vErrors;
                                      return false;
                                    }
                                    if (errors === _errs12) {
                                      if (data6 && typeof data6 == "object" && !Array.isArray(data6)) {
                                        let missing2;
                                        if (data6.id === void 0 && (missing2 = "id") || data6.type === void 0 && (missing2 = "type") || data6.modelVersion === void 0 && (missing2 = "modelVersion") || data6.position === void 0 && (missing2 = "position") || data6.rotation === void 0 && (missing2 = "rotation") || data6.properties === void 0 && (missing2 = "properties")) {
                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/required", keyword: "required", params: { missingProperty: missing2 }, message: "must have required property '" + missing2 + "'" }];
                                          return false;
                                        } else {
                                          const _errs27 = errors;
                                          for (const key3 in data6) {
                                            if (!(key3 === "id" || key3 === "type" || key3 === "modelVersion" || key3 === "position" || key3 === "rotation" || key3 === "properties")) {
                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0, schemaPath: "#/properties/components/items/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key3 }, message: "must NOT have additional properties" }];
                                              return false;
                                              break;
                                            }
                                          }
                                          if (_errs27 === errors) {
                                            if (data6.id !== void 0) {
                                              let data11 = data6.id;
                                              const _errs28 = errors;
                                              if (errors === _errs28) {
                                                if (typeof data11 === "string") {
                                                  if (!pattern4.test(data11)) {
                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/id", schemaPath: "#/properties/components/items/properties/id/pattern", keyword: "pattern", params: { pattern: "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, message: 'must match pattern "^[A-Za-z][A-Za-z0-9_-]{0,63}$"' }];
                                                    return false;
                                                  }
                                                } else {
                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/id", schemaPath: "#/properties/components/items/properties/id/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                  return false;
                                                }
                                              }
                                              var valid8 = _errs28 === errors;
                                            } else {
                                              var valid8 = true;
                                            }
                                            if (valid8) {
                                              if (data6.type !== void 0) {
                                                let data12 = data6.type;
                                                const _errs30 = errors;
                                                if (!(data12 === "uno" || data12 === "led" || data12 === "resistor" || data12 === "button")) {
                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/type", schemaPath: "#/properties/components/items/properties/type/enum", keyword: "enum", params: { allowedValues: schema31.properties.components.items.properties.type.enum }, message: "must be equal to one of the allowed values" }];
                                                  return false;
                                                }
                                                var valid8 = _errs30 === errors;
                                              } else {
                                                var valid8 = true;
                                              }
                                              if (valid8) {
                                                if (data6.modelVersion !== void 0) {
                                                  const _errs31 = errors;
                                                  if ("1.0.0" !== data6.modelVersion) {
                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/modelVersion", schemaPath: "#/properties/components/items/properties/modelVersion/const", keyword: "const", params: { allowedValue: "1.0.0" }, message: "must be equal to constant" }];
                                                    return false;
                                                  }
                                                  var valid8 = _errs31 === errors;
                                                } else {
                                                  var valid8 = true;
                                                }
                                                if (valid8) {
                                                  if (data6.position !== void 0) {
                                                    let data14 = data6.position;
                                                    const _errs32 = errors;
                                                    if (errors === _errs32) {
                                                      if (data14 && typeof data14 == "object" && !Array.isArray(data14)) {
                                                        let missing3;
                                                        if (data14.x === void 0 && (missing3 = "x") || data14.y === void 0 && (missing3 = "y")) {
                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position", schemaPath: "#/properties/components/items/properties/position/required", keyword: "required", params: { missingProperty: missing3 }, message: "must have required property '" + missing3 + "'" }];
                                                          return false;
                                                        } else {
                                                          const _errs34 = errors;
                                                          for (const key4 in data14) {
                                                            if (!(key4 === "x" || key4 === "y")) {
                                                              validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position", schemaPath: "#/properties/components/items/properties/position/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key4 }, message: "must NOT have additional properties" }];
                                                              return false;
                                                              break;
                                                            }
                                                          }
                                                          if (_errs34 === errors) {
                                                            if (data14.x !== void 0) {
                                                              let data15 = data14.x;
                                                              const _errs35 = errors;
                                                              if (errors === _errs35) {
                                                                if (typeof data15 == "number" && isFinite(data15)) {
                                                                  if (data15 > 1e5 || isNaN(data15)) {
                                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position/x", schemaPath: "#/properties/components/items/properties/position/properties/x/maximum", keyword: "maximum", params: { comparison: "<=", limit: 1e5 }, message: "must be <= 100000" }];
                                                                    return false;
                                                                  } else {
                                                                    if (data15 < -1e5 || isNaN(data15)) {
                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position/x", schemaPath: "#/properties/components/items/properties/position/properties/x/minimum", keyword: "minimum", params: { comparison: ">=", limit: -1e5 }, message: "must be >= -100000" }];
                                                                      return false;
                                                                    }
                                                                  }
                                                                } else {
                                                                  validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position/x", schemaPath: "#/properties/components/items/properties/position/properties/x/type", keyword: "type", params: { type: "number" }, message: "must be number" }];
                                                                  return false;
                                                                }
                                                              }
                                                              var valid9 = _errs35 === errors;
                                                            } else {
                                                              var valid9 = true;
                                                            }
                                                            if (valid9) {
                                                              if (data14.y !== void 0) {
                                                                let data16 = data14.y;
                                                                const _errs37 = errors;
                                                                if (errors === _errs37) {
                                                                  if (typeof data16 == "number" && isFinite(data16)) {
                                                                    if (data16 > 1e5 || isNaN(data16)) {
                                                                      validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position/y", schemaPath: "#/properties/components/items/properties/position/properties/y/maximum", keyword: "maximum", params: { comparison: "<=", limit: 1e5 }, message: "must be <= 100000" }];
                                                                      return false;
                                                                    } else {
                                                                      if (data16 < -1e5 || isNaN(data16)) {
                                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position/y", schemaPath: "#/properties/components/items/properties/position/properties/y/minimum", keyword: "minimum", params: { comparison: ">=", limit: -1e5 }, message: "must be >= -100000" }];
                                                                        return false;
                                                                      }
                                                                    }
                                                                  } else {
                                                                    validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position/y", schemaPath: "#/properties/components/items/properties/position/properties/y/type", keyword: "type", params: { type: "number" }, message: "must be number" }];
                                                                    return false;
                                                                  }
                                                                }
                                                                var valid9 = _errs37 === errors;
                                                              } else {
                                                                var valid9 = true;
                                                              }
                                                            }
                                                          }
                                                        }
                                                      } else {
                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/position", schemaPath: "#/properties/components/items/properties/position/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                        return false;
                                                      }
                                                    }
                                                    var valid8 = _errs32 === errors;
                                                  } else {
                                                    var valid8 = true;
                                                  }
                                                  if (valid8) {
                                                    if (data6.rotation !== void 0) {
                                                      let data17 = data6.rotation;
                                                      const _errs39 = errors;
                                                      if (!(data17 === 0 || data17 === 90 || data17 === 180 || data17 === 270)) {
                                                        validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/rotation", schemaPath: "#/properties/components/items/properties/rotation/enum", keyword: "enum", params: { allowedValues: schema31.properties.components.items.properties.rotation.enum }, message: "must be equal to one of the allowed values" }];
                                                        return false;
                                                      }
                                                      var valid8 = _errs39 === errors;
                                                    } else {
                                                      var valid8 = true;
                                                    }
                                                    if (valid8) {
                                                      if (data6.properties !== void 0) {
                                                        let data18 = data6.properties;
                                                        const _errs40 = errors;
                                                        if (!(data18 && typeof data18 == "object" && !Array.isArray(data18))) {
                                                          validate20.errors = [{ instancePath: instancePath + "/components/" + i0 + "/properties", schemaPath: "#/properties/components/items/properties/properties/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                          return false;
                                                        }
                                                        var valid8 = _errs40 === errors;
                                                      } else {
                                                        var valid8 = true;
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
                            let data19 = data.wires;
                            const _errs42 = errors;
                            if (errors === _errs42) {
                              if (Array.isArray(data19)) {
                                if (data19.length > 200) {
                                  validate20.errors = [{ instancePath: instancePath + "/wires", schemaPath: "#/properties/wires/maxItems", keyword: "maxItems", params: { limit: 200 }, message: "must NOT have more than 200 items" }];
                                  return false;
                                } else {
                                  var valid10 = true;
                                  const len1 = data19.length;
                                  for (let i1 = 0; i1 < len1; i1++) {
                                    let data20 = data19[i1];
                                    const _errs44 = errors;
                                    if (errors === _errs44) {
                                      if (data20 && typeof data20 == "object" && !Array.isArray(data20)) {
                                        let missing4;
                                        if (data20.id === void 0 && (missing4 = "id") || data20.from === void 0 && (missing4 = "from") || data20.to === void 0 && (missing4 = "to")) {
                                          validate20.errors = [{ instancePath: instancePath + "/wires/" + i1, schemaPath: "#/properties/wires/items/required", keyword: "required", params: { missingProperty: missing4 }, message: "must have required property '" + missing4 + "'" }];
                                          return false;
                                        } else {
                                          const _errs46 = errors;
                                          for (const key5 in data20) {
                                            if (!(key5 === "id" || key5 === "from" || key5 === "to")) {
                                              validate20.errors = [{ instancePath: instancePath + "/wires/" + i1, schemaPath: "#/properties/wires/items/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key5 }, message: "must NOT have additional properties" }];
                                              return false;
                                              break;
                                            }
                                          }
                                          if (_errs46 === errors) {
                                            if (data20.id !== void 0) {
                                              let data21 = data20.id;
                                              const _errs47 = errors;
                                              if (errors === _errs47) {
                                                if (typeof data21 === "string") {
                                                  if (!pattern4.test(data21)) {
                                                    validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/id", schemaPath: "#/properties/wires/items/properties/id/pattern", keyword: "pattern", params: { pattern: "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, message: 'must match pattern "^[A-Za-z][A-Za-z0-9_-]{0,63}$"' }];
                                                    return false;
                                                  }
                                                } else {
                                                  validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/id", schemaPath: "#/properties/wires/items/properties/id/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                  return false;
                                                }
                                              }
                                              var valid11 = _errs47 === errors;
                                            } else {
                                              var valid11 = true;
                                            }
                                            if (valid11) {
                                              if (data20.from !== void 0) {
                                                let data22 = data20.from;
                                                const _errs49 = errors;
                                                if (errors === _errs49) {
                                                  if (data22 && typeof data22 == "object" && !Array.isArray(data22)) {
                                                    let missing5;
                                                    if (data22.componentId === void 0 && (missing5 = "componentId") || data22.pinId === void 0 && (missing5 = "pinId")) {
                                                      validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from", schemaPath: "#/properties/wires/items/properties/from/required", keyword: "required", params: { missingProperty: missing5 }, message: "must have required property '" + missing5 + "'" }];
                                                      return false;
                                                    } else {
                                                      const _errs51 = errors;
                                                      for (const key6 in data22) {
                                                        if (!(key6 === "componentId" || key6 === "pinId")) {
                                                          validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from", schemaPath: "#/properties/wires/items/properties/from/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key6 }, message: "must NOT have additional properties" }];
                                                          return false;
                                                          break;
                                                        }
                                                      }
                                                      if (_errs51 === errors) {
                                                        if (data22.componentId !== void 0) {
                                                          let data23 = data22.componentId;
                                                          const _errs52 = errors;
                                                          if (errors === _errs52) {
                                                            if (typeof data23 === "string") {
                                                              if (!pattern4.test(data23)) {
                                                                validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from/componentId", schemaPath: "#/properties/wires/items/properties/from/properties/componentId/pattern", keyword: "pattern", params: { pattern: "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, message: 'must match pattern "^[A-Za-z][A-Za-z0-9_-]{0,63}$"' }];
                                                                return false;
                                                              }
                                                            } else {
                                                              validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from/componentId", schemaPath: "#/properties/wires/items/properties/from/properties/componentId/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                              return false;
                                                            }
                                                          }
                                                          var valid12 = _errs52 === errors;
                                                        } else {
                                                          var valid12 = true;
                                                        }
                                                        if (valid12) {
                                                          if (data22.pinId !== void 0) {
                                                            let data24 = data22.pinId;
                                                            const _errs54 = errors;
                                                            if (errors === _errs54) {
                                                              if (typeof data24 === "string") {
                                                                if (func2(data24) > 16) {
                                                                  validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from/pinId", schemaPath: "#/properties/wires/items/properties/from/properties/pinId/maxLength", keyword: "maxLength", params: { limit: 16 }, message: "must NOT have more than 16 characters" }];
                                                                  return false;
                                                                } else {
                                                                  if (func2(data24) < 1) {
                                                                    validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from/pinId", schemaPath: "#/properties/wires/items/properties/from/properties/pinId/minLength", keyword: "minLength", params: { limit: 1 }, message: "must NOT have fewer than 1 characters" }];
                                                                    return false;
                                                                  }
                                                                }
                                                              } else {
                                                                validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from/pinId", schemaPath: "#/properties/wires/items/properties/from/properties/pinId/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                                return false;
                                                              }
                                                            }
                                                            var valid12 = _errs54 === errors;
                                                          } else {
                                                            var valid12 = true;
                                                          }
                                                        }
                                                      }
                                                    }
                                                  } else {
                                                    validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/from", schemaPath: "#/properties/wires/items/properties/from/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                    return false;
                                                  }
                                                }
                                                var valid11 = _errs49 === errors;
                                              } else {
                                                var valid11 = true;
                                              }
                                              if (valid11) {
                                                if (data20.to !== void 0) {
                                                  let data25 = data20.to;
                                                  const _errs56 = errors;
                                                  if (errors === _errs56) {
                                                    if (data25 && typeof data25 == "object" && !Array.isArray(data25)) {
                                                      let missing6;
                                                      if (data25.componentId === void 0 && (missing6 = "componentId") || data25.pinId === void 0 && (missing6 = "pinId")) {
                                                        validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to", schemaPath: "#/properties/wires/items/properties/to/required", keyword: "required", params: { missingProperty: missing6 }, message: "must have required property '" + missing6 + "'" }];
                                                        return false;
                                                      } else {
                                                        const _errs58 = errors;
                                                        for (const key7 in data25) {
                                                          if (!(key7 === "componentId" || key7 === "pinId")) {
                                                            validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to", schemaPath: "#/properties/wires/items/properties/to/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key7 }, message: "must NOT have additional properties" }];
                                                            return false;
                                                            break;
                                                          }
                                                        }
                                                        if (_errs58 === errors) {
                                                          if (data25.componentId !== void 0) {
                                                            let data26 = data25.componentId;
                                                            const _errs59 = errors;
                                                            if (errors === _errs59) {
                                                              if (typeof data26 === "string") {
                                                                if (!pattern4.test(data26)) {
                                                                  validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to/componentId", schemaPath: "#/properties/wires/items/properties/to/properties/componentId/pattern", keyword: "pattern", params: { pattern: "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, message: 'must match pattern "^[A-Za-z][A-Za-z0-9_-]{0,63}$"' }];
                                                                  return false;
                                                                }
                                                              } else {
                                                                validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to/componentId", schemaPath: "#/properties/wires/items/properties/to/properties/componentId/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                                return false;
                                                              }
                                                            }
                                                            var valid13 = _errs59 === errors;
                                                          } else {
                                                            var valid13 = true;
                                                          }
                                                          if (valid13) {
                                                            if (data25.pinId !== void 0) {
                                                              let data27 = data25.pinId;
                                                              const _errs61 = errors;
                                                              if (errors === _errs61) {
                                                                if (typeof data27 === "string") {
                                                                  if (func2(data27) > 16) {
                                                                    validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to/pinId", schemaPath: "#/properties/wires/items/properties/to/properties/pinId/maxLength", keyword: "maxLength", params: { limit: 16 }, message: "must NOT have more than 16 characters" }];
                                                                    return false;
                                                                  } else {
                                                                    if (func2(data27) < 1) {
                                                                      validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to/pinId", schemaPath: "#/properties/wires/items/properties/to/properties/pinId/minLength", keyword: "minLength", params: { limit: 1 }, message: "must NOT have fewer than 1 characters" }];
                                                                      return false;
                                                                    }
                                                                  }
                                                                } else {
                                                                  validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to/pinId", schemaPath: "#/properties/wires/items/properties/to/properties/pinId/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                                  return false;
                                                                }
                                                              }
                                                              var valid13 = _errs61 === errors;
                                                            } else {
                                                              var valid13 = true;
                                                            }
                                                          }
                                                        }
                                                      }
                                                    } else {
                                                      validate20.errors = [{ instancePath: instancePath + "/wires/" + i1 + "/to", schemaPath: "#/properties/wires/items/properties/to/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                      return false;
                                                    }
                                                  }
                                                  var valid11 = _errs56 === errors;
                                                } else {
                                                  var valid11 = true;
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
                                    var valid10 = _errs44 === errors;
                                    if (!valid10) {
                                      break;
                                    }
                                  }
                                }
                              } else {
                                validate20.errors = [{ instancePath: instancePath + "/wires", schemaPath: "#/properties/wires/type", keyword: "type", params: { type: "array" }, message: "must be array" }];
                                return false;
                              }
                            }
                            var valid0 = _errs42 === errors;
                          } else {
                            var valid0 = true;
                          }
                          if (valid0) {
                            if (data.firmware !== void 0) {
                              let data28 = data.firmware;
                              const _errs63 = errors;
                              if (errors === _errs63) {
                                if (data28 && typeof data28 == "object" && !Array.isArray(data28)) {
                                  let missing7;
                                  if (data28.entrypoint === void 0 && (missing7 = "entrypoint") || data28.files === void 0 && (missing7 = "files") || data28.target === void 0 && (missing7 = "target") || data28.toolchainProfile === void 0 && (missing7 = "toolchainProfile")) {
                                    validate20.errors = [{ instancePath: instancePath + "/firmware", schemaPath: "#/properties/firmware/required", keyword: "required", params: { missingProperty: missing7 }, message: "must have required property '" + missing7 + "'" }];
                                    return false;
                                  } else {
                                    const _errs65 = errors;
                                    for (const key8 in data28) {
                                      if (!(key8 === "entrypoint" || key8 === "files" || key8 === "target" || key8 === "toolchainProfile")) {
                                        validate20.errors = [{ instancePath: instancePath + "/firmware", schemaPath: "#/properties/firmware/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key8 }, message: "must NOT have additional properties" }];
                                        return false;
                                        break;
                                      }
                                    }
                                    if (_errs65 === errors) {
                                      if (data28.entrypoint !== void 0) {
                                        const _errs66 = errors;
                                        if ("sketch.ino" !== data28.entrypoint) {
                                          validate20.errors = [{ instancePath: instancePath + "/firmware/entrypoint", schemaPath: "#/properties/firmware/properties/entrypoint/const", keyword: "const", params: { allowedValue: "sketch.ino" }, message: "must be equal to constant" }];
                                          return false;
                                        }
                                        var valid14 = _errs66 === errors;
                                      } else {
                                        var valid14 = true;
                                      }
                                      if (valid14) {
                                        if (data28.files !== void 0) {
                                          let data30 = data28.files;
                                          const _errs67 = errors;
                                          if (errors === _errs67) {
                                            if (Array.isArray(data30)) {
                                              if (data30.length > 1) {
                                                validate20.errors = [{ instancePath: instancePath + "/firmware/files", schemaPath: "#/properties/firmware/properties/files/maxItems", keyword: "maxItems", params: { limit: 1 }, message: "must NOT have more than 1 items" }];
                                                return false;
                                              } else {
                                                if (data30.length < 1) {
                                                  validate20.errors = [{ instancePath: instancePath + "/firmware/files", schemaPath: "#/properties/firmware/properties/files/minItems", keyword: "minItems", params: { limit: 1 }, message: "must NOT have fewer than 1 items" }];
                                                  return false;
                                                } else {
                                                  var valid15 = true;
                                                  const len2 = data30.length;
                                                  for (let i2 = 0; i2 < len2; i2++) {
                                                    let data31 = data30[i2];
                                                    const _errs69 = errors;
                                                    if (errors === _errs69) {
                                                      if (data31 && typeof data31 == "object" && !Array.isArray(data31)) {
                                                        let missing8;
                                                        if (data31.path === void 0 && (missing8 = "path") || data31.content === void 0 && (missing8 = "content")) {
                                                          validate20.errors = [{ instancePath: instancePath + "/firmware/files/" + i2, schemaPath: "#/properties/firmware/properties/files/items/required", keyword: "required", params: { missingProperty: missing8 }, message: "must have required property '" + missing8 + "'" }];
                                                          return false;
                                                        } else {
                                                          const _errs71 = errors;
                                                          for (const key9 in data31) {
                                                            if (!(key9 === "path" || key9 === "content")) {
                                                              validate20.errors = [{ instancePath: instancePath + "/firmware/files/" + i2, schemaPath: "#/properties/firmware/properties/files/items/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key9 }, message: "must NOT have additional properties" }];
                                                              return false;
                                                              break;
                                                            }
                                                          }
                                                          if (_errs71 === errors) {
                                                            if (data31.path !== void 0) {
                                                              const _errs72 = errors;
                                                              if ("sketch.ino" !== data31.path) {
                                                                validate20.errors = [{ instancePath: instancePath + "/firmware/files/" + i2 + "/path", schemaPath: "#/properties/firmware/properties/files/items/properties/path/const", keyword: "const", params: { allowedValue: "sketch.ino" }, message: "must be equal to constant" }];
                                                                return false;
                                                              }
                                                              var valid16 = _errs72 === errors;
                                                            } else {
                                                              var valid16 = true;
                                                            }
                                                            if (valid16) {
                                                              if (data31.content !== void 0) {
                                                                let data33 = data31.content;
                                                                const _errs73 = errors;
                                                                if (errors === _errs73) {
                                                                  if (typeof data33 === "string") {
                                                                    if (func2(data33) > 1048576) {
                                                                      validate20.errors = [{ instancePath: instancePath + "/firmware/files/" + i2 + "/content", schemaPath: "#/properties/firmware/properties/files/items/properties/content/maxLength", keyword: "maxLength", params: { limit: 1048576 }, message: "must NOT have more than 1048576 characters" }];
                                                                      return false;
                                                                    }
                                                                  } else {
                                                                    validate20.errors = [{ instancePath: instancePath + "/firmware/files/" + i2 + "/content", schemaPath: "#/properties/firmware/properties/files/items/properties/content/type", keyword: "type", params: { type: "string" }, message: "must be string" }];
                                                                    return false;
                                                                  }
                                                                }
                                                                var valid16 = _errs73 === errors;
                                                              } else {
                                                                var valid16 = true;
                                                              }
                                                            }
                                                          }
                                                        }
                                                      } else {
                                                        validate20.errors = [{ instancePath: instancePath + "/firmware/files/" + i2, schemaPath: "#/properties/firmware/properties/files/items/type", keyword: "type", params: { type: "object" }, message: "must be object" }];
                                                        return false;
                                                      }
                                                    }
                                                    var valid15 = _errs69 === errors;
                                                    if (!valid15) {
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
                                          var valid14 = _errs67 === errors;
                                        } else {
                                          var valid14 = true;
                                        }
                                        if (valid14) {
                                          if (data28.target !== void 0) {
                                            const _errs75 = errors;
                                            if ("arduino:avr:uno" !== data28.target) {
                                              validate20.errors = [{ instancePath: instancePath + "/firmware/target", schemaPath: "#/properties/firmware/properties/target/const", keyword: "const", params: { allowedValue: "arduino:avr:uno" }, message: "must be equal to constant" }];
                                              return false;
                                            }
                                            var valid14 = _errs75 === errors;
                                          } else {
                                            var valid14 = true;
                                          }
                                          if (valid14) {
                                            if (data28.toolchainProfile !== void 0) {
                                              const _errs76 = errors;
                                              if ("arduino-cli-1.5.1_avr-1.8.8" !== data28.toolchainProfile) {
                                                validate20.errors = [{ instancePath: instancePath + "/firmware/toolchainProfile", schemaPath: "#/properties/firmware/properties/toolchainProfile/const", keyword: "const", params: { allowedValue: "arduino-cli-1.5.1_avr-1.8.8" }, message: "must be equal to constant" }];
                                                return false;
                                              }
                                              var valid14 = _errs76 === errors;
                                            } else {
                                              var valid14 = true;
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
                              var valid0 = _errs63 === errors;
                            } else {
                              var valid0 = true;
                            }
                            if (valid0) {
                              if (data.simulation !== void 0) {
                                let data36 = data.simulation;
                                const _errs77 = errors;
                                if (errors === _errs77) {
                                  if (data36 && typeof data36 == "object" && !Array.isArray(data36)) {
                                    let missing9;
                                    if (data36.maxCycles === void 0 && (missing9 = "maxCycles")) {
                                      validate20.errors = [{ instancePath: instancePath + "/simulation", schemaPath: "#/properties/simulation/required", keyword: "required", params: { missingProperty: missing9 }, message: "must have required property '" + missing9 + "'" }];
                                      return false;
                                    } else {
                                      const _errs79 = errors;
                                      for (const key10 in data36) {
                                        if (!(key10 === "maxCycles")) {
                                          validate20.errors = [{ instancePath: instancePath + "/simulation", schemaPath: "#/properties/simulation/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key10 }, message: "must NOT have additional properties" }];
                                          return false;
                                          break;
                                        }
                                      }
                                      if (_errs79 === errors) {
                                        if (data36.maxCycles !== void 0) {
                                          let data37 = data36.maxCycles;
                                          const _errs80 = errors;
                                          if (errors === _errs80) {
                                            if (typeof data37 === "string") {
                                              if (func2(data37) > 9) {
                                                validate20.errors = [{ instancePath: instancePath + "/simulation/maxCycles", schemaPath: "#/properties/simulation/properties/maxCycles/maxLength", keyword: "maxLength", params: { limit: 9 }, message: "must NOT have more than 9 characters" }];
                                                return false;
                                              } else {
                                                if (!pattern9.test(data37)) {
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
                                var valid0 = _errs77 === errors;
                              } else {
                                var valid0 = true;
                              }
                              if (valid0) {
                                if (data.extensions !== void 0) {
                                  let data38 = data.extensions;
                                  const _errs82 = errors;
                                  if (errors === _errs82) {
                                    if (data38 && typeof data38 == "object" && !Array.isArray(data38)) {
                                      if (Object.keys(data38).length > 32) {
                                        validate20.errors = [{ instancePath: instancePath + "/extensions", schemaPath: "#/properties/extensions/maxProperties", keyword: "maxProperties", params: { limit: 32 }, message: "must NOT have more than 32 properties" }];
                                        return false;
                                      } else {
                                        for (const key11 in data38) {
                                          if (!pattern10.test(key11)) {
                                            validate20.errors = [{ instancePath: instancePath + "/extensions", schemaPath: "#/properties/extensions/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key11 }, message: "must NOT have additional properties" }];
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
                                  var valid0 = _errs82 === errors;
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
