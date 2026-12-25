# burn-bugs

Spend spare quota on real bug fixes. One run finds up to six reproducible
bugs, fixes them in two waves of up to three parallel workers, checks every fix
with an adversarial verifier, and merges the ones that pass into your default
branch. Everything stays on your machine: it never runs `git push`.

Use it when your usage is about to reset and you have quota left, or let
[setup-overnight-swarm](../setup-overnight-swarm/README.md) run it every night.

## Before you start

- A git repository with a test command, such as `npm test`, `pytest`,
  `cargo test` or `go test ./...`.
- A clean working tree. The run stops if you have uncommitted changes, so it
  can never overwrite your work.
- The verifier agent, copied once:

  ```
  cp ~/.claude/skills/burn-bugs/agents/bug-verifier.md ~/.claude/agents/
  ```

- Recommended: [pstack](https://github.com/michael-denyer/pstack-claude). In
  Claude Code:

  ```
  /plugin marketplace add michael-denyer/pstack-claude
  /plugin install pstack@pstack-claude
  ```

  Without pstack or the verifier, the run still works by following the same
  rules inline, and tells you what is missing at the end.

## How to use it

Open Claude Code in the repository and type one of these. Claude never starts
this skill on its own.

| Command | Does |
|---|---|
| `/burn-bugs` | One full pass: up to six bugs in two waves |
| `/burn-bugs deep` | The same, plus a full `thermos` security and quality review of every fix |
| `/burn-bugs loop` | Keeps going, pass after pass, until no bugs are left or usage runs out |
| `/burn-bugs phase 3` | Only one phase (1-5). The overnight schedule uses this |

It runs straight through without asking you anything.

## What happens

| Phase | Does |
|---|---|
| Pre-flight | Reads `CLAUDE.md` and `AGENTS.md`, checks the tree is clean, checks out the default branch, notes earlier `fix/*` branches |
| 1. Hunt | Subagents search the code for real, reproducible bugs and add them to `bugs-todo.md` until six are open |
| 2. Fix wave 1 | Up to three workers, one per lane (non-overlapping folders), each in its own worktree and `fix/bug-XXX-*` branch. Each writes a failing regression test first, then the fix |
| 3. Merge wave 1 | `bug-verifier` checks each branch. Approved ones are merged and tested; red tests roll back at once |
| 4. Fix wave 2 | The same as wave 1, on the updated branch |
| 5. Merge wave 2 | The same as wave 1 |

Each bug prints one line as it finishes, such as
`[BUG-007] MERGED` or `ROLLED BACK`, with the reason.

## What you get

- Local commits on your default branch: one merge per fixed bug, plus
  `bugs-todo.md` with fixed bugs marked `[x]`.
- `fix/*` branches kept for anything rejected, rolled back or in conflict, for
  you to look at.
- A final table of bug, lane, wave, status, branch and tests, plus a decision
  log in your temp folder (`%TEMP%\burn-bugs\<repo>\decisions.tsv`).

Review before you push:

```
git log --oneline -n 20
git branch --no-merged
```

## Safety rules

- Never pushes, and never touches `.env*`, credentials or `data/`.
- Each worker edits only its own lane plus its test.
- A merge that turns the tests red is undone at once.
- Temp files and worktrees live in your OS temp folder, never in the repo.
- If the usage limit cuts a run short, finished bugs are already committed,
  and the next run carries on where it stopped.
