# How to make a lesson in this course

The reader is an experienced programmer who is new to Zig and reads English as a second language. They build `fav` in `~/Code/fav` and write that code themselves. The order of the tasks is in [zig-course.html](zig-course.html).

## Rules

1. **Everything for the task is in the lesson.** The reader should not need to ask. Skip what every programmer knows, such as loops.
2. **Teach with a different program.** It uses the same Zig as the task but is not the answer, like `lamp` in lesson 1.
3. **Code first.** Show a short example, then explain it in one or two short sentences. Draw a picture only when it is clearer than code.
4. **Only real output.** Compiler messages and terminal output come from the Zig version that is installed, never from memory. Look up functions in the source of that version (`zig env` shows `std_dir`).
5. **The task can be checked.** Give a table of what `fav` must do, and tests or commands that show when it works. Then hints, and the full solution at the very end.
6. **Look at the reader's code in `~/Code/fav` first.** The next lesson builds on what they really wrote. Do not change that code.

## Make and check a lesson

1. Copy the newest lesson page for its style and scripts. Each page is one file with nothing beside it. Name it `lesson-02-short-name.html`, then add `page:` to its task in `zig-course.html`.
2. Run `node tools/check-lesson.mjs lesson-02-short-name.html`. It compiles and runs all code on the page. The top of the script explains the `data-` attributes.
3. Try the page in a browser, in a wide and a narrow window: step-through, questions, Copy buttons.
4. Try the Emacs keys that the lesson asks for.
5. After a Zig update, run the checker on all lessons again.
