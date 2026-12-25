# QA case study: adding a task

**Question:** if something fails while adding a task, does the user keep their text and know what happened?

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
| QA-04 | "Add task" window, saving works | The task is saved and the window closes | Pass |
| QA-05 | "Add task" window, saving fails | The window stays open with the text | Failed, passes after the fix |
| QA-06 | Voice button, saving works | The task is saved once, with a success message | Pass |
| QA-07 | Voice button, saving fails | No success message | Failed, passes after the fix |
| QA-08 | Double-click in the "add task" window | The task is saved once | Pass |

## Bug 1, now fixed: Quick Add lost the typed text when saving failed

1. Type a task in Quick Add.
2. Make saving fail (the test returns 500).
3. Press Enter.

**Expected:** an error, and the text is still there to try again.
**Actual, before the fix:** the error appeared, but the field was empty.
**Cause:** `addTask` in `src/hooks/use-tasks.ts` caught the error and did not pass it on, so `QuickAddBar` cleared the field as if saving had worked.
**Fix:** `addTask` now says whether the task was saved, and Quick Add clears the field only when it was.

## Bugs 2 and 3, now fixed: the same cause in two more places

After the first fix I checked every other place that adds a task.

- **"Add task" window:** it closed and cleared its fields without waiting for the save. Now it closes only when the task is saved.
- **Voice button:** it said the task was added even when saving failed, next to the error message. Now it shows only the error.

The voice bug is the more serious one: a user who trusts the success message forgets a task that was never saved.

**Still open:** after a failed save, a voice user has to say the task again.

## What this does not cover

- The real AI service, sign-in and database. All three are mocked.
- The production site.
- A real microphone. Speech recognition is replaced with a fake one.
- Mobile layout and other browsers.

## Files

- `tests/quick-add.spec.ts`: Quick Add, QA-01 to QA-03
- `tests/other-ways-to-add.spec.ts`: the window and the voice button, QA-04 to QA-08
- `tests/mock-backend.ts`: the made-up user and the fake backend
