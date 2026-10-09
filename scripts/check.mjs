#!/usr/bin/env node
// One command that proves the tree is sound: syntax, docs links, skill/agent frontmatter, tests.
// Usage: node scripts/check.mjs [--quick]
import { spawnSync } from 'node:child_process';
import { readdir, readFile, access } from 'node:fs/promises';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SKIP = new Set(['.git', 'node_modules', 'inspirations', 'research', 'vendor']);
const results = [];

async function walk(dir, keep, out = []) {
  let entries;
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    if (SKIP.has(e.name)) continue;
    const full = join(dir, e.name);
    if (e.isDirectory()) await walk(full, keep, out);
    else if (keep(e.name)) out.push(full);
  }
  return out;
}

function step(name, ok, detail = '') {
  results.push({ name, ok });
  const body = detail.trim() ? `\n      ${detail.trim().split('\n').join('\n      ')}` : '';
  process.stdout.write(`${ok ? 'PASS' : 'FAIL'}  ${name}${body}\n`);
}

// 1. Every JS file parses. Workflow scripts run as an async function body, so compile them that way.
const js = await walk(ROOT, (n) => /\.m?js$/.test(n));
const bad = [];
for (const f of js) {
  if (/[\\/]\.claude[\\/]workflows[\\/]/.test(f)) {
    const body = (await readFile(f, 'utf8')).replace(/^export const meta/m, 'const meta');
    try { new Script(`(async (agent, parallel, pipeline, phase, log, args, budget, workflow) => {\n${body}\n})`); }
    catch (e) { bad.push(`${relative(ROOT, f)}: ${e.message}`); }
    continue;
  }
  const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
  if (r.status !== 0) bad.push(`${relative(ROOT, f)}: ${(r.stderr.match(/SyntaxError.*$/m) || [r.stderr.split('\n')[0]])[0]}`);
}
step(`syntax (${js.length} files)`, !bad.length, bad.join('\n'));

// 2. Relative markdown links resolve.
const md = await walk(ROOT, (n) => n.endsWith('.md'));
const broken = [];
for (const f of md) {
  const src = (await readFile(f, 'utf8')).replace(/```[\s\S]*?```/g, '');
  for (const [, href] of src.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^(https?:|mailto:|#)/.test(href)) continue;
    try { await access(join(dirname(f), decodeURI(href.split('#')[0]))); } catch { broken.push(`${relative(ROOT, f)} → ${href}`); }
  }
}
step(`markdown links (${md.length} files)`, !broken.length, broken.join('\n'));

// 3. Skills and agents declare name and description.
const defs = (await walk(join(ROOT, '.claude'), (n) => n.endsWith('.md'))).filter((f) => /SKILL\.md$|[\\/]agents[\\/][^\\/]+\.md$/.test(f));
const badDefs = [];
for (const f of defs) {
  const fm = (await readFile(f, 'utf8')).match(/^---\n([\s\S]*?)\n---/);
  if (!fm || !/^name:\s*\S/m.test(fm[1]) || !/^description:\s*\S/m.test(fm[1])) badDefs.push(relative(ROOT, f));
}
step(`skill and agent frontmatter (${defs.length} files)`, !badDefs.length, badDefs.join('\n'));

// 4. Tests: unit, server, invariants, acceptance.
if (!process.argv.includes('--quick')) {
  const t = spawnSync(process.execPath, ['--test', 'tests/**/*.test.mjs'], { cwd: ROOT, encoding: 'utf8' });
  const summary = (t.stdout.match(/^(ℹ|#) (tests|pass|fail|todo) .*$/gm) || []).join('\n');
  step('node --test', t.status === 0, t.status === 0 ? summary : `${t.stdout.slice(-3000)}\n${t.stderr.slice(-1000)}`);
}

const failed = results.filter((r) => !r.ok).length;
process.stdout.write(`\n${failed ? `${failed} check(s) failed` : 'All checks passed'}\n`);
process.exit(failed ? 1 : 0);
