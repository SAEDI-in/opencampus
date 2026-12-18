# OpenCampus

Plan campus events and spot room conflicts in a local SQLite calendar.

A free, early-stage project from [SAEDI Labs](https://github.com/SAEDI-in). Python 3 and its standard library are all you need.

## Try it locally

Run this example in a fresh copy of the repository.

```sh
python3 opencampus.py --add "Robotics" A1 2027-01-10T14:00 60
python3 opencampus.py
```

The first command books an hour. The second lists the calendar. Use sample data in campus.sqlite.

## Contribute

1. Pick an [open issue](https://github.com/SAEDI-in/opencampus/issues). Check the discussion for existing work and leave a comment about your approach.
2. Fork the project, create a branch in your fork and make a small change. Include a reproducible example or tests. Use sample data and keep secrets out of your branch.
3. Open a pull request against `SAEDI-in/opencampus:main`. Write `Closes #123` in the description, replacing 123 with your issue number. Explain what changed and how to check it.
4. Respond to review comments. If you use SAEDI Labs, link the GitHub account that opened the PR to follow its status in your office.

Participation is free and voluntary. Contributions are under the [MIT licence](LICENSE).
