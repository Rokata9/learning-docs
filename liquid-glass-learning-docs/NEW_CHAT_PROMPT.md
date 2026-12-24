# Start a Liquid Glass course chat

In Claude Code, start with a skill:

| Job | Type |
| --- | --- |
| Make the next lesson, or a named one | `/lesson` or `/lesson 13.3` |
| Ask about a lesson | `/ask-lesson 12.1 why is the share 0.5?` |
| Work on the cheatsheet | `/cheatsheet 13.1 step 2` |

In a tool without skills, paste this and change the job line:

```text
Read liquid-glass-learning-docs/NEW_CHAT_PROMPT.md and follow it.
Job: Generate the next lesson.
```

If you were sent here with a job, read the file that fits it and follow it. Where it shows a command between `!` and backticks, run that command first. `$ARGUMENTS` stands for the job.

- Make a lesson: [lesson](../.claude/skills/lesson/SKILL.md)
- Answer a question: [ask-lesson](../.claude/skills/ask-lesson/SKILL.md)
- Change the cheatsheet: [cheatsheet](../.claude/skills/cheatsheet/SKILL.md)

Use the local checkout if there is one. Otherwise use `Rokata9/learning-docs`, branch `master`. If the job is missing, ask for it. When the job is something else, such as revising the rules, do that directly.
