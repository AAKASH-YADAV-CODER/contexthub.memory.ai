import { describe, expect, it } from "vitest";
import { scoreKeywords } from "@/lib/evals/score";

describe("scoreKeywords", () => {
  it("passes when all keywords appear (case-insensitive)", () => {
    const result = scoreKeywords(
      "Our leave policy allows 20 days.",
      ["Leave Policy", "20 days"]
    );
    expect(result.passed).toBe(true);
    expect(result.matched).toEqual(["Leave Policy", "20 days"]);
    expect(result.missing).toEqual([]);
  });

  it("fails when fewer than half the keywords match", () => {
    const result = scoreKeywords("hello world", ["leave", "policy", "vacation"]);
    expect(result.passed).toBe(false);
    expect(result.matched).toEqual([]);
    expect(result.missing).toHaveLength(3);
  });

  it("passes when at least half match (≥2 keywords)", () => {
    const result = scoreKeywords(
      "The policy is updated.",
      ["policy", "vacation"]
    );
    expect(result.passed).toBe(true);
    expect(result.matched).toEqual(["policy"]);
    expect(result.missing).toEqual(["vacation"]);
  });

  it("passes non-empty answer when no keywords are expected", () => {
    expect(scoreKeywords("anything", []).passed).toBe(true);
    expect(scoreKeywords("   ", []).passed).toBe(false);
  });
});
