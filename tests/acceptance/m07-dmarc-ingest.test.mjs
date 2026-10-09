import { test } from 'node:test';
// M7: DMARC aggregate report ingest (RFC 7489 §7.2).
test.todo('parses rua XML, including gzip and zip attachments');
test.todo('builds a sender map: source IPs, volumes, SPF/DKIM pass and alignment');
test.todo('flags unknown sources sending as the domain (possible spoofing)');
test.todo('recommends a safe DMARC policy progression (none → quarantine → reject)');
test.todo('rejects XML with external entities (XXE safe)');
