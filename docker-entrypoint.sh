#!/bin/sh
set -e
if [ -z "$DATABASE_URL" ]; then
  echo "ERROR: DATABASE_URL is not set"
  exit 1
fi
node ./node_modules/prisma/build/index.js migrate deploy
node prisma/seed.cjs
exec node server.js
