# OpenCampus

Plan campus events, check room availability and export your agenda.

**[Open OpenCampus in your browser](https://saedi-in.github.io/opencampus/)** · [Find an issue](https://github.com/SAEDI-in/opencampus/issues)

![OpenCampus browser interface](preview.png)

## Try it

Select a date, add an event and try booking the same room twice. Edit an event by clicking its card. Filter by room and export the visible day as an iCalendar file.

This is a single-browser planner with sample events. It does not reserve real college rooms or sync across users. Events must start and finish on the same local day.

No account, installation, paid service or external API is required. To use it offline, choose **Code → Download ZIP**, extract the folder and open **index.html**. Browser storage for a local file may behave differently from the hosted app.

## Contribute

1. Pick an issue, check the discussion and describe your approach.
2. Fork this repository and make a branch. You can use GitHub’s web editor. For a local preview, open index.html in your browser.
3. Test the change on a small screen and a desktop. Add a regression test for changes to the core logic.
4. Open a pull request against `SAEDI-in/opencampus:main`. Explain what changed, include verification steps and add `Closes #123` with the actual issue number. Use sample data in screenshots.

The interface is in index.html, base.css and style.css. The browser interactions are in app.js. The calendar.js file handles date arithmetic, overlap detection and calendar export. The shared browser helpers are in ui.js. The optional developer tests use Node’s built-in test runner with `node --test tests/core.test.cjs`.

This free [SAEDI Labs](https://github.com/SAEDI-in) project is licensed under [MIT](LICENSE).
