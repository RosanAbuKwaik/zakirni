# QA case study: Quick Add

**Question:** if something behind Quick Add fails, does the user keep what they typed?

## Run it

You need Node.js 22 and Google Chrome. No account or key is needed.

```sh
npm install
npm run qa
```

To open the report: `npx playwright show-report qa/report`

## Results

Run locally on 23 December 2026, in Chrome on Windows.

| ID | Situation | Expected | Result |
|---|---|---|---|
| QA-01 | Parser returns 503, "urgent" selected | Task appears once under "المهام العاجلة" with the same text | Pass |
| QA-02 | Parser returns 503, no priority selected | Task is saved as "important", the default | Pass |
| QA-03 | Saving returns 500 | An error appears and the text stays in the field | **Fail** |

QA-03 is marked as a known failure in the test, so the run stays green. When the bug is fixed, the run turns red as a reminder to remove the mark.

## Bug: the typed text is lost when saving fails

1. Type a task in Quick Add.
2. Make saving fail (the test returns 500).
3. Press Enter.

**Expected:** an error, and the text is still there to try again.
**Actual:** the error appears, but the field is empty.
**Cause:** `addTask` in `src/hooks/use-tasks.ts` catches the error and does not pass it on, so `QuickAddBar` clears the field as if saving worked.

## What this does not cover

- The real AI service, sign-in and database. All three are mocked.
- The production site.
- Voice input, mobile layout and other browsers.

## Files

- `tests/quick-add.spec.ts`: the three cases
- `tests/mock-backend.ts`: the made-up user and the fake backend
