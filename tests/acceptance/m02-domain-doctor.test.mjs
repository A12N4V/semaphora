import { test } from 'node:test';
// M2: `semaphora doctor <domain>` (RFC 7208, 6376, 7489, 8461, 8460, 8058).
test.todo('spf: parses record, counts DNS lookups, fails above 10 (RFC 7208 §4.6.4)');
test.todo('spf: detects multiple SPF records and +all / ?all as failures');
test.todo('dkim: checks given selectors; reports key type and flags RSA keys under 1024 bits');
test.todo('dmarc: parses p, sp, pct, rua, adkim, aspf; p=none is a warning, missing is a failure');
test.todo('dmarc: reports alignment mode and whether rua points to a reachable mailbox domain');
test.todo('mta-sts: fetches policy via injected HTTP fake and validates mode and max_age');
test.todo('tls-rpt: detects _smtp._tls record');
test.todo('mx: lists MX hosts and flags null MX or missing records');
test.todo('bulk-sender: produces a Gmail and Yahoo 2024 checklist (auth, alignment, one-click unsubscribe readiness)');
test.todo('output: every failure includes a copy-pastable DNS fix hint');
test.todo('output: --json schema is stable and versioned (doctor.v1)');
test.todo('resolver: works with system DNS and with DNS-over-HTTPS for Studio');
