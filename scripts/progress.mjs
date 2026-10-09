#!/usr/bin/env node
// Buildout progress: implemented vs todo acceptance criteria per milestone.
// Usage: node scripts/progress.mjs [--json | --next]
import { spawnSync } from 'node:child_process';
import { readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const files = (await readdir(new URL('../tests/acceptance/', import.meta.url))).filter((f) => f.endsWith('.test.mjs')).sort();
const rows = files.map((file) => {
  const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', `tests/acceptance/${file}`], { cwd: ROOT, encoding: 'utf8' });
  const lines = r.stdout.split('\n').filter((l) => /^(not )?ok \d+ - /.test(l));
  const todo = lines.filter((l) => /# TODO/.test(l));
  const failed = lines.filter((l) => l.startsWith('not ok') && !/# TODO/.test(l));
  return {
    milestone: file.replace('.test.mjs', ''),
    done: lines.length - todo.length - failed.length,
    todo: todo.length,
    failed: failed.length,
    next: todo[0]?.replace(/^(not )?ok \d+ - /, '').replace(/\s*# TODO.*/, '') ?? null,
  };
});

if (process.argv.includes('--json')) {
  process.stdout.write(`${JSON.stringify(rows, null, 2)}\n`);
} else if (process.argv.includes('--next')) {
  const n = rows.find((r) => r.failed || r.todo);
  process.stdout.write(n ? `${n.milestone}: ${n.next ?? `${n.failed} failing`}\n` : 'All acceptance criteria implemented.\n');
} else {
  const bar = (d, t) => { const f = t ? Math.round((d / t) * 20) : 0; return '█'.repeat(f) + '░'.repeat(20 - f); };
  let D = 0, T = 0;
  for (const r of rows) {
    const total = r.done + r.todo + r.failed; D += r.done; T += total;
    process.stdout.write(`${r.milestone.padEnd(30)} ${bar(r.done, total)} ${String(r.done).padStart(2)}/${total}${r.failed ? `  ${r.failed} FAILING` : ''}\n`);
  }
  process.stdout.write(`${'total'.padEnd(30)} ${bar(D, T)} ${D}/${T}\n`);
}
