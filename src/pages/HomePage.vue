<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useCaseStore } from '@/stores/caseStore'
import { useUserStore } from '@/stores/userStore'
import DifficultyStars from '@/components/DifficultyStars.vue'
import { BookOpen, Trophy, Flame, ChevronRight, Scroll, Award, Star, Target, Clock, Users } from 'lucide-vue-next'

const cs = useCaseStore()
const user = useUserStore()

const todayCase = cs.cases.find((c) => c.status === 'published')!
</script>

<template>
  <div class="min-h-screen pb-20">
    <!-- 今日案件卷首 -->
    <section class="relative overflow-hidden">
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
            <div class="flex items-center gap-4 font-serif flex-wrap">
              <DifficultyStars :difficulty="todayCase.difficulty" />
              <span class="text-gold-400/70">·</span>
              <span class="text-paper-200">预计 {{ todayCase.recommendedMinutes }} 分钟</span>
              <span class="text-gold-400/70">·</span>
              <span class="text-paper-200">{{ todayCase.knowledgePointCount }} 个知识点</span>
              <span class="text-gold-400/70">·</span>
              <span class="text-cinnabar-400">通关率 {{ Math.round(todayCase.completionRate * 100) }}%</span>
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
                <span>{{ user.profile.score }} 积分</span>
              </div>
              <div class="h-2 bg-ink-700 rounded-full overflow-hidden">
                <div
                  class="h-full bg-gradient-to-r from-cinnabar-600 to-gold-400 rounded-full transition-all"
                  :style="{ width: Math.min(100, (user.profile.score / 200) * 100) + '%' }"
                ></div>
              </div>
            </div>
            <div class="flex items-center gap-4 text-xs text-paper-200/50 font-serif">
              <span class="flex items-center gap-1">
                <Target :size="14" />
                {{ user.profile.completedCases.length }} 已破案件
              </span>
              <span class="flex items-center gap-1">
                <Star :size="14" />
                {{ user.profile.totalKnowledgePoints }} 知识点
              </span>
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
            v-for="p in user.leaderboard.slice(0, 5)"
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
              <div class="font-song text-paper-100">{{ p.nickname }}</div>
              <div class="font-serif text-xs text-cinnabar-400">{{ p.title }}</div>
            </div>
            <div class="font-serif text-gold-300">{{ p.score }} 积分</div>
          </div>
        </div>
      </div>
    </section>

    <!-- 成就墙 -->
    <section class="max-w-7xl mx-auto px-6 mt-8">
      <div class="ink-panel p-8 animate-fade-up" style="animation-delay: 0.4s">
        <div class="flex items-center justify-between mb-6">
          <h3 class="font-song text-2xl text-gold-300">成就墙</h3>
          <Award :size="20" class="text-gold-400/60" />
        </div>
        <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div
            v-for="achievement in [
              { id: 'first_case', title: '初出茅庐', description: '完成第一个案件', icon: '🏮', unlocked: user.profile.achievements.find(a => a.id === 'first_case')?.unlocked },
              { id: 'perfect_solve', title: '明镜高悬', description: '完美破解案件', icon: '🔍', unlocked: user.profile.achievements.find(a => a.id === 'perfect_solve')?.unlocked },
              { id: 'knowledge_master', title: '博古通今', description: '掌握10个知识点', icon: '📜', unlocked: user.profile.achievements.find(a => a.id === 'knowledge_master')?.unlocked },
              { id: 'speed_demon', title: '神速破案', description: '30分钟内破案', icon: '⚡', unlocked: user.profile.achievements.find(a => a.id === 'speed_demon')?.unlocked },
              { id: 'silver_needle', title: '银针辨毒', description: '运用银针验毒', icon: '🪡', unlocked: user.profile.achievements.find(a => a.id === 'silver_needle')?.unlocked },
            ]"
            :key="achievement.id"
            class="relative group"
          >
            <div
              class="aspect-square rounded-lg flex flex-col items-center justify-center gap-2 transition-all duration-300"
              :class="achievement.unlocked
                ? 'bg-gradient-to-br from-gold-400/20 to-cinnabar-500/10 border border-gold-400/40 hover:scale-105'
                : 'bg-ink-800/50 border border-ink-600/30 opacity-50'"
            >
              <span class="text-3xl">{{ achievement.icon }}</span>
              <span
                class="font-song text-sm"
                :class="achievement.unlocked ? 'text-paper-100' : 'text-paper-200/30'"
              >
                {{ achievement.title }}
              </span>
            </div>
            <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-ink-900/95 border border-gold-400/30 rounded-lg text-xs font-serif text-paper-200 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
              {{ achievement.description }}
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 案件列表 -->
    <section class="max-w-7xl mx-auto px-6 mt-8">
      <div class="flex items-center justify-between mb-6">
        <h3 class="font-song text-2xl text-gold-300">案件卷宗</h3>
        <RouterLink to="/cases" class="font-serif text-cinnabar-400 text-sm flex items-center gap-1">
          查看全部
          <ChevronRight :size="16" />
        </RouterLink>
      </div>
      <div class="grid md:grid-cols-3 gap-6">
        <RouterLink
          v-for="c in cs.cases"
          :key="c.id"
          :to="`/cases/${c.id}`"
          class="ink-panel p-6 group hover:border-gold-400/30 transition-all"
        >
          <div class="flex items-start justify-between mb-4">
            <span class="seal h-10 w-10 font-kai text-sm">案</span>
            <DifficultyStars :difficulty="c.difficulty" />
          </div>
          <h4 class="font-kai text-xl text-paper-100 mb-2 group-hover:text-gold-400 transition-colors">
            {{ c.title }}
          </h4>
          <p class="font-serif text-paper-200/60 text-sm line-clamp-2 mb-4">
            {{ c.intro }}
          </p>
          <div class="flex items-center justify-between text-xs text-paper-200/40 font-serif">
                <span class="flex items-center gap-1">
                  <Clock :size="12" />
                  {{ c.recommendedMinutes }}分钟
                </span>
                <span class="flex items-center gap-1">
                  <Users :size="12" />
                  {{ Math.floor(Math.random() * 100) + 50 }}人已破
                </span>
                <span class="text-cinnabar-400/60">
                  通关 {{ Math.round(c.completionRate * 100) }}%
                </span>
              </div>
        </RouterLink>
      </div>
    </section>
  </div>
</template>
