import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFile, mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { pathToFileURL } from 'node:url'
import { prepareNightly, prepareNightlyWorkspace } from '../prepare-nightly.mjs'

const options = { now: new Date('2026-11-13T02:30:45Z'), runId: '123456', runAttempt: '1' }
const version = '0.1.0-nightly.20261113023045.123456.1'
const entry = (name, extra = {}) => ({ manifest: { name, version: '0.1.0', ...extra } })

test('all public packages share a unique UTC prerelease and inputs are not mutated', () => {
  const packages = [entry('@umstack/core'), entry('@umstack/react')]
  const before = structuredClone(packages)
  const release = prepareNightly(packages, {
    ...options, now: new Date('2026-11-12T21:30:45-05:00'),
  })
  assert.equal(release.version, version)
  assert.equal(release.packageCount, 2)
  assert.deepEqual(release.packages.map(({ manifest }) => manifest.version), [version, version])
  assert.deepEqual(packages, before)
  assert.notEqual(prepareNightly(packages, { ...options, runId: '123457' }).version, version)
  assert.notEqual(prepareNightly(packages, { ...options, runAttempt: '2' }).version, version)
})

test('existing prerelease and build metadata are replaced by the nightly suffix', () => {
  for (const source of ['0.1.0-rc.1', '0.1.0-0alpha+build.2', '0.1.0+build.2']) {
    assert.equal(prepareNightly([entry('@umstack/core', { version: source })], options).version, version)
  }
})

test('internal references pin the same nightly in every dependency field', () => {
  const release = prepareNightly([
    entry('@umstack/core'),
    entry('@umstack/react', {
      dependencies: { '@umstack/core': 'workspace:*', react: '^19.3.1' },
      devDependencies: { '@umstack/core': 'workspace:^' },
      optionalDependencies: { '@umstack/core': '^0.1.0' },
      peerDependencies: { '@umstack/core': '>=0.1.0', react: '^19.3.1' },
    }),
  ], options)
  const manifest = release.packages[1].manifest
  assert.deepEqual(manifest.dependencies, { '@umstack/core': `workspace:${version}`, react: '^19.3.1' })
  assert.deepEqual(manifest.devDependencies, { '@umstack/core': `workspace:${version}` })
  assert.deepEqual(manifest.optionalDependencies, { '@umstack/core': version })
  assert.deepEqual(manifest.peerDependencies, { '@umstack/core': version, react: '^19.3.1' })
})

test('private consumers keep their versions and private dependencies while following public nightlies', () => {
  const release = prepareNightly([
    entry('@umstack/core'),
    entry('private-helper', { private: true, version: 'unrelated' }),
    entry('playground', {
      private: true, version: '99.0.0',
      dependencies: { '@umstack/core': 'workspace:*', 'private-helper': 'workspace:*', external: '^1.0.0' },
    }),
  ], options)
  assert.equal(release.packageCount, 1)
  assert.equal(release.packages[1].manifest.version, 'unrelated')
  assert.equal(release.packages[2].manifest.version, '99.0.0')
  assert.deepEqual(release.packages[2].manifest.dependencies, {
    '@umstack/core': `workspace:${version}`, 'private-helper': 'workspace:*', external: '^1.0.0',
  })
})

test('invalid run metadata and dates fail closed', () => {
  const packages = [entry('@umstack/core')]
  for (const value of [undefined, '', '0', '-1', '01', '1.0', '1\n', '1\r', 1]) {
    assert.throws(() => prepareNightly(packages, { ...options, runId: value }), /GITHUB_RUN_ID/)
    assert.throws(() => prepareNightly(packages, { ...options, runAttempt: value }), /GITHUB_RUN_ATTEMPT/)
  }
  for (const now of [new Date(NaN), '2026-11-13', new Date('0999-01-01'), new Date('+010000-01-01')]) {
    assert.throws(() => prepareNightly(packages, { ...options, now }), /valid date/)
  }
})

test('invalid, duplicate, private-only, and unsynchronized manifests fail before producing a plan', () => {
  for (const source of ['01.1.0', '1.2', '1.2.3-01', '1.2.3\n', '9007199254740992.0.0', undefined]) {
    assert.throws(() => prepareNightly([entry('@umstack/core', { version: source })], options), /Invalid public package version/)
  }
  assert.throws(() => prepareNightly([entry('@umstack/core'), entry('@umstack/react', { version: '0.2.0' })], options), /Public package versions must match/)
  assert.throws(() => prepareNightly([entry('@umstack/core'), entry('@umstack/core')], options), /Duplicate package name/)
  assert.throws(() => prepareNightly([entry('private', { private: true })], options), /No public packages/)
  assert.throws(() => prepareNightly([entry('', {})], options), /nonempty name/)
  assert.throws(() => prepareNightly([entry('bad', { private: 'true' })], options), /private must be a boolean/)
  for (const dependencies of [null, [], 'bad', { core: 42 }]) {
    assert.throws(() => prepareNightly([entry('@umstack/core', { dependencies })], options), /dependencies must map/)
  }
})

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'umstack-nightly-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  await mkdir(join(root, 'scripts'))
  await mkdir(join(root, 'packages', 'core'), { recursive: true })
  await mkdir(join(root, 'packages', 'react'))
  await mkdir(join(root, 'packages', 'scratch'))
  await mkdir(join(root, 'playground'))
  const manifests = {
    'package.json': { name: 'workspace', private: true, version: '99.0.0', devDependencies: { '@umstack/core': 'workspace:*' } },
    'packages/core/package.json': entry('@umstack/core').manifest,
    'packages/react/package.json': entry('@umstack/react', { dependencies: { '@umstack/core': 'workspace:*' } }).manifest,
    'playground/package.json': { name: 'playground', private: true, dependencies: { '@umstack/react': 'workspace:*' } },
  }
  for (const [path, manifest] of Object.entries(manifests)) {
    await writeFile(join(root, path), `${JSON.stringify(manifest)}\n`)
  }
  await copyFile(new URL('../workspace-packages.mjs', import.meta.url), join(root, 'scripts', 'workspace-packages.mjs'))
  await writeFile(join(root, 'packages', 'README.md'), 'not a package')
  return { root, manifests, rootUrl: pathToFileURL(`${root}/`) }
}

test('workspace discovery rewrites public packages and private root/playground consumers', async t => {
  const { root, rootUrl } = await fixture(t)
  const release = await prepareNightlyWorkspace(rootUrl, options)
  assert.equal(release.packageCount, 2)
  for (const name of ['core', 'react']) {
    const manifest = JSON.parse(await readFile(join(root, 'packages', name, 'package.json'), 'utf8'))
    assert.equal(manifest.version, version)
  }
  const rootManifest = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))
  assert.equal(rootManifest.version, '99.0.0')
  assert.equal(rootManifest.devDependencies['@umstack/core'], `workspace:${version}`)
  const playground = JSON.parse(await readFile(join(root, 'playground/package.json'), 'utf8'))
  assert.equal(playground.version, undefined)
  assert.equal(playground.dependencies['@umstack/react'], `workspace:${version}`)
})

test('workspace failures leave every manifest unchanged', async t => {
  const { root, rootUrl, manifests } = await fixture(t)
  const badPath = join(root, 'packages', 'scratch', 'package.json')
  for (const content of ['{ invalid json', JSON.stringify(entry('mismatch', { version: '1.0.0' }).manifest)]) {
    await writeFile(badPath, content)
    await assert.rejects(prepareNightlyWorkspace(rootUrl, options))
    for (const [path, manifest] of Object.entries(manifests)) {
      assert.equal(await readFile(join(root, path), 'utf8'), `${JSON.stringify(manifest)}\n`)
    }
    assert.equal(await readFile(badPath, 'utf8'), content)
  }
  await rm(badPath)
  await assert.rejects(prepareNightlyWorkspace(rootUrl, { ...options, runId: '' }), /GITHUB_RUN_ID/)
  for (const [path, manifest] of Object.entries(manifests)) {
    assert.equal(await readFile(join(root, path), 'utf8'), `${JSON.stringify(manifest)}\n`)
  }
})

test('CLI prepares a disposable checkout and emits its exact version for downstream steps', async t => {
  const { root } = await fixture(t)
  await copyFile(new URL('../prepare-nightly.mjs', import.meta.url), join(root, 'scripts', 'prepare-nightly.mjs'))
  const output = join(root, 'github-output')
  const run = spawnSync(process.execPath, [join(root, 'scripts', 'prepare-nightly.mjs')], {
    encoding: 'utf8', env: { ...process.env, GITHUB_RUN_ID: '987', GITHUB_RUN_ATTEMPT: '2', GITHUB_OUTPUT: output },
  })
  assert.equal(run.status, 0, run.stderr)
  const manifest = JSON.parse(await readFile(join(root, 'packages', 'core', 'package.json'), 'utf8'))
  assert.match(manifest.version, /^0\.1\.0-nightly\.\d{14}\.987\.2$/)
  assert.equal(await readFile(output, 'utf8'), `version=${manifest.version}\n`)
  assert.match(run.stdout, /Prepared 2 packages/)
})

test('CLI rejects missing run metadata without touching manifests or an existing output', async t => {
  const { root, manifests } = await fixture(t)
  await copyFile(new URL('../prepare-nightly.mjs', import.meta.url), join(root, 'scripts', 'prepare-nightly.mjs'))
  const output = join(root, 'github-output')
  await writeFile(output, 'existing=true\n')
  const run = spawnSync(process.execPath, [join(root, 'scripts', 'prepare-nightly.mjs')], {
    encoding: 'utf8', env: { ...process.env, GITHUB_RUN_ID: '', GITHUB_RUN_ATTEMPT: '1', GITHUB_OUTPUT: output },
  })
  assert.notEqual(run.status, 0)
  assert.match(run.stderr, /GITHUB_RUN_ID/)
  assert.equal(await readFile(output, 'utf8'), 'existing=true\n')
  for (const [path, manifest] of Object.entries(manifests)) {
    assert.equal(await readFile(join(root, path), 'utf8'), `${JSON.stringify(manifest)}\n`)
  }
})
