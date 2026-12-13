# How to write tests for ContextHub

This guide shows how to add automated tests going forward, and when to use manual cases from [TEST-PLAN.md](./TEST-PLAN.md) instead.

---

## 1. What kind of test should I write?

| Type | When to use | Example in this repo |
|------|-------------|----------------------|
| **Unit** | Pure functions: input → output, no DB/network | `lib/chunker.test.ts`, `lib/admin.test.ts` |
| **Integration** | One API + DB/auth (needs env / mocks) | Later: `POST /api/documents` with mocked Supabase |
| **E2E / manual** | Full UI flows (upload → chat → dashboard) | [TEST-CASES.md](./TEST-CASES.md) |
| **Eval** | LLM answer quality | `npm run eval` + seeded eval cases |

**Rule of thumb:** if the code has no Clerk/Supabase/Gemini calls, write a **unit test**. If it needs a browser and a real login, keep it in the **manual test plan** (or Playwright later).

---

## 2. Run the automated tests

```bash
npm test
# or once:
npm run test:run
```

Config lives in `vitest.config.ts`. Tests are any file named `*.test.ts` or `*.spec.ts`.

---

## 3. Recipe: add a new unit test

### Step A — Pick a pure function

Good targets:

- `lib/chunker.ts` → `chunkText`
- `lib/admin.ts` → `isAdminUserId`
- `lib/evals/score.ts` → `scoreKeywords`
- `lib/observability/pricing.ts` → `estimateCostUsd`
- helpers that only transform data

Avoid putting unit tests next to files that import Supabase/Clerk at the top unless you mock those modules.

### Step B — Create `something.test.ts` next to the code

```ts
import { describe, expect, it } from "vitest";
import { chunkText } from "@/lib/chunker";

describe("chunkText", () => {
  it("returns empty array for blank input", () => {
    expect(chunkText("")).toEqual([]);
  });
});
```

### Step C — Follow AAA

1. **Arrange** — set up inputs / env  
2. **Act** — call the function  
3. **Assert** — check the result  

```ts
it("allows only listed admins", () => {
  // Arrange
  process.env.ADMIN_USER_IDS = "user_a";

  // Act
  const ok = isAdminUserId("user_a");
  const no = isAdminUserId("user_b");

  // Assert
  expect(ok).toBe(true);
  expect(no).toBe(false);
});
```

### Step D — Name tests like a sentence

```text
it("rejects files over 10MB")     ✅ clear
it("works")                       ❌ useless
it("test1")                       ❌ useless
```

Pattern: `it("does X when Y")`.

### Step E — Cover happy path + edge cases

For every function, try at least:

1. Normal / happy path  
2. Empty / null-ish input  
3. Boundary (exact size limit, one keyword, etc.)  
4. Failure / rejection path  

---

## 4. Template you can copy

```ts
import { afterEach, describe, expect, it } from "vitest";
import { myFunction } from "@/lib/my-module";

describe("myFunction", () => {
  afterEach(() => {
    // reset env or mocks if you changed them
  });

  it("returns expected result for normal input", () => {
    expect(myFunction("hello")).toEqual(/* ... */);
  });

  it("handles empty input safely", () => {
    expect(myFunction("")).toEqual(/* ... */);
  });

  it("rejects invalid input", () => {
    expect(() => myFunction("bad")).toThrow(/message/);
  });
});
```

---

## 5. How to turn a manual case into an automated one

From [TEST-CASES.md](./TEST-CASES.md):

| Manual ID | Can automate? | How |
|-----------|---------------|-----|
| U6 file > 10MB | Yes (unit/API) | Test extract/upload validation with a fake size check |
| A5 non-admin dashboard | Yes (unit) | Already covered by `isAdminUserId` |
| C1 searchMemory used | Partial | Hard in unit tests; use Dashboard timeline + evals |
| M1 remembers name | Manual / E2E | Needs chat API + DB |
| Golden path | Manual / E2E | Keep as deploy checklist |

**Ask:** “Can I call one function with fixed inputs and assert the output?”  
- Yes → unit test  
- No → leave manual, or plan Playwright later  

---

## 6. Writing good assertions

```ts
// Prefer specific values
expect(chunks).toHaveLength(3);
expect(cost).toBe(0.5);

// Prefer meaning over snapshots for small outputs
expect(formatPreferencesForPrompt([])).toBe("No user preferences set.");

// For floats / money, use ranges if rounding varies
expect(cost).toBeGreaterThanOrEqual(0);
expect(cost).toBeLessThan(0.001);
```

---

## 7. Env vars in tests

If the code reads `process.env`:

1. Save the original value  
2. Set what you need in the test  
3. Restore in `afterEach`  

See `lib/admin.test.ts` for the pattern.

---

## 8. What not to do

- Don’t call real Gemini / Perplexity / Supabase in unit tests (slow, flaky, costs money).  
- Don’t assert on full LLM answer text in unit tests (non-deterministic). Use keyword evals instead.  
- Don’t test implementation details (private helpers) unless they own real business rules.  
- Don’t skip failing tests permanently — fix or delete.

---

## 9. Suggested next tests to add

1. `lib/extract-text.ts` — reject empty / unsupported (with mocked file buffers)  
2. Documents API validation — `title`/`content` required (mock `requireUserTeam`)  
3. Playwright smoke — sign-in redirect + chat page loads  
4. Keep expanding [TEST-CASES.md](./TEST-CASES.md) for flows you still run by hand  

---

## 10. Quick checklist before you open a PR

- [ ] `npm run test:run` passes  
- [ ] New pure logic has at least one test  
- [ ] Manual golden path still makes sense if you changed chat/upload/auth  
- [ ] No secrets committed in test fixtures  

---

## Related files

| Path | Role |
|------|------|
| `vitest.config.ts` | Test runner config |
| `lib/*.test.ts` | Example unit tests |
| [TEST-PLAN.md](./TEST-PLAN.md) | Product purpose + deep manual testing |
| [TEST-CASES.md](./TEST-CASES.md) | Pass/Fail run sheet |
