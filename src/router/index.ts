import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '@/pages/HomePage.vue'
import CaseHallPage from '@/pages/CaseHallPage.vue'
import CaseDetailPage from '@/pages/CaseDetailPage.vue'
import PlayPage from '@/pages/PlayPage.vue'
import ReviewPage from '@/pages/ReviewPage.vue'
import IntegrationTestPage from '@/pages/IntegrationTestPage.vue'

const routes = [
  { path: '/', name: 'home', component: HomePage },
  { path: '/cases', name: 'cases', component: CaseHallPage },
  { path: '/cases/:id', name: 'case-detail', component: CaseDetailPage, props: true },
  { path: '/play/:caseId', name: 'play', component: PlayPage, props: true },
  { path: '/review/:caseId', name: 'review', component: ReviewPage, props: true },
  { path: '/test', name: 'test', component: IntegrationTestPage },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

export default router
