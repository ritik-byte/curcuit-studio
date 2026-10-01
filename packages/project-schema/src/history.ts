import type { Project } from "./storage.ts";

export class ProjectHistory {
  private past: Project[] = [];
  private present: Project;
  private future: Project[] = [];
  private readonly maxDepth: number;

  constructor(initial: Project, maxDepth = 50) {
    this.present = structuredClone(initial);
    this.maxDepth = Math.max(1, maxDepth);
  }

  current(): Project {
    return structuredClone(this.present);
  }

  canUndo(): boolean {
    return this.past.length > 0;
  }

  canRedo(): boolean {
    return this.future.length > 0;
  }

  push(project: Project): void {
    const serializedNew = JSON.stringify(project);
    const serializedCurrent = JSON.stringify(this.present);
    if (serializedNew === serializedCurrent) return;

    this.past.push(this.present);
    if (this.past.length > this.maxDepth) {
      this.past.shift();
    }
    this.present = structuredClone(project);
    this.future.length = 0;
  }

  undo(): Project | undefined {
    if (this.past.length === 0) return undefined;
    this.future.push(this.present);
    this.present = this.past.pop()!;
    return structuredClone(this.present);
  }

  redo(): Project | undefined {
    if (this.future.length === 0) return undefined;
    this.past.push(this.present);
    this.present = this.future.pop()!;
    return structuredClone(this.present);
  }

  reset(initial: Project): void {
    this.present = structuredClone(initial);
    this.past.length = 0;
    this.future.length = 0;
  }
}
