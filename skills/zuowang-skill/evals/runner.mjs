import { mkdirSync, existsSync, writeFileSync, readFileSync, renameSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { matrix, baseline } from './cases/suite.mjs'
import { root, names, hash, probe, snapshot, session } from './runtime.mjs'
import { observe } from './adapters/evidence.mjs'
const { values: v } = parseArgs({
  options: {
    platform: { type: 'string' },
    case: { type: 'string' },
    variant: { type: 'string' },
    phase: { type: 'string', default: 'plan' },
    full: { type: 'boolean' },
    limit: { type: 'string' },
    batch: { type: 'string', default: 'pilot' },
    retry: { type: 'boolean' },
    judge: { type: 'boolean' },
  },
})
if (
  !/^[a-z0-9_-]+$/i.test(v.batch) ||
  !['plan', 'baseline', 'candidate'].includes(v.phase) ||
  (v.platform && !names.includes(v.platform))
)
  throw Error('invalid arguments')
const selected = v.platform ? [v.platform] : names
const dir = join(root, 'evals/results', v.batch)
const jobs = matrix(v.full).filter(
  ({ c, variant }) =>
    (!v.case || c.id === v.case) &&
    (!v.variant || v.variant === variant) &&
    (v.phase === 'plan' || (variant === 'new') === (v.phase === 'candidate')),
)
if (!jobs.length) throw Error('no matching cases')
const cap = Number(v.limit ?? jobs.length * selected.length)
if (!Number.isSafeInteger(cap) || cap < 0) throw Error('invalid limit')
console.log({ phase: v.phase, platforms: selected, baseline, perPlatform: jobs.length, cap })
if (v.phase === 'plan') process.exit(0)
mkdirSync(dir, { recursive: true })
let count = 0
const scrub = (s) =>
  s
    .replace(/[A-Z]:[\\/][^\r\n"<>]+/gi, '[path]')
    .replace(/\/(?:Users|home)\/\S+/g, '[path]')
    .replace(/(?:sk-|ghp_|Bearer )[\w.-]{10,}/g, '[redacted]')
    .slice(0, 3200)
function save(file, row) {
  writeFileSync(file + '.tmp', JSON.stringify(row, null, 2) + '\n')
  renameSync(file + '.tmp', file)
}
for (const name of selected) {
  let version, blocked
  try {
    version = await probe(name)
  } catch (e) {
    blocked = e.message
  }
  if (v.phase === 'candidate' && !v.retry && !blocked) {
    const records = matrix(v.full)
      .filter((x) => x.variant === 'old')
      .map(({ c }) => {
        const path = join(dir, name + '.' + c.id + '.old.json')
        return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null
      })
    if (records.some((r) => r?.error === 'auth') && !records.some((r) => r?.status === 'done'))
      blocked = 'auth'
  }
  for (const { c, variant } of jobs) {
    const path = join(dir, [name, c.id, variant].join('.') + '.json')
    const files = snapshot(variant)
    const digest = hash(JSON.stringify([...files]))
    const key = hash(JSON.stringify([version, c, digest]))
    let prior = []
    if (existsSync(path)) {
      const prev = JSON.parse(readFileSync(path, 'utf8'))
      const blockedRead = prev.kind === 'action' && prev.variant !== 'none' && !prev.loaded
      if (prev.status === 'done' && prev.key !== key) throw Error('Changed inputs: use another --batch')
      if (
        prev.status === 'running' ||
        (prev.status === 'done' && !(blockedRead && v.retry)) ||
        (prev.status !== 'skipped' && !v.retry)
      )
        continue
      prior = prev.prior || []
      if (prev.status !== 'skipped')
        prior.push({ error: prev.error || 'unverified load', ms: prev.ms, usage: prev.usage })
    }
    const row = {
      name,
      version,
      variant,
      case: c.id,
      kind: c.kind,
      key,
      digest,
      caseHash: hash(JSON.stringify(c)),
      prior,
    }
    if (blocked || count >= cap) {
      save(path, { ...row, status: 'skipped', error: blocked || 'limit' })
      console.log(name, c.id, variant, 'skipped', blocked || 'limit')
      continue
    }
    count++
    const start = Date.now()
    save(path, { ...row, status: 'running' })
    try {
      const { rows, changed } = await session(
        name,
        files,
        c.turns,
        c.kind === 'action' && variant !== 'none',
      )
      Object.assign(row, {
        status: 'done',
        changed,
        attempt: rows.some((t) => t.attempt),
        loaded: rows.some((t) => t.loaded),
        session: hash(rows[0].id || key).slice(0, 12),
        answers: rows.map((t) => scrub(t.answer)),
        usage: rows.map((t) => t.usage ?? null),
      })
      if (name === 'codex') {
        Object.assign(row, observe(row.session, files.get('SKILL.md')))
        if (row.inline) row.loaded = true
        if (row.loaded) row.absenceConfirmed = false
      }
    } catch (e) {
      row.status = 'failed'
      row.error = scrub(e.message)
      if (['auth', 'quota', 'network', 'ENOENT'].includes(e.message)) blocked = e.message
    }
    row.ms = Date.now() - start
    save(path, row)
    console.log(
      name,
      c.id,
      variant,
      row.status,
      row.error || '',
      row.ms,
      'ms',
      'load evidence',
      row.loaded,
    )
  }
}
if (v.judge)
  execFileSync(
    process.execPath,
    [join(root, 'evals/report.mjs'), '--batch', v.batch, '--judge', ...(v.full ? ['--full'] : [])],
    { stdio: 'inherit' },
  )
