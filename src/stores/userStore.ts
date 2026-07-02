import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { UserProfile } from '@/types'

export const useUserStore = defineStore('user', () => {
  const profile = ref<UserProfile>({
    id: 'anon-1',
    nickname: '提刑官',
    title: '见刑官',
    level: 1,
    score: 0,
    isAnonymous: true,
  })

  function addScore(n: number) {
    profile.value.score += n
    if (profile.value.score >= 500) {
      profile.value.level = 3
      profile.value.title = '明察秋毫'
    } else if (profile.value.score >= 200) {
      profile.value.level = 2
      profile.value.title = '见刑官'
    }
  }

  function setTitle(title: string) {
    profile.value.title = title
  }

  return { profile, addScore, setTitle }
})
