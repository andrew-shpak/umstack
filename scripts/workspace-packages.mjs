import { readdir, readFile } from 'node:fs/promises'

/** Discover the package manifests used by export checks and releases. */
export async function workspacePackages(root = new URL('../', import.meta.url)) {
  const packages = new URL('packages/', root)
  const entries = await readdir(packages, { withFileTypes: true })
  const manifests = await Promise.all(entries.filter(entry => entry.isDirectory()).map(async entry => {
    const directory = new URL(`${entry.name}/`, packages)
    try {
      const manifest = JSON.parse(await readFile(new URL('package.json', directory), 'utf8'))
      return { directory, manifest }
    } catch (error) {
      if (error.code === 'ENOENT') return null
      throw error
    }
  }))
  return manifests.filter(Boolean)
}
