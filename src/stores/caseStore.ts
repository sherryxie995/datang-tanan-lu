import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  Case,
  Evidence,
  Npc,
  NpcState,
  Solution,
  KnowledgePoint,
  Verdict,
} from '@/types'
import {
  changAnCase,
  changAnEvidences,
  changAnNpcs,
  changAnSolution,
  changAnKnowledgePoints,
  allCases,
} from '@/mock/data/changAnCase'

export const useCaseStore = defineStore('case', () => {
  const cases = ref<Case[]>(allCases)
  const activeCaseId = ref<string | null>(null)
  const evidences = ref<Evidence[]>([])
  const npcs = ref<Npc[]>([])
  const knowledgePoints = ref<KnowledgePoint[]>([])
  const solution = ref<Solution | null>(null)
  const collectedEvidenceIds = ref<string[]>([])
  const npcStates = ref<Record<string, NpcState>>({})
  const stage = ref<string>('investigating')
  const verdict = ref<Verdict | null>(null)

  const activeCase = computed(() =>
    cases.value.find((c) => c.id === activeCaseId.value) || null,
  )
  const collectedEvidences = computed(() =>
    evidences.value.filter((e) => collectedEvidenceIds.value.includes(e.id)),
  )
  const suspectNpcs = computed(() => npcs.value.filter((n) => n.isSuspect))
  const agentNpcs = computed(() => npcs.value.filter((n) => n.isAgent))

  function loadCase(caseId: string) {
    if (caseId === 'chang-an-poison') {
      activeCaseId.value = caseId
      evidences.value = changAnEvidences.map((e) => ({ ...e }))
      npcs.value = changAnNpcs.map((n) => ({ ...n }))
      knowledgePoints.value = changAnKnowledgePoints
      solution.value = changAnSolution
      // 初始已收集：毒酒杯、银针（现场已有）
      collectedEvidenceIds.value = ['ev-wine', 'ev-needle']
      // 初始化 NPC 状态
      const states: Record<string, NpcState> = {}
      for (const npc of changAnNpcs) {
        if (npc.isSuspect) {
          states[npc.id] = {
            id: npc.id,
            trustScore: 15,
            disclosedFacts: [],
            attitude: 'deny',
          }
        }
      }
      npcStates.value = states
      stage.value = 'investigating'
      verdict.value = null
    }
  }

  function collectEvidence(evidenceId: string) {
    if (!collectedEvidenceIds.value.includes(evidenceId)) {
      collectedEvidenceIds.value.push(evidenceId)
    }
  }

  function updateNpcState(npcId: string, patch: Partial<NpcState>) {
    const cur = npcStates.value[npcId]
    if (cur) {
      npcStates.value[npcId] = { ...cur, ...patch }
    }
  }

  function addTrust(npcId: string, delta: number) {
    const cur = npcStates.value[npcId]
    if (cur) {
      const score = Math.max(0, Math.min(100, cur.trustScore + delta))
      const attitude =
        score >= 80 ? 'confess' : score >= 55 ? 'cooperative' : score >= 25 ? 'evasive' : 'deny'
      npcStates.value[npcId] = { ...cur, trustScore: score, attitude }
    }
  }

  function setVerdict(v: Verdict) {
    verdict.value = v
    stage.value = 'judged'
  }

  return {
    cases,
    activeCaseId,
    activeCase,
    evidences,
    npcs,
    knowledgePoints,
    solution,
    collectedEvidenceIds,
    collectedEvidences,
    suspectNpcs,
    agentNpcs,
    npcStates,
    stage,
    verdict,
    loadCase,
    collectEvidence,
    updateNpcState,
    addTrust,
    setVerdict,
  }
})
