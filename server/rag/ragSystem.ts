import type { KnowledgeEntry, RagQuery, RagResult } from '../types'

const STOP_WORDS = ['的', '了', '是', '在', '我', '有', '和', '就', '不', '人', '都', '一', '一个', '上', '也', '很', '到', '说', '要', '去', '你', '会', '着', '没有', '看', '好', '自己', '这', '那', '此', '其', '之', '乎', '者', '也']

export class RagSystem {
  private knowledgeEntries: KnowledgeEntry[]
  private invertedIndex: Map<string, string[]>
  private bookIndex: Map<string, KnowledgeEntry[]>

  constructor(entries: KnowledgeEntry[]) {
    this.knowledgeEntries = entries
    this.invertedIndex = this.buildInvertedIndex()
    this.bookIndex = this.buildBookIndex()
  }

  private buildInvertedIndex(): Map<string, string[]> {
    const index = new Map<string, string[]>()

    for (const entry of this.knowledgeEntries) {
      const terms = this.tokenize(entry.content + ' ' + entry.originalText + ' ' + entry.keywords.join(' '))
      for (const term of terms) {
        if (!index.has(term)) {
          index.set(term, [])
        }
        if (!index.get(term)!.includes(entry.id)) {
          index.get(term)!.push(entry.id)
        }
      }
    }

    return index
  }

  private buildBookIndex(): Map<string, KnowledgeEntry[]> {
    const index = new Map<string, KnowledgeEntry[]>()

    for (const entry of this.knowledgeEntries) {
      if (!index.has(entry.book)) {
        index.set(entry.book, [])
      }
      index.get(entry.book)!.push(entry)
    }

    return index
  }

  private tokenize(text: string): string[] {
    const cleanText = text.replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g, ' ').toLowerCase()
    const tokens = cleanText.split(/\s+/).filter(t => t.length >= 2 && !STOP_WORDS.includes(t))
    const uniqueTokens: string[] = []
    for (const token of tokens) {
      if (uniqueTokens.indexOf(token) === -1) {
        uniqueTokens.push(token)
      }
    }
    return uniqueTokens
  }

  async query(query: string, knowledgeBase?: string): Promise<RagResult[]> {
    const rewrittenQuery = this.rewriteQuery(query)
    const candidates = this.retrieve(rewrittenQuery, knowledgeBase)
    const reranked = this.rerank(rewrittenQuery, candidates)
    return reranked.slice(0, 5)
  }

  private rewriteQuery(query: string): RagQuery {
    const original = query
    const keywords = this.tokenize(query)

    const expansions: Record<string, string[]> = {
      '毒': ['毒药', '毒杀', '下毒', '毒酒', '毒物'],
      '尸': ['尸体', '尸检', '尸斑', '尸僵', '验尸'],
      '死': ['死亡', '死因', '死亡时间', '猝死'],
      '伤': ['伤口', '伤痕', '伤害', '刺伤', '砍伤'],
      '缢': ['吊死', '自缢', '绞死'],
      '溺': ['淹死', '溺水', '投水'],
      '火': ['烧死', '焚尸', '火灾'],
      '银': ['银针', '银钗', '验毒'],
      '律': ['律法', '法律', '量刑', '定罪'],
      '刑': ['刑罚', '徒刑', '死刑', '流放'],
      '官': ['官职', '官员', '官制'],
    }

    const expandedKeywords: string[] = [...keywords]
    for (const keyword of keywords) {
      if (expansions[keyword]) {
        expandedKeywords.push(...expansions[keyword])
      }
    }

    return {
      original,
      rewritten: expandedKeywords.join(' '),
      keywords: expandedKeywords,
    }
  }

  private retrieve(query: RagQuery, knowledgeBase?: string): KnowledgeEntry[] {
    let candidates: KnowledgeEntry[] = []
    const matchedIds = new Set<string>()

    if (knowledgeBase && knowledgeBase !== 'all') {
      candidates = this.bookIndex.get(knowledgeBase) || []
    } else {
      candidates = [...this.knowledgeEntries]
    }

    for (const keyword of query.keywords) {
      const entryIds = this.invertedIndex.get(keyword) || []
      for (const id of entryIds) {
        matchedIds.add(id)
      }
    }

    if (matchedIds.size > 0) {
      candidates = candidates.filter(e => matchedIds.has(e.id))
    }

    return candidates
  }

  private rerank(query: RagQuery, candidates: KnowledgeEntry[]): RagResult[] {
    if (candidates.length === 0) return []

    const results: RagResult[] = []

    for (const entry of candidates) {
      let score = 0

      const content = (entry.content + ' ' + entry.originalText).toLowerCase()

      for (const keyword of query.keywords) {
        const regex = new RegExp(keyword, 'gi')
        const matches = content.match(regex)
        score += (matches?.length || 0) * 2
      }

      for (const keyword of query.keywords) {
        if (entry.keywords.some(k => k.includes(keyword) || keyword.includes(k))) {
          score += 5
        }
      }

      if (entry.book === '洗冤集录') score += 3
      if (entry.book === '唐律疏议') score += 3

      const recencyBonus = Math.max(0, 10 - entry.id.split('-').pop()!.charCodeAt(0) / 10)
      score += recencyBonus

      const context = this.buildContext(entry, query)

      results.push({
        entry,
        score,
        context,
      })
    }

    return results.sort((a, b) => b.score - a.score)
  }

  private buildContext(entry: KnowledgeEntry, query: RagQuery): string {
    let context = `【出处】${entry.book}·${entry.chapter}·${entry.section}\n`
    context += `【原文】${entry.originalText}\n`
    context += `【释义】${entry.translation}\n`
    context += `【关键词】${entry.keywords.join('、')}`
    return context
  }

  getEntryById(id: string): KnowledgeEntry | undefined {
    return this.knowledgeEntries.find(e => e.id === id)
  }

  getEntriesByBook(book: string): KnowledgeEntry[] {
    return this.bookIndex.get(book) || []
  }

  searchByKeyword(keyword: string): KnowledgeEntry[] {
    const entryIds = this.invertedIndex.get(keyword) || []
    return this.knowledgeEntries.filter(e => entryIds.includes(e.id))
  }
}
