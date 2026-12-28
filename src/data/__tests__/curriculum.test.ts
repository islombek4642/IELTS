import { describe, expect, it } from "vitest";
import {
  TASK2_MODULES,
  countWords,
  getLessonBySlug,
  getModuleBySlug,
} from "../task2-modules";

describe("Task 2 curriculum & helpers", () => {
  it("contains all 8 essay modules with at least 2 lessons each", () => {
    expect(TASK2_MODULES).toHaveLength(8);
    for (const mod of TASK2_MODULES) {
      expect(mod.lessons.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("returns undefined for unknown module or lesson slugs", () => {
    expect(getModuleBySlug("nonexistent")).toBeUndefined();
    expect(getLessonBySlug("agree-disagree", "unknown")).toBeUndefined();
    expect(getLessonBySlug("unknown", "remote-work-productivity")).toBeUndefined();
  });

  it("counts words accurately across whitespace edge cases", () => {
    expect(countWords("")).toBe(0);
    expect(countWords("   \n\t  ")).toBe(0);
    expect(countWords("  hello   world \n ")).toBe(2);
    expect(countWords("One two three four.")).toBe(4);
  });
});

