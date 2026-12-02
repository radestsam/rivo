#!/usr/bin/env bash
# ==============================================================
# Release packages and the GitHub Release
#
#   TAG=v0.1.0 scripts/ci/release.sh
#
# The release workflow runs this for a tag vX.Y.Z on main. It builds the
# Chrome/Edge zip, the Firefox zip and the Firefox sources zip, writes their
# SHA-256 sums, and attaches all four files to a GitHub Release. Needs GH_TOKEN.
# ==============================================================
# shellcheck source=scripts/ci/lib.sh
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

: "${TAG:?Set TAG to the release tag, for example v0.1.0}"
[[ "$TAG" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] || fail "Tag $TAG is not vMAJOR.MINOR.PATCH."

version="$(node -p 'require("./package.json").version')"
[ "v$version" = "$TAG" ] || fail "Tag $TAG does not match package.json version $version."

git fetch --quiet origin main
git merge-base --is-ancestor HEAD origin/main || fail "Tag $TAG is not on main."

group "Build the packages"
rm -rf .output
pnpm exec wxt zip
pnpm exec wxt zip -b firefox
node scripts/check-manifest.mjs .output/chrome-mv3 .output/firefox-mv3
endgroup

files=(
    "rivo-${version}-chrome.zip"
    "rivo-${version}-firefox.zip"
    "rivo-${version}-sources.zip"
)
for file in "${files[@]}"; do
    [ -f ".output/$file" ] || fail "Missing .output/$file"
done
sums="rivo-${version}-SHA256SUMS.txt"
(cd .output && sha256sum "${files[@]}" >"$sums")

group "Create the GitHub Release $TAG"
(cd .output && gh release create "$TAG" --verify-tag --title "Rivo $version" \
    --generate-notes "${files[@]}" "$sums")
endgroup
