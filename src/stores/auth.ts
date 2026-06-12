import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { adminAuthApi, parentAuthApi } from '@/api/modules'
import type { AdminUser, ParentUser } from '@/types'
import { authStorage } from '@/utils/storage'

export const useAuthStore = defineStore('auth', () => {
  const adminUser = ref<AdminUser | null>(authStorage.getAdminUser())
  const parentUser = ref<ParentUser | null>(authStorage.getParentUser())

  const isAdminLoggedIn = computed(() => Boolean(authStorage.getAdminToken()))
  const isParentLoggedIn = computed(() => Boolean(authStorage.getParentToken()))

  async function loginAdmin(username: string, password: string) {
    const user = await adminAuthApi.login({ username, password })
    authStorage.setAdminSession(user)
    adminUser.value = user
  }

  async function logoutAdmin() {
    try {
      if (authStorage.getAdminToken()) await adminAuthApi.logout()
    } finally {
      authStorage.clearAdmin()
      adminUser.value = null
    }
  }

  async function loginParent(idCard: string, password: string) {
    const user = await parentAuthApi.login({ idCard, password })
    authStorage.setParentSession(user)
    parentUser.value = user
  }

  function logoutParent() {
    authStorage.clearParent()
    parentUser.value = null
  }

  return {
    adminUser,
    parentUser,
    isAdminLoggedIn,
    isParentLoggedIn,
    loginAdmin,
    logoutAdmin,
    loginParent,
    logoutParent,
  }
})
