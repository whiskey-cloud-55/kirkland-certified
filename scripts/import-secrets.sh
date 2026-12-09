#!/usr/bin/env bash
# Uploads Worker secrets to Cloudflare.
# Usage: ./scripts/import-secrets.sh [path/to/AuthKey_XXXXXXXXXX.p8]
# With no argument, uses the newest ~/Downloads/AuthKey_*.p8.
# Requires `npx wrangler login` (OAuth session).
# SESSION_SECRET is generated only if the Worker doesn't have one yet.

set -euo pipefail

P8_FILE="${1:-}"
if [[ -z "$P8_FILE" ]]; then
  P8_FILE=$(ls -t "$HOME"/Downloads/AuthKey_*.p8 2>/dev/null | head -n 1 || true)
fi

if [[ -z "$P8_FILE" || ! -f "$P8_FILE" ]]; then
  echo "Error: no .p8 file found. Pass the path: ./scripts/import-secrets.sh path/to/AuthKey_XXXXXXXXXX.p8" >&2
  exit 1
fi

KEY_ID=$(basename "$P8_FILE" .p8 | sed 's/^AuthKey_//')
APPLE_PRIVATE_KEY=$(cat "$P8_FILE")

if ! grep -q "BEGIN PRIVATE KEY" <<<"$APPLE_PRIVATE_KEY"; then
  echo "Error: $P8_FILE does not look like an Apple .p8 key" >&2
  exit 1
fi

# Use the OAuth session; a stale API token in the environment would override it
unset CLOUDFLARE_API_TOKEN

cd "$(dirname "$0")/../worker"

echo "Using key $KEY_ID from $P8_FILE"
echo "Make sure APPLE_KEY_ID in worker/wrangler.toml is \"$KEY_ID\"."
echo

printf '%s\n' "$APPLE_PRIVATE_KEY" | npx wrangler secret put APPLE_PRIVATE_KEY
echo "✓ APPLE_PRIVATE_KEY"

if npx wrangler secret list 2>/dev/null | grep -q '"SESSION_SECRET"'; then
  echo "✓ SESSION_SECRET already set (left unchanged)"
else
  openssl rand -hex 32 | npx wrangler secret put SESSION_SECRET
  echo "✓ SESSION_SECRET generated"
fi

echo
echo "Done. Secrets are live in Cloudflare."
