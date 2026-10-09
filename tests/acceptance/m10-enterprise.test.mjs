import { test } from 'node:test';
// M10: enterprise configuration, all open source.
test.todo('semaphora.yaml schema validates with helpful errors');
test.todo('OIDC SSO login with role mapping (admin, sender, viewer, agent)');
test.todo('audit log is append-only and hash-chained');
test.todo('Postgres backend passes the same store tests as SQLite');
test.todo('Helm chart renders and lints with default values');
test.todo('warehouse export writes Parquet with documented schema');
