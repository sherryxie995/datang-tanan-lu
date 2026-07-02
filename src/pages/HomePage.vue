<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useCaseStore } from '@/stores/caseStore'
import { useUserStore } from '@/stores/userStore'
import DifficultyStars from '@/components/DifficultyStars.vue'
import { BookOpen, Trophy, Flame, ChevronRight, Scroll } from 'lucide-vue-next'

const cs = useCaseStore()
const user = useUserStore()

const todayCase = cs.cases.find((c) => c.status === 'published')!
const leaderboard = [
  { rank: 1, name: '狄公怀英', score: 2840, title: '洗冤录传人' },
  { rank: 2, name: '苏判官', score: 2110, title: '明察秋毫' },
  { rank: 3, name: '裴少卿', score: 1860, title: '明察秋毫' },
]
</script>

<template>
  <div class="min-h-screen pb-20">
    <!-- 今日案件卷首 -->
    <section class="relative overflow-hidden">
      <!-- 背景水墨晕染 -->
      <div class="absolute inset-0 bg-ink-wash opacity-60"></div>
      <div
        class="absolute top-0 left-1/2 -translate-x-1/2 w-[120%] h-[600px] opacity-20"
        style="
          background: radial-gradient(ellipse, rgba(157, 41, 51, 0.4), transparent 60%);
        "
      ></div>

      <div class="relative max-w-7xl mx-auto px-6 pt-20 pb-16">
        <div class="grid lg:grid-cols-12 gap-12 items-center">
          <!-- 左：标题 -->
          <div class="lg:col-span-5 space-y-8 animate-fade-up">
            <div class="flex items-center gap-3">
              <Flame :size="20" class="text-cinnabar-400" />
              <span class="scroll-tag px-3 py-1 text-xs">今日案件</span>
            </div>
            <h1
              class="font-kai text-7xl text-paper-100 text-glow-cinnabar leading-tight"
            >
              {{ todayCase.title }}
            </h1>
            <div class="flex items-center gap-4 font-serif">
              <DifficultyStars :difficulty="todayCase.difficulty" />
              <span class="text-gold-400/70">·</span>
              <span class="text-paper-200">预计 {{ todayCase.recommendedMinutes }} 分钟</span>
            </div>
            <p class="font-serif text-paper-200/80 leading-loose text-lg max-w-md">
              {{ todayCase.intro }}
            </p>
            <div class="flex gap-4 pt-4">
              <RouterLink :to="`/cases/${todayCase.id}`" class="btn-cinnabar px-8 py-3 rounded-sm">
                开始调查
              </RouterLink>
              <RouterLink to="/cases" class="btn-ghost px-8 py-3 rounded-sm">
                案件大厅
              </RouterLink>
            </div>
          </div>

          <!-- 右：卷轴卡片 -->
          <div class="lg:col-span-7 animate-scroll-unfurl">
            <RouterLink :to="`/cases/${todayCase.id}`" class="block group">
              <div
                class="paper-panel classic-border p-10 relative overflow-hidden transition-all duration-500 group-hover:shadow-scroll"
              >
                <!-- 卷轴上下轴 -->
                <div
                  class="absolute top-0 left-0 right-0 h-3 bg-gradient-to-r from-gold-600 via-gold-400 to-gold-600"
                ></div>
                <div
                  class="absolute bottom-0 left-0 right-0 h-3 bg-gradient-to-r from-gold-600 via-gold-400 to-gold-600"
                ></div>

                <div class="text-center space-y-6 py-8">
                  <div class="flex justify-center">
                    <span class="seal h-14 w-14 font-kai text-lg">案</span>
                  </div>
                  <h2 class="font-kai text-5xl text-ink-900">{{ todayCase.title }}</h2>
                  <div class="fret-divider my-6"></div>
                  <p class="font-serif text-ink-700 leading-loose text-left indent-8">
                    {{ todayCase.background }}
                  </p>
                  <div class="flex flex-wrap justify-center gap-3 pt-4">
                    <span
                      v-for="book in todayCase.books"
                      :key="book"
                      class="scroll-tag px-4 py-1 text-sm"
                    >
                      <BookOpen :size="14" class="inline mr-1" />
                      {{ book }}
                    </span>
                  </div>
                  <div class="flex items-center justify-center gap-2 text-cinnabar-500 font-song pt-4">
                    <span>开始调查</span>
                    <ChevronRight :size="18" class="group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            </RouterLink>
          </div>
        </div>
      </div>
    </section>

    <!-- 名帖 + 排行榜 -->
    <section class="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-8">
      <!-- 提刑官名帖 -->
      <div class="ink-panel p-8 animate-fade-up" style="animation-delay: 0.2s">
        <div class="flex items-center justify-between mb-6">
          <h3 class="font-song text-2xl text-gold-300">提刑官名帖</h3>
          <Scroll :size="20" class="text-gold-400/60" />
        </div>
        <div class="flex items-center gap-6">
          <div class="seal h-20 w-20 font-kai text-2xl">{{ user.profile.title[0] }}</div>
          <div class="flex-1 space-y-3">
            <div>
              <div class="font-kai text-3xl text-paper-100">{{ user.profile.nickname }}</div>
              <div class="font-serif text-cinnabar-400">{{ user.profile.title }}</div>
            </div>
            <div>
              <div class="flex justify-between font-serif text-xs text-paper-200/60 mb-1">
                <span>等级 {{ user.profile.level }}</span>
                <span>{{ user.profile.score }} / 200 积分</span>
              </div>
              <div class="h-2 bg-ink-700 rounded-full overflow-hidden">
                <div
                  class="h-full bg-gradient-to-r from-cinnabar-600 to-gold-400 rounded-full transition-all"
                  :style="{ width: Math.min(100, (user.profile.score / 200) * 100) + '%' }"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 排行榜 -->
      <div class="ink-panel p-8 animate-fade-up" style="animation-delay: 0.3s">
        <div class="flex items-center justify-between mb-6">
          <h3 class="font-song text-2xl text-gold-300">江湖榜单</h3>
          <Trophy :size="20" class="text-gold-400/60" />
        </div>
        <div class="space-y-4">
          <div
            v-for="p in leaderboard"
            :key="p.rank"
            class="flex items-center gap-4 py-2 border-b border-gold-400/10 last:border-0"
          >
            <span
              class="font-kai text-2xl w-10 text-center"
              :class="{
                'text-cinnabar-400': p.rank === 1,
                'text-gold-400': p.rank === 2,
                'text-bronze-400': p.rank === 3,
              }"
            >
              {{ p.rank }}
            </span>
            <div class="flex-1">
              <div class="font-song text-paper-100">{{ p.name }}</div>
              <div class="font-serif text-xs text-cinnabar-400">{{ p.title }}</div>
            </div>
            <div class="font-serif text-gold-300">{{ p.score }} 积分</div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
