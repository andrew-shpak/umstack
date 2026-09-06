# Pagination

Available from `@umstack/web`, `@umstack/remix/pagination`, `@umstack/vue/pagination`, and `@umstack/svelte/pagination`, with root-barrel exports in each adapter. Vue and Svelte export `PaginationProps`, `PaginationControl`, and `PaginationControlValue` from both entry points.

## State and navigation

`total` is the number of pages. Counts and pages are floored and clamped to a minimum of one. `siblings` and `boundaries` default to one and control the visible page window. Ellipsis buttons jump five pages by default. All adapters support `disabled`, `compact`, `loop`, `size`, and a navigation `label` (`Pagination` by default).

`showControls` adds previous/next buttons; compact mode always shows them, with a live page-count summary. Controls clamp at the boundaries unless `loop` is enabled. The active numbered button has `aria-current="page"`. Native buttons never submit an ancestor form. Home/End select the first/last page; horizontal arrows follow the page's writing direction.

Web attributes use kebab-case (`show-controls`). Its mutable `.page` property and `page` attribute reflect selection, and each user change emits one bubbling `um-change` event with `{ page }` detail.

Remix, Vue, and Svelte accept `defaultPage` for uncontrolled state. It is read once; subsequent prop updates preserve selection. Supplying `page` makes the owner responsible for accepting requests. Updating `total` clamps the displayed page without firing a user-change callback. Remix/Svelte call `onPageChange`; Vue emits `page-change` and `update:page`. A rejected request keeps the current controlled page. Svelte uses an explicit callback for controlled ownership.

## Vue

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Pagination } from '@umstack/vue/pagination'
const page = ref(5)
</script>

<template>
  <Pagination v-model:page="page" :total="20" show-controls color="success" radius="full">
    <template #item="{ item }">
      <strong v-if="typeof item.value === 'number'">Ch. {{ item.page }}</strong>
      <span v-else>{{ item.text }}</span>
    </template>
  </Pagination>
</template>
```

For a controlled value that may reject a request, use `:page` and `@page-change` instead of `v-model:page`. For uncontrolled selection, omit `page` and optionally set `:default-page`.

## Svelte

```svelte
<script lang="ts">
  import { Pagination } from '@umstack/svelte/pagination'
  let page = $state(5)
</script>

<Pagination {page} total={20} showControls color="success" radius="full"
  onPageChange={next => { page = next }}>
  {#snippet item(item)}
    {#if typeof item.value === 'number'}<strong>Ch. {item.page}</strong>
    {:else}<span>{item.text}</span>{/if}
  {/snippet}
</Pagination>
```

For uncontrolled selection, omit `page` and optionally set `defaultPage`. Props, callbacks, and snippets remain reactive when the owner updates them.

## Vue/Svelte customization

| Option | Behavior |
| --- | --- |
| `dotsJump` | Positive integer jump distance, default 5. Ellipsis jumps clamp even when previous/next controls loop. |
| `color`, `radius`, `size` | Shared semantic colors, radii, and sizes. |
| `getItemAriaLabel(value, destination)` | Current accessible label for a number, `previous`, `next`, `start-ellipsis`, or `end-ellipsis`. |
| `classNames` | Optional `base`, `item`, `previous`, `next`, and `summary` classes. Root `class`, `style`, `dir`, and ARIA attributes also pass through. |
| `item` | Vue scoped slot receives `{ item }`; Svelte snippet receives the item directly. The model contains `value`, destination `page`, `text`, `label`, `selected`, and `disabled`. |
| `summary` | Receives `{ page, total }` to customize the compact live summary. |

Content slots/snippets customize the inside of native buttons; the adapters retain click, keyboard, disabled, and accessible-current behavior. The default chevrons mirror in RTL. For custom chevrons, the shared `pagination-chevron` class provides the same mirroring.

When a changed page window removes the focused button, Vue/Svelte move focus to the current page. Compact navigation retains a usable control when a boundary disables the focused button. Programmatic updates do not take focus from outside the component. Modified keyboard shortcuts are left to the browser; a consumer keydown handler can cancel navigation with `preventDefault()`.

The shared page/count model is in `@umstack/core`. Vue/Svelte use its control descriptors and keyboard targets. Angular, Solid, and React Pagination adapters remain to be added. Color/radius, custom content, labels, and jump-size options still need propagation to Web/Remix; variants and cursor animation remain parity work. Local HeroUI references: `packages/components/pagination/src/{pagination,use-pagination}.tsx`, its component tests, and controlled/custom-items examples.
