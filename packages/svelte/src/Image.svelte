<script lang="ts">
  import '@umstack/core/css/image'
  import type { Shadow, Radius } from '@umstack/core/types'

  interface Props {
    src: string
    alt?: string
    fallback?: string
    shadow?: Shadow
    radius?: Radius
    width?: number | string
    height?: number | string
    loading?: 'eager' | 'lazy'
  }

  let {
    src,
    alt = '',
    fallback,
    shadow,
    radius,
    width,
    height,
    loading,
  }: Props = $props()

  let loaded = $state(false)
  let error = $state(false)
</script>

<div
  class="img-frame"
  data-shadow={shadow}
  data-radius={radius}
  data-loading={!loaded && !error ? 'true' : undefined}
>
  {#if !error}
    <img
      class="img"
      {src}
      {alt}
      {width}
      {height}
      {loading}
      data-radius={radius}
      data-loaded={loaded ? 'true' : undefined}
      onload={() => { loaded = true }}
      onerror={() => { error = true }}
    />
  {/if}
  {#if error && fallback}
    <span class="img-fallback">{fallback}</span>
  {/if}
</div>
