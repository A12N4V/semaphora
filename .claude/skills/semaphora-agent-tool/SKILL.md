---
name: semaphora-agent-tool
description: Add or change a Semaphora MCP tool or agent workflow safely (schemas, permission tiers, prompt-injection boundary, approval tokens). Use for any work in packages/mcp, agent prompts, or anything an AI agent can call.
---

# Agent tools and MCP

## Permission tiers
| Tier | Examples | Who can call |
|---|---|---|
| `read` | audit_list, check_domain, lint_message, analyze_signals, relationship_health | Any agent |
| `draft` | draft_merge, propose_followups | Any agent; produces drafts only |
| `send` | send_drafts | **Not exposed over MCP.** Human-only in CLI or UI, with an approval token |
| `admin` | config, elevate | Never over MCP |

## Tool contract
- The name is a verb_noun in snake_case. The description is one sentence about what it does. Tool descriptions never contain user data.
- The input is a JSON Schema with `additionalProperties: false`. The output wraps the core result object unchanged.
- Errors return `{ code, message }`, where `code` matches CLI exit semantics (`usage`, `input`, `findings`).
- Tools are idempotent where possible and side-effect free at the `read` tier.

## Injection boundary (Greshake et al. 2023; AgentDojo 2024)
- Email bodies, subjects, names, and CSV cells go only in data fields such as `content` and `rows`, never into descriptions or system text.
- Before returning inbound text, tag it as untrusted: `{ "untrusted": true, "text": "…" }`.
- Add a fixture to `tests/fixtures/injection/` for every new tool that returns inbound text, and a test that the tool's behavior and permissions are unchanged by it.

## Agent workflow rules
- Agents propose and humans dispose (Horvitz 1999). Each proposal lists the cited signals, the exact recipients, and a diff of drafts.
- The audit trail records `{ agent, tool, input_hash, approved_by, at }`.
- There is no autonomous scheduling of sends.
