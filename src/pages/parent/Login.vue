<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import MessageBanner from '@/components/MessageBanner.vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()
const form = reactive({ idCard: '', password: '' })
const error = ref('')
const loading = ref(false)

async function submit() {
  error.value = ''
  loading.value = true
  try {
    await auth.loginParent(form.idCard, form.password)
    await router.push(String(route.query.redirect || '/parent'))
  } catch (err) {
    error.value = err instanceof Error ? err.message : '登录失败'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="auth-page parent-auth">
    <section class="auth-copy">
      <p class="eyebrow">H5 家长端</p>
      <h1>查看假期信件</h1>
      <p>使用学生身份证号和家长账号密码登录，查看信件、成绩并提交反馈。</p>
    </section>
    <form class="auth-card" @submit.prevent="submit">
      <h2>家长登录</h2>
      <label>
        学生身份证号
        <input v-model.trim="form.idCard" required autocomplete="username" />
      </label>
      <label>
        密码
        <input v-model="form.password" required type="password" autocomplete="current-password" />
      </label>
      <MessageBanner :message="error" type="error" />
      <button class="button primary wide" :disabled="loading" type="submit">
        {{ loading ? '登录中...' : '登录' }}
      </button>
      <RouterLink class="subtle-link" to="/admin/login">进入管理端</RouterLink>
    </form>
  </main>
</template>
