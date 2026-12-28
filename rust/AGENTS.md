# How to make a lesson in this course

The reader is an experienced programmer who is new to Rust and reads English as a second language. They build `fav` in `~/Code/fav` and write that code themselves. The order of the tasks is in [rust-course.html](rust-course.html).

## Short format, from task 6 on

The reader said that the long lessons (1 to 5) cost too much time. Make a short page, like [task 6](lesson-06-pick-with-the-arrow-keys.html):

1. One picture at the top that shows how the functions work together.
2. For each function: what goes in, what comes out, and why it exists.
3. Only the Rust that is new, each part next to the line where it is used. Show the real lines for `fav`. No example program, no questions, no hints.
4. Say clearly which part the reader writes. Then tests, how to try it, and the full solution at the end.

Make a page only when the reader asks for it. Where the rules below say something else, this format wins.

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
