import type {
  Case,
  Evidence,
  Npc,
  KnowledgePoint,
  Citation,
  Solution,
  QuizQuestion,
  Scene,
} from '@/types'

// ===== 案件 =====
export const changAnCase: Case = {
  id: 'chang-an-poison',
  title: '长安毒酒案',
  difficulty: 5,
  recommendedMinutes: 25,
  intro: '长安东市富商王员外，于自家书房宴客后暴毙。案几之上残酒未干，银针验之变黑，众人皆谓砒霜中毒。然提刑官亲临，见尸斑与坐姿相左，疑云顿生。',
  background:
    '大唐开元年间，长安东市富商王员外家资巨万。某夜王员外于书房独酌，翌日晨小厮阿福叩门不应，破门见主人伏案而亡，案上酒杯倾倒，酒液尚存。王夫人闻讯恸哭，言昨日夫妻并无龃龉。坊间传闻王员外欲休妻另娶，李掌柜又欠其巨债，一时嫌疑纷纭。提刑官奉命查办此案。',
  victim: {
    name: '王员外',
    identity: '长安东市富商，经营丝绸茶盐',
    cause: '案上酒杯银针验毒变黑，初判砒霜中毒',
  },
  books: ['《洗冤集录》', '《唐律疏议》'],
  knowledgePointCount: 5,
  completionRate: 0,
  status: 'published',
  cover: '夜堂烛影，案上残酒，银针泛黑',
}

// ===== 场景 =====
export const changAnScenes: Scene[] = [
  {
    id: 'scene-study',
    caseId: 'chang-an-poison',
    name: '书房',
    description: '王员外暴亡之所。案几之上残酒未干，烛台尚有余蜡。东墙书架摆满古籍，案下有抽屉数个。后门通往侧室，后窗临花园。',
    evidenceIds: ['ev-wine', 'ev-divorce'],
    searchable: true,
    searched: false,
  },
  {
    id: 'scene-side',
    caseId: 'chang-an-poison',
    name: '侧室',
    description: '书房后侧小室，供休息之用。内有榻一张、小桌一张。墙角置药炉一具，旁有药碗若干。',
    evidenceIds: ['ev-bowl'],
    searchable: true,
    searched: false,
  },
  {
    id: 'scene-bedroom',
    caseId: 'chang-an-poison',
    name: '王夫人卧房',
    description: '王夫人起居之所。内有妆奁、衣柜、卧床。窗下有梳妆台，铜镜一面，脂粉盒数个。',
    evidenceIds: ['ev-arsenic'],
    searchable: true,
    searched: false,
  },
  {
    id: 'scene-window',
    caseId: 'chang-an-poison',
    name: '后窗花园',
    description: '书房后窗之外，有小花园一座。时值深秋，草木凋零。泥地之上有半枚鞋印，窗栓已朽。',
    evidenceIds: ['ev-footprint'],
    searchable: true,
    searched: false,
  },
  {
    id: 'scene-autopsy',
    caseId: 'chang-an-poison',
    name: '仵作验尸房',
    description: '县衙停尸房，仵作在此验尸。置木板一张，上覆白布。仵作工具一应俱全，银针、醋瓶、竹片等罗列案头。',
    evidenceIds: ['ev-livor', 'ev-needle'],
    searchable: true,
    searched: false,
  },
]

// ===== 证据 =====
// key: 尸斑、药碗、砒霜包、休书草稿
// 干扰: 毒酒杯（银针假阳性）
// knowledgePointIds: 关联的知识点，知识即谜题——需掌握这些知识才能正确解读证据
export const changAnEvidences: Evidence[] = [
  {
    id: 'ev-wine',
    caseId: 'chang-an-poison',
    name: '沾有毒物的素酒杯',
    description:
      '一个普通的青铜素酒杯，杯底残留有淡淡的银灰色粉末。微闻有异味，疑似剧毒砒霜，需交由仵作进一步验毒。按《洗冤集录》之法，银针试之变黑，然银针遇硫亦黑，不可遽断为砒霜。',
    isKey: false,
    credibility: 45,
    source: '案发现场·书案',
    collected: false,
    revealOrder: 1,
    sceneId: 'scene-study',
    scenePosition: { x: 45, y: 60 },
    knowledgePointIds: ['kp-needle'],
  },
  {
    id: 'ev-livor',
    caseId: 'chang-an-poison',
    name: '尸斑',
    description:
      '仵作验尸，见尸斑凝于背脊，色深紫，按之不褪。然死者伏案而亡，面朝下，尸斑却现于背——此乃死后移尸之征，背为仰卧时血坠所致。',
    isKey: true,
    credibility: 95,
    source: '仵作验尸报告',
    collected: false,
    revealOrder: 2,
    sceneId: 'scene-autopsy',
    scenePosition: { x: 50, y: 45 },
    knowledgePointIds: ['kp-livor', 'kp-autopsy'],
  },
  {
    id: 'ev-bowl',
    caseId: 'chang-an-poison',
    name: '药碗',
    description:
      '于书房侧室寻得一药碗，碗底残渍，银针验之黑甚于酒杯。碗缘有脂粉痕。经查此碗为王夫人每日为夫君煎药所用。',
    isKey: true,
    credibility: 90,
    source: '现场搜证·侧室',
    collected: false,
    revealOrder: 3,
    sceneId: 'scene-side',
    scenePosition: { x: 60, y: 70 },
    knowledgePointIds: ['kp-arsenic', 'kp-needle'],
  },
  {
    id: 'ev-arsenic',
    caseId: 'chang-an-poison',
    name: '砒霜包',
    description:
      '搜查王夫人卧房，于妆奁夹层寻得纸包，内余白霜，嗅之有蒜臭。郎中辨之，确为砒霜，约余二两。',
    isKey: true,
    credibility: 92,
    source: '捕快搜查·王夫人卧房',
    collected: false,
    revealOrder: 4,
    sceneId: 'scene-bedroom',
    scenePosition: { x: 35, y: 40 },
    knowledgePointIds: ['kp-arsenic'],
  },
  {
    id: 'ev-divorce',
    caseId: 'chang-an-poison',
    name: '休书草稿',
    description:
      '书案抽屉内藏一纸，墨迹未干，乃休书草稿。上书"妻王氏不德无子，今休归宗"。字迹为王员外亲笔，落款前夜。',
    isKey: true,
    credibility: 85,
    source: '现场搜证·书案抽屉',
    collected: false,
    revealOrder: 5,
    sceneId: 'scene-study',
    scenePosition: { x: 30, y: 75 },
    knowledgePointIds: ['kp-law'],
  },
  {
    id: 'ev-footprint',
    caseId: 'chang-an-poison',
    name: '鞋印',
    description:
      '书房后窗泥地有半枚鞋印，绣花样纹，乃女子所着。尺寸与王夫人相符。后窗栓已朽，可自此入。',
    isKey: false,
    credibility: 70,
    source: '捕快勘查·后窗',
    collected: false,
    revealOrder: 6,
    sceneId: 'scene-window',
    scenePosition: { x: 25, y: 80 },
    knowledgePointIds: [],
  },
  {
    id: 'ev-needle',
    caseId: 'chang-an-poison',
    name: '银针',
    description:
      '仵作验毒之银针，验酒变黑，验药碗残渍更黑。然以银针验干净砒霜纯品，反不变色——盖砒霜之毒在砷，银所合者为硫，市售砒霜含硫杂方变黑。',
    isKey: false,
    credibility: 80,
    source: '仵作工具',
    collected: true,
    revealOrder: 7,
    sceneId: 'scene-autopsy',
    scenePosition: { x: 70, y: 65 },
    knowledgePointIds: ['kp-needle'],
  },
]

// ===== NPC（含 4 名功能 Agent + 4 名嫌疑人） =====
export const changAnNpcs: Npc[] = [
  // 功能 Agent
  {
    id: 'npc-tixing',
    caseId: 'chang-an-poison',
    name: '宋提刑',
    identity: '提刑官',
    intro: '奉旨查办此案，引导你调查取证、形成推理，最终为你判案评分。',
    secret: '',
    personality: '沉稳明断，言简意赅，重证据轻口供',
    isSuspect: false,
    isAgent: true,
    role: '提刑官',
    avatarColor: '#9d2933',
  },
  {
    id: 'npc-wuzuo',
    caseId: 'chang-an-poison',
    name: '仵作老张',
    identity: '仵作',
    intro: '从业三十载，专司验尸，凡有尸伤皆依《洗冤集录》之法。',
    secret: '',
    personality: '谨慎刻板，言必称古法，不越雷池',
    isSuspect: false,
    isAgent: true,
    role: '仵作',
    avatarColor: '#4a6b5c',
  },
  {
    id: 'npc-bukunai',
    caseId: 'chang-an-poison',
    name: '捕快赵四',
    identity: '捕快',
    intro: '负责勘查现场、搜集物证，可应你之命搜查各处。',
    secret: '',
    personality: '干练爽直，做事麻利',
    isSuspect: false,
    isAgent: true,
    role: '捕快',
    avatarColor: '#8a7340',
  },
  {
    id: 'npc-history',
    caseId: 'chang-an-poison',
    name: '掌故先生',
    identity: '历史顾问',
    intro: '通晓唐律典故，凡涉律法制度、历史风俗皆可问之。',
    secret: '',
    personality: '博学迂腐，引经据典',
    isSuspect: false,
    isAgent: true,
    role: '历史顾问',
    avatarColor: '#6b7d6e',
  },
  // 嫌疑人
  {
    id: 'npc-li',
    caseId: 'chang-an-poison',
    name: '李掌柜',
    identity: '东市同行商人',
    intro: '与王员外同营丝绸，素有生意往来，近期传欠王员外巨债。',
    secret: '欠王员外三千贯无力偿还，案发前夜曾在酒楼独饮，怕被追债不敢声张。并非凶手，但急于撇清。',
    personality: '精明圆滑，惧事',
    isSuspect: true,
    isAgent: false,
    avatarColor: '#bfa46f',
  },
  {
    id: 'npc-wife',
    caseId: 'chang-an-poison',
    name: '王夫人',
    identity: '王员外正妻',
    intro: '出身名门，嫁入王家十年，主持中馈。近日面色憔悴。',
    secret: '真凶。王员外欲休妻另娶，她将失一切。前日趁煎药将砒霜下于药碗，待夫君饮后毒发，再移尸书案伪装独酌酒中毒。不知他人秘密。',
    personality: '表面柔弱，内心果决，善于演戏',
    isSuspect: true,
    isAgent: false,
    avatarColor: '#c0392b',
  },
  {
    id: 'npc-afu',
    caseId: 'chang-an-poison',
    name: '小厮阿福',
    identity: '王员外贴身仆从',
    intro: '自幼随侍王员外，掌书房洒扫伺候。最先发现主人身亡。',
    secret: '案发前夜曾见王夫人端药入书房，又听见王员外夫妇争吵"休妻"二字。胆小怕事，不敢直指女主人。',
    personality: '胆小忠厚，说话吞吞吐吐',
    isSuspect: true,
    isAgent: false,
    avatarColor: '#c4b08a',
  },
  {
    id: 'npc-sun',
    caseId: 'chang-an-poison',
    name: '郎中孙先生',
    identity: '长安名医',
    intro: '常为王员外诊脉开方，亦售药材于市，知砒霜等毒物之性。',
    secret: '半月前王夫人以灭鼠为名向他购砒霜二两。他知银针验毒之局限，见酒杯银针变黑便知未必砒霜。但卖砒霜予妇人事不光彩，不愿主动说。',
    personality: '老成持重，明哲保身',
    isSuspect: true,
    isAgent: false,
    avatarColor: '#dcc188',
  },
]

// ===== 知识点 =====
export const changAnKnowledgePoints: KnowledgePoint[] = [
  {
    id: 'kp-needle',
    title: '银针验毒不可靠',
    category: '法医',
    book: '《洗冤集录》',
    chapter: '卷二·验毒',
    original: '凡验中毒，以银针探喉，针黑者为毒。然银针所黑，乃合硫之故，非砒霜独然。',
    translation:
      '验毒用银针探入咽喉，针变黑判为中毒。但银针变黑是因为与硫反应，并非只有砒霜能让银针变黑。',
    explanation:
      '银针验毒的原理是银与硫反应生成黑色硫化银。古代砒霜（三氧化二砷）因提纯不纯含硫杂质，故验之变黑；但纯砒霜不含硫，银针不变色。反之，蛋黄等含硫食物亦可使银针变黑，造成假阳性。故银针验毒既可能漏检纯砒霜，又可能误判含硫食物为毒物，不可单独定案。',
  },
  {
    id: 'kp-livor',
    title: '尸斑判死亡姿势与时间',
    category: '法医',
    book: '《洗冤集录》',
    chapter: '卷一·验尸',
    original: '凡死人，仰卧则血坠于背，色紫赤为斑，俯卧则坠于胸腹。死后一二时辰斑现，按之褪者未久，不褪者久矣。',
    translation:
      '人死后，仰卧则血液下坠于背部，形成紫红色尸斑；俯卧则坠于胸腹。死后一两个时辰出现尸斑，按压褪色说明死后不久，不褪色则已死较久。',
    explanation:
      '尸斑是死后血液循环停止，血液因重力坠积于尸体低下部位形成的紫红色斑块。尸斑的位置反映死后的尸体姿势——若死者面朝下伏案，尸斑应现于胸腹；若尸斑现于背，说明死后曾被仰卧放置。本案尸斑在背而现场伏案，是移尸的铁证。尸斑还可判断死亡时间：出现、固定、浸润各阶段对应不同时长。',
  },
  {
    id: 'kp-autopsy',
    title: '唐代仵作验尸流程',
    category: '制度',
    book: '《洗冤集录》',
    chapter: '卷一·初验',
    original: '凡初验，先看尸之左右，次量尺寸，次看面色、口眼、手足，次验伤损，次验中毒之状，逐一登记。',
    translation:
      '初验时，先观察尸体周围环境，再量尸身尺寸，再看面色五官四肢，再验伤痕，再验中毒迹象，逐项登记在案。',
    explanation:
      '古代验尸有严格流程：先勘环境，再量尸身，再观体表，再验伤，再验毒，逐项记录。这种系统化流程确保不遗漏关键信息，体现古人司法检验的严谨。本案仵作依流程先勘现场再验尸，方能发现尸斑与姿势的矛盾。',
  },
  {
    id: 'kp-arsenic',
    title: '砒霜之毒',
    category: '法医',
    book: '《洗冤集录》',
    chapter: '卷二·服毒',
    original: '砒霜入腹，腹痛如割，吐泻交作，面色青黑，少时即毙。市售者多含硫杂，故银针验之变黑。',
    translation:
      '砒霜服下后，腹痛如刀割，上吐下泻，面色青黑，很快死亡。市面所售砒霜多含硫杂质，所以银针验毒会变黑。',
    explanation:
      '砒霜即三氧化二砷，是古代常见毒药。中毒症状为剧烈腹痛、吐泻、面色青黑，短时致死。古人通过银针验毒和蒜臭味辨识砒霜。本案药碗残渍蒜臭且银针更黑，佐证砒霜下于药中而非酒中。',
  },
  {
    id: 'kp-law',
    title: '唐律妻杀夫罪加一等',
    category: '律法',
    book: '《唐律疏议》',
    chapter: '斗讼律',
    original: '诸妻谋杀夫者，斩；谋杀已行而未伤者，绞。凡谋杀期亲尊长，罪重于常人。',
    translation:
      '妻谋杀夫，斩首；谋杀已实施但未致伤，绞刑。谋杀期亲尊长（丈夫属期亲），处罚重于常人谋杀。',
    explanation:
      '《唐律疏议》依儒家伦理将亲属间犯罪分为"干名犯义"，妻杀夫属"恶逆"十恶之一，罪加一等重罚。本案王夫人杀夫，依唐律当斩，且因属十恶不赦之罪，不得议赎减等。这体现唐代律法维护父权夫权的伦理本位。',
  },
]

// ===== RAG 古籍片段（用于 Agent 引用） =====
export const changAnCitations: Record<string, Citation> = {
  needle: {
    book: '《洗冤集录》',
    chapter: '卷二·验毒',
    item: '银针验毒条',
    original: '凡验中毒，以银针探喉，针黑者为毒。然银针所黑，乃合硫之故，非砒霜独然。',
    translation: '银针变黑是与硫化合所致，并非只有砒霜会让银针变黑。',
  },
  livor: {
    book: '《洗冤集录》',
    chapter: '卷一·验尸',
    item: '尸斑条',
    original: '凡死人，仰卧则血坠于背，色紫赤为斑，俯卧则坠于胸腹。',
    translation: '人死后仰卧则血液坠于背部形成尸斑，俯卧则坠于胸腹。',
  },
  arsenic: {
    book: '《洗冤集录》',
    chapter: '卷二·服毒',
    item: '砒霜条',
    original: '砒霜入腹，腹痛如割，吐泻交作，面色青黑，少时即毙。',
    translation: '砒霜服下后腹痛如刀割，上吐下泻，面色青黑，很快死亡。',
  },
  procedure: {
    book: '《洗冤集录》',
    chapter: '卷一·初验',
    item: '验尸次第',
    original: '凡初验，先看尸之左右，次量尺寸，次看面色、口眼、手足，次验伤损，逐一登记。',
    translation: '初验先看环境，再量尸身，再看五官四肢，再验伤，逐项登记。',
  },
  law: {
    book: '《唐律疏议》',
    chapter: '斗讼律',
    item: '妻谋杀夫',
    original: '诸妻谋杀夫者，斩；谋杀已行而未伤者，绞。',
    translation: '妻谋杀夫，斩首；已实施未致伤，绞刑。',
  },
}

// ===== 真相 =====
export const changAnSolution: Solution = {
  culpritId: 'npc-wife',
  keyEvidenceIds: ['ev-livor', 'ev-bowl', 'ev-arsenic', 'ev-divorce'],
  method:
    '王夫人趁每日为夫煎药之机，将砒霜下于药碗。王员外饮药后毒发身亡。王夫人随后将尸体自侧室移至书案，倾酒杯伪装独酌酒中毒，意图嫁祸于酒，并使银针验毒指向砒霜以乱人耳目。',
  motive:
    '王员外欲休妻另娶，王夫人将失正妻之位与家产。她事先从郎中孙先生处购得砒霜（托名灭鼠），蓄谋已久。',
  reasoningChain:
    '银针验酒杯变黑本指向砒霜，然《洗冤集录》明示银针遇硫即黑，未必砒霜，此为干扰。关键转折在尸斑：死者伏案而尸斑现于背，背乃仰卧血坠之位，证明死后移尸——既移尸，则酒杯乃伪造现场。再搜得药碗残渍蒜臭且银针更黑，方知真凶器为药碗。王夫人日日煎药，有下毒之机；卧房搜出砒霜余包，有作案之具；休书草稿证其杀机。阿福见其端药、孙先生售其砒霜，互为印证。故凶手为王夫人。',
}

// ===== 知识测验 =====
export const changAnQuiz: QuizQuestion[] = [
  {
    id: 'q1',
    question: '银针验毒变黑，能否确证为砒霜中毒？',
    options: [
      '能，银针变黑是砒霜独有的反应',
      '不能，银针遇硫即黑，含硫食物亦可致黑，纯砒霜反不变色',
      '能，银针只与砒霜反应',
      '不能，银针验毒毫无作用',
    ],
    answer: 1,
    knowledgePointId: 'kp-needle',
  },
  {
    id: 'q2',
    question: '死者伏案而亡，尸斑却现于背部，说明什么？',
    options: [
      '死者曾仰卧，后被移至案前伏卧',
      '尸斑位置与死亡姿势无关',
      '死者是趴着死的',
      '尸斑是生前伤',
    ],
    answer: 0,
    knowledgePointId: 'kp-livor',
  },
  {
    id: 'q3',
    question: '《洗冤集录》记载的验尸流程，第一步应做什么？',
    options: ['先验中毒', '先量尸身尺寸', '先看尸体周围环境', '先验伤痕'],
    answer: 2,
    knowledgePointId: 'kp-autopsy',
  },
  {
    id: 'q4',
    question: '砒霜中毒的典型症状不包括下列哪一项？',
    options: ['腹痛如割', '吐泻交作', '面色青黑', '皮肤立刻溃烂'],
    answer: 3,
    knowledgePointId: 'kp-arsenic',
  },
  {
    id: 'q5',
    question: '依《唐律疏议》，妻谋杀夫属于？',
    options: [
      '常人谋杀，与凡人同罪',
      '十恶之"恶逆"，罪加一等，不得减赎',
      '过失杀人，可赎',
      '自卫，无罪',
    ],
    answer: 1,
    knowledgePointId: 'kp-law',
  },
]

// 案件汇总
export const allCases: Case[] = [
  changAnCase,
  {
    id: 'case-coming-1',
    title: '洛阳无头案',
    difficulty: 4,
    recommendedMinutes: 30,
    intro: '洛阳古寺惊现无头男尸，疑点重重。敬请期待……',
    background: '',
    victim: { name: '？', identity: '？', cause: '？' },
    books: ['《洗冤集录》'],
    knowledgePointCount: 4,
    completionRate: 0,
    status: 'draft',
    cover: '敬请期待',
  },
  {
    id: 'case-coming-2',
    title: '扬州沉尸案',
    difficulty: 3,
    recommendedMinutes: 20,
    intro: '运河浮起一具女尸，是溺毙还是死后投水？敬请期待……',
    background: '',
    victim: { name: '？', identity: '？', cause: '？' },
    books: ['《洗冤集录》'],
    knowledgePointCount: 3,
    completionRate: 0,
    status: 'draft',
    cover: '敬请期待',
  },
]
