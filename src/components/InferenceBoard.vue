<script setup lang="ts">
import { ref, computed, markRaw } from 'vue'
import { VueFlow, useVueFlow, type Edge, type Node } from '@vue-flow/core'
import { Background } from '@vue-flow/background'
import { Controls } from '@vue-flow/controls'
import { MiniMap } from '@vue-flow/minimap'
import '@vue-flow/core/dist/style.css'
import '@vue-flow/core/dist/theme-default.css'
import '@vue-flow/controls/dist/style.css'
import '@vue-flow/minimap/dist/style.css'

import { useInferenceStore } from '@/stores/inferenceStore'
import { useCaseStore } from '@/stores/caseStore'
import { useRouter } from 'vue-router'
import type { NodeType } from '@/types'
import {
  FileText,
  Users,
  Heart,
  Clock,
  Sparkles,
  AlertTriangle,
  Lightbulb,
  Gavel,
  Plus,
  X,
} from 'lucide-vue-next'

const inf = useInferenceStore()
const cs = useCaseStore()
const router = useRouter()

const { onConnect, onNodeDragStop } = useVueFlow()

// ===== 节点调色板 =====
const palette = [
  { type: 'evidence' as NodeType, label: '证据', icon: markRaw(FileText), color: '#9d2933' },
  { type: 'person' as NodeType, label: '人物', icon: markRaw(Users), color: '#bfa46f' },
  { type: 'motive' as NodeType, label: '动机', icon: markRaw(Heart), color: '#c0392b' },
  { type: 'time' as NodeType, label: '时间', icon: markRaw(Clock), color: '#4a6b5c' },
]

// ===== 候选池：从案件数据生成可拖入的节点选项 =====
const candidates = computed(() => {
  const list: { type: NodeType; label: string; refId?: string }[] = []
  // 已收集证据
  for (const ev of cs.collectedEvidences) {
    list.push({ type: 'evidence', label: ev.name, refId: ev.id })
  }
  // 嫌疑人
  for (const npc of cs.suspectNpcs) {
    list.push({ type: 'person', label: npc.name, refId: npc.id })
  }
  return list
})

// 推理节点候选弹层
const showPalette = ref(false)
const paletteType = ref<NodeType | null>(null)

function openPalette(type: NodeType) {
  paletteType.value = type
  showPalette.value = true
}

function addCandidate(c: { type: NodeType; label: string; refId?: string }) {
  if (c.refId && inf.nodes.some((n) => n.refId === c.refId)) {
    showPalette.value = false
    return
  }
  // 自定义节点（无 refId，如动机/时间）
  inf.addNode(c.type, c.label, c.refId)
  showPalette.value = false
}

function addCustomNode(type: NodeType) {
  // 弹出输入框让用户填入自定义文字
  const label = window.prompt(`请输入${typeLabel(type)}节点名称：`, defaultLabel(type))
  if (label && label.trim()) {
    inf.addNode(type, label.trim())
  }
}

function typeLabel(t: NodeType) {
  return { evidence: '证据', person: '人物', motive: '动机', time: '时间' }[t]
}
function defaultLabel(t: NodeType) {
  return { evidence: '新证据', person: '新人物', motive: '新动机', time: '新时间' }[t]
}

// ===== Vue Flow 节点/边同步 =====
// inf.nodes/edges 是真相源；转成 VueFlow 所需的 Node/Edge
const flowNodes = computed<Node[]>(() =>
  inf.nodes.map((n) => ({
    id: n.id,
    position: n.position,
    data: { label: n.label, type: n.type, refId: n.refId },
    type: 'default',
    class: `inf-node inf-${n.type}`,
  })),
)

const flowEdges = computed<Edge[]>(() =>
  inf.edges.map((e) => ({
    id: e.id,
    source: e.from,
    target: e.to,
    label: e.relation,
    type: 'smoothstep',
    animated: true,
    class: 'inf-edge',
    labelStyle: { fill: '#dcc188', fontSize: '11px', fontFamily: '"Noto Serif SC", serif' },
    labelBgStyle: { fill: '#1a1612', stroke: '#c9a961' },
    labelBgPadding: [8, 4] as [number, number],
    labelBgBorderRadius: 4,
    style: { stroke: '#c9a961', strokeWidth: 1.5 },
  })) as Edge[],
)

// 连线：在画布上拖拽连线时触发
const relationInput = ref('')
const connectingEdges = ref<{ source: string; target: string } | null>(null)

onConnect((conn) => {
  connectingEdges.value = { source: conn.source, target: conn.target }
})

function confirmEdge(relation: string) {
  if (!connectingEdges.value || !relation.trim()) return
  inf.addEdge(connectingEdges.value.source, connectingEdges.value.target, relation.trim())
  connectingEdges.value = null
  relationInput.value = ''
}

function cancelEdge() {
  connectingEdges.value = null
  relationInput.value = ''
}

// 节点拖拽结束：回写位置
onNodeDragStop(({ node }) => {
  inf.updateNodePosition(node.id, { x: node.position.x, y: node.position.y })
})

// 删除选中
function deleteNode(id: string) {
  inf.removeNode(id)
}

// ===== AI 反馈面板 =====
const feedback = computed(() => inf.feedback)

const completenessColor = computed(() => {
  const c = feedback.value?.completeness ?? 0
  if (c >= 80) return 'text-emerald-400'
  if (c >= 50) return 'text-gold-400'
  return 'text-cinnabar-400'
})

// ===== 提交判案 =====
const showSubmitConfirm = ref(false)
function submitJudging() {
  showSubmitConfirm.value = false
  const v = inf.submitForJudging()
  if (v) {
    router.push(`/review/${cs.activeCaseId}`)
  }
}
</script>

<template>
  <div class="flex flex-col h-full">
    <!-- 顶部工具栏 -->
    <div class="flex-shrink-0 px-4 py-3 border-b border-gold-400/15 bg-ink-900/60 flex items-center justify-between">
      <div class="flex items-center gap-2">
        <Sparkles :size="18" class="text-gold-400" />
        <h3 class="font-song text-xl text-gold-300">推理画板</h3>
        <span class="font-serif text-xs text-paper-200/40 ml-2">
          拖入节点 · 连线关联 · 实时校验
        </span>
      </div>
      <div class="flex items-center gap-2">
        <span class="font-serif text-xs text-paper-200/50">
          节点 {{ inf.nodes.length }} · 关联 {{ inf.edges.length }}
        </span>
        <button
          class="btn-cinnabar px-4 py-1.5 rounded-sm text-sm flex items-center gap-1.5"
          @click="showSubmitConfirm = true"
        >
          <Gavel :size="14" />
          提交判案
        </button>
      </div>
    </div>

    <!-- 主体：左侧调色板 + 中间画布 + 右侧 AI 反馈 -->
    <div class="flex-1 flex min-h-0">
      <!-- 左侧调色板 -->
      <div class="w-44 flex-shrink-0 border-r border-gold-400/15 bg-ink-950/40 p-3 overflow-y-auto">
        <div class="font-song text-sm text-gold-300/80 mb-3">节点工具</div>
        <div class="space-y-2">
          <button
            v-for="p in palette"
            :key="p.type"
            class="w-full flex items-center gap-2 px-3 py-2.5 rounded-sm transition-all group"
            :style="{ borderLeft: `3px solid ${p.color}` }"
            :class="'bg-ink-900/60 hover:bg-ink-800/80'"
            @click="openPalette(p.type)"
          >
            <component :is="p.icon" :size="15" :style="{ color: p.color }" />
            <span class="font-serif text-sm text-paper-100">{{ p.label }}</span>
            <Plus :size="12" class="ml-auto text-paper-200/30 group-hover:text-gold-300" />
          </button>
        </div>

        <div class="fret-divider my-4"></div>

        <div class="font-serif text-[11px] text-paper-200/40 leading-relaxed">
          <p class="mb-2"><span class="text-gold-400">▸</span> 点选类型，从候选池挑选或自定义。</p>
          <p class="mb-2"><span class="text-gold-400">▸</span> 拖拽节点端口连线，输入关系。</p>
          <p><span class="text-gold-400">▸</span> 右键节点可删除。</p>
        </div>
      </div>

      <!-- 中间画布 -->
      <div class="flex-1 relative bg-ink-950">
        <div v-if="inf.nodes.length === 0" class="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div class="text-center">
            <Sparkles :size="40" class="mx-auto text-paper-200/15 mb-3" />
            <p class="font-kai text-2xl text-paper-200/30">画板待落墨</p>
            <p class="font-serif text-sm text-paper-200/20 mt-1">从左侧添加证据、人物、动机节点</p>
          </div>
        </div>

        <VueFlow
          :nodes="flowNodes"
          :edges="flowEdges"
          :default-viewport="{ zoom: 1 }"
          :min-zoom="0.4"
          :max-zoom="2"
          fit-view-on-init
          class="absolute inset-0"
        >
          <Background pattern-color="#c9a961" :gap="20" :size="1" />
          <Controls class="!bg-ink-900/80 !border-gold-400/30" />
          <MiniMap
            pannable
            zoomable
            class="!bg-ink-900/80 !border-gold-400/30"
            :node-color="(n: Node) => ({ evidence: '#9d2933', person: '#bfa46f', motive: '#c0392b', time: '#4a6b5c' }[n.data?.type as NodeType] || '#c9a961')"
          />

          <!-- 自定义节点插槽 -->
          <template #node-default="props">
            <div
              class="inf-node-card relative px-3 py-2 rounded-sm min-w-[100px] shadow-lg"
              :class="`inf-card-${props.data.type}`"
              :style="{
                background:
                  props.data.type === 'evidence'
                    ? 'linear-gradient(135deg, #f4ecd8, #e8dcc0)'
                    : props.data.type === 'person'
                      ? 'linear-gradient(135deg, #2f281f, #1a1612)'
                      : props.data.type === 'motive'
                        ? 'linear-gradient(135deg, #5c1620, #2a0f14)'
                        : 'linear-gradient(135deg, #2f4538, #1a2620)',
                color: props.data.type === 'evidence' ? '#2a241d' : '#f4ecd8',
                border: `1px solid ${
                  props.data.type === 'evidence'
                    ? '#c9a961'
                    : props.data.type === 'person'
                      ? '#bfa46f'
                      : props.data.type === 'motive'
                        ? '#9d2933'
                        : '#4a6b5c'
                }`,
              }"
            >
              <button
                class="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-cinnabar-600 text-paper-100 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity z-10"
                style="opacity: 0.7"
                @click.stop="deleteNode(props.id)"
              >
                <X :size="11" />
              </button>
              <div class="flex items-center gap-1.5">
                <component
                  :is="{
                    evidence: FileText,
                    person: Users,
                    motive: Heart,
                    time: Clock,
                  }[props.data.type]"
                  :size="13"
                />
                <span class="font-song text-sm">{{ props.data.label }}</span>
              </div>
            </div>
          </template>
        </VueFlow>
      </div>

      <!-- 右侧 AI 反馈面板 -->
      <div class="w-72 flex-shrink-0 border-l border-gold-400/15 bg-ink-950/60 p-4 overflow-y-auto">
        <div class="flex items-center gap-2 mb-4">
          <Lightbulb :size="16" class="text-gold-400" />
          <span class="font-song text-base text-gold-300">推理校验</span>
        </div>

        <div v-if="!feedback" class="text-center py-10">
          <p class="font-serif text-sm text-paper-200/30">添加节点与关联后</p>
          <p class="font-serif text-sm text-paper-200/30">将实时显示校验结果</p>
        </div>

        <div v-else class="space-y-4">
          <!-- 完整度 -->
          <div class="ink-panel p-3 rounded-sm">
            <div class="flex items-center justify-between mb-1.5">
              <span class="font-serif text-xs text-paper-200/60">推理完整度</span>
              <span class="font-song text-lg" :class="completenessColor">
                {{ feedback.completeness }}%
              </span>
            </div>
            <div class="h-1.5 bg-ink-700 rounded-full overflow-hidden">
              <div
                class="h-full bg-gradient-to-r from-cinnabar-500 via-gold-400 to-emerald-400 transition-all duration-500"
                :style="{ width: feedback.completeness + '%' }"
              />
            </div>
          </div>

          <!-- 关键证据遗漏 -->
          <div v-if="feedback.missingKeyEvidence.length" class="ink-panel p-3 rounded-sm border-l-2 border-cinnabar-500">
            <div class="flex items-center gap-1.5 mb-2">
              <AlertTriangle :size="13" class="text-cinnabar-400" />
              <span class="font-song text-sm text-cinnabar-400">关键证据遗漏</span>
            </div>
            <ul class="space-y-1">
              <li
                v-for="m in feedback.missingKeyEvidence"
                :key="m"
                class="font-serif text-xs text-paper-200/70 leading-relaxed"
              >
                · {{ m }}
              </li>
            </ul>
          </div>

          <!-- 逻辑错误 -->
          <div v-if="feedback.logicErrors.length" class="ink-panel p-3 rounded-sm border-l-2 border-gold-500">
            <div class="flex items-center gap-1.5 mb-2">
              <AlertTriangle :size="13" class="text-gold-400" />
              <span class="font-song text-sm text-gold-400">逻辑待补</span>
            </div>
            <ul class="space-y-1">
              <li
                v-for="l in feedback.logicErrors"
                :key="l"
                class="font-serif text-xs text-paper-200/70 leading-relaxed"
              >
                · {{ l }}
              </li>
            </ul>
          </div>

          <!-- 证据冲突 -->
          <div v-if="feedback.conflicts.length" class="ink-panel p-3 rounded-sm border-l-2 border-cinnabar-400">
            <div class="flex items-center gap-1.5 mb-2">
              <AlertTriangle :size="13" class="text-cinnabar-300" />
              <span class="font-song text-sm text-cinnabar-300">证据冲突</span>
            </div>
            <ul class="space-y-1">
              <li
                v-for="c in feedback.conflicts"
                :key="c"
                class="font-serif text-xs text-paper-200/70 leading-relaxed"
              >
                · {{ c }}
              </li>
            </ul>
          </div>

          <!-- 通过提示 -->
          <div
            v-if="!feedback.missingKeyEvidence.length && !feedback.logicErrors.length && !feedback.conflicts.length"
            class="ink-panel p-3 rounded-sm border-l-2 border-emerald-500"
          >
            <div class="flex items-center gap-1.5">
              <Sparkles :size="13" class="text-emerald-400" />
              <span class="font-song text-sm text-emerald-400">推理完备</span>
            </div>
            <p class="font-serif text-xs text-paper-200/70 mt-1">可提交判案，由提刑官评断。</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 候选池弹层 -->
    <transition name="modal">
      <div
        v-if="showPalette && paletteType"
        class="absolute inset-0 z-30 flex items-center justify-center p-6 bg-ink-950/80 backdrop-blur-sm"
        @click.self="showPalette = false"
      >
        <div class="ink-panel classic-border max-w-md w-full p-6 animate-fade-up">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-song text-xl text-gold-300">
              添加{{ typeLabel(paletteType) }}节点
            </h3>
            <button @click="showPalette = false" class="text-paper-200/50 hover:text-paper-100">
              <X :size="18" />
            </button>
          </div>

          <!-- 候选列表 -->
          <div v-if="candidates.filter((c) => c.type === paletteType).length" class="mb-4">
            <div class="font-serif text-xs text-paper-200/50 mb-2">从已得线索中挑选</div>
            <div class="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto">
              <button
                v-for="c in candidates.filter((cc) => cc.type === paletteType)"
                :key="c.refId"
                class="paper-panel px-3 py-2 text-left rounded-sm hover:scale-[1.02] transition-transform"
                :class="c.refId && inf.nodes.some((n) => n.refId === c.refId) ? 'opacity-50' : ''"
                @click="addCandidate(c)"
              >
                <span class="font-song text-ink-800 text-sm">{{ c.label }}</span>
                <span
                  v-if="c.refId && inf.nodes.some((n) => n.refId === c.refId)"
                  class="font-serif text-[10px] text-cinnabar-600 ml-1"
                >已添加</span>
              </button>
            </div>
          </div>

          <!-- 自定义输入 -->
          <div class="pt-3 border-t border-gold-400/10">
            <div class="font-serif text-xs text-paper-200/50 mb-2">或自定义</div>
            <button
              class="btn-ghost w-full py-2 rounded-sm text-sm flex items-center justify-center gap-1.5"
              @click="addCustomNode(paletteType!)"
            >
              <Plus :size="14" />
              自定义{{ typeLabel(paletteType) }}
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- 提交判案确认 -->
    <transition name="modal">
      <div
        v-if="showSubmitConfirm"
        class="absolute inset-0 z-30 flex items-center justify-center p-6 bg-ink-950/80 backdrop-blur-sm"
        @click.self="showSubmitConfirm = false"
      >
        <div class="paper-panel classic-border max-w-md w-full p-8 text-center animate-fade-up">
          <div class="flex justify-center mb-4">
            <span class="seal h-14 w-14 font-kai text-base">判</span>
          </div>
          <h3 class="font-kai text-3xl text-ink-900 mb-3">就此定案？</h3>
          <p class="font-serif text-ink-700 leading-relaxed mb-6">
            提交后，提刑官将依
            <span class="text-cinnabar-600">推理正确</span>、
            <span class="text-cinnabar-600">证据完整</span>、
            <span class="text-cinnabar-600">知识运用</span>、
            <span class="text-cinnabar-600">逻辑严谨</span>
            四维评分，揭示真相，发放知识卡片。
          </p>
          <div class="flex gap-3">
            <button
              class="btn-ghost flex-1 py-2.5 rounded-sm font-song"
              @click="showSubmitConfirm = false"
            >
              再查一查
            </button>
            <button
              class="btn-cinnabar flex-1 py-2.5 rounded-sm font-song"
              @click="submitJudging"
            >
              <Gavel :size="14" class="inline mr-1" />
              提交判案
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- 关联关系输入弹层 -->
    <transition name="modal">
      <div
        v-if="connectingEdges"
        class="absolute inset-0 z-40 flex items-center justify-center p-6 bg-ink-950/80 backdrop-blur-sm"
        @click.self="cancelEdge"
      >
        <div class="paper-panel classic-border max-w-md w-full p-6 animate-fade-up">
          <div class="font-song text-xl text-gold-300 mb-4">输入关联关系</div>
          <div class="font-serif text-sm text-ink-700 mb-4">请描述两节点之间的关系（如：导致、出自、证其、动机、时间在……之后）</div>
          
          <!-- 快捷关系 -->
          <div class="flex flex-wrap gap-2 mb-4">
            <button
              v-for="r in ['导致', '出自', '证其', '动机', '时间在...之后', '使用', '发现于', '指向']"
              :key="r"
              class="btn-ghost px-3 py-1.5 rounded-sm text-xs"
              @click="confirmEdge(r)"
            >
              {{ r }}
            </button>
          </div>

          <!-- 自定义输入 -->
          <input
            v-model="relationInput"
            type="text"
            placeholder="或自定义输入..."
            class="w-full bg-ink-950/60 border border-gold-400/20 rounded-sm px-3 py-2 font-serif text-paper-100 text-sm focus:outline-none focus:border-cinnabar-500/60"
            @keydown.enter="confirmEdge(relationInput)"
          />

          <div class="flex gap-3 mt-4">
            <button class="btn-ghost flex-1 py-2 rounded-sm font-song" @click="cancelEdge">取消</button>
            <button
              class="btn-cinnabar flex-1 py-2 rounded-sm font-song"
              :disabled="!relationInput.trim()"
              @click="confirmEdge(relationInput)"
            >
              确认关联
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<style>
/* Vue Flow 国风定制 */
.vue-flow__node-default {
  padding: 0 !important;
  background: transparent !important;
  border: none !important;
}

.vue-flow__handle {
  width: 8px !important;
  height: 8px !important;
  background: #c9a961 !important;
  border: 1px solid #5c1620 !important;
}

.vue-flow__edge-path {
  stroke: #c9a961;
  stroke-width: 1.5;
}

.vue-flow__controls {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4) !important;
}

.vue-flow__controls-button {
  background: #1a1612 !important;
  border-bottom: 1px solid rgba(201, 169, 97, 0.2) !important;
  color: #dcc188 !important;
  fill: #dcc188 !important;
}

.vue-flow__controls-button:hover {
  background: #2f281f !important;
}

.vue-flow__minimap {
  background: #1a1612 !important;
}
</style>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>
