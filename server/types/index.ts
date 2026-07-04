export type AgentType = 'judge' | 'coroner' | 'constable' | 'npc' | 'historian'

export type IntentType =
  | 'investigate_scene'
  | 'examine_body'
  | 'interrogate_npc'
  | 'present_evidence'
  | 'consult_knowledge'
  | 'check_timeline'
  | 'submit_case'
  | 'view_evidence'
  | 'update_inference'
  | 'system_command'

export type CaseStage = 'investigating' | 'judged' | 'completed'

export interface Persona {
  id: string
  name: string
  identity: string
  background: string
  personality: string
  speechStyle: string
  constraints: string[]
  knowledgeBase: string[]
}

export interface AgentConfig {
  type: AgentType
  persona: Persona
  systemPrompt: string
  tools: string[]
  maxContextLength: number
  temperature: number
}

export interface ToolDefinition {
  name: string
  description: string
  parameters: ToolParameter[]
  required: string[]
}

export interface ToolParameter {
  name: string
  type: string
  description: string
  enum?: string[]
}

export interface ToolCall {
  toolName: string
  parameters: Record<string, any>
}

export interface ToolResult {
  success: boolean
  data: any
  error?: string
  source?: string
}

export interface Intent {
  type: IntentType
  confidence: number
  targetAgent?: AgentType
  targetNpcId?: string
  evidenceId?: string
  query?: string
  metadata: Record<string, any>
}

export interface ConversationTurn {
  role: 'user' | 'agent' | 'system'
  content: string
  timestamp: number
  agentId?: string
  toolCalls?: ToolCall[]
  toolResults?: ToolResult[]
}

export interface ConversationMemory {
  conversationId: string
  agentId: string
  turns: ConversationTurn[]
  lastUpdated: number
  maxTurns: number
}

export interface CaseMemory {
  caseId: string
  stage: CaseStage
  collectedEvidenceIds: string[]
  unlockedKnowledgePointIds: string[]
  npcStates: Record<string, NpcState>
  inferenceBoard: InferenceNode[]
  timeline: TimelineEvent[]
  startedAt: number
  completedAt?: number
}

export interface WorldMemory {
  userId: string
  nickname: string
  title: string
  level: number
  score: number
  completedCases: string[]
  achievements: Achievement[]
  totalKnowledgePoints: number
}

export interface NpcState {
  npcId: string
  trustScore: number
  attitude: 'deny' | 'evasive' | 'cooperative' | 'confess'
  emotion: 'calm' | 'nervous' | 'fearful' | 'angry' | 'desperate' | 'defeated'
  disclosedFacts: string[]
  evidenceReactions: Record<string, string>
  questionsAnswered: number
  isCornered: boolean
}

export interface InferenceNode {
  id: string
  type: 'evidence' | 'npc' | 'motive' | 'timeline' | 'conclusion'
  content: string
  linkedIds: string[]
  position: { x: number; y: number }
}

export interface TimelineEvent {
  id: string
  time: string
  description: string
  evidenceIds?: string[]
  npcIds?: string[]
}

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  unlocked: boolean
  unlockedAt?: number
}

export interface KnowledgeEntry {
  id: string
  book: string
  chapter: string
  section: string
  content: string
  originalText: string
  translation: string
  keywords: string[]
  vector?: number[]
}

export interface Evidence {
  id: string
  caseId: string
  name: string
  description: string
  isKey: boolean
  credibility: number
  source: string
  collected: boolean
  sceneId?: string
  knowledgePointIds?: string[]
}

export interface Scene {
  id: string
  caseId: string
  name: string
  description: string
  evidenceIds: string[]
  searchable: boolean
  searched: boolean
}

export interface RagQuery {
  original: string
  rewritten: string
  keywords: string[]
}

export interface RagResult {
  entry: KnowledgeEntry
  score: number
  context: string
}

export interface WorkflowStep {
  id: string
  type: 'agent_call' | 'tool_call' | 'condition' | 'parallel'
  agentType?: AgentType
  toolName?: string
  parameters?: Record<string, any>
  nextSteps?: string[]
  condition?: (context: WorkflowContext) => boolean
}

export interface WorkflowContext {
  intent: Intent
  caseMemory: CaseMemory
  conversationMemory: ConversationMemory
  worldMemory: WorldMemory
  toolResults: Record<string, ToolResult>
  agentResponses: Record<string, string>
  status: 'running' | 'completed' | 'failed'
}

export interface AgentResponse {
  agentId: string
  agentName: string
  message: string
  citations: Citation[]
  intent?: IntentType
  toolCalls?: ToolCall[]
  sideEffects?: SideEffect[]
}

export interface Citation {
  knowledgeId: string
  book: string
  chapter: string
  originalText: string
}

export interface SideEffect {
  type: 'collect_evidence' | 'update_trust' | 'disclose_fact' | 'complete_case'
  target?: string
  value?: any
}

export interface SecurityFilterResult {
  passed: boolean
  blockedReason?: string
  severity?: 'low' | 'medium' | 'high' | 'critical'
}
