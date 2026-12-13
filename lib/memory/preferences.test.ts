import { describe, expect, it, vi } from "vitest";

// preferences.ts imports Supabase at module load — stub it for unit tests
vi.mock("@/lib/supabase/server", () => ({
  supabase: {},
}));

import { formatPreferencesForPrompt } from "@/lib/memory/preferences";

describe("formatPreferencesForPrompt", () => {
  it("explains when no preferences are set", () => {
    expect(formatPreferencesForPrompt([])).toBe(
      "No user preferences set."
    );
  });

  it("formats each preference as a bullet", () => {
    expect(
      formatPreferencesForPrompt([
        "User prefers short answers",
        "User prefers bullet points",
      ])
    ).toBe(
      "- User prefers short answers\n- User prefers bullet points"
    );
  });
});
