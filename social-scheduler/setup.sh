#!/usr/bin/env bash
# Creates .env with fresh random secrets. Usage: ./setup.sh [domain]
set -euo pipefail
cd "$(dirname "$0")"

if [ -e .env ]; then
  echo ".env already exists; leaving it alone so its secrets are not lost." >&2
  exit 1
fi

domain="${1:-social.brainvare.com}"
if ! [[ "$domain" =~ ^[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$ ]]; then
  echo "Give a bare domain such as social.brainvare.com (no https:// or path)." >&2
  exit 1
fi

umask 077
jwt="$(openssl rand -hex 48)"
key="$(openssl rand -base64 32)"
db="$(openssl rand -hex 24)"
tdb="$(openssl rand -hex 24)"
sed -e "s|^POSTIZ_DOMAIN=.*|POSTIZ_DOMAIN=$domain|" \
    -e "s|^JWT_SECRET=.*|JWT_SECRET=$jwt|" \
    -e "s|^ENCRYPTION_KEY=.*|ENCRYPTION_KEY=$key|" \
    -e "s|^POSTIZ_DB_PASSWORD=.*|POSTIZ_DB_PASSWORD=$db|" \
    -e "s|^TEMPORAL_DB_PASSWORD=.*|TEMPORAL_DB_PASSWORD=$tdb|" \
    .env.example > .env

echo "Created .env for https://$domain"
echo "Next: docker compose up -d, then create your account at https://$domain/auth"
