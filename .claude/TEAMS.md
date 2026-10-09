# Agent teams

Semaphora is built by small, role-specific agent teams. Definitions are in `.claude/agents/`, procedures in `.claude/skills/`, repeatable runs in `.claude/workflows/`, and recurring prompts in `.claude/loops/`.

## Teams

| Team | Members (in order) | Trigger | Output |
|---|---|---|---|
| **Build** | architect → core-engineer → interface-engineer and/or agent-engineer → qa-verifier ∥ security-reviewer → docs-steward | Next acceptance criterion (`npm run progress -- --next`) | One commit per criterion, check green |
| **Design review** | design-steward → interface-engineer (fixes) → qa-verifier | Any UI, CLI-output, or copy change; weekly UX loop | Findings, then fixes |
| **Research** | researcher ×3 (papers, standards, practitioners) → researcher (refute) → researcher (report) | Loops in `.claude/loops/` | `research/` ledger, report, proposals |
| **Release** | qa-verifier → security-reviewer → docs-steward | Milestone complete | Changelog, updated docs, tag proposal |

`∥` means the agents run in parallel. Arrows are handoffs.

## Handoff format
Every agent ends its turn with this block so the next agent starts with full context:

```yaml
handoff:
  role: core-engineer
  criterion: "m02-domain-doctor: spf: parses record, counts DNS lookups, fails above 10"
  status: done | blocked | partial
  changed_files: [packages/core/src/doctor/spf.mjs, tests/acceptance/m02-domain-doctor.test.mjs]
  checks: "node scripts/check.mjs → All checks passed (tests 98, pass 19, todo 79)"
  decisions: ["SPF include depth limited to 10 per RFC 7208 §4.6.4"]
  open_questions: []
  next: interface-engineer   # or qa-verifier, or none
```

## Rules for every team
1. **One criterion per cycle.** Small, verifiable steps.
2. **Tests first.** A todo becomes a failing test before code is written.
3. **Independent verification.** The agent that wrote the code never approves it. qa-verifier defaults to reject when unsure.
4. **No silent scope.** Anything found out of scope becomes a proposal, not a change.
5. **Research never edits product code.** It writes proposals that the Build team picks up.
6. **Humans merge.** Agents open PRs and propose. A person approves merges and any change to principles or acceptance criteria.

## Running a team
- **Interactive:** "Use the architect agent to plan m02-domain-doctor", then the engineer agents, and so on.
- **Workflow:** run the saved `build-criterion` or `research-sweep` workflow (see `.claude/workflows/`).
- **Scheduled:** use a loop prompt from `.claude/loops/` with `/loop` or a Routine.
