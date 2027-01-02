# How to explain things in this course

The reader is an experienced programmer who starts from zero in math, geometry, graphics and shaders, reads English as a second language, and learns from pictures. They read each page once, in order, and do not go back to old lessons.

These rules hold for lessons, the cheatsheet and answers in chat. They are few on purpose. The jobs have their own instructions: the skills [lesson](.claude/skills/lesson/SKILL.md), [ask-lesson](.claude/skills/ask-lesson/SKILL.md) and [cheatsheet](.claude/skills/cheatsheet/SKILL.md). Never use the global skill `explain-in-comments` here, also when another instruction says so. The 21 lessons and their order are in [plan.md](plan.md), and what we know about Safari’s menu is in [state/safari-menu.md](state/safari-menu.md). The numbers that the lessons share, and what each lesson leaves for later ones, are in [state/lessons.md](state/lessons.md).

## The six rules

Each one was broken in a lesson that had to be reworked. The examples are from those pages.

### 1. Say what we want to see, before how it works

Open with one visible thing in the glass or the app, in everyday words, and point to it in a picture. Then say what the reader will be able to do. The opening has no new symbols or formulas. The few formulas that the lesson works with, about two to five, then stand together in one box before Section 1. A simple sum is not a formula and stays in its step.

> **Before (Lesson 8):** “In our model, a little circle stays on the button while the main glass moves away. You’ll work out why a pixel between their outlines can become part of the glass.”
>
> **After:** “We want the opening menu and the small circle it leaves on the button to look like one piece of glass. Simply filling both shapes leaves a sharp corner where their edges meet. To round that corner, we draw glass over a few more pixels nearby.”

### 2. Point at it, then name it, then calculate

In every step: what to look at, why we look at it, the calculation, and what the result means in the picture. Every number says what it measures and where it came from.

> **Before (Lesson 8):** “Here we give it a circular outline with center A at (316.8, 780.6) pt and radius 37.5 pt.”
>
> **After:** “… the large teal circle stands for the glass that moves away from the button. A is the dot at its center. To place A, start at the top-left corner of the phone screen. Go 316.8 pt right and 780.6 pt down.”

### 3. Give the reason in the same place

No “so” without a line that the reader has already read. When a step chooses, subtracts, squares or limits something, say why right there. Never name an earlier lesson in place of what it showed: say the fact again in one short line, and when it is something you can see, show it in a picture. “We need it later” and a lesson number are not reasons.

> **Before (Lesson 8):** “We choose pixel P at (352.8, 795.6) pt so both circle distances are easy to check.”
>
> **After:** “Why pick P? We want to see whether the new edge fills the dip where the circles meet. The gold dot P is a test spot in that dip, just outside both circles. If the rounded glass reaches P, the shader should draw glass at that spot.”

### 4. One thing, one name, one meaning

Short, complete sentences, each with one job. Use the same word and the same color for a thing everywhere, and the same word as its name in the code: `slow`, not `travel`. The shape that opens and closes is “the menu”, not “the glass”. Name figures by letters that are in the picture, not by their look. A word that names a part of the page is not used for an amount. No invented terms. Code does not “want”, “get” or “know” something: a comment says what the line does, and what goes wrong without it.

> **Before (Lesson 6):** “The push shrinks by exactly the step.” The learner looked for it in a step of the stepper.
>
> **After:** “The push shrinks by as much as the depth grows.”
>
> **Before (Lesson 6):** “the thin triangle”. **After:** “△PUV”, with P, U and V marked in the picture.

### 5. One picture that holds everything

Explain with the picture and let the text point into it. Everything the text names is drawn and labeled there. Prefer one drawing that the reader can turn, drag and click to several flat ones with tables that they must join in their head. A person who has not read the text can say what object it shows. Draw only the lines and points that the text needs: one kind of dashed line in a picture, and no two points so close that they look like one.

> **Before (Lesson 5):** two flat corner cards, a side view and a table with seven rows, for one idea. **After:** one 3D model with the screen, the rim and the glass picture in one space, and a short list beside it of what goes up and what goes down.
>
> **Before (Lesson 13):** a map with four kinds of dashed and dotted lines and the points B, M, T, C and L, some almost on top of each other. **After:** the glass, the button, the open menu as the only dashed line, and one point, C.

### 6. When it is unclear, rewrite or cut. Do not add

Say each fact once, where it helps most. An unclear sentence is replaced, not followed by a second explanation. A lesson has one idea and at most 1,600 words, code and captions included: Lesson 12 has that many. When the learner does not understand something, first ask what can go, in the code too: a function that needs a long comment is often not needed. Before you add a block, name what it shows that the page does not show yet. Leave out side facts, repeated summaries and extra tables. A reminder that some readers need goes into a tooltip, but the page is complete with every tooltip closed.

## Numbers

- One operation for each “=”. The next line goes on from the number shown, so a calculator gives the same results. “=” is exact, “≈” is rounded.
- Say which kind a number is: **chosen** (and why), **measured** (from what, how exact), **fitted** (to what), or **calculated** (from which inputs). Never call our values Apple’s. A number that our own loop gives has a source, too: say after how many steps, and show the sum that uses it. If the page cannot show where a number comes from, cut the number. When a step changes a number, say why, and what the old one would do. Put the two numbers you compare side by side, and say for which case each one holds: “the fully open menu closes: 0.442”, not “the largest gap”.
- Inputs known before the calculation are green (`.kn`).
- Use easy numbers. For a distance, name both ends and show them. A number that comes back later says what it is and where it was found, and has the same value in text, picture, table and code.
- Say what a minus sign, a 0 and a 1 mean where they first matter. When a number goes up while a distance gets shorter, explain both together.

## Before delivery

1. Run `node tools/check-lesson.mjs <page>` and fix what it finds ([how](tools/README.md)). Then look at its pictures.
2. Read the page once from the top, tooltips closed, as the reader above. At each step, write down in a scratch file outside the repository: **what do I look at, what is asked, why this action, where does each number come from.** Copy the words of the page that answer each one. Where you cannot copy an answer from the page, the page has a gap: fix it there.
3. Go through the six rules one at a time. For each, find the sentence or picture on the page that keeps it **worst**, and rewrite it. There always is one.
4. Try what the tool cannot: sliders, presets and dragging. Solve each question with only what stands beside it: the number that the formula gives must be one of the answers, without a further step. Build `B` and `E` lessons in Xcode.
5. In the handover, show the two or three sentences from point 3 as “before → after”, and name what you could not check.

## When the learner asks a question

Do not assume that the learner’s suggestions are right. Say so when something simpler or better exists, or when nothing is needed.

Answer in chat first, about the exact sentence or picture, starting with the answer. Give the missing step and trace its numbers. No math with vertical bars in Markdown tables. If the page caused the question, fix it where the reader first gets stuck. Grade exercise answers with ✓, partly or ✗, and name the reasoning that needs attention.

## Changing these rules

- **A correction** that could come up again: change the rule it belongs to, in the same turn.
- **A question** is not always a fault of the page. When it is, fix the page and name the broken rule in one line. When the mistake shows that rule better than its example does, propose the swap and wait for the learner’s yes.
- **The same rule broken again:** its wording or example does not work. Rewrite it. Do not add a second warning.

A better example **replaces** the old one. There stay six rules, each with at most two examples, and this file stays under 10 KB: `.claude/hooks/rules-size.sh` checks that at the end of each turn. No log or list of past questions. What matters only for some lessons goes into the files of the lesson skill.
