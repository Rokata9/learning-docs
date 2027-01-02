# The form of a lesson

Read this when you make or change a lesson page. How to explain is in `AGENTS.md`. Paths start at the `liquid-glass` folder.

## Types

- **C, one new idea.** The HTML page only. Hero, a **Uses** box with one line for each earlier fact, and a link when one of our lessons explains it. A fact that no lesson explains is said in full. Then one box with **the few formulas the lesson works with** (about two to five, no simple sums: the formula, what it gives, the same with our numbers), then **the code first**: the lines that this lesson adds, complete enough to run, with every name explained on one example with numbers. After it the idea in one picture, and 1–2 questions. The reader is a programmer and found the code the only useful part of Lesson 10. Leave out what the finished menu does not use.
- **B, build from earlier ideas.** The HTML page, an explorer, and a Metal or Swift exercise in the lab: stubs that compile, a prepared caller that supplies the settings, an answer key, and a check in the lesson’s lab screen that marks differences red. Remind briefly of the ideas that come together. When shapes are arranged in a new way, show the earlier drawing first. Say where positions are counted from. 1–2 questions and a record to copy as Markdown.
- **E, one engineering practice.** The HTML page and Swift files. The problem in a picture or preview, the code with its table of lines, a test, preview or measurement, 1–2 questions and a record.

Keep the type, order and scope of the plan. Ask before you split a lesson, or edit an earlier lesson, the plan or the course home; only links to the new page need no question. There is no glossary: explain a new term where it first appears.

## The main path

1. Find the one thing the reader will be able to work out, predict or build, and its first real use later in the plan.
2. Work one example through in the reader’s order before you write HTML: what do they see at each step, and where does each input come from?
3. Stay with one named pixel or one visible case. Start from what the code knows and what it needs. If the code answers a different question to get there, show in the picture how the two are connected.
4. The first drawing answers the simplest version of the question: one move, two marked distances. A second axis, point, view or case comes when the reader can say what the first one showed.
5. Change one input and keep the rest. Ask for a prediction only when the lines above it hold everything the reader needs to work it out, and the choices answer exactly what is asked. Otherwise show the result and explain it: a guess teaches nothing.
6. Give each intermediate value a name, and say where it goes next. When the steps end, show the result in the use named at the start.
7. A claim has its reason or a small example beside it. A check of a result comes after the method that finds it.
8. Limits stand beside the result they limit: what is an estimate, what happens at the edge, what is seen in the recording and what is our model.

Near the opening stands a short **Where this is used**: the first later lesson that needs the result, what it does with it, and what the reader will see. Label a preview of a later result as a preview.

## Words and notation

- Everyday words first, then the math or code name. “The distance from K to P” comes before `|KP|`. One new symbol at a time, always in the same case. An edge is explained by the two areas it separates.
- Once a symbol is defined, use it: ∥, ⟂, ∠, △, ∼, ⇒, ≤, √. Lines of a derivation are LaTeX in `.tex` elements, read by the page’s own reader (`\frac`, `\kn{…}`, `\parallel`, `\triangle`), with a short gray note for the reason.
- Say whether an arrow is a move or a direction, and what its length means. Say “toward the top of the screen”. Repeat the name where “it” could mean two things.
- A division says what is split or compared. A slope or ratio is drawn as two lengths of one triangle, with their numbers. When two values change by the same amount, or one by more, show both changes with their numbers. A helper the reader knows is shown by what goes in and what comes out.

## Pictures

- Labels sit on the drawing: at least 14 px, on a plate, inside the view, not overlapping. Solid strokes with a dark halo. A legend only for marks that are too small for a label. A close-up that cuts off a point the text uses keeps a labeled overview beside it.
- Say the coordinate system and unit of each view. The lessons draw the menu’s own glass on the 402 × 874 pt screen, from the top left, x to the right, y toward the bottom. When a new view or scale comes, mark the same point in both. Arrows drawn too long and boosted colors are labeled as display aids.
- Points and their labels open the same small popup with name, role and coordinates: click or Enter opens it; Escape, × or a click outside closes it. A dragged point moves in every view, and the numbers follow. The drawing stays still when captions change height.
- A surface gets a flat view and a 3D view that turns, with presets named by their axes. It opens with the screen’s x axis horizontal, keeps the reader’s view from step to step, and keeps the floor, its direction words and the units in sight. Show where a slice cuts the surface before you show the slice from its side.
- For moving pixels, draw a straight arrow from each screen pixel to the place it reads, for many pixels, over content whose mirror image looks different.
- When a model stands in for a real shape, show both and the gap between them.

## Page parts

- One self-contained HTML file that works from `file://`. Its path is `lessons/NN-<short-name>.html`, with NN from 01 to 21. The header links to the course home, the plan and the cheatsheet.
- Light and dark follow the system, with no switch. Every page starts as a copy of the [starter](../../../tools/starter.html), which has the theme, the colors and the drawing kit.
- Swift and Metal code is colored: give its `pre.code` the attribute `data-lang="swift"` or `data-lang="metal"`, and the starter does the rest. A record or an `Info.plist` gets none.
- The stepper is the titled carousel from [Lesson 2](../../../lessons/02-the-rim-line.html#s1), above the pictures: short clickable titles, **Back**, **Next**, “Step X of Y”, arrow keys. No step that only shows the object: the first step already says something.
- **Questions:** a plain question as the title, in words the lesson has used, about its main idea in a new case. The lesson’s own picture with a red marker, and beside it the starting values and the formula. Ask only for the step that shows the main idea, and give the results of the steps before it. 2–4 choices, with the right one in varying places. The answer follows the steps of the worked example, draws the reason, and says which step leads to each likely mistake.

## Lab

Only `B` and `E` touch the lab. A build includes `MenuGlass.h` and calls the learner’s own functions from there. Code in the files that the lesson adds is new: it stands open on the page, under its file name, never in a closed box. For each older function that it calls, say beside it what it gives. Only code that the lesson does not add or change may be closed. Give the lesson its own screen in the lab and run the lab’s `./check-lab.sh` in the same session. SwiftUI layout containers, scrollable 402 × 874 pt previews in light, then dark. Build the glass with what the course teaches. `ultraThinMaterial` and `glassEffect` only for a comparison the learner asked for.

When the learner says that a build is finished, first compare it with the answer key at every pixel, also at the soft edge and at settings the lesson did not use. Name what differs. When it matches, move the functions unchanged into the file of their topic (`MenuShape.h`, `MenuLens.h` or `MenuLight.h`), delete the key, and take “Exercise” out of the file names and the links to them.
