---
name: lesson
description: Generate a lesson of the Liquid Glass course in liquid-glass-learning-docs - one lesson page, with lab files for a build lesson, checked and recorded. Use when the user asks for the next lesson, names one to make ("generate lesson 13.3"), or asks to rework a whole lesson page.
argument-hint: "[lesson, for example 13.3, or next]"
allowed-tools: Bash("${CLAUDE_SKILL_DIR}/state.sh")
---

# Generate a lesson

Where things stand now:

!`"${CLAUDE_SKILL_DIR}/state.sh"`

Lesson asked for: $ARGUMENTS (empty or “next” means the next lesson named above)

All paths below are inside `liquid-glass-learning-docs/`. Make this one lesson
only.

## 1. Before you write

1. When GitHub has commits that this checkout does not have, tell the learner
   before you build on either version. Lessons are also made in cloud sessions,
   and one lesson was once made twice.
2. Read `AGENTS.md` (the six rules), [lesson-format.md](lesson-format.md) (types,
   pictures, page parts) and `state/lessons.md` (shared numbers, the lab, and what
   the earlier lessons leave for later ones). Read
   [proofs.md](proofs.md) only when the lesson shows why something is true.
3. In `plan.md`: the introduction to section 3,
   the entry of the lesson and the entries around it, its layer in section 1,
   the facts it needs from section 3.2, and the open items in section 4 that
   touch it. Read the entry that first uses this lesson’s result, even if it is
   further down.
4. Read the page of the lesson before. `state/lessons.md` has what the earlier
   lessons leave for later ones, in a few lines each.
5. Start the page as a copy: `cp part-two/starter/starter.html <the lesson’s
   path>`. It has the layout, the styles and the drawing kit, each used once in a
   small sample. Do not write these parts again. `state/page-kit.md` says what
   else the older pages have, such as the lens or a light on the glass.
6. For a `B` or `E` lesson, read the lab files and the chapter screen, and check
   that the lab and Xcode are there. When something is missing, say so, do what
   can be done and checked without it, and name what is blocked.

## 2. Write it

Follow “The main path” in [lesson-format.md](lesson-format.md): first the example
in the reader’s order, then the HTML. Make the files that the lesson’s type asks
for.

In the copy, replace the title, the links and every sample, and delete the parts
the lesson does not need, with their code below “THE LESSON”. The lesson decides
its pictures, not the starter: draw what this lesson has to show, also when the
starter has nothing like it. Leave the KIT part as it is.

## 3. Check it

Read `AGENTS.md` again now, before you check. By this point it is far back in the
chat, and that is when rules get missed. Then do every point of its “Before
delivery”, in order. `tools/README.md` says how to use the checker.

## 4. Record and hand over

- Add the lesson to `state/lessons.md` in at most five short lines: what a later
  lesson takes from it (functions, numbers, names), what the learner decided, and
  what is open. No description of the page and no list of checks: the page shows
  the first, and the chat reports the second.
- Link the page: “Next” at the foot of the lesson before, and its chapter’s card
  in `liquid-glass-course.html`.
- When you fixed or improved a helper of the kit, or made one that later lessons
  will use, put it into the starter too, and check the starter with
  `tools/check-lesson.mjs`. A helper for one lesson only stays in that lesson.
- In chat: the changed files, the two or three “before → after” sentences from the
  check, what was not checked, any conflict that is left, and one line of
  progress: “Part two: N of 21 lessons made.”
- Commit or push only when asked. In a cloud session without a shared checkout,
  deliver one patch, its base commit, and the `git apply` command to run from
  the root of the repository.
- Stay in this chat for questions. Only when the rest of the job will not fit in
  its context: record what is done and what is open, and start a fresh session
  with a complete brief.
