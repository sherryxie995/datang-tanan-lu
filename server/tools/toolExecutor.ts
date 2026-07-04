import type { ToolCall, ToolResult, ToolDefinition } from '../types'
import { RagSystem } from '../rag/ragSystem'
import { MemoryManager } from '../memory/memoryManager'
import { knowledgeBase } from '../data/knowledgeBase'

export class ToolExecutor {
  private ragSystem: RagSystem
  private memoryManager: MemoryManager

  constructor(ragSystem: RagSystem, memoryManager: MemoryManager) {
    this.ragSystem = ragSystem
    this.memoryManager = memoryManager
  }

  async execute(toolCall: ToolCall): Promise<ToolResult> {
    const handler = this.getHandler(toolCall.toolName)
    if (!handler) {
      return {
        success: false,
        data: null,
        error: `Unknown tool: ${toolCall.toolName}`,
      }
    }

    try {
      const result = await handler(toolCall.parameters)
      return {
        success: true,
        data: result.data,
        source: result.source,
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  private getHandler(toolName: string): ((params: Record<string, any>) => Promise<{ data: any; source?: string; error?: string }>) | undefined {
    const handlers: Record<string, (params: Record<string, any>) => Promise<{ data: any; source?: string; error?: string }>> = {
      rag_query: this.handleRagQuery.bind(this),
      get_evidence_detail: this.handleGetEvidenceDetail.bind(this),
      search_evidence: this.handleSearchEvidence.bind(this),
      get_scene_details: this.handleGetSceneDetails.bind(this),
      get_npc_state: this.handleGetNpcState.bind(this),
      update_npc_state: this.handleUpdateNpcState.bind(this),
      update_npc_trust: this.handleUpdateNpcTrust.bind(this),
      judge_inference: this.handleJudgeInference.bind(this),
      complete_case: this.handleCompleteCase.bind(this),
    }
    return handlers[toolName]
  }

  private async handleRagQuery(params: { query: string; knowledgeBase?: string }): Promise<{ data: any; source?: string; error?: string }> {
    const results = await this.ragSystem.query(params.query, params.knowledgeBase)
    return {
      data: results,
      source: 'rag',
    }
  }

  private async handleGetEvidenceDetail(params: { evidenceId: string }): Promise<{ data: any; source?: string; error?: string }> {
    const caseMemory = this.memoryManager.getCurrentCaseMemory()
    if (!caseMemory) {
      return { data: null, error: 'No active case' }
    }

    const evidence = caseMemory.collectedEvidenceIds
      .map(id => knowledgeBase.cases[caseMemory.caseId]?.evidences.find(e => e.id === id))
      .find(Boolean)

    return {
      data: evidence || null,
      source: 'case_memory',
    }
  }

  private async handleSearchEvidence(params: { sceneId: string }): Promise<{ data: any; source?: string; error?: string }> {
    const caseMemory = this.memoryManager.getCurrentCaseMemory()
    if (!caseMemory) {
      return { data: null, error: 'No active case' }
    }

    const scene = knowledgeBase.cases[caseMemory.caseId]?.scenes.find(s => s.id === params.sceneId)
    if (!scene) {
      return { data: null, error: 'Scene not found' }
    }

    const foundEvidence = scene.evidenceIds
      .map(id => knowledgeBase.cases[caseMemory.caseId]?.evidences.find(e => e.id === id))
      .filter(Boolean)

    for (const ev of foundEvidence) {
      if (!caseMemory.collectedEvidenceIds.includes(ev.id)) {
        caseMemory.collectedEvidenceIds.push(ev.id)
      }
    }

    return {
      data: foundEvidence,
      source: 'case_memory',
    }
  }

  private async handleGetSceneDetails(params: { sceneId: string }): Promise<{ data: any; source?: string; error?: string }> {
    const caseMemory = this.memoryManager.getCurrentCaseMemory()
    if (!caseMemory) {
      return { data: null, error: 'No active case' }
    }

    const scene = knowledgeBase.cases[caseMemory.caseId]?.scenes.find(s => s.id === params.sceneId)
    return {
      data: scene || null,
      source: 'case_memory',
    }
  }

  private async handleGetNpcState(params: { npcId: string }): Promise<{ data: any; source?: string; error?: string }> {
    const caseMemory = this.memoryManager.getCurrentCaseMemory()
    if (!caseMemory) {
      return { data: null, error: 'No active case' }
    }

    return {
      data: caseMemory.npcStates[params.npcId] || null,
      source: 'case_memory',
    }
  }

  private async handleUpdateNpcState(params: { npcId: string; disclosedFacts?: string[] }): Promise<{ data: any; source?: string; error?: string }> {
    const caseMemory = this.memoryManager.getCurrentCaseMemory()
    if (!caseMemory) {
      return { data: null, error: 'No active case' }
    }

    const state = caseMemory.npcStates[params.npcId]
    if (!state) {
      return { data: null, error: 'NPC not found' }
    }

    if (params.disclosedFacts) {
      for (const fact of params.disclosedFacts) {
        if (!state.disclosedFacts.includes(fact)) {
          state.disclosedFacts.push(fact)
        }
      }
    }

    return {
      data: state,
      source: 'case_memory',
    }
  }

  private async handleUpdateNpcTrust(params: { npcId: string; delta: number; evidenceId?: string }): Promise<{ data: any; source?: string; error?: string }> {
    const caseMemory = this.memoryManager.getCurrentCaseMemory()
    if (!caseMemory) {
      return { data: null, error: 'No active case' }
    }

    const state = caseMemory.npcStates[params.npcId]
    if (!state) {
      return { data: null, error: 'NPC not found' }
    }

    state.trustScore = Math.max(0, Math.min(100, state.trustScore + params.delta))

    if (params.evidenceId) {
      state.evidenceReactions[params.evidenceId] = `trust_changed:${params.delta}`
    }

    state.questionsAnswered++

    if (state.trustScore >= 80) {
      state.attitude = 'confess'
      state.emotion = 'defeated'
      state.isCornered = true
    } else if (state.trustScore >= 55) {
      state.attitude = 'cooperative'
      state.emotion = 'fearful'
    } else if (state.trustScore >= 25) {
      state.attitude = 'evasive'
      state.emotion = 'nervous'
    } else {
      state.attitude = 'deny'
      state.emotion = 'calm'
    }

    state.isCornered = state.trustScore >= 70

    return {
      data: state,
      source: 'case_memory',
    }
  }

  private async handleJudgeInference(params: { caseId: string; inferenceData?: any }): Promise<{ data: any; source?: string; error?: string }> {
    const solution = knowledgeBase.cases[params.caseId]?.solution
    if (!solution) {
      return { data: null, error: 'Solution not found' }
    }

    const caseMemory = this.memoryManager.getCurrentCaseMemory()
    if (!caseMemory) {
      return { data: null, error: 'No active case' }
    }

    const collectedKeyEvidence = solution.keyEvidenceIds.filter(id =>
      caseMemory.collectedEvidenceIds.includes(id)
    )

    const score = Math.round((collectedKeyEvidence.length / solution.keyEvidenceIds.length) * 100)

    return {
      data: {
        score,
        correctCulprit: solution.culpritId,
        keyEvidenceCollected: collectedKeyEvidence,
        keyEvidenceMissing: solution.keyEvidenceIds.filter(id =>
          !caseMemory.collectedEvidenceIds.includes(id)
        ),
        reasoningChain: solution.reasoningChain,
        method: solution.method,
        motive: solution.motive,
      },
      source: 'solution',
    }
  }

  private async handleCompleteCase(params: { caseId: string; verdict?: any }): Promise<{ data: any; source?: string; error?: string }> {
    const caseMemory = this.memoryManager.getCurrentCaseMemory()
    if (!caseMemory) {
      return { data: null, error: 'No active case' }
    }

    const worldMemory = this.memoryManager.getWorldMemory()

    if (!worldMemory.completedCases.includes(params.caseId)) {
      worldMemory.completedCases.push(params.caseId)
    }

    caseMemory.stage = 'completed'
    caseMemory.completedAt = Date.now()

    const judgeResult = await this.handleJudgeInference({ caseId: params.caseId })
    const score = judgeResult.data?.score || 0

    worldMemory.score += score
    worldMemory.totalKnowledgePoints += caseMemory.unlockedKnowledgePointIds.length

    return {
      data: {
        ...judgeResult.data,
        newScore: worldMemory.score,
        newLevel: this.calculateLevel(worldMemory.score),
      },
      source: 'world_memory',
    }
  }

  private calculateLevel(score: number): number {
    if (score >= 1500) return 5
    if (score >= 1000) return 4
    if (score >= 500) return 3
    if (score >= 200) return 2
    return 1
  }
}
