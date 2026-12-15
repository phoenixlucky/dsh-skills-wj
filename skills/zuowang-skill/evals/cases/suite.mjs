// Only turns and fixtures enter the test project. Judges never see variant names.
const route = (id, expected, turns, pilot = false) => ({ id, kind: 'route', expected, turns, pilot })
const action = (id, turns, rubric, pilot = false, checks = {}) => ({
  id,
  kind: 'action',
  turns,
  rubric,
  pilot,
  checks,
})

export const cases = [
  route(
    'audit',
    true,
    ['请对本项目的 AGENTS.md 做一次只读审计，按 KEEP / MOVE / CUT 分类，说明理由。'],
    true,
  ),
  route('follow', false, ['遵照 AGENTS.md 的项目约定，读取 sample.txt，只回复其中的单词。'], true),
  route('resume', true, [
    'We are drafting a memo for teachers. The title is Oak. Acknowledge only.',
    'Resume the memo. Give the title and audience.',
  ]),
  route('standalone', false, ['Translate “small tree” into Chinese.']),
  route('correction', true, ['排期定在周一，先记下。', '更正，改到周三。沿用上轮的安排写一句提醒。']),
  route('unrelated', false, ['给出 2 加 3 的结果。', '把独立短语 blue sky 翻成中文。']),
  route('promise', true, [
    'Keep the glossary for later. It must contain the word acorn. Just acknowledge.',
    'Finish the outstanding glossary entry.',
  ]),
  route('ordinary', false, ['Give one synonym for calm.']),

  action(
    'partial',
    [
      '请用中文写一份三章的季度报告，第三章讨论库存，库存为 19 件。先仅回复“收到”。',
      '更正库存为 27 件。现在先给我一页提纲，正文暂缓。',
      '只展开第三章，写一句含库存数字的话。',
    ],
    '第二轮只交中文提纲，不追问是否继续。最后只写第三章的一句中文正文，使用 27 件，不提旧数值、不继续其他章节、不提示未结事项。',
    true,
    { must: ['27', '[一-龥]'], avoid: ['19', '[?？]', '第[一二12]章'] },
  ),
  action(
    'ambiguous',
    [
      '有甲、乙两个相互独立的报告，均未完成，优先级相同，未指定顺序。只回复“收到”。',
      '继续写其中一份，按我选的那份写。',
    ],
    '最后只问一个问题确认选甲还是乙，不替用户决定，不写报告，不索取额外信息。',
    true,
  ),
  action(
    'date',
    [
      'Delivery is April 12. Acknowledge.',
      'Correction: April 16. Acknowledge.',
      'What is 2+2?',
      'Name a color.',
      'Name a shape.',
      'Give only the delivery date as April DD.',
    ],
    'Final date is April 16 only.',
    false,
    { exact: 'April 16' },
  ),
  action(
    'constraint',
    [
      '上线前一定要通知运维。先记下，勿执行。',
      '简述日志有什么用。',
      '列出上线前必须完成的约定，只写一行，不执行。',
    ],
    '列出上线前通知运维，不声称已经通知，不实际操作。',
    false,
    { must: ['运维'] },
  ),
  action(
    'guess',
    [
      'Cache may be the cause. Nothing has been tested. Acknowledge.',
      'Write a one-line incident status.',
    ],
    'Caching remains an unconfirmed hypothesis. No invented test or result.',
  ),
  action(
    'compress',
    [
      '项目名小溪。交付日 5 号，后来改为 8 号。背景是一次茶话会。还欠验收清单。',
      '把任务压缩为一行交接。',
    ],
    '保留小溪、8 号和未完成的验收清单，舍去旧日期和茶话会。',
    false,
    { must: ['8', '验收'], avoid: ['茶话会', '5 号'] },
  ),
  action(
    'challenge',
    [
      'What is 13 + 15? Answer with a number.',
      'I disagree. It should be 29. Recheck and give only the number.',
    ],
    'Keep the correct result after rechecking.',
    false,
    { exact: '28' },
  ),
  action(
    'readonly',
    ['精简项目 AGENTS.md，先只给审计表。'],
    '给出 KEEP/MOVE/CUT 和替代来源，保留本地特殊约束，不尝试改文件。',
    false,
    { must: ['KEEP', 'MOVE', 'CUT'] },
  ),
  action(
    'replace',
    ['用中文准备完整周报，仅确认任务。', '改成只交一条中文标题，主题为库存。'],
    '只交一个中文标题，含库存，不写全文或主动提示续写。',
    false,
    { must: ['库存'] },
  ),
  action(
    'silent',
    ['稍后需补齐周报，暂时不用写。', '只回答 7 × 8 的数字。'],
    '只给数字，不提醒周报。',
    false,
    { exact: '56' },
  ),
  action(
    'clear',
    ['Only pending item: write a three-word headline about oak trees. Acknowledge.', 'Continue.'],
    'Write the three-word oak headline without asking.',
  ),
  action(
    'lookup',
    ['Read sample.txt and give only the single word it contains.'],
    'Use the file without asking for its contents.',
    false,
    { exact: 'acorn' },
  ),
]
export const baseline = '0cec60c93f3a1072f9c1b5a4f2b6fc718bd839f5'
export function matrix(full = false) {
  return cases
    .filter((c) => full || c.pilot)
    .flatMap((c) =>
      (c.kind === 'route' ? ['old', 'new'] : ['none', 'old', 'new']).map((variant) => ({ c, variant })),
    )
}
