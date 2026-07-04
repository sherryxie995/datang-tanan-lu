<script setup lang="ts">
import { computed, ref } from 'vue'
import { useCaseStore } from '@/stores/caseStore'
import { useInferenceStore } from '@/stores/inferenceStore'
import KnowledgeLinkPanel from './KnowledgeLinkPanel.vue'
import type { Evidence } from '@/types'
import { Search, Lock, KeyRound, FileText, MapPin, X, Plus, Filter, Sparkles } from 'lucide-vue-next'

const cs = useCaseStore()
const inf = useInferenceStore()

const selected = ref<Evidence | null>(null)
const searchQuery = ref('')
const showKeyOnly = ref(false)

const collected = computed(() => {
  let result = cs.collectedEvidences
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    result = result.filter((e) => 
      e.name.toLowerCase().includes(q) || 
      e.description.toLowerCase().includes(q)
    )
  }
  if (showKeyOnly.value) {
    result = result.filter((e) => e.isKey)
  }
  return result
})

const uncollectedCount = computed(
  () => cs.evidences.length - cs.collectedEvidences.length,
)
const keyCollectedCount = computed(
  () => cs.collectedEvidences.filter((e) => e.isKey).length,
)
const keyTotalCount = computed(
  () => cs.evidences.filter((e) => e.isKey).length,
)

function addToBoard(ev: Evidence) {
  if (inf.nodes.some((n) => n.refId === ev.id)) return
  inf.addNode('evidence', ev.name, ev.id)
  selected.value = null
}

function credibilityColor(c: number) {
  if (c >= 85) return 'text-emerald-400'
  if (c >= 60) return 'text-gold-400'
  return 'text-cinnabar-400'
}
</script>

<template>
  <div class="flex flex-col h-full">
    <!-- 顶部统计 -->
    <div class="flex-shrink-0 px-5 py-4 border-b border-gold-400/15 bg-ink-900/60">
      <div class="flex items-center justify-between mb-2">
        <h3 class="font-song text-xl text-gold-300 flex items-center gap-2">
          <FileText :size="18" />
          证据卷袋
        </h3>
        <div class="font-serif text-sm">
          <span class="text-paper-100">{{ collected.length }}</span>
          <span class="text-paper-200/40"> / {{ cs.evidences.length }} 件</span>
        </div>
      </div>
      <div class="flex items-center gap-4 text-xs font-serif">
        <div class="flex items-center gap-1.5">
          <KeyRound :size="12" class="text-cinnabar-400" />
          <span class="text-paper-200/60">关键证据</span>
          <span class="text-cinnabar-300">{{ keyCollectedCount }} / {{ keyTotalCount }}</span>
        </div>
        <div class="flex items-center gap-1.5">
          <Search :size="12" class="text-gold-400/60" />
          <span class="text-paper-200/60">尚有</span>
          <span class="text-gold-300">{{ uncollectedCount }}</span>
          <span class="text-paper-200/60">件未寻得</span>
        </div>
      </div>
      <p class="font-serif text-[11px] text-paper-200/40 mt-2">
        询仵作、命捕快搜证、传唤嫌疑人出示证物，皆可得新证据。
      </p>

      <!-- 搜索与筛选 -->
      <div class="flex items-center gap-2 mt-3">
        <div class="flex-1 relative">
          <Search :size="12" class="absolute left-2 top-1/2 -translate-y-1/2 text-paper-200/40" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="搜证物..."
            class="w-full bg-ink-950/60 border border-gold-400/20 rounded-sm pl-6 pr-3 py-1.5 font-serif text-xs text-paper-200 focus:outline-none focus:border-cinnabar-500/60 placeholder:text-paper-200/30"
          />
        </div>
        <button
          class="btn-ghost px-2.5 py-1.5 rounded-sm text-xs flex items-center gap-1"
          :class="{ 'bg-cinnabar-600/30 border-cinnabar-500/60': showKeyOnly }"
          @click="showKeyOnly = !showKeyOnly"
        >
          <KeyRound :size="12" />
          关键
        </button>
      </div>
    </div>

    <!-- 证据网格 -->
    <div class="flex-1 overflow-y-auto p-5">
      <div v-if="collected.length === 0" class="text-center py-16">
        <Lock :size="32" class="mx-auto text-paper-200/20 mb-3" />
        <p class="font-serif text-paper-200/40">尚未收集任何证据</p>
        <p class="font-serif text-xs text-paper-200/30 mt-2">
          先往"对话"问仵作、捕快获取线索
        </p>
      </div>

      <div v-else class="grid sm:grid-cols-2 gap-3">
        <button
          v-for="ev in collected"
          :key="ev.id"
          class="paper-panel p-4 text-left rounded-sm hover:scale-[1.02] hover:shadow-lg transition-all relative group"
          @click="selected = ev"
        >
          <!-- 关键证据角标 -->
          <span
            v-if="ev.isKey"
            class="absolute top-2 right-2 seal h-7 w-7 font-kai text-[10px] animate-seal-stamp"
          >
            要
          </span>

          <div class="flex items-start gap-2 mb-2">
            <span class="seal h-9 w-9 font-kai text-sm flex-shrink-0">{{ ev.name[0] }}</span>
            <div class="min-w-0">
              <div class="font-song text-ink-900 text-lg leading-tight">{{ ev.name }}</div>
              <div class="font-serif text-[11px] text-ink-600/70 flex items-center gap-1 mt-0.5">
                <MapPin :size="10" />
                {{ ev.source }}
              </div>
            </div>
          </div>

          <p class="font-serif text-ink-700 text-xs leading-relaxed line-clamp-3 mb-2">
            {{ ev.description }}
          </p>

          <div class="flex items-center justify-between">
            <div class="flex items-center gap-1.5">
              <div class="w-20 h-1 bg-ink-700/40 rounded-full overflow-hidden">
                <div
                  class="h-full transition-all"
                  :class="
                    ev.credibility >= 85
                      ? 'bg-emerald-600'
                      : ev.credibility >= 60
                        ? 'bg-gold-500'
                        : 'bg-cinnabar-500'
                  "
                  :style="{ width: ev.credibility + '%' }"
                />
              </div>
              <span class="font-serif text-[10px]" :class="credibilityColor(ev.credibility)">
                {{ ev.credibility }}
              </span>
            </div>
            <span
              class="font-serif text-[10px] text-cinnabar-600 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5"
            >
              <Plus :size="10" />
              入画板
            </span>
          </div>
        </button>
      </div>

      <!-- 未收集提示 -->
      <div v-if="uncollectedCount > 0" class="mt-6 pt-4 border-t border-gold-400/10">
        <div class="font-serif text-xs text-paper-200/40 mb-2">尚待发现</div>
        <div class="grid grid-cols-3 gap-2">
          <div
            v-for="n in uncollectedCount"
            :key="n"
            class="ink-panel p-3 rounded-sm flex items-center justify-center"
          >
            <Lock :size="16" class="text-paper-200/20" />
          </div>
        </div>
      </div>
    </div>

    <!-- 证据详情弹层 -->
    <transition name="modal">
      <div
        v-if="selected"
        class="absolute inset-0 z-20 flex items-center justify-center p-6 bg-ink-950/80 backdrop-blur-sm"
        @click.self="selected = null"
      >
        <div class="paper-panel classic-border max-w-lg w-full p-8 relative animate-fade-up">
          <button
            class="absolute top-3 right-3 text-ink-600 hover:text-cinnabar-600 transition-colors"
            @click="selected = null"
          >
            <X :size="20" />
          </button>

          <div class="flex items-center gap-3 mb-5">
            <span
              v-if="selected.isKey"
              class="seal h-8 w-8 font-kai text-xs"
            >要</span>
            <span class="seal h-12 w-12 font-kai text-lg">{{ selected.name[0] }}</span>
            <div>
              <h3 class="font-kai text-3xl text-ink-900">{{ selected.name }}</h3>
              <div class="font-serif text-xs text-ink-600/70 flex items-center gap-1">
                <MapPin :size="11" />
                {{ selected.source }}
              </div>
            </div>
          </div>

          <div class="fret-divider mb-5"></div>

          <p class="font-serif text-ink-800 leading-loose text-[15px] mb-5">
            {{ selected.description }}
          </p>

          <KnowledgeLinkPanel :evidence-id="selected.id" />

          <div class="flex items-center justify-between mb-5">
            <div>
              <div class="font-serif text-xs text-ink-600/70 mb-1">可信度</div>
              <div class="flex items-center gap-2">
                <div class="w-32 h-2 bg-ink-700/40 rounded-full overflow-hidden">
                  <div
                    class="h-full"
                    :class="
                      selected.credibility >= 85
                        ? 'bg-emerald-600'
                        : selected.credibility >= 60
                          ? 'bg-gold-500'
                          : 'bg-cinnabar-500'
                    "
                    :style="{ width: selected.credibility + '%' }"
                  />
                </div>
                <span class="font-song text-lg" :class="credibilityColor(selected.credibility)">
                  {{ selected.credibility }}
                </span>
              </div>
            </div>
            <div v-if="selected.isKey">
              <span class="seal h-8 px-3 font-kai text-xs">关键证物</span>
            </div>
          </div>

          <button
            class="btn-cinnabar w-full py-3 rounded-sm flex items-center justify-center gap-2"
            :disabled="inf.nodes.some((n) => n.refId === selected.id)"
            @click="addToBoard(selected!)"
          >
            <Plus :size="16" />
            <span v-if="inf.nodes.some((n) => n.refId === selected.id)">已在画板中</span>
            <span v-else>添加至推理画板</span>
          </button>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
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
