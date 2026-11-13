import { appendFile, readFile, writeFile } from 'node:fs/promises'
import { workspacePackages } from './workspace-packages.mjs'

const number = '(?:0|[1-9]\\d*)'
const identifier = `(?:${number}|\\d*[a-zA-Z-][a-zA-Z\\d-]*)`
const semver = new RegExp(`^(${number}\\.${number}\\.${number})(?:-${identifier}(?:\\.${identifier})*)?(?:\\+[a-zA-Z\\d-]+(?:\\.[a-zA-Z\\d-]+)*)?$`)
const dependencyFields = ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value)

/** Plan the entire release before changing any manifest. */
export function prepareNightly(packages, { now = new Date(), runId, runAttempt } = {}) {
  if (!(now instanceof Date) || !Number.isFinite(now.getTime()) || now.getUTCFullYear() < 1000 || now.getUTCFullYear() > 9999) {
    throw new Error('The nightly timestamp must be a valid date with a four-digit UTC year.')
  }
  for (const [name, value] of Object.entries({ GITHUB_RUN_ID: runId, GITHUB_RUN_ATTEMPT: runAttempt })) {
    if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value) || value.includes('\n')) {
      throw new Error(`${name} must be a positive integer without leading zeroes.`)
    }
  }
  const names = new Set()
  for (const { manifest } of packages) {
    if (!isObject(manifest) || typeof manifest.name !== 'string' || !manifest.name.trim()) {
      throw new Error('Every package manifest must have a nonempty name.')
    }
    if (names.has(manifest.name)) throw new Error(`Duplicate package name: ${manifest.name}`)
    names.add(manifest.name)
    if (manifest.private !== undefined && typeof manifest.private !== 'boolean') {
      throw new Error(`${manifest.name}: private must be a boolean.`)
    }
    for (const field of dependencyFields) {
      if (manifest[field] === undefined) continue
      if (!isObject(manifest[field]) || Object.values(manifest[field]).some(value => typeof value !== 'string')) {
        throw new Error(`${manifest.name}: ${field} must map dependency names to string versions.`)
      }
    }
  }
  const publicPackages = packages.filter(({ manifest }) => !manifest.private)
  if (!publicPackages.length) throw new Error('No public packages found for a nightly release.')
  const sourceVersion = publicPackages[0].manifest.version
  const match = typeof sourceVersion === 'string' && semver.exec(sourceVersion)
  if (!match || match[0] !== sourceVersion || match[1].split('.').some(part => !Number.isSafeInteger(Number(part)))) {
    throw new Error(`Invalid public package version: ${sourceVersion}`)
  }
  const mismatches = publicPackages.filter(({ manifest }) => manifest.version !== sourceVersion)
  if (mismatches.length) {
    throw new Error(`Public package versions must match ${sourceVersion}:\n${mismatches.map(({ manifest }) => `${manifest.name}: ${manifest.version}`).join('\n')}`)
  }
  const timestamp = now.toISOString().slice(0, 19).replace(/[-:T]/g, '')
  const version = `${match[1]}-nightly.${timestamp}.${runId}.${runAttempt}`
  const publishedNames = new Set(publicPackages.map(({ manifest }) => manifest.name))
  const prepared = packages.map(entry => {
    const manifest = structuredClone(entry.manifest)
    if (!manifest.private) manifest.version = version
    for (const field of dependencyFields) {
      for (const [name, specifier] of Object.entries(manifest[field] ?? {})) {
        if (publishedNames.has(name)) {
          manifest[field][name] = specifier.startsWith('workspace:') ? `workspace:${version}` : version
        }
      }
    }
    return { ...entry, manifest }
  })
  return { version, packageCount: publicPackages.length, packages: prepared }
}

/** Prepare the repository's packages and private workspace consumers in a disposable checkout. */
export async function prepareNightlyWorkspace(root = new URL('../', import.meta.url), options) {
  const packages = (await workspacePackages(root)).map(({ directory, manifest }) => ({
    url: new URL('package.json', directory), manifest,
  }))
  for (const path of ['package.json', 'playground/package.json']) {
    const url = new URL(path, root)
    let source
    try {
      source = await readFile(url, 'utf8')
    } catch (error) {
      if (error.code === 'ENOENT') continue
      throw error
    }
    packages.push({ url, manifest: JSON.parse(source) })
  }
  const prepared = prepareNightly(packages, options)
  for (const { url, manifest } of prepared.packages) {
    await writeFile(url, `${JSON.stringify(manifest, null, 2)}\n`)
  }
  return prepared
}

if (import.meta.main) {
  const release = await prepareNightlyWorkspace(undefined, {
    runId: process.env.GITHUB_RUN_ID,
    runAttempt: process.env.GITHUB_RUN_ATTEMPT,
  })
  console.log(`Prepared ${release.packageCount} packages for ${release.version} (nightly).`)
  if (process.env.GITHUB_OUTPUT) {
    await appendFile(process.env.GITHUB_OUTPUT, `version=${release.version}\n`)
  }
}
