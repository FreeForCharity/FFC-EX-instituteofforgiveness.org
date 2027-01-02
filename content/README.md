# Institute of Forgiveness: the words, for AI agents

This folder holds the words that change most, in plain text. It is written for an AI agent working for the charity: the person says
what they want in plain English, and the agent makes the change here.

## Working with the person

- Change only what they asked for. Never invent a price, date, name or fact: ask.
- Work on a new branch and open a pull request. Show the before and after in plain words.
- Merge only after they say yes to that change. **Test and Build** must be green first.
- If the check fails, its last lines say in plain words which file and line to fix. Fix it and go on.
- Nothing on the website changes before the merge.

## What each file changes

| File              | Where it shows                                                         |
| ----------------- | ---------------------------------------------------------------------- |
| `announcement.md` | A line across the top of every page. Empty for now.                    |
| `home.md`         | The home page: the message at the top, who we are, beliefs and founder |
| `hours.md`        | Office hours, on the home page and at the foot of every page           |

Lines starting with `#` and a space are notes and never show on the website. Keep the
headings that start with `##` as they are: they say where the words go.

## Examples

Leave an empty line between paragraphs. Start each belief with a hyphen:

```
- We believe in the power of change starting with forgiveness.
```

Put a link or bold words in any line like this:

```
[Contact us](https://instituteofforgiveness.org/contact/) or call **today**.
```

Everything else, like a new page or a photo, is in `public/`.
