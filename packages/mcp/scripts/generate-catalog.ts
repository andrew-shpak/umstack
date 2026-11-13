import { cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { dirname, extname, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { registry } from '../../../playground/src/registry.ts'
import { frameworkIds } from '../src/catalog-types.ts'
import type { Catalog, ComponentInfo, FrameworkInfo, SourceFile } from '../src/catalog-types.ts'

const root = fileURLToPath(new URL('../../../', import.meta.url))
const out = resolve(root, 'packages/mcp/dist')
const read = (path: string) => readFile(path, 'utf8')
const metadata = new Map(registry.map(entry => [entry.slug, entry]))
const components = new Map<string, ComponentInfo>()
const frameworks: FrameworkInfo[] = []
const sourceCache = new Map<string, Promise<SourceFile[]>>()
const kebab = (name: string) => name.replace(/^Um(?=[A-Z])/, '')
  .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
  .replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()

async function resolveModule(importer: string, specifier: string): Promise<string> {
  const path = resolve(dirname(importer), specifier)
  const stem = path.replace(/\.js$/, '')
  const candidates = extname(path) && !path.endsWith('.js')
    ? [path]
    : [`${stem}.ts`, `${stem}.tsx`, `${stem}/index.ts`, path]
  for (const candidate of candidates) {
    try {
      await read(candidate)
      return candidate
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
    }
  }
  throw new Error(`Cannot resolve ${specifier} from ${relative(root, importer)}`)
}

// Follow local source imports so .vue/.svelte wrappers also include their public props.
// Never load UI modules: reading text keeps DOM and framework runtimes out of the server.
async function collectSources(entry: string): Promise<SourceFile[]> {
  const cached = sourceCache.get(entry)
  if (cached) return cached
  const promise = (async () => {
    const files = new Map<string, SourceFile>()
    const queue = [entry]
    for (let cursor = 0; cursor < queue.length; cursor++) {
      const path = queue[cursor]
      if (files.has(path)) continue
      const content = await read(path)
      files.set(path, { path: relative(root, path).split(sep).join('/'), content })
      for (const match of content.matchAll(/(?:from\s*|import\s*)['"]([^'"]+)['"]/g)) {
        if (match[1].startsWith('.')) queue.push(await resolveModule(path, match[1]))
      }
    }
    return [...files.values()]
  })()
  sourceCache.set(entry, promise)
  return promise
}

for (const id of frameworkIds) {
  const directory = resolve(root, 'packages', id)
  const manifest = JSON.parse(await read(resolve(directory, 'package.json')))
  const info: FrameworkInfo = {
    id,
    packageName: manifest.name,
    version: manifest.version,
    peerDependencies: manifest.peerDependencies ?? {},
    exports: Object.keys(manifest.exports).map(key => key === '.' ? manifest.name : `${manifest.name}/${key.slice(2)}`),
    setup: '',
  }
  const install = [manifest.name, '@umstack/core', ...Object.keys(info.peerDependencies)]
  info.setup = [
    `# ${manifest.name} ${manifest.version}`,
    '',
    `Install this release: pnpm add ${install.map(name => `'${name}@${name === '@umstack/core' || name === manifest.name ? manifest.version : info.peerDependencies[name]}'`).join(' ')}`,
    '',
    'Import the shared styles once at the application entry: import \'@umstack/core/css\'. This includes theme tokens and component styles; the optional reset is a separate import: \'@umstack/core/css/preflight\'.',
    'Set data-theme="light" or data-theme="dark" on an ancestor to select the theme. Scope application resets: unlayered rules override the library\'s layered CSS.',
    id === 'web'
      ? "Import '@umstack/web' in client-side code to register um-* custom elements. The Web package imports shared styles automatically. Use documented attributes/properties and um-* DOM events; do not import this DOM runtime on the server."
      : `Import named components from '${manifest.name}', or use an explicit subpath from the exports list. Adapters differ in their props and implementation: use get_component for this framework before writing code.`,
    id === 'remix'
      ? 'Remix 3 uses @remix-run/component, not React. Components receive Handle<Props> and return a zero-argument render closure reading handle.props. Read initial setup options from handle.props.setup; context providers use Handle<Props, ContextValue>. Follow the actual Setup/Props interfaces; mutate local state and call handle.update(). Use mix/ref with abortable DOM listeners as shown by the source.'
      : 'Use the host framework\'s state and lifecycle model. The existence of an export does not establish feature parity across adapters.',
    'Use list_components with this framework to discover available exports. get_component returns the exact exported symbol, valid import path and source snapshot for this release.',
    'The catalog is bundled at build time. It never reads or changes the consuming project, installs dependencies, or fetches current package versions.',
  ].join('\n\n')
  frameworks.push(info)
  const barrel = resolve(directory, 'src/index.ts')
  for (const match of (await read(barrel)).matchAll(/export\s*\{([^}]+)\}\s*from\s*['"]([^'"]+)['"]/g)) {
    if (!match[2].startsWith('.')) continue
    const file = await resolveModule(barrel, match[2])
    const files = await collectSources(file)
    for (const declaration of match[1].split(',')) {
      const item = declaration.trim()
      if (!item || item.startsWith('type ')) continue
      const exportName = item.split(/\s+as\s+/).at(-1)!
      if (!/^[A-Z]/.test(exportName)) continue
      const slug = kebab(exportName)
      const doc = metadata.get(slug)
      const component = components.get(slug) ?? {
        slug,
        name: exportName.replace(/^Um(?=[A-Z])/, ''),
        description: doc?.description ?? `${exportName.replace(/^Um(?=[A-Z])/, '')} public component export.`,
        category: doc?.category ?? 'Related components',
        ...(doc ? { documentationStatus: doc.status } : {}),
        implementations: {},
      }
      const moduleName = file.split(sep).at(-1)!.replace(/\.(tsx?|vue|svelte)$/, '').replace(/\.component$/, '').replace(/^um-/, '')
      const subpath = `${manifest.name}/${moduleName}`
      component.implementations[id] = {
        exportName,
        importPath: info.exports.includes(subpath) ? subpath : manifest.name,
        files,
      }
      components.set(slug, component)
    }
  }
}

const guides: Catalog['guides'] = []
for (const filename of (await readdir(resolve(root, 'docs/components'))).sort()) {
  if (!filename.endsWith('.md')) continue
  const content = await read(resolve(root, 'docs/components', filename))
  guides.push({ slug: filename.slice(0, -3), title: content.match(/^#\s+(.+)$/m)?.[1] ?? filename, content })
}
for (const slug of ['heroui-parity', 'umsystem-style-provenance']) {
  const content = await read(resolve(root, 'docs', `${slug}.md`))
  guides.push({ slug, title: content.match(/^#\s+(.+)$/m)?.[1] ?? slug, content })
}
guides.push({ slug: 'shared-types', title: 'Shared public types', content: await read(resolve(root, 'packages/core/src/types.ts')) })
guides.push({ slug: 'theme', title: 'Theme tokens and light/dark selectors', content: await read(resolve(root, 'packages/core/src/css/theme.css')) })

const manifest = JSON.parse(await read(resolve(root, 'packages/mcp/package.json')))
const catalog: Catalog = { version: manifest.version, frameworks, components: [...components.values()].sort((a, b) => a.slug.localeCompare(b.slug)), guides }
await mkdir(out, { recursive: true })
await writeFile(resolve(out, 'catalog.json'), `${JSON.stringify(catalog)}\n`)
await cp(resolve(root, 'skills'), resolve(out, 'skills'), { recursive: true })
await cp(resolve(root, 'LICENSE'), resolve(out, 'LICENSE'))
console.log(`Bundled ${catalog.components.length} component exports across ${frameworks.length} frameworks, ${guides.length} guides, and consumer skills.`)
