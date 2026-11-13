# Package-scoped agent guidance

Date: 2026-11-13

## Decision

Maintain one `AGENTS.md` in each workspace package and in the playground, with a root guide linking to all ten. The user confirmed that “each component” means each framework/package folder. Preserve the flat component source layout.

The root guide contains shared workflow and architecture rules. Local guides describe actual component source paths, framework conventions, public exports, lifecycle and accessibility contracts, and existing validation commands. Scope the prohibition on React APIs to Remix implementations and templates.

## Reasoning and boundaries

The previous root guide described a single `packages/library` Remix package that no longer exists. The workspace contains core, Web Components, six framework adapters, a CLI, and a playground. A global Remix-only authoring rule cannot accurately describe those adapters. Local source also shows different migration and test coverage levels; the guides must describe those differences without claiming full parity.

Directory-scoped guides apply to all components beneath the package, while per-component files would duplicate shared rules and require restructuring or manual lookups. Package guidance links to shared documentation instead of copying historical checkpoints or version claims.

This change affects documentation only. It does not migrate components, change dependencies, alter exports, or adopt unrelated Angular audit work already present in the checkout. The reviewed scope is current tracked source, package/configuration files, and relevant documentation; no historical decision backfill is claimed.

## Verification

Validated all 11 guides (root plus ten tracked workspace packages, including the playground): 61 local links resolve, 56 command references match existing scripts, code fences are balanced, and the files have clean whitespace. Reviewed package-specific claims against source and checked the Angular scripts against the committed manifest to exclude unrelated work.

No runtime, build, or browser checks were run for this documentation-only change. Historical verification checkpoints are not new test results.
