import { McpServer } from '@modelcontextprotocol/server'
import type { SdkLogger } from '@modelcontextprotocol/server'
import { z } from 'zod'
import { frameworkIds } from './catalog-types.js'
import type { Catalog, ComponentInfo } from './catalog-types.js'

export type { Catalog } from './catalog-types.js'
export type { SdkLogger } from '@modelcontextprotocol/server'

export interface CreateServerOptions {
  /** Sink for MCP SDK diagnostics. Defaults to `stderrLogger` so stdio `stdout` framing stays clean. */
  logger?: SdkLogger
}

/** Routes MCP SDK diagnostics (including `debug`) to stderr so stdio JSON-RPC frames are never corrupted. */
export const stderrLogger: SdkLogger = {
  debug: (...args) => console.error(...args),
  warn: (...args) => console.error(...args),
}

const frameworkSchema = z.enum(frameworkIds)
const slugSchema = z.string().min(1).max(100)
const querySchema = z.string().max(200).optional()
const readOnlyAnnotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
}

function result(value: unknown) {
  return { content: [{ type: 'text' as const, text: JSON.stringify(value, null, 2) }] }
}

function failure(message: string) {
  return { content: [{ type: 'text' as const, text: message }], isError: true }
}

function summarize(component: ComponentInfo) {
  const { implementations, ...metadata } = component
  return { ...metadata, frameworks: Object.keys(implementations) }
}

function searchIndex<T>(values: T[], fields: (value: T) => string[]) {
  return values.map(value => ({ value, fields: fields(value).map(field => field.toLowerCase()) }))
}

function matches(query: string, fields: string[]) {
  return !query || fields.some(field => field.includes(query))
}

/** Create a read-only server from the catalog shipped with this package. */
export function createServer(catalog: Catalog, options: CreateServerOptions = {}) {
  const componentEntries = catalog.components.map(component => ({
    component,
    summary: summarize(component),
    category: component.category.toLowerCase(),
  }))
  const componentSearch = searchIndex(componentEntries, ({ component }) => [component.slug, component.name, component.description])
  const guideSearch = searchIndex(catalog.guides.map(({ slug, title, content }) => ({
    summary: { slug, title },
    slug, title, content,
  })), guide => [guide.slug, guide.title, guide.content])
  const components = new Map(componentEntries.map(entry => [entry.component.slug, entry]))
  const frameworks = new Map(catalog.frameworks.map(framework => [framework.id, framework]))
  const guides = new Map(catalog.guides.map(guide => [guide.slug, guide]))
  const summary = {
    version: catalog.version,
    frameworks: catalog.frameworks.map(({ id, packageName, version }) => ({ id, packageName, version })),
    components: componentEntries.map(entry => entry.summary),
    guides: guideSearch.map(entry => entry.value.summary),
  }

  const server = new McpServer(
    { name: '@umstack/mcp', version: catalog.version },
    {
      instructions: 'Use list_components to find actual framework availability, then get_component with an explicit framework. Sources are implementation context, not standalone files; use the published package imports. Read get_setup and relevant guides before integrating. This server only reads its bundled catalog.',
      logger: options.logger ?? stderrLogger,
    },
  )

  server.registerTool('list_components', {
    description: 'Find umstack components by text, framework availability, or category. Returns metadata without implementation source.',
    inputSchema: z.object({
      query: querySchema,
      framework: frameworkSchema.optional(),
      category: z.string().max(100).optional(),
    }).strict(),
    annotations: readOnlyAnnotations,
  }, ({ query, framework, category }) => {
    const search = query?.trim().toLowerCase() ?? ''
    const categoryFilter = category ? category.trim().toLowerCase() : undefined
    return result(componentSearch.filter(({ value, fields }) =>
      (!framework || !!value.component.implementations[framework])
      && (categoryFilter === undefined || value.category === categoryFilter)
      && matches(search, fields),
    ).map(({ value }) => value.summary))
  })

  server.registerTool('get_component', {
    description: 'Read one component and its exact implementation source for an explicitly chosen framework. Availability does not imply feature parity across frameworks.',
    inputSchema: z.object({ slug: slugSchema, framework: frameworkSchema }).strict(),
    annotations: readOnlyAnnotations,
  }, ({ slug, framework }) => {
    const entry = components.get(slug)
    if (!entry) return failure(`Unknown component: ${slug}. Use list_components to find an exact slug.`)
    const implementation = entry.component.implementations[framework]
    if (!implementation) return failure(`Component ${slug} is not available for ${framework}. Available frameworks: ${entry.summary.frameworks.join(', ') || 'none'}.`)
    return result({ ...entry.summary, framework, implementation })
  })

  server.registerTool('get_setup', {
    description: 'Read installation, peer dependencies, public exports, and setup guidance for one umstack framework package.',
    inputSchema: z.object({ framework: frameworkSchema }).strict(),
    annotations: readOnlyAnnotations,
  }, ({ framework }) => {
    const info = frameworks.get(framework)
    return info ? result(info) : failure(`Framework ${framework} is not included in this catalog.`)
  })

  server.registerTool('list_guides', {
    description: 'Find bundled integration and component guides. Returns titles and slugs without full guide content.',
    inputSchema: z.object({ query: querySchema }).strict(),
    annotations: readOnlyAnnotations,
  }, ({ query }) => {
    const search = query?.trim().toLowerCase() ?? ''
    return result(guideSearch.filter(({ fields }) => matches(search, fields)).map(({ value }) => value.summary))
  })

  server.registerTool('get_guide', {
    description: 'Read a bundled guide by exact slug from list_guides.',
    inputSchema: z.object({ slug: slugSchema }).strict(),
    annotations: readOnlyAnnotations,
  }, ({ slug }) => {
    const guide = guides.get(slug)
    return guide ? result(guide) : failure(`Unknown guide: ${slug}. Use list_guides to find an exact slug.`)
  })

  server.registerResource('catalog', 'umstack://catalog', {
    description: 'Compact umstack catalog: components, actual framework availability, and guide titles. Contains no implementation source.',
    mimeType: 'application/json',
  }, uri => ({ contents: [{ uri: uri.href, mimeType: 'application/json', text: JSON.stringify(summary, null, 2) }] }))

  for (const framework of catalog.frameworks) {
    server.registerResource(`setup-${framework.id}`, `umstack://setup/${framework.id}`, {
      description: `Installation and setup for ${framework.packageName}`,
      mimeType: 'application/json',
    }, uri => ({ contents: [{ uri: uri.href, mimeType: 'application/json', text: JSON.stringify(framework, null, 2) }] }))
  }

  for (const guide of catalog.guides) {
    server.registerResource(`guide-${guide.slug}`, `umstack://guide/${guide.slug}`, {
      description: guide.title,
      mimeType: 'text/markdown',
    }, uri => ({ contents: [{ uri: uri.href, mimeType: 'text/markdown', text: guide.content }] }))
  }

  return server
}
