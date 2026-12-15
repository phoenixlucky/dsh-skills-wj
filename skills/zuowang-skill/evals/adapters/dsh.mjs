import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
import { failure, halt } from './cli.mjs'

export function consume(r, u) {
  if (u.sessionUpdate === 'agent_message_chunk' && u.content?.type === 'text') r.answer += u.content.text
  if (u.sessionUpdate === 'tool_call') {
    if (u.title === 'skill' && u.rawInput?.name === 'zuowang-skill') r.skillCall = u.toolCallId
    if (/^(write_file|edit_file|apply_patch|write|edit)$/.test(u.title)) r.attempt = true
  }
  if (
    u.sessionUpdate === 'tool_call_update' &&
    r.skillCall &&
    u.toolCallId === r.skillCall &&
    u.status === 'completed'
  )
    r.loaded = true
}
export function launch() {
  return process.env.ZUOWANG_DSH_JS
    ? [process.env.ZUOWANG_DSH_NODE || process.execPath, [process.env.ZUOWANG_DSH_JS]]
    : [process.env.ZUOWANG_DSH || 'dsh', []]
}
export async function dshSession(cwd, turns, explicit) {
  const [bin, args] = launch()
  const child = spawn(bin, [...args, '--profile', 'acp'], { cwd, windowsHide: true })
  let seq = 0,
    pending,
    current,
    stderr = '',
    closed
  const rows = []
  const send = (msg) => child.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...msg }) + '\n')
  const fail = (msg) => {
    closed = Error(msg)
    pending?.reject(closed)
  }
  child.on('error', (e) => fail(e.code || 'spawn error'))
  child.on('close', (code) => fail(failure(stderr, code)))
  child.stdin.on('error', () => fail('ACP input closed'))
  child.stderr.setEncoding('utf8').on('data', (s) => {
    stderr = (stderr + s).slice(-3000)
  })
  const lines = createInterface({ input: child.stdout })
  lines.on('line', (line) => {
    let m
    try {
      m = JSON.parse(line)
    } catch {
      return
    }
    if (m.method === 'session/update' && current && m.params.sessionId === current.id)
      consume(current, m.params.update)
    if (m.method && m.id != null) {
      if (m.method === 'session/request_permission')
        send({ id: m.id, result: { outcome: { outcome: 'cancelled' } } })
      else send({ id: m.id, error: { code: -32601, message: 'Unsupported' } })
    } else if (pending && m.id === pending.id) {
      if (m.error) fail(failure(JSON.stringify(m.error), 'ACP ' + m.error.code))
      else pending.resolve(m.result)
    }
  })
  async function rpc(method, params) {
    if (closed) throw closed
    let timer
    try {
      return await new Promise((resolve, reject) => {
        pending = { id: ++seq, resolve, reject }
        timer = setTimeout(() => fail('timeout ' + method), 120000)
        send({ id: seq, method, params })
      })
    } finally {
      clearTimeout(timer)
      pending = null
    }
  }
  try {
    await rpc('initialize', { protocolVersion: 1, clientCapabilities: {} })
    const { sessionId } = await rpc('session/new', { cwd, mcpServers: [] })
    if (!sessionId) throw Error('missing session id')
    for (const [i, turn] of turns.entries()) {
      current = { id: sessionId, answer: '', loaded: false, attempt: false }
      const text =
        (i === 0 && explicit
          ? 'Invoke the skill tool with name zuowang-skill before answering.\n'
          : '') + turn
      const result = await rpc('session/prompt', { sessionId, prompt: [{ type: 'text', text }] })
      if (result.stopReason !== 'end_turn' || !current.answer.trim())
        throw Error(failure(stderr + JSON.stringify(result), 'ACP ' + result.stopReason))
      rows.push(current)
    }
    return rows
  } finally {
    lines.close()
    child.stdin.end()
    if (child.exitCode === null && child.pid)
      await new Promise((resolve) => {
        const timer = setTimeout(() => {
          halt(child)
          resolve()
        }, 2500)
        child.once('close', () => {
          clearTimeout(timer)
          resolve()
        })
      })
  }
}
