# ContextHub — Product Purpose & Deep Test Plan

Use this document to understand what ContextHub is, then run structured tests after every meaningful change or deploy. Mark each case **Pass / Fail / Notes**.

---

## 1. Product purpose

**ContextHub** is a **team knowledge agent**.

You upload company docs (PDF / DOCX / Markdown). They are chunked, embedded, and stored in Supabase (pgvector). Chat uses an AI that can:

1. **Search your docs** (`searchMemory` / RAG) for internal questions  
2. **Search the live web** (`webSearch` / Perplexity) for news and external facts  
3. **Remember the chat** (session history) and **follow preferences** (short answers, bullets, custom rules)  
4. **Trace every run** so admins can inspect tools, cost, latency, evals, and replay

**Core promise:** ask once → agent picks memory and/or web → answer with sources, privately scoped to your team.

```text
Upload → chunk → embed → ask → agent picks searchMemory or webSearch → answer + sources
```

| Surface | Role |
|---------|------|
| `/` Chat | Conversations, streaming answers, Past chats / Preferences tabs |
| `/upload` | Drop files, view stored docs (stitched chunks) |
| `/dashboard` | Admin-only metrics, evals, traces, replay |

---

## 2. How to use this plan

1. Run **Smoke** after every local start or deploy.  
2. Run **Golden path** before every production push.  
3. Run full suites (sections 3–10) when touching RAG, auth, chat streaming, or dashboard.  
4. Record results: date, environment (local / preview / prod), tester, Pass/Fail/Notes.

---

## 3. Smoke (≈ 5 minutes)

| ID | Steps | Expected | Result |
|----|--------|----------|--------|
| S1 | Open app unsigned | Redirected to sign-in | |
| S2 | Sign in | Lands on Chat; nav shows Chat + Upload | |
| S3 | Ask `hi` | Streaming reply; no blank double bubble | |
| S4 | Refresh | Conversation restores (or empty new chat if none) | |

---

## 4. Auth & team isolation (critical)

| ID | Steps | Expected | Result |
|----|--------|----------|--------|
| A1 | User A uploads a unique PDF (fake policy name) | Upload succeeds; appears in Docs | |
| A2 | User A asks about that policy | Answer cites the doc / memory | |
| A3 | Sign in as User B | Cannot see User A’s docs in Upload → Docs | |
| A4 | User B asks the same policy question | Must **not** leak User A’s content | |
| A5 | Hit `/dashboard` as non-admin when `ADMIN_USER_IDS` is set | Redirected; no Dashboard nav | |
| A6 | Hit `/dashboard` as admin | Dashboard loads | |

---

## 5. Upload & document viewer

| ID | Steps | Expected | Result |
|----|--------|----------|--------|
| U1 | Upload `.txt` / `.md` (preview off) | Auto-save → chat with upload notice | |
| U2 | Upload with “Preview & edit” on | Editable title/body; save only on confirm | |
| U3 | Upload PDF with real text | Readable extract; chunks > 0 | |
| U4 | Upload DOCX | Same as U3 | |
| U5 | Upload scanned / image-only PDF | Clear error or empty extract — no silent fake success | |
| U6 | File > 10MB | Rejected with clear message | |
| U7 | Unsupported type (e.g. `.exe`) | Rejected | |
| U8 | Open **Your files** → click a doc | Full stitched text appears | |
| U9 | **Ask in chat** from viewer | Chat opens with question prefilled | |
| U10 | Re-upload same title twice | Behavior clear; chat still finds content | |

**Deep check:** Ask a question that only that file can answer (a unique phrase inside the file). If the answer misses it, RAG or chunking is broken.

---

## 6. Chat — routing, tools, streaming

| ID | Steps | Expected | Result |
|----|--------|----------|--------|
| C1 | Ask about uploaded doc content | Uses `searchMemory`; grounded answer; tools/sources shown | |
| C2 | Ask “What’s happening in AI news today?” | Uses `webSearch`; timely answer | |
| C3 | Ask something needing both (e.g. compare policy to industry norms) | May call both; separates internal vs web | |
| C4 | Ask about content not in docs | Honest “not in uploaded docs” — no fake policies | |
| C5 | Watch stream | Tokens appear progressively; thinking row goes away once text starts | |
| C6 | Send long message | No crash; textarea grows reasonably | |
| C7 | Spam Send while loading | Second send blocked / ignored until done | |
| C8 | Network drop mid-stream | Error shown; UI recovers; can send again | |

**Deep check:** On Dashboard, open the matching run timeline. Confirm order: user → router → tool → LLM finish. Tool names should match what you expected.

---

## 7. Session memory & preferences

| ID | Steps | Expected | Result |
|----|--------|----------|--------|
| M1 | “My name is Aakash” then “What’s my name?” | Remembers within same chat | |
| M2 | **New chat**, then ask name again | Does **not** remember previous chat | |
| M3 | Switch via **Past chats** | Full history reloads | |
| M4 | Enable “User prefers short answers” | Next long-topic answer is shorter | |
| M5 | Enable “User prefers bullet points” | Answer uses bullets | |
| M6 | Add custom pref, then remove it | Behavior changes on / off | |
| M7 | Refresh with prefs on | Prefs still active | |

---

## 8. UI / UX

| ID | Steps | Expected | Result |
|----|--------|----------|--------|
| X1 | Chat header | **Past chats** / **Preferences** tabs + New chat — no clutter | |
| X2 | Click Past chats twice | Opens then closes; chat stays main focus | |
| X3 | Mobile width | Tabs work; sidebar overlays; chat usable | |
| X4 | Upload page | Same pattern for **Your files** | |
| X5 | Empty chat | Clear CTA + 3 suggestions + upload link | |

---

## 9. Admin dashboard

| ID | Steps | Expected | Result |
|----|--------|----------|--------|
| D1 | After a memory chat, open Dashboard | New run with cost / latency / status | |
| D2 | Filter by date / agent / status | List updates; total cost matches filter | |
| D3 | Click a run | Timeline: user → router → tool → response | |
| D4 | Metrics charts | Load without errors; fail chart reflects real fails | |
| D5 | Run evals | Suite completes; pass/fail visible | |
| D6 | Replay a success run | Side-by-side old vs new answer | |
| D7 | Replay a failed run | Amber Replay works; new run created | |

---

## 10. API / security probes

| ID | Check | Expected | Result |
|----|--------|----------|--------|
| P1 | `GET /api/documents` (signed in) | Only your team’s docs | |
| P2 | `GET /api/documents/view?title=...` for another team’s title | 404 / empty — no leak | |
| P3 | `GET /api/dashboard/runs` as non-admin | 401 / 403 | |
| P4 | `POST /api/evals/run` without `EVAL_API_SECRET` | Rejected | |
| P5 | Unsigned `POST /api/chat` | 401 | |

---

## 11. Golden path (every deploy)

Do these eight steps in order. If all pass, the product’s core promise is intact.

1. Sign in  
2. Upload a PDF with a **unique phrase**  
3. Open Docs → confirm that phrase is visible  
4. Ask a question that requires that phrase  
5. Ask a **web news** question  
6. Set **short-answer** pref → ask again  
7. Open Dashboard → find both runs → timeline → Replay one  
8. Second user (or sign-out isolation check) → confirm no leak  

---

## 12. Deeper testing beyond manual clicks

| Layer | What to do |
|-------|------------|
| **Eval suite** | Keep `/api/evals/run` + seeded cases as an automated quality gate after deploy |
| **Langfuse / traces** | Spot slow tools, wrong tool choice, high cost |
| **Fixture docs** | Keep 2–3 fixed PDFs with known Q&A pairs; never change them — gold standards |
| **Pair testing** | One person uploads; another tries to leak; third is admin-only |
| **Latency budget** | Record p50/p95 for memory vs web chats; alert if web is consistently very slow |
| **Failure injection** | Temporarily break Perplexity / Gemini key → UI must show clean errors |

---

## 13. Suggested priority

1. **Isolation (A1–A4)** — privacy bugs are the worst  
2. **RAG golden questions (U + C1)** — product value  
3. **Router (C2–C3)** — wrong tool = wrong product  
4. **Memory / prefs (M)** — sticky UX  
5. **Dashboard / replay (D)** — ops confidence  
6. **UI polish (X)** — after behavior is solid  

---

## 14. Related docs

| Doc | Topic |
|-----|--------|
| [WEEK7.md](./WEEK7.md) | Session memory + preferences |
| [WEEK9.md](./WEEK9.md) | Trace viewer / admin dashboard |
| [WEEK10.md](./WEEK10.md) | Metrics |
| [WEEK11.md](./WEEK11.md) | Evals |
| [WEEK12.md](./WEEK12.md) | Replay + deploy |

For a printable run sheet with empty result columns only, see [TEST-CASES.md](./TEST-CASES.md).

To add **automated unit tests**, see [HOW-TO-WRITE-TESTS.md](./HOW-TO-WRITE-TESTS.md) and run `npm run test:run`.
