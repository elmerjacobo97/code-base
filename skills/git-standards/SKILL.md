---
name: git-standards
description: Advise on and audit Git usage with opinionated standards from Code Base when resolving conflicts, choosing between merge and rebase, undoing changes, recovering lost work (reflog, bisect), using worktrees, configuring Git or hooks, handling leaked secrets or large repositories, or reviewing existing commits and history (resolver conflictos, deshacer cambios, recuperar commits, rebase, auditar historial, secretos filtrados). Also use when staging, committing, writing commit messages, or pushing, unless another available skill already runs the user's commit, push, or PR/MR workflow; in that case, use that one.
---

# Git Standards (Code Base)

Opinionated modern Git standards distilled from [Code Base](https://codebase.elmerjacobo.dev/git/). Reply in the same language as the user.

## First check — Inspect the repo state

Before running or suggesting a command that changes state:

- **State:** run `git status -sb` and check for uncommitted work or a merge, rebase, or bisect in progress.
- **Project workflow:** read `AGENTS.md` / `CLAUDE.md` / `CONTRIBUTING.md`. The project's branch, commit, and merge conventions win over the defaults below.
- **Workflow skills:** if another available skill runs the user's commit, push, or PR/MR workflow, let it do so and follow its commands, even where they differ from the defaults below. If there is none, apply the conventions below directly.
- **Remotes:** run `git remote -v` before pushing when there may be more than one remote.
- **Git version:** check `git --version` before relying on recent subcommands (`git config get` / `set` need 2.46+).

## Rules source

1. Read `references/index.md` (next to this file): it lists every topic with a one-line description. Then open only the `references/rules/<topic>.md` files that match the operation at hand. Do not load every topic unless the user asks for a full audit.
2. If the user explicitly asks for the latest published version or the local file is missing, fetch `https://codebase.elmerjacobo.dev/rules/git.md` (every topic in one file).

## Blocking rules (never do without explicit confirmation)

- **Uncommitted work is unrecoverable:** `git reset --hard`, `git restore <file>`, and `git clean -fd` destroy changes that `reflog` cannot bring back. Show what would be lost first (`git status`, `git clean -nd`) and offer `git stash push -u` instead. Never run `git clean -fdx` without warning that it also deletes `.env` and other ignored files.
- **Shared history is immutable:** never rebase, amend, or reset commits that already exist on a shared branch; use `git revert` (with `-m 1` for a merge commit).
- **Force push:** never use a bare `--force`. On your own branch use `--force-with-lease --force-if-includes`; never force-push `main` or release branches.
- **Secrets:** never commit `.env`, private keys, or dumps. Treat a pushed secret as compromised: rotate it first, clean the history afterwards with `git filter-repo` (never `git filter-branch`), and coordinate the rewrite with the team.
- **Never skip checks:** do not use `--no-verify` to get past a failing hook; fix the cause.
- **Recovery first:** when a commit seems lost, check `git reflog` before anything else and never run `git gc --prune=now` while diagnosing.

## Day-to-day conventions (preferred defaults)

- **Atomic commits:** one reviewable, revertible intention per commit; keep formatting, refactors, and behavior changes apart. Stage specific files (never `git add .` / `-A` blindly) and verify with `git diff --staged`.
- **Messages:** Conventional Commits (`feat`, `fix`, `refactor`, `docs`, `test`, `perf`, `chore`, `ci`; `!` or `BREAKING CHANGE:` for breaking changes). The body explains why, not which lines changed.
- **Modern commands:** `git switch` / `git restore` instead of `git checkout`; delete branches with `-d` before considering `-D`; prefer annotated tags and push the exact tag, not `--tags`.
- **Integration:** short branches and small PRs; `git fetch --prune`; `git pull --ff-only` or `--rebase` on a clean tree. Do not introduce GitFlow in an app with a single production version.
- **Conflicts:** during a rebase `ours` is the base branch and `theirs` is your commit (the opposite of a merge). Read both sides before choosing, look for leftover markers with `git diff --check`, and continue with `git rebase --continue`, not `git commit`.
- **Investigating:** `git diff main...HEAD` (three dots) for a PR's changes, `git log -S` / `-G` / `-L` for code history, `--follow` for renamed files, and `git bisect run` when a test can detect the bug (finish with `git bisect reset`).
- **Worktrees:** create them in sibling folders, remove them with `git worktree remove`, and remember that ignored files (`.env`, `node_modules/`) are not copied.
- **Setup:** sign commits with SSH; keep `pre-commit` under a few seconds and repeat critical checks in CI; use `--filter=blob:none` for development clones and `--depth=1` only in CI.

## Pragmatic scope

- Commit, push, or rewrite history only when the user asks for it.
- On a private, unpushed branch, rewriting history is fine; do not demand polished commits from exploratory work.
- Do not change the user's global Git configuration or delete branches without asking.

## Mode 1 — Running or suggesting Git commands

Apply all **Blocking rules** and **Day-to-day conventions**. Before a destructive or history-rewriting command, state what it changes, what could be lost, and how to undo it.

## Mode 2 — Reviewing or auditing

When asked to review commits, a branch, a Git workflow, hooks, or a script that calls Git:

1. Read `references/index.md`, open the topics relevant to the request, and run through their `Checklist de revisión` items.
2. Inspect the real state with read-only commands (`git log`, `git show`, `git diff`, `git config --show-origin --list`) before reporting anything.
3. Report **only concrete findings**, grouped into two tiers:
   - **Blocking** (committed secrets, rewritten shared history, bare `--force`, destructive commands without a safeguard, skipped hooks, conflict markers).
   - **Suggestion** (mixed or vague commits, legacy commands, slow hooks, stale branches, unsuitable workflow).
4. For each finding, give the commit hash or `path/to/file:line`, the violated rule, why it matters, and the minimal fix. Add the matching `Referencia:` link from the topic file when useful for learning.
5. Skip praise and irrelevant checklist items. If nothing violates the standards, state that concisely.
6. In review-only requests, report findings first without changing files or history unless asked to fix them.
