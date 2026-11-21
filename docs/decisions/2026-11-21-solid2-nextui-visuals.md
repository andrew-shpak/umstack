# Migrate Solid to version 2 and compare shared styles with NextUI v2

Date 2026-11-21

The Solid adapter and playground use `solid-js` and `@solidjs/web` 2.0.3 with `@solidjs/vite-plugin` 3.0.1. Runtime and declaration exports still use the existing Umstack component subpaths. The peer contract requires Solid 2 because the compiled adapter imports the web renderer and uses the Solid 2 lifecycle and scheduler. The workspace publishes all package versions together, so this change updates the peer contract without changing the release version. [Upstream migration guide](https://github.com/solidjs/solid/blob/main/documentation/solid-2.0/MIGRATION.md)

Component props remain reactive through direct reads and `omit` passthrough. Split effects synchronize DOM controllers. Native Checkbox and Switch synchronize accepted state before notifying consumers, and CheckboxGroup flushes its accepted snapshot before callbacks that may submit the form. Native reset processing waits for browser dispatch to finish so a later listener can cancel it. Optional compound contexts use `null` and OTP cells use an indexed `For`. The playground mounts the same adapter artifacts that consumers import.

The [style comparison](../nextui-v2-styles.md) uses the published NextUI v2 successor theme `@heroui/theme` 2.4.26. It maps all 63 shared stylesheets and records the UMSystem and native-rendering differences. Modal now honors the v2 desktop behavior for `top-center` and `bottom-center` and gives fullscreen precedence over radius variants. Auto placement retains the existing full-width mobile sheet. Playwright checks every stable preview in both themes at desktop and phone sizes. Overlay checks compare measured geometry and rendered surface pixels to the reference where those values match the design contract.

## Verification

An isolated worktree containing the task changes passed a strict frozen install, peer check, dependency audit, build, typecheck, and 1,562 unit tests. The build verified 885 package entry points and declarations. All 627 Chromium cases passed, including 248 preview layout cases, 20 focused overlay visual cases, and the existing Solid interaction coverage. The browser suite used `pnpm test:e2e --workers=5 --retries=0 --reporter=line --trace=retain-on-failure`. The optional screenshot capture path passed on all four Modal preview profiles.
