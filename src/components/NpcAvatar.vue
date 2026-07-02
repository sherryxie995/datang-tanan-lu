<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'

const props = defineProps<{
  npcId: string
  size?: number
  isSpeaking?: boolean
}>()

const size = computed(() => props.size || 64)
const isSpeaking = computed(() => props.isSpeaking || false)

// 眨眼动画
const eyesOpen = ref(true)
let blinkTimer: ReturnType<typeof setTimeout> | null = null
let blinkInterval: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  blinkInterval = setInterval(() => {
    eyesOpen.value = false
    blinkTimer = setTimeout(() => {
      eyesOpen.value = true
    }, 180)
  }, 3500 + Math.random() * 2000)
})

onUnmounted(() => {
  if (blinkTimer) clearTimeout(blinkTimer)
  if (blinkInterval) clearInterval(blinkInterval)
})

// 角色配色与特征（统一视口 0 0 100 120）
interface AvatarConfig {
  skin: string
  skinShadow: string
  hair: string
  hairBack: string
  robe: string
  robeDark: string
  robeCollar: string
  accent: string
  eyeShape: 'round' | 'almond' | 'slanted' | 'narrow'
  mouthShape: 'small' | 'wide' | 'thin'
  hasHat?: string // 帽子类型
  hasBeard?: boolean
  accessory?: string // 配饰
}

const configs: Record<string, AvatarConfig> = {
  'npc-tixing': {
    skin: '#f4d9b8',
    skinShadow: '#d9b98a',
    hair: '#1a1612',
    hairBack: '#0d0b08',
    robe: '#7a1f28',
    robeDark: '#5c1620',
    robeCollar: '#c9a961',
    accent: '#c9a961',
    eyeShape: 'almond',
    mouthShape: 'thin',
    hasHat: 'official',
    hasBeard: true,
    accessory: 'bead',
  },
  'npc-wuzuo': {
    skin: '#e8c9a0',
    skinShadow: '#c9a97a',
    hair: '#3d342a',
    hairBack: '#241e18',
    robe: '#4a6b5c',
    robeDark: '#2f4538',
    robeCollar: '#c9a961',
    accent: '#8a7340',
    eyeShape: 'narrow',
    mouthShape: 'small',
    hasBeard: true,
    accessory: 'tool',
  },
  'npc-bukunai': {
    skin: '#e0b88a',
    skinShadow: '#c49a6a',
    hair: '#1a1612',
    hairBack: '#0d0b08',
    robe: '#8a7340',
    robeDark: '#5c4a26',
    robeCollar: '#2a241d',
    accent: '#2a241d',
    eyeShape: 'almond',
    mouthShape: 'wide',
    hasHat: 'headband',
    accessory: 'sword',
  },
  'npc-history': {
    skin: '#f0d4a8',
    skinShadow: '#d9b98a',
    hair: '#5c4a2e',
    hairBack: '#3d3020',
    robe: '#6b7d6e',
    robeDark: '#3d4a42',
    robeCollar: '#bfa46f',
    accent: '#bfa46f',
    eyeShape: 'narrow',
    mouthShape: 'small',
    hasBeard: true,
    accessory: 'scroll',
  },
  'npc-wife': {
    skin: '#fce6cc',
    skinShadow: '#e8c9a0',
    hair: '#1a1612',
    hairBack: '#0d0b08',
    robe: '#c0392b',
    robeDark: '#7a1f28',
    robeCollar: '#f4ecd8',
    accent: '#c9a961',
    eyeShape: 'round',
    mouthShape: 'small',
    hasHat: 'hairpin',
    accessory: 'earring',
  },
  'npc-li': {
    skin: '#e8c9a0',
    skinShadow: '#c9a97a',
    hair: '#241e18',
    hairBack: '#1a1612',
    robe: '#bfa46f',
    robeDark: '#8a7340',
    robeCollar: '#5c4a26',
    accent: '#c9a961',
    eyeShape: 'almond',
    mouthShape: 'wide',
    hasBeard: true,
    accessory: 'coin',
  },
  'npc-afu': {
    skin: '#e8c9a0',
    skinShadow: '#c9a97a',
    hair: '#1a1612',
    hairBack: '#0d0b08',
    robe: '#c4b08a',
    robeDark: '#8a7350',
    robeCollar: '#5c4a2e',
    accent: '#5c4a2e',
    eyeShape: 'round',
    mouthShape: 'small',
    hasHat: 'bun',
  },
  'npc-sun': {
    skin: '#f0d4a8',
    skinShadow: '#d9b98a',
    hair: '#3d3020',
    hairBack: '#2a2418',
    robe: '#dcc188',
    robeDark: '#8a7340',
    robeCollar: '#5c4a26',
    accent: '#4a6b5c',
    eyeShape: 'almond',
    mouthShape: 'thin',
    hasBeard: true,
    accessory: 'medicine',
  },
}

const cfg = computed(() => configs[props.npcId] || configs['npc-tixing'])

// 眼睛形状
const eyePath = (side: 'left' | 'right') => {
  const c = cfg.value
  const cx = side === 'left' ? 38 : 62
  const cy = 52
  if (c.eyeShape === 'round') {
    return { cx, cy, rx: 4, ry: 3.5 }
  }
  if (c.eyeShape === 'almond') {
    return { cx, cy, rx: 5, ry: 2.5 }
  }
  if (c.eyeShape === 'narrow') {
    return { cx, cy, rx: 5.5, ry: 1.8 }
  }
  return { cx, cy, rx: 4.5, ry: 2.5 }
}

// 嘴巴
const mouthY = computed(() => (isSpeaking.value ? 72 : 73))
const mouthHeight = computed(() => (isSpeaking.value ? 3.5 : 1.5))
</script>

<template>
  <div
    class="npc-avatar relative flex items-center justify-center"
    :style="{ width: size + 'px', height: size * 1.2 + 'px' }"
  >
    <svg
      viewBox="0 0 100 120"
      class="w-full h-full drop-shadow-lg"
      :class="{ 'npc-breathing': true, 'npc-speaking': isSpeaking }"
    >
      <defs>
        <radialGradient :id="'face-' + npcId" cx="50%" cy="40%" r="60%">
          <stop offset="0%" :stop-color="cfg.skin" />
          <stop offset="100%" :stop-color="cfg.skinShadow" />
        </radialGradient>
        <linearGradient :id="'robe-' + npcId" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" :stop-color="cfg.robe" />
          <stop offset="100%" :stop-color="cfg.robeDark" />
        </linearGradient>
        <linearGradient :id="'hair-' + npcId" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" :stop-color="cfg.hair" />
          <stop offset="100%" :stop-color="cfg.hairBack" />
        </linearGradient>
      </defs>

      <!-- 身体/袍子 -->
      <g class="npc-body">
        <!-- 肩膀 -->
        <path
          d="M 18 120 Q 22 95 30 88 L 70 88 Q 78 95 82 120 Z"
          :fill="`url(#robe-${npcId})`"
        />
        <!-- 衣领 -->
        <path
          d="M 42 88 Q 50 96 58 88 L 56 100 Q 50 105 44 100 Z"
          :fill="cfg.robeCollar"
          opacity="0.85"
        />
        <!-- 领口交叠 -->
        <path
          d="M 38 88 Q 50 100 62 88"
          stroke="#2a241d"
          stroke-width="0.5"
          fill="none"
          opacity="0.3"
        />
      </g>

      <!-- 头发(后) -->
      <g class="npc-hair-back">
        <ellipse cx="50" cy="48" rx="28" ry="26" :fill="`url(#hair-${npcId})`" />
      </g>

      <!-- 脸 -->
      <g class="npc-face">
        <ellipse cx="50" cy="55" rx="22" ry="24" :fill="`url(#face-${npcId})`" />

        <!-- 耳朵 -->
        <ellipse cx="28" cy="55" rx="3" ry="5" :fill="cfg.skinShadow" />
        <ellipse cx="72" cy="55" rx="3" ry="5" :fill="cfg.skinShadow" />

        <!-- 眉毛 -->
        <path
          :d="cfg.eyeShape === 'narrow'
            ? 'M 32 45 Q 38 43 44 45'
            : 'M 33 44 Q 38 42 43 44'"
          :stroke="cfg.hair"
          stroke-width="1.8"
          stroke-linecap="round"
          fill="none"
        />
        <path
          :d="cfg.eyeShape === 'narrow'
            ? 'M 56 45 Q 62 43 68 45'
            : 'M 57 44 Q 62 42 67 44'"
          :stroke="cfg.hair"
          stroke-width="1.8"
          stroke-linecap="round"
          fill="none"
        />

        <!-- 眼睛 -->
        <template v-if="eyesOpen">
          <ellipse
            :cx="eyePath('left').cx"
            :cy="eyePath('left').cy"
            :rx="eyePath('left').rx"
            :ry="eyePath('left').ry"
            fill="#1a1612"
          />
          <ellipse
            :cx="eyePath('right').cx"
            :cy="eyePath('right').cy"
            :rx="eyePath('right').rx"
            :ry="eyePath('right').ry"
            fill="#1a1612"
          />
          <!-- 眼睛高光 -->
          <circle :cx="eyePath('left').cx + 1" :cy="eyePath('left').cy - 0.8" r="0.8" fill="#fff" opacity="0.8" />
          <circle :cx="eyePath('right').cx + 1" :cy="eyePath('right').cy - 0.8" r="0.8" fill="#fff" opacity="0.8" />
        </template>
        <template v-else>
          <path d="M 33 52 Q 38 53.5 43 52" stroke="#1a1612" stroke-width="1.5" fill="none" stroke-linecap="round" />
          <path d="M 57 52 Q 62 53.5 67 52" stroke="#1a1612" stroke-width="1.5" fill="none" stroke-linecap="round" />
        </template>

        <!-- 鼻子 -->
        <path
          d="M 48 58 Q 47 63 50 65 Q 52 63 51 58"
          :stroke="cfg.skinShadow"
          stroke-width="0.8"
          fill="none"
          stroke-linecap="round"
        />

        <!-- 腮红 -->
        <ellipse cx="32" cy="64" rx="4" ry="2" fill="#e8a090" opacity="0.3" />
        <ellipse cx="68" cy="64" rx="4" ry="2" fill="#e8a090" opacity="0.3" />

        <!-- 嘴巴 -->
        <ellipse
          cx="50"
          :cy="mouthY"
          rx="4"
          :ry="mouthHeight"
          :fill="cfg.mouthShape === 'wide' ? '#7a1f28' : '#9d2933'"
        />
        <!-- 嘴唇上缘 -->
        <path
          :d="`M 46 ${mouthY} Q 50 ${mouthY - mouthHeight * 0.3} 54 ${mouthY}`"
          stroke="#c0392b"
          stroke-width="0.5"
          fill="none"
        />
      </g>

      <!-- 头发(前) -->
      <g class="npc-hair-front">
        <!-- 刘海/额发 -->
        <path
          d="M 28 38 Q 30 25 50 22 Q 70 25 72 38 Q 65 32 50 30 Q 35 32 28 38 Z"
          :fill="`url(#hair-${npcId})`"
        />
        <!-- 两侧鬓角 -->
        <path d="M 26 40 Q 24 50 26 58 L 29 56 Q 28 48 30 40 Z" :fill="cfg.hairBack" />
        <path d="M 74 40 Q 76 50 74 58 L 71 56 Q 72 48 70 40 Z" :fill="cfg.hairBack" />
      </g>

      <!-- 胡子 -->
      <g v-if="cfg.hasBeard" class="npc-beard">
        <!-- 小胡子 -->
        <path
          d="M 42 68 Q 46 67 50 68 Q 54 67 58 68"
          :stroke="cfg.hair"
          stroke-width="1.5"
          fill="none"
          stroke-linecap="round"
        />
        <!-- 山羊胡 -->
        <path
          d="M 48 74 Q 50 82 52 74 Q 51 78 50 79 Q 49 78 48 74 Z"
          :fill="cfg.hair"
          opacity="0.9"
        />
      </g>

      <!-- 帽子/头饰 -->
      <g v-if="cfg.hasHat === 'official'" class="npc-hat">
        <!-- 乌纱帽 -->
        <path
          d="M 30 26 Q 30 16 50 14 Q 70 16 70 26 L 68 28 L 32 28 Z"
          :fill="cfg.robeDark"
        />
        <!-- 帽翅 -->
        <ellipse cx="22" cy="24" rx="6" ry="2" :fill="cfg.robeDark" />
        <ellipse cx="78" cy="24" rx="6" ry="2" :fill="cfg.robeDark" />
        <!-- 帽顶宝石 -->
        <circle cx="50" cy="18" r="2" :fill="cfg.accent" />
      </g>

      <g v-else-if="cfg.hasHat === 'headband'" class="npc-hat">
        <!-- 捕快头带 -->
        <path d="M 28 30 L 72 30 L 70 34 L 30 34 Z" :fill="cfg.accent" />
        <!-- 头带结 -->
        <circle cx="50" cy="28" r="2.5" :fill="cfg.accent" />
      </g>

      <g v-else-if="cfg.hasHat === 'hairpin'" class="npc-hat">
        <!-- 发髻 -->
        <ellipse cx="50" cy="22" rx="14" ry="10" :fill="`url(#hair-${npcId})`" />
        <!-- 金钗 -->
        <path
          d="M 48 14 L 52 14 L 51 18 L 49 18 Z"
          :fill="cfg.accent"
        />
        <!-- 垂珠 -->
        <circle cx="50" cy="12" r="1.5" :fill="cfg.accent" />
        <!-- 侧簪 -->
        <circle cx="35" cy="28" r="1.5" :fill="cfg.accent" />
        <circle cx="65" cy="28" r="1.5" :fill="cfg.accent" />
      </g>

      <g v-else-if="cfg.hasHat === 'bun'" class="npc-hat">
        <!-- 小厮发髻 -->
        <ellipse cx="50" cy="24" rx="8" ry="6" :fill="`url(#hair-${npcId})`" />
        <circle cx="50" cy="22" r="2" :fill="cfg.accent" />
      </g>

      <!-- 配饰（仅在大尺寸时显示简略） -->
      <g v-if="size >= 80 && cfg.accessory === 'earring'" class="npc-accessory">
        <circle cx="28" cy="60" r="1.5" :fill="cfg.accent" />
        <circle cx="72" cy="60" r="1.5" :fill="cfg.accent" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.npc-avatar {
  user-select: none;
}

.npc-breathing {
  animation: npc-breathe 3.5s ease-in-out infinite;
  transform-origin: center bottom;
}

@keyframes npc-breathe {
  0%, 100% {
    transform: translateY(0) scale(1);
  }
  50% {
    transform: translateY(-2px) scale(1.015);
  }
}

.npc-speaking .npc-face {
  animation: npc-talk 0.3s ease-in-out infinite alternate;
  transform-origin: center;
}

@keyframes npc-talk {
  0% {
    transform: translateY(0);
  }
  100% {
    transform: translateY(-0.5px);
  }
}

/* 头发轻微飘动 */
.npc-hair-front {
  animation: npc-hair-sway 5s ease-in-out infinite;
  transform-origin: top center;
}

@keyframes npc-hair-sway {
  0%, 100% {
    transform: rotate(0deg);
  }
  50% {
    transform: rotate(0.3deg);
  }
}

/* 长袍微动 */
.npc-body {
  animation: npc-robe-sway 6s ease-in-out infinite;
  transform-origin: top center;
}

@keyframes npc-robe-sway {
  0%, 100% {
    transform: rotate(0deg);
  }
  50% {
    transform: rotate(0.2deg);
  }
}
</style>
