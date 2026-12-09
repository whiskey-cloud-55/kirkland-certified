#!/usr/bin/env bash
# Imports Worker secrets into Cloudflare from terraform.tfvars.
# Run once after first deploy, or any time the secrets change.
# Usage: ./scripts/import-secrets.sh [path/to/AuthKey_XXXXXXXXXX.p8]
# With a .p8 path, the private key is read from that file instead of terraform.tfvars.

set -euo pipefail

TFVARS="$(dirname "$0")/../terraform/terraform.tfvars"

if [[ ! -f "$TFVARS" ]]; then
  echo "Error: terraform/terraform.tfvars not found" >&2
  exit 1
fi

# Extract values from tfvars
extract() {
  grep -E "^$1[[:space:]]*=" "$TFVARS" | sed 's/^[^=]*=[[:space:]]*"\([^"]*\)".*/\1/'
}

# Multi-line heredoc value (apple_private_key)
P8_FILE="${1:-}"
if [[ -n "$P8_FILE" ]]; then
  [[ -f "$P8_FILE" ]] || { echo "Error: $P8_FILE not found" >&2; exit 1; }
  APPLE_PRIVATE_KEY=$(cat "$P8_FILE")
else
APPLE_PRIVATE_KEY=$(awk '/^apple_private_key[ \t]*=/{found=1; next} found && /^EOT/{exit} found{print}' "$TFVARS")
fi
SESSION_SECRET=$(extract session_secret)

if [[ "${#APPLE_PRIVATE_KEY}" -lt 100 || "${#SESSION_SECRET}" -ne 64 ]]; then
  echo "Error: failed to parse secrets from tfvars (key len ${#APPLE_PRIVATE_KEY}, session len ${#SESSION_SECRET})" >&2
  exit 1
fi

# Use OAuth session (wrangler login); unset any stale API token that would override it
unset CLOUDFLARE_API_TOKEN

echo "Importing secrets into Cloudflare Worker 'kirkland-certified'..."
echo

cd "$(dirname "$0")/../worker"

echo "$APPLE_PRIVATE_KEY" | npx wrangler secret put APPLE_PRIVATE_KEY
echo "✓ APPLE_PRIVATE_KEY"

echo "$SESSION_SECRET" | npx wrangler secret put SESSION_SECRET
echo "✓ SESSION_SECRET"

echo
echo "Done. Secrets are now live in Cloudflare."
