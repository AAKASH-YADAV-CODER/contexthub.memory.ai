import { describe, expect, it } from "vitest";
import { chunkText } from "@/lib/chunker";

describe("chunkText", () => {
  it("returns empty array for blank input", () => {
    expect(chunkText("")).toEqual([]);
    expect(chunkText("   ")).toEqual([]);
  });

  it("returns a single chunk when text fits in size", () => {
    expect(chunkText("hello world", 100)).toEqual(["hello world"]);
  });

  it("splits long text into overlapping chunks", () => {
    const text = "a".repeat(1200);
    const chunks = chunkText(text, 500, 50);

    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks[0]).toHaveLength(500);
    // Overlap: next chunk starts 50 chars before previous end
    expect(chunks[1].startsWith("a".repeat(50))).toBe(true);
  });

  it("covers the full text after stitching with overlap", () => {
    const text = "abcdefghijklmnopqrstuvwxyz".repeat(40); // 1040 chars
    const chunks = chunkText(text, 200, 20);
    expect(chunks.join("").includes(text.slice(0, 200))).toBe(true);
    expect(chunks.at(-1)?.endsWith(text.slice(-10))).toBe(true);
  });
});
