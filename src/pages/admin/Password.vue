<script setup lang="ts">
import { reactive, ref } from 'vue'
import MessageBanner from '@/components/MessageBanner.vue'
import { adminAuthApi } from '@/api/modules'

const form = reactive({ oldPassword: '', newPassword: '', confirm: '' })
const message = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  message.value = ''
  error.value = ''
  if (form.newPassword !== form.confirm) {
    error.value = '两次新密码不一致'
    return
  }
  loading.value = true
  try {
    await adminAuthApi.password({ oldPassword: form.oldPassword, newPassword: form.newPassword })
    form.oldPassword = ''
    form.newPassword = ''
    form.confirm = ''
    message.value = '密码已修改'
  } catch (err) {
    error.value = err instanceof Error ? err.message : '修改失败'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <section class="page">
    <form class="panel form-grid wide" @submit.prevent="submit">
      <label>
        原密码
        <input v-model="form.oldPassword" required type="password" autocomplete="current-password" />
      </label>
      <label>
        新密码
        <input v-model="form.newPassword" required type="password" autocomplete="new-password" />
      </label>
      <label>
        确认新密码
        <input v-model="form.confirm" required type="password" autocomplete="new-password" />
      </label>
      <div class="actions">
        <button class="button primary" :disabled="loading" type="submit">保存</button>
      </div>
    </form>
    <MessageBanner :message="message" type="success" />
    <MessageBanner :message="error" type="error" />
  </section>
</template>
