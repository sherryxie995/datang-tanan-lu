<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCaseStore } from '@/stores/caseStore'
import { useUserStore } from '@/stores/userStore'
import { changAnQuiz } from '@/mock/data/changAnCase'
import type { Verdict, KnowledgePoint, QuizQuestion } from '@/types'
import { Gavel,
  Trophy,
  BookOpen,
  ScrollText,
  Check,
  X,
  ChevronDown,
  Award,
  Sparkles,
  Home,
  RotateCcw,
  Share2,
  Download,
} from 'lucide-vue-next'

const props = defineProps<{ caseId: string }>()
const router = useRouter()
const cs = useCaseStore()
const user = useUserStore()

const verdict = computed<Verdict | null>(() => cs.verdict)
const knowledgePoints = computed<KnowledgePoint[]>(() => cs.knowledgePoints)

// ===== 测验 =====
const quiz = ref<QuizQuestion[]>(changAnQuiz)
const answers = ref<(number | null)[]>(Array(changAnQuiz.length).fill(null))
const quizSubmitted = ref(false)

function selectAnswer(qIdx: number, optIdx: number) {
  if (quizSubmitted.value) return
  answers.value[qIdx] = optIdx
}

function submitQuiz() {
  quizSubmitted.value = true
  // 答对一题加 20 分
  let correct = 0
  quiz.value.forEach((q, i) => {
    if (answers.value[i] === q.answer) correct++
  })
  user.addScore(correct * 20)
}

const quizCorrectCount = computed(() =>
  quiz.value.reduce(
    (acc, q, i) => acc + (answers.value[i] === q.answer ? 1 : 0),
    0,
  ),
)

const quizMastery = computed(() =>
  Math.round((quizCorrectCount.value / quiz.value.length) * 100),
)

// ===== 知识卡片展开 =====
const expandedKp = ref<string | null>(null)

function toggleKp(id: string) {
  expandedKp.value = expandedKp.value === id ? null : id
}

// ===== 评分维度 =====
const scoreDims = computed(() => {
  if (!verdict.value) return []
  const s = verdict.value.scores
  return [
    { label: '推理正确', value: s.reasoning, weight: 40, color: '#9d2933' },
    { label: '证据完整', value: s.evidence, weight: 25, color: '#c9a961' },
    { label: '知识运用', value: s.knowledge, weight: 20, color: '#4a6b5c' },
    { label: '逻辑严谨', value: s.logic, weight: 15, color: '#bfa46f' },
  ]
})

onMounted(() => {
  // 若未判案则跳回案件大厅
  if (!verdict.value) {
    router.replace('/cases')
    return
  }
  // 设置称号
  user.setTitle(verdict.value.title)
})

function goHome() {
  router.push('/')
}
function retry() {
  router.push(`/play/${props.caseId}`)
}
function goCases() {
  router.push('/cases')
}

function shareKnowledgeCard() {
  const kpTitles = knowledgePoints.value.map((kp, i) => `${['一', '二', '三', '四', '五'][i]}、${kp.title}`).join('\n')
  const text = `【大唐探案录】我已破获「${verdict.value?.truth.culprit}」一案，习得 ${knowledgePoints.value.length} 则古籍知识：\n\n${kpTitles}\n\n总评 ${verdict.value?.total} 分 · ${verdict.value?.title}\n\n来挑战你的探案能力！`
  
  if (navigator.share) {
    navigator.share({
      title: '大唐探案录 - 古籍知识卡片',
      text: text,
    })
  } else {
    navigator.clipboard.writeText(text)
    alert('知识卡片已复制到剪贴板')
  }
}
</script>

<template>
  <div class="min-h-screen py-10 px-6">
    <div class="max-w-4xl mx-auto" v-if="verdict">
      <!-- 顶部：判案结果印章 -->
      <div class="text-center mb-10 animate-fade-up">
        <div class="inline-flex items-center justify-center mb-4">
          <span class="seal h-20 w-20 font-kai text-2xl animate-seal-stamp">判</span>
        </div>
        <h1 class="font-kai text-6xl text-paper-100 text-glow-gold mb-3">
          {{ verdict.correct ? '明镜高悬' : '案有待察' }}
        </h1>
        <p class="font-song text-2xl text-gold-300 mb-2">
          {{ verdict.title }}
        </p>
        <p class="font-serif text-paper-200/50">
          总评 {{ verdict.total }} / 100 分
        </p>
      </div>

      <!-- 四维评分 -->
      <div class="ink-panel p-8 mb-8">
        <div class="flex items-center gap-2 mb-6">
          <Trophy :size="20" class="text-gold-400" />
          <h2 class="font-song text-2xl text-gold-300">四维考评</h2>
        </div>
        <div class="grid sm:grid-cols-2 gap-5">
          <div
            v-for="d in scoreDims"
            :key="d.label"
            class="bg-ink-950/40 p-4 rounded-sm border-l-2"
            :style="{ borderColor: d.color }"
          >
            <div class="flex items-center justify-between mb-2">
              <span class="font-song text-paper-100">{{ d.label }}</span>
              <span class="font-serif text-xs text-paper-200/50">权重 {{ d.weight }}%</span>
            </div>
            <div class="flex items-center gap-3">
              <div class="flex-1 h-2.5 bg-ink-700 rounded-full overflow-hidden">
                <div
                  class="h-full transition-all duration-700"
                  :style="{ width: d.value + '%', background: d.color }"
                />
              </div>
              <span class="font-song text-xl" :style="{ color: d.color }">
                {{ d.value }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- 真相卷宗 -->
      <div class="paper-panel classic-border p-8 md:p-12 mb-8 animate-ink-spread">
        <div class="text-center mb-6">
          <div class="flex justify-center mb-3">
            <span class="seal h-12 w-12 font-kai text-base">案</span>
          </div>
          <h2 class="font-kai text-4xl text-ink-900">真相大白</h2>
        </div>
        <div class="fret-divider mb-6"></div>

        <div class="space-y-5">
          <div>
            <div class="font-serif text-sm text-ink-600/70 mb-1">真凶</div>
            <div class="font-kai text-3xl text-cinnabar-600">{{ verdict.truth.culprit }}</div>
          </div>
          <div>
            <div class="font-serif text-sm text-ink-600/70 mb-1">作案手法</div>
            <p class="font-serif text-ink-800 leading-loose text-[15px]">
              {{ verdict.truth.method }}
            </p>
          </div>
          <div>
            <div class="font-serif text-sm text-ink-600/70 mb-1">作案动机</div>
            <p class="font-serif text-ink-800 leading-loose text-[15px]">
              {{ verdict.truth.motive }}
            </p>
          </div>
          <div class="pt-4 border-t border-ink-700/20">
            <div class="font-serif text-sm text-ink-600/70 mb-1">提刑官断语</div>
            <p class="font-serif text-ink-800 leading-loose italic">
              {{ verdict.review }}
            </p>
          </div>
        </div>
      </div>

      <!-- 知识卡片 -->
      <div class="mb-8">
        <div class="flex items-center justify-between mb-5">
          <div class="flex items-center gap-2">
            <BookOpen :size="20" class="text-gold-400" />
            <h2 class="font-song text-2xl text-gold-300">古籍知识卡片</h2>
            <span class="font-serif text-sm text-paper-200/50">
              已习得 {{ knowledgePoints.length }} 则
            </span>
          </div>
          <button
            class="btn-ghost px-4 py-2 rounded-sm flex items-center gap-2"
            @click="shareKnowledgeCard"
          >
            <Share2 :size="14" />
            <span class="font-serif text-sm">分享知识卡片</span>
          </button>
        </div>

        <div class="space-y-3">
          <div
            v-for="(kp, i) in knowledgePoints"
            :key="kp.id"
            class="ink-panel rounded-sm overflow-hidden transition-all"
            :class="expandedKp === kp.id ? 'border-gold-400/40' : ''"
          >
            <button
              class="w-full flex items-center gap-3 p-4 text-left"
              @click="toggleKp(kp.id)"
            >
              <span class="font-kai text-2xl text-cinnabar-400 w-8 text-center">
                {{ ['一', '二', '三', '四', '五'][i] }}
              </span>
              <div class="flex-1 min-w-0">
                <div class="font-song text-lg text-paper-100">{{ kp.title }}</div>
                <div class="font-serif text-xs text-gold-400/70 mt-0.5">
                  {{ kp.book }} · {{ kp.chapter }} ·
                  <span class="scroll-tag px-1.5 py-0.5 text-[10px]">{{ kp.category }}</span>
                </div>
              </div>
              <ChevronDown
                :size="18"
                class="text-paper-200/40 transition-transform flex-shrink-0"
                :class="{ 'rotate-180': expandedKp === kp.id }"
              />
            </button>

            <transition name="expand">
              <div v-if="expandedKp === kp.id" class="px-5 pb-5 pt-1 space-y-4">
                <div class="bg-ink-950/50 border-l-2 border-cinnabar-500 p-4 rounded-r-sm">
                  <div class="font-serif text-xs text-gold-400/70 mb-1.5">原文</div>
                  <p class="font-serif text-paper-100/90 italic leading-loose">
                    「{{ kp.original }}」
                  </p>
                </div>
                <div class="px-4">
                  <div class="font-serif text-xs text-gold-400/70 mb-1.5">译文</div>
                  <p class="font-serif text-paper-200/70 leading-loose text-sm">
                    {{ kp.translation }}
                  </p>
                </div>
                <div class="px-4">
                  <div class="font-serif text-xs text-cinnabar-400/80 mb-1.5 flex items-center gap-1">
                    <Sparkles :size="12" />
                    破案要义
                  </div>
                  <p class="font-serif text-paper-200/80 leading-loose text-sm">
                    {{ kp.explanation }}
                  </p>
                </div>
              </div>
            </transition>
          </div>
        </div>
      </div>

      <!-- 知识测验 -->
      <div class="ink-panel p-8 mb-10">
        <div class="flex items-center gap-2 mb-2">
          <ScrollText :size="20" class="text-gold-400" />
          <h2 class="font-song text-2xl text-gold-300">知识测验</h2>
        </div>
        <p class="font-serif text-sm text-paper-200/50 mb-6">
          答题以固所学，每题 20 分，计入江湖声望。
        </p>

        <div v-if="quizSubmitted" class="mb-6 p-4 bg-ink-950/50 rounded-sm border border-gold-400/20 text-center">
          <Award :size="28" class="mx-auto text-gold-400 mb-2" />
          <div class="font-song text-2xl text-gold-300">
            答对 {{ quizCorrectCount }} / {{ quiz.length }} 题
          </div>
          <div class="font-serif text-sm text-paper-200/60 mt-1">
            掌握度 {{ quizMastery }}% · 声望 +{{ quizCorrectCount * 20 }}
          </div>
        </div>

        <div class="space-y-6">
          <div
            v-for="(q, qi) in quiz"
            :key="q.id"
            class="bg-ink-950/40 p-5 rounded-sm"
          >
            <div class="flex items-start gap-2 mb-3">
              <span class="font-kai text-xl text-cinnabar-400 flex-shrink-0">
                {{ ['壹', '贰', '叁', '肆', '伍'][qi] }}、
              </span>
              <p class="font-serif text-paper-100 leading-relaxed">{{ q.question }}</p>
            </div>
            <div class="space-y-2 ml-7">
              <button
                v-for="(opt, oi) in q.options"
                :key="oi"
                class="w-full flex items-center gap-2 px-3 py-2 rounded-sm font-serif text-sm transition-all text-left"
                :class="[
                  answers[qi] === oi
                    ? quizSubmitted
                      ? oi === q.answer
                        ? 'bg-emerald-600/30 border border-emerald-500 text-paper-100'
                        : 'bg-cinnabar-600/30 border border-cinnabar-500 text-paper-100'
                      : 'bg-cinnabar-600/20 border border-cinnabar-500/60 text-paper-100'
                    : quizSubmitted && oi === q.answer
                      ? 'bg-emerald-600/20 border border-emerald-500/50 text-emerald-300'
                      : 'bg-ink-900/40 border border-gold-400/10 text-paper-200/70 hover:border-gold-400/40',
                ]"
                :disabled="quizSubmitted"
                @click="selectAnswer(qi, oi)"
              >
                <span class="font-kai text-cinnabar-400/70 w-4">{{ ['甲','乙','丙','丁'][oi] }}</span>
                <span class="flex-1">{{ opt }}</span>
                <Check
                  v-if="quizSubmitted && oi === q.answer"
                  :size="14"
                  class="text-emerald-400"
                />
                <X
                  v-if="quizSubmitted && answers[qi] === oi && oi !== q.answer"
                  :size="14"
                  class="text-cinnabar-400"
                />
              </button>
            </div>
          </div>
        </div>

        <div class="text-center mt-6" v-if="!quizSubmitted">
          <button
            class="btn-cinnabar px-10 py-3 rounded-sm flex items-center gap-2 mx-auto"
            :disabled="answers.some((a) => a === null)"
            @click="submitQuiz"
          >
            <Gavel :size="16" />
            交卷
          </button>
          <p v-if="answers.some((a) => a === null)" class="font-serif text-xs text-paper-200/40 mt-2">
            尚有未答之题
          </p>
        </div>
      </div>

      <!-- 底部导航 -->
      <div class="flex flex-wrap items-center justify-center gap-3 pb-10">
        <button
          class="btn-ghost px-6 py-2.5 rounded-sm font-song flex items-center gap-2"
          @click="retry"
        >
          <RotateCcw :size="15" />
          重审此案
        </button>
        <button
          class="btn-ghost px-6 py-2.5 rounded-sm font-song flex items-center gap-2"
          @click="goCases"
        >
          <BookOpen :size="15" />
          案件大厅
        </button>
        <button
          class="btn-cinnabar px-8 py-2.5 rounded-sm font-song flex items-center gap-2"
          @click="goHome"
        >
          <Home :size="15" />
          归第
        </button>
      </div>
    </div>

    <!-- 未判案占位 -->
    <div v-else class="max-w-md mx-auto text-center py-32">
      <p class="font-serif text-paper-200/50 mb-4">尚未结案</p>
      <button class="btn-cinnabar px-6 py-2 rounded-sm" @click="goCases">返回案件大厅</button>
    </div>
  </div>
</template>

<style scoped>
.expand-enter-active,
.expand-leave-active {
  transition: all 0.3s ease;
  overflow: hidden;
}
.expand-enter-from,
.expand-leave-to {
  opacity: 0;
  max-height: 0;
}
.expand-enter-to,
.expand-leave-from {
  opacity: 1;
  max-height: 800px;
}
</style>
