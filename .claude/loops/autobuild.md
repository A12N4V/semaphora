Run one Semaphora autobuild cycle.
1. Run `node scripts/progress.mjs --next`. If everything is implemented, stop and say so.
2. Run the saved `build-criterion` workflow with that criterion, or follow `.claude/TEAMS.md` → Build team manually.
3. Commit only if `node scripts/check.mjs` passes and qa-verifier and security-reviewer accept. The message names the criterion.
4. Push to the current feature branch. Never push to main. Never merge.
5. Report: the criterion, files changed, check summary, and the next criterion.
Stop after one criterion. If blocked twice on the same criterion, write `research/proposals/blocked-<slug>.md` and stop.
