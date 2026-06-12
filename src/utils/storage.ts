import type { AdminUser, ParentUser } from '@/types'

const ADMIN_TOKEN = 'home_school_admin_token'
const ADMIN_USER = 'home_school_admin_user'
const PARENT_TOKEN = 'home_school_parent_token'
const PARENT_USER = 'home_school_parent_user'

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function writeJson(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value))
}

export const authStorage = {
  getAdminToken() {
    return localStorage.getItem(ADMIN_TOKEN)
  },
  getAdminUser() {
    return readJson<AdminUser>(ADMIN_USER)
  },
  setAdminSession(user: AdminUser) {
    localStorage.setItem(ADMIN_TOKEN, user.token)
    writeJson(ADMIN_USER, user)
  },
  clearAdmin() {
    localStorage.removeItem(ADMIN_TOKEN)
    localStorage.removeItem(ADMIN_USER)
  },
  getParentToken() {
    return localStorage.getItem(PARENT_TOKEN)
  },
  getParentUser() {
    return readJson<ParentUser>(PARENT_USER)
  },
  setParentSession(user: ParentUser) {
    localStorage.setItem(PARENT_TOKEN, user.token)
    writeJson(PARENT_USER, user)
  },
  clearParent() {
    localStorage.removeItem(PARENT_TOKEN)
    localStorage.removeItem(PARENT_USER)
  },
}
