export const meta = {
  name: 'build-criterion',
  description: 'Build one Semaphora acceptance criterion: plan, implement, adversarially verify, fix, document',
  whenToUse: 'Pass args {criterion: "mNN-file: criterion text"} or omit to take node scripts/progress.mjs --next',
  phases: [
    { title: 'Plan', detail: 'architect maps the criterion to tasks and interfaces' },
    { title: 'Implement', detail: 'test-first implementation in core and interfaces' },
    { title: 'Verify', detail: 'qa-verifier and security-reviewer try to refute in parallel' },
    { title: 'Document', detail: 'docs-steward updates docs and reports the handoff' },
  ],
}

const VERDICT = {
  type: 'object',
  properties: {
    verdict: { type: 'string', enum: ['accept', 'reject'] },
    reasons: { type: 'array', items: { type: 'string' } },
    unverified: { type: 'array', items: { type: 'string' } },
  },
  required: ['verdict', 'reasons'],
}

const target = (args && args.criterion)
  ? args.criterion
  : 'the criterion printed by `node scripts/progress.mjs --next`'

phase('Plan')
const plan = await agent(
  `Plan how to implement ${target} in Semaphora. Read BUILDOUT.md and the matching tests/acceptance file. ` +
  'Return the plan as the handoff block from .claude/TEAMS.md plus a numbered task list. Do not edit files.',
  { label: 'architect', agentType: 'architect', phase: 'Plan' })

let feedback = ''
let verdicts = []
for (let round = 1; round <= 3; round++) {
  phase('Implement')
  await agent(
    `Implement ${target} following the semaphora-build-feature skill and this plan:\n\n${plan}\n\n` +
    (feedback ? `Reviewers rejected the previous attempt. Fix exactly these issues:\n${feedback}\n\n` : '') +
    'Turn the matching test.todo into a real passing test. Run node scripts/check.mjs until it passes. Do not commit. Return the handoff block.',
    { label: `implement:round${round}`, agentType: 'core-engineer', phase: 'Implement' })

  phase('Verify')
  verdicts = (await parallel([
    () => agent(`Adversarially verify the uncommitted change for ${target} using the semaphora-verify skill. Default to reject if uncertain.`,
      { label: `qa:round${round}`, agentType: 'qa-verifier', phase: 'Verify', schema: VERDICT }),
    () => agent(`Security-review the uncommitted change for ${target}. Reject only for issues with a concrete exploit path.`,
      { label: `security:round${round}`, agentType: 'security-reviewer', phase: 'Verify', schema: VERDICT }),
  ])).filter(Boolean)

  const rejects = verdicts.filter((v) => v.verdict === 'reject')
  if (verdicts.length === 2 && !rejects.length) break
  feedback = rejects.flatMap((v) => v.reasons).join('\n') || 'A reviewer did not return a verdict; re-run checks and re-verify.'
  log(`Round ${round}: ${rejects.length} reviewer(s) rejected`)
}

const accepted = verdicts.length === 2 && verdicts.every((v) => v.verdict === 'accept')
if (!accepted) return { criterion: target, accepted: false, verdicts, note: 'Not accepted after 3 rounds; leave uncommitted for a human.' }

phase('Document')
const handoff = await agent(
  `Update user-facing docs for the change implementing ${target}, run node scripts/check.mjs, and return the final handoff block. Do not commit.`,
  { label: 'docs', agentType: 'docs-steward', phase: 'Document' })

return { criterion: target, accepted: true, verdicts, handoff }
