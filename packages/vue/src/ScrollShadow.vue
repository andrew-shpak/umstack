<script setup lang="ts">
import '@umstack/core/css/scroll-shadow'
import type { Orientation, Size } from '@umstack/core/types'
import { ref, onMounted } from 'vue'

const props = withDefaults(defineProps<{
  size?: Size
  orientation?: Orientation
  hideScrollBar?: boolean
}>(), {
  orientation: 'vertical',
})

const scrollState = ref<string | undefined>(undefined)
const containerRef = ref<HTMLDivElement | null>(null)

function updateScroll() {
  const el = containerRef.value
  if (!el) return

  const isVertical = props.orientation === 'vertical'
  let atStart: boolean
  let atEnd: boolean

  if (isVertical) {
    atStart = el.scrollTop <= 1
    atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 1
  } else {
    atStart = el.scrollLeft <= 1
    atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
  }

  if (atStart && atEnd) {
    scrollState.value = undefined
  } else if (atStart) {
    scrollState.value = 'end'
  } else if (atEnd) {
    scrollState.value = 'start'
  } else {
    scrollState.value = 'both'
  }
}

onMounted(() => {
  updateScroll()
})
</script>

<template>
  <div
    ref="containerRef"
    class="scroll-shadow"
    :data-size="size"
    :data-orientation="orientation"
    :data-scroll="scrollState"
    :data-hide-scrollbar="hideScrollBar ? '' : undefined"
    @scroll="updateScroll"
  >
    <slot />
  </div>
</template>
