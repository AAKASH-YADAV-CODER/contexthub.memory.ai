import { describe, expect, it } from "vitest";
import { estimateCostUsd } from "@/lib/observability/pricing";

describe("estimateCostUsd", () => {
  it("estimates cost from input and output tokens", () => {
    // gemini-3.8-flash: $0.1 / 1M input, $0.4 / 1M output
    const cost = estimateCostUsd("gemini-3.8-flash", {
      input: 1_000_000,
      output: 1_000_000,
      total: 2_000_000,
    });
    expect(cost).toBe(0.5);
  });

  it("falls back to flash pricing for unknown models", () => {
    const known = estimateCostUsd("gemini-3.8-flash", {
      input: 1000,
      output: 500,
      total: 1500,
    });
    const unknown = estimateCostUsd("totally-unknown-model", {
      input: 1000,
      output: 500,
      total: 1500,
    });
    expect(unknown).toBe(known);
  });

  it("returns ~0 for tiny usage", () => {
    const cost = estimateCostUsd("gemini-embedding-001", {
      input: 10,
      output: 0,
      total: 10,
    });
    expect(cost).toBeGreaterThanOrEqual(0);
    expect(cost).toBeLessThan(0.001);
  });
});
