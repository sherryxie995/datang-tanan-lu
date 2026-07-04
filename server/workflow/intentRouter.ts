import type { Intent, IntentType, AgentType } from '../types'

const INTENT_PATTERNS: Record<IntentType, {
  patterns: RegExp[]
  targetAgent: AgentType
}> = {
  investigate_scene: {
    patterns: [
      /(查看|搜索|调查|探索|搜证)\s*(现场|场景|地方|房间|书房|花园|卧室|侧室|后院)/i,
      /去\s*(书房|花园|卧室|侧室|后院|现场)\s*(搜证|搜索|调查)/i,
      /(书房|花园|卧室|侧室|后院|现场)\s*(搜证|搜索|调查)/i,
      /我要去\s*(哪里|什么地方|现场)/i,
      /切换\s*(场景|地方)/i,
    ],
    targetAgent: 'constable',
  },
  examine_body: {
    patterns: [
      /(查看|检查|验尸|尸体|尸首|仵作)/i,
      /尸检\s*(报告|结果)/i,
      /死因|死亡时间/i,
    ],
    targetAgent: 'coroner',
  },
  interrogate_npc: {
    patterns: [
      /(审问|询问|问话|问)\s*(谁|何人|李四|王五|赵六|孙七|夫人|管家|伙计|阿福)/i,
      /和\s*(谁|何人|李四|王五|赵六|孙七|夫人|管家|伙计|阿福)\s*(谈谈|说话|聊天)/i,
    ],
    targetAgent: 'npc',
  },
  present_evidence: {
    patterns: [
      /(出示|拿出|展示|给.*看)\s*(证据|证物|东西)/i,
      /这是.*(证据|证物)/i,
    ],
    targetAgent: 'npc',
  },
  consult_knowledge: {
    patterns: [
      /(根据|依据|按照)\s*(洗冤集录|唐律疏议|古籍|律法|法典)/i,
      /(应该|应当|怎么|如何)\s*(定罪|量刑|处理)/i,
      /(什么是|何为|何谓)\s*(银针验毒|尸斑|缢死|溺死|火死)/i,
    ],
    targetAgent: 'historian',
  },
  check_timeline: {
    patterns: [
      /(时间线|何时|几点|什么时候)/i,
      /案发.*(时间|过程)/i,
    ],
    targetAgent: 'judge',
  },
  submit_case: {
    patterns: [
      /(结案|提交|判案|定案|宣判)/i,
      /我已经.*(破案|找出凶手)/i,
    ],
    targetAgent: 'judge',
  },
  view_evidence: {
    patterns: [
      /(查看|看看|证据|证物)/i,
      /我有.*(什么|哪些)\s*(证据|证物)/i,
    ],
    targetAgent: 'constable',
  },
  update_inference: {
    patterns: [
      /(推理|分析|猜测|推断)/i,
      /(画板|连线|关联)/i,
    ],
    targetAgent: 'judge',
  },
  system_command: {
    patterns: [
      /(系统|管理员|帮助|退出|重置)/i,
    ],
    targetAgent: 'judge',
  },
}

const NPC_NAME_MAP: Record<string, string> = {
  '夫人': 'npc-wife',
  '李四': 'npc-li',
  '王五': 'npc-wang',
  '赵六': 'npc-zhao',
  '孙七': 'npc-sun',
  '阿福': 'npc-afu',
  '管家': 'npc-steward',
  '伙计': 'npc-clerk',
}

export class IntentRouter {
  static parse(userInput: string): Intent {
    let bestIntent: Intent | null = null
    let maxConfidence = 0

    for (const [intentType, config] of Object.entries(INTENT_PATTERNS)) {
      for (const pattern of config.patterns) {
        const match = userInput.match(pattern)
        if (match) {
          const confidence = this.calculateConfidence(match, userInput)
          if (confidence > maxConfidence) {
            maxConfidence = confidence
            bestIntent = {
              type: intentType as IntentType,
              confidence,
              targetAgent: config.targetAgent,
              query: userInput,
              metadata: {
                matchedPattern: pattern.source,
                matchGroups: match.slice(1),
              },
            }
          }
        }
      }
    }

    if (!bestIntent) {
      bestIntent = {
        type: 'interrogate_npc',
        confidence: 0.5,
        targetAgent: 'npc',
        query: userInput,
        metadata: {},
      }
    }

    bestIntent.targetNpcId = this.extractNpcId(userInput)

    return bestIntent
  }

  private static calculateConfidence(match: RegExpMatchArray, input: string): number {
    const matchLength = match[0].length
    const inputLength = input.length
    const positionBonus = match.index === 0 ? 0.15 : 0
    const lengthRatio = matchLength / inputLength
    return Math.min(1, 0.6 + lengthRatio * 0.3 + positionBonus)
  }

  private static extractNpcId(input: string): string | undefined {
    for (const [name, id] of Object.entries(NPC_NAME_MAP)) {
      if (input.includes(name)) {
        return id
      }
    }
    return undefined
  }

  static determineWorkflow(intent: Intent): string {
    const workflowMap: Record<IntentType, string> = {
      investigate_scene: 'scene_investigation',
      examine_body: 'autopsy_examination',
      interrogate_npc: 'npc_interrogation',
      present_evidence: 'evidence_presentation',
      consult_knowledge: 'knowledge_consultation',
      check_timeline: 'timeline_query',
      submit_case: 'case_submission',
      view_evidence: 'evidence_listing',
      update_inference: 'inference_update',
      system_command: 'system_handling',
    }
    return workflowMap[intent.type]
  }
}
