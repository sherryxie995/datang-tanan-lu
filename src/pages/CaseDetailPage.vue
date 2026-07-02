<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useCaseStore } from '@/stores/caseStore'
import DifficultyStars from '@/components/DifficultyStars.vue'
import NpcAvatar from '@/components/NpcAvatar.vue'
import { BookOpen, Skull, Users, MapPin, Lightbulb, ChevronLeft, Play } from 'lucide-vue-next'

const props = defineProps<{ id: string }>()
const router = useRouter()
const cs = useCaseStore()

const caseData = computed(() => cs.cases.find((c) => c.id === props.id))

onMounted(() => {
  if (caseData.value?.status !== 'published') {
    router.replace('/cases')
  }
})

const suspectIds = ['npc-li', 'npc-wife', 'npc-afu', 'npc-sun']

const suspects = computed(() =>
  suspectIds.map((id) => {
    const npc = cs.npcs.find((n) => n.id === id)
    return {
      id,
      name: npc?.name || '',
      identity: npc?.identity || '',
      note: npc?.intro || '',
    }
  }),
)

const knowledgePreview = [
  '银针验毒不可靠',
  '尸斑判死亡姿势',
  '唐代仵作验尸流程',
  '砒霜之毒',
  '唐律妻杀夫罪加一等',
]

function startCase() {
  router.push(`/play/${props.id}`)
}
</script>

<template>
  <div class="min-h-screen max-w-5xl mx-auto px-6 py-12" v-if="caseData">
    <RouterLink
      to="/cases"
      class="inline-flex items-center gap-1 font-serif text-paper-200/60 hover:text-gold-300 mb-8 transition-colors"
    >
      <ChevronLeft :size="16" />
      返回案件大厅
    </RouterLink>

    <!-- 案情卷宗 -->
    <div class="paper-panel classic-border p-10 md:p-14 mb-8 animate-ink-spread">
      <div class="text-center mb-8">
        <div class="flex justify-center mb-4">
          <span class="seal h-14 w-14 font-kai text-base">卷</span>
        </div>
        <h1 class="font-kai text-6xl text-ink-900 mb-3">{{ caseData.title }}</h1>
        <div class="flex items-center justify-center gap-4 font-serif">
          <DifficultyStars :difficulty="caseData.difficulty" />
          <span class="text-ink-600">·</span>
          <span class="text-ink-700">预计 {{ caseData.recommendedMinutes }} 分钟</span>
        </div>
      </div>

      <div class="fret-divider mb-8"></div>

      <p class="font-serif text-ink-800 leading-loose text-lg indent-8 mb-6">
        {{ caseData.background }}
      </p>

      <p class="font-serif text-ink-700 leading-loose indent-8 italic">
        {{ caseData.intro }}
      </p>
    </div>

    <!-- 死者 + 嫌疑人 -->
    <div class="grid md:grid-cols-2 gap-6 mb-8">
      <!-- 死者 -->
      <div class="ink-panel p-8">
        <div class="flex items-center gap-3 mb-6">
          <Skull :size="22" class="text-cinnabar-400" />
          <h3 class="font-song text-2xl text-gold-300">死者</h3>
        </div>
        <div class="space-y-3">
          <div>
            <span class="font-serif text-paper-200/50 text-sm">姓名</span>
            <div class="font-kai text-3xl text-paper-100">{{ caseData.victim.name }}</div>
          </div>
          <div>
            <span class="font-serif text-paper-200/50 text-sm">身份</span>
            <div class="font-serif text-paper-200">{{ caseData.victim.identity }}</div>
          </div>
          <div>
            <span class="font-serif text-paper-200/50 text-sm">死因初判</span>
            <div class="font-serif text-cinnabar-400">{{ caseData.victim.cause }}</div>
          </div>
        </div>
      </div>

      <!-- 嫌疑人名册 -->
      <div class="ink-panel p-8">
        <div class="flex items-center gap-3 mb-6">
          <Users :size="22" class="text-gold-400" />
          <h3 class="font-song text-2xl text-gold-300">嫌疑人名册</h3>
        </div>
        <div class="space-y-3">
          <div
            v-for="s in suspects"
            :key="s.id"
            class="flex items-start gap-3 py-2 border-b border-gold-400/10 last:border-0"
          >
            <NpcAvatar :npc-id="s.id" :size="36" class="flex-shrink-0" />
            <div class="flex-1 min-w-0 pt-1">
              <div class="font-song text-paper-100">{{ s.name }}</div>
              <div class="font-serif text-xs text-gold-400/70">{{ s.identity }}</div>
              <div class="font-serif text-xs text-paper-200/50 line-clamp-2">{{ s.note }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 涉及古籍与知识点 -->
    <div class="ink-panel p-8 mb-10">
      <div class="flex items-center gap-3 mb-6">
        <BookOpen :size="22" class="text-gold-400" />
        <h3 class="font-song text-2xl text-gold-300">涉及古籍与知识点</h3>
      </div>
      <div class="flex flex-wrap gap-3 mb-6">
        <span
          v-for="book in caseData.books"
          :key="book"
          class="scroll-tag px-4 py-1.5 text-sm"
        >
          <BookOpen :size="13" class="inline mr-1" />
          {{ book }}
        </span>
      </div>
      <div class="grid sm:grid-cols-2 gap-3">
        <div
          v-for="(kp, i) in knowledgePreview"
          :key="kp"
          class="flex items-center gap-3 font-serif text-paper-200/80 text-sm"
        >
          <span class="text-cinnabar-400 font-kai">{{ ['一', '二', '三', '四', '五'][i] }}、</span>
          <Lightbulb :size="14" class="text-gold-400/60" />
          {{ kp }}
        </div>
      </div>
    </div>

    <!-- 调查地点 -->
    <div class="ink-panel p-6 mb-10 flex items-center gap-4">
      <MapPin :size="22" class="text-gold-400" />
      <div>
        <div class="font-song text-paper-100">调查地点</div>
        <div class="font-serif text-sm text-paper-200/60">
          王员外书房、侧室、王夫人卧房、后窗、仵作验尸房
        </div>
      </div>
    </div>

    <!-- 开始按钮 -->
    <div class="text-center">
      <button class="btn-cinnabar px-12 py-4 rounded-sm text-lg inline-flex items-center gap-3" @click="startCase">
        <Play :size="20" />
        开始探案
      </button>
      <p class="font-serif text-paper-200/40 text-sm mt-4">
        破案后将习得 {{ caseData.knowledgePointCount }} 个古籍知识点
      </p>
    </div>
  </div>
</template>
