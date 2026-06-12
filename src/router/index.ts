import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { authStorage } from '@/utils/storage'
import AdminLayout from '@/layouts/AdminLayout.vue'
import AdminDashboard from '@/pages/admin/Dashboard.vue'
import AdminLogin from '@/pages/admin/Login.vue'
import BasicData from '@/pages/admin/BasicData.vue'
import Feedbacks from '@/pages/admin/Feedbacks.vue'
import Letters from '@/pages/admin/Letters.vue'
import Links from '@/pages/admin/Links.vue'
import Password from '@/pages/admin/Password.vue'
import SmsRecords from '@/pages/admin/SmsRecords.vue'
import Statistics from '@/pages/admin/Statistics.vue'
import Students from '@/pages/admin/Students.vue'
import SystemConfig from '@/pages/admin/SystemConfig.vue'
import Templates from '@/pages/admin/Templates.vue'
import ParentLogin from '@/pages/parent/Login.vue'
import ParentPortal from '@/pages/parent/Portal.vue'

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/admin' },
  { path: '/admin/login', component: AdminLogin, meta: { guest: true } },
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAdmin: true },
    children: [
      { path: '', component: AdminDashboard, meta: { title: '工作台' } },
      { path: 'students', component: Students, meta: { title: '学生管理' } },
      { path: 'templates', component: Templates, meta: { title: '模板管理' } },
      { path: 'letters', component: Letters, meta: { title: '信件发送' } },
      { path: 'statistics', component: Statistics, meta: { title: '统计分析' } },
      { path: 'feedbacks', component: Feedbacks, meta: { title: '反馈记录' } },
      { path: 'sms', component: SmsRecords, meta: { title: '短信记录' } },
      { path: 'links', component: Links, meta: { title: '外链管理' } },
      { path: 'configs', component: SystemConfig, meta: { title: '系统配置' } },
      { path: 'basic', component: BasicData, meta: { title: '基础数据' } },
      { path: 'password', component: Password, meta: { title: '修改密码' } },
    ],
  },
  { path: '/parent/login', component: ParentLogin, meta: { guest: true } },
  { path: '/parent', component: ParentPortal, meta: { requiresParent: true } },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach((to) => {
  if (to.meta.requiresAdmin && !authStorage.getAdminToken()) {
    return { path: '/admin/login', query: { redirect: to.fullPath } }
  }
  if (to.meta.requiresParent && !authStorage.getParentToken()) {
    return { path: '/parent/login', query: { redirect: to.fullPath } }
  }
  if (to.path === '/admin/login' && authStorage.getAdminToken()) return '/admin'
  if (to.path === '/parent/login' && authStorage.getParentToken()) return '/parent'
  return true
})

export default router
