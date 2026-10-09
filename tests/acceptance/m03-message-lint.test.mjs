import { test } from 'node:test';
// M3: semiotic message lint. Syntactic, semantic, pragmatic, and connotation layers.
test.todo('syntactic: unresolved (field) placeholders fail with the row numbers affected');
test.todo('syntactic: link text domain differs from href domain is flagged (phishing sign)');
test.todo('syntactic: missing List-Unsubscribe / List-Unsubscribe-Post for bulk mode fails');
test.todo('semantic: subject longer than 78 chars or all caps warns');
test.todo('pragmatic: zero or more than two distinct calls to action warns');
test.todo('pragmatic: classifies message as Give, Ask, or Mixed (speech-act heuristic)');
test.todo('connotation: dark-pattern phrases (fake urgency, confirmshaming) are flagged');
test.todo('connotation: image-only or very low text-to-image ratio warns');
test.todo('every rule has an id, a layer, a severity, a one-line rationale, and a citation');
test.todo('rules are pure functions; lint of the sample message is deterministic snapshot');
