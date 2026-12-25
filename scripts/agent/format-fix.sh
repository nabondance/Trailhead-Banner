#!/bin/bash
# Auto-fix formatting issues
# Usage: bash scripts/agent/format-fix.sh

set -e

echo "Fixing format..."

# Run prettier fix (suppress success output, show only errors)
if OUTPUT=$(pnpm format:prettier:fix 2>&1); then
  PRETTIER_STATUS="FIXED"
else
  PRETTIER_STATUS="FAILED"
  echo "$OUTPUT" | grep -E "error|Error|✖" | head -3 || true
fi

# Run stylelint fix (suppress success output, show only errors)
if OUTPUT=$(pnpm format:stylelint:fix 2>&1); then
  STYLELINT_STATUS="FIXED"
else
  STYLELINT_STATUS="FAILED"
  echo "$OUTPUT" | grep -E "error|Error|✖" | head -3 || true
fi

# Summary (token-optimized)
echo "Prettier: $PRETTIER_STATUS | Stylelint: $STYLELINT_STATUS"

# Exit with error if any failed
if [ "$PRETTIER_STATUS" = "FAILED" ] || [ "$STYLELINT_STATUS" = "FAILED" ]; then
  exit 1
fi
