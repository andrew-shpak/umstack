# Reuse MCP catalog search records and summaries

Date: 2026-11-13

## Decision

Build normalized search records once when `createServer` receives its bundled,
read-only catalog. Component discovery, exact retrieval, and the catalog resource
reuse the same component metadata summaries; guide discovery and the resource
reuse guide summaries. Keep the exact-slug `Map` lookups for retrieval. Both search
tools use one shared field matcher, and normalize each request query once.

Previously every guide search lowercased full Markdown guide bodies again, and
component requests repeatedly reconstructed summaries and normalized metadata.
The server now trades one retained lowercase copy of each searchable field for
avoiding those repeated allocations. Substring searches still scan candidate
fields; this is not an inverted full-text index or a latency benchmark.

Keep fields separate so a query cannot match across a slug/title or
name/description boundary. Preserve catalog ordering, independent framework and
category filters, trimmed case-insensitive queries, whitespace-only category
behavior, original response casing, source omission from discovery, and the
read-only tool/schema contract. Each server owns its records; there is no global
cross-catalog cache. Runtime catalog mutation is not a supported refresh mechanism;
a replacement catalog is supplied by creating a new server.

The CLI was also inspected. Its two-entry starter registry and existing `Set`
for dependency deduplication do not justify additional indexing machinery in
this change. No framework adapter API, rendering, dependency, package manifest,
source catalog generator, or generated output is changed.

## Verification

- `pnpm --filter @umstack/mcp typecheck` passed.
- `pnpm --filter @umstack/mcp test` passed all 12 tests, including build,
  generated catalog/source contracts, consumer typecheck, linked MCP transport,
  and the stdio executable from an unrelated temporary directory.
- Added regressions cover query/category normalization, ordering, framework
  filtering, separate-field matching, and reuse of a normalized guide body
  across four searches. The last check counts normalization work; it does not
  measure browser or network latency.
- Task-owned diff whitespace check passed. No browser/E2E or publishing was run.

The checkout contained unrelated edits when this task began. Only this record,
`packages/mcp/src/server.ts`, and `packages/mcp/test/server.test.ts` belong to
this change.
