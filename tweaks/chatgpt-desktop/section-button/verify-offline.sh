#!/usr/bin/env bash
set -euo pipefail

if [[ $# != 1 ]]; then
  printf 'Usage: bash verify-offline.sh PATH_TO_APP_BUNDLE\n' >&2
  exit 2
fi

app=$(cd -- "$1" && pwd -P)
archive="$app/Contents/Resources/app.asar"
if [[ ! -f "$archive" ]]; then
  printf 'No Contents/Resources/app.asar in %s\n' "$app" >&2
  exit 2
fi

cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
fixture=$(mktemp -d "${TMPDIR:-/tmp}/harness-desktop-fixture.XXXXXX")
trap 'rm -rf -- "$fixture"' EXIT

shasum -a 256 "$archive"
export CHATGPT_TWEAK_PROMPT_SOURCE="${CHATGPT_TWEAK_PROMPT_SOURCE:-$PWD/prepared-base-starters.md}"
CHATGPT_TWEAK_WORKFLOW_DEMO="${CHATGPT_TWEAK_WORKFLOW_DEMO:-1}" \
  python3 -B build.py "$archive" "$fixture/section.asar"
node test.cjs "$fixture/section.asar"
node --test \
  test_base_chat_actions.cjs test_base_title_binding.cjs test_composer_mentions.cjs \
  test_hide_your_dot.cjs test_multi_select.cjs test_project_base_actions.cjs \
  test_section_navigation.cjs test_sidebar_rail.cjs test_workflow_fork_demo.cjs
