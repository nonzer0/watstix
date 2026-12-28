#!/bin/sh
# Claude Code PostToolUse hook (Bash): after a command that mutates beads,
# push to Linear in the background so Linear tracks beads without anyone
# remembering to sync.
#
# - Reads the hook payload on stdin; does nothing unless the command runs a
#   mutating `bd` subcommand.
# - Never blocks the agent: the sync runs detached, and the hook always exits 0.
# - Coalesces bursts: if a sync is already running, it sets a "pending" flag and
#   the running sync loops once more when it finishes.
# - State and log live in the git dir (per clone, never committed):
#   .git/linear-sync/{lock,pending,log}
set -u
cd "$(dirname "$0")/.." || exit 0

cmd=$(jq -r '.tool_input.command // empty' 2>/dev/null) || exit 0
echo "$cmd" | grep -Eq '(^|[^[:alnum:]_-])bd[[:space:]]+(create|q|update|close|reopen|dep|delete|supersede|defer|undefer|label|link|promote)([[:space:]]|$)' || exit 0

state="$(git rev-parse --git-common-dir 2>/dev/null)/linear-sync" || exit 0
mkdir -p "$state"
touch "$state/pending"

# Another sync holds the lock: it will see `pending` and run again.
mkdir "$state/lock" 2>/dev/null || exit 0

nohup sh -c '
  state="$1"
  trap "rmdir \"$state/lock\"" EXIT
  sleep 3   # let a burst of bd commands land first
  while [ -e "$state/pending" ]; do
    rm -f "$state/pending"
    echo "=== $(date -u +%Y-%m-%dT%H:%M:%SZ) linear sync" >>"$state/log"
    scripts/linear-sync.sh >>"$state/log" 2>&1 || echo "!!! linear sync FAILED (exit $?)" >>"$state/log"
  done
' sh "$state" </dev/null >/dev/null 2>&1 &

exit 0
