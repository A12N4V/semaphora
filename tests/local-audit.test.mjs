import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parseCsv, analyze } from '../local-edition/server.mjs';

const fixture = (name) => readFile(new URL(`./fixtures/${name}`, import.meta.url), 'utf8');

test('parseCsv handles BOM, quotes, escaped quotes, CRLF, and blank rows', () => {
  const { headers, rows } = parseCsv('﻿email,note\r\n"a@x.io","say ""hi"", ok"\r\n\r\nb@x.io,plain\r\n');
  assert.deepEqual(headers, ['email', 'note']);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].note, 'say "hi", ok');
});

test('parseCsv rejects malformed input with HTTP-style status', () => {
  assert.throws(() => parseCsv(''), { status: 400 });
  assert.throws(() => parseCsv('email\n"unterminated'), { status: 400 });
  assert.throws(() => parseCsv('email,Email\na@x.io,b@x.io'), /unique/);
  const wide = Array.from({ length: 201 }, (_, i) => `c${i}`).join(',');
  assert.throws(() => parseCsv(`${wide}\n`), { status: 413 });
});

test('analyze reports each issue class on the mixed fixture', async () => {
  const result = analyze(await fixture('contacts-mixed.csv'));
  assert.equal(result.emailHeader, 'email');
  assert.deepEqual(result.metrics, {
    total: 6, uniqueEmails: 4, invalidEmails: 1, missingEmails: 1,
    duplicateRows: 1, suppressed: 1, incompleteRows: 2, clean: 2,
  });
  assert.deepEqual(result.cleanRows.map((r) => r.email), ['ada@example.com', 'alan@example.net']);
});

test('duplicates are case-insensitive and the first occurrence stays clean', async () => {
  const { rows } = analyze(await fixture('contacts-mixed.csv'));
  assert.equal(rows[0]._clean, true);
  assert.ok(rows[1]._issues.includes('duplicate_email'));
});

test('analyze honors an explicit email column and errors when none is found', () => {
  const r = analyze('Work Address,name\nx@y.io,X\n', 'work address');
  assert.equal(r.emailHeader, 'Work Address');
  assert.throws(() => analyze('name\nX\n'), { status: 422 });
});

test('suppression columns are detected by header name and value', () => {
  const r = analyze('email,do_not_mail,bounced\na@x.io,yes,\nb@x.io,no,\nc@x.io,,true\n');
  assert.equal(r.metrics.suppressed, 2);
});
