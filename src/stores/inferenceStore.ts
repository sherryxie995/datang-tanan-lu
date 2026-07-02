import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  InferenceNode,
  InferenceEdge,
  InferenceFeedback,
  NodeType,
} from '@/types'
import { validateInference } from '@/mock/inferenceValidator'
import { judge } from '@/mock/judge'
import { useCaseStore } from './caseStore'

let nodeIdCounter = 0
let edgeIdCounter = 0

export const useInferenceStore = defineStore('inference', () => {
  const nodes = ref<InferenceNode[]>([])
  const edges = ref<InferenceEdge[]>([])
  const feedback = ref<InferenceFeedback | null>(null)

  function addNode(
    type: NodeType,
    label: string,
    refId?: string,
    position?: { x: number; y: number },
  ): string {
    const id = `node-${++nodeIdCounter}`
    const pos = position || {
      x: 80 + Math.random() * 200,
      y: 80 + Math.random() * 200,
    }
    nodes.value.push({ id, type, label, refId, position: pos })
    runValidation()
    return id
  }

  function removeNode(id: string) {
    nodes.value = nodes.value.filter((n) => n.id !== id)
    edges.value = edges.value.filter((e) => e.from !== id && e.to !== id)
    runValidation()
  }

  function addEdge(from: string, to: string, relation: string) {
    // 避免重复
    if (edges.value.some((e) => e.from === from && e.to === to)) return
    const id = `edge-${++edgeIdCounter}`
    edges.value.push({ id, from, to, relation })
    runValidation()
  }

  function removeEdge(id: string) {
    edges.value = edges.value.filter((e) => e.id !== id)
    runValidation()
  }

  function updateNodePosition(id: string, position: { x: number; y: number }) {
    const n = nodes.value.find((nn) => nn.id === id)
    if (n) n.position = position
  }

  function runValidation() {
    const cs = useCaseStore()
    if (!cs.solution) {
      feedback.value = null
      return
    }
    feedback.value = validateInference(
      { nodes: nodes.value, edges: edges.value },
      cs.solution.keyEvidenceIds,
      cs.evidences,
      cs.solution.culpritId,
    )
  }

  function submitForJudging() {
    const cs = useCaseStore()
    if (!cs.solution) return null
    const v = judge(
      { nodes: nodes.value, edges: edges.value },
      cs.collectedEvidenceIds,
      cs.solution,
      cs.evidences,
      cs.npcs,
    )
    cs.setVerdict(v)
    return v
  }

  function reset() {
    nodes.value = []
    edges.value = []
    feedback.value = null
  }

  return {
    nodes,
    edges,
    feedback,
    addNode,
    removeNode,
    addEdge,
    removeEdge,
    updateNodePosition,
    runValidation,
    submitForJudging,
    reset,
  }
})
