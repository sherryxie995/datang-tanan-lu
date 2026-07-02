import type {
  InferenceTree,
  InferenceFeedback,
  Evidence,
} from '@/types'

// 推理校验（Mock）：比对推理树与案件真相，给出遗漏/冲突/逻辑错误反馈
export function validateInference(
  tree: InferenceTree,
  keyEvidenceIds: string[],
  evidences: Evidence[],
  culpritId: string,
): InferenceFeedback {
  const missingKeyEvidence: string[] = []
  const logicErrors: string[] = []
  const conflicts: string[] = []

  // 检查关键证据是否都进入推理树
  const nodeRefIds = new Set(
    tree.nodes.filter((n) => n.refId).map((n) => n.refId),
  )
  for (const keyId of keyEvidenceIds) {
    if (!nodeRefIds.has(keyId)) {
      const ev = evidences.find((e) => e.id === keyId)
      missingKeyEvidence.push(ev ? `${ev.name}（${ev.source}）` : keyId)
    }
  }

  // 检查是否指认了凶手（有 person 节点连向 motive 或被 motive 节点关联）
  const personNodes = tree.nodes.filter((n) => n.type === 'person')
  const hasCulprit = personNodes.some((n) => n.refId === culpritId)
  const motiveNodes = tree.nodes.filter((n) => n.type === 'motive')
  if (personNodes.length === 0) {
    logicErrors.push('推理树中尚未指认任何嫌疑人，请拖入人物节点。')
  } else if (!hasCulprit) {
    logicErrors.push('你指认的人物中，似有遗漏真凶之嫌，可再思量。')
  }
  if (personNodes.length > 0 && motiveNodes.length === 0) {
    logicErrors.push('已指认嫌疑人，但尚未说明其作案动机，请补充动机节点。')
  }

  // 检查证据冲突：毒酒杯（非关键）与尸斑（关键、示移尸）同时指认酒为凶器
  const hasWine = nodeRefIds.has('ev-wine')
  const hasLivor = nodeRefIds.has('ev-livor')
  const hasBowl = nodeRefIds.has('ev-bowl')
  if (hasWine && hasLivor) {
    // 检查是否有边把毒酒杯连向某人为凶器
    const wineNode = tree.nodes.find((n) => n.refId === 'ev-wine')
    if (wineNode) {
      const wineAsWeapon = tree.edges.some(
        (e) =>
          (e.from === wineNode.id || e.to === wineNode.id) &&
          /凶器|下毒|毒杀/.test(e.relation),
      )
      if (wineAsWeapon) {
        conflicts.push(
          '毒酒杯与尸斑存在矛盾：尸斑示移尸，则酒杯乃伪造现场，不可作凶器。请重新审视。',
        )
      }
    }
  }
  if (hasWine && hasBowl) {
    const wineNode = tree.nodes.find((n) => n.refId === 'ev-wine')
    const bowlNode = tree.nodes.find((n) => n.refId === 'ev-bowl')
    if (wineNode && bowlNode) {
      const bothWeapon =
        tree.edges.some(
          (e) =>
            (e.from === wineNode.id || e.to === wineNode.id) &&
            /凶器/.test(e.relation),
        ) &&
        tree.edges.some(
          (e) =>
            (e.from === bowlNode.id || e.to === bowlNode.id) &&
            /凶器/.test(e.relation),
        )
      if (bothWeapon) {
        conflicts.push('毒酒杯与药碗不可同为凶器，二者必有一伪。')
      }
    }
  }

  // 完整度：关键证据覆盖率 + 人物动机齐全
  const keyCoverage =
    keyEvidenceIds.length === 0
      ? 0
      : (keyEvidenceIds.filter((id) => nodeRefIds.has(id)).length /
          keyEvidenceIds.length) *
        70
  const hasMotiveAndPerson = personNodes.length > 0 && motiveNodes.length > 0 ? 20 : 0
  const hasEdges = tree.edges.length > 0 ? 10 : 0
  const completeness = Math.round(keyCoverage + hasMotiveAndPerson + hasEdges)

  return {
    missingKeyEvidence,
    logicErrors,
    conflicts,
    completeness: Math.min(100, completeness),
  }
}
