import type { UserIntent, Npc } from '@/types'

// 意图识别（Mock）：基于关键词路由，对标真实 LLM function-call
export function recognizeIntent(
  input: string,
  npcs: Npc[],
  activeNpcId?: string,
): UserIntent {
  const text = input.trim()
  const lower = text.toLowerCase()

  // 出示证据：用户在嫌疑人对话中点选证据出示
  if (text.startsWith('出示:')) {
    const [, npcId, evidenceId] = text.split(':')
    return { type: 'present_evidence', npcId, evidenceId }
  }

  // 提交推理
  if (/提交|结案|判案|定案|破案/.test(text) && !activeNpcId) {
    return { type: 'submit_inference' }
  }

  // 若当前在嫌疑人对话，则不走功能 Agent
  const activeNpc = npcs.find((n) => n.id === activeNpcId)
  const inSuspectDialog = !!activeNpc?.isSuspect

  // 捕快/搜证/现场：明确的搜查动作或地点优先（避免"搜查砒霜"误判为尸检）
  if (
    !inSuspectDialog &&
    /(搜|查|勘查|寻|现场|捕快|鞋印|后窗|药碗|砒霜包|休书|抽屉|卧房|侧室|书案|妆奁)/.test(text)
  ) {
    return { type: 'ask_scene', message: text }
  }

  // 尸检/仵作相关：验尸、尸斑、银针、中毒等法医问题
  if (
    !inSuspectDialog &&
    /(尸|验尸|尸检|死因|怎么死|仵作|尸斑|银针|砒霜|中毒|毒)/.test(text)
  ) {
    return { type: 'ask_autopsy', message: text }
  }

  // 历史顾问
  if (
    !inSuspectDialog &&
    /(历史|律法|唐律|律|制度|风俗|朝代|刑罚|绞|斩|十恶)/.test(text)
  ) {
    return { type: 'ask_history', message: text }
  }

  // 指定 NPC 询问
  if (activeNpcId) {
    const npc = npcs.find((n) => n.id === activeNpcId)
    if (npc) return { type: 'ask_npc', npcId: npc.id, message: text }
  }

  return { type: 'general', message: text }
}

export function intentLabel(intent: UserIntent): string {
  switch (intent.type) {
    case 'ask_autopsy':
      return '申请尸检'
    case 'ask_scene':
      return '勘查现场'
    case 'ask_history':
      return '询问典故'
    case 'ask_npc':
      return '询问嫌疑人'
    case 'present_evidence':
      return '出示证据'
    case 'submit_inference':
      return '提交判案'
    default:
      return '闲谈'
  }
}
