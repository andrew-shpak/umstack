<script lang="ts">
  import '@umstack/core/css/user'
  import Avatar from './Avatar.svelte'
  import type { Snippet } from 'svelte'

  interface Props {
    name: string
    description?: string
    avatarSrc?: string
    avatarName?: string
    avatarColor?: string
    avatarSize?: string
    avatarRadius?: string
    children?: Snippet
  }

  let {
    name,
    description,
    avatarSrc,
    avatarName,
    avatarColor,
    avatarSize = 'sm',
    avatarRadius,
    children,
  }: Props = $props()
</script>

<div class="user">
  <Avatar
    src={avatarSrc}
    name={avatarName || name}
    color={avatarColor as any}
    size={avatarSize as any}
    radius={avatarRadius as any}
  />
  <div class="user-body">
    <span class="user-name">{name}</span>
    {#if description}
      <span class="user-description">{description}</span>
    {/if}
  </div>
  {#if children}
    {@render children()}
  {/if}
</div>
