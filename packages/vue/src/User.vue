<script setup lang="ts">
import '@umstack/core/css/user'
import Avatar from './Avatar.vue'

const props = withDefaults(defineProps<{
  name: string
  description?: string
  avatarSrc?: string
  avatarName?: string
  avatarColor?: string
  avatarSize?: string
  avatarRadius?: string
}>(), {
  avatarSize: 'sm',
})
</script>

<template>
  <div class="user">
    <Avatar
      :src="avatarSrc"
      :name="avatarName || name"
      :color="avatarColor as any"
      :size="(avatarSize as any)"
      :radius="avatarRadius as any"
    />
    <div class="user-body">
      <span class="user-name">{{ name }}</span>
      <span v-if="description" class="user-description">{{ description }}</span>
    </div>
    <slot />
  </div>
</template>
