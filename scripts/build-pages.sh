#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "$0")/.." && pwd)"
dist="$repo_root/.pages-dist"

node "$repo_root/scripts/build-page-registry-data.mjs"

rm -rf "$dist"
mkdir -p "$dist" "$dist/archive/legacy-v1" "$dist/prototypes/lowfi" "$dist/research" "$dist/lab"

cp "$repo_root/index.html" "$repo_root/scene-map.html" "$repo_root/course-preview.html" "$repo_root/learn.html" "$repo_root/learn-stepwise.html" "$repo_root/experiment-coach.html" "$repo_root/ai-companion.html" "$repo_root/knowledge-map.html" "$repo_root/catalog.html" "$repo_root/page-registry.json" "$dist/"
cp "$repo_root/certification-path.html" "$repo_root/certification-mountain.html" "$repo_root/matrix_mountain_roadmap.html" "$repo_root/custom-path.html" "$repo_root/course-activity.html" "$dist/"
cp -R "$repo_root/previews" "$repo_root/content" "$dist/"
cp -R "$repo_root/assets" "$dist/assets"
cp -R "$repo_root/workflows" "$dist/workflows"
cp -R "$repo_root/project-summary" "$dist/project-summary"
if [[ -f "$repo_root/favicon.ico" ]]; then cp "$repo_root/favicon.ico" "$dist/favicon.ico"; fi
cp -R "$repo_root/design-system" "$dist/design-system"
cp -R "$repo_root/docs" "$dist/docs"
cp -R "$repo_root/archive/legacy-v1/." "$dist/archive/legacy-v1/"
cp -R "$repo_root/prototypes/lowfi/." "$dist/prototypes/lowfi/"
if [[ -d "$repo_root/prototypes/highfi" ]]; then
  mkdir -p "$dist/prototypes/highfi"
  cp -R "$repo_root/prototypes/highfi/." "$dist/prototypes/highfi/"
fi
cp -R "$repo_root/research/." "$dist/research/"

if [[ -d "$repo_root/outputs/ux-audit" ]]; then
  cp -R "$repo_root/outputs/ux-audit" "$dist/lab/ux-audit"
fi

if [[ -f "$repo_root/outputs/highfi/home-community-contribution-floor-v1.png" ]]; then
  mkdir -p "$dist/lab/highfi"
  cp "$repo_root/outputs/highfi/home-community-contribution-floor-v1.png" "$dist/lab/highfi/"
fi

if [[ -d "$repo_root/explorations" ]]; then
  cp -R "$repo_root/explorations" "$dist/explorations"
fi

node "$repo_root/scripts/build-immersive-options.mjs"
touch "$dist/.nojekyll"

write_redirect() {
  local old_path="$1"
  local target="$2"
  cat > "$dist/$old_path" <<HTML
<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>页面已归档</title><meta http-equiv="refresh" content="0;url=$target"><script>location.replace('$target'+location.search+location.hash)</script></head><body><p>页面已移动到 <a href="$target">$target</a>。</p></body></html>
HTML
}

write_redirect "find.html" "archive/legacy-v1/find.html"
write_redirect "paths.html" "archive/legacy-v1/paths.html"
write_redirect "detail.html" "archive/legacy-v1/detail.html"
write_redirect "courses.html" "archive/legacy-v1/courses.html"
write_redirect "training.html" "archive/legacy-v1/training.html"
write_redirect "certification.html" "archive/legacy-v1/certification.html"
write_redirect "ai-companion-lowfi.html" "prototypes/lowfi/ai-companion.html"
write_redirect "ai-companion-touchpoints-lowfi.html" "prototypes/lowfi/ai-companion-touchpoints.html"
write_redirect "knowledge-community-lowfi.html" "prototypes/lowfi/knowledge-community.html"
write_redirect "companion-wireframes.html" "prototypes/lowfi/whiteboard-ide-companion.html"

echo "GitHub Pages artifact built at $dist"

node "$repo_root/scripts/check-operator-release.mjs" "$dist"
