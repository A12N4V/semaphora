# Loops

Recurring prompts that move Semaphora forward. Run one with `/loop <interval> <prompt file contents>`, or schedule it as a Routine. Research loops write to the git-ignored `research/` folder. Build loops commit on a feature branch and never merge.

| Loop | Cadence | Team | What it moves |
|---|---|---|---|
| [autobuild](autobuild.md) | On demand or nightly | Build | Next acceptance criterion → code |
| [literature](literature.md) | Weekly | Research | New papers that support or change the model |
| [standards-watch](standards-watch.md) | Weekly | Research | RFCs, IETF drafts, provider sender rules |
| [competitor-watch](competitor-watch.md) | Monthly | Research | Incumbent pricing and features, `[verify]` markers |
| [eval-tuning](eval-tuning.md) | Per heuristic change | Research + Build | Precision and recall of lint, honest-metrics, and audit rules |
| [ux-audit](ux-audit.md) | Weekly | Design review | Screenshots, accessibility, Simple-mode limits |
| [claims-verify](claims-verify.md) | Weekly | Research | Re-check stale or unverified ledger claims |
