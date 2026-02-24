#!/bin/sh
set -e

echo "🚀 Starting LazyDev..."

# Run database migrations if DATABASE_URL is set
if [ -n "$DATABASE_URL" ]; then
  echo "📦 Running database migrations..."
  npx prisma migrate deploy 2>/dev/null || echo "⚠️  Migration skipped (may already be applied)"
fi

# Execute the main command
exec "$@"
