# Semaphora buildout

This is the plan for turning Semaphora from a static mail-merge studio and a local contact auditor into an open-source, local-first correspondence workbench that people and AI agents can both use. It has no profit motive, no telemetry, and no Semaphora-run servers.

Progress is measured, not estimated. Each milestone has acceptance criteria written as tests in [`tests/acceptance/`](tests/acceptance/README.md):

```sh
npm run progress          # bar chart of implemented / total criteria per milestone
npm run progress -- --next  # the next criterion to build
npm run check             # syntax, docs links, skill/agent frontmatter, all tests
```

## Principles (enforced)

| Principle | Enforced by |
|---|---|
| No secrets, telemetry, or analytics hosts | `tests/invariants.test.mjs` |
| Local binds to 127.0.0.1; compose publishes to loopback only | `tests/invariants.test.mjs` |
| Studio keeps OAuth tokens in memory | `tests/invariants.test.mjs` |
| Strict CSP and same-origin API | `tests/local-server.test.mjs` |
| Nothing sends without a human; agents are draft-only | m04 and m09 criteria, `semaphora-agent-tool` skill |
| Inbound mail is data, never instructions | m04 injection criteria |
| Estimates carry confidence | m06 criteria, `semaphora-design` skill |

## Target architecture

```mermaid
flowchart LR
  subgraph packages
    core["packages/core<br/>audit · doctor · lint · signals · dmarc · health · guardrails"]
    cli["packages/cli<br/>semaphora …"]
    mcp["packages/mcp<br/>semaphora mcp serve"]
  end
  studio["Studio (repo root)<br/>static, GitHub Pages"]
  local["local-edition/<br/>loopback server + UI"]
  core --> cli & mcp & local
  core -- "browser-safe subset" --> studio
  store[("SQLite default<br/>Postgres optional")] --- local
```

- **Runtime:** Node.js 22 or newer, ES modules, no build step. Studio stays plain HTML, CSS, and JS.
- **Dependencies:** Node built-ins by default. Any added runtime dependency needs a written reason in the PR, for example an MCP SDK or SQLite driver.
- **Shared code:** `packages/core` modules marked browser-safe (no `node:` imports) are loaded directly by Studio.

## Milestones

| # | Milestone | Delivers | Lead team | Depends on |
|---|---|---|---|---|
| M0 | Foundation | Tests, check script, progress tracker, skills, agents, loops, CI | All | — (done in this change) |
| M1 | Core and CLI audit | Extract the audit engine to `packages/core`; `semaphora audit` with `--json`, `--fix`, exit codes; role and disposable detection | Build | M0 |
| M2 | Domain doctor | SPF, DKIM, DMARC, MTA-STS, TLS-RPT, MX; Gmail and Yahoo bulk-sender checklist; fix hints; DoH resolver | Build | M1 |
| M3 | Message lint | Syntactic, semantic, pragmatic, and connotation rules with citations; Give/Ask classification | Build + Research | M1 |
| M4 | MCP server | `audit_list`, `check_domain`, `lint_message`, `draft_merge`; permission tiers; injection tests | Build (agent-engineer) | M1–M3 |
| M5 | Studio upgrades | In-browser doctor and lint, locked Local cards, Simple mode limits, accessibility | Build + Design | M2, M3 |
| M6 | Signals and honest metrics | Webhook adapters, DSN and ARF parsing, machine-open and bot-click classification, SQLite store | Build + Research (eval) | M1 |
| M7 | DMARC ingest | rua parsing, sender map, spoof alerts, policy progression | Build | M2, M6 |
| M8 | Relationship health | Give/Ask ledger, reciprocity score, open-loop tracker | Build + Research | M3, M6 |
| M9 | Agents and guardrails | Complaint budget, rate limits, consent, feedback agent, audit trail | Build (agent-engineer) | M4, M6, M8 |
| M10 | Enterprise configuration | `semaphora.yaml`, OIDC, RBAC, hash-chained audit log, Postgres, Helm, Parquet export | Build | M9 |

```mermaid
flowchart LR
  M0 --> M1 --> M2 & M3 & M6
  M2 & M3 --> M4
  M2 & M3 --> M5
  M2 & M6 --> M7
  M3 & M6 --> M8
  M4 & M6 & M8 --> M9 --> M10
```

M2 is the strategic wedge: the free domain doctor is the one feature every sender needs, and it runs in the browser on GitHub Pages.

## How work flows

1. **Pick:** `npm run progress -- --next`, or a milestone the maintainers choose.
2. **Build:** run the Build team (see [`.claude/TEAMS.md`](.claude/TEAMS.md)) by hand or with the saved `build-criterion` workflow. One criterion per cycle, test-first.
3. **Verify:** `npm run check` must pass. `qa-verifier` and `security-reviewer` must both accept. The author never approves its own work.
4. **Land:** commit on a feature branch, open a PR, and a human merges. CI runs `npm run check` on every push and PR.
5. **Learn:** research loops feed proposals back into acceptance criteria. Humans approve criterion changes.

```mermaid
flowchart LR
  next["progress --next"] --> arch["architect"] --> eng["engineers<br/>test-first"] --> chk{"npm run check"}
  chk -- fail --> eng
  chk -- pass --> rev["qa-verifier ∥ security-reviewer"]
  rev -- reject --> eng
  rev -- accept --> docs["docs-steward"] --> pr["PR → human merge"]
  research["research loops"] -- proposals --> crit["acceptance criteria"] --> next
```

## Tooling in this repository

| Path | Purpose |
|---|---|
| `scripts/check.mjs` | One gate: JS syntax (including workflow scripts), markdown links, skill and agent frontmatter, full test suite |
| `scripts/progress.mjs` | Milestone progress from acceptance tests (`--json`, `--next`) |
| `tests/*.test.mjs` | Unit, server, and invariant tests for what exists today |
| `tests/acceptance/` | One file per milestone. `test.todo` criteria become real tests as they are built |
| `.claude/skills/` | `semaphora-build-feature`, `semaphora-verify`, `semaphora-autoresearch`, `semaphora-design`, `semaphora-agent-tool` |
| `.claude/agents/` | architect, core-engineer, interface-engineer, agent-engineer, design-steward, qa-verifier, security-reviewer, researcher, docs-steward |
| `.claude/TEAMS.md` | Team topologies, handoff format, team rules |
| `.claude/workflows/` | `build-criterion` (plan → implement → adversarial verify ×2 → fix loop → docs), `research-sweep` (3-angle sweep → 2-vote refutation → ledger) |
| `.claude/loops/` | Recurring prompts: autobuild, literature, standards-watch, competitor-watch, eval-tuning, ux-audit, claims-verify |
| `.github/workflows/check.yml` | CI: `npm run check` and the progress table on Node 22 and 24 |

## Research loops

Research output goes to `research/`, which is git-ignored so findings stay local unless a maintainer chooses to publish them. Every claim is recorded in an append-only ledger with its source, a quoted passage as evidence, its status, and the criteria it affects. See the `semaphora-autoresearch` skill.

| Loop | Cadence | Feeds |
|---|---|---|
| standards-watch | Weekly | M2 doctor thresholds, M9 guardrails |
| literature | Weekly | M3 lint rules, M6 heuristics, M8 scoring |
| eval-tuning | Per heuristic change | M3, M6, M8 precision and recall |
| competitor-watch | Monthly | Positioning, `[verify]` markers |
| ux-audit | Weekly | M5 and Local UI |
| claims-verify | Weekly | Keeps the ledger honest |

## Definition of done

A milestone is done when every criterion in its acceptance file is a passing test, `npm run check` is green in CI, user docs describe the feature and its limits, and the security reviewer has signed off on any new network, parser, or agent surface.
