import { McpServer } from '@modelcontextprotocol/server'
import { z } from 'zod'
import { frameworkIds } from './catalog-types.js'
import type { Catalog, ComponentInfo } from './catalog-types.js'

export type { Catalog } from './catalog-types.js'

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

function matches(query: string | undefined, ...fields: string[]) {
  const search = query?.trim().toLowerCase()
  return !search || fields.some(field => field.toLowerCase().includes(search))
}

/** Create a read-only server from the catalog shipped with this package. */
export function createServer(catalog: Catalog) {
  const components = new Map(catalog.components.map(component => [component.slug, component]))
  const frameworks = new Map(catalog.frameworks.map(framework => [framework.id, framework]))
  const guides = new Map(catalog.guides.map(guide => [guide.slug, guide]))
  const summary = {
    version: catalog.version,
    frameworks: catalog.frameworks.map(({ id, packageName, version }) => ({ id, packageName, version })),
    components: catalog.components.map(summarize),
    guides: catalog.guides.map(({ slug, title }) => ({ slug, title })),
  }

  const server = new McpServer(
    { name: '@umstack/mcp', version: catalog.version },
    { instructions: 'Use list_components to find actual framework availability, then get_component with an explicit framework. Sources are implementation context, not standalone files; use the published package imports. Read get_setup and relevant guides before integrating. This server only reads its bundled catalog.' },
  )

  server.registerTool('list_components', {
    description: 'Find umstack components by text, framework availability, or category. Returns metadata without implementation source.',
    inputSchema: z.object({
      query: querySchema,
      framework: frameworkSchema.optional(),
      category: z.string().max(100).optional(),
    }).strict(),
    annotations: readOnlyAnnotations,
  }, ({ query, framework, category }) => result(catalog.components.filter(component =>
    (!framework || !!component.implementations[framework])
    && (!category || component.category.toLowerCase() === category.trim().toLowerCase())
    && matches(query, component.slug, component.name, component.description),
  ).map(summarize)))

  server.registerTool('get_component', {
    description: 'Read one component and its exact implementation source for an explicitly chosen framework. Availability does not imply feature parity across frameworks.',
    inputSchema: z.object({ slug: slugSchema, framework: frameworkSchema }).strict(),
    annotations: readOnlyAnnotations,
  }, ({ slug, framework }) => {
    const component = components.get(slug)
    if (!component) return failure(`Unknown component: ${slug}. Use list_components to find an exact slug.`)
    const implementation = component.implementations[framework]
    if (!implementation) return failure(`Component ${slug} is not available for ${framework}. Available frameworks: ${Object.keys(component.implementations).join(', ') || 'none'}.`)
    return result({ ...summarize(component), framework, implementation })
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
  }, ({ query }) => result(catalog.guides
    .filter(guide => matches(query, guide.slug, guide.title, guide.content))
    .map(({ slug, title }) => ({ slug, title }))))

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
