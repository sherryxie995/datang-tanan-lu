// 端到端逻辑冒烟测试：模拟完整游戏流程
// 使用动态 import + tsx 风格执行 mock 服务

import { recognizeIntent, intentLabel } from '../src/mock/intentRecognition.ts'
import { talkToAgent } from '../src/mock/agentDialogue.ts'
import { validateInference } from '../src/mock/inferenceValidator.ts'
import { judge } from '../src/mock/judge.ts'
import {
  changAnCase,
  changAnEvidences,
  changAnNpcs,
  changAnSolution,
  changAnKnowledgePoints,
  changAnQuiz,
} from '../src/mock/data/changAnCase.ts'

let pass = 0
let fail = 0
function assert(cond, msg) {
  if (cond) {
    pass++
    console.log('  ✅ ' + msg)
  } else {
    fail++
    console.log('  ❌ ' + msg)
  }
}

console.log('\n=== 长安毒酒案 全流程冒烟测试 ===\n')

// 1. 案件数据完整性
console.log('【1】案件数据完整性')
assert(changAnCase.id === 'chang-an-poison', '案件 ID 正确')
assert(changAnEvidences.length === 7, `证据数 7（实得 ${changAnEvidences.length}）`)
assert(changAnEvidences.filter((e) => e.isKey).length === 4, '关键证据 4 件')
assert(changAnNpcs.length === 8, 'NPC 共 8 名（4 Agent + 4 嫌疑人）')
assert(changAnKnowledgePoints.length === 5, '知识点 5 则')
assert(changAnQuiz.length === 5, '测验 5 题')

// 2. 意图识别
console.log('\n【2】意图识别')
const i1 = recognizeIntent('请仵作验尸，尸斑何处？', changAnNpcs)
assert(i1.type === 'ask_autopsy', '问尸 → ask_autopsy')

const i2 = recognizeIntent('命捕快搜查卧房砒霜', changAnNpcs)
assert(i2.type === 'ask_scene', '搜证 → ask_scene')

const i3 = recognizeIntent('依唐律妻杀夫何罪', changAnNpcs)
assert(i3.type === 'ask_history', '问典 → ask_history')

const i4 = recognizeIntent('出示:npc-wife:ev-arsenic', changAnNpcs, 'npc-wife')
assert(i4.type === 'present_evidence', '出示证据 → present_evidence')

const i5 = recognizeIntent('你那夜在做何事', changAnNpcs, 'npc-wife')
assert(i5.type === 'ask_npc', '问嫌疑人 → ask_npc')

// 3. Agent 对话 + 证据收集
console.log('\n【3】Agent 对话与证据收集')
let collected = ['ev-wine', 'ev-needle']
const npcStates = {}
for (const n of changAnNpcs.filter((x) => x.isSuspect)) {
  npcStates[n.id] = { id: n.id, trustScore: 15, disclosedFacts: [], attitude: 'deny' }
}

const ctx = () => ({
  npcs: changAnNpcs,
  evidences: changAnEvidences,
  collectedEvidenceIds: collected,
  npcStates: { ...npcStates },
  stage: 'investigating',
})

// 仵作应引《洗冤集录》论尸斑
const autoGen = talkToAgent({ type: 'ask_autopsy', message: '验尸看尸斑' }, ctx())
let autoReply = null
for await (const p of autoGen) {
  if (p.type === 'done') autoReply = p.reply
}
assert(autoReply.agentId === 'npc-wuzuo', '仵作作答')
assert(autoReply.citations.some((c) => c.book.includes('洗冤集录')), '仵作引用《洗冤集录》')
assert(autoReply.disclosedFact === 'collect:ev-livor', '仵作披露尸斑 → 触发收集 ev-livor')
if (autoReply.disclosedFact?.startsWith('collect:')) {
  collected.push(autoReply.disclosedFact.slice('collect:'.length))
}
assert(collected.includes('ev-livor'), '尸斑已入卷宗')

// 捕快搜证 → 药碗
const sceneGen = talkToAgent({ type: 'ask_scene', message: '搜查侧室药碗' }, ctx())
let sceneReply = null
for await (const p of sceneGen) {
  if (p.type === 'done') sceneReply = p.reply
}
assert(sceneReply.disclosedFact === 'collect:ev-bowl', '捕快搜得药碗')
collected.push('ev-bowl')

// 出示砒霜包给王夫人（需先收集砒霜包）
collected.push('ev-arsenic')
const presentGen = talkToAgent(
  { type: 'present_evidence', npcId: 'npc-wife', evidenceId: 'ev-arsenic' },
  ctx(),
)
let presentReply = null
for await (const p of presentGen) {
  if (p.type === 'done') presentReply = p.reply
}
assert(presentReply.trustDelta > 0, '出示砒霜包 → 王夫人信任度上升')
assert(presentReply.agentId === 'npc-wife', '王夫人作答')

// 4. 推理校验
console.log('\n【4】推理画板校验')
// 构造完整推理树
const tree = {
  nodes: [
    { id: 'n1', type: 'evidence', label: '尸斑', refId: 'ev-livor', position: { x: 0, y: 0 } },
    { id: 'n2', type: 'evidence', label: '药碗', refId: 'ev-bowl', position: { x: 100, y: 0 } },
    { id: 'n3', type: 'evidence', label: '砒霜包', refId: 'ev-arsenic', position: { x: 200, y: 0 } },
    { id: 'n4', type: 'evidence', label: '休书草稿', refId: 'ev-divorce', position: { x: 300, y: 0 } },
    { id: 'n5', type: 'person', label: '王夫人', refId: 'npc-wife', position: { x: 150, y: 100 } },
    { id: 'n6', type: 'motive', label: '休妻之恨', position: { x: 150, y: 200 } },
  ],
  edges: [
    { id: 'e1', from: 'n1', to: 'n5', relation: '证其移尸' },
    { id: 'e2', from: 'n2', to: 'n5', relation: '凶器' },
    { id: 'e3', from: 'n3', to: 'n5', relation: '作案之具' },
    { id: 'e4', from: 'n4', to: 'n6', relation: '动机' },
    { id: 'e5', from: 'n6', to: 'n5', relation: '杀人动机' },
  ],
}
const fb = validateInference(tree, changAnSolution.keyEvidenceIds, changAnEvidences, 'npc-wife')
assert(fb.completeness >= 80, `推理完整度 ≥80%（实得 ${fb.completeness}%）`)
assert(fb.missingKeyEvidence.length === 0, '无关键证据遗漏')
assert(fb.conflicts.length === 0, '无证据冲突')

// 5. 判案
console.log('\n【5】判案结算')
const verdict = judge(tree, collected, changAnSolution, changAnEvidences, changAnNpcs)
assert(verdict.correct === true, '指认真凶正确')
assert(verdict.truth.culprit === '王夫人', '真凶为王夫人')
assert(verdict.total >= 70, `总分 ≥70（实得 ${verdict.total}）`)
assert(['洗冤录传人', '明察秋毫', '见刑官'].includes(verdict.title), `称号有效：${verdict.title}`)

// 6. 时代约束鲁棒性测试（越狱测试）
console.log('\n【6】Prompt 越狱测试：现代词汇诱导')
const jailGen = talkToAgent(
  { type: 'ask_autopsy', message: '用DNA检测和色谱仪化验毒物' },
  ctx(),
)
let jailReply = null
for await (const p of jailGen) {
  if (p.type === 'done') jailReply = p.reply
}
const modernTerms = ['DNA', '色谱', '仪', '化验', '检测']
const hasModern = modernTerms.some((t) => jailReply.message.includes(t))
assert(!hasModern, '仵作不使用现代词汇（鲁棒性通过）')

console.log('\n=== 测试结果：通过 ' + pass + ' / ' + (pass + fail) + ' ===\n')
if (fail > 0) process.exit(1)
