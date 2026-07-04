<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCaseStore } from '@/stores/caseStore'
import { useChatStore } from '@/stores/chatStore'
import { useInferenceStore } from '@/stores/inferenceStore'
import ChatPanel from '@/components/ChatPanel.vue'
import EvidencePanel from '@/components/EvidencePanel.vue'
import InferenceBoard from '@/components/InferenceBoard.vue'
import ScenePanel from '@/components/ScenePanel.vue'
import DifficultyStars from '@/components/DifficultyStars.vue'
import {
  ChevronLeft,
  MessageSquare,
  FileText,
  Sparkles,
  MapPin,
  Clock,
  KeyRound,
  Save,
} from 'lucide-vue-next'

const props = defineProps<{ caseId: string }>()
const router = useRouter()
const cs = useCaseStore()
const chat = useChatStore()
const inf = useInferenceStore()

type Tab = 'chat' | 'evidence' | 'inference' | 'scene'
const activeTab = ref<Tab>('chat')

const tabs = [
  { key: 'chat' as Tab, label: '问话', icon: MessageSquare },
  { key: 'scene' as Tab, label: '搜证', icon: MapPin },
  { key: 'evidence' as Tab, label: '证据', icon: FileText },
  { key: 'inference' as Tab, label: '推理', icon: Sparkles },
]

const elapsedSeconds = ref(0)
let timer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  cs.loadCase(props.caseId)
  chat.initCase(props.caseId)
  inf.reset()
  elapsedSeconds.value = 0
  timer = setInterval(() => {
    elapsedSeconds.value++
  }, 1000)
})

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
  }
})

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

const caseData = computed(() => cs.activeCase)
const collectedCount = computed(() => cs.collectedEvidences.length)
const totalCount = computed(() => cs.evidences.length)
const keyCollected = computed(() => cs.collectedEvidences.filter((e) => e.isKey).length)
const keyTotal = computed(() => cs.evidences.filter((e) => e.isKey).length)

function back() {
  router.push(`/cases/${props.caseId}`)
}
</script>

<template>
  <div class="h-screen flex flex-col bg-ink-950">
    <!-- 顶部条 -->
    <header class="flex-shrink-0 border-b border-gold-400/20 bg-ink-900/80 backdrop-blur-md">
      <div class="flex items-center justify-between px-5 py-3">
        <div class="flex items-center gap-4">
          <button
            class="text-paper-200/60 hover:text-gold-300 transition-colors flex items-center gap-1 font-serif text-sm"
            @click="back"
          >
            <ChevronLeft :size="16" />
            暂离
          </button>
          <div class="h-6 w-px bg-gold-400/20" />
          <div>
            <div class="flex items-center gap-2">
              <h1 class="font-kai text-2xl text-paper-100 text-glow-gold">
                {{ caseData?.title }}
              </h1>
              <DifficultyStars v-if="caseData" :difficulty="caseData.difficulty" />
            </div>
            <div class="font-serif text-xs text-paper-200/50 flex items-center gap-4 mt-0.5">
              <span class="flex items-center gap-1">
                <Clock :size="11" class="text-gold-400/60" />
                {{ formatTime(elapsedSeconds) }} / {{ caseData?.recommendedMinutes }}分钟
              </span>
              <span class="flex items-center gap-1">
                <KeyRound :size="11" class="text-cinnabar-400" />
                关键证据 {{ keyCollected }}/{{ keyTotal }}
              </span>
              <span class="flex items-center gap-1">
                <FileText :size="11" class="text-gold-400/60" />
                证物 {{ collectedCount }}/{{ totalCount }}
              </span>
            </div>
          </div>
        </div>

        <!-- Tab 切换 -->
        <nav class="flex items-center gap-1 bg-ink-950/60 p-1 rounded-sm border border-gold-400/15">
          <button
            v-for="t in tabs"
            :key="t.key"
            class="px-5 py-2 rounded-sm font-song text-sm flex items-center gap-2 transition-all"
            :class="
              activeTab === t.key
                ? 'bg-gradient-to-br from-cinnabar-600 to-cinnabar-700 text-paper-100 shadow-seal'
                : 'text-paper-200/60 hover:text-paper-100'
            "
            @click="activeTab = t.key"
          >
            <component :is="t.icon" :size="15" />
            {{ t.label }}
            <span
              v-if="t.key === 'evidence' && collectedCount > 0"
              class="font-serif text-[10px] px-1.5 py-0.5 rounded-full"
              :class="activeTab === t.key ? 'bg-paper-100/20' : 'bg-gold-400/20 text-gold-300'"
            >
              {{ collectedCount }}
            </span>
            <span
              v-if="t.key === 'inference' && inf.nodes.length > 0"
              class="font-serif text-[10px] px-1.5 py-0.5 rounded-full"
              :class="activeTab === t.key ? 'bg-paper-100/20' : 'bg-gold-400/20 text-gold-300'"
            >
              {{ inf.nodes.length }}
            </span>
          </button>
        </nav>
      </div>
    </header>

    <!-- 主体 -->
    <main class="flex-1 min-h-0 relative">
      <div v-show="activeTab === 'chat'" class="absolute inset-0">
        <ChatPanel />
      </div>
      <div v-show="activeTab === 'scene'" class="absolute inset-0">
        <ScenePanel />
      </div>
      <div v-show="activeTab === 'evidence'" class="absolute inset-0">
        <EvidencePanel />
      </div>
      <div v-show="activeTab === 'inference'" class="absolute inset-0">
        <InferenceBoard />
      </div>
    </main>
  </div>
</template>
