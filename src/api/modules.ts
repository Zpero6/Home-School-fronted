import { request, download } from '@/api/http'
import type {
  AdminUser,
  ClassInfo,
  College,
  Counselor,
  ExternalLink,
  FeedbackStatistics,
  Id,
  LetterTemplate,
  PageResult,
  ParentAccount,
  ParentFeedback,
  ParentLetter,
  ParentUser,
  ReadStatistics,
  SendStatistics,
  SmsRecord,
  StatisticsStudent,
  Student,
  StudentAward,
  StudentCadre,
  StudentLetter,
  StudentParent,
  StudentScore,
  SystemConfig,
} from '@/types'
import type { QueryValue } from '@/utils/format'

type Params = Record<string, QueryValue>

export const adminAuthApi = {
  login: (body: { username: string; password: string }) =>
    request<AdminUser>('/auth/login', { method: 'POST', body }),
  logout: () => request<void>('/auth/logout', { method: 'POST' }),
  password: (body: { oldPassword: string; newPassword: string }) =>
    request<void>('/auth/password', { method: 'PUT', body }),
}

export const parentAuthApi = {
  login: (body: { idCard: string; password: string }) =>
    request<ParentUser>('/parent/login', { method: 'POST', body, channel: 'parent' }),
}

export const basicApi = {
  colleges: () => request<College[]>('/basic/college'),
  classes: (params?: Params) => request<ClassInfo[]>('/basic/classes', { params }),
  counselors: (params?: Params) => request<Counselor[]>('/basic/counselors', { params }),
  statuses: () => request<Array<{ label: string; value: string }>>('/basic/student-statuses'),
}

export const collegeApi = {
  list: (params: Params) => request<PageResult<College>>('/college', { params }),
  create: (body: { name: string }) => request<Id>('/college', { method: 'POST', body }),
  update: (id: Id, body: { name: string }) => request<void>(`/college/${id}`, { method: 'PUT', body }),
  remove: (id: Id) => request<void>(`/college/${id}`, { method: 'DELETE' }),
}

export const classApi = {
  list: (params: Params) => request<PageResult<ClassInfo>>('/classes', { params }),
  create: (body: Partial<ClassInfo>) => request<Id>('/classes', { method: 'POST', body }),
  update: (id: Id, body: Partial<ClassInfo>) => request<void>(`/classes/${id}`, { method: 'PUT', body }),
  remove: (id: Id) => request<void>(`/classes/${id}`, { method: 'DELETE' }),
}

export const studentApi = {
  list: (params: Params) => request<PageResult<Student>>('/students', { params }),
  create: (body: Partial<Student>) => request<Id>('/students', { method: 'POST', body }),
  update: (id: Id, body: Partial<Student>) => request<void>(`/students/${id}`, { method: 'PUT', body }),
  remove: (id: Id) => request<void>(`/students/${id}`, { method: 'DELETE' }),
  export: (params: Params) => download('/students/export', 'students.xlsx', params),
  parents: (studentId: Id) => request<StudentParent[]>(`/students/${studentId}/parents`),
  createParent: (studentId: Id, body: Partial<StudentParent>) =>
    request<Id>(`/students/${studentId}/parents`, { method: 'POST', body }),
  updateParent: (id: Id, body: Partial<StudentParent>) =>
    request<void>(`/student-parents/${id}`, { method: 'PUT', body }),
  removeParent: (id: Id) => request<void>(`/student-parents/${id}`, { method: 'DELETE' }),
  setDefaultParent: (id: Id) => request<void>(`/student-parents/${id}/default`, { method: 'PUT' }),
  scores: (studentId: Id) => request<StudentScore[]>(`/students/${studentId}/scores`),
  createScore: (studentId: Id, body: Partial<StudentScore>) =>
    request<Id>(`/students/${studentId}/scores`, { method: 'POST', body }),
  updateScore: (id: Id, body: Partial<StudentScore>) => request<void>(`/scores/${id}`, { method: 'PUT', body }),
  removeScore: (id: Id) => request<void>(`/scores/${id}`, { method: 'DELETE' }),
  importScores: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return request<{ successCount?: number; failCount?: number }>('/scores/import', { method: 'POST', body: form })
  },
  awards: (studentId: Id) => request<StudentAward[]>(`/students/${studentId}/awards`),
  createAward: (studentId: Id, body: Partial<StudentAward>) =>
    request<Id>(`/students/${studentId}/awards`, { method: 'POST', body }),
  updateAward: (id: Id, body: Partial<StudentAward>) => request<void>(`/awards/${id}`, { method: 'PUT', body }),
  removeAward: (id: Id) => request<void>(`/awards/${id}`, { method: 'DELETE' }),
  cadres: (studentId: Id) => request<StudentCadre[]>(`/students/${studentId}/cadres`),
  createCadre: (studentId: Id, body: Partial<StudentCadre>) =>
    request<Id>(`/students/${studentId}/cadres`, { method: 'POST', body }),
  updateCadre: (id: Id, body: Partial<StudentCadre>) => request<void>(`/cadres/${id}`, { method: 'PUT', body }),
  removeCadre: (id: Id) => request<void>(`/cadres/${id}`, { method: 'DELETE' }),
}

export const parentAccountApi = {
  list: (params: Params) => request<PageResult<ParentAccount>>('/parent-accounts', { params }),
  create: (body: Partial<ParentAccount> & { password?: string }) =>
    request<Id>('/parent-accounts', { method: 'POST', body }),
  update: (id: Id, body: Partial<ParentAccount> & { password?: string }) =>
    request<void>(`/parent-accounts/${id}`, { method: 'PUT', body }),
  remove: (id: Id) => request<void>(`/parent-accounts/${id}`, { method: 'DELETE' }),
}

export const templateApi = {
  mine: (params: Params) => request<PageResult<LetterTemplate>>('/templates', { params }),
  shared: (params: Params) => request<PageResult<LetterTemplate>>('/templates/shared', { params }),
  create: (body: Partial<LetterTemplate>) => request<Id>('/templates', { method: 'POST', body }),
  update: (id: Id, body: Partial<LetterTemplate>) => request<void>(`/templates/${id}`, { method: 'PUT', body }),
  remove: (id: Id) => request<void>(`/templates/${id}`, { method: 'DELETE' }),
  share: (id: Id, isShared: number) => request<void>(`/templates/${id}/share`, { method: 'PUT', body: { isShared } }),
  copy: (id: Id) => request<Id>(`/templates/${id}/copy`, { method: 'POST' }),
}

export const letterApi = {
  list: (params: Params) => request<PageResult<StudentLetter>>('/letters', { params }),
  send: (body: { templateId?: Id; studentIds: Id[]; customContents: Record<string, string> }) =>
    request<{ totalCount?: number; successCount?: number; failCount?: number }>('/letters/send', {
      method: 'POST',
      body,
    }),
  resend: (letterIds: Id[]) => request<void>('/letters/resend', { method: 'POST', body: { letterIds } }),
  update: (id: Id, content: string) => request<void>(`/letters/${id}`, { method: 'PUT', body: { content } }),
}

export const statisticsApi = {
  send: (scope: 'school' | 'college' | 'class', params: Params) =>
    request<SendStatistics>(`/statistics/send/${scope}`, { params }),
  read: (params: Params) => request<ReadStatistics>('/statistics/read', { params }),
  feedback: (params: Params) => request<FeedbackStatistics>('/statistics/feedback', { params }),
  unsent: (params: Params) => request<PageResult<StatisticsStudent>>('/statistics/unsent', { params }),
  unread: (params: Params) => request<PageResult<StatisticsStudent>>('/statistics/unread', { params }),
  exportSend: (params: Params) => download('/statistics/send/export', 'send-statistics.xlsx', params),
  exportRead: (params: Params) => download('/statistics/read/export', 'read-statistics.xlsx', params),
  exportFeedback: (params: Params) => download('/statistics/feedback/export', 'feedback-statistics.xlsx', params),
}

export const feedbackApi = {
  list: (params: Params) => request<PageResult<ParentFeedback>>('/feedbacks', { params }),
}

export const smsApi = {
  list: (params: Params) => request<PageResult<SmsRecord>>('/sms-records', { params }),
}

export const linkApi = {
  list: (params?: Params) => request<ExternalLink[]>('/links', { params }),
  create: (body: Partial<ExternalLink>) => request<Id>('/links', { method: 'POST', body }),
  update: (id: Id, body: Partial<ExternalLink>) => request<void>(`/links/${id}`, { method: 'PUT', body }),
  remove: (id: Id) => request<void>(`/links/${id}`, { method: 'DELETE' }),
  sort: (links: Array<{ id: Id; sort: number }>) => request<void>('/links/sort', { method: 'PUT', body: { links } }),
}

export const systemConfigApi = {
  list: (params?: Params) => request<SystemConfig[]>('/system-configs', { params }),
  save: (configKey: string, body: Partial<SystemConfig>) =>
    request<void>(`/system-configs/${configKey}`, { method: 'PUT', body }),
  remove: (configKey: string) => request<void>(`/system-configs/${configKey}`, { method: 'DELETE' }),
}

export const parentPortalApi = {
  letter: () => request<ParentLetter>('/parent/letter', { channel: 'parent' }),
  scores: () => request<StudentScore[]>('/parent/scores', { channel: 'parent' }),
  links: () => request<ExternalLink[]>('/parent/links', { channel: 'parent' }),
  feedback: (body: { letterId?: Id; content: string; images?: string }) =>
    request<Id>('/parent/feedback', { method: 'POST', body, channel: 'parent' }),
  password: (body: { oldPassword: string; newPassword: string }) =>
    request<void>('/parent/password', { method: 'PUT', body, channel: 'parent' }),
}
