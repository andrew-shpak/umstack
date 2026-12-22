import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import { Client, InMemoryTransport } from '@modelcontextprotocol/client'
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio'
import { createServer, stderrLogger } from '../dist/server.js'
import { frameworkIds } from '../src/catalog-types.ts'
import type { Catalog } from '../src/catalog-types.ts'

const source = 'export function Pagination() { return "pagination" }'
const catalog: Catalog = {
  version: '0.1.0',
  frameworks: frameworkIds.map(id => ({
    id, packageName: `@umstack/${id}`, version: '0.1.0',
    peerDependencies: {}, exports: ['.', './pagination'], setup: `Install @umstack/${id}`,
  })),
  components: [{
    slug: 'pagination', name: 'Pagination', description: 'Navigate result pages', category: 'Navigation',
    implementations: {
      web: { exportName: 'UmPagination', importPath: '@umstack/web', files: [{ path: 'packages/web/src/components/pagination.ts', content: source }] },
      remix: { exportName: 'Pagination', importPath: '@umstack/remix/pagination', files: [{ path: 'packages/remix/src/pagination.tsx', content: source }] },
    },
  }],
  guides: [{ slug: 'pagination', title: 'Pagination contract', content: '# Pagination\nAccessible page navigation.' }],
}

async function withClient(run: (client: Client) => Promise<void>, input: Catalog = catalog) {
  const server = createServer(input)
  const client = new Client({ name: 'umstack-mcp-test', version: '0.1.0' })
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
  try {
    await Promise.all([server.connect(serverTransport), client.connect(clientTransport)])
    await run(client)
  } finally {
    await client.close()
    await server.close()
  }
}

function textContent(result: { content?: unknown }) {
  assert.ok(Array.isArray(result.content))
  const first = result.content[0] as { type: string; text: string }
  assert.equal(first.type, 'text')
  return first.text
}

test('all tools are discoverable, read-only, and require an explicit framework for source', async () => {
  await withClient(async client => {
    const { tools } = await client.listTools()
    assert.deepEqual(tools.map(tool => tool.name).sort(), ['get_component', 'get_guide', 'get_setup', 'list_components', 'list_guides'])
    for (const tool of tools) {
      assert.equal(tool.annotations?.readOnlyHint, true)
      assert.equal(tool.annotations?.destructiveHint, false)
      assert.equal(tool.annotations?.openWorldHint, false)
    }
    const component = tools.find(tool => tool.name === 'get_component')!
    assert.deepEqual(component.inputSchema.required, ['slug', 'framework'])
    assert.equal(component.inputSchema.additionalProperties, false)
  })
})

test('component discovery filters actual availability and never includes implementation source', async () => {
  await withClient(async client => {
    const found = await client.callTool({ name: 'list_components', arguments: { query: 'PAGES', category: 'navigation', framework: 'web' } })
    const entries = JSON.parse(textContent(found))
    assert.equal(entries.length, 1)
    assert.deepEqual(entries[0].frameworks, ['web', 'remix'])
    assert.ok(!('implementations' in entries[0]))
    assert.ok(!textContent(found).includes(source))
    for (const framework of ['angular', 'react']) {
      const unavailable = await client.callTool({ name: 'list_components', arguments: { framework } })
      assert.deepEqual(JSON.parse(textContent(unavailable)), [])
    }
  })
})

test('indexed discovery preserves field boundaries, order, and normalized filters', async () => {
  const input: Catalog = {
    ...catalog,
    components: [
      ...catalog.components,
      { slug: 'alpha', name: 'Beta', description: 'Other control', category: 'Navigation', implementations: {} },
      { slug: 'footer', name: 'Footer', description: 'A page landmark', category: 'Layout', implementations: {} },
    ],
    guides: [
      ...catalog.guides,
      { slug: 'alpha', title: 'Beta', content: 'A separate guide' },
    ],
  }
  await withClient(async client => {
    const list = async (name: string, args: Record<string, string>) =>
      JSON.parse(textContent(await client.callTool({ name, arguments: args })))

    assert.deepEqual((await list('list_components', { query: '  PAGES  ', category: '  NAVIGATION  ' })).map((entry: { slug: string }) => entry.slug), ['pagination'])
    assert.deepEqual((await list('list_components', { query: '   ' })).map((entry: { slug: string }) => entry.slug), ['pagination', 'alpha', 'footer'])
    assert.deepEqual((await list('list_components', { category: 'navigation' })).map((entry: { slug: string }) => entry.slug), ['pagination', 'alpha'])
    assert.deepEqual(await list('list_components', { query: 'alpha beta' }), [])
    assert.deepEqual(await list('list_components', { category: '   ' }), [])
    assert.deepEqual(await list('list_components', { framework: 'web', category: 'layout' }), [])
    assert.deepEqual(await list('list_guides', { query: '  ACCESSIBLE  ' }), [{ slug: 'pagination', title: 'Pagination contract' }])
    assert.deepEqual(await list('list_guides', { query: 'alpha beta' }), [])
    assert.deepEqual(await list('list_guides', { query: '  ' }), [
      { slug: 'pagination', title: 'Pagination contract' },
      { slug: 'alpha', title: 'Beta' },
    ])
  }, input)
})

test('repeated guide searches reuse normalized catalog text', async () => {
  const content = 'Unique Search Payload: Accessible Navigation'
  const input: Catalog = { ...catalog, guides: [{ slug: 'search-test', title: 'Search test', content }] }
  const original = String.prototype.toLowerCase
  let normalizations = 0
  String.prototype.toLowerCase = function () {
    if (String(this) === content) normalizations++
    return original.call(this)
  }
  try {
    await withClient(async client => {
      for (const query of ['accessible', ' NAVIGATION ', 'missing', 'unique']) {
        const result = await client.callTool({ name: 'list_guides', arguments: { query } })
        assert.equal(JSON.parse(textContent(result)).length, query === 'missing' ? 0 : 1)
      }
    }, input)
    assert.equal(normalizations, 1)
  } finally {
    String.prototype.toLowerCase = original
  }
})

test('independent servers keep search metadata and implementation source scoped to their catalogs', async () => {
  const component = catalog.components[0]!
  const { slug, implementations: { remix } } = component
  assert.ok(remix)
  const replacementSource = 'export function Pagination() { return "replacement pagination" }'
  const replacement: Catalog = {
    ...catalog,
    components: [{
      ...component,
      description: 'Replacement adapter documentation',
      implementations: {
        remix: {
          ...remix,
          files: [{ ...remix.files[0]!, content: replacementSource }],
        },
      },
    }],
  }

  await withClient(async original => {
    await withClient(async current => {
      const search = (client: Client) => client.callTool({
        name: 'list_components', arguments: { query: 'replacement', framework: 'remix' },
      })
      const getComponent = (client: Client) => client.callTool({
        name: 'get_component', arguments: { slug, framework: 'remix' },
      })

      const [originalSearch, currentSearch, originalComponent, currentComponent] = await Promise.all([
        search(original), search(current), getComponent(original), getComponent(current),
      ])
      assert.deepEqual(JSON.parse(textContent(originalSearch)), [])
      assert.deepEqual(JSON.parse(textContent(currentSearch)).map((entry: { slug: string }) => entry.slug), [slug])
      assert.equal(JSON.parse(textContent(originalComponent)).implementation.files[0].content, source)
      assert.equal(JSON.parse(textContent(currentComponent)).implementation.files[0].content, replacementSource)
    }, replacement)
  })
})

test('component retrieval returns exact source and errors for unavailable or unknown components', async () => {
  await withClient(async client => {
    const found = await client.callTool({ name: 'get_component', arguments: { slug: 'pagination', framework: 'remix' } })
    const component = JSON.parse(textContent(found))
    assert.equal(component.implementation.importPath, '@umstack/remix/pagination')
    assert.equal(component.implementation.files[0].content, source)
    for (const args of [{ slug: 'pagination', framework: 'angular' }, { slug: 'missing', framework: 'web' }]) {
      const failed = await client.callTool({ name: 'get_component', arguments: args })
      assert.equal(failed.isError, true)
    }
  })
})

test('strict schemas reject malformed input and unknown framework values', async () => {
  await withClient(async client => {
    for (const args of [
      { slug: 'pagination' },
      { slug: 'pagination', framework: 'unknown' },
      { slug: 'pagination', framework: 'web', path: '/etc/passwd' },
      { slug: '', framework: 'web' },
    ]) {
      const failed = await client.callTool({ name: 'get_component', arguments: args })
      assert.equal(failed.isError, true)
    }
  })
})

test('guides, setup, and resources return catalog content through MCP', async () => {
  await withClient(async client => {
    const setup = await client.callTool({ name: 'get_setup', arguments: { framework: 'remix' } })
    assert.equal(JSON.parse(textContent(setup)).setup, 'Install @umstack/remix')
    const guides = await client.callTool({ name: 'list_guides', arguments: { query: 'accessible' } })
    assert.deepEqual(JSON.parse(textContent(guides)), [{ slug: 'pagination', title: 'Pagination contract' }])
    const guide = await client.callTool({ name: 'get_guide', arguments: { slug: 'pagination' } })
    assert.equal(JSON.parse(textContent(guide)).content, catalog.guides[0]!.content)
    const missing = await client.callTool({ name: 'get_guide', arguments: { slug: '../../etc/passwd' } })
    assert.equal(missing.isError, true)

    const listed = await client.listResources()
    assert.equal(listed.resources.length, 1 + frameworkIds.length + catalog.guides.length)
    const summary = await client.readResource({ uri: 'umstack://catalog' })
    const summaryText = summary.contents[0]!
    assert.ok('text' in summaryText)
    assert.ok(!summaryText.text.includes(source))
    assert.equal(JSON.parse(summaryText.text).components[0].slug, 'pagination')
    const setupResource = await client.readResource({ uri: 'umstack://setup/remix' })
    const setupContent = setupResource.contents[0]!
    assert.ok('text' in setupContent)
    assert.equal(JSON.parse(setupContent.text).setup, 'Install @umstack/remix')
    const guideResource = await client.readResource({ uri: 'umstack://guide/pagination' })
    const guideContent = guideResource.contents[0]!
    assert.ok('text' in guideContent)
    assert.equal(guideContent.text, catalog.guides[0]!.content)
    await assert.rejects(() => client.readResource({ uri: 'umstack://guide/missing' }))
  })
})

test('built stdio executable serves the bundled catalog from an unrelated working directory', async () => {
  const cwd = await mkdtemp(join(tmpdir(), 'umstack-mcp-'))
  const client = new Client({ name: 'umstack-stdio-test', version: '0.1.0' })
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [fileURLToPath(new URL('../dist/index.js', import.meta.url))],
    cwd,
    stderr: 'pipe',
  })
  let stderr = ''
  transport.stderr?.on('data', chunk => { stderr += String(chunk) })
  try {
    await client.connect(transport)
    const found = await client.callTool({ name: 'get_component', arguments: { slug: 'pagination', framework: 'remix' } })
    assert.notEqual(found.isError, true, textContent(found))
    assert.equal(JSON.parse(textContent(found)).implementation.importPath, '@umstack/remix/pagination')
    const unavailable = await client.callTool({ name: 'get_component', arguments: { slug: 'counter', framework: 'react' } })
    assert.equal(unavailable.isError, true)
    const searchInputs = await client.callTool({
      name: 'list_components', arguments: { query: 'search-input', framework: 'angular' },
    })
    assert.deepEqual(JSON.parse(textContent(searchInputs)).map((entry: { slug: string }) => entry.slug), ['search-input'])
    const searchInput = await client.callTool({ name: 'get_component', arguments: { slug: 'search-input', framework: 'angular' } })
    const { implementation } = JSON.parse(textContent(searchInput))
    assert.equal(implementation.importPath, '@umstack/angular/search-input')
    assert.equal(implementation.exportName, 'UmSearchInput')
    const setup = await client.callTool({ name: 'get_setup', arguments: { framework: 'web' } })
    assert.equal(JSON.parse(textContent(setup)).packageName, '@umstack/web')
    const guides = await client.callTool({ name: 'list_guides', arguments: {} })
    assert.ok(JSON.parse(textContent(guides)).length > 0)
  } finally {
    await client.close()
    await rm(cwd, { recursive: true, force: true })
  }
  assert.equal(stderr, '')
})

test('routes MCP SDK diagnostics to stderr by default and supports a custom logger', async () => {
  const customWarnings: unknown[][] = []
  const consoleWarn = console.warn
  const consoleDebug = console.debug
  const consoleError = console.error
  const warnCalls: unknown[][] = []
  const debugCalls: unknown[][] = []
  const errorCalls: unknown[][] = []
  console.warn = (...args: unknown[]) => { warnCalls.push(args) }
  console.debug = (...args: unknown[]) => { debugCalls.push(args) }
  console.error = (...args: unknown[]) => { errorCalls.push(args) }

  const customServer = createServer(catalog, {
    logger: { warn: (...args) => { customWarnings.push(args) } },
  })
  const defaultServer = createServer(catalog)
  try {
    customServer.registerTool('invalid tool name', {}, () => ({ content: [] }))
    assert.ok(customWarnings.some(args => String(args[0]).includes('invalid tool name')))
    assert.equal(warnCalls.length, 0)
    assert.equal(errorCalls.length, 0)

    defaultServer.registerTool('invalid tool name', {}, () => ({ content: [] }))
    assert.ok(errorCalls.some(args => String(args[0]).includes('invalid tool name')))
    assert.equal(warnCalls.length, 0)

    stderrLogger.debug?.('sdk debug line')
    assert.ok(errorCalls.some(args => args[0] === 'sdk debug line'))
    assert.equal(debugCalls.length, 0)
  } finally {
    console.warn = consoleWarn
    console.debug = consoleDebug
    console.error = consoleError
    await Promise.all([customServer.close(), defaultServer.close()])
  }
})
