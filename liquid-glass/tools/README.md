# Tools for checking a page

They check HTML pages only. They do not build or run `/Users/rosen/Code/liquid-glass`.

## Check a lesson or the cheatsheet

From the Liquid Glass project directory:

```bash
node tools/check-lesson.mjs lessons/08-joining-two-shapes-softly.html
```

It needs Node 22 or later and Google Chrome, and no packages. A page takes 10 to 25 seconds. It opens the page at 1920 × 1080 in light and in dark, goes through every step of every stepper, opens the hidden answers and the tooltips, and reports:

- broken local links, script errors and errors in the console;
- anything wider than the window, also inside the frames of the cheatsheet;
- labels in a drawing that are cut off at its edge or overlap;
- tooltips that open empty;
- sums on the page that do not come out: a wrong result, “=” with a rounded result, or a last digit that differs because the page went on with more digits than it shows.

It prints the folder with a picture of every state and `text.txt`, all the text it read. The folder is outside the repository. Look at the pictures: the tool cannot see whether a drawing explains anything.

| Option | What it does |
| --- | --- |
| `--only <id>` | checks one part, such as `topic-rim` of the cheatsheet or `s2` of a lesson with sections |
| `--widths 1920,800` | also checks a narrower window |
| `--themes light` | checks one theme, for a quick look while you work |
| `--out <folder>` | writes the pictures there |

It exits with 0 when it finds nothing, 1 when there is something to look at, 2 when it could not run, and 3 when there is no Chrome and it could check only the links. `CHROME_PATH` names another Chrome or Chromium.

What it does not do: move sliders, press preset buttons, drag points or turn a 3D view. It does not read sums in LaTeX, or a sum whose parts are in separate table cells. Try those by hand.

`arithmetic.mjs` finds the sums and works them out. Write thousands with a narrow no-break space (U+202F), 82 992: it reads a comma as the end of a number. `verify-lesson.mjs <page> --links-only` checks only the links.

`starter.html` is the page that a new lesson starts from. It is a copy of the shared parts, not a lesson.
