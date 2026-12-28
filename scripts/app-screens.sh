#!/bin/bash
# Draws the pictures in public/app. The app draws its own windows, and none is shown on the screen.
#
#   scripts/app-screens.sh /path/to/knotrail
#
# Works on a copy, so the checkout stays as it is. Then run scripts/tutorials.py for the videos.
set -euo pipefail
site="$(cd "$(dirname "$0")/.." && pwd)"
source="$(cd "$1" && pwd)"
copy="$(mktemp -d)"
trap 'rm -rf "$copy"' EXIT
git -C "$source" archive HEAD | tar -x -C "$copy"
app="$copy/workbench/KnotrailWorkbench"
cp "$site/scripts/app-screens.swift" "$app/main.swift"
# The app starts in main.swift instead, and a tour can open at a given step.
sed -i '' 's/^@main struct KnotrailApp/struct KnotrailApp/' "$app/Workbench.swift"
sed -i '' -e 's/private var position = 0/private var position = Shot.position/' -e 's/private var selected = 5/private var selected = Shot.grid/' -e 's/private var selected: String?$/private var selected: String? = Shot.live/' "$app/GridTour.swift" "$app/LiveTour.swift"
sed -i '' 's/^      \.onChange(of: m\.graph?\.commit) { slot = nil }/&\
      .onReceive(NotificationCenter.default.publisher(for: .init("repoint"))) { _ in target = "5"; slot = 1 }/' "$app/Inspector.swift"
export MACOSX_DEPLOYMENT_TARGET=14.0 CARGO_TARGET_DIR="$copy/target/native"
cargo build --release --locked --manifest-path "$copy/workbench/bridge/Cargo.toml"
cd "$copy/workbench"
swift build --disable-sandbox -c release -j 4
mkdir "$copy/out" "$copy/live"
cp "$copy"/cli/plans/audit*.json "$copy/live/"
.build/release/KnotrailWorkbench "$copy/out" "$copy/live"
for picture in "$copy"/out/*.png; do
  cwebp -quiet -q 86 "$picture" -o "$site/public/app/$(basename "$picture" .png).webp"
done
