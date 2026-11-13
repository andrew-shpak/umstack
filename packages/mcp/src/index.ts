#!/usr/bin/env node

import { readFile } from 'node:fs/promises'
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio'
import { createServer } from './server.js'
import type { Catalog } from './catalog-types.js'

try {
  const catalog: Catalog = JSON.parse(await readFile(new URL(/* @vite-ignore */ './catalog.json', import.meta.url), 'utf8'))
  await createServer(catalog).connect(new StdioServerTransport())
} catch (error) {
  console.error('Unable to start @umstack/mcp:', error instanceof Error ? error.message : error)
  process.exitCode = 1
}
