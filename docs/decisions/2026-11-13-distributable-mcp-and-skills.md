# Distributable MCP server and consumer skills

Date: 2026-11-13

## Decision

Add `@umstack/mcp` as a separate workspace package with a stdio executable and a reusable `createServer` entry point. Ship portable `umstack-components` and `umstack-remix` skills in the same package. The user explicitly selected distribution for other consuming projects and requested agents and a final commit.

Generate the catalog during builds from package manifests and public barrel exports. Include referenced local source files as text, current component guides, shared types, and theme tokens. Use playground metadata for descriptions only; require a framework when retrieving an implementation. Do not use the legacy CLI's two starter templates as the library catalog.

## Reasoning and boundaries

A bundled snapshot works without the source checkout and keeps responses aligned with a specific release. Actual exports determine availability, including subcomponents. Availability and playground status do not imply behavior parity. Source-backed lookup avoids inventing props or incorrectly applying Web examples to another framework.

The server reads only bundled data; it does not execute component source, touch consuming project files, install dependencies, access databases, or make service requests. Skills direct agents to inspect the installed version and preserve the host application's framework and instructions. Remix guidance describes the actual setup/render split and excludes React APIs.

Use the maintained MCP SDK v2 server/client packages and Zod with verified current exact versions. Reuse Vite/Rolldown and tsgo. The existing workspace build/check/publish flow discovers the new package without workflow changes. Publication, personal MCP configuration, and global skill installation are outside this change.

## Verification

Run focused MCP typechecks and protocol tests, validate generated public import paths and bundled source/skill assets, and smoke-test a packed installation outside the checkout. Run the workspace build and typecheck to check package integration. No UI code is changed by this task, and no browser or local UI E2E run is part of this verification. Concurrent Angular audits, progress-component changes, and agent-guidance changes are excluded from this task's commit.

Completed verification: ten MCP tests passed; source, generator, and tests typechecked; a strict NodeNext consumer compiled against the emitted public declarations. An installed tarball served five tools and 21 resources from outside the checkout, with both skills and an executable binary present. The workspace build passed and validated 818 package entry points. Workspace typechecking stopped on Svelte progress-component warnings; the workspace test run stopped on 15 Remix Select failures while that component was being changed concurrently. Those files belong to other work and are not included here.
