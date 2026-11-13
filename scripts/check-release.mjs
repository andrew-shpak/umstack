import { appendFile } from 'node:fs/promises'
import { workspacePackages } from './workspace-packages.mjs'

const number = '(?:0|[1-9]\\d*)'
const identifier = `(?:${number}|\\d*[a-zA-Z-][a-zA-Z\\d-]*)`
const releaseTag = new RegExp(`^v(${number}\\.${number}\\.${number}(?:-${identifier}(?:\\.${identifier})*)?)$`)

/** Keep prereleases available for testing without replacing the stable npm tag. */
export function releaseDistTag(version) {
  return version.includes('-') ? 'next' : 'latest'
}

/** Fail before publishing if any public package differs from the release tag. */
export function validateRelease(tag, packages) {
  const version = releaseTag.exec(tag ?? '')?.[1]
  if (!version) throw new Error('Expected a release tag such as v1.2.3 or v1.2.3-rc.1 (without build metadata).')
  const publishable = packages.filter(({ manifest }) => !manifest.private)
  if (!publishable.length) throw new Error('No public packages found for this release.')
  const mismatches = publishable
    .filter(({ manifest }) => manifest.version !== version)
    .map(({ manifest }) => `${manifest.name}: ${manifest.version}`)
  if (mismatches.length) {
    throw new Error(`Release ${tag} does not match package versions:\n${mismatches.join('\n')}`)
  }
  return { version, distTag: releaseDistTag(version), packageCount: publishable.length }
}

if (import.meta.main) {
  const release = validateRelease(process.env.GITHUB_REF_NAME, await workspacePackages())
  console.log(`Validated ${release.packageCount} packages for ${release.version} (${release.distTag}).`)
  if (process.env.GITHUB_OUTPUT) {
    await appendFile(process.env.GITHUB_OUTPUT, `dist-tag=${release.distTag}\n`)
  }
}
