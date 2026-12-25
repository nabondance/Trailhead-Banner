#!/bin/bash
# Quick build validation with minimal output
# Usage: bash scripts/agent/build.sh

set -e

echo "Building..."

# Capture build output and time it
START=$(date +%s)

if OUTPUT=$(pnpm build 2>&1); then
  END=$(date +%s)
  DURATION=$((END - START))
  echo "Build: OK (${DURATION}s)"
else
  # Build failed - show only error lines, or the end of the output when none match
  echo "Build: FAILED"
  ERRORS=$(echo "$OUTPUT" | grep -E "error|Error|✖|Failed|Cannot" | head -5 || true)
  if [ -n "$ERRORS" ]; then
    echo "$ERRORS"
  else
    echo "$OUTPUT" | tail -10
  fi
  exit 1
fi
