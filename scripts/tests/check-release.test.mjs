import assert from 'node:assert/strict'
import { copyFile, mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import test from 'node:test'
import { validateRelease } from '../check-release.mjs'
import { workspacePackages } from '../workspace-packages.mjs'

const entry = (name, version, extra = {}) => ({ manifest: { name, version, ...extra } })

test('stable releases use latest and ignore private package versions', () => {
  assert.deepEqual(validateRelease('v1.2.3', [entry('core', '1.2.3'), entry('site', '0.0.0', { private: true })]), {
    version: '1.2.3', distTag: 'latest', packageCount: 1,
  })
})

test('prereleases never update the stable npm channel', () => {
  for (const version of ['1.2.3-rc.1', '0.0.0-beta', '1.2.3-0', '1.2.3-0alpha']) {
    assert.equal(validateRelease(`v${version}`, [entry('core', version)]).distTag, 'next')
  }
})

test('invalid or ambiguous tags fail closed', () => {
  for (const tag of [undefined, '', '1.2.3', 'v1', 'v1.2.3.4', 'v01.2.3', 'v1.2.3-01', 'v1.2.3-rc..1', 'v1.2.3+build', 'v1.2.3\n']) {
    assert.throws(() => validateRelease(tag, [entry('core', '1.2.3')]), /Expected a release tag/)
  }
})

test('all mismatched public packages are reported before any publish', () => {
  assert.throws(() => validateRelease('v1.2.3', [entry('core', '1.2.3'), entry('web', '1.2.2'), entry('cli', '2.0.0')]),
    /web: 1\.2\.2\ncli: 2\.0\.0/)
  assert.throws(() => validateRelease('v1.2.3', [entry('private', '1.2.3', { private: true })]), /No public packages/)
})

test('package discovery ignores non-packages and surfaces malformed manifests', async t => {
  const root = await mkdtemp(join(tmpdir(), 'umstack-packages-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  await mkdir(join(root, 'packages', 'core'), { recursive: true })
  await mkdir(join(root, 'packages', 'scratch'))
  await writeFile(join(root, 'packages', 'README.md'), 'not a package')
  await writeFile(join(root, 'packages', 'core', 'package.json'), JSON.stringify({ name: 'core', version: '1.2.3' }))
  const rootUrl = pathToFileURL(`${root}/`)
  const packages = await workspacePackages(rootUrl)
  assert.equal(packages.length, 1)
  assert.equal(packages[0].manifest.name, 'core')
  assert.equal(packages[0].directory.href, pathToFileURL(`${root}/packages/core/`).href)
  await writeFile(join(root, 'packages', 'scratch', 'package.json'), '{ broken')
  await assert.rejects(workspacePackages(rootUrl), SyntaxError)
})

test('CLI writes a validated channel and leaves output untouched on failure', async t => {
  const root = await mkdtemp(join(tmpdir(), 'umstack-release-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const output = join(root, 'output')
  await mkdir(join(root, 'scripts'))
  await mkdir(join(root, 'packages', 'core'), { recursive: true })
  await writeFile(join(root, 'packages', 'core', 'package.json'), JSON.stringify({ name: 'core', version: '1.2.3' }))
  for (const file of ['check-release.mjs', 'workspace-packages.mjs']) {
    await copyFile(new URL(`../${file}`, import.meta.url), join(root, 'scripts', file))
  }
  const run = tag => spawnSync(process.execPath, [join(root, 'scripts', 'check-release.mjs')], {
    encoding: 'utf8', env: { ...process.env, GITHUB_REF_NAME: tag, GITHUB_OUTPUT: output },
  })
  const success = run('v1.2.3')
  assert.equal(success.status, 0, success.stderr)
  const content = await readFile(output, 'utf8')
  assert.equal(content, 'dist-tag=latest\n')
  const failure = run('v999.0.0')
  assert.notEqual(failure.status, 0)
  assert.match(failure.stderr, /does not match package versions/)
  assert.equal(await readFile(output, 'utf8'), content)
})
