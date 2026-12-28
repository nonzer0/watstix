#!/bin/sh
# Push beads to Linear, then fill in what bd's push doesn't (project, parents,
# blocks/related relations — see linear-links.py). Idempotent; safe to re-run.
#
#   scripts/linear-sync.sh            # push
#   scripts/linear-sync.sh --dry-run  # preview both steps
#
# Reads LINEAR_API_KEY from the environment, else from .env.
set -eu
cd "$(dirname "$0")/.."

if [ -z "${LINEAR_API_KEY:-}" ] && [ -f .env ]; then
  LINEAR_API_KEY=$(sed -n 's/^LINEAR_API_KEY=//p' .env | tr -d "\"'")
  export LINEAR_API_KEY
fi
if [ -z "${LINEAR_API_KEY:-}" ]; then
  echo "linear-sync: LINEAR_API_KEY not set (env or .env)" >&2
  exit 1
fi

bd linear sync --push "$@"
uv run scripts/linear-links.py "$@"
