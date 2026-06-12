<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { adminMenus } from '@/data/navigation'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const collapsed = ref(false)

const pageTitle = computed(() => String(route.meta.title || '工作台'))

async function logout() {
  await auth.logoutAdmin()
  await router.push('/admin/login')
}
</script>

<template>
  <div class="admin-shell" :class="{ collapsed }">
    <aside class="sidebar">
      <div class="brand">
        <strong>家校信件</strong>
        <span>管理平台</span>
      </div>
      <nav class="nav-list">
        <RouterLink v-for="item in adminMenus" :key="item.path" :to="item.path">
          <span class="nav-symbol">{{ item.symbol }}</span>
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>
    </aside>

    <main class="main-area">
      <header class="topbar">
        <button class="icon-button" type="button" aria-label="切换菜单" @click="collapsed = !collapsed">☰</button>
        <div>
          <h1>{{ pageTitle }}</h1>
          <p>{{ auth.adminUser?.username || '当前用户' }} · {{ auth.adminUser?.roleCode || 'ROLE' }}</p>
        </div>
        <button class="button ghost" type="button" @click="logout">退出</button>
      </header>
      <RouterView />
    </main>
  </div>
</template>
