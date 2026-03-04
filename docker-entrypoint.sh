#!/bin/sh
set -e

echo "Starting LazyDev..."

# Optional: run migrations on startup (disabled by default)
if [ "$PRISMA_MIGRATE_ON_START" = "1" ] && [ -n "$DATABASE_URL" ]; then
  if command -v prisma >/dev/null 2>&1 || [ -x ./node_modules/.bin/prisma ]; then
    echo "Running database migrations..."
    npx prisma migrate deploy 2>/dev/null || echo "Migration skipped (may already be applied)"
  else
    echo "Prisma CLI not available, skipping migrations"
  fi
fi

# Execute the main command
exec "$@"
