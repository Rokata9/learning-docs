---
name: ask-lesson
description: Answer a question about a Liquid Glass lesson or cheatsheet card, or correct answers to a lesson's exercises. Use when the user asks why, what or where about something in a lesson, a step, a picture, a formula or a tooltip of the course, or says that a part of it is unclear.
argument-hint: "[lesson and question, for example 12.1 why is the share 0.5]"
---

# Answer a question about a lesson

Question: $ARGUMENTS

All paths are inside `liquid-glass-learning-docs/`.

1. Find the page: `course/part-two/chapter-NN/` from 10.46 on, and
   `course/chapters/chapter-NN/` before that. Read the section the question is
   about, and the script that draws its picture when the picture matters. Never
   answer from memory of the page. When you cannot open a part, say which, and
   answer from what you have.
2. Answer in chat first. Start with the answer itself, in one to three plain
   sentences. Point at the exact sentence or picture, give the missing step, and
   trace the numbers in it. Say more only where the question needs it: a long
   comparison has confused more than it helped.
   Read `AGENTS.md` before you write: its six rules hold for an answer too. When
   the answer is a proof, read `.claude/skills/lesson/proofs.md` as well.
3. When the question shows that the page is wrong or skips a step, say so, and
   fix the page where the reader first gets stuck, in that lesson only. Check it
   again with `node tools/check-lesson.mjs <page>`. When the lesson’s result,
   inputs or steps changed, change its lines in `state/lessons.md` too.
   End the answer with one line: which of the six rules the page broke, and how.
   Only when this mistake shows the rule better than its example in `AGENTS.md`
   does, ask: “Use this as the new example for rule N?” Swap it only on a yes.
4. When the page was fine, because the learner is curious or wants to go deeper,
   change no files, and say nothing about rules. Record the question nowhere.
5. Exercise answers: ✓, partly, or ✗ for each, and the step of the reasoning
   that needs attention.

A lesson that the learner has passed is not edited unless they ask for it.
Commit or push only when asked.
