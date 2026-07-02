<script setup lang="ts">
import type { ChatMessage } from '@/types'
import CitationBlock from './CitationBlock.vue'
import { Loader2 } from 'lucide-vue-next'
import NpcAvatar from './NpcAvatar.vue'
import { computed } from 'vue'

const props = defineProps<{ message: ChatMessage }>()

function agentColor(message: ChatMessage): string {
  const colors: Record<string, string> = {
    'npc-tixing': '#9d2933, #5c1620',
    'npc-wuzuo': '#4a6b5c, #2f4538',
    'npc-bukunai': '#8a7340, #5c4a26',
    'npc-history': '#6b7d6e, #3d4a42',
    'npc-wife': '#c0392b, #7a1f28',
    'npc-li': '#bfa46f, #8a7340',
    'npc-afu': '#c4b08a, #8a7350',
    'npc-sun': '#dcc188, #8a7340',
  }
  return colors[message.agentId || ''] || '#9d2933, #5c1620'
}

const npcId = computed(() => props.message.agentId || 'npc-tixing')
</script>

<template>
  <div
    class="flex gap-3 animate-fade-up"
    :class="message.role === 'user' ? 'flex-row-reverse' : 'flex-row'"
  >
    <!-- NPC 动画头像 -->
    <div v-if="message.role === 'agent'" class="flex-shrink-0 flex flex-col items-center">
      <NpcAvatar :npc-id="npcId" :size="40" :is-speaking="message.streaming" />
    </div>

    <!-- 用户头像 -->
    <div v-else class="flex-shrink-0">
      <div class="w-10 h-10 rounded-sm bg-gradient-to-br from-ink-700 to-ink-900 flex items-center justify-center border border-gold-500/30">
        <span class="font-kai text-xs text-gold-300">提刑</span>
      </div>
    </div>

    <div class="max-w-[75%] flex flex-col" :class="message.role === 'user' ? 'items-end' : 'items-start'">
      <!-- 名字 + 意图 -->
      <div
        v-if="message.role === 'agent'"
        class="flex items-center gap-2 mb-1"
      >
        <span class="font-song text-sm text-gold-300">{{ message.agentName }}</span>
        <span v-if="message.agentRole" class="font-serif text-xs text-paper-200/40">
          · {{ message.agentRole }}
        </span>
        <span
          v-if="message.intent && message.intent !== '闲谈' && message.intent !== '开场'"
          class="scroll-tag px-2 py-0.5 text-[10px]"
        >
          {{ message.intent }}
        </span>
      </div>

      <!-- 气泡 -->
      <div
        :class="[
          message.role === 'user'
            ? 'btn-ghost px-4 py-3 rounded-sm'
            : 'paper-panel px-5 py-4 rounded-sm',
          message.streaming ? 'animate-pulse' : '',
        ]"
      >
        <p
          class="font-serif leading-loose whitespace-pre-line"
          :class="message.role === 'user' ? 'text-paper-100 text-sm' : 'text-ink-800 text-[15px]'"
        >
          {{ message.content }}
          <Loader2
            v-if="message.streaming"
            :size="14"
            class="inline animate-spin text-cinnabar-500 ml-1"
          />
        </p>

        <!-- 引用 -->
        <CitationBlock v-if="message.citations && message.citations.length" :citations="message.citations" />
      </div>

      <!-- 出示证据标识 -->
      <div v-if="message.role === 'user' && message.intent === '出示证据'" class="text-right">
        <span class="font-serif text-xs text-cinnabar-400">⚖ 出示证据</span>
      </div>
    </div>
  </div>
</template>
