# OpenCampus

Plan a semester, catch room conflicts and print a weekly timetable.

**[Open OpenCampus in your browser](https://saedi.in/labs/opencampus/)** · [Find an issue](https://github.com/SAEDI-in/opencampus/issues)

![OpenCampus browser interface](preview.png)

## [Phase 1 walkthrough](https://saedi.in/labs/opencampus/#week)

Open **Weekly timetable**, choose **Add** on a day and enter a room and time. Set the number of weeks to 4. Repeat the booking in the same room on week three to see a conflict. Print the week, or open **Daily agenda** for a calendar file.

Up to 20 weeks per series. A conflict prevents the entire series from being saved. After saving, each date is independent. Room checks only cover events in this browser. This does not reserve real rooms or sync across users. Times are local.

No account, installation, paid service or external API is required. To use it offline, choose **Code → Download ZIP**, extract the folder and open **index.html**. Browser storage for a local file may behave differently from the hosted app.

## Your first contribution

[Issue #1 · Find the next free slot for a busy room](https://github.com/SAEDI-in/opencampus/issues/1)

Open Daily agenda and check the Seminar Room at 14:00 on the initial sample day. How would you handle another class starting just as the study group ends?

A test report with steps and expected results or a proposed design is welcome in the issue discussion. Check whether someone is working on it before starting. If it is closed, choose another open issue.

## Where this could go

Support timetable imports and cancellations across a series. Pilot shared scheduling with a college club before adding real room reservations. These are possible next steps. Use GitHub issues to suggest priorities.

## Submit a change

1. Pick an issue, check the discussion and describe your approach.
2. Fork this repository and make a branch. You can use GitHub’s web editor. For a local preview, open index.html in your browser.
3. Test the change on a small screen and a desktop. Add a regression test for changes to the core logic.
4. Open a pull request against `SAEDI-in/opencampus:main`. Explain what changed, include verification steps and add `Closes #123` with the actual issue number. Use sample data in screenshots.

The interface is in index.html, base.css and style.css. The browser interactions are in app.js. The calendar.js file handles date arithmetic, series validation, conflict checks and calendar export. The shared browser helpers are in ui.js. The optional developer tests use Node’s built-in test runner with `node --test tests/core.test.cjs`.

This free [SAEDI Labs](https://saedi.in/labs) project is licensed under [MIT](LICENSE).
