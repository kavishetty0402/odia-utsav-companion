import { describe, expect, it } from "vitest";
import { normalizeFirstName } from "@/lib/app-preferences";

describe("normalizeFirstName", () => {
  it("keeps only the first name when multiple words are entered", () => {
    expect(normalizeFirstName("  Ananya Mohanty  ")).toBe("Ananya");
  });

  it("returns null for empty or whitespace-only input", () => {
    expect(normalizeFirstName("")).toBeNull();
    expect(normalizeFirstName("   ")).toBeNull();
  });

  it("caps very long names to 40 characters", () => {
    const longName = "A".repeat(60);
    expect(normalizeFirstName(longName)).toHaveLength(40);
  });
});