// This is checked separately with NodeNext resolution to protect the published declarations.
import { createServer } from '../dist/server.js'
import type { Catalog } from '../dist/server.js'

const catalog: Catalog = { version: '0.1.0', frameworks: [], components: [], guides: [] }
const server = createServer(catalog)
void server.close()
