import { test } from "node:test";
import assert from "node:assert/strict";
import fixture from "../../../tests/fixtures/uno-led-button.project.json" with { type: "json" };
import { ProjectHistory } from "../src/history.ts";
import type { Project } from "../src/storage.ts";

test("ProjectHistory: initial state has no undo or redo", () => {
  const p = structuredClone(fixture) as unknown as Project;
  const history = new ProjectHistory(p);
  assert.equal(history.canUndo(), false);
  assert.equal(history.canRedo(), false);
  assert.deepEqual(history.current(), p);
});

test("ProjectHistory: push adds state and enables undo", () => {
  const p1 = structuredClone(fixture) as unknown as Project;
  const history = new ProjectHistory(p1);

  const p2 = structuredClone(p1);
  p2.title = "Updated title";
  history.push(p2);

  assert.equal(history.canUndo(), true);
  assert.equal(history.canRedo(), false);
  assert.equal(history.current().title, "Updated title");

  const undone = history.undo();
  assert.ok(undone);
  assert.equal(undone.title, fixture.title);
  assert.equal(history.canUndo(), false);
  assert.equal(history.canRedo(), true);

  const redone = history.redo();
  assert.ok(redone);
  assert.equal(redone.title, "Updated title");
  assert.equal(history.canUndo(), true);
  assert.equal(history.canRedo(), false);
});

test("ProjectHistory: pushing new change after undo clears redo stack", () => {
  const p1 = structuredClone(fixture) as unknown as Project;
  const history = new ProjectHistory(p1);

  const p2 = structuredClone(p1);
  p2.title = "Step 2";
  history.push(p2);

  history.undo();
  assert.equal(history.canRedo(), true);

  const p3 = structuredClone(p1);
  p3.title = "Step 3 (divergent)";
  history.push(p3);

  assert.equal(history.canRedo(), false);
  assert.equal(history.current().title, "Step 3 (divergent)");
});

test("ProjectHistory: identical push is ignored", () => {
  const p1 = structuredClone(fixture) as unknown as Project;
  const history = new ProjectHistory(p1);

  const p1Duplicate = structuredClone(p1);
  history.push(p1Duplicate);
  assert.equal(history.canUndo(), false);
});

test("ProjectHistory: maxDepth limits stack size", () => {
  const p1 = structuredClone(fixture) as unknown as Project;
  const history = new ProjectHistory(p1, 3);

  for (let i = 1; i <= 5; i++) {
    const p = structuredClone(p1);
    p.title = `Step ${i}`;
    history.push(p);
  }

  assert.equal(history.current().title, "Step 5");
  // Can undo at most 3 times because maxDepth is 3
  assert.ok(history.undo());
  assert.ok(history.undo());
  assert.ok(history.undo());
  assert.equal(history.canUndo(), false);
});

test("ProjectHistory: reset clears stacks and updates current", () => {
  const p1 = structuredClone(fixture) as unknown as Project;
  const history = new ProjectHistory(p1);

  const p2 = structuredClone(p1);
  p2.title = "Changed";
  history.push(p2);

  const freshP = structuredClone(p1);
  freshP.title = "Fresh Start";
  history.reset(freshP);

  assert.equal(history.canUndo(), false);
  assert.equal(history.canRedo(), false);
  assert.equal(history.current().title, "Fresh Start");
});
