import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  Case,
  Evidence,
  Npc,
  NpcState,
  NpcEmotion,
  Solution,
  KnowledgePoint,
  Verdict,
  Scene,
} from '@/types'
import {
  changAnCase,
  changAnEvidences,
  changAnNpcs,
  changAnSolution,
  changAnKnowledgePoints,
  changAnScenes,
  allCases,
} from '@/mock/data/changAnCase'

export const useCaseStore = defineStore('case', () => {
  const cases = ref<Case[]>(allCases)
  const activeCaseId = ref<string | null>(null)
  const evidences = ref<Evidence[]>([])
  const scenes = ref<Scene[]>([])
  const npcs = ref<Npc[]>([])
  const knowledgePoints = ref<KnowledgePoint[]>([])
  const solution = ref<Solution | null>(null)
  const collectedEvidenceIds = ref<string[]>([])
  const npcStates = ref<Record<string, NpcState>>({})
  const stage = ref<string>('investigating')
  const verdict = ref<Verdict | null>(null)
  const currentSceneId = ref<string | null>(null)

  const activeCase = computed(() =>
    cases.value.find((c) => c.id === activeCaseId.value) || null,
  )
  const collectedEvidences = computed(() =>
    evidences.value.filter((e) => collectedEvidenceIds.value.includes(e.id)),
  )
  const suspectNpcs = computed(() => npcs.value.filter((n) => n.isSuspect))
  const agentNpcs = computed(() => npcs.value.filter((n) => n.isAgent))
  const currentScene = computed(() =>
    scenes.value.find((s) => s.id === currentSceneId.value) || null,
  )

  const sceneEvidences = computed(() => {
    if (!currentScene.value) return []
    return evidences.value.filter((e) => e.sceneId === currentScene.value!.id)
  })

  function loadCase(caseId: string) {
    if (caseId === 'chang-an-poison') {
      activeCaseId.value = caseId
      evidences.value = changAnEvidences.map((e) => ({ ...e }))
      scenes.value = changAnScenes.map((s) => ({ ...s }))
      npcs.value = changAnNpcs.map((n) => ({ ...n }))
      knowledgePoints.value = changAnKnowledgePoints
      solution.value = changAnSolution
      // 初始已收集：银针（仵作工具）
      collectedEvidenceIds.value = ['ev-needle']
      // 初始化 NPC 状态
      const states: Record<string, NpcState> = {}
      for (const npc of changAnNpcs) {
        if (npc.isSuspect) {
          states[npc.id] = {
            id: npc.id,
            trustScore: 15,
            disclosedFacts: [],
            attitude: 'deny',
            emotion: 'calm',
            evidenceReactions: {},
            questionsAnswered: 0,
            isCornered: false,
          }
        }
      }
      npcStates.value = states
      stage.value = 'investigating'
      verdict.value = null
      currentSceneId.value = 'scene-study'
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
      let emotion: NpcEmotion = cur.emotion
      if (score >= 80) emotion = 'defeated'
      else if (score >= 65) emotion = 'desperate'
      else if (score >= 45) emotion = 'fearful'
      else if (score >= 25) emotion = 'nervous'
      else emotion = 'calm'
      const isCornered = score >= 70
      npcStates.value[npcId] = { ...cur, trustScore: score, attitude, emotion, isCornered }
    }
  }

  function recordEvidenceReaction(npcId: string, evidenceId: string, reaction: string) {
    const cur = npcStates.value[npcId]
    if (cur) {
      const reactions = { ...cur.evidenceReactions, [evidenceId]: reaction }
      npcStates.value[npcId] = { ...cur, evidenceReactions: reactions }
    }
  }

  function incrementQuestions(npcId: string) {
    const cur = npcStates.value[npcId]
    if (cur) {
      npcStates.value[npcId] = { ...cur, questionsAnswered: cur.questionsAnswered + 1 }
    }
  }

  function setVerdict(v: Verdict) {
    verdict.value = v
    stage.value = 'judged'
  }

  function setCurrentScene(sceneId: string) {
    currentSceneId.value = sceneId
  }

  function searchScene(sceneId: string) {
    const scene = scenes.value.find((s) => s.id === sceneId)
    if (scene && !scene.searched) {
      scene.searched = true
      for (const evId of scene.evidenceIds) {
        if (!collectedEvidenceIds.value.includes(evId)) {
          collectedEvidenceIds.value.push(evId)
        }
      }
    }
  }

  return {
    cases,
    activeCaseId,
    activeCase,
    evidences,
    scenes,
    npcs,
    knowledgePoints,
    solution,
    collectedEvidenceIds,
    currentSceneId,
    currentScene,
    sceneEvidences,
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
    setCurrentScene,
    searchScene,
    recordEvidenceReaction,
    incrementQuestions,
  }
})
