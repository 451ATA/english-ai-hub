#!/bin/bash
# English AI Hub: double-click on macOS, or run ./start.command on Linux.
cd "$(dirname "$0")" || exit 1

VERSION=v26.15.1
new_enough() { "$1" -e 'process.exit(+process.versions.node.split(".")[0]>=22?0:1)' >/dev/null 2>&1; }

if new_enough node; then NODE=node
elif new_enough .runtime/bin/node; then NODE=.runtime/bin/node
else
  case "$(uname -s)-$(uname -m)" in
    Darwin-arm64)  NAME=darwin-arm64; SUM=61736b6519adcc3142aba5a7cffe0763cd750f96b58a27ea4c95f109d9fe6515 ;;
    Darwin-x86_64) NAME=darwin-x64;   SUM=e03baed9ebdf74d98987bff133984d3546458ace517fe6669c6e995ff0c61a32 ;;
    Linux-aarch64) NAME=linux-arm64;  SUM=445cbe20f8dd106dabd470c81bcb0f7758684dac81dc2b68dffcb8af6de927b5 ;;
    Linux-x86_64)  NAME=linux-x64;    SUM=1866b4e5a0116e006cdffd40c32980429760613406df18fa5e8900efd0a662cd ;;
    *) echo "Get Node.js from https://nodejs.org and start this file again."; exit 1 ;;
  esac
  echo "Downloading Node.js $VERSION from nodejs.org, the site needs it…"
  rm -rf .runtime .runtime-download && mkdir -p .runtime-download .runtime || exit 1
  FILE=.runtime-download/node.tar.gz
  curl -fL --progress-bar "https://nodejs.org/dist/$VERSION/node-$VERSION-$NAME.tar.gz" -o "$FILE" || exit 1
  if command -v shasum >/dev/null; then GOT=$(shasum -a 256 "$FILE" | cut -d' ' -f1); else GOT=$(sha256sum "$FILE" | cut -d' ' -f1); fi
  [ "$GOT" = "$SUM" ] || { echo "The Node.js file came damaged. Start again."; rm -rf .runtime .runtime-download; exit 1; }
  tar -xzf "$FILE" -C .runtime --strip-components=1 && rm -rf .runtime-download
  NODE=.runtime/bin/node
fi

exec "$NODE" scripts/launch.mjs "$@"
