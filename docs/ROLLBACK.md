# ROLLBACK.md — Safe undo recipes

**Golden rule:** commit before every AI task (`git commit -am "checkpoint: before T-xx"`). Then any of these is a 10-second fix.

**Last known good (production):** `________` (fill after each successful deploy)

## 1. The AI's changes are bad and **not committed** yet

```bash
git status                       # see what changed
git diff --stat                  # how much
git restore <file>               # undo one file
git restore .                    # undo ALL tracked changes (careful)
git clean -nd                    # PREVIEW untracked files it created
git clean -fd                    # delete them (only after preview!)
```

## 2. Undo just one file to the last commit (or an older one)

```bash
git restore --source=HEAD <path>
git restore --source=<commit> <path>     # e.g. a hero-canvas.tsx that worked yesterday
git log --oneline -- <path>              # find that commit
```

## 3. The bad change **is committed** but not pushed

```bash
git reset --soft HEAD~1    # undo commit, keep changes staged (to fix and recommit)
git reset --hard HEAD~1    # undo commit AND changes (destructive)
```

## 4. The bad change is **pushed / shared** — never rewrite history

```bash
git revert <commit>                 # creates an inverse commit
git revert <oldest>^..<newest>      # revert a range
git push
```

## 5. A full-file refactor went sideways mid-session

```bash
git stash push -m "failed refactor T-xx"   # park it, don't lose it
# working tree is back to last commit
git stash list
git stash show -p stash@{0}                # inspect later
git stash drop stash@{0}                   # when sure it's useless
```

## 6. Try something risky in isolation

```bash
git switch -c try/hero-webgl       # experiment branch
# ...if it's bad:
git switch main && git branch -D try/hero-webgl
```

## 7. Lost a commit after a reset

```bash
git reflog                          # find the hash
git switch -c rescue <hash>
```

## 8. Production is broken

1. **Vercel dashboard → Deployments → previous good deployment → "Promote to Production"** (instant, no rebuild).
2. Then fix on a branch and redeploy normally.
3. If only the chatbot is the problem: set `CHAT_ENABLED=false` in Vercel env → redeploy (UI falls back to FAQ).

## 9. A bad dependency got installed

```bash
git restore package.json pnpm-lock.yaml
pnpm install --frozen-lockfile
```
