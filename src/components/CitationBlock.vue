<script setup lang="ts">
import type { Citation } from '@/types'
import { ref } from 'vue'
import { BookMarked, ChevronDown } from 'lucide-vue-next'

defineProps<{ citations: Citation[] }>()
const expanded = ref(false)
</script>

<template>
  <div v-if="citations.length" class="mt-3 border-t border-ink-700/30 pt-3">
    <button
      class="flex items-center gap-2 font-serif text-xs text-gold-400 hover:text-gold-300 transition-colors"
      @click="expanded = !expanded"
    >
      <BookMarked :size="13" />
      <span class="seal h-5 w-5 font-kai text-[10px]">引</span>
      引自古籍 {{ citations.length }} 处
      <ChevronDown
        :size="13"
        class="transition-transform"
        :class="{ 'rotate-180': expanded }"
      />
    </button>
    <div v-if="expanded" class="space-y-3 mt-3">
      <div
        v-for="(c, i) in citations"
        :key="i"
        class="bg-ink-950/40 border-l-2 border-cinnabar-500 p-3 rounded-r-sm"
      >
        <div class="flex items-center gap-2 mb-2">
          <span class="font-song text-cinnabar-400 text-sm">{{ c.book }}</span>
          <span class="font-serif text-xs text-paper-200/40">·</span>
          <span class="font-serif text-xs text-gold-400/70">{{ c.chapter }}·{{ c.item }}</span>
        </div>
        <p class="font-serif text-paper-100/90 text-sm leading-relaxed mb-2 italic">
          「{{ c.original }}」
        </p>
        <p class="font-serif text-paper-200/60 text-xs leading-relaxed">
          译文：{{ c.translation }}
        </p>
      </div>
    </div>
  </div>
</template>
