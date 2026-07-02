<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  difficulty: number
}>()

const stars = computed(() => '★'.repeat(props.difficulty) + '☆'.repeat(5 - props.difficulty))
</script>

<template>
  <span class="font-serif text-cinnabar-400 tracking-widest" :title="`难度 ${difficulty} 星`">
    {{ stars }}
  </span>
</template>
