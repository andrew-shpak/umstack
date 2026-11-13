import { access } from 'node:fs/promises'
import { workspacePackages } from './workspace-packages.mjs'

const failures = []
let checked = 0
for (const { directory: dir, manifest } of await workspacePackages()) {
  async function check(value, path) {
    if (typeof value === 'string' && value.startsWith('./')) {
      checked++
      try { await access(new URL(value, dir)) }
      catch { failures.push(`${manifest.name} ${path}: missing ${value}`) }
    } else if (value && typeof value === 'object') {
      for (const [key, target] of Object.entries(value)) await check(target, `${path}.${key}`)
    }
  }
  await check(manifest.exports, 'exports')
  for (const key of ['main', 'module', 'types', 'svelte', 'bin']) await check(manifest[key], key)
}
if (failures.length) throw new Error(`Package output validation failed:\n${failures.join('\n')}`)
console.log(`Verified ${checked} package entry points and declaration files.`)
