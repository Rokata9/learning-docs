# How to make a lesson in this course

The reader is an experienced programmer who is new to Rust and reads English as a second language. They build `fav` in `~/Code/fav` and write that code themselves. The order of the tasks is in [rust-course.html](rust-course.html).

## Format, from task 7 on

The reader said that lessons 1 to 5 cost too much time, and that the short page for task 6 described the code without explaining it. For task 7 they asked for "not the full code, but with similar situation example", and for proper explanations. Make a page like [task 7](lesson-07-save-under-an-alias.html):

1. First show what fav prints when the task is done.
2. Then one small finished program that does the same kind of work with other data (rule 2). Show real runs of it, also with errors.
3. One picture of a run, step by step: what is in the terminal, in memory and on the disk.
4. The code of that program in parts. Before each part, say which problem it solves. Explain the lines in comments in the code, by the rules of the skill `explain-in-comments`.
5. A table that says which part of the example becomes which part of fav, and what is different.
6. The task in small steps, with signatures, rules and tests, but not the code. Then real compiler messages with their fix, and how to try it. The full solution is folded at the very end.

Read the finished page once as the reader, and follow its steps from their real code. Try fav in `eat`, the terminal of their Emacs: it behaves differently from Terminal.app. Make a page only when the reader asks for it. Where the rules below say something else, this format wins.

## Rules

1. **Everything for the task is in the lesson.** The reader should not need to ask. Skip what every programmer knows, such as loops.
2. **Teach with a different program.** It uses the same Rust as the task but is not the answer, like `lamp` in lesson 1.
3. **Code first.** Show a short example, then explain it in one or two short sentences. Draw a picture only when it is clearer than code.
4. **Only real output.** Compiler messages and terminal output come from the Rust version that is installed, never from memory. The documentation of that version is on your Mac: `rustup doc --std`.
5. **The task can be checked.** Give a table of what `fav` must do, and tests or commands that show when it works. Then hints, and the full solution at the very end.
6. **Look at the reader's code in `~/Code/fav` first.** The next lesson builds on what they really wrote. Do not change that code.

## Make and check a lesson

1. Copy the newest lesson page for its style and scripts. Each page is one file with nothing beside it. Name it `lesson-02-short-name.html`, then add `page:` to its task in `rust-course.html`.
2. Run `node tools/check-lesson.mjs lesson-02-short-name.html`. It compiles and runs all code on the page. The top of the script explains the `data-` attributes.
3. Try the page in a browser, in a wide and a narrow window: step-through, questions, Copy buttons.
4. Try the Emacs keys that the lesson asks for.
5. After a Rust update, run the checker on all lessons again.
