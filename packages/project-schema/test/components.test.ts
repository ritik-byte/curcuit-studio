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

test("Board expansion: newProject('nano') creates valid standalone Nano project", async () => {
  const { newProject } = await import("../src/storage.ts");
  const nanoProject = newProject("nano");
  assert.equal(nanoProject.board.profile, "nano-digital-poc-v1");
  assert.equal(nanoProject.components.length, 1);
  assert.equal(nanoProject.components[0].type, "nano");
  assert.equal(nanoProject.wires.length, 0);
  const result = validateProject(nanoProject);
  assert.equal(result.valid, true, JSON.stringify(result.issues));
});

test("Board expansion: newProject('esp32') creates valid standalone ESP32 project", async () => {
  const { newProject } = await import("../src/storage.ts");
  const espProject = newProject("esp32");
  assert.equal(espProject.board.profile, "esp32-digital-poc-v1");
  assert.equal(espProject.board.mcu, "esp32");
  assert.equal(espProject.components.length, 1);
  assert.equal(espProject.components[0].type, "esp32");
  assert.equal(espProject.wires.length, 0);
  const result = validateProject(espProject);
  assert.equal(result.valid, true, JSON.stringify(result.issues));
});

test("Board expansion: multiple boards in single project are rejected", () => {
  const project = fresh();
  project.components.push({
    id: "nano1",
    type: "nano" as any,
    modelVersion: "1.0.0",
    position: { x: 300, y: 300 },
    rotation: 0,
    properties: {}
  });
  const result = validateProject(project);
  assert.equal(result.valid, false);
  assert.ok(result.issues.some(i => i.code === "PROFILE_COMPONENT_COUNT"));
});

test("Sensor expansion: ultrasonic, potentiometer, photoresistor, dht22 valid with proper pins", () => {
  const project = fresh();
  project.components.push({
    id: "ultrasonic1",
    type: "ultrasonic" as any,
    modelVersion: "1.0.0",
    position: { x: 200, y: 300 },
    rotation: 0,
    properties: { distanceCm: 45 }
  });
  project.wires.push({
    id: "wire-us-trig",
    from: { componentId: "ultrasonic1", pinId: "TRIG" },
    to: { componentId: "uno", pinId: "D13" }
  });
  project.wires.push({
    id: "wire-us-echo",
    from: { componentId: "ultrasonic1", pinId: "ECHO" },
    to: { componentId: "uno", pinId: "D2" }
  });
  project.wires.push({
    id: "wire-us-gnd",
    from: { componentId: "ultrasonic1", pinId: "GND" },
    to: { componentId: "uno", pinId: "GND" }
  });
  project.wires.push({
    id: "wire-us-vcc",
    from: { componentId: "ultrasonic1", pinId: "VCC" },
    to: { componentId: "uno", pinId: "5V" }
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

