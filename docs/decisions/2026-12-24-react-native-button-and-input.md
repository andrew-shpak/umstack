# Native React Button, Input, and Form-Control Parity Fixes

## Context

`@umstack/react` does not depend on or register `@umstack/web`, yet `Button`, `ButtonGroup`, and `Input` still rendered `<um-button>`, `<um-button-group>`, and `<um-input>` custom elements. Any React consumer installing only `@umstack/react` received inert unknown elements. The React accessibility test suite masked this gap by registering `UmButton` directly from `packages/web`.

A companion audit of React form controls also confirmed four behavioral regressions relative to `@umstack/web` and `@umstack/remix`:

- `RadioGroup` omitted a fallback `name`, rendering ungrouped native radios that allowed multiple selections and broke arrow-key navigation in uncontrolled groups.
- `InputOTP` collapsed cleared middle digits via `chars.join('')`, rejected multi-digit one-time-code autofill values, did not participate in `FormData`, and did not reset on native form reset.
- `Slider` kept stale uncontrolled state, `--slider-percent`, and value labels after a native form reset.
- `NumberInput` used `type="text"` without `keydown` handling, so `ArrowUp` and `ArrowDown` did not step the value.

## Decisions

1. **Native `Button` and `ButtonGroup` (`packages/react/src/button.tsx`):**
   - Render native `<button class="btn">` (default `type="button"`, `data-variant="solid"`, `data-color="default"`, `data-size="md"`) or native `<a class="btn">` when `href` is provided, styled by `@umstack/core/css/button` and `@umstack/core/css/ripple`.
   - Use `@umstack/core`'s `triggerRipple` only on primary pointer presses when active and neither `disableRipple` nor `disableAnimation` is set, while still invoking the caller's `onPointerDown`.
   - When `loading` is set, apply `aria-busy`, `data-loading="true"`, block activation, and swap the spinner into the `spinnerPlacement` side (`startContent` or `endContent`).
   - Disabled or loading links omit `href` and render `role="link"`, `aria-disabled="true"`, `tabIndex={-1}`, `data-disabled="true"`, and suppress `onClick`.
   - `ButtonGroup` renders `<div class="btn-group" role="group">` and provides `variant`, `color`, `size`, `radius`, and `disabled` via React context (child appearance props win; `disabled` combines group OR child).
2. **Native `Input` and Password Reveal (`packages/react/src/input.tsx`, `packages/core/src/css/input.css`):**
   - Render native `<input class="input">` inside the `.input-wrapper` / `.input-field-wrapper` / `.input-inner-wrapper` markup expected by `input.css`, keeping `className` and `ref` on the wrapper and forwarding `inputRef` plus native attributes/handlers to `<input>`.
   - Treat `value` as controlled (matching `Textarea`): always bind an internal `onChange` handler so React restores rejected changes and emits no read-only warning when `onValueChange` is omitted, and guard controlled values against native `form.reset()`.
   - Share `setNativeValue` (`packages/react/src/native-value.ts`) across `Input`, `Textarea`, and `NumberInput` so clearing and stepping trigger React's change tracker once before refocusing and calling `onClear`.
   - Add `revealable` (with `revealLabel`, default `"Show password"`) for `type="password"` inputs, rendering `.input-reveal-btn` with `aria-pressed`, preserving focus and caret selection across type toggles via layout effect, hiding the button when `disabled`, and matching the `2.75rem` (44px) coarse-pointer touch target in `packages/core/src/css/input.css`.
3. **Form-Control Fixes:**
   - `RadioGroup` generates a stable `useId()` `name` fallback when `name` is omitted and exposes `onValueChange`, `aria-orientation`, `aria-required`, and `aria-disabled`.
   - `InputOTP` tracks cells positionally (preserving controlled cell positions while `cells.join('')` matches the controlled value, rebuilding otherwise), distributes multi-digit autofill forward, submits the joined code via a hidden `<input type="hidden" name={name}>`, accepts `aria-label` and `onComplete` (once per completed code), and restores `defaultValue` on uncontrolled form reset via `observeFormReset`.
   - `Slider` restores its uncontrolled default (and preserves controlled values) on native form reset via `observeFormReset`.
   - `NumberInput` steps via `stepNumberValue` on `ArrowUp`/`ArrowDown` unless `disabled`, `readOnly`, or `defaultPrevented` by the caller's `onKeyDown`.
4. **Cleanup:**
   - Remove unused `um-*` JSX typings (`packages/react/src/jsx.d.ts`) and the `UmButton` custom-element registration in `packages/react/tests/accessibility.test.tsx`.

## API Changes

- `Button`: added `startContent`, `endContent`, and forwarding of native button/anchor attributes (`id`, `data-*`, `aria-*`, `popoverTarget`, `onKeyDown`, `onPointerDown`, `target`, `rel`, etc.); `ref` accepts `HTMLButtonElement`, `HTMLAnchorElement`, or `HTMLElement`.
- `ButtonGroup`: added `radius`, `disabled`, `aria-label` (plus standard `div` HTML attributes).
- `Input`: `value` is now controlled; added `defaultValue`, `startContent`, `endContent`, `inputRef`, `clearLabel`, `revealable`, `revealLabel`, and native `<input>` attribute/handler forwarding (preserving existing `noClear` and `autocomplete`, default `labelPlacement="outside"`).
- `RadioGroup`: added `onValueChange`, generated default `name`, and `aria-required` / `aria-disabled` / `aria-orientation`.
- `InputOTP`: added `name`, `aria-label`, `onComplete`, positional cell editing, multi-digit autofill distribution, and uncontrolled form reset.
- `NumberInput`: added `onKeyDown` and `ArrowUp`/`ArrowDown` stepping.
- `@umstack/core/css/input`: added `.input-reveal-btn` styles and coarse-pointer 44px sizing rule.

## Verification Limits

- Verified with `@umstack/core` build and tests, `@umstack/react` typecheck, build, and StrictMode jsdom unit/SSR/hydration tests, `pnpm docs:components --check`, and root `pnpm build`.
- Browser rendering, CSS `:placeholder-shown` clear-button visibility, coarse-pointer 44px hit targets, native browser password/OTP autofill, and Playwright E2E were not executed in this task.
