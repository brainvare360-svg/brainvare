#!/usr/bin/env bash
# Saves the databases, uploaded media and .env to backups/<timestamp>/.
# The result contains secrets: copy it off this server, somewhere private.
set -euo pipefail
cd "$(dirname "$0")"
umask 077

final="backups/$(date -u +%Y%m%d-%H%M%S)"
dir="$final.partial"
mkdir -p "$dir"
docker compose exec -T postiz-postgres pg_dump -U postiz -Fc postiz > "$dir/postiz.dump"
docker compose exec -T temporal-postgres pg_dumpall -U temporal > "$dir/temporal.sql"
# Read the media volume through a throwaway container, so this works even if Postiz is down.
docker run --rm -v brainvare-social_postiz-uploads:/uploads:ro postgres:17-alpine \
  tar -C /uploads -czf - . > "$dir/uploads.tar.gz"
cp .env "$dir/env"
mv "$dir" "$final"
echo "Backup saved to $final"
