import { describe, expect, it } from "vitest";
import uz from "@/messages/uz.json";
import ru from "@/messages/ru.json";
import en from "@/messages/en.json";

function collectLeafPaths(obj: Record<string, unknown>, prefix = ""): string[] {
  const paths: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    const next = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      paths.push(...collectLeafPaths(value as Record<string, unknown>, next));
    } else {
      expect(typeof value, `Expected string at ${next}`).toBe("string");
      expect((value as string).trim().length, `Empty string at ${next}`).toBeGreaterThan(0);
      paths.push(next);
    }
  }
  return paths.sort();
}

describe("i18n message files", () => {
  it("have identical key paths and non-empty strings across uz, ru, and en", () => {
    const uzKeys = collectLeafPaths(uz as unknown as Record<string, unknown>);
    const ruKeys = collectLeafPaths(ru as unknown as Record<string, unknown>);
    const enKeys = collectLeafPaths(en as unknown as Record<string, unknown>);

    expect(ruKeys).toEqual(uzKeys);
    expect(enKeys).toEqual(uzKeys);
  });
});

