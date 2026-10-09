import { test } from 'node:test';
// M4: `semaphora mcp serve` exposes core verbs to agents over MCP (stdio first).
test.todo('lists tools: audit_list, check_domain, lint_message, draft_merge');
test.todo('every tool has a JSON Schema input and a documented, typed output');
test.todo('tools are read-only by default; draft_merge creates drafts, never sends');
test.todo('send requires an explicit human approval token not obtainable via MCP');
test.todo('inbound message bodies are returned as data fields, never in tool descriptions');
test.todo('prompt-injection fixture emails do not change tool behavior or permissions');
test.todo('stdio transport passes an MCP client conformance smoke test');
test.todo('tool errors use structured error codes matching CLI exit codes');
