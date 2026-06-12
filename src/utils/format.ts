export type QueryValue = string | number | boolean | null | undefined | Array<string | number>

export function compactObject<T extends Record<string, QueryValue>>(source: T) {
  return Object.fromEntries(
    Object.entries(source).filter(([, value]) => {
      if (Array.isArray(value)) return value.length > 0
      return value !== '' && value !== null && value !== undefined
    }),
  )
}

export function formatDateTime(value?: string | null) {
  if (!value) return '-'
  return value.replace('T', ' ').slice(0, 16)
}

export function statusText(value?: string | number | null) {
  const text = String(value ?? '')
  const map: Record<string, string> = {
    SENT: '已发送',
    FAILED: '发送失败',
    READ: '已查阅',
    UNREAD: '未查阅',
    SUCCESS: '成功',
    ACTIVE: '在读',
    GRADUATED: '毕业',
    SUSPENDED: '休学',
    DROPPED: '退学',
    '1': '是',
    '0': '否',
  }
  return map[text] || text || '-'
}

export function percent(value?: number | null) {
  if (value === null || value === undefined) return '-'
  return `${Number(value).toFixed(2)}%`
}

export function toDateTimeInput(value?: string | null) {
  if (!value) return ''
  return value.slice(0, 16)
}
