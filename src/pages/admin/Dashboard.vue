<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import MessageBanner from '@/components/MessageBanner.vue'
import { basicApi, feedbackApi, letterApi, studentApi } from '@/api/modules'
import type { ClassInfo, College } from '@/types'

const colleges = ref<College[]>([])
const classes = ref<ClassInfo[]>([])
const studentTotal = ref(0)
const letterTotal = ref(0)
const feedbackTotal = ref(0)
const error = ref('')

const quickLinks = [
  { to: '/admin/students', title: '维护学生档案', desc: '学生、家长、成绩、获奖和班干部信息' },
  { to: '/admin/templates', title: '编辑信件模板', desc: '创建模板、共享模板、复制共享模板' },
  { to: '/admin/letters', title: '批量发送信件', desc: '选择模板和学生，查看发送结果' },
  { to: '/admin/statistics', title: '查看统计看板', desc: '发送率、查阅率、反馈率和名单导出' },
]

onMounted(async () => {
  try {
    const [collegeList, classList, students, letters, feedbacks] = await Promise.all([
      basicApi.colleges(),
      basicApi.classes(),
      studentApi.list({ page: 1, size: 1 }),
      letterApi.list({ page: 1, size: 1 }),
      feedbackApi.list({ page: 1, size: 1 }),
    ])
    colleges.value = collegeList
    classes.value = classList
    studentTotal.value = students.total || 0
    letterTotal.value = letters.total || 0
    feedbackTotal.value = feedbacks.total || 0
  } catch (err) {
    error.value = err instanceof Error ? err.message : '数据加载失败'
  }
})
</script>

<template>
  <section class="page">
    <MessageBanner :message="error" type="error" />
    <div class="stats-grid">
      <article class="stat">
        <span>学生总数</span>
        <strong>{{ studentTotal }}</strong>
      </article>
      <article class="stat">
        <span>信件记录</span>
        <strong>{{ letterTotal }}</strong>
      </article>
      <article class="stat">
        <span>家长反馈</span>
        <strong>{{ feedbackTotal }}</strong>
      </article>
      <article class="stat">
        <span>学院 / 班级</span>
        <strong>{{ colleges.length }} / {{ classes.length }}</strong>
      </article>
    </div>

    <div class="panel">
      <div class="section-title">
        <h2>常用工作</h2>
        <p class="muted">从这里进入家校信件闭环的主要流程。</p>
      </div>
      <div class="stats-grid" style="margin-top: 14px">
        <RouterLink v-for="item in quickLinks" :key="item.to" class="stat" :to="item.to">
          <span>{{ item.title }}</span>
          <p class="muted">{{ item.desc }}</p>
        </RouterLink>
      </div>
    </div>
  </section>
</template>
