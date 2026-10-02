import { test } from "node:test";
import assert from "node:assert/strict";
import fixture from "../../../tests/fixtures/uno-led-button.project.json" with { type: "json" };
import { validateProject } from "../src/validate.ts";

const fresh = () => structuredClone(fixture);
function rejected(value: unknown, code: string) {
  const result = validateProject(value);
  assert.equal(result.valid, false);
  assert.ok(result.issues.some(issue => issue.code === code), JSON.stringify(result.issues));
}

test("FR-001/003: valid project preserves source, pin identities and metadata through JSON", () => {
  const value = fresh();
  const before = JSON.stringify(value);
  assert.deepEqual(validateProject(value), { valid: true, issues: [] });
  assert.deepEqual(JSON.parse(before), value);
  assert.equal(JSON.stringify(value), before, "validation must not modify user data");
});

test("FR-003: incomplete editing graph can be saved (run validation is separate)", () => {
  const value = fresh();
  value.wires = [];
  assert.equal(validateProject(value).valid, true);
});

for (const [field, wrong] of [["clockHz", 8000000], ["flashBytes", 65536], ["sramBytes", 8192], ["applicationBytes", 32768]] as const) {
  test("FR-006: reject wrong Uno " + field, () => {
    const value = fresh(); value.board[field] = wrong; rejected(value, "SCHEMA_INVALID");
  });
}

test("NFR-004: unsupported project major is explicit", () => {
  const value = fresh(); value.schemaVersion = 2; rejected(value, "UNSUPPORTED_VERSION");
});

test("FR-003: no coercion of a string schema version", () => {
  rejected({ ...fresh(), schemaVersion: "1" }, "SCHEMA_INVALID");
});

test("FR-010: unsupported board and component model are rejected", () => {
  const board = fresh(); board.board.profile = "mega"; rejected(board, "SCHEMA_INVALID");
  const model = fresh(); model.components[1].type = "motor"; rejected(model, "SCHEMA_INVALID");
  const version = fresh(); version.components[1].modelVersion = "2.0.0"; rejected(version, "SCHEMA_INVALID");
});

test("FR-003: dangling wire endpoint is rejected", () => {
  const value = fresh(); value.wires[0].from.componentId = "missing"; rejected(value, "DANGLING_ENDPOINT");
});

test("FR-003: duplicate component and wire identities are rejected", () => {
  const component = fresh(); component.components[1].id = "uno"; rejected(component, "DUPLICATE_ID");
  const wire = fresh(); wire.wires[1].id = "w1"; rejected(wire, "DUPLICATE_ID");
});

test("FR-010: pins belong to their selected model", () => {
  const value = fresh(); value.wires[0].from.pinId = "INVALID_PIN"; rejected(value, "UNSUPPORTED_PIN");
});

test("FR-010: series resistor value is fixed for this profile", () => {
  const value = fresh(); value.components[2].properties.resistanceOhms = 0; rejected(value, "SCHEMA_INVALID");
});

test("FR-003: one instance of each approved board model", () => {
  const value = fresh(); value.components.push({ ...value.components[0], id: "uno2" });
  rejected(value, "PROFILE_COMPONENT_COUNT");
  const multi = fresh(); multi.components.push({ ...multi.components[1], id: "led2" });
  assert.equal(validateProject(multi).valid, true);
});

test("NFR-003: source path cannot traverse out of scratch or select scripts", () => {
  for (const path of ["../sketch.ino", "C:\\secret.ino", "build.sh", "sub/sketch.ino"]) {
    const value = fresh(); value.firmware.files[0].path = path; rejected(value, "SCHEMA_INVALID");
  }
});

test("NFR-003: rejects executable model fields, malformed shapes and oversized source", () => {
  rejected({ ...fresh(), script: "evil()" }, "SCHEMA_INVALID");
  for (const value of [null, [], "text", { schemaVersion: 1 }]) rejected(value, "SCHEMA_INVALID");
  const value = fresh(); value.firmware.files[0].content = "x".repeat(1024 * 1024);
  rejected(value, "PROJECT_TOO_LARGE");
});

test("NFR-003: object depth is bounded before schema validation", () => {
  const value: any = fresh();
  let cursor = value.extensions["studio.example:lesson"];
  for (let i = 0; i < 70; i++) { cursor.child = {}; cursor = cursor.child; }
  rejected(value, "PROJECT_TOO_DEEP");
});

test("NFR-003: circular and non-JSON data returns errors, not exceptions", () => {
  const cyclic: any = fresh(); cyclic.extensions.loop = cyclic; rejected(cyclic, "NOT_JSON");
  rejected({ ...fresh(), title: 1n }, "NOT_JSON");
});

test("NFR-002: component/wire order does not change structural validity", () => {
  const value = fresh(); value.components.reverse(); value.wires.reverse();
  assert.equal(validateProject(value).valid, true);
});

test("NFR-003: virtual run limit and canonical cycle syntax are enforced", () => {
  const large = fresh(); large.simulation.maxCycles = "960000001"; rejected(large, "RUN_LIMIT");
  for (const limit of ["0", "-1", "01", "1\n", "1\r"]) {
    const value = fresh(); value.simulation.maxCycles = limit; rejected(value, "SCHEMA_INVALID");
  }
});

