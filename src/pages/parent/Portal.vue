<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import MessageBanner from '@/components/MessageBanner.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { parentPortalApi } from '@/api/modules'
import { useAuthStore } from '@/stores/auth'
import type { ExternalLink, ParentLetter, StudentScore } from '@/types'
import { formatDateTime } from '@/utils/format'

type Tab = 'letter' | 'scores' | 'feedback' | 'links' | 'password'

const router = useRouter()
const auth = useAuthStore()
const active = ref<Tab>(auth.parentUser?.needChangePassword ? 'password' : 'letter')
const letter = ref<ParentLetter | null>(null)
const scores = ref<StudentScore[]>([])
const links = ref<ExternalLink[]>([])
const feedbackForm = reactive({ content: '', images: '' })
const passwordForm = reactive({ oldPassword: '', newPassword: '', confirm: '' })
const message = ref('')
const error = ref('')

function showError(err: unknown) {
  error.value = err instanceof Error ? err.message : '操作失败'
}

async function load() {
  error.value = ''
  const [letterResult, scoreResult, linkResult] = await Promise.allSettled([
    parentPortalApi.letter(),
    parentPortalApi.scores(),
    parentPortalApi.links(),
  ])

  const failures: string[] = []

  if (letterResult.status === 'fulfilled') {
    letter.value = letterResult.value
  } else {
    letter.value = null
    const reason = letterResult.reason instanceof Error ? letterResult.reason.message : ''
    if (reason && !reason.includes('暂无信件')) failures.push(`信件加载失败：${reason}`)
  }

  if (scoreResult.status === 'fulfilled') {
    scores.value = scoreResult.value
  } else {
    failures.push(`成绩加载失败：${scoreResult.reason instanceof Error ? scoreResult.reason.message : '未知错误'}`)
  }

  if (linkResult.status === 'fulfilled') {
    links.value = linkResult.value
  } else {
    failures.push(`外链加载失败：${linkResult.reason instanceof Error ? linkResult.reason.message : '未知错误'}`)
  }

  error.value = failures.join('；')
}

async function submitFeedback() {
  error.value = ''
  if (!feedbackForm.content.trim()) {
    error.value = '请填写反馈内容'
    return
  }
  try {
    await parentPortalApi.feedback({
      letterId: letter.value?.letterId,
      content: feedbackForm.content,
      images: feedbackForm.images,
    })
    feedbackForm.content = ''
    feedbackForm.images = ''
    message.value = '反馈已提交'
  } catch (err) {
    showError(err)
  }
}

async function updatePassword() {
  error.value = ''
  if (passwordForm.newPassword !== passwordForm.confirm) {
    error.value = '两次新密码不一致'
    return
  }
  try {
    await parentPortalApi.password({
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword,
    })
    passwordForm.oldPassword = ''
    passwordForm.newPassword = ''
    passwordForm.confirm = ''
    message.value = '密码已修改'
  } catch (err) {
    showError(err)
  }
}

async function logout() {
  auth.logoutParent()
  await router.push('/parent/login')
}

onMounted(load)
</script>

<template>
  <main class="parent-shell">
    <header class="parent-header">
      <div class="toolbar">
        <div>
          <h1>家长端</h1>
          <p>{{ auth.parentUser?.studentName || '学生' }} · {{ auth.parentUser?.studentId || '-' }}</p>
        </div>
        <button class="button ghost" @click="logout">退出</button>
      </div>
    </header>

    <section class="parent-content">
      <MessageBanner
        v-if="auth.parentUser?.needChangePassword"
        message="当前密码仍为初始密码，请尽快修改。"
        type="info"
      />
      <MessageBanner :message="message" type="success" />
      <MessageBanner :message="error" type="error" />

      <div class="panel tabs">
        <button class="button" :class="{ active: active === 'letter' }" @click="active = 'letter'">信件</button>
        <button class="button" :class="{ active: active === 'scores' }" @click="active = 'scores'">成绩</button>
        <button class="button" :class="{ active: active === 'feedback' }" @click="active = 'feedback'">反馈</button>
        <button class="button" :class="{ active: active === 'links' }" @click="active = 'links'">外链</button>
        <button class="button" :class="{ active: active === 'password' }" @click="active = 'password'">密码</button>
      </div>

      <section v-if="active === 'letter'" class="panel">
        <div class="section-title">
          <h2>当前信件</h2>
          <p class="muted">发送时间：{{ formatDateTime(letter?.sendTime) }}，查阅时间：{{ formatDateTime(letter?.readTime) }}</p>
        </div>
        <div v-if="letter" class="letter-preview" style="margin-top: 14px">
          <img v-if="letter.logoUrl" :src="letter.logoUrl" alt="logo" style="max-width: 120px; max-height: 60px" />
          <div v-html="letter.content || '暂无信件内容'"></div>
        </div>
        <div v-else class="empty">暂无信件</div>
      </section>

      <section v-if="active === 'scores'" class="panel">
        <div class="section-title">
          <h2>学生成绩</h2>
          <p class="muted">按后端当前学生账号返回。</p>
        </div>
        <div class="table-wrap" style="margin-top: 12px">
          <table>
            <thead>
              <tr>
                <th>课程</th>
                <th>分数</th>
                <th>学年</th>
                <th>学期</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in scores" :key="row.id">
                <td>{{ row.courseName }}</td>
                <td>{{ row.score }}</td>
                <td>{{ row.academicYear || '-' }}</td>
                <td>{{ row.semester || '-' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-if="scores.length === 0" class="empty" style="margin-top: 12px">暂无成绩</div>
      </section>

      <section v-if="active === 'feedback'" class="panel">
        <form class="form-grid wide" @submit.prevent="submitFeedback">
          <label style="grid-column: 1 / -1">
            反馈内容
            <textarea v-model.trim="feedbackForm.content" required />
          </label>
          <label style="grid-column: 1 / -1">
            图片地址
            <input v-model.trim="feedbackForm.images" placeholder="多个地址可用逗号分隔" />
          </label>
          <div class="actions">
            <button class="button primary" type="submit">提交反馈</button>
          </div>
        </form>
      </section>

      <section v-if="active === 'links'" class="panel">
        <div class="section-title">
          <h2>学校链接</h2>
          <p class="muted">由学校统一维护。</p>
        </div>
        <div class="stats-grid" style="margin-top: 12px">
          <a v-for="link in links" :key="link.id" class="stat" :href="link.url" target="_blank">
            <span>{{ link.title }}</span>
            <p class="muted">{{ link.url }}</p>
          </a>
        </div>
      </section>

      <section v-if="active === 'password'" class="panel">
        <form class="form-grid wide" @submit.prevent="updatePassword">
          <label>
            原密码
            <input v-model="passwordForm.oldPassword" required type="password" autocomplete="current-password" />
          </label>
          <label>
            新密码
            <input v-model="passwordForm.newPassword" required type="password" autocomplete="new-password" />
          </label>
          <label>
            确认新密码
            <input v-model="passwordForm.confirm" required type="password" autocomplete="new-password" />
          </label>
          <div class="actions">
            <button class="button primary" type="submit">保存密码</button>
          </div>
        </form>
      </section>
    </section>
  </main>
</template>
