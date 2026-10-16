import validateShape from "./shape.generated.js";
import profile from "../uno-profile.json" with { type: "json" };
import {boardFor,boards} from './boards.ts';
import {PCB_KEY,validPcb} from './pcb.ts';
import {RANGE_SCENE_KEY,validRangeScene} from './range-scene.ts';

export interface ValidationIssue { code: string; path: string }
export interface ValidationResult { valid: boolean; issues: ValidationIssue[] }
interface Endpoint { componentId: string; pinId: string }
interface Project {
  board:{profile:string};firmware:{target:string};
  components: { id: string; type: keyof typeof profile.pins }[];
  wires: { id: string; from: Endpoint; to: Endpoint }[];
  simulation: { maxCycles: string };
}

const failure = (code: string, path = ""): ValidationResult => ({
  valid: false, issues: [{ code, path }],
});

// Check the JSON data boundary before recursion in a schema validator or serializer.
// The caller must also cap raw request bytes before parsing network input.
function checkJson(value: unknown, ancestors = new Set<object>(), depth = 0): string | undefined {
  if (depth > 64) return "PROJECT_TOO_DEEP";
  if (value === null || typeof value === "string" || typeof value === "boolean") return;
  if (typeof value === "number") return Number.isFinite(value) ? undefined : "NOT_JSON";
  if (typeof value !== "object") return "NOT_JSON";
  if (ancestors.has(value)) return "NOT_JSON";
  if (!Array.isArray(value) && Object.getPrototypeOf(value) !== Object.prototype
      && Object.getPrototypeOf(value) !== null) return "NOT_JSON";
  ancestors.add(value);
  for (const key of Reflect.ownKeys(value)) {
    if (Array.isArray(value) && key === "length") continue;
    if (typeof key !== "string") return "NOT_JSON";
    const descriptor = Object.getOwnPropertyDescriptor(value, key)!;
    if (!("value" in descriptor) || !descriptor.enumerable) return "NOT_JSON";
    const issue = checkJson(descriptor.value, ancestors, depth + 1);
    if (issue) return issue;
  }
  ancestors.delete(value);
}

export function validateProject(project: unknown): ValidationResult {
  const jsonIssue = checkJson(project);
  if (jsonIssue) return failure(jsonIssue);
  const encoded = JSON.stringify(project);
  if (new TextEncoder().encode(encoded).length > 1024 * 1024) return failure("PROJECT_TOO_LARGE");
  if (project && typeof project === "object" && "schemaVersion" in project
      && typeof project.schemaVersion === "number" && project.schemaVersion !== 1) {
    return failure("UNSUPPORTED_VERSION", "/schemaVersion");
  }
  if (!validateShape(project)) {
    return failure("SCHEMA_INVALID", validateShape.errors?.[0]?.instancePath ?? "");
  }
  const value = project as Project;
  const extension=(project as {extensions?:Record<string,unknown>}).extensions?.[PCB_KEY];
  if(extension!==undefined&&!validPcb(extension))return failure('INVALID_PCB','/extensions/'+PCB_KEY);
  const scene=(project as {extensions?:Record<string,unknown>}).extensions?.[RANGE_SCENE_KEY];
  if(scene!==undefined&&!validRangeScene(scene))return failure('INVALID_RANGE_SCENE','/extensions/'+RANGE_SCENE_KEY);
  if (BigInt(value.simulation.maxCycles) > BigInt(profile.maxCycles)) {
    return failure("RUN_LIMIT", "/simulation/maxCycles");
  }
  const components = new Map<string, Project["components"][number]>();
  const counts = new Map<string, number>();
  for (const [index, component] of value.components.entries()) {
    if (components.has(component.id)) return failure("DUPLICATE_ID", "/components/" + index + "/id");
    components.set(component.id, component);
    counts.set(component.type, (counts.get(component.type) ?? 0) + 1);
  }
  const boardCount = Object.values(boards).reduce((n,b)=>n+(counts.get(b.component)??0),0);
  if (boardCount !== (value.board.profile==='dc-circuit-v1'?0:1)) {
    return failure("PROFILE_COMPONENT_COUNT", "/components");
  }
  const board=boardFor(value);
  if(board.component&&counts.get(board.component)!==1)return failure('BOARD_MISMATCH','/components');
  if(value.firmware.target!==board.target && !(board.component==='nano'&&value.firmware.target==='arduino:avr:nano'))return failure('TARGET_MISMATCH','/firmware/target');
  const wireIds = new Set<string>();
  for (const [index, wire] of value.wires.entries()) {
    if (wireIds.has(wire.id)) return failure("DUPLICATE_ID", "/wires/" + index + "/id");
    wireIds.add(wire.id);
    for (const end of ["from", "to"] as const) {
      const endpoint = wire[end];
      const component = components.get(endpoint.componentId);
      const path = "/wires/" + index + "/" + end;
      if (!component) return failure("DANGLING_ENDPOINT", path);
      if (!(profile.pins[component.type] as readonly string[]).includes(endpoint.pinId)) return failure("UNSUPPORTED_PIN", path);
    }
  }
  return { valid: true, issues: [] };
}
