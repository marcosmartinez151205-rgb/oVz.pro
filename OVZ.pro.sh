#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")"

ELECTRON_CLI="node_modules/electron/cli.js"

if ! command -v node >/dev/null; then
  echo "No se encontro Node.js instalado." >&2
  exit 1
fi

[[ -f "$ELECTRON_CLI" ]] || npm install

exec node "$ELECTRON_CLI" . "$@"
