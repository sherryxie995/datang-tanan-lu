import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { ChatMessage, UserIntent } from '@/types'
import { recognizeIntent, intentLabel } from '@/mock/intentRecognition'
import { talkToAgent, type AgentContext } from '@/mock/agentDialogue'
import { useCaseStore } from './caseStore'

export const useChatStore = defineStore('chat', () => {
  const messages = ref<ChatMessage[]>([])
  const isStreaming = ref(false)
  const activeNpcId = ref<string | undefined>(undefined)

  function setActiveNpc(npcId: string | undefined) {
    activeNpcId.value = npcId
  }

  function pushMessage(msg: ChatMessage) {
    messages.value.push(msg)
  }

  function initCase(caseId: string) {
    messages.value = []
    activeNpcId.value = undefined
    const cs = useCaseStore()
    cs.loadCase(caseId)
    // 提刑官开场白
    pushMessage({
      id: 'm-' + Date.now(),
      role: 'agent',
      agentId: 'npc-tixing',
      agentName: '宋提刑',
      agentRole: '提刑官',
      content:
        '提刑官宋某，奉旨查办长安毒酒案。王员外暴毙于书房，案上残酒，银针验之变黑，众皆谓砒霜中毒。然本官以为，疑点尚多。\n\n大人可于此处问询：问仵作验尸之详、命捕快搜查各处、传唤嫌疑人问话。凡涉古籍知识，仵作与掌故先生必引《洗冤集录》《唐律疏议》为证。\n\n切记：重证据，轻口供。银针变黑未必砒霜，须以古法辨明。',
      intent: '开场',
      timestamp: Date.now(),
    })
  }

  function buildContext(): AgentContext {
    const cs = useCaseStore()
    return {
      npcs: cs.npcs,
      evidences: cs.evidences,
      collectedEvidenceIds: cs.collectedEvidenceIds,
      npcStates: cs.npcStates,
      stage: cs.stage,
    }
  }

  async function sendUserMessage(text: string) {
    if (isStreaming.value) return
    const cs = useCaseStore()

    const intent = recognizeIntent(text, cs.npcs, activeNpcId.value)
    const label = intentLabel(intent)

    // 用户消息
    pushMessage({
      id: 'u-' + Date.now(),
      role: 'user',
      content: text,
      intent: label,
      timestamp: Date.now(),
    })

    // 出示证据的特殊消息显示
    if (intent.type === 'present_evidence') {
      const ev = cs.evidences.find((e) => e.id === intent.evidenceId)
      const npc = cs.npcs.find((n) => n.id === intent.npcId)
      if (ev && npc) {
        pushMessage({
          id: 'p-' + Date.now(),
          role: 'user',
          content: `【出示证据】${ev.name} → ${npc.name}`,
          intent: '出示证据',
          timestamp: Date.now(),
        })
      }
    }

    isStreaming.value = true

    // 创建流式 agent 占位消息
    const agentMsgId = 'a-' + Date.now()
    const agentMsg: ChatMessage = {
      id: agentMsgId,
      role: 'agent',
      content: '',
      intent: label,
      streaming: true,
      timestamp: Date.now(),
    }
    messages.value.push(agentMsg)

    try {
      const gen = talkToAgent(intent, buildContext())
      for await (const part of gen) {
        if (part.type === 'chunk') {
          const m = messages.value.find((mm) => mm.id === agentMsgId)
          if (m) m.content += part.text
        } else if (part.type === 'done') {
          const m = messages.value.find((mm) => mm.id === agentMsgId)
          const reply = part.reply
          if (m) {
            m.content = reply.message
            m.streaming = false
            m.agentId = reply.agentId
            m.agentName = reply.agentName
            m.agentRole = reply.agentRole
            m.citations = reply.citations
            m.intent = reply.intent
          }

          // 处理副作用：收集证据 / 信任度 / 披露事实
          handleReplySideEffects(reply)
        }
      }
    } finally {
      isStreaming.value = false
      const m = messages.value.find((mm) => mm.id === agentMsgId)
      if (m) m.streaming = false
    }
  }

  function handleReplySideEffects(reply: import('@/types').AgentReply) {
    const cs = useCaseStore()
    const npc = cs.npcs.find((n) => n.id === reply.agentId)
    const isSuspect = npc?.isSuspect

    // 收集证据（disclosedFact 以 collect: 开头）
    if (reply.disclosedFact?.startsWith('collect:')) {
      const evId = reply.disclosedFact.slice('collect:'.length)
      cs.collectEvidence(evId)
    }
    // 信任度变化
    if (reply.trustDelta && reply.trustDelta !== 0) {
      cs.addTrust(reply.agentId, reply.trustDelta)
    }
    // 披露事实记录到 NPC 状态（用于状态机判断，如 confessed/saw-wife 等）
    if (reply.disclosedFact && !reply.disclosedFact.startsWith('collect:')) {
      const cur = cs.npcStates[reply.agentId]
      if (cur && !cur.disclosedFacts.includes(reply.disclosedFact)) {
        cs.updateNpcState(reply.agentId, {
          disclosedFacts: [...cur.disclosedFacts, reply.disclosedFact],
        })
      }
    }
    // 记录问题回答次数（针对嫌疑人）
    if (isSuspect) {
      cs.incrementQuestions(reply.agentId)
    }
    // 记录证据反应（如果是出示证据）
    if (reply.intent === '出示证据' && isSuspect) {
      const evidenceId = reply.message.match(/出示:(\w+)/)?.[1]
      if (evidenceId) {
        cs.recordEvidenceReaction(reply.agentId, evidenceId, reply.message.substring(0, 50))
      }
    }
  }

  return {
    messages,
    isStreaming,
    activeNpcId,
    setActiveNpc,
    pushMessage,
    initCase,
    sendUserMessage,
  }
})
