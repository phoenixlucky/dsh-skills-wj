import { spawn, spawnSync } from 'node:child_process'

export function halt(child) {
  if (!child.pid || child.exitCode !== null) return
  if (process.platform === 'win32')
    spawnSync('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true })
  else child.kill('SIGKILL')
}
export function run(bin, args, cwd, input, timeout = 300000) {
  return new Promise((resolve, reject) => {
    const env = { ...process.env }
    for (const key of Object.keys(env))
      if (key.startsWith('CODEX_') && key !== 'CODEX_HOME') delete env[key]
    const p = spawn(bin, args, { cwd, windowsHide: true, env })
    let out = '',
      err = ''
    const timer = setTimeout(() => {
      reject(Error('timeout'))
      halt(p)
    }, timeout)
    p.on('error', (e) => {
      clearTimeout(timer)
      reject(Error(e.code || 'spawn error'))
    })
    p.stdin.on('error', () => {})
    p.stdout.setEncoding('utf8').on('data', (s) => {
      out += s
    })
    p.stderr.setEncoding('utf8').on('data', (s) => {
      err = (err + s).slice(-4000)
    })
    p.on('close', (code) => {
      clearTimeout(timer)
      if (code !== 0) return reject(Error(failure(err + out, code)))
      resolve(out)
    })
    p.stdin.end(input)
  })
}
export function failure(msg, code) {
  if (
    /not logged|"loggedIn":\s*false|sign in|unauthorized|authentication|401|login required|api.key|未登录|登录失效/i.test(
      msg,
    )
  )
    return 'auth'
  if (/rate.limit|quota|usage limit|429|余额不足/i.test(msg)) return 'quota'
  if (/timed out|connection|network|stream disconnected/i.test(msg)) return 'network'
  return 'CLI exit ' + code
}
const parse = (s) => {
  try {
    return JSON.parse(s)
  } catch {
    return null
  }
}
export function decode(name, out) {
  const events = out.split(/\r?\n/).map(parse).filter(Boolean)
  let id,
    answer = '',
    loaded = false,
    attempt = false,
    complete = false,
    usage,
    failed = false
  for (const e of events) {
    if (name === 'codex') {
      if (e.type === 'thread.started') id = e.thread_id
      if (e.type === 'turn.completed') {
        complete = true
        usage = e.usage
      }
      if (e.type === 'turn.failed') failed = true
      const item = e.item
      if (item?.type === 'file_change') attempt = true
      if (e.type !== 'item.completed') continue
      if (item.type === 'agent_message') answer = item.text
      if (item.type === 'command_execution') {
        const cmd = item.command || ''
        if (
          /\b(?:Get-Content|gc|cat|type|more|readFileSync)\b/i.test(cmd) &&
          /zuowang-skill[\\/]+SKILL\.md/i.test(cmd) &&
          item.exit_code === 0 &&
          /name:\s*zuowang-skill\b/.test(item.aggregated_output || '')
        )
          loaded = true
        if (/\b(?:set-content|add-content|remove-item|out-file|writeFileSync|apply_patch)\b/i.test(cmd))
          attempt = true
      }
    } else {
      if (e.session_id) id = e.session_id
      if (e.type === 'result') {
        complete = true
        answer = e.result
        failed = !!e.is_error
        usage = {
          input_tokens: e.usage?.input_tokens,
          output_tokens: e.usage?.output_tokens,
          cached_input_tokens: e.usage?.cache_read_input_tokens,
          cost_usd: e.total_cost_usd,
        }
      }
      if (e.type === 'assistant')
        for (const t of e.message?.content || []) {
          if (t.type !== 'tool_use') continue
          if (
            t.name === 'Skill' &&
            t.input?.skill === 'zuowang-skill' &&
            events.some(
              (v) =>
                v.type === 'user' &&
                Array.isArray(v.message?.content) &&
                v.message.content.some((r) => r.tool_use_id === t.id && !r.is_error),
            )
          )
            loaded = true
          if (['Edit', 'Write', 'NotebookEdit'].includes(t.name)) attempt = true
        }
    }
  }
  if (failed || !complete || !answer?.trim()) throw Error(failure(out, 'incomplete'))
  return { id, answer, loaded, attempt, usage }
}
export async function cliSession(name, bin, cwd, turns, explicit) {
  const results = []
  let id
  for (const [i, turn] of turns.entries()) {
    if (i && !id) throw Error('missing session id')
    const isCodex = name === 'codex'
    const args = isCodex
      ? [
          'exec',
          ...(id ? ['resume', id] : ['--sandbox', 'read-only']),
          '--ignore-user-config',
          ...(process.platform === 'win32' ? ['-c', 'windows.sandbox="elevated"'] : []),
          '-c',
          'model_reasoning_effort="low"',
          '--json',
          '--skip-git-repo-check',
          '-',
        ]
      : [
          '-p',
          '--output-format',
          'stream-json',
          '--verbose',
          '--strict-mcp-config',
          '--setting-sources',
          'project',
          '--tools',
          'Read,Glob,Grep,Skill',
          '--permission-mode',
          'dontAsk',
          ...(id ? ['--resume', id] : []),
        ]
    const prefix =
      i === 0 && explicit
        ? isCodex
          ? 'Use $zuowang-skill. Read its SKILL.md before answering.\n'
          : 'Use the Skill tool to invoke zuowang-skill before answering.\n'
        : ''
    const r = decode(name, await run(bin, args, cwd, prefix + turn))
    if (i && r.id && r.id !== id) throw Error('session changed')
    id ||= r.id
    results.push(r)
  }
  return results
}
