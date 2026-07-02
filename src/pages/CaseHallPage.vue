<script setup lang="ts">
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useCaseStore } from '@/stores/caseStore'
import DifficultyStars from '@/components/DifficultyStars.vue'
import { BookOpen, Lock, Clock, Lightbulb } from 'lucide-vue-next'

const cs = useCaseStore()
const filterDifficulty = ref<number | null>(null)

const filteredCases = computed(() => {
  if (filterDifficulty.value === null) return cs.cases
  return cs.cases.filter((c) => c.difficulty === filterDifficulty.value)
})
</script>

<template>
  <div class="min-h-screen max-w-7xl mx-auto px-6 py-12">
    <!-- 标题 -->
    <div class="text-center mb-12 animate-fade-up">
      <div class="flex justify-center mb-4">
        <span class="seal h-12 w-12 font-kai">案</span>
      </div>
      <h1 class="font-kai text-5xl text-paper-100 text-glow-gold mb-3">案件大厅</h1>
      <div class="fret-divider max-w-md mx-auto"></div>
      <p class="font-serif text-paper-200/60 mt-4">
        诸案待破，每一案皆藏古籍之秘。破一案，习一卷。
      </p>
    </div>

    <!-- 筛选 -->
    <div class="flex justify-center gap-3 mb-10">
      <button
        class="btn-ghost px-5 py-2 rounded-sm text-sm"
        :class="{ '!bg-cinnabar-600/30 !text-gold-300 !border-gold-400': filterDifficulty === null }"
        @click="filterDifficulty = null"
      >
        全部
      </button>
      <button
        v-for="d in [3, 4, 5]"
        :key="d"
        class="btn-ghost px-5 py-2 rounded-sm text-sm"
        :class="{ '!bg-cinnabar-600/30 !text-gold-300 !border-gold-400': filterDifficulty === d }"
        @click="filterDifficulty = d"
      >
        {{ '★'.repeat(d) }} 难度
      </button>
    </div>

    <!-- 案件网格 -->
    <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      <RouterLink
        v-for="(c, idx) in filteredCases"
        :key="c.id"
        :to="c.status === 'published' ? `/cases/${c.id}` : '#'"
        class="block animate-fade-up"
        :style="{ animationDelay: idx * 0.1 + 's' }"
      >
        <div
          class="ink-panel p-6 h-full transition-all duration-500 hover:shadow-scroll hover:-translate-y-1 group relative overflow-hidden"
          :class="{ 'opacity-50': c.status !== 'published' }"
        >
          <!-- 角标 -->
          <div v-if="c.status === 'published'" class="absolute top-0 right-0">
            <span class="seal h-12 w-12 font-kai text-xs rounded-bl-sm">可查</span>
          </div>
          <div v-else class="absolute top-3 right-3">
            <Lock :size="20" class="text-gold-400/50" />
          </div>

          <div class="space-y-4">
            <h3 class="font-kai text-3xl text-paper-100 group-hover:text-gold-300 transition-colors">
              {{ c.title }}
            </h3>
            <DifficultyStars :difficulty="c.difficulty" />

            <p class="font-serif text-paper-200/70 text-sm leading-relaxed line-clamp-3 min-h-[60px]">
              {{ c.intro }}
            </p>

            <div class="space-y-2 pt-2 border-t border-gold-400/10">
              <div class="flex items-center gap-2 font-serif text-xs text-paper-200/60">
                <Clock :size="13" class="text-gold-400/60" />
                预计 {{ c.recommendedMinutes }} 分钟
              </div>
              <div class="flex items-center gap-2 font-serif text-xs text-paper-200/60">
                <Lightbulb :size="13" class="text-gold-400/60" />
                {{ c.knowledgePointCount }} 个古籍知识点
              </div>
              <div class="flex flex-wrap gap-2 pt-1">
                <span
                  v-for="book in c.books"
                  :key="book"
                  class="scroll-tag px-2 py-0.5 text-xs"
                >
                  <BookOpen :size="11" class="inline mr-1" />
                  {{ book }}
                </span>
              </div>
            </div>

            <div
              v-if="c.status === 'published'"
              class="text-cinnabar-400 font-song text-sm pt-2 group-hover:text-cinnabar-500"
            >
              查看案情 →
            </div>
            <div v-else class="text-gold-400/40 font-serif text-sm pt-2">敬请期待</div>
          </div>
        </div>
      </RouterLink>
    </div>
  </div>
</template>
