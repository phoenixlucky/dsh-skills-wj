import { join, basename } from 'node:path'
import { homedir } from 'node:os'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

// Inspect only the test session selected by its CLI ID, never a "latest" session.
export function inspect(records, body) {
  const messages = records.filter((x) => x.type === 'response_item').map((x) => x.payload)
  const input = messages
    .filter((x) => x.type === 'message' && ['developer', 'user'].includes(x.role))
    .flatMap((m) => m.content.map((c) => c.text || ''))
    .join('\n')
    .replaceAll('\r', '')
  const model = records.find((x) => x.type === 'turn_context')?.payload?.model
  const info = { model }
  if (!body) return info
  if (input.includes(body.replaceAll('\r', '').trim())) return { ...info, inline: true }
  // Require a visible catalog and a complete trace. A text-only answer
  // or a single-purpose sample read leaves no other loading path in this trace.
  const calls = messages.filter((x) => x.type.endsWith('_call'))
  const simple = calls.every(
    (x) =>
      x.name === 'exec' &&
      /Get-Content[^;\r\n]*sample\.txt/i.test(x.input) &&
      !/skill|zuowang|;|\||&&|[*/\\]/i.test(x.input),
  )
  const complete = records.at(-1)?.payload?.type === 'task_complete'
  const visible = messages.some(
    (x) => x.role === 'developer' && x.content?.some((c) => c.text?.includes('zuowang-skill')),
  )
  const other = messages.some(
    (x) => x.type.endsWith('_output') && /zuowang-skill/i.test(JSON.stringify(x.output)),
  )
  if (visible && simple && complete && !other && !input.includes('忘其所当忘'))
    return { ...info, absenceConfirmed: true }
  return info
}
export function observe(sessionHash, body, date = new Date(), cwd) {
  const base = join(process.env.CODEX_HOME || join(homedir(), '.codex'), 'sessions')
  for (const day of [date, new Date(date.getTime() - 86400000)]) {
    const folder = join(
      base,
      String(day.getFullYear()),
      String(day.getMonth() + 1).padStart(2, '0'),
      String(day.getDate()).padStart(2, '0'),
    )
    if (!existsSync(folder)) continue
    for (const file of readdirSync(folder)) {
      const id = file.match(/-([a-f0-9-]{36})\.jsonl$/i)?.[1]
      if (!id || createHash('sha256').update(id).digest('hex').slice(0, 12) !== sessionHash) continue
      try {
        const records = readFileSync(join(folder, file), 'utf8').trim().split('\n').map(JSON.parse)
        const meta = records[0].payload
        if (meta.id !== id || !basename(meta.cwd).startsWith('zw-eval-') || (cwd && meta.cwd !== cwd))
          return {}
        return inspect(records, body)
      } catch {
        return {}
      }
    }
  }
  return {}
}
