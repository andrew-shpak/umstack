import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const executable = fileURLToPath(new URL('../dist/index.js', import.meta.url))

function project(t) {
  const directory = mkdtempSync(join(tmpdir(), 'umstack-cli-test-'))
  t.after(() => rmSync(directory, { recursive: true, force: true }))
  return directory
}

function run(directory, ...args) {
  const result = spawnSync(process.execPath, [executable, ...args], {
    cwd: directory,
    encoding: 'utf8',
    timeout: 10_000,
  })
  assert.ifError(result.error)
  assert.equal(result.signal, null, result.stderr)
  return result
}

test('shows usage without writing files when invoked with no command or --help', (t) => {
  const directory = project(t)

  for (const args of [[], ['--help']]) {
    const result = run(directory, ...args)
    assert.equal(result.status, 0, result.stderr)
    assert.match(result.stdout, /add <component\.\.\.> \[-o dir\]/)
    assert.match(result.stdout, /list\s+Show available components/)
    assert.match(result.stdout, /--output <dir>\s+Output directory \(default: components\)/)
    assert.equal(result.stderr, '')
  }
  assert.deepEqual(readdirSync(directory), [])
})

test('listing components succeeds without creating project files', (t) => {
  const directory = project(t)
  const result = run(directory, 'list')

  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /counter —/)
  assert.match(result.stdout, /toggle —/)
  assert.equal(result.stderr, '')
  assert.deepEqual(readdirSync(directory), [])
})

test('add without component names fails without creating an output directory', (t) => {
  const directory = project(t)
  const result = run(directory, 'add', '--output', 'nested/components')

  assert.equal(result.status, 1)
  assert.match(result.stderr, /Usage: library add/)
  assert.equal(result.stdout, '')
  assert.deepEqual(readdirSync(directory), [])
})

test('unknown components fail with available names and no generated files', (t) => {
  const directory = project(t)
  const result = run(directory, 'add', 'does-not-exist')

  assert.equal(result.status, 1)
  assert.match(result.stderr, /Unknown component: does-not-exist/)
  assert.match(result.stderr, /Available: counter, toggle/)
  assert.deepEqual(readdirSync(directory), [])
})

test('copies multiple templates to the default directory without changing the consumer manifest', (t) => {
  const directory = project(t)
  const manifest = '{"name":"consumer","private":true}\n'
  writeFileSync(join(directory, 'package.json'), manifest)

  const result = run(directory, 'add', 'counter', 'toggle')

  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(readdirSync(join(directory, 'components')).sort(), ['counter.tsx', 'toggle.tsx'])
  assert.match(readFileSync(join(directory, 'components/counter.tsx'), 'utf8'), /export function Counter\(/)
  assert.match(readFileSync(join(directory, 'components/toggle.tsx'), 'utf8'), /export function Toggle\(/)
  assert.equal(readFileSync(join(directory, 'package.json'), 'utf8'), manifest)
  assert.deepEqual(readdirSync(directory).sort(), ['components', 'package.json'])
  assert.equal(result.stdout.split('@remix-run/component').length - 1, 1)
})

for (const flag of ['-o', '--output']) {
  test(`${flag} creates a nested output path containing spaces`, (t) => {
    const directory = project(t)
    const output = 'src/shared components'
    const result = run(directory, 'add', flag, output, 'toggle')

    assert.equal(result.status, 0, result.stderr)
    assert.deepEqual(readdirSync(join(directory, output)), ['toggle.tsx'])
    assert.deepEqual(readdirSync(directory), ['src'])
    assert.match(result.stdout, /created src[/\\]shared components[/\\]toggle\.tsx/)
  })
}

test('accepts an absolute output path', (t) => {
  const directory = project(t)
  const destination = project(t)
  const result = run(directory, 'add', 'counter', '--output', destination)

  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(readdirSync(destination), ['counter.tsx'])
  assert.deepEqual(readdirSync(directory), [])
})

test('preserves existing component bytes while still creating missing components', (t) => {
  const directory = project(t)
  const output = join(directory, 'components')
  const custom = Buffer.from('consumer edits\r\n\x00\xff', 'latin1')
  mkdirSync(output)
  writeFileSync(join(output, 'counter.tsx'), custom)
  writeFileSync(join(output, 'unrelated.txt'), 'keep me')

  const result = run(directory, 'add', 'counter', 'toggle')

  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(readFileSync(join(output, 'counter.tsx')), custom)
  assert.equal(readFileSync(join(output, 'unrelated.txt'), 'utf8'), 'keep me')
  assert.match(result.stdout, /skip counter\.tsx \(already exists\)/)
  assert.match(result.stdout, /created components[/\\]toggle\.tsx/)
  assert.deepEqual(readdirSync(output).sort(), ['counter.tsx', 'toggle.tsx', 'unrelated.txt'])
})

test('repeated requests and reruns skip copies and report each dependency once', (t) => {
  const directory = project(t)
  const first = run(directory, 'add', 'counter', 'counter', 'toggle')
  assert.equal(first.status, 0, first.stderr)
  const original = readFileSync(join(directory, 'components/counter.tsx'))
  const repeated = run(directory, 'add', 'counter', 'toggle', 'counter')

  assert.equal(repeated.status, 0, repeated.stderr)
  assert.deepEqual(readFileSync(join(directory, 'components/counter.tsx')), original)
  assert.equal((first.stdout.match(/created /g) ?? []).length, 2)
  assert.equal((first.stdout.match(/skip /g) ?? []).length, 1)
  assert.equal((repeated.stdout.match(/skip /g) ?? []).length, 3)
  assert.doesNotMatch(repeated.stdout, /created /)
  for (const result of [first, repeated]) {
    assert.equal(result.stdout.split('@remix-run/component').length - 1, 1)
  }
})

test('an output path occupied by a file fails without altering that file', (t) => {
  const directory = project(t)
  const content = 'existing consumer file\n'
  writeFileSync(join(directory, 'components'), content)
  const result = run(directory, 'add', 'counter')

  assert.notEqual(result.status, 0)
  assert.match(result.stderr, /ENOTDIR/)
  assert.equal(readFileSync(join(directory, 'components'), 'utf8'), content)
  assert.deepEqual(readdirSync(directory), ['components'])
})
