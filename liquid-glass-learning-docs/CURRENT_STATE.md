# CURRENT_STATE.md — where the course stands

This file records where the course stands: what exists, where the model’s inputs come from, and what comes next. Use [AGENTS.md](AGENTS.md) for how to teach new or revised lessons.

History is in git. The per-lesson notes of Lessons 9.1–10.45, the side lesson and the cheatsheet, the old handoff and the old feedback log are at commit `3715feb`:

```bash
git show 3715feb:liquid-glass-learning-docs/CURRENT_STATE.md
```

(the same for `curriculum/liquid_glass_ios_handoff.md`, `FEEDBACK_LOG.md`, `USER_PREFERENCES.md`, `NEW_CHAT_PROMPT_PART_TWO.md`).

## The course

- Swift, SwiftUI, Metal (`.metal` + `ShaderLibrary`), iOS 17 or later. Test device: iPhone 16 Pro, 402 × 874 pt.
- Part one, Lessons 1.1–10.45: `course/chapters/chapter-NN/`, done. Part two, from 10.46: `course/part-two/chapter-NN/`, following [the Safari menu plan, section 4](curriculum/safari_spring_menu_plan.md#4-the-new-plan).
- Progress line after a generated lesson: `Course progress: X of 323 lessons completed.` X comes only from the learner. If X is unavailable, report `Course progress: unknown — tell me your current count.`
- **Open, the learner's call:** the old curriculum (`curriculum/liquid_glass_ios_curriculum.md`), the Chapter 10 hub, the course home and the count 323 still describe the old plan. The course home and hub still need links to part two. Lesson 10.45's “Where this is used” still names the old 10.46 and 10.47.
- **Open, the learner’s call:** whether the restriction on lab build exercises also applies to short questions on concept pages. The current page format keeps the short questions, as in 10.46 and 10.47.
- Frozen Chapter 7 frost stack (do not rebuild Chapter 7): blur 18 pt, tint 0.25, saturation 0.40, rim 3 pt, inner band 12 pt with band blur 6 pt, shadow blur 12 pt offset 4 pt; saturation weights 0.213 / 0.715 / 0.072. The menu uses its own values.
- The sibling iOS lab opens Chapter 12, the moving outline. The builds up to 12.2 are finished; their files lost “Exercise” from their names, and their answer keys are in the lab’s git history. Chapters 10 and 11 remain available from the chapter picker.

## Files

- iOS lab: `/Users/rosen/Code/LiquidGlassLab-iOS` (the learner's Mac only). Explorers in `LiquidGlassLab/chapterNN/`; the side lesson's glass shader `LiquidGlassLab/shortcut/SafariMenuGlass.metal` (rim alpha 0.12, width 1.2 in dark mode). The finished shader functions of the menu’s glass are together in `LiquidGlassLab/MenuGlass.h`. `./check-lab.sh 12` in the lab builds it and takes pictures of a chapter in light and dark.
- Reference pages: `course/glossary.html`, `course/reference-number-forms.html`, `course/reference-3d-geometry-qa.html`.
- Cheatsheet: `cheatsheet/index.html`, one page per chapter (`chapter-NN-<hub name>.html`) and `all-chapters-constants-and-conventions.html`. Open: the learner's “General” notes pass on the cards that came from the old topic sections 04–13.
- Part-two cheatsheet by topic: `cheatsheet/part-two-by-topic.html`. Its topics and open points are in [state/cheatsheet.md](state/cheatsheet.md), its format in the [cheatsheet skill](../.claude/skills/cheatsheet/SKILL.md).
- Side lesson (not counted): `course/shortcut/lesson-shortcut-safari-menu.html`. Its recording frames are base64 JPEGs in `const FRAMES` (643 × 394 px for 402 × 246 pt, from y = 624 pt).
- Tools: `tools/check-lesson.mjs` checks a page in Chrome, `tools/verify-lesson.mjs` checks its links ([how to use both](tools/README.md)). `tools/beginner-review/` is only for when the learner asks for a review. Past reviews: `reviews/`.

## Part two: the glass

- Units: pt on the 402 × 874 pt screen, from its top-left corner, x to the right, y toward the bottom.
- The resting menu: a rounded rectangle 261 × 188 pt, center (238.8, 742.6), corner radius 36 (left 108.3, right 369.3, top 648.6, bottom 836.6).
- The “⋯” button: a circle of radius 25 around (342.3, 809.6).
- Both measured on the screen recording, good to about ±4 pt; not Apple's numbers.
- The rim, the rounded edge of the glass: a quarter circle seen from the side, 14 pt wide and 14 pt high at rest (chosen). Height d pt inside the outline: √(14² − (14 − d)²) up to d = 14, then 14. In flight: 28 pt wide, push 24 pt on the outline (chosen, fitted to the recording).
- The lamp of the rim line: L = (−0.48, −0.60, 0.64), toward the top left and up out of the screen (chosen: it fits one frame).

## Notes

- [state/lessons.md](state/lessons.md): a few lines for each part-two lesson, with what later lessons take from it and what the learner decided.
- [state/page-kit.md](state/page-kit.md): the parts of the pages that a new lesson can reuse.

## Next: 13.3

- **13.3** (`C`) A quick spring ahead of a slow one. The quick spring (600, 34.3) runs beside the glass’s spring (441, 35.7) with the same start and target. gap = |quick − slow|, amount = min(1, gap ÷ 0.18), and the glass rises 36 pt × amount above its straight path. 13.2’s Question 2 already gives the quick spring’s time scale ≈ 0.040825 s and damping ratio ≈ 0.700 (highest f ≈ 1.043449 at time step 172). Checked with the 1/960 s runs of two standalone springs: the largest gap is 0.174961 at time step 97 (0.10104 s), as in the plan; near 0.113 s (time step 108) the gap is 0.171796, amount ≈ 0.95442, rise ≈ 34.36 pt.
