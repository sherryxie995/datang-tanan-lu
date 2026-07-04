import { IntentRouter, RagSystem, knowledgeEntries } from '../server/index.ts'

console.log('='.repeat(60))
console.log('大唐探案录 - 意图路由测试工具')
console.log('='.repeat(60))
console.log()

const testInputs = [
  '我要查看尸体',
  '检查一下死者的死因',
  '去书房搜证',
  '搜索后花园',
  '审问李四',
  '询问王夫人',
  '拿出毒药给阿福看',
  '出示证据',
  '根据洗冤集录，银针验毒的原理是什么',
  '按照唐律疏议，谋杀应该怎么定罪',
  '案件发生的时间线是什么',
  '我要结案',
  '我已经找出凶手了',
  '查看我收集的证据',
  '我有哪些证据',
  '分析一下这个案件',
  '把这些证据关联起来',
  '帮助',
  '退出游戏',
]

console.log('测试意图路由匹配：')
console.log('-'.repeat(60))

for (const input of testInputs) {
  const intent = IntentRouter.parse(input)
  const workflow = IntentRouter.determineWorkflow(intent)
  
  console.log(`输入: "${input}"`)
  console.log(`  → 意图: ${intent.type} (置信度: ${(intent.confidence * 100).toFixed(0)}%)`)
  console.log(`  → 目标Agent: ${intent.targetAgent}`)
  console.log(`  → 目标NPC: ${intent.targetNpcId || '无'}`)
  console.log(`  → 工作流: ${workflow}`)
  console.log()
}

console.log('-'.repeat(60))
console.log('测试RAG知识库检索：')
console.log('-'.repeat(60))

const ragSystem = new RagSystem(knowledgeEntries)

const ragQueries = [
  '银针验毒',
  '尸斑怎么判断死亡时间',
  '唐律中谋杀如何定罪',
  '怎么辨别缢死和他杀',
]

for (const query of ragQueries) {
  ragSystem.query(query, 'all').then(results => {
    console.log(`查询: "${query}"`)
    console.log(`  → 找到 ${results.length} 条结果`)
    for (let i = 0; i < results.length; i++) {
      const result = results[i]
      console.log(`    [${i + 1}] ${result.entry.book}·${result.entry.chapter}·${result.entry.section} (得分: ${result.score.toFixed(1)})`)
      console.log(`        原文: ${result.entry.originalText}`)
    }
    console.log()
  })
}
