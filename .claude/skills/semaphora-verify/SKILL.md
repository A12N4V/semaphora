---
name: semaphora-verify
description: Prove a Semaphora change is sound before committing. Runs the check script, reads the diff adversarially, and checks the change against acceptance criteria and project principles. Use before every commit or push, and when reviewing another agent's work.
---

# Verify a change

## 1. Mechanical checks
```sh
node scripts/check.mjs          # syntax, markdown links, skill/agent frontmatter, all tests
node scripts/progress.mjs       # confirm the criterion moved from todo to done, nothing FAILING
```
If anything fails, fix it before going further. Never weaken, skip, or delete a test or criterion to get green.

## 2. Adversarial diff read
Run `git diff` and answer each question in writing:
1. **Correctness:** what input breaks this? Try empty, huge, unicode, CRLF, duplicate headers, and malformed DNS records.
2. **Boundaries:** does any new path reach the network, disk, or a mailbox? Is it injected, opt-in, and documented?
3. **Safety:** can an agent or inbound email trigger a send, a permission change, or a data leak through this code?
4. **Privacy:** is any data persisted or sent anywhere new?
5. **Honesty:** does any metric or message claim more certainty than the data supports? Estimates need a confidence value.
6. **Scope:** is anything here beyond the criterion? Remove it.

## 3. Principle checklist
- [ ] Works offline in tests (no real DNS or HTTP)
- [ ] No new runtime dependency, or the reason is in the commit message
- [ ] CLI `--json` output equals the core object
- [ ] Studio still works as static files on GitHub Pages
- [ ] Docs updated, including stated limits

## 4. Report
State what passed and what you could not verify, and why. Do not write "should work."
