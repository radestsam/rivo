#!/usr/bin/env bash
# Builds the store packages for a release tag and attaches them to a GitHub
# Release. Run by the release workflow for a tag vX.Y.Z on main.
#   TAG=v0.1.0 scripts/ci/release.sh
source "$(dirname "$0")/lib.sh"

: "${TAG:?Set TAG to the release tag, for example v0.1.0}"
[[ "$TAG" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] || fail "Tag $TAG is not vMAJOR.MINOR.PATCH."

version="$(node -p 'require("./package.json").version')"
[[ "v$version" == "$TAG" ]] || fail "Tag $TAG does not match package.json version $version."

git fetch --quiet origin main
git merge-base --is-ancestor HEAD origin/main || fail "Tag $TAG is not on main."

step "Package"
rm -rf .output
pnpm run zip
pnpm run zip:firefox
node scripts/check-manifest.mjs .output/chrome-mv3 .output/firefox-mv3

chrome_zip=".output/rivo-${version}-chrome.zip"
firefox_zip=".output/rivo-${version}-firefox.zip"
sources_zip=".output/rivo-${version}-sources.zip"
for file in "$chrome_zip" "$firefox_zip" "$sources_zip"; do
  [[ -f "$file" ]] || fail "Missing $file"
done
(cd .output && sha256sum "$(basename "$chrome_zip")" "$(basename "$firefox_zip")" \
  "$(basename "$sources_zip")" >"rivo-${version}-SHA256SUMS.txt")

step "GitHub Release $TAG"
gh release create "$TAG" --verify-tag --title "Rivo $version" --generate-notes \
  "$chrome_zip" "$firefox_zip" "$sources_zip" ".output/rivo-${version}-SHA256SUMS.txt"
