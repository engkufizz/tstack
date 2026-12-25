#!/usr/bin/env bash
# Installs, removes or lists the five nightly burn-bugs cron entries for one repository (macOS and Linux).
#   schedule.sh status
#   schedule.sh install <repo> [--slug x] [--start 23:30] [--deep] [--dry-run]
#   schedule.sh remove  <repo> [--slug x] [--dry-run]
# The entries sit between "# BEGIN claude-swarm:<slug>" and "# END claude-swarm:<slug>"; other cron lines are kept.
# Each prompt tells claude to read burn-bugs' SKILL.md and run one phase, so the skill stays the only copy of the rules.
set -eu
ACTION=${1:-status}
[ "$ACTION" = status ] && { crontab -l 2>/dev/null | sed -n '/^# BEGIN claude-swarm:/,/^# END claude-swarm:/p'; exit 0; }
REPO=$(cd "${2:?repo path}" && pwd); shift 2
SLUG= START=23:30 DEEP= DRY=
while [ $# -gt 0 ]; do
  case $1 in
    --slug) SLUG=$2; shift ;;
    --start) START=$2; shift ;;
    --deep) DEEP=' deep' ;;
    --dry-run) DRY=1 ;;
    *) echo "unknown option $1" >&2; exit 2 ;;
  esac
  shift
done
[ -n "$SLUG" ] || SLUG=$(basename "$REPO" | sed 's/[^A-Za-z0-9-]\{1,\}/-/g; s/^-//; s/-$//')
BEGIN="# BEGIN claude-swarm:$SLUG" END="# END claude-swarm:$SLUG"
without_block() { crontab -l 2>/dev/null | awk -v b="$BEGIN" -v e="$END" '$0==b{skip=1;next} $0==e{skip=0;next} !skip'; }

if [ "$ACTION" = remove ]; then
  [ -n "$DRY" ] && { echo "Would remove the $SLUG block:"; crontab -l 2>/dev/null | sed -n "\|^$BEGIN\$|,\|^$END\$|p"; exit 0; }
  kept=$(without_block)
  printf '%s\n' "$kept" | sed '/^$/d' | crontab -
  echo "Removed the cron block for $SLUG."
  exit 0
fi
[ "$ACTION" = install ] || { echo "action must be install, remove or status" >&2; exit 2; }

HERE=$(cd "$(dirname "$0")" && pwd)
BURN="$(cd "$HERE/../.." && pwd)/burn-bugs/SKILL.md"
[ -f "$BURN" ] || { echo "burn-bugs is not installed beside this skill: $BURN" >&2; exit 1; }
case $START in [0-2][0-9]:[0-5][0-9]) ;; *) echo "start must be HH:MM" >&2; exit 2 ;; esac
base=$((10#${START%%:*} * 60 + 10#${START##*:}))
SWARM="$REPO/.claude/swarm"
RUNNER="$SWARM/run-swarm.sh"

block="$BEGIN"$'\n'
for job in "1 0 Hunter" "2 30 Swarm-Wave1" "3 180 Merger-Wave1" "4 210 Swarm-Wave2" "5 390 Merger-Wave2"; do
  set -- $job
  phase=$1 t=$(((base + $2) % 1440)) name="0$1-$3"
  file="$SWARM/prompts/0$phase-$(echo "$3" | tr 'A-Z' 'a-z').txt"
  printf -v hhmm '%02d:%02d' $((t / 60)) $((t % 60))
  block+="$((t % 60)) $((t / 60)) * * * PATH='$PATH' '$RUNNER' '$REPO' '$file' '$name'"$'\n'
  echo "$name  $hhmm  $file"
  [ -n "$DRY" ] && continue
  mkdir -p "$SWARM/prompts" "$SWARM/logs"
  cat > "$file" <<EOF
Read $BURN in full and run it with the arguments: phase $phase$DEEP

This is an unattended overnight run in $REPO, started by cron as $SLUG $name. Nobody can answer questions: never ask or wait; log the problem, skip that item and report it. Never run git push.
EOF
done
block+="$END"

if [ -n "$DRY" ]; then echo "Dry run: nothing written. The cron block would be:"; echo "$block"; exit 0; fi
cp "$HERE/run-swarm.sh" "$RUNNER"
chmod +x "$RUNNER"
kept=$(without_block)
{ [ -n "$kept" ] && echo "$kept"; echo "$block"; } | crontab -
crontab -l | sed -n "\|^$BEGIN\$|,\|^$END\$|p"
