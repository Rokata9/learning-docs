#!/bin/sh
# Prints where the course and the checkout stand. The lesson skill runs it when it starts.
top=$(git rev-parse --show-toplevel) || exit 0
cd "$top" || exit 0

echo "Branch and uncommitted files:"
git status --short --branch
if git fetch --quiet 2>/dev/null; then
  counts=$(git rev-list --left-right --count '@{upstream}...HEAD' 2>/dev/null) &&
    echo "Commits only on GitHub / only here: $counts"
else
  echo "GitHub did not answer, so newer commits there are not known."
fi

echo
echo "Last commits:"
git log -5 --format='%h %ad %s' --date=short

cd liquid-glass-learning-docs || exit 0
echo
echo "Part-two lessons that have a page:"
find course/part-two -name 'lesson-*.html' | sort | sed 's/^/  /'
echo
echo "Next, as CURRENT_STATE.md has it:"
grep -m1 '^## Next' CURRENT_STATE.md
exit 0
