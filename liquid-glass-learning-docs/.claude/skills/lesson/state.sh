#!/bin/sh
# Prints where the course and the checkout stand. The lesson skill runs it when it starts.
cd "$(dirname "$0")/../../.." || exit 0   # liquid-glass-learning-docs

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
echo "Part-two lessons that have a page:"
find part-two -name 'lesson-*.html' | sort | sed 's/^/  /'
echo
made=0; total=0; next=
# the plan lists each lesson as **13.3 — Title.**
while read -r number title; do
  total=$((total + 1))
  file=$(printf '%02d-%02d' "${number%.*}" "${number#*.}")
  if ls part-two/chapter-*/lesson-"$file"-*.html > /dev/null 2>&1; then made=$((made + 1))
  elif [ -z "$next" ]; then next="$number $title"; fi
done <<EOF
$(grep -oE '^[0-9]+\. \*\*[0-9]+\.[0-9]+ — [^*]*' plan.md | sed -E 's/^[0-9]+\. \*\*//')
EOF
echo "Part two: $made of $total lessons made. Next: ${next:-none, all are made}"
exit 0
