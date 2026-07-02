<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router'
import { computed } from 'vue'
import { useUserStore } from '@/stores/userStore'
import { ScrollText } from 'lucide-vue-next'

const route = useRoute()
const user = useUserStore()

const isPlaying = computed(() => route.name === 'play' || route.name === 'review')
</script>

<template>
  <header
    v-if="!isPlaying"
    class="sticky top-0 z-40 backdrop-blur-md bg-ink-950/80 border-b border-gold-400/20"
  >
    <div class="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
      <RouterLink to="/" class="flex items-center gap-3 group">
        <span
          class="seal h-10 w-10 font-kai text-base group-hover:scale-105 transition-transform"
        >
          唐
        </span>
        <div class="leading-tight">
          <div class="font-song text-lg text-paper-100 text-glow-gold tracking-wider">
            大唐探案录
          </div>
          <div class="font-serif text-xs text-gold-400/70 tracking-widest">
            TANG DETECTIVE
          </div>
        </div>
      </RouterLink>

      <nav class="flex items-center gap-6">
        <RouterLink
          to="/"
          class="font-song text-paper-200 hover:text-gold-300 transition-colors"
          active-class="text-gold-300"
        >
          首页
        </RouterLink>
        <RouterLink
          to="/cases"
          class="font-song text-paper-200 hover:text-gold-300 transition-colors"
          active-class="text-gold-300"
        >
          案件大厅
        </RouterLink>
        <div
          class="flex items-center gap-2 pl-6 border-l border-gold-400/20"
        >
          <ScrollText :size="16" class="text-gold-400" />
          <div class="leading-tight">
            <div class="font-song text-sm text-paper-100">{{ user.profile.nickname }}</div>
            <div class="font-serif text-xs text-cinnabar-400">{{ user.profile.title }}</div>
          </div>
        </div>
      </nav>
    </div>
  </header>
</template>
