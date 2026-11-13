<script setup lang="ts">
import {
  computed,
  ref,
  useId,
  onMounted,
  onBeforeUnmount,
  watchEffect,
} from 'vue'
import { cls, statDirectionLabels, statDirectionSymbols } from '@umstack/core'
import type { StatOptions } from '@umstack/core'
import '@umstack/core/css/stat'
defineOptions({ inheritAttrs: false })
type Props = StatOptions & {
  label: string
  value: string | number
  description?: string
  trend?: string
  class?: string
}
const p = defineProps<Props>()
const slots = defineSlots<{ icon?: () => unknown; default?: () => unknown }>()
const id = useId()
</script>
<template>
  <div
    role="group"
    :class="cls('stat', p.class)"
    :data-tone="p.tone ?? 'default'"
    :data-variant="p.variant ?? 'card'"
    :data-accent-value="p.accentValue ? '' : undefined"
    :data-disable-animation="p.disableAnimation ? '' : undefined"
    :aria-labelledby="id + '-label'"
    :aria-describedby="
      [
        p.description != null ? id + '-description' : '',
        p.trend != null ? id + '-trend' : '',
      ]
        .filter(Boolean)
        .join(' ') || undefined
    "
  >
    <template v-if="!!slots.icon"
      ><span class="stat-icon" aria-hidden="true"><slot name="icon" /></span
    ></template>
    <div class="stat-body">
      <dl class="stat-metric">
        <dt class="stat-label" :id="id + '-label'">{{ p.label }}</dt>
        <dd class="stat-value">{{ p.value }}</dd>
      </dl>
      <template v-if="p.description != null"
        ><p class="stat-description" :id="id + '-description'">
          {{ p.description }}
        </p></template
      ><template v-if="p.trend != null"
        ><p
          class="stat-trend"
          :id="id + '-trend'"
          :data-direction="p.direction"
        >
          <template v-if="p.direction"
            ><span class="stat-trend-symbol" aria-hidden="true">{{
              statDirectionSymbols[p.direction!]
            }}</span
            ><span class="stat-trend-direction">{{
              statDirectionLabels[p.direction!]
            }}</span></template
          >{{ p.trend }}
        </p></template
      ><template v-if="!!slots.default"
        ><div class="stat-extra"><slot /></div
      ></template>
    </div>
  </div>
</template>
