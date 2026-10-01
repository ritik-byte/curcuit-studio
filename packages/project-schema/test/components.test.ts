import { test } from "node:test";
import assert from "node:assert/strict";
import fixture from "../../../tests/fixtures/uno-led-button.project.json" with { type: "json" };
import { validateProject } from "../src/validate.ts";
import type { Project } from "../src/storage.ts";

const fresh = (): Project => structuredClone(fixture) as unknown as Project;

test("Component expansion: LED supports color property (red, green, blue, yellow)", () => {
  for (const color of ["red", "green", "blue", "yellow"] as const) {
    const project = fresh();
    const led = project.components.find(c => c.type === "led")!;
    (led.properties as Record<string, unknown>).color = color;
    const result = validateProject(project);
    assert.equal(result.valid, true, `LED color ${color} should be valid`);
  }
});

test("Component expansion: LED rejects invalid color", () => {
  const project = fresh();
  const led = project.components.find(c => c.type === "led")!;
  (led.properties as Record<string, unknown>).color = "magenta";
  const result = validateProject(project);
  assert.equal(result.valid, false);
  assert.ok(result.issues.some(i => i.code === "SCHEMA_INVALID"));
});

test("Component expansion: switch component with pins 1 and 2 is valid", () => {
  const project = fresh();
  // Replace button with switch
  project.components = project.components.filter(c => c.type !== "button");
  project.components.push({
    id: "switch",
    type: "switch" as any,
    modelVersion: "1.0.0",
    position: { x: 400, y: 280 },
    rotation: 0,
    properties: { closed: true }
  });
  // Rewire button wires to switch
  for (const wire of project.wires) {
    if (wire.from.componentId === "button") wire.from.componentId = "switch";
    if (wire.to.componentId === "button") wire.to.componentId = "switch";
  }
  const result = validateProject(project);
  assert.equal(result.valid, true, JSON.stringify(result.issues));
});

test("Component expansion: buzzer component with pins POS and NEG is valid", () => {
  const project = fresh();
  project.components.push({
    id: "buzzer",
    type: "buzzer" as any,
    modelVersion: "1.0.0",
    position: { x: 500, y: 280 },
    rotation: 0,
    properties: {}
  });
  project.wires.push({
    id: "wire-buzzer-pos",
    from: { componentId: "uno", pinId: "D13" },
    to: { componentId: "buzzer", pinId: "POS" }
  });
  project.wires.push({
    id: "wire-buzzer-neg",
    from: { componentId: "buzzer", pinId: "NEG" },
    to: { componentId: "uno", pinId: "GND" }
  });
  const result = validateProject(project);
  assert.equal(result.valid, true, JSON.stringify(result.issues));
});

test("Component expansion: unsupported pin on switch or buzzer is rejected", () => {
  const project = fresh();
  project.components.push({
    id: "buzzer",
    type: "buzzer" as any,
    modelVersion: "1.0.0",
    position: { x: 500, y: 280 },
    rotation: 0,
    properties: {}
  });
  project.wires.push({
    id: "wire-buzzer-invalid",
    from: { componentId: "buzzer", pinId: "INVALID_PIN" },
    to: { componentId: "uno", pinId: "GND" }
  });
  const result = validateProject(project);
  assert.equal(result.valid, false);
  assert.ok(result.issues.some(i => i.code === "UNSUPPORTED_PIN"));
});

test("Component expansion: PIR motion sensor with OUT and GND pins is valid", () => {
  const project = fresh();
  // Replace button with pir
  project.components = project.components.filter(c => c.type !== "button");
  project.components.push({
    id: "pir",
    type: "pir" as any,
    modelVersion: "1.0.0",
    position: { x: 420, y: 280 },
    rotation: 0,
    properties: { motion: true }
  });
  project.wires = project.wires.filter(w => w.from.componentId !== "button" && w.to.componentId !== "button");
  project.wires.push({
    id: "wire-pir-out",
    from: { componentId: "pir", pinId: "OUT" },
    to: { componentId: "uno", pinId: "D2" }
  });
  project.wires.push({
    id: "wire-pir-gnd",
    from: { componentId: "pir", pinId: "GND" },
    to: { componentId: "uno", pinId: "GND" }
  });
  const result = validateProject(project);
  assert.equal(result.valid, true, JSON.stringify(result.issues));
});

test("Scratch project: newProject('blank') creates valid standalone Uno project", async () => {
  const { newProject } = await import("../src/storage.ts");
  const blank = newProject("blank");
  assert.equal(blank.components.length, 1);
  assert.equal(blank.components[0].type, "uno");
  assert.equal(blank.wires.length, 0);
  assert.ok(blank.firmware.files[0].content.includes("pinMode(13, OUTPUT)"));
  const result = validateProject(blank);
  assert.equal(result.valid, true, JSON.stringify(result.issues));
});

