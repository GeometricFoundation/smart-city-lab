#!/usr/bin/env bash
# Keeps the results of a checked version in the branch "results": one folder for each commit.
set -euo pipefail
commit=$(git rev-parse HEAD)
out=$(mktemp -d)
mkdir -p "$out/proposals" "$out/outcomes"
for p in proposals/[0-9]*/proposal.json; do
  cp "$p" "$out/proposals/$(basename "$(dirname "$p")").json"
done
cp faults/outcomes*.json "$out/outcomes/"
cp tests/expected.json "$out/"
printf 'commit %s\nrun %s\n' "$commit" "${GITHUB_RUN_ID:-local}" > "$out/source.txt"
(cd "$out" && find . -type f ! -name SHA256SUMS | sort | xargs sha256sum > SHA256SUMS)

git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
work=$(mktemp -d)
if git fetch origin results 2>/dev/null; then
  git worktree add -B results "$work" FETCH_HEAD
else
  git worktree add --detach "$work"
  git -C "$work" checkout --orphan results
  git -C "$work" rm -rfq .
fi
mkdir -p "$work/$commit"
cp -r "$out/." "$work/$commit/"
git -C "$work" add -A
git -C "$work" diff --cached --quiet || git -C "$work" commit -m "Results of $commit"
git -C "$work" push origin results
