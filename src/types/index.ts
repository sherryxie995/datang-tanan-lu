// ===== 核心数据类型 =====

export interface Case {
  id: string
  title: string
  difficulty: number // 1-5 星
  recommendedMinutes: number
  intro: string
  background: string
  victim: { name: string; identity: string; cause: string }
  books: string[]
  knowledgePointCount: number
  completionRate: number
  status: 'published' | 'draft' | 'archived'
  cover: string // 场景描述用于生成意象
}

export interface Evidence {
  id: string
  caseId: string
  name: string
  description: string
  isKey: boolean
  credibility: number // 0-100
  source: string
  collected: boolean
  revealOrder: number // 搜证顺序
  sceneId?: string // 所在场景
  scenePosition?: { x: number; y: number } // 在场景中的位置（百分比）
  knowledgePointIds?: string[] // 关联的知识点ID（知识即谜题）
}

export interface Scene {
  id: string
  caseId: string
  name: string
  description: string
  backgroundImage?: string
  evidenceIds: string[]
  searchable: boolean
  searched: boolean
}

export type AgentRole = '提刑官' | '仵作' | '捕快' | '历史顾问'

export interface Npc {
  id: string
  caseId: string
  name: string
  identity: string
  intro: string // 案件详情页展示（不含秘密）
  secret: string // 仅 Agent 内部
  personality: string
  isSuspect: boolean
  isAgent: boolean // true 为功能 Agent（提刑官/仵作等），false 为嫌疑人
  role?: AgentRole
  avatarColor: string
}

export interface KnowledgePoint {
  id: string
  title: string
  category: '法医' | '律法' | '制度' | '文化'
  book: string
  chapter: string
  original: string
  translation: string
  explanation: string
}

export interface Citation {
  book: string
  chapter: string
  item: string
  original: string
  translation: string
}

export interface Solution {
  culpritId: string
  keyEvidenceIds: string[]
  method: string
  motive: string
  reasoningChain: string
}

// ===== Agent 状态机 =====

export type NpcAttitude = 'deny' | 'evasive' | 'cooperative' | 'confess'

export type NpcEmotion = 'calm' | 'nervous' | 'fearful' | 'angry' | 'desperate' | 'defeated'

export interface NpcState {
  id: string
  trustScore: number // 0-100
  disclosedFacts: string[]
  attitude: NpcAttitude
  emotion: NpcEmotion // 当前情绪状态
  evidenceReactions: Record<string, string> // 对每个证据的反应记录
  questionsAnswered: number // 已回答问题数
  isCornered: boolean // 是否已被逼入死角
}

// ===== 对话 =====

export interface ChatMessage {
  id: string
  role: 'user' | 'agent'
  agentId?: string
  agentName?: string
  agentRole?: AgentRole | string
  content: string
  citations?: Citation[]
  intent?: string
  timestamp: number
  streaming?: boolean
}

export type UserIntent =
  | { type: 'ask_npc'; npcId: string; message: string }
  | { type: 'ask_autopsy'; message: string }
  | { type: 'ask_scene'; message: string }
  | { type: 'ask_history'; message: string }
  | { type: 'present_evidence'; npcId: string; evidenceId: string }
  | { type: 'submit_inference' }
  | { type: 'general'; message: string }

export interface AgentReply {
  agentId: string
  agentName: string
  agentRole?: string
  message: string
  citations: Citation[]
  trustDelta?: number
  disclosedFact?: string
  intent: string
}

// ===== 推理画板 =====

export type NodeType = 'evidence' | 'person' | 'motive' | 'time'

export interface InferenceNode {
  id: string
  type: NodeType
  label: string
  refId?: string // 关联的证据/NPC id
  position: { x: number; y: number }
}

export interface InferenceEdge {
  id: string
  from: string
  to: string
  relation: string
}

export interface InferenceTree {
  nodes: InferenceNode[]
  edges: InferenceEdge[]
}

export interface InferenceFeedback {
  missingKeyEvidence: string[]
  logicErrors: string[]
  conflicts: string[]
  completeness: number
}

// ===== 判案 =====

export interface Verdict {
  correct: boolean
  scores: {
    reasoning: number
    evidence: number
    knowledge: number
    logic: number
  }
  total: number
  title: string
  truth: { culprit: string; method: string; motive: string }
  review: string
}

// ===== 知识测验 =====

export interface QuizQuestion {
  id: string
  question: string
  options: string[]
  answer: number
  knowledgePointId: string
}

export interface QuizResult {
  answers: number[]
  correctCount: number
  total: number
  masteryScore: number
}

// ===== 用户 =====

export interface UserProfile {
  id: string
  nickname: string
  title: string
  level: number
  score: number
  isAnonymous: boolean
  completedCases: string[]
  achievements: Achievement[]
  totalKnowledgePoints: number
}

// ===== 成就 =====

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  unlocked: boolean
  unlockedAt?: number
}

// ===== 排行榜 =====

export interface LeaderboardEntry {
  rank: number
  userId: string
  nickname: string
  title: string
  score: number
  completedCases: number
}
