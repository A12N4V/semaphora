import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { server } from '../local-edition/server.mjs';

let base;
before(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => new Promise((resolve) => server.close(resolve)));

const post = (body, headers = {}) => fetch(`${base}/api/analyze`, {
  method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body,
});

test('healthz reports the local edition', async () => {
  const res = await fetch(`${base}/healthz`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true, edition: 'local' });
});

test('responses carry strict security headers', async () => {
  const res = await fetch(`${base}/healthz`);
  assert.match(res.headers.get('content-security-policy'), /default-src 'self'/);
  assert.match(res.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('cache-control'), 'no-store');
});

test('analyze endpoint returns metrics for valid CSV', async () => {
  const res = await post(JSON.stringify({ csv: 'email\na@x.io\nbad\n' }));
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.metrics.clean, 1);
  assert.equal(body.metrics.invalidEmails, 1);
});

test('cross-origin, wrong content type, and bad JSON are rejected', async () => {
  assert.equal((await post('{}', { Origin: 'https://evil.example' })).status, 403);
  assert.equal((await fetch(`${base}/api/analyze`, { method: 'POST', body: 'x' })).status, 415);
  assert.equal((await post('not json')).status, 400);
});

test('unknown routes 404 and root redirects to the app', async () => {
  assert.equal((await fetch(`${base}/nope`)).status, 404);
  const res = await fetch(`${base}/`, { redirect: 'manual' });
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('location'), '/local-edition/');
});

test('static app assets are served', async () => {
  const res = await fetch(`${base}/local-edition/`);
  assert.equal(res.status, 200);
  assert.match(await res.text(), /<html/i);
});
