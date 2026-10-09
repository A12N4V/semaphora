import { test } from 'node:test';
// M6: signals ingest and honest metrics.
test.todo('webhook adapters normalize SES, Postmark, Resend, SendGrid, Mailgun events into one schema');
test.todo('webhook signatures are verified per provider; unsigned events are rejected');
test.todo('machine opens: Apple MPP and image-proxy opens are classified with a confidence');
test.todo('bot clicks: clicks within N seconds of delivery or on hidden links are filtered');
test.todo('metrics rank reply, verified click, conversion above opens');
test.todo('every metric carries a confidence level and its sample size');
test.todo('bounces parse RFC 3464 DSNs; complaints parse RFC 5965 ARF');
test.todo('SQLite store by default; schema migrations are versioned and reversible');
