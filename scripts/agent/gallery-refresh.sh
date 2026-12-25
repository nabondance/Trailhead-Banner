#!/bin/bash
# shellcheck source-path=SCRIPTDIR
# Regenerate the gallery example banners (public/assets/examples/*.webp)
# from src/data/examples.json, then review them in the PR diff.
# Usage: bash scripts/agent/gallery-refresh.sh [id ...]   (no ids = all examples)
# Requires: this worktree's dev server (bash scripts/agent/dev-start.sh),
# or THB_URL set to the server to render from.

set -e

# shellcheck source=lib/dev-server.sh
source "$(dirname "$0")/lib/dev-server.sh"

if [ -n "$THB_URL" ]; then
  BASE_URL="$THB_URL"
else
  if ! dev_server_exists; then
    echo "ERROR: This worktree's dev server is not running"
    echo "Start with: bash scripts/agent/dev-start.sh"
    exit 1
  fi
  BASE_URL=$(dev_url)
fi

if ! curl -s "$BASE_URL" > /dev/null 2>&1; then
  echo "ERROR: No server answers on $BASE_URL"
  exit 1
fi

THB_URL="$BASE_URL" node scripts/agent/gallery-refresh.mjs "$@"
node scripts/agent/gallery-previews.mjs
