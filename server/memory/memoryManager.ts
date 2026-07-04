import type { ConversationMemory, CaseMemory, WorldMemory, ConversationTurn, NpcState } from '../types'

const WORLD_MEMORY_KEY = 'tang-detectives-world-memory'
const CASE_MEMORY_KEY = 'tang-detectives-case-memory'
const CONVERSATION_MEMORY_KEY = 'tang-detectives-conversation-memory'

export class MemoryManager {
  private worldMemory: WorldMemory
  private caseMemory: CaseMemory | null = null
  private conversationMemories: Map<string, ConversationMemory> = new Map()
  private currentConversationId: string | null = null

  constructor() {
    this.worldMemory = this.loadWorldMemory()
  }

  private loadWorldMemory(): WorldMemory {
    try {
      const saved = localStorage.getItem(WORLD_MEMORY_KEY)
      if (saved) {
        return JSON.parse(saved)
      }
    } catch {
      console.warn('Failed to load world memory')
    }

    return {
      userId: 'user-default',
      nickname: '提刑官',
      title: '见习提刑官',
      level: 1,
      score: 0,
      completedCases: [],
      achievements: [],
      totalKnowledgePoints: 0,
    }
  }

  private saveWorldMemory(): void {
    try {
      localStorage.setItem(WORLD_MEMORY_KEY, JSON.stringify(this.worldMemory))
    } catch {
      console.warn('Failed to save world memory')
    }
  }

  getWorldMemory(): WorldMemory {
    return this.worldMemory
  }

  updateWorldMemory(update: Partial<WorldMemory>): void {
    this.worldMemory = { ...this.worldMemory, ...update }
    this.saveWorldMemory()
  }

  createCaseMemory(caseId: string, npcIds: string[]): CaseMemory {
    const npcStates: Record<string, NpcState> = {}
    for (const npcId of npcIds) {
      npcStates[npcId] = {
        npcId,
        trustScore: 15,
        attitude: 'deny',
        emotion: 'calm',
        disclosedFacts: [],
        evidenceReactions: {},
        questionsAnswered: 0,
        isCornered: false,
      }
    }

    this.caseMemory = {
      caseId,
      stage: 'investigating',
      collectedEvidenceIds: [],
      unlockedKnowledgePointIds: [],
      npcStates,
      inferenceBoard: [],
      timeline: [],
      startedAt: Date.now(),
    }

    return this.caseMemory
  }

  getCurrentCaseMemory(): CaseMemory | null {
    return this.caseMemory
  }

  updateCaseMemory(update: Partial<CaseMemory>): void {
    if (!this.caseMemory) return
    this.caseMemory = { ...this.caseMemory, ...update }
  }

  endCase(): void {
    if (this.caseMemory) {
      this.caseMemory.completedAt = Date.now()
      this.caseMemory.stage = 'completed'
    }
  }

  createConversationMemory(conversationId: string, agentId: string): ConversationMemory {
    const memory: ConversationMemory = {
      conversationId,
      agentId,
      turns: [],
      lastUpdated: Date.now(),
      maxTurns: 50,
    }

    this.conversationMemories.set(conversationId, memory)
    this.currentConversationId = conversationId

    return memory
  }

  getCurrentConversationMemory(): ConversationMemory | null {
    if (!this.currentConversationId) return null
    return this.conversationMemories.get(this.currentConversationId) || null
  }

  getConversationMemory(conversationId: string): ConversationMemory | null {
    return this.conversationMemories.get(conversationId) || null
  }

  setCurrentConversation(conversationId: string): void {
    this.currentConversationId = conversationId
  }

  addConversationTurn(turn: ConversationTurn): void {
    const memory = this.getCurrentConversationMemory()
    if (!memory) return

    memory.turns.push(turn)
    memory.lastUpdated = Date.now()

    if (memory.turns.length > memory.maxTurns) {
      memory.turns = memory.turns.slice(-memory.maxTurns)
    }
  }

  getRecentTurns(conversationId: string, count: number = 10): ConversationTurn[] {
    const memory = this.getConversationMemory(conversationId)
    if (!memory) return []
    return memory.turns.slice(-count)
  }

  clearConversation(conversationId: string): void {
    this.conversationMemories.delete(conversationId)
    if (this.currentConversationId === conversationId) {
      this.currentConversationId = null
    }
  }

  clearAllConversations(): void {
    this.conversationMemories.clear()
    this.currentConversationId = null
  }

  collectEvidence(evidenceId: string): boolean {
    if (!this.caseMemory) return false

    if (!this.caseMemory.collectedEvidenceIds.includes(evidenceId)) {
      this.caseMemory.collectedEvidenceIds.push(evidenceId)
      return true
    }

    return false
  }

  unlockKnowledgePoint(knowledgePointId: string): boolean {
    if (!this.caseMemory) return false

    if (!this.caseMemory.unlockedKnowledgePointIds.includes(knowledgePointId)) {
      this.caseMemory.unlockedKnowledgePointIds.push(knowledgePointId)
      return true
    }

    return false
  }

  addTimelineEvent(event: { time: string; description: string; evidenceIds?: string[]; npcIds?: string[] }): void {
    if (!this.caseMemory) return

    const timelineEvent = {
      id: `event-${Date.now()}`,
      time: event.time,
      description: event.description,
      evidenceIds: event.evidenceIds,
      npcIds: event.npcIds,
    }

    this.caseMemory.timeline.push(timelineEvent)
    this.caseMemory.timeline.sort((a, b) => a.time.localeCompare(b.time))
  }

  updateNpcState(npcId: string, update: Partial<NpcState>): void {
    if (!this.caseMemory) return

    const state = this.caseMemory.npcStates[npcId]
    if (!state) return

    this.caseMemory.npcStates[npcId] = { ...state, ...update }
  }

  addInferenceNode(node: { type: string; content: string; linkedIds?: string[]; position?: { x: number; y: number } }): void {
    if (!this.caseMemory) return

    const inferenceNode = {
      id: `node-${Date.now()}`,
      type: node.type as any,
      content: node.content,
      linkedIds: node.linkedIds || [],
      position: node.position || { x: 0, y: 0 },
    }

    this.caseMemory.inferenceBoard.push(inferenceNode)
  }

  clear(): void {
    this.caseMemory = null
    this.conversationMemories.clear()
    this.currentConversationId = null
  }
}
