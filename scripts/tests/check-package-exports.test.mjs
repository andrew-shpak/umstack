import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFile, mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

test('package output validation checks unprefixed entry paths and rejects directories', async t => {
  const root = await mkdtemp(join(tmpdir(), 'umstack-exports-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const scripts = join(root, 'scripts')
  const pkg = join(root, 'packages', 'example')
  await mkdir(scripts)
  await mkdir(join(pkg, 'dist'), { recursive: true })
  for (const name of ['check-package-exports.mjs', 'workspace-packages.mjs']) {
    await copyFile(new URL(`../${name}`, import.meta.url), join(scripts, name))
  }
  await writeFile(join(pkg, 'package.json'), JSON.stringify({
    name: 'example',
    main: 'dist/index.js',
    bin: { example: 'dist/cli.js' },
    exports: { '.': './dist' },
  }))
  const run = () => spawnSync(process.execPath, [join(scripts, 'check-package-exports.mjs')], {
    encoding: 'utf8',
  })

  const failed = run()
  assert.notEqual(failed.status, 0)
  assert.match(failed.stderr, /main: missing dist\/index\.js/)
  assert.match(failed.stderr, /bin\.example: missing dist\/cli\.js/)
  assert.match(failed.stderr, /not a file: \.\/dist/)

  for (const name of ['index.js', 'cli.js']) await writeFile(join(pkg, 'dist', name), '')
  await writeFile(join(pkg, 'package.json'), JSON.stringify({
    name: 'example',
    main: 'dist/index.js',
    bin: { example: 'dist/cli.js' },
    exports: { '.': './dist/index.js' },
  }))
  const passed = run()
  assert.equal(passed.status, 0, passed.stderr)
  assert.match(passed.stdout, /Verified 3 package entry points/)
})
