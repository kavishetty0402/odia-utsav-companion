import { describe, expect, it } from "vitest";
import { canShowDraft } from "@/lib/draft-visibility";

describe("Admin-only draft visibility", () => {
  it("never exposes draft status to regular visitors", () => {
    expect(canShowDraft(false, false)).toBe(false);
    expect(canShowDraft(false, true)).toBe(false);
  });

  it("shows an unreviewed festival only to an authenticated admin", () => {
    expect(canShowDraft(true, false)).toBe(true);
    expect(canShowDraft(true, true)).toBe(false);
  });
});
