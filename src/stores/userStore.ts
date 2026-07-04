import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { UserProfile, Achievement, LeaderboardEntry } from '@/types'

const STORAGE_KEY = 'tang-detectives-user'
const LEADERBOARD_KEY = 'tang-detectives-leaderboard'

const ALL_ACHIEVEMENTS: Achievement[] = [
  { id: 'first_case', title: '初出茅庐', description: '完成第一个案件', icon: '🏮', unlocked: false },
  { id: 'perfect_solve', title: '明镜高悬', description: '完美破解一个案件', icon: '🔍', unlocked: false },
  { id: 'knowledge_master', title: '博古通今', description: '掌握10个古籍知识点', icon: '📜', unlocked: false },
  { id: 'speed_demon', title: '神速破案', description: '30分钟内完成案件', icon: '⚡', unlocked: false },
  { id: 'silver_needle', title: '银针辨毒', description: '运用银针验毒知识', icon: '🪡', unlocked: false },
]

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : fallback
  }
  catch {
    return fallback
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  }
  catch {
    console.warn('Failed to save to localStorage')
  }
}

export const useUserStore = defineStore('user', () => {
  const profile = ref<UserProfile>(loadFromStorage(STORAGE_KEY, {
    id: 'anon-1',
    nickname: '提刑官',
    title: '见刑官',
    level: 1,
    score: 0,
    isAnonymous: true,
    completedCases: [],
    achievements: [],
    totalKnowledgePoints: 0,
  }))

  const leaderboard = ref<LeaderboardEntry[]>(loadFromStorage(LEADERBOARD_KEY, [
    { rank: 1, userId: 'npc-1', nickname: '狄仁杰', title: '神探', score: 2500, completedCases: 15 },
    { rank: 2, userId: 'npc-2', nickname: '宋慈', title: '法医学鼻祖', score: 2200, completedCases: 12 },
    { rank: 3, userId: 'npc-3', nickname: '包拯', title: '包青天', score: 2000, completedCases: 10 },
    { rank: 4, userId: 'npc-4', nickname: '裴度', title: '刑部尚书', score: 1800, completedCases: 9 },
    { rank: 5, userId: 'npc-5', nickname: '张巡', title: '捕头', score: 1500, completedCases: 8 },
  ]))

  const unlockedAchievements = computed(() => profile.value.achievements.filter(a => a.unlocked))

  function saveProfile() {
    saveToStorage(STORAGE_KEY, profile.value)
  }

  function saveLeaderboard() {
    saveToStorage(LEADERBOARD_KEY, leaderboard.value)
  }

  function addScore(n: number) {
    profile.value.score += n
    updateLevel()
    saveProfile()
  }

  function updateLevel() {
    const s = profile.value.score
    if (s >= 1500) {
      profile.value.level = 5
      profile.value.title = '神探'
    }
    else if (s >= 1000) {
      profile.value.level = 4
      profile.value.title = '通判'
    }
    else if (s >= 500) {
      profile.value.level = 3
      profile.value.title = '明察秋毫'
    }
    else if (s >= 200) {
      profile.value.level = 2
      profile.value.title = '见刑官'
    }
    else {
      profile.value.level = 1
      profile.value.title = '见习提刑官'
    }
  }

  function setTitle(title: string) {
    profile.value.title = title
    saveProfile()
  }

  function completeCase(caseId: string, score: number, isPerfect: boolean, knowledgePointsEarned: number) {
    if (!profile.value.completedCases.includes(caseId)) {
      profile.value.completedCases.push(caseId)
    }
    profile.value.totalKnowledgePoints += knowledgePointsEarned
    addScore(score)

    checkAchievement('first_case', profile.value.completedCases.length >= 1)
    checkAchievement('perfect_solve', isPerfect)
    checkAchievement('knowledge_master', profile.value.totalKnowledgePoints >= 10)
    checkAchievement('speed_demon', score > 100)

    updateLeaderboard()
    saveProfile()
  }

  function checkAchievement(id: string, condition: boolean) {
    if (!condition) return

    const existing = profile.value.achievements.find(a => a.id === id)
    if (existing) {
      if (!existing.unlocked) {
        existing.unlocked = true
        existing.unlockedAt = Date.now()
      }
    }
    else {
      const achievement = ALL_ACHIEVEMENTS.find(a => a.id === id)
      if (achievement) {
        profile.value.achievements.push({ ...achievement, unlocked: true, unlockedAt: Date.now() })
      }
    }
  }

  function unlockAchievement(id: string) {
    checkAchievement(id, true)
    saveProfile()
  }

  function updateLeaderboard() {
    const existing = leaderboard.value.find(e => e.userId === profile.value.id)
    if (existing) {
      existing.score = profile.value.score
      existing.completedCases = profile.value.completedCases.length
      existing.title = profile.value.title
    }
    else {
      leaderboard.value.push({
        rank: 0,
        userId: profile.value.id,
        nickname: profile.value.nickname,
        title: profile.value.title,
        score: profile.value.score,
        completedCases: profile.value.completedCases.length,
      })
    }

    leaderboard.value.sort((a, b) => b.score - a.score)
    leaderboard.value.forEach((e, i) => { e.rank = i + 1 })
    leaderboard.value = leaderboard.value.slice(0, 20)

    saveLeaderboard()
  }

  function getRank(): number {
    const entry = leaderboard.value.find(e => e.userId === profile.value.id)
    return entry?.rank ?? leaderboard.value.length + 1
  }

  function setNickname(nickname: string) {
    profile.value.nickname = nickname
    profile.value.isAnonymous = false
    saveProfile()
  }

  return {
    profile,
    leaderboard,
    unlockedAchievements,
    addScore,
    setTitle,
    completeCase,
    unlockAchievement,
    getRank,
    setNickname,
  }
})
