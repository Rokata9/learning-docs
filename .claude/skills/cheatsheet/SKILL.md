---
name: cheatsheet
description: Add to or change the Liquid Glass cheatsheets, above all the part-two page cheatsheet/part-two-by-topic.html. Use when the user wants something from a lesson in the cheatsheet, dictates a card step by step, or asks to change the look, order, tooltips or pictures of a card.
argument-hint: "[lesson and what to add, for example 13.1 step 2]"
---

# Work on the cheatsheet

Job: $ARGUMENTS

All paths are inside `liquid-glass-learning-docs/`. The page is
`cheatsheet/part-two-by-topic.html`. `state/cheatsheet.md` lists its topics and
open points. The learner often dictates one step at a time: do that step, no
more, and wait for the next.

## What a card is

It refreshes a lesson that the learner knows. It is not the lesson again.

- **Formulas first, little text.** No key facts in prose. Leave out what repeats
  or adds nothing new, and say so in a few words.
- **Picture on the left, calculation on its right.** Reuse the lesson’s own
  picture, in its fullest version, and keep it live: drag, click, turn, and
  buttons for the cases it had. The calculation follows the pixel in the picture.
- **The full calculation is always visible**, as numbered steps: the formula in
  letters, then one operation on each line with numbers. No separate formula
  cards, no collapsed section. Sub-steps (3.1, 3.2) get a badge in the color of
  the step numbers. Show every factor, also × 1, with a tooltip that says why.
- **Steps follow the order of the lab’s code.** Check it in the `.metal` file.
- **Details sit behind a dotted underline.** A click opens a small tooltip: the
  full calculation, or one plain line for a letter. It closes with ×, Escape or a
  click outside. No legend. A picture that is not always needed opens the same
  way, from its underlined heading. Bring over the lesson’s tooltip where the
  learner asks for it, and none where they say “without tooltip”.
- **Color shows what belongs together.** The same quantity has the same color in
  picture, calculation and tooltip. Known inputs are green (`.kn`). When a part
  is selected, make it stand out and fade the rest.
- **Leave space.** Nothing touches the edge of its box.
- **Numbers** can be repeated on a calculator: “=” when exact, “≈” when rounded.
- A proof gets its own topic, and only when the learner asks for it. Then read
  `.claude/skills/lesson/proofs.md`.

## Order

Topics follow the course: what is taught first stands first. Lessons that are
close can share one card, which names both and marks what comes from which.

## How the page is built

- One self-contained file. A topic is a `section.topic` with `data-num` and
  `data-range`. The side menu builds itself from these sections and lists only
  topics. When you put a topic in between, renumber the ones after it.
- Most cards run in a frame of their own: a `<script type="text/plain" id="…Doc">`
  that the list in `frames()` loads. Inside it, write a closing script tag as
  `<\/script>`. The frame tells the page its height. When you copy a picture from
  a lesson, copy the helpers it calls too, and look for empty tooltips.
- Light and dark come from the system. Canvas colors go through `C()` and
  `DARKC`: add a row for each new color.
- The file is large. Change it with a small script that first checks that the old
  text is there exactly once.

## Before you say it is done

1. `node tools/check-lesson.mjs cheatsheet/part-two-by-topic.html --only <topic id>`
   for the topic you changed. Fix what it reports and look at the pictures.
2. Try the new tooltips, buttons and dragging once.
3. Bring `state/cheatsheet.md` up to date.
4. When the learner corrects how a card looks or reads, and it holds for other
   cards too, change the rule above in this file, in the same turn. Do not leave
   it only in the chat.

Commit or push only when asked.

## The cheatsheets of the chapters

`cheatsheet/index.html` and one page for each chapter share one style, one script
and one `SECTIONS` list, copied into each page. A card has the formula in LaTeX,
each letter named, the lesson’s whole worked step and its picture, known inputs
in green, and links to the Swift files of the lab. Old versions stay in git.
