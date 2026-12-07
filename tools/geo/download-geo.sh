#!/bin/sh
# Fetches this month's free DB-IP databases (CC BY 4.0, https://db-ip.com) for the location lookup.
set -eu

target="$(cd "$(dirname "$0")/../.." && pwd)/apps/backend/data"
month="$(date -u +%Y-%m)"

mkdir -p "$target"
for name in city asn; do
  file="$target/dbip-$name-lite.mmdb"
  curl -fsSL "https://download.db-ip.com/free/dbip-$name-lite-$month.mmdb.gz" | gunzip > "$file.part"
  mv "$file.part" "$file"
  echo "wrote $file"
done
