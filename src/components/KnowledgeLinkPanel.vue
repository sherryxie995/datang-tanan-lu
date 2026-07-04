<script setup lang="ts">
import { computed } from 'vue'
import { useCaseStore } from '@/stores/caseStore'
import type { KnowledgePoint } from '@/types'
import { BookOpen, Sparkles, ChevronRight } from 'lucide-vue-next'

const props = defineProps<{
  evidenceId: string
}>()

const cs = useCaseStore()

const evidence = computed(() => cs.evidences.find((e) => e.id === props.evidenceId))

const linkedKnowledgePoints = computed<KnowledgePoint[]>(() => {
  if (!evidence.value?.knowledgePointIds) return []
  return evidence.value.knowledgePointIds
    .map((id) => cs.knowledgePoints.find((kp) => kp.id === id))
    .filter((kp): kp is KnowledgePoint => kp !== undefined)
})

const categoryColors: Record<string, string> = {
  法医: '#9d2933',
  律法: '#c9a961',
  制度: '#4a6b5c',
  文化: '#bfa46f',
}

const categoryBgColors: Record<string, string> = {
  法医: 'bg-cinnabar-600/20 border-cinnabar-500/40',
  律法: 'bg-gold-600/20 border-gold-500/40',
  制度: 'bg-emerald-600/20 border-emerald-500/40',
  文化: 'bg-amber-600/20 border-amber-500/40',
}
</script>

<template>
  <div v-if="linkedKnowledgePoints.length > 0" class="mt-3">
    <div class="flex items-center gap-1.5 mb-2">
      <Sparkles :size="12" class="text-gold-400/70" />
      <span class="font-serif text-xs text-paper-200/50">解读此证需懂</span>
    </div>
    <div class="space-y-1.5">
      <div
        v-for="kp in linkedKnowledgePoints"
        :key="kp.id"
        class="flex items-center gap-2 px-2.5 py-1.5 rounded-sm border transition-all hover:scale-[1.01]"
        :class="categoryBgColors[kp.category]"
      >
        <div
          class="w-1.5 h-4 rounded-full flex-shrink-0"
          :style="{ backgroundColor: categoryColors[kp.category] }"
        ></div>
        <div class="flex-1 min-w-0">
          <div class="font-song text-sm text-paper-100 truncate">{{ kp.title }}</div>
          <div class="font-serif text-[9px] text-paper-200/50 flex items-center gap-1">
            <BookOpen :size="8" />
            {{ kp.book }} · {{ kp.chapter }}
          </div>
        </div>
        <ChevronRight :size="12" class="text-paper-200/30 flex-shrink-0" />
      </div>
    </div>
    <p class="font-serif text-[10px] text-paper-200/30 mt-2">
      问仵作或掌故先生可习得这些知识，方能识破其中玄机。
    </p>
  </div>
</template>
