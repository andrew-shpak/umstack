import { readFile } from 'node:fs/promises'
import { dirname, extname, resolve } from 'node:path'

export function componentSlug(name: string) {
  return name.replace(/^Um(?=[A-Z])/, '')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
}

export async function resolveComponentModule(importer: string, specifier: string) {
  const path = resolve(dirname(importer), specifier)
  const stem = path.replace(/\.js$/, '')
  const candidates = extname(path) && !path.endsWith('.js')
    ? [path]
    : [`${stem}.ts`, `${stem}.tsx`, `${stem}/index.ts`, path]
  for (const candidate of candidates) {
    try {
      await readFile(candidate)
      return candidate
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
    }
  }
  throw new Error(`Cannot resolve ${specifier} from ${importer}`)
}

interface ComponentExport {
  exportName: string
  file: string
}

// Read workspace barrels as text so discovery can also run before the adapters
// build, without importing DOM or framework runtimes into Node.
export async function readComponentExports(barrel: string): Promise<ComponentExport[]> {
  const source = await readFile(barrel, 'utf8')
  const results: ComponentExport[] = []
  for (const match of source.matchAll(/^export\s+(?:\{([^}]+)\}|\*)\s+from\s+['"](\.[^'"]+)['"]/gm)) {
    const [, declarations, specifier] = match
    if (specifier === undefined) continue
    const file = await resolveComponentModule(barrel, specifier)
    if (declarations === undefined) {
      results.push(...await readComponentExports(file))
      continue
    }
    for (const declaration of declarations.split(',')) {
      const item = declaration.trim()
      if (item.startsWith('type ')) continue
      const exportName = item.split(/\s+as\s+/).at(-1)!
      if (/^[A-Z]\w*$/.test(exportName)) results.push({ exportName, file })
    }
  }
  for (const match of source.matchAll(/^export\s+(?:class|function|const)\s+([A-Z]\w*)/gm)) {
    const exportName = match[1]
    if (exportName) results.push({ exportName, file: barrel })
  }
  return results
}
