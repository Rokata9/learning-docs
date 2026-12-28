#!/bin/sh
# Prints where the course and the checkout stand. The lesson skill runs it when it starts.
cd "$(dirname "$0")/../../.." || exit 0   # liquid-glass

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

echo
echo "Lessons that have a page:"
find lessons -name '[0-9][0-9]-*.html' | sort | sed 's/^/  /'
echo
made=0; total=0; next=
# the plan lists each lesson as 12. **Title.**
while read -r number title; do
  total=$((total + 1))
  if ls lessons/"$(printf '%02d' "$number")"-*.html > /dev/null 2>&1; then made=$((made + 1))
  elif [ -z "$next" ]; then next="Lesson $number — $title"; fi
done <<EOF
$(grep -oE '^[0-9]+\. \*\*[^*]*' plan.md | sed -E 's/^([0-9]+)\. \*\*/\1 /')
EOF
echo "$made of $total lessons made. Next: ${next:-none, all are made}"
exit 0
