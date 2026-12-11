#!/usr/bin/env bash
# Assembles the live site (hosted on Vercel) into _site/ from the prototypes and docs in this repo.
# Run from the repository root: bash site/build.sh
set -euo pipefail
OUT="${1:-_site}"
rm -rf "$OUT"; mkdir -p "$OUT"

cp site/index.html "$OUT/index.html"
touch "$OUT/.nojekyll"

# R2C Studio clickable prototype
mkdir -p "$OUT/studio"
cp prototypes/r2c-studio-prototype/*.{html,css,js} "$OUT/studio/"

# Pre-run alignment prototypes (entry files are named Main*.dc.html)
mkdir -p "$OUT/pre-alignment"
cp -R prototypes/pre-alignment/paper-map-v1 "$OUT/pre-alignment/paper-map"
cp "$OUT/pre-alignment/paper-map/Main.dc.html" "$OUT/pre-alignment/paper-map/index.html"
cp -R prototypes/pre-alignment/compare-approaches-dec4 "$OUT/pre-alignment/compare-approaches"
cp "$OUT/pre-alignment/compare-approaches/Main-ds03.dc.html" "$OUT/pre-alignment/compare-approaches/index.html"

# Outputs beyond code: the static builds kept in each prototype's site/ folder
cp -R prototypes/beyond-code/research-to-research-gap/site "$OUT/research-gap"
cp -R prototypes/beyond-code/research-to-simulation/site "$OUT/simulation"
cp -R prototypes/beyond-code/research-to-learn-by-doing/site "$OUT/learn-by-doing"
cp -R prototypes/beyond-code/output-screen-tabs/site "$OUT/output-screen"

# Final report, online and as a PDF
mkdir -p "$OUT/report"
cp -R docs/final-report/source/. "$OUT/report/"
cp "docs/final-report/R2C Final Report.pdf" "$OUT/report/R2C-Final-Report.pdf"

# Design system
mkdir -p "$OUT/design-system"
cp "docs/design-system/R2C Studio Design System v0.2.html" "$OUT/design-system/index.html"

find "$OUT" -name README.md -delete
echo "Built $(find "$OUT" -type f | wc -l | tr -d ' ') files into $OUT"
