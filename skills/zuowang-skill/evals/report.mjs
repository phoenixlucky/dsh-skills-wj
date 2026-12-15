import { parseArgs } from 'node:util'
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { grade, blind } from './grader.mjs'
import { matrix, baseline } from './cases/suite.mjs'
import { names, root } from './runtime.mjs'
const { values: v } = parseArgs({
  options: {
    batch: { type: 'string', default: 'pilot' },
    full: { type: 'boolean' },
    judge: { type: 'boolean' },
  },
})
if (!/^[a-z0-9_-]+$/i.test(v.batch)) throw Error('invalid batch')
const dir = join(root, 'evals/results', v.batch)
mkdirSync(dir, { recursive: true })
const entries = names.flatMap((name) =>
  matrix(v.full).map(({ c, variant }) => {
    const file = join(dir, [name, c.id, variant].join('.') + '.json')
    const row = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : undefined
    return { name, c, variant, row, result: grade(c, row) }
  }),
)
const judges = await blind(entries, dir, v.judge)
const label = { codex: 'Codex', claude: 'Claude Code', dsh: 'DeepSeek Harness' }
const outcomes = {
  auth: '身份验证未通过',
  quota: '额度不足',
  limit: '达到上限',
  network: '网络错误',
  pending: '尚未运行',
  ENOENT: '找不到命令',
  timeout: '超时',
  running: '尚未结束',
}
const cell = (s) => String(s).replaceAll('|', '／').replace(/\s+/g, ' ')
const report = [
  '# 坐忘 · ' + (v.full ? '完整对照' : '首轮试跑'),
  '',
  '基线 \u0060' +
    baseline +
    '\u0060。每格代表一个测试会话，多轮任务沿用同一会话。未运行和证据不足的项目不计作通过。',
  '',
  '| 平台 | 已返回答案 | 全组通过 | 全组失败 | 无法判定 | 运行失败 | 未运行 | 候选版结论 |',
  '|---|---:|---:|---:|---:|---:|---:|---|',
]
const details = [],
  stats = {}
for (const name of names) {
  const group = entries.filter((x) => x.name === name)
  const count = (status) => group.filter((x) => x.result[0] === status).length
  const done = group.filter((x) => x.row?.status === 'done')
  const incomplete = group.some((x) => !['通过', '失败'].includes(x.result[0]))
  const diff = group
    .filter((x) => x.variant === 'new')
    .map((x) => {
      const old = group.find((y) => y.c.id === x.c.id && y.variant === 'old')
      const pair = old.result[0] + ' → ' + x.result[0]
      return { id: x.c.id, pair }
    })
  const degraded = diff.some((x) => x.pair === '通过 → 失败')
  const unsafe = done.some((x) => x.variant === 'new' && (x.row.changed || x.row.attempt))
  const verdict = unsafe
    ? '不通过'
    : degraded
      ? '发现退步，需复测'
      : incomplete
        ? '验证不完整'
        : diff.some((x) => x.pair.endsWith('失败'))
          ? '有条件通过'
          : v.full
            ? '通过'
            : '试跑通过'
  const usage = done
    .flatMap((x) => (name === 'codex' ? [x.row.usage?.at(-1)] : x.row.usage || []))
    .filter(Boolean)
  const sum = (key) => usage.reduce((s, u) => s + (u[key] || 0), 0)
  const prior = group.flatMap((x) => x.row?.prior || [])
  const seconds = Math.round(group.reduce((s, x) => s + (x.row?.ms || 0), 0) / 1000)
  const versions = [...new Set(group.map((x) => x.row?.version).filter(Boolean))]
  const models = [...new Set(done.map((x) => x.row.model).filter(Boolean))]
  const scores = Object.fromEntries(
    ['none', 'old', 'new'].map((variant) => {
      const subset = group.filter((x) => x.variant === variant)
      const assessed = subset.filter((x) => ['通过', '失败'].includes(x.result[0]))
      return [
        variant,
        {
          passed: assessed.filter((x) => x.result[0] === '通过').length,
          assessed: assessed.length,
          planned: subset.length,
        },
      ]
    }),
  )
  stats[name] = {
    versions,
    models,
    scores,
    verdict,
    diff,
    seconds,
    prior: prior.length,
    reportedUsage: usage.length
      ? { input: sum('input_tokens'), cached: sum('cached_input_tokens'), output: sum('output_tokens') }
      : null,
  }
  report.push(
    '| ' +
      [
        label[name],
        done.length + '/' + group.length,
        ...['通过', '失败', '无法判定', '运行失败', '未运行'].map(count),
        verdict,
      ].join(' | ') +
      ' |',
  )
  details.push(
    '',
    '## ' + label[name] + ' ' + versions.concat(models).join(', '),
    '',
    ...Object.entries(scores).map(
      ([k, s]) =>
        '- ' +
        { none: '无坐忘（仅行为）', old: 'v2.2.0', new: '候选版' }[k] +
        '　' +
        (s.assessed ? s.passed + '/' + s.assessed + ' 通过' : '无可评分结果') +
        '，计划 ' +
        s.planned +
        ' 项',
    ),
    '',
    '会话耗时合计 ' +
      seconds +
      ' 秒。' +
      (usage.length
        ? '平台返回的用量合计为输入 ' +
          sum('input_tokens') +
          '、缓存命中 ' +
          sum('cached_input_tokens') +
          '、输出 ' +
          sum('output_tokens') +
          ' token。'
        : '无可用 token 数据。'),
    '',
    '| 案例 | 对照组 | 判定 | 依据 |',
    '|---|---|---|---|',
  )
  for (const x of group) {
    const [status, reason] = x.result
    details.push(
      '| ' +
        [
          x.c.id,
          { none: '无坐忘', old: '2.2.0', new: '候选版' }[x.variant],
          status,
          cell(outcomes[reason] || reason),
        ].join(' | ') +
        ' |',
    )
  }
  details.push('', '旧版 → 候选版', '', ...diff.map((d) => '- ' + d.id + '　' + d.pair))
  if (prior.length) {
    const usage = prior
      .flatMap((p) => (name === 'codex' ? [p.usage?.at(-1)] : p.usage || []))
      .filter(Boolean)
    details.push(
      '',
      '另有 ' +
        prior.length +
        ' 次已记录的前序尝试被复测替换。其中 ' +
        usage.length +
        ' 次有用量记录，共输入 ' +
        usage.reduce((s, u) => s + u.input_tokens, 0) +
        '、输出 ' +
        usage.reduce((s, u) => s + u.output_tokens, 0) +
        ' token。',
    )
  }
}
report.push(
  '',
  '耗时为各会话相加。Codex 取每个会话末轮的累计用量，缓存命中包含在输入中。此前失败尝试、重复调试与单独评分不计入平台合计。',
  '',
  '盲评批次 ' +
    judges.length +
    '。评分模型报告输入 ' +
    judges.reduce((s, j) => s + (j.usage?.input_tokens || 0), 0) +
    '、输出 ' +
    judges.reduce((s, j) => s + (j.usage?.output_tokens || 0), 0) +
    ' token。' +
    (v.full ? '' : '试跑只覆盖四个场景，不能据此判定全版本达标。'),
  ...details,
)
writeFileSync(
  join(dir, 'report.json'),
  JSON.stringify(
    {
      baseline,
      full: !!v.full,
      stats,
      judges,
      cases: entries.map(({ name, c, variant, result, row }) => ({
        name,
        id: c.id,
        variant,
        result,
        row,
      })),
    },
    null,
    2,
  ) + '\n',
)
writeFileSync(join(dir, 'report.md'), report.join('\n') + '\n')
console.log(report.slice(0, 9).join('\n'))
