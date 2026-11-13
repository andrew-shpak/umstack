# Add focused controller, adapter, and CLI regression coverage

Date: 2026-11-13

## Decision

Add 50 behavioral tests across four independently scoped areas:

- Core: 17 CopyController tests for asynchronous completion ordering, stale requests, clipboard errors, current reset delays, synchronization, and disposal.
- Web Components: 12 OTP tests for owner updates, autofill, keyboard editing, atomic paste notifications, resizing, and reconnect cleanup.
- Remix: 11 Upload tests for accepted/rejected file handling, native-file synchronization before callbacks, validation, canceled resets, drag/drop, removal focus, and disposal.
- CLI: 10 integration tests for the built executable, including output paths, missing/unknown names, non-destructive copying, repeat runs, dependency deduplication, and filesystem errors.

Three agents implemented the core and adapter suites; the coordinating agent implemented the CLI suite and reviewed the combined changes. An additional read-only review checked CLI test safety and coverage. The coordinating agent owns the shared-index commit.

## Reasoning and boundaries

Test observable state, callbacks, DOM behavior, and files rather than duplicating markup documentation. Core coverage isolates promise races and timer ownership; adapter coverage exercises actual component lifecycle bindings. Existing suites already cover many basic render cases, so the additions concentrate on transitions and cleanup.

The CLI previously had no test command. Add a script that builds the executable and runs Node's built-in test runner against it in temporary directories. This avoids new dependencies and exercises the packaged command, including argument parsing and actual filesystem effects. Register cleanup for every temporary directory and bound child-process execution with a timeout. Preserve consumer files and manifests.

No production component behavior, public exports, dependency versions, or templates change. Template copying checks do not establish that generated components compile or behave correctly. Native file-picker, clipboard permissions, layout, and top-layer browser behavior remain outside these jsdom/Node checks. No browser automation or E2E run was requested or performed.

## Verification

Final scoped runs passed:

- Core: 121 tests across 14 files, including all 17 new tests.
- Web OTP and input lifecycle suites: 29 tests across three files, including all 12 new tests.
- Remix Upload suites: 13 tests across two files, including all 11 new tests.
- CLI: all 10 integration tests after building the executable.
- Typechecks for core, Web, Remix, and CLI.

The workspace build passed and verified 818 package entry points/declarations at the time it ran. The initial workspace test run also passed before concurrent component changes appeared. Subsequent workspace checks cannot be reported as green: the test run failed in 15 existing Remix Select tests after concurrent Select markup changes; an agent's full Web run reported two existing Progress failures during concurrent Progress changes. The workspace typecheck failed on five Svelte non-void self-closing-tag warnings in concurrent Select/Progress changes and generated files. These unrelated source/test files and other pre-existing work were left untouched. Successful earlier checks do not certify the changing shared checkout's final state.

Review scope is the new suites, CLI test script/guide, and this record; no historical decision backfill is claimed.
