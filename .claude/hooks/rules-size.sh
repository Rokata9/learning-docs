#!/bin/sh
# Runs when Claude ends a turn (see .claude/settings.json). It keeps the rule files short:
# when one that was changed and not committed is over its limit, Claude has to shorten it first.
input=$(cat)
cd "${CLAUDE_PROJECT_DIR:-.}" 2>/dev/null || exit 0
rules=liquid-glass-learning-docs/AGENTS.md
found=

check() { # check FILE LIMIT_IN_BYTES
  [ -f "$1" ] || return 0
  # not changed since the last commit: not the work of this chat
  git diff --quiet HEAD -- "$1" 2>/dev/null && return 0
  size=$(wc -c < "$1" | tr -d ' ')
  [ "$size" -le "$2" ] || found="$found $1 has $size bytes, the limit is $2."
}
check "$rules" 10000
check .claude/skills/lesson/lesson-format.md 10000
check .claude/skills/cheatsheet/SKILL.md 8000

if [ -f "$rules" ] && ! git diff --quiet HEAD -- "$rules" 2>/dev/null; then
  count=$(grep -cE '^### [0-9]+\. ' "$rules")
  [ "$count" -eq 6 ] || found="$found $rules has $count numbered rules, there must be 6."
fi
[ -n "$found" ] || exit 0

case $input in
  *'"stop_hook_active":true'* | *'"stop_hook_active": true'*)
    # Claude was already sent back once: tell the user instead of going round in circles
    printf '{"systemMessage":"The rules are still too long:%s"}\n' "$found" ;;
  *)
    printf '{"decision":"block","reason":"The rules grew too long:%s Shorten the file: replace an example instead of adding one, merge or cut. Do not move the text into a new file."}\n' "$found" ;;
esac
