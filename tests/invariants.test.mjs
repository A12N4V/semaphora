// Project principles enforced as tests: no secrets, no telemetry, local-only binding, no hidden third parties.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => readFile(join(ROOT, p), 'utf8');
const SKIP = new Set(['.git', 'node_modules', 'inspirations', 'research', 'vendor']);

async function sourceFiles(dir = ROOT, out = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) await sourceFiles(full, out);
    else if (/\.(m?js|html|ya?ml|json)$/.test(entry.name)) out.push(relative(ROOT, full));
  }
  return out;
}

test('oauth-config.js holds public client IDs only', async () => {
  const src = await read('oauth-config.js');
  assert.doesNotMatch(src, /secret\s*:/i);
  assert.doesNotMatch(src, /refresh_?token|access_?token\s*:/i);
});

test('no file contains credential-shaped strings', async () => {
  const patterns = [/AKIA[0-9A-Z]{16}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /\bsk-[A-Za-z0-9]{20,}/, /\bghp_[A-Za-z0-9]{36}/, /\bGOCSPX-[A-Za-z0-9_-]{20,}/];
  for (const file of await sourceFiles()) {
    const src = await read(file);
    for (const p of patterns) assert.doesNotMatch(src, p, `${file} matches ${p}`);
  }
});

test('no analytics or telemetry endpoints anywhere', async () => {
  const banned = /google-analytics|googletagmanager|segment\.(io|com)|mixpanel|hotjar|plausible\.io|posthog|sentry\.io|amplitude/i;
  for (const file of await sourceFiles()) {
    if (file.startsWith('tests')) continue; // this file names the banned hosts
    assert.doesNotMatch(await read(file), banned, file);
  }
});

test('Studio loads remote scripts only from the allowlist', async () => {
  const allowed = new Set(['https://accounts.google.com/gsi/client']);
  const html = await read('index.html');
  for (const [, src] of html.matchAll(/<script[^>]+src="([^"]+)"/g)) {
    if (/^https?:/.test(src)) assert.ok(allowed.has(src), `unexpected remote script ${src}`);
  }
});

test('Local binds to loopback by default and compose publishes to 127.0.0.1 only', async () => {
  assert.match(await read('local-edition/server.mjs'), /process\.env\.HOST \|\| '127\.0\.0\.1'/);
  const compose = await read('compose.local.yaml');
  for (const [, port] of compose.matchAll(/-\s*"([^"]+)"/g)) assert.match(port, /^127\.0\.0\.1:/);
});

test('Studio keeps OAuth tokens out of persistent storage', async () => {
  const app = await read('app.js');
  assert.match(app, /cacheLocation: 'memoryStorage'/);
  assert.doesNotMatch(app, /localStorage\.setItem\([^)]*token/i);
});
