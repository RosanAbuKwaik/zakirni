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

Run locally on 25 December 2026, in Chrome on Windows.

| ID | Situation | Expected | Result |
|---|---|---|---|
| QA-01 | Parser returns 503, "urgent" selected | Task appears once under "المهام العاجلة" with the same text | Pass |
| QA-02 | Parser returns 503, no priority selected | Task is saved as "important", the default | Pass |
| QA-03 | Saving returns 500 | An error appears and the text stays in the field | Failed on 23 December, passes after the fix |

## Bug, now fixed: the typed text was lost when saving failed

1. Type a task in Quick Add.
2. Make saving fail (the test returns 500).
3. Press Enter.

**Expected:** an error, and the text is still there to try again.
**Actual, before the fix:** the error appeared, but the field was empty.
**Cause:** `addTask` in `src/hooks/use-tasks.ts` caught the error and did not pass it on, so `QuickAddBar` cleared the field as if saving had worked.
**Fix:** `addTask` now says whether the task was saved, and Quick Add clears the field only when it was.

## Found in the code, not tested yet

- The "add task" window closes and clears its fields without waiting for the save.
- The floating voice button shows a success message even when saving fails.

## What this does not cover

- The real AI service, sign-in and database. All three are mocked.
- The production site.
- Voice input, mobile layout and other browsers.

## Files

- `tests/quick-add.spec.ts`: the three cases
- `tests/mock-backend.ts`: the made-up user and the fake backend
