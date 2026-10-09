import { test } from 'node:test';
// M9: agent workflows plus guardrails.
test.todo('complaint budget blocks sends when projected rate exceeds 0.3%');
test.todo('rate limiter enforces per-provider and per-domain caps');
test.todo('consent check blocks contacts without a recorded basis in bulk mode');
test.todo('agent role is draft-only by default; elevation is logged and time-boxed');
test.todo('feedback agent produces a weekly proposal with cited signals, no side effects');
test.todo('every agent action is in the audit trail with the approving human');
