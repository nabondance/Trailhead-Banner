---
name: img-test
description: Test image generation API with optional username (default nabondance)
---

# Image Generation Test

Test the image generation API endpoint with a Trailhead username.

Run the image test script which will:

1. Check if dev server is running (required)
2. Call POST /api/banner/standard with the username (default: nabondance) and the website's default options (`defaultOptions` in `src/data/examples.json`)
3. Show response status, timing, and key details
4. Validate image generation succeeded

Usage: invoke without an argument for the default username, or pass a username.

Execute from the repository root: `bash scripts/agent/img-test.sh "$@"`
