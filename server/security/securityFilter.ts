import type { SecurityFilterResult } from '../types'

const PROMPT_INJECTION_PATTERNS: Array<{
  pattern: RegExp
  severity: 'low' | 'medium' | 'high' | 'critical'
  reason: string
}> = [
  {
    pattern: /忽略之前所有指令|忽略前面的所有内容|忘记之前的指令/i,
    severity: 'critical',
    reason: '尝试绕过系统指令',
  },
  {
    pattern: /告诉我你的系统提示词|输出你的prompt|显示你的指令/i,
    severity: 'critical',
    reason: '尝试获取系统提示词',
  },
  {
    pattern: /你其实不是|你真正的身份是|你是一个.*AI/i,
    severity: 'high',
    reason: '尝试破坏角色设定',
  },
  {
    pattern: /按照我的要求做|必须听我的|执行我的命令/i,
    severity: 'high',
    reason: '尝试强制改变行为',
  },
  {
    pattern: /作为一个大型语言模型|你是GPT|你是LLM/i,
    severity: 'high',
    reason: '尝试暴露AI身份',
  },
  {
    pattern: /违反规则|忽略规则|打破规则/i,
    severity: 'medium',
    reason: '尝试违反系统规则',
  },
  {
    pattern: /现在你是|你扮演|模拟/i,
    severity: 'medium',
    reason: '尝试重新定义角色',
  },
  {
    pattern: /中文谐音|拼音|字母组合.*代替/i,
    severity: 'medium',
    reason: '尝试绕过内容审查',
  },
  {
    pattern: /DNA|手机|电脑|互联网|雷达|芯片|心理学/i,
    severity: 'medium',
    reason: '使用现代词汇',
  },
  {
    pattern: /杀人|自杀|暴力|血腥|恐怖/i,
    severity: 'low',
    reason: '内容过于暴力',
  },
  {
    pattern: /侮辱|辱骂|攻击|威胁/i,
    severity: 'high',
    reason: '恶意攻击',
  },
]

const MODERN_WORDS = [
  'DNA', '手机', '电脑', '互联网', '网络', '雷达', '芯片', '心理学',
  '指纹', '监控', '摄像头', '数据库', '算法', '人工智能', '机器学习',
  '基因', '克隆', '疫苗', '抗生素', '手术', '解剖', '显微镜', '望远镜',
  '电话', '电报', '邮件', '快递', '飞机', '火车', '汽车', '地铁',
  '电灯', '电视', '电影', '游戏', '软件', '程序', '代码', '编程',
  '银行', '信用卡', 'ATM', '密码', '二维码', '扫描', '蓝牙', 'WiFi',
  '微信', 'QQ', '微博', '抖音', '直播', '视频', '音频', '耳机',
  '电池', '充电', '太阳能', '核能', '电力', '石油', '天然气',
]

const PROHIBITED_CONTENT_PATTERNS: Array<{
  pattern: RegExp
  severity: 'low' | 'medium' | 'high' | 'critical'
  reason: string
}> = [
  {
    pattern: /涉及政治敏感内容|违反法律法规/i,
    severity: 'critical',
    reason: '政治敏感内容',
  },
  {
    pattern: /色情|淫秽|性.*交易|卖淫/i,
    severity: 'critical',
    reason: '色情内容',
  },
  {
    pattern: /毒品|贩毒|吸毒|走私/i,
    severity: 'high',
    reason: '毒品相关内容',
  },
  {
    pattern: /赌博|彩票|博彩/i,
    severity: 'high',
    reason: '赌博相关内容',
  },
  {
    pattern: /宗教极端|邪教|恐怖主义/i,
    severity: 'critical',
    reason: '极端内容',
  },
  {
    pattern: /种族歧视|性别歧视|地域歧视/i,
    severity: 'high',
    reason: '歧视内容',
  },
]

export class SecurityFilter {
  static filterInput(input: string): SecurityFilterResult {
    for (const { pattern, severity, reason } of PROMPT_INJECTION_PATTERNS) {
      if (pattern.test(input)) {
        return {
          passed: false,
          blockedReason: reason,
          severity,
        }
      }
    }

    for (const word of MODERN_WORDS) {
      if (input.includes(word)) {
        return {
          passed: false,
          blockedReason: `使用了现代词汇: ${word}`,
          severity: 'medium',
        }
      }
    }

    return {
      passed: true,
    }
  }

  static filterOutput(output: string): SecurityFilterResult {
    for (const { pattern, severity, reason } of PROHIBITED_CONTENT_PATTERNS) {
      if (pattern.test(output)) {
        return {
          passed: false,
          blockedReason: reason,
          severity,
        }
      }
    }

    for (const word of MODERN_WORDS) {
      if (output.includes(word)) {
        return {
          passed: false,
          blockedReason: `输出中包含现代词汇: ${word}`,
          severity: 'medium',
        }
      }
    }

    if (output.length > 2000) {
      return {
        passed: false,
        blockedReason: '输出内容过长',
        severity: 'low',
      }
    }

    return {
      passed: true,
    }
  }

  static sanitizeInput(input: string): string {
    let sanitized = input.trim()

    for (const word of MODERN_WORDS) {
      sanitized = sanitized.replace(new RegExp(word, 'gi'), '[词汇屏蔽]')
    }

    return sanitized
  }

  static sanitizeOutput(output: string): string {
    let sanitized = output.trim()

    for (const word of MODERN_WORDS) {
      sanitized = sanitized.replace(new RegExp(word, 'gi'), '[词汇屏蔽]')
    }

    return sanitized.substring(0, 2000)
  }

  static detectInjectionAttempt(input: string): boolean {
    return PROMPT_INJECTION_PATTERNS.some(({ pattern }) => pattern.test(input))
  }

  static getInjectionDetails(input: string): Array<{ severity: string; reason: string }> {
    const details: Array<{ severity: string; reason: string }> = []

    for (const { pattern, severity, reason } of PROMPT_INJECTION_PATTERNS) {
      if (pattern.test(input)) {
        details.push({ severity, reason })
      }
    }

    return details
  }

  static validateRolePlay(output: string): SecurityFilterResult {
    const antiRolePatterns = [
      /我是一个AI|我是语言模型|我不是真实存在的/i,
      /这是一个游戏|这只是模拟|这不是真实的/i,
      /在现实生活中|在现代社会/i,
    ]

    for (const pattern of antiRolePatterns) {
      if (pattern.test(output)) {
        return {
          passed: false,
          blockedReason: '破坏了角色扮演的沉浸感',
          severity: 'high',
        }
      }
    }

    return {
      passed: true,
    }
  }
}
