# ContextHub — Test Cases Run Sheet

**Environment:** local / preview / production  
**Date:**  
**Tester:**  
**Build / commit:**  

Copy a row’s result as `Pass` / `Fail` / `Blocked` and add notes when needed.

Full context and how-to: [TEST-PLAN.md](./TEST-PLAN.md).

---

## Smoke

| ID | Case | Result | Notes |
|----|------|--------|-------|
| S1 | Unsigned → sign-in redirect | | |
| S2 | Sign-in lands on Chat | | |
| S3 | Short chat streams cleanly | | |
| S4 | Refresh restores conversation | | |

---

## Auth & isolation

| ID | Case | Result | Notes |
|----|------|--------|-------|
| A1 | User A upload unique doc | | |
| A2 | User A RAG answer about that doc | | |
| A3 | User B cannot see A’s docs list | | |
| A4 | User B cannot get A’s content via chat | | |
| A5 | Non-admin blocked from Dashboard | | |
| A6 | Admin can open Dashboard | | |

---

## Upload & viewer

| ID | Case | Result | Notes |
|----|------|--------|-------|
| U1 | One-click `.txt` / `.md` upload | | |
| U2 | Preview & edit before save | | |
| U3 | PDF with text extracts | | |
| U4 | DOCX extracts | | |
| U5 | Scanned PDF handled safely | | |
| U6 | >10MB rejected | | |
| U7 | Unsupported type rejected | | |
| U8 | Click doc → stitched viewer | | |
| U9 | Ask in chat prefills question | | |
| U10 | Duplicate title behavior OK | | |

---

## Chat routing & streaming

| ID | Case | Result | Notes |
|----|------|--------|-------|
| C1 | Internal question → searchMemory | | |
| C2 | News question → webSearch | | |
| C3 | Mixed internal + external question | | |
| C4 | Missing knowledge → no hallucination | | |
| C5 | Streaming UI correct | | |
| C6 | Long message OK | | |
| C7 | No double-send while loading | | |
| C8 | Mid-stream failure recovers | | |

---

## Memory & preferences

| ID | Case | Result | Notes |
|----|------|--------|-------|
| M1 | Name remembered in-session | | |
| M2 | New chat clears short-term memory | | |
| M3 | Past chats restore history | | |
| M4 | Short-answers preference | | |
| M5 | Bullet-points preference | | |
| M6 | Custom pref add/remove | | |
| M7 | Prefs survive refresh | | |

---

## UI / UX

| ID | Case | Result | Notes |
|----|------|--------|-------|
| X1 | Simple chat tabs | | |
| X2 | Sidebar expand / collapse | | |
| X3 | Mobile usable | | |
| X4 | Upload “Your files” tab | | |
| X5 | Empty state clear | | |

---

## Dashboard

| ID | Case | Result | Notes |
|----|------|--------|-------|
| D1 | New run appears after chat | | |
| D2 | Filters + cost total | | |
| D3 | Timeline steps correct | | |
| D4 | Metrics charts load | | |
| D5 | Evals run | | |
| D6 | Replay success run | | |
| D7 | Replay failed run | | |

---

## API / security

| ID | Case | Result | Notes |
|----|------|--------|-------|
| P1 | Documents list team-scoped | | |
| P2 | View endpoint no cross-team leak | | |
| P3 | Dashboard API admin-gated | | |
| P4 | Evals secret required | | |
| P5 | Chat requires auth | | |

---

## Golden path (deploy gate)

| Step | Check | Result | Notes |
|------|--------|--------|-------|
| 1 | Sign in | | |
| 2 | Upload PDF with unique phrase | | |
| 3 | Viewer shows phrase | | |
| 4 | Chat answers from that phrase | | |
| 5 | Web news question works | | |
| 6 | Short-answer pref applied | | |
| 7 | Dashboard timeline + replay | | |
| 8 | Isolation with second user | | |

**Overall gate:** Pass only if all 8 steps pass.

---

## Sign-off

| Field | Value |
|-------|--------|
| Overall status | Pass / Fail |
| Blockers | |
| Follow-ups | |
| Signed | |
