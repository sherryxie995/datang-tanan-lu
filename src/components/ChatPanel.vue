<script setup lang="ts">
import { ref, nextTick, watch, computed } from 'vue'
import { useChatStore } from '@/stores/chatStore'
import { useCaseStore } from '@/stores/caseStore'
import ChatBubble from './ChatBubble.vue'
import NpcAvatar from './NpcAvatar.vue'
import { Send, Scroll, FlaskConical, BookMarked, Gavel, FileWarning } from 'lucide-vue-next'

const chat = useChatStore()
const cs = useCaseStore()

const inputText = ref('')
const scrollRef = ref<HTMLElement | null>(null)
const showEvidenceTray = ref(false)

// 活跃 NPC 信息（用于显示当前对话对象）
const activeNpc = computed(() =>
  chat.activeNpcId ? cs.npcs.find((n) => n.id === chat.activeNpcId) : null,
)

const activeNpcState = computed(() =>
  chat.activeNpcId ? cs.npcStates[chat.activeNpcId] : null,
)

// 当前是否在嫌疑人对话（决定是否显示"出示证据"托盘）
const isSuspectActive = computed(() => activeNpc.value?.isSuspect === true)

// 已收集的证据（用于出示）
const collectedEvidences = computed(() => cs.collectedEvidences)

// 输入框占位提示
const inputPlaceholder = computed(() =>
  isSuspectActive.value
    ? '质问嫌疑人……（点选下方出示证据可击溃其心防）'
    : '问询仵作、捕快、掌故先生，或传唤嫌疑人……',
)

// 快捷指令
const quickActions = computed(() => {
  if (isSuspectActive.value) return [] // 嫌疑人对话时只显示证据出示
  return [
    { label: '问尸', icon: FlaskConical, text: '请仵作详验尸身，尸斑何处？银针验之如何？' },
    { label: '搜证', icon: Scroll, text: '命捕快搜查书房、侧室、卧房各处，凡有可疑物证一并取来。' },
    { label: '问典', icon: BookMarked, text: '请问先生，依《唐律疏议》，妻杀夫当何罪？' },
  ]
})

const attitudeText: Record<string, string> = {
  deny: '抵赖',
  evasive: '回避',
  cooperative: '配合',
  confess: '招认',
}

const attitudeColor: Record<string, string> = {
  deny: 'text-cinnabar-400',
  evasive: 'text-gold-400',
  cooperative: 'text-emerald-400',
  confess: 'text-paper-100',
}

const emotionText: Record<string, string> = {
  calm: '镇定',
  nervous: '紧张',
  fearful: '恐惧',
  angry: '愤怒',
  desperate: '绝望',
  defeated: '崩溃',
}

const emotionColor: Record<string, string> = {
  calm: 'text-emerald-400',
  nervous: 'text-gold-400',
  fearful: 'text-amber-400',
  angry: 'text-cinnabar-400',
  desperate: 'text-purple-400',
  defeated: 'text-paper-100',
}

function scrollToBottom() {
  nextTick(() => {
    const el = scrollRef.value
    if (el) el.scrollTop = el.scrollHeight
  })
}

watch(
  () => chat.messages.length,
  () => scrollToBottom(),
)
watch(
  () => chat.messages.map((m) => m.content).join(''),
  () => scrollToBottom(),
)

function send() {
  const text = inputText.value.trim()
  if (!text || chat.isStreaming) return
  inputText.value = ''
  chat.sendUserMessage(text)
}

function sendQuick(text: string) {
  if (chat.isStreaming) return
  chat.sendUserMessage(text)
}

// 出示证据：通过特殊前缀触发 present_evidence 意图
function presentEvidence(evId: string) {
  if (!chat.activeNpcId || chat.isStreaming) return
  showEvidenceTray.value = false
  chat.sendUserMessage(`出示:${chat.activeNpcId}:${evId}`)
}

function submitCase() {
  if (chat.isStreaming) return
  chat.sendUserMessage('提交判案')
}

function selectAgent(npcId: string) {
  chat.setActiveNpc(npcId)
}

function selectSuspect(npcId: string) {
  chat.setActiveNpc(npcId)
  // 嫌疑人对话开启时给一句系统提示
  const npc = cs.npcs.find((n) => n.id === npcId)
  if (npc && !chat.messages.some((m) => m.agentId === npcId)) {
    chat.pushMessage({
      id: 'sys-' + Date.now(),
      role: 'agent',
      agentId: npcId,
      agentName: npc.name,
      agentRole: npc.identity,
      content:
        attitudeLine(npcId) +
        '\n\n（你可以点选下方"出示证据"出示证物，或直接询问。证据可击溃其心理防线。）',
      intent: '传唤',
      timestamp: Date.now(),
    })
  }
}

function attitudeLine(npcId: string): string {
  const st = cs.npcStates[npcId]
  if (!st) return ''
  const npc = cs.npcs.find((n) => n.id === npcId)
  const name = npc?.name || ''
  switch (st.attitude) {
    case 'deny':
      return `${name}神色镇定，反问："大人何出此言？民冤枉啊。"`
    case 'evasive':
      return `${name}目光闪烁，顾左右而言他："这……此事民实不知，容想想。"`
    case 'cooperative':
      return `${name}面色微变，叹道："大人既已识破，民不敢再瞒。"`
    case 'confess':
      return `${name}颓然跪地，泣道："民认罪……事已至此，无可辩。"`
  }
  return ''
}

// 提刑官（默认）功能 Agent 列表与嫌疑人列表
const agentNpcs = computed(() => cs.npcs.filter((n) => n.isAgent))
const suspectNpcs = computed(() => cs.npcs.filter((n) => n.isSuspect))
</script>

<template>
  <div class="flex flex-col h-full">
    <!-- 顶部：对话对象切换栏 -->
    <div class="flex-shrink-0 border-b border-gold-400/15 px-4 py-3 bg-ink-900/60">
      <div class="flex items-center gap-2 mb-2">
        <span class="font-song text-sm text-gold-300/70">传唤</span>
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="a in agentNpcs"
            :key="a.id"
            class="px-2.5 py-1 rounded-sm font-serif text-xs transition-all"
            :class="
              chat.activeNpcId === a.id
                ? 'bg-cinnabar-600/40 text-paper-100 border border-cinnabar-500'
                : 'btn-ghost text-paper-200/70 hover:text-paper-100'
            "
            @click="selectAgent(a.id)"
          >
            {{ a.role }}
          </button>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <span class="font-song text-sm text-cinnabar-400/70">嫌疑</span>
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="s in suspectNpcs"
            :key="s.id"
            class="px-2.5 py-1 rounded-sm font-serif text-xs transition-all"
            :class="
              chat.activeNpcId === s.id
                ? 'bg-cinnabar-600/40 text-paper-100 border border-cinnabar-500'
                : 'btn-ghost text-paper-200/70 hover:text-paper-100'
            "
            @click="selectSuspect(s.id)"
          >
            {{ s.name }}
          </button>
        </div>
      </div>
    </div>

    <!-- 当前对话对象提示条 -->
    <div
      v-if="activeNpc"
      class="flex-shrink-0 px-4 py-2 flex items-center justify-between bg-ink-950/40 border-b border-gold-400/10"
    >
      <div class="flex items-center gap-3">
        <NpcAvatar
          v-if="activeNpc"
          :npc-id="activeNpc.id"
          :size="48"
          :is-speaking="chat.isStreaming"
        />
        <div>
          <div class="font-song text-paper-100 text-sm">{{ activeNpc.name }}</div>
          <div class="font-serif text-xs text-paper-200/50">{{ activeNpc.identity }}</div>
        </div>
      </div>
      <div v-if="isSuspectActive && activeNpcState" class="flex items-center gap-3 text-xs">
        <div class="flex items-center gap-1">
          <span class="text-paper-200/40 font-serif">信任</span>
          <div class="w-16 h-1.5 bg-ink-700 rounded-full overflow-hidden">
            <div
              class="h-full bg-gradient-to-r from-cinnabar-500 to-gold-400 transition-all duration-500"
              :style="{ width: activeNpcState.trustScore + '%' }"
            />
          </div>
          <span class="font-serif text-gold-300">{{ activeNpcState.trustScore }}</span>
        </div>
        <span class="font-song" :class="attitudeColor[activeNpcState.attitude]">
          · {{ attitudeText[activeNpcState.attitude] }}
        </span>
        <span class="font-song" :class="emotionColor[activeNpcState.emotion]">
          · {{ emotionText[activeNpcState.emotion] }}
        </span>
        <span
          v-if="activeNpcState.isCornered"
          class="seal h-4 w-4 font-kai text-[8px] animate-pulse"
        >
          危
        </span>
      </div>
    </div>

    <!-- 消息列表 -->
    <div ref="scrollRef" class="flex-1 overflow-y-auto px-4 py-5 space-y-5">
      <ChatBubble v-for="m in chat.messages" :key="m.id" :message="m" />
      <div v-if="chat.messages.length === 0" class="text-center py-20">
        <p class="font-serif text-paper-200/30">尚未开始问话</p>
      </div>
    </div>

    <!-- 快捷指令 -->
    <div v-if="quickActions.length" class="flex-shrink-0 px-4 py-2 flex flex-wrap gap-2 border-t border-gold-400/10">
      <button
        v-for="qa in quickActions"
        :key="qa.label"
        class="btn-ghost px-3 py-1.5 rounded-sm text-xs flex items-center gap-1.5 disabled:opacity-40"
        :disabled="chat.isStreaming"
        @click="sendQuick(qa.text)"
      >
        <component :is="qa.icon" :size="13" />
        {{ qa.label }}
      </button>
    </div>

    <!-- 出示证据托盘 -->
    <div v-if="isSuspectActive" class="flex-shrink-0 px-4 py-2 border-t border-gold-400/10">
      <button
        class="btn-ghost px-3 py-1.5 rounded-sm text-xs flex items-center gap-1.5"
        :class="{ 'bg-cinnabar-600/30 border-cinnabar-500': showEvidenceTray }"
        @click="showEvidenceTray = !showEvidenceTray"
      >
        <FileWarning :size="13" />
        出示证据
      </button>
      <transition name="tray">
        <div v-if="showEvidenceTray" class="mt-2 grid grid-cols-2 gap-2">
          <button
            v-for="ev in collectedEvidences"
            :key="ev.id"
            class="paper-panel px-3 py-2 text-left rounded-sm hover:scale-[1.02] transition-transform"
            @click="presentEvidence(ev.id)"
          >
            <div class="flex items-center gap-1.5">
              <span v-if="ev.isKey" class="seal h-4 w-4 font-kai text-[8px]">要</span>
              <span class="font-song text-ink-800 text-xs">{{ ev.name }}</span>
            </div>
            <div class="font-serif text-[10px] text-ink-600/70 mt-0.5 truncate">
              可信度 {{ ev.credibility }}
            </div>
          </button>
          <div v-if="!collectedEvidences.length" class="col-span-2 text-center py-3 font-serif text-xs text-paper-200/40">
            尚无证物可出示
          </div>
        </div>
      </transition>
    </div>

    <!-- 输入区 -->
    <div class="flex-shrink-0 p-3 border-t border-gold-400/15 bg-ink-900/60">
      <div class="flex gap-2 items-end">
        <textarea
          v-model="inputText"
          rows="2"
          :placeholder="inputPlaceholder"
          class="flex-1 bg-ink-950/60 border border-gold-400/20 rounded-sm px-3 py-2 font-serif text-paper-100 text-sm resize-none focus:outline-none focus:border-cinnabar-500/60 transition-colors placeholder:text-paper-200/30"
          @keydown.enter.exact.prevent="send"
          @keydown.shift.enter="inputText += '\n'"
        />
        <button
          class="btn-cinnabar px-4 py-2.5 rounded-sm text-sm flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
          :disabled="!inputText.trim() || chat.isStreaming"
          @click="send"
        >
          <Send :size="14" />
          问询
        </button>
      </div>
      <div class="flex items-center justify-between mt-2">
        <span class="font-serif text-[10px] text-paper-200/30">
          Enter 发送 · Shift+Enter 换行
        </span>
        <button
          class="font-song text-xs text-cinnabar-400 hover:text-cinnabar-300 flex items-center gap-1 transition-colors"
          @click="submitCase"
        >
          <Gavel :size="13" />
          结案判案
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tray-enter-active,
.tray-leave-active {
  transition: all 0.25s ease;
  overflow: hidden;
}
.tray-enter-from,
.tray-leave-to {
  opacity: 0;
  max-height: 0;
  transform: translateY(-4px);
}
.tray-enter-to,
.tray-leave-from {
  opacity: 1;
  max-height: 240px;
}
</style>
