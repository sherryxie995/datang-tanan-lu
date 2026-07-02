<script setup lang="ts">
defineProps<{
  text?: string
  size?: 'sm' | 'md' | 'lg'
}>()
</script>

<template>
  <span
    class="seal font-kai inline-flex items-center justify-center"
    :class="{
      'h-8 w-8 text-xs': size === 'sm' || !size,
      'h-12 w-12 text-sm': size === 'md',
      'h-16 w-16 text-base': size === 'lg',
    }"
  >
    <slot>{{ text }}</slot>
  </span>
</template>
