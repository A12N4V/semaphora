Run the Semaphora eval-tuning loop.
1. Pick one heuristic family: message lint, machine-open detection, bot-click detection, list-audit role or disposable detection, or the reciprocity score.
2. Build or extend a labeled fixture set in `tests/fixtures/eval/<family>/`. Use only public, licensed, or synthetic data, such as the SpamAssassin public corpus for lint, with the license noted. Never use real personal mail.
3. Write or run `scripts/eval-<family>.mjs` to compute precision, recall, and false-positive examples.
4. Compare with the last report in `research/reports/`. Propose rule changes only if they improve F1 without raising false positives on legitimate personal mail.
5. If a change is accepted, add a regression test with the exact examples.
