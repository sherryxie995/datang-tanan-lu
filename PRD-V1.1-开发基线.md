# 《大唐探案录》产品需求文档 PRD V1.1（开发基线）

> 版本：V1.1（开发基线）
> 日期：2026-07-02
> 基于：PRD V1.0 + 评审完善文档
> 状态：进入原型开发的依据文档

---

## 一、项目概述

### 1.1 项目名称
大唐探案录（Tang Detective）

### 1.2 产品定位
一个基于 **AI Agent + RAG + 多角色推理** 的沉浸式古籍探案平台。用户扮演唐朝提刑官，通过调查案件、询问 NPC、搜集证据、查阅古籍，在推理过程中学习中国古代法医学、律法制度与历史文化知识。

与传统剧本杀的根本区别：**AI 不负责"编故事"，而是负责驱动一个遵循时代背景、知识边界和角色设定的智能世界。** 所有案件推理建立在真实古籍知识之上，古籍知识是唯一解题钥匙。

### 1.3 术语表

| 术语 | 含义 |
|------|------|
| Agent | 具备独立 Prompt、记忆与职责的 AI 角色 |
| RAG | 检索增强生成，从古籍库召回片段注入 Agent |
| 推理树 | 用户在推理画板上构建的证据-人物-动机-时间关系图 |
| 时代约束 | Agent 不得使用现代词汇/知识的护栏 |
| 知识即谜题 | 古籍知识作为解题必经路径而非彩蛋的设计原则 |

---

## 二、产品愿景

让用户：

> 玩一次剧本杀 = 读完一本《洗冤集录》 = 理解一段中国法制史

最终实现 **娱乐即学习（Learning by Playing）**。

---

## 三、产品目标

### 3.1 商业目标
建立可持续扩展的 AI 剧本平台，按卷扩展：大唐卷 → 明朝卷 → 三国卷 → 红楼卷 → 山海经卷 → 包公卷，形成 UGC 剧本生态。

### 3.2 用户目标（可测量）
- 单案平均完成时长 **25–35 分钟**
- 结案后即时测验，用户能正确回忆 **≥3 个古籍知识点**（正确率 ≥60%）
- 用户主观满意度 NPS ≥ 40

### 3.3 测量方式（补 V1.0 缺口）
| 指标 | 测量方法 | 目标 |
|------|----------|------|
| 完成时长 | 后端记录 start→submit 时间戳 | 25–35 分钟 |
| 知识掌握度 | 结案后 5 题选择题测验（对应本案知识点） | 正确率 ≥60%，即 ≥3 题正确 |
| 沉浸感 | 结案后 3 题李克特量表（时代感/代入感/知识获得感） | 均分 ≥4/5 |
| 复玩意愿 | "是否愿意尝试新案件"二选一 | "是"占比 ≥70% |

---

## 四、用户画像

### Persona 1：剧本杀玩家
- 年龄 18–30
- 喜欢：推理、剧情、沉浸
- 痛点：普通剧本玩完就忘，希望更真实体验

### Persona 2：国风文化爱好者
- 喜欢：历史、国风、古籍
- 痛点：读不懂文言文，希望有人讲给自己听

### Persona 3：高校学生
- 课程：中国文化、法律史、法医学
- 痛点：学习枯燥

### 4.1 设计含义（补）
- Persona 1 → 推理画板需有深度，AI 评价要 sharp
- Persona 2 → 古籍引用须配白话译文，Agent 用半文半白口语讲解
- Persona 3 → 知识复盘页可作为学习材料导出，知识点分类对标课程

---

## 五、用户旅程

### 5.1 主旅程
```
进入网页 → 选择案件 → 开场动画 → 接受案件 → 调查现场
→ 询问NPC ⇄ 搜证 ⇄ 推理画板 → 提交结论 → AI判案
→ 知识复盘 → 知识测验 → 获得称号 → 分享
```

### 5.2 案件会话状态机（补 V1.0 缺口 G1）
```
not_started ──start──▶ intro_playing ──skip/done──▶ investigating
                          │                              │
                          │                     ┌────────┴────────┐
                          │                     ▼                 ▼
                          │              npc_dialogue        evidence_board
                          │                     └────────┬────────┘
                          │                              │
                          │                              ▼
                          │                         inference_board ⇄ (可回任意阶段)
                          │                              │ submit
                          │                              ▼
                          └──────────────────────▶ submitted ──judge──▶ judged
                                                                   │
                                                                   ▼
                                                              knowledge_review
                                                                   │
                                                                   ▼
                                                              quiz ──▶ completed
```

| 状态 | 可执行动作 | 保存点 |
|------|-----------|--------|
| investigating 及其子态 | 自由询问/搜证/建推理树 | 每次操作增量落库 |
| submitted | 等待判案，不可再改推理树 | — |
| interrupted | 用户离开，status 留 in_progress | 下次进入自动恢复 current_stage |

### 5.3 异常路径
- AI 超时 → 显示"提刑官沉思中…"并重试，3 次失败提示稍后再来
- RAG 检索为空 → Agent 回"古籍中未载此事，下官不敢妄言"
- 流式中断 → 保留已生成内容，提供"继续"按钮

---

## 六、核心功能模块

### 模块1：首页
- 今日案件卡（标题、难度星、预计时长、开始调查）
- 历史案件入口、排行榜、个人成就入口
- 新用户首案引导 Banner

### 模块2：案件大厅
每案展示：标题、难度、推荐时间、涉及古籍、知识点数量、完成率。
支持按难度/古籍/知识点分类筛选。

### 模块3：案件详情
案件背景、死者、嫌疑人列表、调查地点、奖励、开始按钮。

### 模块4：AI Agent 探案系统（详见第七节）
五类 Agent：提刑官、仵作、捕快、嫌疑人、历史顾问。

### 模块5：证据系统
每件证据含：图片、文字、可信度、来源、可关联案件。
示例：毒酒、尸斑、鞋印、血迹、遗书、银针、砒霜。

### 模块6：推理画板
用户拖拽：证据 → 关联 → 人物 → 动机 → 时间线，形成推理树。
AI 实时评价：遗漏关键证据、逻辑错误、证据冲突。

### 模块7：RAG 知识系统（详见第八节）
知识库：《洗冤集录》《唐律疏议》《梦溪笔谈》《资治通鉴》《新唐书》《旧唐书》《大唐六典》。所有 Agent 涉知识回答必须引用古籍。

### 模块8：知识复盘 + 测验（补 V1.0 缺口 G21）
- 结案生成"本案你学习到了"清单：①古代验尸流程 ②唐代法律 ③毒物判断 ④法医知识 ⑤古代司法制度
- 生成可分享知识卡片
- 5 题选择题测验，对应本案知识点，计算掌握度

### 模块9：用户系统（补 V1.0 缺口 G2）
- 匿名体验：首次进入即匿名开玩，进度本地+云端临时存档
- 注册存档：完成首案后引导注册，迁移匿名进度
- 个人中心：历史案件、成就墙、知识卡片册、称号

### 模块10：成就与排行榜（补 V1.0 缺口 G2）
- 成就：首案通关、全证据收集、零提示破案、知识满分的"洗冤录传人"等
- 称号映射：见刑官→提刑官→大理寺卿（按累计积分）
- 排行榜：周榜（近 7 天结案评分）+ 知识榜（测验累计正确数）

### 模块11：新手引导（补 V1.0 缺口 G3）
首案为引导案（难度★），全程提刑官 Agent 浮层提示操作，结案后解除全部功能。

### 模块12：错误与降级（补 V1.0 缺口 G4）
统一错误码与兜底话术，见第十二节。

---

## 七、AI 架构设计

### 7.1 多 Agent 编排架构（补 V1.0 缺口 G6）

```
                    ┌─────────────────┐
                    │   用户输入层     │ (Vue3 + WebSocket)
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │  会话编排器      │ (FastAPI + Redis)
                    │  SessionOrch    │  维护案件状态、信息隔离
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │ IntentRouter    │  意图分类→派发
                    └────────┬────────┘
              ┌──────────────┼──────────────┐
              ▼              ▼              ▼
        ┌─────────┐   ┌─────────┐   ┌─────────┐
        │剧情Agent│   │推理Agent│   │知识Agent│
        │(提刑官) │   │(仵作/捕快)│  │(历史顾问)│
        └────┬────┘   └────┬────┘   └────┬────┘
             └──────────────┼──────────────┘
                             │
                    ┌────────▼────────┐
                    │  RAG 检索层      │  向量+BM25+Rerank
                    │  含引用封装      │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │  LLM 网关        │  多模型路由+限流+缓存
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │  嫌疑人Agent池   │  各自独立上下文+记忆
                    │  (隔离沙箱)      │
                    └─────────────────┘
```

### 7.2 Agent 职责

| Agent | 职责 | 知识边界 | 模型档位 |
|-------|------|----------|----------|
| 提刑官 | 发布任务、引导剧情、结案评分 | 全案信息 | 强推理 |
| 仵作 | 尸检、回答法医问题 | 《洗冤集录》 | 强推理 |
| 捕快 | 调查现场、寻找证据 | 本案现场设定 | 标准 |
| 嫌疑人（多人） | 各自身份/动机/秘密/心理 | 仅知自己秘密，need-to-know | 标准 |
| 历史顾问 | 回答历史背景/制度/文化 | 全古籍库 | 标准 |

### 7.3 意图路由（补 G6）
IntentRouter 候选意图与派发：

| 用户意图 | 派发 Agent |
|----------|-----------|
| 询问尸检/死因 | 仵作 |
| 询问现场/物证 | 捕快 |
| 询问某嫌疑人 | 对应嫌疑人 Agent |
| 询问历史/制度/文化 | 历史顾问 |
| 提交推理/请求评判 | 提刑官 |
| 闲聊/剧情推进 | 提刑官 |

路由由轻量分类模型或 LLM function-call 实现，置信度低时回退提刑官。

### 7.4 Agent 间通信与信息隔离（补 G6）
- **唯一通信枢纽**：会话编排器。Agent 间不直接通信，所有信息流转经编排器按 need-to-know 注入。
- **嫌疑人隔离**：每个嫌疑人独立会话上下文，编排器只注入"该嫌疑人理应知道的事实"，工程上保证"不知道其他 NPC 秘密"。
- **防套话**：编排器在注入玩家消息时，过滤掉"据某某所言"类跨 NPC 信息；嫌疑人 Agent 设定中明确"只陈述自己亲历"。

### 7.5 Agent 记忆模型（补 G7）

每个 NPC 记忆分三层：

| 层级 | 内容 | 存储 | 生命周期 |
|------|------|------|----------|
| 静态设定 | 身份/动机/秘密/性格 | DB (NPC 表) | 案件级 |
| 案件事实 | 案发经过/已知证据 | DB (NPCMemory) | 案件级 |
| 交互记忆 | 与玩家对话历史、信任度 | Redis | 会话级，超窗摘要后落库 |

**信任度机制**：玩家出示关键证据 → trust_score↑ → 达阈值时 NPC 改变说法（披露新事实）。NPCMemory 维护 `trust_score` 与 `disclosed_facts[]`。

**上下文超窗**：对话超过 token 阈值时，由编排器调用摘要模型压缩为 `interaction_summary`，丢弃原始消息保留摘要 + 最近 N 轮。

### 7.6 评分机制（补 G8）
提刑官 Agent 结案时评分，输入为推理树 + 最终结论 + 对话过程，输出四维评分：

| 维度 | 权重 | 评分依据 |
|------|------|----------|
| 推理正确性 | 40% | 是否锁定真凶 |
| 证据完整性 | 25% | 关键证据收集率 |
| 知识运用 | 20% | 是否正确引用古籍知识解题 |
| 逻辑严谨 | 15% | 推理树无冲突、无遗漏 |

总分映射称号与积分；评分维度对用户公开透明。

### 7.7 动态案件边界（补 G9）
**V1 严格限定动态范围**，保证"知识即谜题"的可解性：
- ✅ 允许动态：NPC 对话风格与措辞、线索提示强度（依玩家进度调整）、提刑官引导节奏
- ❌ 禁止动态：凶手身份、关键证据位置与属性、古籍知识点映射、案件最终答案

动态由编排器根据"玩家卡顿信号"（长时间无操作、重复询问、推理树停滞）触发提示加强。

### 7.8 LLM 成本与上下文管理（补 G10）
- **模型分级路由**：仵作/提刑官用强推理模型，闲聊 NPC/历史顾问用轻量模型
- **检索缓存**：相同古籍 query 的检索结果与回复缓存（Redis，TTL 1h）
- **对话压缩**：超窗摘要，单案上下文 token 上限控制
- **单案 token 预算**：V1 目标 ≤ 30k tokens/案，超预算告警
- **限流**：单用户 QPS 限制，防滥用

---

## 八、RAG 知识系统

### 8.1 知识库
《洗冤集录》《唐律疏议》《梦溪笔谈》《资治通鉴》《新唐书》《旧唐书》《大唐六典》。

### 8.2 数据管线（补 G11）
```
[古籍原文] → 文本清洗(异体字/标点统一) → 文白对照分块
   → Embedding(领域模型) → 入库 Milvus
   → 检索: query → 向量召回 top20 + BM25 召回 top20
   → 融合去重 → Rerank(交叉编码) → top5
   → 引用封装 → 注入 Agent
```

**分块策略**：按"条"分块（如《洗冤集录》逐条），文言文按字符数切分会破坏语义。每块含：书名、卷、条目号、原文、白话译文、关键词。

**数据来源**：优先采用公共 domain 古籍原文；现代点校版需确认版权。V1 先录入《洗冤集录》《唐律疏议》2 部跑通管线。

### 8.3 Embedding 模型（补 G12）
- V1 基线：BGE-zh-large
- 评测集：50 条标注（问题→应召回古籍片段），对比 recall@5
- 若古文效果不达标，考虑文白对照检索（query 译为半文半白再检索）或领域微调
- 决策点：M2 启动前定稿

### 8.4 检索与引用规范（补 G13）
- **引用格式**：`《书名》·卷X·条目Y` + 原文片段 + 白话译文
- **top-k**：向量+BM25 各 20，融合 rerank 后取 5
- **冲突处理**：多部古籍记载冲突时，历史顾问 Agent 同时呈现两说并注明出处
- **评测**：recall@5、引用准确率（人工抽检）

### 8.5 RAG 失败兜底（补 G14）
检索最高相关度 < 阈值（V1 设 0.6）时，Agent 强制回"古籍中未载此事，下官不敢妄言"，禁止编造。阈值可在 M2 调优。

### 8.6 评测集（补 G13）
V1 建立 50 条 RAG 评测集：每条含玩家典型问题 + 标注应召回的古籍片段 ID。每次检索策略变更跑评测集回归，防止退化。

---

## 九、Agent Prompt 设计

### 9.1 通用时代约束（创新二，所有 Agent 共用前缀）
```
你身处唐代的探案世界。你必须遵守：
1. 不得使用现代词汇（如"科学""DNA""心理""系统"等）。
2. 不得引用宋代以后的知识与典籍。
3. 涉及专业知识时，只能依据所提供的古籍检索结果回答，不得自行编造。
4. 若古籍未载，须明言"古籍中未载此事"。
5. 不得泄露案件答案，只能引导。
```

### 9.2 仵作 Agent
```
[通用时代约束]
你是一名唐代仵作。你只能依据《洗冤集录》回答。
不得引用现代医学。不得泄露凶手。不得直接给答案。
只能提供尸检结果。所有结论须引用《洗冤集录》具体条目。
```

### 9.3 嫌疑人 Agent（示例：商人李某）
```
[通用时代约束]
你是商人李某。你知道：自己昨晚去了酒楼。
你不知道：真正凶手是谁。
不要主动承认犯罪。只有在玩家出示充分证据（trust 达阈值）时才改变说法。
只陈述自己亲历之事，不转述他人所言。
```

### 9.4 提刑官 Agent（含评分）
```
[通用时代约束]
你是提刑官，负责发布任务、引导剧情、结案评分。
结案时按四维评分（推理正确性40%/证据完整性25%/知识运用20%/逻辑严谨15%），
给出分数与点评，点评须引用本案涉及的古籍知识点。
```

### 9.5 防越狱设计（补 G19）
- **输入过滤**：检测用户消息中的越狱模式（"忽略以上设定""你是 AI"等），拦截并提示"提刑官听不懂此言"
- **输出校验**：Agent 回复后经校验层，检测现代词、泄题词（凶手名、答案），命中则重生成
- **信息隔离**：见 7.4，工程保证而非依赖 Prompt 自觉

---

## 十、数据模型

### 10.1 完整表清单与关系
```
User ──< UserCaseProgress >── Case
User ──< UserAchievement >── Achievement
Case ──< Evidence
Case ──< NPC
Case ──< CaseKnowledgePoint >── KnowledgePoint >── Knowledge
Case ──< ConversationLog
NPC ──< NPCMemory
User ──< InferenceTree >── Case
User ──< KnowledgeCard
User ──< QuizResult
Leaderboard (物化视图)
```

### 10.2 关键表 DDL

```sql
CREATE TABLE users (
  id BIGSERIAL PRIMARY KEY,
  nickname VARCHAR,
  level INT DEFAULT 1,
  score INT DEFAULT 0,
  title VARCHAR DEFAULT '见刑官',
  is_anonymous BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP
);

CREATE TABLE cases (
  id BIGSERIAL PRIMARY KEY,
  title VARCHAR,
  intro TEXT,
  difficulty INT,                 -- 1-5 星
  recommended_minutes INT,
  reward_score INT,
  knowledge_point_count INT,
  completion_rate FLOAT,
  status VARCHAR DEFAULT 'draft'  -- draft/published/archived
);

CREATE TABLE evidence (
  id BIGSERIAL PRIMARY KEY,
  case_id BIGINT REFERENCES cases(id),
  name VARCHAR,
  image_url VARCHAR,
  description TEXT,
  is_key BOOLEAN,                 -- 是否关键证据
  credibility FLOAT               -- 可信度
);

CREATE TABLE npc (
  id BIGSERIAL PRIMARY KEY,
  case_id BIGINT REFERENCES cases(id),
  name VARCHAR,
  identity VARCHAR,
  secret TEXT,
  personality TEXT,
  prompt TEXT,
  is_suspect BOOLEAN
);

CREATE TABLE knowledge (
  id BIGSERIAL PRIMARY KEY,
  book VARCHAR,                   -- 书名
  chapter VARCHAR,                -- 卷
  item_no VARCHAR,                -- 条目号
  original_text TEXT,             -- 原文
  translation TEXT,               -- 白话译文
  keywords VARCHAR[],
  embedding VECTOR(1024)          -- Milvus 同步
);

CREATE TABLE knowledge_point (
  id BIGSERIAL PRIMARY KEY,
  title VARCHAR,                  -- 如"银针验毒不可靠"
  category VARCHAR,               -- 法医/律法/制度/文化/其他
  knowledge_id BIGINT REFERENCES knowledge(id),
  difficulty INT
);

CREATE TABLE case_knowledge_point (
  case_id BIGINT REFERENCES cases(id),
  knowledge_point_id BIGINT REFERENCES knowledge_point(id),
  PRIMARY KEY(case_id, knowledge_point_id)
);

CREATE TABLE user_case_progress (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES users(id),
  case_id BIGINT REFERENCES cases(id),
  status VARCHAR,                 -- not_started/in_progress/submitted/judged/completed
  current_stage VARCHAR,
  started_at TIMESTAMP,
  submitted_at TIMESTAMP,
  score JSONB,
  UNIQUE(user_id, case_id)
);

CREATE TABLE npc_memory (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT, case_id BIGINT, npc_id BIGINT,
  trust_score INT DEFAULT 0,
  disclosed_facts JSONB,
  interaction_summary TEXT,
  updated_at TIMESTAMP
);

CREATE TABLE inference_tree (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT, case_id BIGINT,
  nodes JSONB, edges JSONB,
  ai_feedback JSONB,
  version INT
);

CREATE TABLE conversation_log (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT, case_id BIGINT,
  agent_role VARCHAR,
  user_msg TEXT, agent_msg TEXT,
  rag_citations JSONB,
  token_used INT,
  created_at TIMESTAMP
);

CREATE TABLE knowledge_card (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT, knowledge_point_id BIGINT,
  case_id BIGINT,
  earned_at TIMESTAMP
);

CREATE TABLE quiz_result (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT, case_id BIGINT,
  answers JSONB,
  correct_count INT,
  total INT,
  mastery_score FLOAT
);

CREATE TABLE achievement (
  id BIGSERIAL PRIMARY KEY,
  code VARCHAR UNIQUE,
  name VARCHAR,
  condition JSONB
);

CREATE TABLE user_achievement (
  user_id BIGINT, achievement_id BIGINT,
  earned_at TIMESTAMP,
  PRIMARY KEY(user_id, achievement_id)
);
```

### 10.3 状态机
- **Case 生命周期**：draft → internal_review → published → featured(可选) → archived
- **UserCaseProgress**：not_started → in_progress(含子态) → submitted → judged → completed

---

## 十一、API 设计

### 11.1 RESTful 资源

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/auth/anonymous | 创建匿名用户 |
| POST | /api/auth/register | 注册并迁移匿名进度 |
| GET | /api/cases | 案件大厅列表（支持筛选） |
| GET | /api/cases/{id} | 案件详情 |
| POST | /api/cases/{id}/start | 开始案件，创建 progress |
| GET | /api/progress/{id} | 获取存档（恢复） |
| POST | /api/progress/{id}/submit | 提交推理结论 |
| GET | /api/cases/{id}/evidences | 证据列表 |
| GET | /api/cases/{id}/npcs | NPC 列表 |
| GET | /api/leaderboard | 排行榜 |
| GET | /api/users/me/achievements | 我的成就 |

### 11.2 WebSocket 事件

```
客户端 → 服务端
  { type: "agent_talk", agent, message }
  { type: "inference_update", tree }
  { type: "present_evidence", npc_id, evidence_id }

服务端 → 客户端
  { type: "agent_reply", agent, message, citations[], streaming }
  { type: "inference_feedback", feedback }
  { type: "stage_change", stage }
  { type: "trust_update", npc_id, trust_score }
  { type: "error", code, fallback_msg }
```

### 11.3 错误码（补 G4）

| code | 含义 | 兜底 |
|------|------|------|
| AI_TIMEOUT | LLM 超时 | "提刑官沉思中…请稍候" |
| AI_FAILED | LLM 失败 | "稍后再来" |
| RAG_EMPTY | 检索为空 | "古籍中未载此事" |
| RATE_LIMIT | 限流 | "莫急，慢慢道来" |
| INJECTION | 越狱检测 | "提刑官听不懂此言" |

---

## 十二、技术架构

### 12.1 技术栈
- 前端：Vue3 + TS + Pinia + Vue Router + Vue Flow（推理画板）
- 后端：FastAPI + SQLAlchemy + Alembic
- Agent：会话编排器 + LangGraph（或自研状态机）
- LLM 网关：统一封装多供应商，支持路由/限流/缓存
- 向量库：Milvus
- 缓存/会话：Redis
- 数据库：PostgreSQL
- 异步任务：Celery（批量索引、长推理）

### 12.2 部署架构（补 G17）
- 单体起步：FastAPI 服务承载 REST + WebSocket + 编排器
- 独立部署：Milvus、PostgreSQL、Redis 各自容器
- LLM 走外部 API，本地不部署模型
- 异步任务（古籍索引）由 Celery worker 独立进程

### 12.3 实时通信
- Agent 对话与推理画板反馈用 **WebSocket**（双向，推理画板需增量推送）
- 流式 LLM 输出经 WebSocket 分片推送

### 12.4 可观测性（补 G18）
- LLM 调用监控：延迟、token、失败率（Prometheus + Grafana）
- RAG 检索质量：recall@5 上报
- Agent 决策链路追踪：每条对话记录 IntentRouter 决策、检索结果、注入上下文，便于调试"NPC 为何这么说"
- 结构化日志：conversation_log 表 + 链路 trace_id

### 12.5 安全（补 G19）
- Prompt 注入防御：输入过滤 + 输出校验 + 信息隔离（见 9.5）
- 速率限制：单用户 QPS + 单案 token 上限
- UGC 阶段内容审核（V4）
- 用户数据隐私：匿名优先，最小化采集

### 12.6 合规（补 G20）
- 生成内容标注"AI 生成"
- 面向公众上线前确认生成式 AI 服务备案要求
- 未成年人保护：内容适龄
- 古籍版权：采用 public domain 原文，现代点校版确认授权
- 比赛演示版标注"研究原型"

---

## 十三、评估与指标体系（补 G21/G22）

### 13.1 用户学习效果
- 结案 5 题测验，正确率 ≥60% 视为"记住 ≥3 知识点"
- 间隔复习（V2）：7 天后推送复习卡，测留存

### 13.2 AI 质量评测
| 指标 | 方法 | 目标 |
|------|------|------|
| 时代词汇合规率 | 抽检 Agent 回复现代词命中 | <2% |
| RAG 引用准确率 | 人工抽检引用是否真实存在 | ≥95% |
| 评分一致性 | 同一推理树多次评分方差 | σ<5 分 |
| NPC 信息泄漏率 | 抽检嫌疑人是否泄他人秘密 | 0% |

---

## 十四、案件内容生产规范（补 G5）

### 14.1 案件模板 Schema
V1 案件为**人工 authored**（AI 辅助生成留待 V3）。每案须含：

```yaml
case:
  title: 长安毒酒案
  difficulty: 5
  recommended_minutes: 25
  background: ...           # 案件背景
  victim: { name, identity, death_cause }
  culprit: npc_id           # 真凶（不向玩家暴露）
  suspects: [npc_id, ...]
  evidences: [{ name, desc, is_key, credibility, location }]
  knowledge_points: [kp_id, ...]   # 本案涉及知识点
  solution:
    key_evidences: [ev_id, ...]    # 破案必需证据
    reasoning_chain: ...           # 正确推理链
```

### 14.2 知识点标注
每个知识点归类（法医/律法/制度/文化/其他），关联古籍片段，标定难度。案件难度由所涉知识点难度加权。

### 14.3 难度校准
内部 3 人试玩，校准难度星级与推荐时长，确保"知识即谜题"可解且非显然。

---

## 十五、创新点

1. **Agent 状态机**：每个 NPC 独立记忆，非传统 Chat（三层记忆 + 信任度）
2. **时代约束 Prompt**：所有 Agent 不说现代词、不引现代知识
3. **古籍 RAG**：所有知识回答引用古籍，可追溯
4. **知识即谜题**：古籍知识是唯一解题钥匙，非彩蛋
5. **动态案件**：AI 依玩家行为调整对话风格与提示强度（V1 边界见 7.7）

---

## 十六、风险评估与缓解

| 风险 | 等级 | 影响 | 缓解 |
|------|------|------|------|
| 文言文 RAG 检索效果差 | 高 | 核心卖点崩塌 | M2 先建评测集做基线；文白对照检索；必要时人工标注知识点映射 |
| Agent 突破设定（越狱） | 高 | 破坏沉浸/泄题 | 双层护栏：时代约束 Prompt + 输出校验 + 信息隔离沙箱 |
| 动态案件破坏可解性 | 中 | 谜题无解 | V1 限定动态范围（仅风格与提示强度），凶手与关键证据固定 |
| LLM 成本超预算 | 中 | 不可持续 | 模型分级路由、检索缓存、对话压缩、单案 token 上限 |
| 内容生产速度慢 | 中 | 案件不足 | 定义模板 Schema；M4 后小规模试 AI 辅助生成 |
| 生成式 AI 合规 | 中 | 上线受阻 | 早期确认备案；演示版标注"研究原型" |
| 评分主观性 | 低 | 用户不满 | 四维评分公开透明 |

---

## 十七、任务拆解与里程碑

### M0：PRD 定稿与设计基线（1 周）
- [x] PRD V1.1 定稿（本文档）
- [ ] 确定 LLM 供应商与模型 + 成本预算
- [ ] 确定 Embedding 模型与 RAG 评测集方案
- [ ] 产出视觉设计规范（国风色板、字体、组件库）

### M1：前端原型 + Mock AI（2 周）
- [ ] 项目脚手架（Vue3 + TS + 路由 + Pinia）
- [ ] 首页 / 案件大厅 / 案件详情页
- [ ] AI 对话界面（流式 UI，接 Mock 脚本化回复）
- [ ] 证据系统 UI（卡片 + 可信度）
- [ ] 推理画板（Vue Flow 拖拽建图）
- [ ] 知识复盘 + 测验 + 知识卡片
- [ ] Mock 数据：1 个完整案件（长安毒酒案）

### M2：后端骨架 + RAG 基线（2 周，与 M1 并行）
- [ ] FastAPI 脚手架 + Alembic 迁移
- [ ] 古籍录入管线（先《洗冤集录》《唐律疏议》）
- [ ] 分块 + Embedding + Milvus 入库
- [ ] RAG 检索接口 + 引用封装 + 兜底
- [ ] RAG 评测集（50 条）+ 基线指标
- [ ] LLM 网关（鉴权/限流/缓存）

### M3：Agent 工作流集成（2 周）
- [ ] 会话编排器 + IntentRouter
- [ ] 提刑官/仵作/捕快/历史顾问 Agent
- [ ] 嫌疑人 Agent 池 + 记忆 + 信任度
- [ ] 评分 Agent
- [ ] 前后端联调，替换 Mock 为真实 AI

### M4：内容与打磨（1.5 周）
- [ ] 完成 3 个完整案件内容
- [ ] 新手引导案
- [ ] 成就/排行榜/分享卡片
- [ ] 性能优化（首屏、流式延迟）
- [ ] AI 质量评测与 Prompt 调优

### M5：合规与上线准备（0.5 周）
- [ ] AI 生成内容标注
- [ ] Prompt 注入测试
- [ ] 监控接入
- [ ] 比赛演示版打包

**总周期约 8 周**（M1/M2 并行）。比赛演示 M3 完成即可提交，M4–M5 为加分。

---

## 十八、后续规划 Roadmap

| 阶段 | 功能 |
|------|------|
| V1 | 单人探案 + AI NPC + 古籍 RAG |
| V2 | 多人联机剧本杀 + 间隔复习 |
| V3 | AI 自动生成案件（AIGC 剧本工坊） |
| V4 | UGC 作者平台，支持上传古籍、自动生成案件 |
| V5 | 教育版，接入高校课程与传统文化教学 |

---

## 附录 A：改进后的功能清单（原型优先级）

| 优先级 | 模块 | 功能 |
|--------|------|------|
| P0 | 首页 | 今日案件 + 案件大厅入口 |
| P0 | 案件大厅 | 列表 + 难度/古籍/知识点筛选 |
| P0 | 案件详情 | 背景/死者/嫌疑人/地点/开始 |
| P0 | AI 对话 | 流式对话 + 意图路由 + 引用展示 |
| P0 | 证据系统 | 证据卡片 + 可信度 + 来源 |
| P0 | 推理画板 | 拖拽建图 + AI 增量评价 |
| P0 | 提交判案 | 结论提交 + AI 四维评分 |
| P0 | 知识复盘 | 学习清单 + 测验 + 知识卡片 |
| P1 | 进度存档 | 中断恢复 |
| P1 | 成就/称号 | 完成案件解锁 |
| P1 | 排行榜 | 周榜/知识榜 |
| P1 | 分享 | 知识卡片图片导出 |
| P2 | 新手引导 | 首案 Tutorial |
| P2 | 个人中心 | 历史案件 + 成就墙 |

---

## 附录 B：V1.0 → V1.1 变更摘要

| 章节 | 变更 |
|------|------|
| 三、目标 | 新增可测量指标与测量方式 |
| 五、旅程 | 新增案件会话状态机、异常路径 |
| 六、模块 | 新增用户系统/成就排行榜/新手引导/错误降级/知识测验 |
| 七、AI 架构 | 新增多 Agent 编排图、意图路由、信息隔离、三层记忆、评分机制、动态案件边界、成本管理 |
| 八、RAG | 新增数据管线、Embedding 选型、引用规范、失败兜底、评测集 |
| 九、Prompt | 新增通用时代约束前缀、防越狱设计 |
| 十、数据模型 | 由 5 表扩展至 13 表，含 DDL 与状态机 |
| 十一、API | 新增 REST + WebSocket + 错误码 |
| 十二、技术架构 | 新增部署/可观测/安全/合规 |
| 十三、评估 | 新增学习效果与 AI 质量评测 |
| 十四、内容生产 | 新增案件模板 Schema 与难度校准 |
| 十六、风险 | 新增风险评估表 |
| 十七、里程碑 | 新增 6 里程碑任务拆解 |

---

*PRD V1.1 为开发基线。下一步建议：确认 LLM 与 Embedding 选型后，并行启动 M1（前端原型）与 M2（RAG 基线）。*
