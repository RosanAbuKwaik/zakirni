# Zakirni (ذكّرني)

An Arabic task organizer that sorts what you need to do into urgent, important and later.

[Live demo](https://zakirni.lovable.app) · [QA case study](qa/README.md) · [Run the QA example](qa/README.md#run-it)

![Zakirni with a made-up urgent task](qa/images/quick-add.png)

## QA focus: what happens to your task when something fails?

You can add a task by typing, by voice or in a window. The AI parser or the save can fail behind each one.

| Case | Result |
|---|---|
| The AI parser is down, "urgent" is selected | Pass: the task is added once, with the same text |
| The AI parser is down, no priority is selected | Pass: the task is saved as "important" |
| Saving fails | **Bug found and fixed:** the typed text was lost, now it stays |
| Saving fails in the "add task" window | **Bug found and fixed:** the window closed and the text was lost |
| Saving fails after a voice task | **Bug found and fixed:** a success message appeared for a task that was not saved |

Sign-in, the parser and saving are mocked. Production was not tested. [Full case study](qa/README.md)

## Run the app

You need Node.js 22 and npm.

```sh
git clone https://github.com/RosanAbuKwaik/zakirni.git
cd zakirni
npm install
npm run dev
```

## Built with

React, TypeScript, Vite and Supabase. The app was built with [Lovable](https://lovable.dev).
