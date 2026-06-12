export interface PageResult<T> {
  total: number
  page: number
  size: number
  records: T[]
}

export type Id = string | number

export interface AdminUser {
  id?: Id
  username: string
  roleCode?: string
  token: string
}

export interface ParentUser {
  parentAccountId?: Id
  studentId?: Id
  studentName?: string
  token: string
  needChangePassword?: boolean
}

export interface College {
  id: Id
  name: string
}

export interface ClassInfo {
  id: Id
  name: string
  collegeId?: Id
  counselorId?: Id
  grade?: string
}

export interface Counselor {
  id: Id
  username?: string
  realName?: string
  collegeId?: Id
}

export interface Student {
  id: Id
  studentNo: string
  name: string
  idCard?: string
  collegeId?: Id
  classId?: Id
  counselorId?: Id
  enrollmentYear?: string
  status?: string
}

export interface StudentParent {
  id: Id
  studentId: Id
  name: string
  relation?: string
  phone?: string
  isDefault?: number
  sourceType?: string
}

export interface ParentAccount {
  id: Id
  studentId: Id
  username: string
  phone?: string
  status?: string
  lastLoginTime?: string
  createTime?: string
}

export interface StudentScore {
  id: Id
  studentId?: Id
  courseName: string
  score: number
  academicYear?: string
  semester?: number
}

export interface StudentAward {
  id: Id
  studentId?: Id
  awardName: string
  awardLevel?: string
  awardTime?: string
}

export interface StudentCadre {
  id: Id
  studentId?: Id
  positionName: string
  startTime?: string
  endTime?: string
}

export interface LetterTemplate {
  id: Id
  name: string
  content: string
  backgroundUrl?: string
  logoUrl?: string
  creatorId?: Id
  creatorType?: string
  collegeId?: Id
  isShared?: number
  sourceTemplateId?: Id
  createTime?: string
  updateTime?: string
}

export interface StudentLetter {
  id: Id
  studentId: Id
  studentName?: string
  parentId?: Id
  parentName?: string
  templateId?: Id
  content?: string
  status?: string
  readTime?: string
  sendTime?: string
  createTime?: string
}

export interface ExternalLink {
  id: Id
  title: string
  url: string
  sort?: number
  createTime?: string
}

export interface SystemConfig {
  id?: Id
  configKey: string
  configValue: string
  description?: string
  createTime?: string
  updateTime?: string
}

export interface SmsRecord {
  id: Id
  studentId?: Id
  studentNo?: string
  studentName?: string
  parentName?: string
  phone?: string
  content?: string
  status?: string
  failReason?: string
  sendTime?: string
  createTime?: string
}

export interface ParentFeedback {
  id: Id
  letterId?: Id
  studentId?: Id
  studentName?: string
  parentName?: string
  content?: string
  images?: string
  createTime?: string
}

export interface ParentLetter {
  letterId?: Id
  studentId?: Id
  studentName?: string
  parentId?: Id
  parentName?: string
  templateId?: Id
  content?: string
  status?: string
  sendTime?: string
  readTime?: string
  backgroundUrl?: string
  logoUrl?: string
}

export interface SendStatisticsItem {
  targetId?: Id
  targetName?: string
  shouldSendCount?: number
  actualSendCount?: number
  unsentCount?: number
  completionRate?: number
}

export interface SendStatistics {
  targetType?: string
  summary?: SendStatisticsItem
  records?: SendStatisticsItem[]
}

export interface ReadStatistics {
  shouldSendCount?: number
  actualSendCount?: number
  readCount?: number
  unreadCount?: number
  readRate?: number
}

export interface FeedbackStatistics {
  shouldSendCount?: number
  actualSendCount?: number
  feedbackStudentCount?: number
  noFeedbackCount?: number
  totalFeedbackCount?: number
  feedbackRate?: number
}

export interface StatisticsStudent {
  studentId?: Id
  studentNo?: string
  studentName?: string
  collegeName?: string
  className?: string
  counselorName?: string
  sendStatus?: string
  readStatus?: string
  sendTime?: string
  readTime?: string
}
