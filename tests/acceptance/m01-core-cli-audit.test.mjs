import { test } from 'node:test';
// M1: packages/core extracts the audit engine; packages/cli exposes it.
test.todo('core: analyze() is importable from packages/core with no server side effects');
test.todo('core: Studio and Local share one CSV parser and one email validator');
test.todo('cli: `semaphora audit file.csv` prints a human summary and exits 0 when clean');
test.todo('cli: `semaphora audit --json` emits the same metrics object as the Local API');
test.todo('cli: exit code 1 when findings exist, 2 on usage error, 3 on unreadable input');
test.todo('cli: `--fix out.csv` writes the clean list; `--report findings.csv` writes findings');
test.todo('cli: respects NO_COLOR and --no-color; --quiet prints nothing on success');
test.todo('cli: `semaphora --help` and each subcommand help include a runnable example');
test.todo('audit: flags role addresses (info@, sales@, noreply@) as a warning, not invalid');
test.todo('audit: flags known disposable domains from a bundled, updatable list');
test.todo('audit: optional MX check via injected resolver; off by default, never sends mail');
test.todo('audit: 100k rows complete in under 2 seconds on a laptop-class CPU');
