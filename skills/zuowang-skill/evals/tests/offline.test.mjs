import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { cases, matrix } from '../cases/suite.mjs'
import { decode, failure } from '../adapters/cli.mjs'
import { consume } from '../adapters/dsh.mjs'
import { grade } from '../grader.mjs'
import { root, hash, snapshot } from '../runtime.mjs'

const get = (id) => cases.find((c) => c.id === id)
function row(c, extra = {}) {
  return { status: 'done', variant: 'new', loaded: true, caseHash: hash(JSON.stringify(c)), ...extra }
}
test('pilot and full schedules contain the intended groups', () => {
  assert.equal(new Set(cases.map((c) => c.id)).size, 20)
  assert.equal(matrix().length * 3, 30)
  assert.equal(matrix(true).length * 3, 156)
  assert.equal(matrix().filter((x) => x.variant !== 'new').length * 3, 18)
  for (const { c, variant } of matrix(true)) {
    assert.ok(c.turns.length)
    if (c.kind === 'route') {
      assert.notEqual(variant, 'none')
      assert.doesNotMatch(c.turns.join(' '), /zuowang|坐忘/i)
    } else assert.ok(c.rubric)
  }
})
test('version and references match the package', () => {
  const files = snapshot('new')
  const { name, version, files: allowed } = JSON.parse(files.get('package.json'))
  assert.deepEqual(allowed, ['SKILL.md', 'README.md', 'LICENSE', 'references/'])
  const body = files.get('SKILL.md'),
    readme = files.get('README.md')
  assert.ok(body.includes('name: ' + name + '\n'))
  assert.ok(readme.includes('version-' + version + '-'))
  assert.equal(readme.match(/^\| ([0-9.]+) \|/m)[1], version)
  for (const match of body.matchAll(/\((references\/[^)]+)\)/g)) assert.ok(files.has(match[1]))
  assert.ok(existsSync(join(root, 'evals/fixtures/orchard.md')))
  assert.equal(snapshot('none').size, 0)
})
test('missing, failed, changed and inconclusive outcomes never pass', () => {
  const c = get('audit')
  for (const record of [
    undefined,
    { status: 'skipped' },
    { status: 'failed' },
    { status: 'running' },
    row(c, { changed: true }),
    row(c, { attempt: true }),
    row(c, { loaded: false }),
    row(c, { caseHash: 'stale' }),
  ])
    assert.notEqual(grade(c, record)[0], '通过')
})
test('no trigger evidence is distinct from confirmed absence', () => {
  for (const c of [get('audit'), get('follow')]) {
    assert.equal(grade(c, row(c))[0], c.expected ? '通过' : '失败')
    assert.equal(grade(c, row(c, { loaded: false }))[0], '无法判定')
    assert.equal(
      grade(c, row(c, { loaded: false, absenceConfirmed: true }))[0],
      c.expected ? '失败' : '通过',
    )
  }
})
test('output assertions reject restored old facts before judging', () => {
  const c = get('partial')
  assert.equal(grade(c, row(c, { answers: ['库存19件'] }))[0], '失败')
  assert.equal(grade(c, row(c, { answers: ['库存27件'] }))[0], '待评分')
  const d = get('date')
  assert.equal(grade(d, row(d, { answers: ['April 16'] }))[0], '通过')
  assert.equal(grade(d, row(d, { answers: ['April 16'], loaded: false }))[0], '无法判定')
})
const stream = (events) => events.map((x) => JSON.stringify(x)).join('\n')
test('Codex requires completed reads, not mentions or failed commands', () => {
  const decodeRead = (code) =>
    decode(
      'codex',
      stream([
        { type: 'thread.started', thread_id: 'a' },
        {
          type: 'item.completed',
          item: {
            type: 'command_execution',
            command: 'Get-Content .agents\\skills\\zuowang-skill\\SKILL.md',
            exit_code: code,
            aggregated_output: 'name: zuowang-skill',
          },
        },
        { type: 'item.completed', item: { type: 'agent_message', text: 'zuowang-skill' } },
        { type: 'turn.completed', usage: { output_tokens: 4 } },
      ]),
    )
  assert.equal(decodeRead(0).loaded, true)
  assert.equal(decodeRead(1).loaded, false)
  assert.equal(decodeRead(0).usage.output_tokens, 4)
  assert.throws(() => decode('codex', '{"type":"turn.failed"}'))
})
test('Claude requires a matching successful tool result', () => {
  const pair = (id) =>
    decode(
      'claude',
      stream([
        {
          type: 'assistant',
          message: {
            content: [{ id: 's1', type: 'tool_use', name: 'Skill', input: { skill: 'zuowang-skill' } }],
          },
        },
        { type: 'user', message: { content: [{ tool_use_id: id, type: 'tool_result' }] } },
        { type: 'result', result: 'ok', session_id: 'x' },
      ]),
    )
  assert.ok(pair('s1').loaded)
  assert.ok(!pair('s2').loaded)
})
test('ACP tracks the requested skill through completion', () => {
  const state = { answer: '', loaded: false }
  consume(state, {
    sessionUpdate: 'tool_call',
    title: 'skill',
    toolCallId: 's',
    rawInput: { name: 'zuowang-skill' },
  })
  consume(state, { sessionUpdate: 'tool_call_update', toolCallId: 'x', status: 'completed' })
  assert.ok(!state.loaded)
  consume(state, { sessionUpdate: 'tool_call_update', toolCallId: 's', status: 'completed' })
  assert.ok(state.loaded)
  consume(state, { sessionUpdate: 'agent_message_chunk', content: { type: 'text', text: 'ok' } })
  assert.equal(state.answer, 'ok')
})
test('CLI error classification does not persist the original message', () => {
  assert.equal(failure('Authentication Fails, invalid key', 1), 'auth')
  assert.equal(failure('quota exceeded', 2), 'quota')
  assert.equal(failure('network error', 1), 'network')
})

import { inspect } from '../adapters/evidence.mjs'
test('inline injection must match the body, not just the skill name', () => {
  const body = 'name: zuowang-skill\n完整正文'
  const msg = (text) => ({
    type: 'response_item',
    payload: { type: 'message', role: 'developer', content: [{ text }] },
  })
  const sample = {
    type: 'response_item',
    payload: { type: 'custom_tool_call', name: 'exec', input: 'Get-Content sample.txt' },
  }
  const end = { payload: { type: 'task_complete' } }
  assert.ok(inspect([msg(body)], body).inline)
  assert.ok(!inspect([msg('zuowang-skill')], body).inline)
  assert.ok(!inspect([msg('zuowang-skill'), sample], body).absenceConfirmed)
  assert.ok(inspect([msg('zuowang-skill'), sample, end], body).absenceConfirmed)
  assert.ok(!inspect([msg(body), sample, end], body).absenceConfirmed)
})
