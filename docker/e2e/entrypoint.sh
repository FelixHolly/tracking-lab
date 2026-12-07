#!/bin/sh
# Makes Node and the browsers in this container trust the certificate authority of the stack.
# Chromium and WebKit skip their HTTP cache on an untrusted certificate, which hides cache tracking.
set -eu

cp /caddy-data/caddy/pki/authorities/local/root.crt "$LOCAL_AUTHORITY"
update-ca-certificates > /dev/null 2>&1

mkdir -p "$HOME/.pki/nssdb"
certutil -d "sql:$HOME/.pki/nssdb" -N --empty-password
certutil -d "sql:$HOME/.pki/nssdb" -A -t "C,," -n "local stack" -i "$LOCAL_AUTHORITY"

exec npx playwright test --config apps/frontend-e2e "$@"
