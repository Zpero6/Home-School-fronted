import { authStorage } from '@/utils/storage'
import type { QueryValue } from '@/utils/format'
import { compactObject } from '@/utils/format'

interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

type Channel = 'admin' | 'parent'
type Params = Record<string, QueryValue>

interface RequestOptions {
  method?: string
  params?: Params
  body?: unknown
  channel?: Channel
  responseType?: 'json' | 'blob'
}

export class ApiError extends Error {
  status: number
  code?: number

  constructor(message: string, status: number, code?: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

function tokenOf(channel: Channel) {
  return channel === 'parent' ? authStorage.getParentToken() : authStorage.getAdminToken()
}

function withParams(path: string, params?: Params) {
  const url = new URL(`/api/v1${path}`, window.location.origin)
  Object.entries(compactObject(params || {})).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach((item) => url.searchParams.append(key, String(item)))
    } else {
      url.searchParams.set(key, String(value))
    }
  })
  return `${url.pathname}${url.search}`
}

function preserveUnsafeIntegers(json: string) {
  return json.replace(/([:\[,]\s*)(-?\d{16,})(?=\s*[,}\]])/g, (_match, prefix: string, value: string) => {
    const absolute = value.startsWith('-') ? value.slice(1) : value
    if (absolute.length < 16 || BigInt(absolute) <= BigInt(Number.MAX_SAFE_INTEGER)) {
      return `${prefix}${value}`
    }
    return `${prefix}"${value}"`
  })
}

async function parseJson(response: Response) {
  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) return null
  const text = await response.text()
  return JSON.parse(preserveUnsafeIntegers(text)) as ApiResponse<unknown>
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', params, body, channel = 'admin', responseType = 'json' } = options
  const headers = new Headers()
  const token = tokenOf(channel)

  if (token) headers.set('Authorization', `Bearer ${token}`)

  const init: RequestInit = { method, headers }
  if (body instanceof FormData) {
    init.body = body
  } else if (body !== undefined) {
    headers.set('Content-Type', 'application/json')
    init.body = JSON.stringify(body)
  }

  const response = await fetch(withParams(path, params), init)

  if (responseType === 'blob') {
    if (!response.ok) {
      const payload = await parseJson(response)
      throw new ApiError(payload?.message || `请求失败：${response.status}`, response.status, payload?.code)
    }
    return (await response.blob()) as T
  }

  const payload = await parseJson(response)
  if (!response.ok) {
    throw new ApiError(payload?.message || `请求失败：${response.status}`, response.status, payload?.code)
  }

  if (payload && payload.code !== 200) {
    throw new ApiError(payload.message || '业务处理失败', response.status, payload.code)
  }

  return payload?.data as T
}

export async function download(path: string, filename: string, params?: Params) {
  const blob = await request<Blob>(path, { params, responseType: 'blob' })
  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = objectUrl
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(objectUrl)
}
