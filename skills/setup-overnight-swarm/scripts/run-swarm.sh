#!/usr/bin/env bash
# Runs one overnight burn-bugs phase. cron calls this; setup-overnight-swarm copies it to <repo>/.claude/swarm/.
#   run-swarm.sh <repo> <prompt-file> <job-name> [wait-minutes]
# One run per repository at a time: a phase that starts while the previous one is still working waits for it.
set -u
REPO=$1 PROMPT_FILE=$2 JOB=$3 WAIT_MIN=${4:-240}
LOG_DIR="$REPO/.claude/swarm/logs"
mkdir -p "$LOG_DIR"
LOG_FILE="$LOG_DIR/$(date +%Y-%m-%d_%H-%M)_$JOB.log"
log() { echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] $*" >> "$LOG_FILE"; }

CLAUDE=$(command -v claude || true)
[ -z "$CLAUDE" ] && [ -x "$HOME/.local/bin/claude" ] && CLAUDE="$HOME/.local/bin/claude"
[ -z "$CLAUDE" ] && { log "ERROR: claude CLI not found"; exit 1; }
[ -f "$PROMPT_FILE" ] || { log "ERROR: prompt file not found: $PROMPT_FILE"; exit 1; }

LOCK="$LOG_DIR/.lock"
waited=0
until mkdir "$LOCK" 2>/dev/null; do
  pid=$(cat "$LOCK/pid" 2>/dev/null || true)
  if [ -n "$pid" ] && ! kill -0 "$pid" 2>/dev/null; then rm -rf "$LOCK"; continue; fi
  if [ "$waited" -ge "$WAIT_MIN" ]; then log "SKIPPED: another swarm phase in this repository was still running after $WAIT_MIN minutes."; exit 1; fi
  sleep 60; waited=$((waited + 1))
done
echo $$ > "$LOCK/pid"
trap 'rm -rf "$LOCK"' EXIT

log "START $JOB with $CLAUDE"
cd "$REPO" || { log "ERROR: cannot cd to $REPO"; exit 1; }
"$CLAUDE" -p --dangerously-skip-permissions --output-format text < "$PROMPT_FILE" >> "$LOG_FILE" 2>&1
code=$?
log "END $JOB ExitCode=$code"
exit "$code"
