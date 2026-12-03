#!/usr/bin/env bash
# ==============================================================
# The website, ready for GitHub Pages
#
#   scripts/ci/build-site.sh
#
# Copies site/ into _site/ with the fonts and icons the extension ships, so
# the site loads nothing from another host. Then fills in the version and the
# FAQ structured data (scripts/site-seo.mjs).
# ==============================================================
# shellcheck source=scripts/ci/lib.sh
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

group "Build the website in _site"
rm -rf _site
mkdir -p _site
cp -R site/. _site/
cp -R public/fonts _site/fonts
cp -R public/icon _site/icon
touch _site/.nojekyll
node scripts/site-seo.mjs
find _site -type f | sort
endgroup
