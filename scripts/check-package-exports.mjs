import { readdir, readFile, access } from 'node:fs/promises'

const failures = []
let checked = 0
for (const name of await readdir(new URL('../packages/', import.meta.url))) {
  const dir = new URL(`../packages/${name}/`, import.meta.url)
  const manifest = JSON.parse(await readFile(new URL('package.json', dir), 'utf8'))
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
