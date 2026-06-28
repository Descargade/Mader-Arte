#!/bin/bash
set -e

echo "=== Vercel Build Script ==="

# Build workspace libs first
echo "Building workspace libs..."
pnpm run typecheck:libs

# Bundle the API server for Vercel serverless
echo "Bundling API server for Vercel..."
cd artifacts/api-server && node build-vercel.mjs && cd ../..

# Build the frontend
echo "Building frontend..."
export PORT=3000
export BASE_PATH=/
pnpm --filter @workspace/mader-arte run build

echo "=== Build complete ==="
