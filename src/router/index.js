import { createRouter, createWebHistory } from 'vue-router'
import { ElMessage } from 'element-plus'

import IndexView from '@/views/index/index.vue'
import ClazzView from '@/views/clazz/index.vue'
import DeptView from '@/views/dept/index.vue'
import EmpView from '@/views/emp/index.vue'
import LogView from '@/views/log/index.vue'
import StuView from '@/views/stu/index.vue'
import EmpReportView from '@/views/report/emp/index.vue'
import StuReportView from '@/views/report/stu/index.vue'
import EntryReportView from '@/views/report/entry/index.vue'
import AiChatView from '@/views/ai/chat/index.vue'
import BrainView from '@/views/brain/index.vue'
import HotspotView from '@/views/brain/HotspotView.vue'
import QuizView from '@/views/brain/QuizView.vue'
import LayoutView from '@/views/layout/index.vue'
import LoginView from '@/views/login/index.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
     path: '/', 
     name: '',
     component: LayoutView,
     redirect: '/index', //重定向
     children: [
      {path: 'index', name: 'index', component: IndexView},
      {path: 'clazz', name: 'clazz', component: ClazzView},
      {path: 'stu', name: 'stu', component: StuView},
      {path: 'dept', name: 'dept', component: DeptView},
      {path: 'layout/emp', redirect: '/emp'},
      {path: 'layout/dept', redirect: '/dept'},
      {path: 'layout/empReport', redirect: '/empReport'},
      {path: 'emp', name: 'emp', component: EmpView},
      {path: 'log', name: 'log', component: LogView},
      {path: 'empReport', name: 'empReport', component: EmpReportView},
      {path: 'stuReport', name: 'stuReport', component: StuReportView},
      {path: 'entryReport', name: 'entryReport', component: EntryReportView},
      {path: 'ai/chat', name: 'aiChat', component: AiChatView}
     ]
    },
    {path: '/brain', name: 'brain', component: BrainView},
    {path: '/brain/hotspot', name: 'hotspot', component: HotspotView,
     meta: { transition: 'expand-from-corner' }},
    {path: '/brain/quiz', name: 'quiz', component: QuizView,
     meta: { transition: 'expand-from-corner' }},
    {path: '/login', name: 'login', component: LoginView,
 meta: { transition: 'expand-from-corner' }}
  ]
})

// ========== 全局导航守卫：Token 鉴权 ==========
router.beforeEach((to, from, next) => {
  // 白名单：无需登录即可访问
  if (to.path === '/login') {
    // 已登录用户访问登录页 → 跳回大脑
    const loginUser = localStorage.getItem('loginUser')
    if (loginUser) {
      try {
        const user = JSON.parse(loginUser)
        if (user.token) return next('/brain')
      } catch {}
    }
    return next()
  }

  const loginUser = localStorage.getItem('loginUser')
  if (!loginUser) {
    ElMessage.error('请先登录')
    return next('/login')
  }

  try {
    const user = JSON.parse(loginUser)
    if (!user.token) {
      localStorage.removeItem('loginUser')
      return next('/login')
    }
  } catch {
    localStorage.removeItem('loginUser')
    return next('/login')
  }

  next()
})

export default router
