<script setup lang="ts">
import { computed, ref } from 'vue'
import { useCaseStore } from '@/stores/caseStore'
import type { Evidence, Scene } from '@/types'
import { MapPin, Search, Eye, Lock, ChevronRight, Sparkles, Loader2 } from 'lucide-vue-next'

const cs = useCaseStore()

const selectedEvidence = ref<Evidence | null>(null)
const isSearching = ref(false)
const highlightedEvidence = ref<Evidence | null>(null)
const showEvidenceModal = ref(false)

const scenes = computed(() => cs.scenes)
const currentScene = computed(() => cs.currentScene)

const sceneEvidenceMap = computed(() => {
  const map: Record<string, Evidence[]> = {}
  for (const ev of cs.evidences) {
    if (ev.sceneId) {
      if (!map[ev.sceneId]) map[ev.sceneId] = []
      map[ev.sceneId].push(ev)
    }
  }
  return map
})

const currentSceneEvidences = computed(() => {
  if (!currentScene.value) return []
  return sceneEvidenceMap.value[currentScene.value.id] || []
})

const sceneBackgroundImage = computed(() => {
  if (!currentScene.value) return ''
  const imageMap: Record<string, string> = {
    'scene-study': '/scenes/study%20room.png',
    'scene-side': '/scenes/sideroom.png',
    'scene-bedroom': '/scenes/bedroom.png',
    'scene-window': '/scenes/garden.png',
    'scene-autopsy': '/scenes/morgue.png',
  }
  return imageMap[currentScene.value.id] || ''
})

function selectScene(scene: Scene) {
  cs.setCurrentScene(scene.id)
  highlightedEvidence.value = null
}

async function searchCurrentScene() {
  if (!currentScene.value || isSearching.value) return
  
  isSearching.value = true
  
  await new Promise(resolve => setTimeout(resolve, 1500))
  
  cs.searchScene(currentScene.value.id)
  isSearching.value = false
  
  const uncollectedEvidences = currentSceneEvidences.value.filter(e => !e.collected)
  if (uncollectedEvidences.length > 0) {
    highlightedEvidence.value = uncollectedEvidences[0]
  }
}

function highlightEvidence(ev: Evidence) {
  highlightedEvidence.value = ev
}

function openEvidenceModal(ev: Evidence) {
  selectedEvidence.value = ev
  showEvidenceModal.value = true
  highlightedEvidence.value = null
}

function collectEvidence() {
  if (!selectedEvidence.value) return
  cs.collectEvidence(selectedEvidence.value.id)
  showEvidenceModal.value = false
  selectedEvidence.value = null
}

function getSceneIcon(sceneId: string) {
  const icons: Record<string, string> = {
    'scene-study': '书房',
    'scene-side': '侧室',
    'scene-bedroom': '卧房',
    'scene-window': '花园',
    'scene-autopsy': '验房',
  }
  return icons[sceneId] || '?'
}

function getEvidenceIcon(evId: string) {
  const icons: Record<string, string> = {
    'ev-wine': '杯',
    'ev-livor': '尸',
    'ev-bowl': '碗',
    'ev-arsenic': '霜',
    'ev-divorce': '书',
    'ev-footprint': '印',
    'ev-needle': '针',
  }
  return icons[evId] || '证'
}
</script>

<template>
  <div class="flex flex-col h-full">
    <div class="flex-shrink-0 border-b border-gold-400/15 px-4 py-3 bg-ink-900/60">
      <div class="flex items-center gap-2 mb-2">
        <MapPin :size="14" class="text-gold-400/60" />
        <span class="font-song text-sm text-gold-300/70">案发现场</span>
      </div>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="scene in scenes"
          :key="scene.id"
          class="px-3 py-1.5 rounded-sm font-serif text-xs flex items-center gap-1.5 transition-all"
          :class="[
            cs.currentSceneId === scene.id
              ? 'bg-cinnabar-600/40 text-paper-100 border border-cinnabar-500'
              : 'btn-ghost text-paper-200/70 hover:text-paper-100',
          ]"
          @click="selectScene(scene)"
        >
          <span class="seal h-5 w-5 font-kai text-[9px]">{{ getSceneIcon(scene.id)[0] }}</span>
          {{ scene.name }}
          <span
            v-if="scene.searched"
            class="w-1.5 h-1.5 rounded-full bg-emerald-400"
          />
        </button>
      </div>
    </div>

    <div v-if="currentScene" class="flex-shrink-0 px-5 py-3 border-b border-gold-400/10 bg-ink-950/40">
      <div class="flex items-start justify-between gap-3">
        <div>
          <div class="font-song text-lg text-gold-300">{{ currentScene.name }}</div>
          <p class="font-serif text-xs text-paper-200/60 leading-relaxed mt-1">
            {{ currentScene.description }}
          </p>
        </div>
        <button
          class="flex-shrink-0 btn-cinnabar px-3 py-1.5 rounded-sm text-xs flex items-center gap-1 disabled:opacity-40"
          :disabled="currentScene.searched || isSearching"
          @click="searchCurrentScene"
        >
          <Loader2 v-if="isSearching" :size="12" class="animate-spin" />
          <Search v-else :size="12" />
          {{ isSearching ? '搜证中...' : (currentScene.searched ? '已搜' : '搜证') }}
        </button>
      </div>
    </div>

    <div class="flex-1 overflow-hidden p-0">
      <div v-if="currentScene" class="relative w-full h-full ink-panel overflow-hidden">
        <div
          class="absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-700"
          :class="{ 'scale-105': sceneBackgroundImage }"
          :style="sceneBackgroundImage ? { backgroundImage: `url(${sceneBackgroundImage})` } : { background: 'linear-gradient(to bottom right, rgba(26, 32, 44, 0.9), rgba(15, 23, 42, 0.95))' }"
        >
          <div class="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/30 to-ink-950/40"></div>
        </div>

        <div v-if="isSearching" class="absolute inset-0 flex items-center justify-center bg-ink-950/70 backdrop-blur-sm z-10">
          <div class="text-center">
            <div class="flex items-center justify-center gap-2 mb-3">
              <Loader2 :size="24" class="text-gold-400 animate-spin" />
              <span class="font-song text-sm text-gold-300">捕快正在搜寻现场...</span>
            </div>
            <p class="font-serif text-xs text-paper-200/50">仔细勘查每一处可疑之处</p>
          </div>
        </div>

        <div class="absolute top-3 left-3 bg-ink-950/60 backdrop-blur-sm px-3 py-2 rounded-sm border border-gold-400/20">
          <span class="seal h-8 w-8 font-kai text-xs">{{ getSceneIcon(currentScene.id)[0] }}</span>
          <span class="font-kai text-lg text-gold-300/90 ml-2">{{ currentScene.name }}</span>
        </div>

        <template v-for="ev in currentSceneEvidences" :key="ev.id">
          <button
            v-if="ev.collected"
            class="absolute transform -translate-x-1/2 -translate-y-1/2 group z-10"
            :style="{
              left: ev.scenePosition?.x + '%' || '50%',
              top: ev.scenePosition?.y + '%' || '50%',
            }"
            @click="openEvidenceModal(ev)"
          >
            <div
              class="w-10 h-10 rounded-full flex items-center justify-center transition-all group-hover:scale-125 border-2"
              :class="[
                ev.isKey
                  ? 'bg-cinnabar-600 border-cinnabar-400 animate-pulse-glow'
                  : 'bg-gold-600/60 border-gold-400/60',
              ]"
            >
              <Eye :size="14" class="text-paper-100" />
            </div>
            <div class="absolute top-full left-1/2 -translate-x-1/2 mt-2 whitespace-nowrap">
              <span
                class="px-2 py-0.5 rounded-sm font-song text-[10px] text-paper-100"
                :class="ev.isKey ? 'bg-cinnabar-600/80' : 'bg-gold-600/60'"
              >
                {{ ev.name }}
              </span>
            </div>
          </button>

          <button
            v-else-if="currentScene.searched && highlightedEvidence?.id === ev.id"
            class="absolute transform -translate-x-1/2 -translate-y-1/2 z-20 animate-bounce-in"
            :style="{
              left: ev.scenePosition?.x + '%' || '50%',
              top: ev.scenePosition?.y + '%' || '50%',
            }"
            @click="openEvidenceModal(ev)"
          >
            <div class="relative">
              <div class="absolute inset-0 bg-cinnabar-500/40 rounded-full animate-ping"></div>
              <div class="absolute inset-0 bg-cinnabar-500/20 rounded-full animate-ping" style="animation-delay: 0.3s"></div>
              <div class="relative w-12 h-12 rounded-full bg-cinnabar-600 border-2 border-cinnabar-400 flex items-center justify-center shadow-lg">
                <Search :size="16" class="text-paper-100" />
              </div>
            </div>
            <div class="absolute top-full left-1/2 -translate-x-1/2 mt-2 whitespace-nowrap">
              <span class="px-2 py-0.5 rounded-sm font-song text-[10px] text-paper-100 bg-cinnabar-600/90">
                {{ ev.name }}
              </span>
            </div>
          </button>

          <button
            v-else-if="currentScene.searched"
            class="absolute transform -translate-x-1/2 -translate-y-1/2 opacity-0 z-10 hover:opacity-100 transition-opacity"
            :style="{
              left: ev.scenePosition?.x + '%' || '50%',
              top: ev.scenePosition?.y + '%' || '50%',
            }"
            @click="openEvidenceModal(ev)"
          >
            <div class="w-8 h-8 rounded-full bg-gold-600/80 border-2 border-gold-400 flex items-center justify-center">
              <Sparkles :size="12" class="text-paper-100" />
            </div>
          </button>
        </template>

        <div
          v-if="!currentScene.searched"
          class="absolute inset-0 flex items-center justify-center bg-ink-950/60"
        >
          <div class="text-center">
            <Search :size="32" class="mx-auto text-paper-200/20 mb-2" />
            <p class="font-serif text-sm text-paper-200/40">点击上方"搜证"按钮</p>
            <p class="font-serif text-xs text-paper-200/30">命捕快勘查此区域</p>
          </div>
        </div>

        <div
          v-if="currentScene.searched && currentSceneEvidences.every((e) => e.collected)"
          class="absolute bottom-3 right-3"
        >
          <span class="scroll-tag px-2 py-0.5 text-xs">勘查完毕</span>
        </div>

        <div class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-ink-950/95 via-ink-950/85 to-transparent p-4 border-t border-gold-400/10">
          <div class="font-song text-sm text-gold-300/80 mb-2 flex items-center gap-1.5">
            <MapPin :size="12" />
            此处证物
          </div>
          <div class="grid grid-cols-3 gap-2">
            <div
              v-for="ev in currentSceneEvidences"
              :key="ev.id"
              class="paper-panel p-2 rounded-sm cursor-pointer transition-all"
              :class="[
                ev.collected ? 'hover:scale-[1.02]' : 'opacity-50',
                selectedEvidence?.id === ev.id ? 'ring-2 ring-cinnabar-500' : '',
              ]"
              @click="ev.collected && openEvidenceModal(ev)"
            >
              <div class="flex items-center gap-1">
                <span
                  v-if="ev.isKey"
                  class="seal h-3.5 w-3.5 font-kai text-[8px]"
                >要</span>
                <span class="font-song text-ink-800 text-[11px]">{{ ev.name }}</span>
                <Lock :size="9" v-if="!ev.collected" class="ml-auto text-ink-600/40" />
                <ChevronRight :size="9" v-else class="ml-auto text-cinnabar-600/60" />
              </div>
              <div class="font-serif text-[9px] text-ink-600/50 mt-0.5 truncate">
                {{ ev.source }}
              </div>
            </div>
            <div
              v-if="currentSceneEvidences.length === 0"
              class="col-span-3 ink-panel p-3 rounded-sm flex items-center justify-center"
            >
              <span class="font-serif text-xs text-paper-200/40">此区域暂无证物</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <transition name="modal">
      <div
        v-if="showEvidenceModal && selectedEvidence"
        class="absolute inset-0 z-20 flex items-center justify-center p-6 bg-ink-950/85 backdrop-blur-sm"
        @click.self="showEvidenceModal = false"
      >
        <div class="paper-panel classic-border max-w-md w-full p-6 relative animate-fade-up">
          <button
            class="absolute top-3 right-3 text-ink-600 hover:text-cinnabar-600 transition-colors"
            @click="showEvidenceModal = false"
          >
            <ChevronRight :size="20" class="rotate-90" />
          </button>

          <div class="flex items-center gap-3 mb-4">
            <span
              v-if="selectedEvidence.isKey"
              class="seal h-8 w-8 font-kai text-xs"
            >要</span>
            <span class="seal h-10 w-10 font-kai text-lg">{{ getEvidenceIcon(selectedEvidence.id) }}</span>
            <div>
              <h3 class="font-kai text-2xl text-ink-900">{{ selectedEvidence.name }}</h3>
              <div class="font-serif text-xs text-ink-600/70">{{ selectedEvidence.source }}</div>
            </div>
          </div>

          <div class="fret-divider mb-4"></div>

          <div class="flex items-start gap-4 mb-4">
            <div class="flex-shrink-0 w-24 h-24 bg-ink-100 rounded-lg border border-ink-300 flex items-center justify-center overflow-hidden">
              <span class="font-kai text-4xl text-ink-600">{{ getEvidenceIcon(selectedEvidence.id) }}</span>
            </div>
            <p class="font-serif text-ink-800 leading-loose text-sm flex-1">
              {{ selectedEvidence.description }}
            </p>
          </div>

          <div class="flex items-center justify-between mb-4">
            <div>
              <div class="font-serif text-xs text-ink-600/70 mb-1">可信度</div>
              <div class="flex items-center gap-2">
                <div class="w-24 h-1.5 bg-ink-700/40 rounded-full overflow-hidden">
                  <div
                    class="h-full"
                    :class="[
                      selectedEvidence.credibility >= 85
                        ? 'bg-emerald-600'
                        : selectedEvidence.credibility >= 60
                          ? 'bg-gold-500'
                          : 'bg-cinnabar-500',
                    ]"
                    :style="{ width: selectedEvidence.credibility + '%' }"
                  />
                </div>
                <span class="font-song text-base" :class="[
                  selectedEvidence.credibility >= 85
                    ? 'text-emerald-600'
                    : selectedEvidence.credibility >= 60
                      ? 'text-gold-600'
                      : 'text-cinnabar-600',
                ]">
                  {{ selectedEvidence.credibility }}
                </span>
              </div>
            </div>
            <div v-if="selectedEvidence.isKey">
              <span class="seal h-6 px-2 font-kai text-[10px]">关键</span>
            </div>
          </div>

          <div class="flex gap-3">
            <button
              class="flex-1 btn-cinnabar py-2 rounded-sm font-song text-sm flex items-center justify-center gap-1.5"
              @click="collectEvidence"
            >
              <Sparkles :size="14" />
              收入证据库
            </button>
            <button
              class="px-4 py-2 rounded-sm font-song text-sm text-ink-700 hover:text-ink-900 transition-colors"
              @click="showEvidenceModal = false"
            >
              暂不收
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
@keyframes bounce-in {
  0% { opacity: 0; transform: translate(-50%, -50%) scale(0.3); }
  50% { opacity: 1; transform: translate(-50%, -50%) scale(1.1); }
  70% { transform: translate(-50%, -50%) scale(0.9); }
  100% { transform: translate(-50%, -50%) scale(1); }
}
.animate-bounce-in {
  animation: bounce-in 0.5s ease-out forwards;
}
@keyframes pulse-glow {
  0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); }
  50% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
}
.animate-pulse-glow {
  animation: pulse-glow 2s ease-in-out infinite;
}
@keyframes fade-in {
  from { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }
  to { opacity: 1; transform: translate(-50%, -50%) scale(1); }
}
.animate-fade-in {
  animation: fade-in 0.4s ease-out forwards;
}
@keyframes fade-up {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-up {
  animation: fade-up 0.3s ease-out forwards;
}
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>
