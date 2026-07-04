import type { WorkflowStep, WorkflowContext, Intent, AgentResponse, ToolResult } from '../types'

const WORKFLOWS: Record<string, WorkflowStep[]> = {
  scene_investigation: [
    {
      id: 'step_1',
      type: 'tool_call',
      toolName: 'get_scene_details',
      parameters: { sceneId: '{{intent.metadata.sceneId}}' },
      nextSteps: ['step_2'],
    },
    {
      id: 'step_2',
      type: 'agent_call',
      agentType: 'constable',
      nextSteps: ['step_3'],
    },
    {
      id: 'step_3',
      type: 'tool_call',
      toolName: 'search_evidence',
      parameters: { sceneId: '{{intent.metadata.sceneId}}' },
      nextSteps: ['step_4'],
    },
    {
      id: 'step_4',
      type: 'agent_call',
      agentType: 'constable',
      nextSteps: [],
    },
  ],

  autopsy_examination: [
    {
      id: 'step_1',
      type: 'tool_call',
      toolName: 'rag_query',
      parameters: { query: '{{intent.query}}', knowledgeBase: '洗冤集录' },
      nextSteps: ['step_2'],
    },
    {
      id: 'step_2',
      type: 'agent_call',
      agentType: 'coroner',
      nextSteps: [],
    },
  ],

  npc_interrogation: [
    {
      id: 'step_1',
      type: 'tool_call',
      toolName: 'get_npc_state',
      parameters: { npcId: '{{intent.targetNpcId}}' },
      nextSteps: ['step_2'],
    },
    {
      id: 'step_2',
      type: 'agent_call',
      agentType: 'npc',
      nextSteps: ['step_3'],
    },
    {
      id: 'step_3',
      type: 'tool_call',
      toolName: 'update_npc_state',
      parameters: { npcId: '{{intent.targetNpcId}}' },
      nextSteps: [],
    },
  ],

  evidence_presentation: [
    {
      id: 'step_1',
      type: 'tool_call',
      toolName: 'get_evidence_detail',
      parameters: { evidenceId: '{{intent.evidenceId}}' },
      nextSteps: ['step_2'],
    },
    {
      id: 'step_2',
      type: 'tool_call',
      toolName: 'get_npc_state',
      parameters: { npcId: '{{intent.targetNpcId}}' },
      nextSteps: ['step_3'],
    },
    {
      id: 'step_3',
      type: 'agent_call',
      agentType: 'npc',
      nextSteps: ['step_4'],
    },
    {
      id: 'step_4',
      type: 'tool_call',
      toolName: 'update_npc_trust',
      parameters: { npcId: '{{intent.targetNpcId}}', evidenceId: '{{intent.evidenceId}}' },
      nextSteps: [],
    },
  ],

  knowledge_consultation: [
    {
      id: 'step_1',
      type: 'tool_call',
      toolName: 'rag_query',
      parameters: { query: '{{intent.query}}', knowledgeBase: 'all' },
      nextSteps: ['step_2'],
    },
    {
      id: 'step_2',
      type: 'agent_call',
      agentType: 'historian',
      nextSteps: [],
    },
  ],

  case_submission: [
    {
      id: 'step_1',
      type: 'tool_call',
      toolName: 'judge_inference',
      parameters: { caseId: '{{context.caseMemory.caseId}}' },
      nextSteps: ['step_2'],
    },
    {
      id: 'step_2',
      type: 'agent_call',
      agentType: 'judge',
      nextSteps: ['step_3'],
    },
    {
      id: 'step_3',
      type: 'tool_call',
      toolName: 'complete_case',
      parameters: { caseId: '{{context.caseMemory.caseId}}' },
      nextSteps: [],
    },
  ],
}

export class WorkflowEngine {
  private context: WorkflowContext

  constructor(intent: Intent, caseMemory: any, conversationMemory: any, worldMemory: any) {
    this.context = {
      intent,
      caseMemory,
      conversationMemory,
      worldMemory,
      toolResults: {},
      agentResponses: {},
      status: 'running',
    }
  }

  async execute(workflowId: string): Promise<WorkflowContext> {
    const workflow = WORKFLOWS[workflowId]
    if (!workflow) {
      throw new Error(`Workflow not found: ${workflowId}`)
    }

    const executedSteps = new Set<string>()
    let currentStepIds = ['step_1']

    while (currentStepIds.length > 0 && this.context.status === 'running') {
      const nextStepIds: string[] = []

      for (const stepId of currentStepIds) {
        if (executedSteps.has(stepId)) continue
        executedSteps.add(stepId)

        const step = workflow.find((s) => s.id === stepId)
        if (!step) continue

        await this.executeStep(step)

        if (step.nextSteps?.length) {
          nextStepIds.push(...step.nextSteps)
        }
      }

      currentStepIds = nextStepIds
    }

    this.context.status = 'completed'
    return this.context
  }

  private async executeStep(step: WorkflowStep): Promise<void> {
    switch (step.type) {
      case 'tool_call':
        await this.executeToolCall(step)
        break
      case 'agent_call':
        await this.executeAgentCall(step)
        break
      case 'condition':
        this.executeCondition(step)
        break
      case 'parallel':
        await this.executeParallel(step)
        break
    }
  }

  private async executeToolCall(step: WorkflowStep): Promise<void> {
    if (!step.toolName) return

    const parameters = this.resolveParameters(step.parameters || {})
    const toolResult: ToolResult = {
      success: true,
      data: { executedTool: step.toolName, parameters },
    }

    this.context.toolResults[step.toolName] = toolResult
  }

  private async executeAgentCall(step: WorkflowStep): Promise<void> {
    if (!step.agentType) return

    const agentResponse: AgentResponse = {
      agentId: step.agentType,
      agentName: this.getAgentName(step.agentType),
      message: '',
      citations: [],
      intent: this.context.intent.type,
    }

    this.context.agentResponses[step.agentType] = agentResponse.message
  }

  private executeCondition(step: WorkflowStep): void {
    if (step.condition && !step.condition(this.context)) {
      this.context.status = 'failed'
    }
  }

  private async executeParallel(step: WorkflowStep): Promise<void> {
    if (!step.nextSteps) return

    const promises = step.nextSteps.map((stepId) => {
      const subStep = WORKFLOWS[this.getWorkflowId()].find((s) => s.id === stepId)
      if (subStep) {
        return this.executeStep(subStep)
      }
      return Promise.resolve()
    })

    await Promise.all(promises)
  }

  private resolveParameters(params: Record<string, any>): Record<string, any> {
    const resolved: Record<string, any> = {}

    for (const [key, value] of Object.entries(params)) {
      if (typeof value === 'string' && value.startsWith('{{') && value.endsWith('}}')) {
        const path = value.slice(2, -2)
        resolved[key] = this.getPathValue(path)
      } else {
        resolved[key] = value
      }
    }

    return resolved
  }

  private getPathValue(path: string): any {
    const parts = path.split('.')
    let value: any = this.context

    for (const part of parts) {
      if (value && typeof value === 'object' && part in value) {
        value = value[part]
      } else {
        return undefined
      }
    }

    return value
  }

  private getAgentName(agentType: string): string {
    const names: Record<string, string> = {
      judge: '提刑官',
      coroner: '仵作',
      constable: '捕快',
      npc: '嫌疑人',
      historian: '历史顾问',
    }
    return names[agentType] || agentType
  }

  private getWorkflowId(): string {
    return ''
  }

  getContext(): WorkflowContext {
    return this.context
  }
}
