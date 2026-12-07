#!/bin/sh
# Makes the browsers on this machine trust the certificate authority of the local stack.
# Chromium and Safari skip their HTTP cache on an untrusted certificate, which hides cache tracking.
set -eu

cd "$(dirname "$0")/../.."
certificate="$(mktemp)"
trap 'rm -f "$certificate"' EXIT

docker compose exec -T caddy cat /data/caddy/pki/authorities/local/root.crt > "$certificate"

case "$(uname -s)" in
  Darwin)
    security add-trusted-cert -r trustRoot -k "$HOME/Library/Keychains/login.keychain-db" "$certificate"
    ;;
  Linux)
    sudo cp "$certificate" /usr/local/share/ca-certificates/tracking-lab-local.crt
    sudo update-ca-certificates
    mkdir -p "$HOME/.pki/nssdb"
    [ -f "$HOME/.pki/nssdb/cert9.db" ] || certutil -d "sql:$HOME/.pki/nssdb" -N --empty-password
    certutil -d "sql:$HOME/.pki/nssdb" -A -t "C,," -n "tracking-lab local" -i "$certificate"
    ;;
  *)
    echo "Add the certificate to your trust store by hand: $(cat "$certificate")" >&2
    exit 1
    ;;
esac

echo "The local certificate authority is trusted."
