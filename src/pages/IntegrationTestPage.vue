<script setup lang="ts">
import { ref, reactive } from 'vue'
import { Send, Sparkles, BookOpen, ShieldCheck, MessageSquare, FileText, Clock, ChevronRight } from 'lucide-vue-next'

const BACKEND_URL = 'http://localhost:3001'

const inputText = ref('')
const isLoading = ref(false)
const logs = ref<Array<{ type: string; title: string; data: any; time: string }>>([])
const currentResult = reactive({
  intent: null as any,
  workflow: null as any,
  ragResults: null as any,
  security: null as any,
  finalResponse: null as any,
})

const quickCommands = [
  '我要查看尸体',
  '审问李四',
  '去书房搜证',
  '根据洗冤集录，银针验毒的原理是什么',
  '我要结案',
  '拿出毒药给阿福看',
  '案件发生的时间线是什么',
  '查看我收集的证据',
]

function addLog(type: string, title: string, data: any) {
  logs.value.unshift({
    type,
    title,
    data,
    time: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
  })
}

async function executeCommand() {
  const text = inputText.value.trim()
  if (!text || isLoading.value) return
  
  inputText.value = ''
  isLoading.value = true
  logs.value = []
  
  try {
    addLog('info', '开始处理指令', { input: text })
    
    addLog('step', '1. 安全过滤检测', null)
    const securityRes = await fetch(`${BACKEND_URL}/api/security`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input: text }),
    })
    const securityData = await securityRes.json()
    currentResult.security = securityData
    addLog(securityData.blocked ? 'error' : 'success', '安全过滤检测完成', securityData)
    
    if (securityData.blocked) {
      addLog('error', '指令被拦截', { reason: securityData.reason })
      return
    }
    
    addLog('step', '2. 意图路由解析', null)
    const intentRes = await fetch(`${BACKEND_URL}/api/intent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input: text }),
    })
    const intentData = await intentRes.json()
    currentResult.intent = intentData.intent
    currentResult.workflow = intentData.workflow
    addLog('success', '意图路由解析完成', intentData)
    
    if (intentData.intent.type === 'consult_knowledge') {
      addLog('step', '3. RAG知识库检索', null)
      const ragRes = await fetch(`${BACKEND_URL}/api/rag`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: text, knowledgeBase: 'all' }),
      })
      const ragData = await ragRes.json()
      currentResult.ragResults = ragData.results
      addLog('success', 'RAG知识库检索完成', { query: ragData.query, count: ragData.results?.length || 0 })
    }
    
    addLog('step', '4. 工作流执行', null)
    const workflowRes = await fetch(`${BACKEND_URL}/api/workflow`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input: text }),
    })
    const workflowData = await workflowRes.json()
    currentResult.finalResponse = workflowData.result
    addLog('success', '工作流执行完成', workflowData)
    
    addLog('info', '处理完成', null)
    
  } catch (error) {
    addLog('error', '处理失败', { message: (error as Error).message })
  } finally {
    isLoading.value = false
  }
}

function sendQuick(cmd: string) {
  inputText.value = cmd
  executeCommand()
}

function formatJson(obj: any): string {
  return JSON.stringify(obj, null, 2)
}

function getIntentColor(type: string): string {
  const colors: Record<string, string> = {
    examine_body: 'text-cyan-400',
    interrogate_npc: 'text-amber-400',
    investigate_scene: 'text-emerald-400',
    present_evidence: 'text-purple-400',
    consult_knowledge: 'text-blue-400',
    check_timeline: 'text-orange-400',
    submit_case: 'text-red-400',
    view_evidence: 'text-pink-400',
    update_inference: 'text-teal-400',
    system_command: 'text-gray-400',
  }
  return colors[type] || 'text-white'
}

function getWorkflowName(workflow: string): string {
  const names: Record<string, string> = {
    scene_investigation: '场景调查',
    autopsy_examination: '验尸检查',
    npc_interrogation: 'NPC审问',
    evidence_presentation: '证据出示',
    knowledge_consultation: '知识咨询',
    case_submission: '案件提交',
  }
  return names[workflow] || workflow
}
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-6">
    <div class="max-w-7xl mx-auto">
      <header class="text-center mb-8">
        <div class="flex items-center justify-center gap-3 mb-2">
          <Sparkles class="text-yellow-400" :size="28" />
          <h1 class="text-3xl font-bold bg-gradient-to-r from-yellow-400 to-amber-500 bg-clip-text text-transparent">
            大唐探案录 - 前后端集成测试
          </h1>
          <Sparkles class="text-yellow-400" :size="28" />
        </div>
        <p class="text-slate-400 text-sm">验证意图路由、工作流引擎、RAG检索、安全过滤的完整流程</p>
      </header>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 space-y-6">
          <div class="bg-slate-800/50 rounded-xl border border-slate-700 p-4">
            <div class="flex items-center gap-2 mb-4">
              <MessageSquare class="text-blue-400" :size="18" />
              <h2 class="font-semibold text-slate-200">指令输入</h2>
            </div>
            
            <div class="flex flex-wrap gap-2 mb-4">
              <button
                v-for="cmd in quickCommands"
                :key="cmd"
                class="px-3 py-1.5 bg-slate-700/50 hover:bg-slate-600/50 rounded-lg text-xs text-slate-300 transition-colors"
                @click="sendQuick(cmd)"
              >
                {{ cmd }}
              </button>
            </div>
            
            <div class="flex gap-3">
              <textarea
                v-model="inputText"
                rows="3"
                placeholder="输入指令，如：我要查看尸体、审问李四、根据洗冤集录..."
                class="flex-1 bg-slate-900/60 border border-slate-600 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-blue-500 resize-none"
                @keydown.enter.exact.prevent="executeCommand"
                @keydown.shift.enter="inputText += '\n'"
              />
              <button
                class="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 rounded-lg font-medium text-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                :disabled="!inputText.trim() || isLoading"
                @click="executeCommand"
              >
                <Send :size="16" />
                {{ isLoading ? '处理中...' : '发送' }}
              </button>
            </div>
          </div>

          <div v-if="currentResult.intent" class="bg-slate-800/50 rounded-xl border border-slate-700 p-4">
            <div class="flex items-center gap-2 mb-4">
              <Sparkles class="text-purple-400" :size="18" />
              <h2 class="font-semibold text-slate-200">意图路由结果</h2>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div class="bg-slate-700/30 rounded-lg p-3">
                <div class="text-xs text-slate-400 mb-1">意图类型</div>
                <div class="font-semibold" :class="getIntentColor(currentResult.intent.type)">
                  {{ currentResult.intent.type }}
                </div>
              </div>
              <div class="bg-slate-700/30 rounded-lg p-3">
                <div class="text-xs text-slate-400 mb-1">目标Agent</div>
                <div class="font-semibold text-green-400">{{ currentResult.intent.targetAgent }}</div>
              </div>
              <div class="bg-slate-700/30 rounded-lg p-3">
                <div class="text-xs text-slate-400 mb-1">置信度</div>
                <div class="font-semibold text-yellow-400">{{ (currentResult.intent.confidence * 100).toFixed(0) }}%</div>
              </div>
            </div>
            
            <div class="bg-slate-700/30 rounded-lg p-3 mb-4">
              <div class="text-xs text-slate-400 mb-1">匹配的工作流</div>
              <div class="font-semibold text-orange-400">{{ getWorkflowName(currentResult.workflow) }}</div>
            </div>
            
            <div v-if="currentResult.intent.metadata" class="bg-slate-700/30 rounded-lg p-3">
              <div class="text-xs text-slate-400 mb-1">匹配详情</div>
              <pre class="text-xs text-slate-300 overflow-x-auto">{{ formatJson(currentResult.intent.metadata) }}</pre>
            </div>
          </div>

          <div v-if="currentResult.ragResults && currentResult.ragResults.length > 0" class="bg-slate-800/50 rounded-xl border border-slate-700 p-4">
            <div class="flex items-center gap-2 mb-4">
              <BookOpen class="text-amber-400" :size="18" />
              <h2 class="font-semibold text-slate-200">RAG知识库检索结果</h2>
            </div>
            
            <div class="space-y-3">
              <div
                v-for="(result, index) in currentResult.ragResults"
                :key="index"
                class="bg-slate-700/30 rounded-lg p-4"
              >
                <div class="flex items-center justify-between mb-2">
                  <span class="text-sm font-medium text-yellow-400">
                    {{ result.entry.book }} · {{ result.entry.chapter }} · {{ result.entry.section }}
                  </span>
                  <span class="text-xs text-slate-400">得分: {{ result.score.toFixed(1) }}</span>
                </div>
                <div class="text-sm text-slate-200 mb-2">{{ result.entry.originalText }}</div>
                <div class="text-xs text-slate-400">{{ result.entry.translation }}</div>
                <div class="flex items-center gap-2 mt-2">
                  <span class="text-xs text-slate-500">关键词:</span>
                  <span
                    v-for="kw in result.entry.keywords"
                    :key="kw"
                    class="px-2 py-0.5 bg-blue-600/30 rounded text-xs text-blue-300"
                  >
                    {{ kw }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div v-if="currentResult.finalResponse" class="bg-slate-800/50 rounded-xl border border-slate-700 p-4">
            <div class="flex items-center gap-2 mb-4">
              <FileText class="text-green-400" :size="18" />
              <h2 class="font-semibold text-slate-200">工作流执行结果</h2>
            </div>
            
            <pre class="text-sm text-slate-300 bg-slate-900/60 rounded-lg p-4 overflow-x-auto">{{ formatJson(currentResult.finalResponse) }}</pre>
          </div>
        </div>

        <div class="space-y-6">
          <div class="bg-slate-800/50 rounded-xl border border-slate-700 p-4">
            <div class="flex items-center gap-2 mb-4">
              <Clock class="text-slate-400" :size="18" />
              <h2 class="font-semibold text-slate-200">执行日志</h2>
            </div>
            
            <div class="space-y-2 max-h-[500px] overflow-y-auto">
              <div
                v-for="(log, index) in logs"
                :key="index"
                class="flex items-start gap-2 p-2 rounded-lg"
                :class="{
                  'bg-slate-700/30': log.type === 'info',
                  'bg-blue-900/20 border-l-2 border-blue-500': log.type === 'step',
                  'bg-green-900/20 border-l-2 border-green-500': log.type === 'success',
                  'bg-red-900/20 border-l-2 border-red-500': log.type === 'error',
                }"
              >
                <ChevronRight
                  :size="14"
                  :class="{
                    'text-slate-400': log.type === 'info',
                    'text-blue-400': log.type === 'step',
                    'text-green-400': log.type === 'success',
                    'text-red-400': log.type === 'error',
                  }"
                />
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2">
                    <span class="text-xs font-medium" :class="{
                      'text-slate-300': log.type === 'info',
                      'text-blue-300': log.type === 'step',
                      'text-green-300': log.type === 'success',
                      'text-red-300': log.type === 'error',
                    }">
                      {{ log.title }}
                    </span>
                    <span class="text-[10px] text-slate-500">{{ log.time }}</span>
                  </div>
                  <div v-if="log.data" class="text-[10px] text-slate-400 mt-1 truncate">
                    {{ typeof log.data === 'string' ? log.data : JSON.stringify(log.data).slice(0, 100) }}
                  </div>
                </div>
              </div>
              <div v-if="logs.length === 0" class="text-center py-8 text-slate-500 text-sm">
                暂无执行日志
              </div>
            </div>
          </div>

          <div class="bg-slate-800/50 rounded-xl border border-slate-700 p-4">
            <div class="flex items-center gap-2 mb-4">
              <ShieldCheck class="text-red-400" :size="18" />
              <h2 class="font-semibold text-slate-200">安全过滤状态</h2>
            </div>
            
            <div v-if="currentResult.security" class="space-y-3">
              <div class="flex items-center justify-between p-2 rounded-lg" :class="currentResult.security.blocked ? 'bg-red-900/20' : 'bg-green-900/20'">
                <span class="text-sm text-slate-300">是否拦截</span>
                <span
                  class="font-semibold text-sm"
                  :class="currentResult.security.blocked ? 'text-red-400' : 'text-green-400'"
                >
                  {{ currentResult.security.blocked ? '已拦截' : '通过' }}
                </span>
              </div>
              <div v-if="currentResult.security.blocked" class="p-2 rounded-lg bg-red-900/20">
                <span class="text-sm text-red-400">拦截原因: {{ currentResult.security.reason }}</span>
              </div>
              <div class="p-2 rounded-lg bg-slate-700/30">
                <span class="text-xs text-slate-400">注入检测: {{ currentResult.security.injectionDetected ? '检测到' : '未检测到' }}</span>
              </div>
              <div class="p-2 rounded-lg bg-slate-700/30">
                <span class="text-xs text-slate-400">现代词汇检测: {{ currentResult.security.modernTerms.length > 0 ? `${currentResult.security.modernTerms.length}个` : '无' }}</span>
              </div>
              <div class="p-2 rounded-lg bg-slate-700/30">
                <span class="text-xs text-slate-400">违规内容检测: {{ currentResult.security.violations.length > 0 ? `${currentResult.security.violations.length}项` : '无' }}</span>
              </div>
            </div>
            <div v-else class="text-center py-8 text-slate-500 text-sm">
              等待测试...
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
