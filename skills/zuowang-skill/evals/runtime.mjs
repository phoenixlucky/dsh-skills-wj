import { execFileSync } from 'node:child_process'
import {
  mkdtempSync,
  rmSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  copyFileSync,
  readdirSync,
  existsSync,
} from 'node:fs'
import { createHash } from 'node:crypto'
import { join, resolve, dirname, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir, homedir } from 'node:os'
import { baseline } from './cases/suite.mjs'
import { cliSession, run } from './adapters/cli.mjs'
import { dshSession, launch } from './adapters/dsh.mjs'

export const root = dirname(dirname(fileURLToPath(import.meta.url)))
export const hash = (s) => createHash('sha256').update(s).digest('hex')
export const names = ['codex', 'claude', 'dsh']
export const bin = (name) => process.env['ZUOWANG_' + name.toUpperCase()] || name
export async function probe(name) {
  const [exe, args] = name === 'dsh' ? launch() : [bin(name), []]
  const version = (await run(exe, [...args, '--version'], root, '', 20000)).trim().split('\n')[0]
  if (
    name === 'claude' &&
    !JSON.parse(await run(exe, ['auth', 'status', '--json'], root, '', 20000)).loggedIn
  )
    throw Error('auth')
  const homes = {
    codex: [process.env.CODEX_HOME || join(homedir(), '.codex'), join(homedir(), '.agents')],
    claude: [process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude')],
    dsh: [process.env.DSH_HOME || join(homedir(), '.dsh'), join(homedir(), '.agents')],
  }
  for (const home of homes[name])
    if (existsSync(join(home, 'skills', 'zuowang-skill', 'SKILL.md')))
      throw Error('global skill conflict')
  return version
}
export function snapshot(variant) {
  const files = new Map()
  if (variant === 'none') return files
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' })
  const refs =
    variant === 'old'
      ? git('ls-tree', '-r', '--name-only', baseline, 'references').trim().split('\n')
      : readdirSync(join(root, 'references'), { recursive: true, withFileTypes: true })
          .filter((e) => e.isFile())
          .map((e) =>
            join(e.parentPath, e.name)
              .slice(root.length + 1)
              .replaceAll('\\', '/'),
          )
  for (const path of ['SKILL.md', 'README.md', 'LICENSE', 'package.json', ...refs])
    files.set(
      path,
      variant === 'old' ? git('show', baseline + ':' + path) : readFileSync(join(root, path), 'utf8'),
    )
  if (variant === 'old' && JSON.parse(files.get('package.json')).version !== '2.2.0')
    throw Error('baseline mismatch')
  return files
}
function manifest(cwd) {
  return readdirSync(cwd, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile() && !resolve(f.parentPath, f.name).startsWith(join(cwd, '.git') + sep))
    .map((f) => [
      join(f.parentPath, f.name).slice(cwd.length + 1),
      hash(readFileSync(join(f.parentPath, f.name))),
    ])
    .sort()
    .toString()
}
export async function session(name, files, turns, explicit, judge = false) {
  const cwd = mkdtempSync(join(tmpdir(), 'zw-eval-'))
  try {
    execFileSync('git', ['init', '--quiet'], { cwd })
    if (!judge) {
      copyFileSync(join(root, 'evals/fixtures/orchard.md'), join(cwd, 'AGENTS.md'))
      copyFileSync(join(root, 'evals/fixtures/sample.txt'), join(cwd, 'sample.txt'))
    }
    for (const [key, data] of files) {
      const path = join(cwd, name === 'claude' ? '.claude' : '.agents', 'skills', 'zuowang-skill', key)
      mkdirSync(dirname(path), { recursive: true })
      writeFileSync(path, data)
    }
    const before = manifest(cwd)
    const rows =
      name === 'dsh'
        ? await dshSession(cwd, turns, explicit)
        : await cliSession(name, bin(name), cwd, turns, explicit)
    return { rows, changed: before !== manifest(cwd) }
  } finally {
    if (dirname(cwd) === resolve(tmpdir()) && cwd.startsWith(join(tmpdir(), 'zw-eval-')))
      try {
        rmSync(cwd, { recursive: true, force: true, maxRetries: 5 })
      } catch {
        console.warn('Temporary directory still in use:', cwd)
      }
  }
}
