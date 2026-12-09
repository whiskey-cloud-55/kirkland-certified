#!/usr/bin/env bash
# Show open "Suggest an edit" submissions from the live database.
# Usage: ./scripts/list-suggestions.sh            list open suggestions
#        ./scripts/list-suggestions.sh done 12    mark suggestion 12 as handled
set -euo pipefail
cd "$(dirname "$0")/../worker"
unset CLOUDFLARE_API_TOKEN

if [ "${1:-}" = "done" ] && [ -n "${2:-}" ]; then
  id="${2//[^0-9]/}"
  npx wrangler d1 execute kirkland-certified --remote \
    --command "UPDATE suggestions SET status = 'done' WHERE id = $id"
  exit 0
fi

npx wrangler d1 execute kirkland-certified --remote \
  --command "SELECT id, location_id AS loc, location_name AS name, kind, message, datetime(created_at, 'unixepoch') AS sent FROM suggestions WHERE status = 'open' ORDER BY created_at"
