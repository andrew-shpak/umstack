// This is checked separately with NodeNext resolution to protect the published declarations.
import { createServer, stderrLogger } from '../dist/server.js'
import type { Catalog, CreateServerOptions, SdkLogger } from '../dist/server.js'

const catalog: Catalog = { version: '0.1.0', frameworks: [], components: [], guides: [] }
const logger: SdkLogger = stderrLogger
const options: CreateServerOptions = { logger }
const server = createServer(catalog, options)
void server.close()
