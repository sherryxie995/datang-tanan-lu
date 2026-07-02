import type { InferenceTree, Verdict, Evidence, Npc } from '@/types'
import type { Solution } from '@/types'

// 判案结算（Mock）：四维评分 + 真相揭示
export function judge(
  tree: InferenceTree,
  collectedEvidenceIds: string[],
  solution: Solution,
  evidences: Evidence[],
  npcs: Npc[],
): Verdict {
  const nodeRefIds = new Set(
    tree.nodes.filter((n) => n.refId).map((n) => n.refId),
  )
  const personNodes = tree.nodes.filter((n) => n.type === 'person')
  const motiveNodes = tree.nodes.filter((n) => n.type === 'motive')

  // 推理正确性 40%：是否指认真凶
  const accusedCulprit = personNodes.find((n) => n.refId === solution.culpritId)
  const hasMotiveForCulprit = accusedCulprit
    ? tree.edges.some(
        (e) =>
          (e.from === accusedCulprit.id || e.to === accusedCulprit.id) &&
          /动机|杀人|下毒/.test(e.relation),
      ) || motiveNodes.length > 0
    : false
  const reasoningScore = accusedCulprit
    ? hasMotiveForCulprit
      ? 40
      : 30
    : 10

  // 证据完整性 25%：关键证据收集率
  const keyCollected = solution.keyEvidenceIds.filter((id) =>
    collectedEvidenceIds.includes(id),
  ).length
  const keyInTree = solution.keyEvidenceIds.filter((id) =>
    nodeRefIds.has(id),
  ).length
  const evidenceScore = Math.round(
    (keyCollected / solution.keyEvidenceIds.length) * 15 +
      (keyInTree / solution.keyEvidenceIds.length) * 10,
  )

  // 知识运用 20%：是否在推理中体现了知识（关键证据含尸斑/银针等知识型证据）
  const knowledgeEvidenceIds = ['ev-livor', 'ev-needle', 'ev-bowl']
  const knowledgeUsed = knowledgeEvidenceIds.filter((id) => nodeRefIds.has(id)).length
  const knowledgeScore = Math.min(20, Math.round((knowledgeUsed / 2) * 20))

  // 逻辑严谨 15%：是否有冲突 + 边的合理性
  const hasConflicts = tree.edges.length === 0
  const edgesPerNode = tree.nodes.length > 0 ? tree.edges.length / tree.nodes.length : 0
  const logicScore = hasConflicts
    ? 5
    : Math.min(15, Math.round(edgesPerNode * 7) + 5)

  const total = reasoningScore + evidenceScore + knowledgeScore + logicScore
  const correct = !!accusedCulprit && keyInTree >= solution.keyEvidenceIds.length - 1

  const culpritNpc = npcs.find((n) => n.id === solution.culpritId)!

  let title = '初窥门径'
  if (total >= 85) title = '洗冤录传人'
  else if (total >= 70) title = '明察秋毫'
  else if (total >= 55) title = '见刑官'

  const review = correct
    ? `大人明断！本案真凶乃${culpritNpc.name}。${solution.reasoningChain}大人推理严密，证据完整，深得《洗冤集录》"重证据轻口供"之法精髓，堪为洗冤录传人。`
    : total >= 55
      ? `大人虽已查得部分真相，然推理尚有疏漏。真凶实为${culpritNpc.name}。${solution.reasoningChain}望大人再细审证据，勿为表象所惑——银针变黑未必砒霜，尸斑之位方是破局关键。`
      : `大人此番推理尚欠火候。真凶实为${culpritNpc.name}。${solution.reasoningChain}古法重证据，轻口供。银针验毒不可恃，尸斑移尸方破局，望大人熟读《洗冤集录》，他日再断奇案。`

  return {
    correct,
    scores: {
      reasoning: Math.round((reasoningScore / 40) * 100),
      evidence: Math.round((evidenceScore / 25) * 100),
      knowledge: Math.round((knowledgeScore / 20) * 100),
      logic: Math.round((logicScore / 15) * 100),
    },
    total,
    title,
    truth: {
      culprit: culpritNpc.name,
      method: solution.method,
      motive: solution.motive,
    },
    review,
  }
}
