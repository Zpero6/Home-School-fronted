<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import MessageBanner from '@/components/MessageBanner.vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()
const form = reactive({ username: '', password: '' })
const loading = ref(false)
const error = ref('')

async function submit() {
  error.value = ''
  loading.value = true
  try {
    await auth.loginAdmin(form.username, form.password)
    await router.push(String(route.query.redirect || '/admin'))
  } catch (err) {
    error.value = err instanceof Error ? err.message : '登录失败'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="auth-page admin-auth">
    <section class="auth-copy">
      <p class="eyebrow">PC 管理端</p>
      <h1>家校信件管理平台</h1>
      <p>集中管理学生、模板、信件发送、家长反馈和统计数据。</p>
    </section>
    <form class="auth-card" @submit.prevent="submit">
      <h2>账号登录</h2>
      <label>
        用户名
        <input v-model.trim="form.username" required autocomplete="username" />
      </label>
      <label>
        密码
        <input v-model="form.password" required type="password" autocomplete="current-password" />
      </label>
      <MessageBanner :message="error" type="error" />
      <button class="button primary wide" :disabled="loading" type="submit">
        {{ loading ? '登录中...' : '登录' }}
      </button>
      <RouterLink class="subtle-link" to="/parent/login">进入家长端</RouterLink>
    </form>
  </main>
</template>
