import type {
  UserIntent,
  AgentReply,
  Citation,
  Evidence,
  Npc,
  NpcState,
} from '@/types'
import { changAnCitations } from './data/changAnCase'

// 对话上下文：编排器维护的状态
export interface AgentContext {
  npcs: Npc[]
  evidences: Evidence[]
  collectedEvidenceIds: string[]
  npcStates: Record<string, NpcState>
  stage: string
}

// 出示证据对信任度的影响（嫌疑人状态机）
const EVIDENCE_TRUST_EFFECT: Record<string, Record<string, number>> = {
  'npc-wife': {
    'ev-divorce': 18,
    'ev-arsenic': 25,
    'ev-bowl': 22,
    'ev-livor': 20,
    'ev-footprint': 8,
    'ev-wine': -5,
    'ev-needle': 0,
  },
  'npc-afu': {
    'ev-divorce': 20,
    'ev-wine': 5,
    'ev-livor': 8,
    'ev-arsenic': 6,
  },
  'npc-sun': {
    'ev-arsenic': 30,
    'ev-needle': 10,
  },
  'npc-li': {
    'ev-wine': 5,
  },
}

function attitudeFromTrust(score: number): NpcState['attitude'] {
  if (score >= 80) return 'confess'
  if (score >= 55) return 'cooperative'
  if (score >= 25) return 'evasive'
  return 'deny'
}

// 把完整回复分片（模拟流式）
function chunkText(text: string, size = 6): string[] {
  const chunks: string[] = []
  for (let i = 0; i < text.length; i += size) {
    chunks.push(text.slice(i, i + size))
  }
  return chunks
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

// ===== 主对话生成器 =====
export async function* talkToAgent(
  intent: UserIntent,
  ctx: AgentContext,
): AsyncGenerator<{ type: 'chunk'; text: string } | { type: 'done'; reply: AgentReply }> {
  const reply = buildReply(intent, ctx)
  // 流式分片
  for (const chunk of chunkText(reply.message)) {
    await sleep(40)
    yield { type: 'chunk', text: chunk }
  }
  await sleep(120)
  yield { type: 'done', reply }
}

function buildReply(intent: UserIntent, ctx: AgentContext): AgentReply {
  switch (intent.type) {
    case 'ask_autopsy':
      return autopsyReply(intent.message, ctx)
    case 'ask_scene':
      return sceneReply(intent.message, ctx)
    case 'ask_history':
      return historyReply(intent.message, ctx)
    case 'ask_npc':
      return suspectReply(intent.npcId, intent.message, ctx)
    case 'present_evidence':
      return presentEvidenceReply(intent.npcId, intent.evidenceId, ctx)
    case 'submit_inference':
      return {
        agentId: 'npc-tixing',
        agentName: '宋提刑',
        agentRole: '提刑官',
        message:
          '既已勘验取证、推演多时，可往推理画板梳理线索，自认无误后提交判案。本官将依你推理之严密、证据之完整、知识之运用、逻辑之严谨，四维而评。',
        citations: [],
        intent: '提交判案',
      }
    default:
      return {
        agentId: 'npc-tixing',
        agentName: '宋提刑',
        agentRole: '提刑官',
        message:
          '此案头绪繁多。你可问仵作验尸之详，命捕快搜查各处，亦可传唤嫌疑人问话、出示证据。古法有云：重证据，轻口供。务必以古籍之法辨明真伪。',
        citations: [],
        intent: '闲谈',
      }
  }
}

// ===== 仵作 Agent =====
function autopsyReply(message: string, ctx: AgentContext): AgentReply {
  const hasLivor = ctx.collectedEvidenceIds.includes('ev-livor')
  const cites: Citation[] = []

  // 尸斑
  if (/尸斑/.test(message)) {
    cites.push(changAnCitations.livor)
    return {
      agentId: 'npc-wuzuo',
      agentName: '仵作老张',
      agentRole: '仵作',
      message: hasLivor
        ? '大人，尸斑之状小人已验明记入卷宗。死者伏案而尸斑现于背，此乃移尸之铁证，大人可据此推演。'
        : '大人容禀。小人依《洗冤集录》之法验看尸身，见尸斑凝于背脊，色深紫，按之不褪。奇哉——死者伏案面朝下，尸斑却现于背。背者，仰卧血坠之位也。此乃死后移尸之明证，死者原非伏案而亡。《洗冤集录》有云：' +
          changAnCitations.livor.original +
          '。' +
          '大人请记此要证。',
      citations: cites,
      intent: '申请尸检',
      disclosedFact: hasLivor ? undefined : 'collect:ev-livor',
    }
  }

  // 银针验毒
  if (/银针/.test(message)) {
    cites.push(changAnCitations.needle)
    return {
      agentId: 'npc-wuzuo',
      agentName: '仵作老张',
      agentRole: '仵作',
      message:
        '银针验毒，古法也。然《洗冤集录》明言：银针所黑，乃合硫之故，非砒霜独然。市售砒霜含硫杂，故验之变黑；若纯砒霜，反不变色。且蛋黄之类含硫食物，亦能使银针变黑。故银针变黑，不可遽断砒霜中毒。' +
        '案上酒杯验之变黑，未必便是砒霜；须验他物印证。',
      citations: cites,
      intent: '申请尸检',
    }
  }

  // 砒霜/中毒
  if (/砒霜|中毒|毒/.test(message)) {
    cites.push(changAnCitations.arsenic)
    cites.push(changAnCitations.needle)
    return {
      agentId: 'npc-wuzuo',
      agentName: '仵作老张',
      agentRole: '仵作',
      message:
        '砒霜之毒，《洗冤集录》载：砒霜入腹，腹痛如割，吐泻交作，面色青黑，少时即毙。又载市售砒霜多含硫杂，故银针验之变黑。' +
        '然大人须知，验毒不可专恃银针。酒杯残酒验之变黑，可为线索，却不足定案。须看尸身诸状、现场诸物，相互印证。',
      citations: cites,
      intent: '申请尸检',
    }
  }

  // 默认：初验报告
  cites.push(changAnCitations.procedure)
  cites.push(changAnCitations.needle)
  return {
    agentId: 'npc-wuzuo',
    agentName: '仵作老张',
    agentRole: '仵作',
    message:
      '小人已依《洗冤集录》初验之法验过。先看尸之左右，次量尺寸，次看面色五官手足，次验伤损中毒。' +
      '死者面色青黑，口角有秽物，似中毒之状。案上酒杯残酒，以银针试之变黑，初看若砒霜。' +
      '然大人若有疑，可命小人细验尸斑、银针之理。古法有云：' +
      changAnCitations.procedure.original +
      '。',
    citations: cites,
    intent: '申请尸检',
  }
}

// ===== 捕快 Agent =====
function sceneReply(message: string, ctx: AgentContext): AgentReply {
  // 搜查侧室/药碗
  if (/侧室|药碗|药/.test(message)) {
    return revealEvidence('ev-bowl', ctx, {
      agentId: 'npc-bukunai',
      agentName: '捕快赵四',
      agentRole: '捕快',
      message:
        '遵命！小人在书房侧室寻得一药碗，碗底残渍，银针验之，黑甚于酒杯。碗缘尚有脂粉痕。问过下人，此碗乃王夫人每日为员外煎药所用。大人，这药碗可疑得很！',
      intent: '勘查现场',
    })
  }
  // 搜查卧房/砒霜
  if (/卧房|砒霜包|砒霜|妆奁/.test(message)) {
    return revealEvidence('ev-arsenic', ctx, {
      agentId: 'npc-bukunai',
      agentName: '捕快赵四',
      agentRole: '捕快',
      message:
        '小人搜查王夫人卧房，于妆奁夹层寻得一纸包，内余白霜，嗅之有蒜臭。请郎中辨认，确是砒霜，约余二两。大人，妇人家中藏此剧毒，其心可诛！',
      intent: '勘查现场',
    })
  }
  // 搜查书案/抽屉/休书
  if (/抽屉|休书|书案|纸张/.test(message)) {
    return revealEvidence('ev-divorce', ctx, {
      agentId: 'npc-bukunai',
      agentName: '捕快赵四',
      agentRole: '捕快',
      message:
        '小人在书案抽屉内寻得一纸，墨迹未干，竟是一封休书草稿！上书"妻王氏不德无子，今休归宗"，字迹是员外亲笔，落款正是案发前夜。大人，这或便是杀人动机！',
      intent: '勘查现场',
    })
  }
  // 后窗/鞋印
  if (/后窗|鞋印|脚印/.test(message)) {
    return revealEvidence('ev-footprint', ctx, {
      agentId: 'npc-bukunai',
      agentName: '捕快赵四',
      agentRole: '捕快',
      message:
        '小人在书房后窗泥地发现半枚鞋印，绣花样纹，乃女子所着，尺寸与王夫人相仿。后窗栓已朽，可自此悄然出入。大人，凶手或由后窗来去。',
      intent: '勘查现场',
    })
  }

  // 默认：列出可搜之处
  return {
    agentId: 'npc-bukunai',
    agentName: '捕快赵四',
    agentRole: '捕快',
    message:
      '大人要搜何处？现场可查之处有：书房侧室（药碗所在）、王夫人卧房、书案抽屉、书房后窗。大人指明，小人即刻去办。',
    citations: [],
    intent: '勘查现场',
  }
}

function revealEvidence(
  evidenceId: string,
  ctx: AgentContext,
  base: Omit<AgentReply, 'citations'>,
): AgentReply {
  if (ctx.collectedEvidenceIds.includes(evidenceId)) {
    return { ...base, citations: [], message: '大人，此处已搜查过了，证据已入卷宗。' }
  }
  // 触发收集（由 store 处理）
  return { ...base, citations: [], disclosedFact: `collect:${evidenceId}` }
}

// ===== 历史顾问 Agent =====
function historyReply(message: string, ctx: AgentContext): AgentReply {
  const cites: Citation[] = []
  if (/妻杀夫|杀夫|妻.*夫|量刑|绞|斩|恶逆|十恶/.test(message)) {
    cites.push(changAnCitations.law)
    return {
      agentId: 'npc-history',
      agentName: '掌故先生',
      agentRole: '历史顾问',
      message:
        '大人所问，正涉《唐律疏议》。唐律以儒家伦理为本，将亲属相犯列为"干名犯义"，妻杀夫属"十恶"之"恶逆"，罪加一等，重于常人。' +
        '《斗讼律》载：诸妻谋杀夫者，斩；谋杀已行而未伤者，绞。且十恶之罪，不得议、赎、减、免，是为不赦。' +
        '此可见唐律维护父权夫权之伦理本位。本案若为妻杀夫，依律当斩。',
      citations: cites,
      intent: '询问典故',
    }
  }
  cites.push(changAnCitations.law)
  return {
    agentId: 'npc-history',
    agentName: '掌故先生',
    agentRole: '历史顾问',
    message:
      '大唐法制，承隋制而损益。《唐律疏议》为中华法系典范，分十二篇，以礼入法。十恶不赦：谋反、谋大逆、谋叛、恶逆、不道、大不敬、不孝、不睦、不义、内乱。' +
      '凡涉律法、制度、风俗之事，大人尽可问之。',
    citations: cites,
    intent: '询问典故',
  }
}

// ===== 嫌疑人 Agent（状态机） =====
function suspectReply(
  npcId: string,
  message: string,
  ctx: AgentContext,
): AgentReply {
  const npc = ctx.npcs.find((n) => n.id === npcId)!
  const state = ctx.npcStates[npcId] || {
    id: npcId,
    trustScore: 15,
    disclosedFacts: [],
    attitude: 'deny' as const,
    emotion: 'calm' as const,
    evidenceReactions: {},
    questionsAnswered: 0,
    isCornered: false,
  }

  if (npcId === 'npc-wife') return wifeReply(message, state, ctx)
  if (npcId === 'npc-afu') return afuReply(message, state, ctx)
  if (npcId === 'npc-sun') return sunReply(message, state, ctx)
  if (npcId === 'npc-li') return liReply(message, state, ctx)

  return {
    agentId: npcId,
    agentName: npc.name,
    agentRole: npc.identity,
    message: '小人不明白大人在说什么。',
    citations: [],
    intent: '询问嫌疑人',
  }
}

// 王夫人（真凶）
function wifeReply(message: string, state: NpcState, ctx: AgentContext): AgentReply {
  const att = attitudeFromTrust(state.trustScore)
  if (att === 'confess' && state.disclosedFacts.includes('confessed')) {
    return {
      agentId: 'npc-wife',
      agentName: '王夫人',
      agentRole: '王员外正妻',
      message:
        '（泣）事已至此，妾身不再狡辩。是他要先休我……妾身将一无所有。那药，是妾身下的。砒霜是从孙郎中处买来，原说灭鼠。他饮了药便……妾身怕人疑酒，便将他挪到案前，倒了酒杯。妾身知罪，按唐律，妾身当斩。',
      citations: [],
      intent: '询问嫌疑人',
      disclosedFact: 'confessed',
    }
  }
  if (att === 'cooperative' || state.trustScore >= 60) {
    return {
      agentId: 'npc-wife',
      agentName: '王夫人',
      agentRole: '王员外正妻',
      message:
        '（面色发白）大人……大人何以尽知这些？妾身、妾身那日确曾为夫君煎药，此乃分内之事。砒霜……那是为了灭鼠！休书一事，妾身不知。夫君待妾身一向……（语塞）妾身什么都没做。',
      citations: [],
      intent: '询问嫌疑人',
      trustDelta: 0,
    }
  }
  if (att === 'evasive') {
    return {
      agentId: 'npc-wife',
      agentName: '王夫人',
      agentRole: '王员外正妻',
      message:
        '（垂泪）大人为何偏偏问妾身？妾身与夫君夫妻十载，恩爱非常，岂会害他？那夜妾身早早就寝，一无所知。大人若要疑，何不去问那些欠他银钱的人？',
      citations: [],
      intent: '询问嫌疑人',
    }
  }
  return {
    agentId: 'npc-wife',
    agentName: '王夫人',
    agentRole: '王员外正妻',
    message:
      '大人！妾身一介妇人，夫君暴亡，妾身悲痛欲绝，怎受得了这般盘问？妾身什么都不知道。',
    citations: [],
    intent: '询问嫌疑人',
  }
}

// 阿福（目击者）
function afuReply(message: string, state: NpcState, ctx: AgentContext): AgentReply {
  const att = attitudeFromTrust(state.trustScore)
  if (state.disclosedFacts.includes('saw-wife')) {
    return {
      agentId: 'npc-afu',
      agentName: '小厮阿福',
      agentRole: '王员外贴身仆从',
      message:
        '小人已说过了——那夜小人见夫人端着药进书房。后来……后来小人听见员外与夫人争吵，有"休妻"二字。小人胆小，不敢多嘴啊大人！',
      citations: [],
      intent: '询问嫌疑人',
    }
  }
  if (att === 'cooperative' || state.trustScore >= 45) {
    return {
      agentId: 'npc-afu',
      agentName: '小厮阿福',
      agentRole: '王员外贴身仆从',
      message:
        '（左右看看，压低声音）大人……小人不敢隐瞒了。那夜，小人见夫人亲手端着药碗进了书房。后来小人听见员外与夫人大声争吵，似有"休妻"二字。再后来就……就没声了。小人真的只是看见这些，旁的小人不知啊！',
      citations: [],
      intent: '询问嫌疑人',
      disclosedFact: 'saw-wife',
    }
  }
  if (att === 'evasive') {
    return {
      agentId: 'npc-afu',
      agentName: '小厮阿福',
      agentRole: '王员外贴身仆从',
      message: '（吞吞吐吐）小、小人那夜睡得早，什么也没瞧见……大人，小人真的不知情。',
      citations: [],
      intent: '询问嫌疑人',
    }
  }
  return {
    agentId: 'npc-afu',
    agentName: '小厮阿福',
    agentRole: '王员外贴身仆从',
    message: '小人只是个打扫的，主人之事小人不敢多嘴。',
    citations: [],
    intent: '询问嫌疑人',
  }
}

// 孙先生（售砒霜者）
function sunReply(message: string, state: NpcState, ctx: AgentContext): AgentReply {
  const att = attitudeFromTrust(state.trustScore)
  if (state.disclosedFacts.includes('sold-arsenic')) {
    return {
      agentId: 'npc-sun',
      agentName: '郎中孙先生',
      agentRole: '长安名医',
      message:
        '老朽已承认，半月前王夫人来铺中，以灭鼠为名购砒霜二两。老朽依规卖与她，谁知她……唉。老朽还要说一句：那酒杯银针变黑，未必便是砒霜，大人不可只凭银针断案。',
      citations: [changAnCitations.needle],
      intent: '询问嫌疑人',
    }
  }
  if (att === 'cooperative' || state.trustScore >= 40) {
    return {
      agentId: 'npc-sun',
      agentName: '郎中孙先生',
      agentRole: '长安名医',
      message:
        '（叹气）大人既已拿出砒霜，老朽便直说了。半月前，王夫人来老朽铺中，说要灭鼠，购砒霜二两。老朽当时便觉蹊跷——妇人家灭鼠，何须这许多？但银货两讫，老朽未多问。如今想来，悔之晚矣。',
      citations: [],
      intent: '询问嫌疑人',
      disclosedFact: 'sold-arsenic',
    }
  }
  if (att === 'evasive') {
    return {
      agentId: 'npc-sun',
      agentName: '郎中孙先生',
      agentRole: '长安名医',
      message:
        '老朽只是个看诊卖药的，与员外之死有何干系？砒霜乃常用药材，灭鼠除虫皆用得，老朽铺中常有售卖。',
      citations: [],
      intent: '询问嫌疑人',
    }
  }
  return {
    agentId: 'npc-sun',
    agentName: '郎中孙先生',
    agentRole: '长安名医',
    message: '老朽不知大人何意。员外之症，老朽平日只为他诊脉开方罢了。',
    citations: [],
    intent: '询问嫌疑人',
  }
}

// 李掌柜（红鲱鱼）
function liReply(message: string, state: NpcState, ctx: AgentContext): AgentReply {
  return {
    agentId: 'npc-li',
    agentName: '李掌柜',
    agentRole: '东市同行商人',
    message:
      '大人明鉴！王某之死与李某绝无干系！那夜李某在东市酒楼独饮，堂倌酒客皆可作证。至于欠债一事……李某是欠他些银钱，可欠债岂便要杀人？李某胆子再大，也不至于此啊！',
    citations: [],
    intent: '询问嫌疑人',
  }
}

// ===== 出示证据：触发信任度变化与态度转变 =====
function presentEvidenceReply(
  npcId: string,
  evidenceId: string,
  ctx: AgentContext,
): AgentReply {
  const npc = ctx.npcs.find((n) => n.id === npcId)!
  const state = ctx.npcStates[npcId] || {
    id: npcId,
    trustScore: 15,
    disclosedFacts: [],
    attitude: 'deny' as const,
    emotion: 'calm' as const,
    evidenceReactions: {},
    questionsAnswered: 0,
    isCornered: false,
  }
  const evidence = ctx.evidences.find((e) => e.id === evidenceId)
  const effect = EVIDENCE_TRUST_EFFECT[npcId]?.[evidenceId] ?? 0
  const newTrust = Math.max(0, Math.min(100, state.trustScore + effect))
  const newAttitude = attitudeFromTrust(newTrust)
  const attitudeChanged = newAttitude !== state.attitude

  // 出示证据后的反应
  let reaction = ''
  if (npcId === 'npc-wife') {
    if (evidenceId === 'ev-divorce') {
      reaction =
        '（见休书，身子一颤）这……这是员外写的？妾身、妾身不知有此物！'
    } else if (evidenceId === 'ev-arsenic') {
      reaction = '（脸色煞白）这砒霜……不是妾身的！定是有人栽赃！'
    } else if (evidenceId === 'ev-bowl') {
      reaction = '（强作镇定）药碗？妾身日日煎药，碗有何奇？'
    } else if (evidenceId === 'ev-livor') {
      reaction = '（瞳孔一缩）移……移尸？大人何以知晓？妾身不懂这些。'
    } else {
      reaction = '此物与妾身何干？'
    }
  } else if (npcId === 'npc-afu') {
    reaction = evidenceId === 'ev-divorce'
      ? '（颤抖）休、休书？原来员外真要休夫人……难怪那夜吵得凶。'
      : '大人给小人看这个，小人也说不清啊。'
  } else if (npcId === 'npc-sun') {
    reaction = evidenceId === 'ev-arsenic'
      ? '（长叹）这砒霜……是老朽铺中之物。大人既然拿出，老朽再瞒不得了。'
      : '此物老朽看不明白。'
  } else if (npcId === 'npc-li') {
    reaction = '大人拿这给李某看，李某也是一头雾水。李某那夜在酒楼，有证人！'
  }

  let message = reaction
  if (attitudeChanged) {
    if (newAttitude === 'cooperative')
      message += '\n\n（神色动摇，似有隐情不能再瞒）'
    else if (newAttitude === 'confess')
      message += '\n\n（崩溃跪地）大人……不必再问了……'
    else if (newAttitude === 'evasive')
      message += '\n\n（目光闪躲）'
  }

  // 触发后续披露（在态度升级后）
  let disclosedFact: string | undefined
  if (npcId === 'npc-afu' && newAttitude === 'cooperative' && !state.disclosedFacts.includes('saw-wife')) {
    disclosedFact = 'saw-wife'
    message += '\n\n（左右看看，压低声音）大人……小人不敢再瞒。那夜，小人见夫人端药进了书房……'
  }
  if (npcId === 'npc-sun' && newAttitude === 'cooperative' && !state.disclosedFacts.includes('sold-arsenic')) {
    disclosedFact = 'sold-arsenic'
    message += '\n\n（叹气）大人既已拿出砒霜，老朽便直说——此乃王夫人半月前从老朽处购得。'
  }
  if (npcId === 'npc-wife' && newAttitude === 'confess') {
    disclosedFact = 'confessed'
  }

  return {
    agentId: npcId,
    agentName: npc.name,
    agentRole: npc.identity,
    message,
    citations: [],
    intent: '出示证据',
    trustDelta: effect,
    disclosedFact,
  }
}
