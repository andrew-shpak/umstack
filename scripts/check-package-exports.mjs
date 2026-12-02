import { stat } from 'node:fs/promises'
import { workspacePackages } from './workspace-packages.mjs'

const failures = []
let checked = 0
for (const { directory: dir, manifest } of await workspacePackages()) {
  async function check(value, path, prefixedOnly) {
    if (typeof value === 'string' && (!prefixedOnly || value.startsWith('./'))) {
      checked++
      try {
        const entry = await stat(new URL(value, dir))
        if (!entry.isFile()) failures.push(`${manifest.name} ${path}: not a file: ${value}`)
      } catch {
        failures.push(`${manifest.name} ${path}: missing ${value}`)
      }
    } else if (value && typeof value === 'object') {
      for (const [key, target] of Object.entries(value)) await check(target, `${path}.${key}`, prefixedOnly)
    }
  }
  await check(manifest.exports, 'exports', true)
  for (const key of ['main', 'module', 'types', 'svelte', 'bin']) await check(manifest[key], key, false)
}
if (failures.length) throw new Error(`Package output validation failed:\n${failures.join('\n')}`)
console.log(`Verified ${checked} package entry points and declaration files.`)
