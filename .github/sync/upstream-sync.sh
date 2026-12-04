#!/usr/bin/env bash
# Brings the newest Stalwart WebUI release into Lemat Mail Console on a sync/vX branch.
# Our version is always upstream with the patch number + 1 and a -lemat.N suffix, so Stalwart
# (which only installs a higher version) takes it, and every sync is higher than the last.
# Env: UPSTREAM_URL (default stalwartlabs/webui), DRY_RUN=1 to stop before pushing.
# Exit codes: 0 = nothing to do or branch ready, 3 = merge needs a person (CONFLICT_FILES set in $GITHUB_OUTPUT).
set -euo pipefail
UPSTREAM_URL=${UPSTREAM_URL:-https://github.com/stalwartlabs/webui.git}
out() { [ -n "${GITHUB_OUTPUT:-}" ] && echo "$1" >> "$GITHUB_OUTPUT" || echo "output: $1"; }

latest=$(git ls-remote --tags --refs "$UPSTREAM_URL" 'v*' | sed 's#.*refs/tags/##' | grep -E '^v[0-9]+\.[0-9]+\.[0-9]+$' | sort -V | tail -1)
base=$(node -p "require('./package.json').stalwart.upstreamVersion")
[ -n "$latest" ] || { echo "no upstream release found"; exit 1; }
if [ "$(printf '%s\n%s\n' "v$base" "$latest" | sort -V | tail -1)" = "v$base" ]; then
  echo "up to date: based on v$base, upstream newest is $latest"; out "status=current"; exit 0
fi
up=${latest#v}
IFS=. read -r ma mi pa <<< "$up"
next="$ma.$mi.$((pa + 1))-lemat.1"
branch="sync/$latest"
echo "upstream $latest is newer than v$base -> $next on $branch"
out "upstream=$latest"; out "version=$next"; out "branch=$branch"

git fetch -q "$UPSTREAM_URL" "refs/tags/$latest:refs/upstream-tags/$latest"
git checkout -q -B "$branch"
if ! git merge -q --no-edit --no-ff -m "Merge Stalwart WebUI $latest" "refs/upstream-tags/$latest"; then
  # version bookkeeping files: take upstream's, our fields are re-applied below
  for f in package.json package-lock.json; do
    git diff --name-only --diff-filter=U | grep -qx "$f" && { git checkout -q --theirs -- "$f"; git add "$f"; }
  done
  git diff --name-only --diff-filter=U | grep -qx CHANGELOG.md && { git checkout -q --ours -- CHANGELOG.md; git add CHANGELOG.md; }
  left=$(git diff --name-only --diff-filter=U | tr '\n' ' ')
  if [ -n "$left" ]; then
    git merge --abort
    echo "needs a manual merge: $left"; out "status=conflict"; out "conflicts=$left"; exit 3
  fi
  git commit -q --no-edit
fi

node -e '
const fs = require("fs"); const p = JSON.parse(fs.readFileSync("package.json", "utf8"));
p.version = process.argv[1]; p.description = "Lemat Mail Console (based on Stalwart WebUI)";
p.stalwart = { ...(p.stalwart || {}), upstreamVersion: process.argv[2] };
fs.writeFileSync("package.json", JSON.stringify(p, null, 2) + "\n");' "$next" "$up"
npm install --package-lock-only --no-audit --no-fund >/dev/null
node -e '
const fs = require("fs"); const c = fs.readFileSync("CHANGELOG.md", "utf8"); const i = c.indexOf("\n## [");
const entry = `\n## [${process.argv[1]}] - ${new Date().toISOString().slice(0, 10)}\n\n### Changed\n- Brought in Stalwart WebUI ${process.argv[2]} (see https://github.com/stalwartlabs/webui/releases/tag/${process.argv[2]}); Lemat Mail Console branding kept.\n`;
fs.writeFileSync("CHANGELOG.md", i < 0 ? c + entry : c.slice(0, i) + entry + c.slice(i));' "$next" "$latest"

# the branding must survive the merge
grep -q "Lemat Mail Console" src/hooks/useDocumentTitle.ts && grep -q "Lemat Mail" src/components/common/Logo.tsx && grep -q "lemat-mail-console" src/pages/LoginPage.tsx \
  || { echo "branding lost in the merge"; out "status=conflict"; out "conflicts=branding (Logo/LoginPage/useDocumentTitle)"; exit 3; }
git add -A && git commit -q -m "Lemat Mail Console $next (Stalwart WebUI $latest)"
out "status=ready"
[ "${DRY_RUN:-}" = 1 ] && { echo "dry run: branch $branch ready, not pushed"; exit 0; }
git push -q -f origin "$branch"
