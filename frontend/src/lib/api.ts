import axios from 'axios'
import { useQuery } from '@tanstack/react-query'

export type Value = string | number | boolean | null | undefined
export type Row = Record<string, Value>
export type Params = Record<string, Value>
export type PageData = {
  total_records: number
  page: number
  limit: number
  total_pages: number
  data: Row[]
}
export type Filters = {
  store_id?: number
  dept_id?: number
  start_date?: string
  end_date?: string
  is_holiday?: boolean
}
export const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(
  /\/$/,
  '',
)
export const APP_NAME = import.meta.env.VITE_APP_NAME || 'SupplyChain AI'
export const api = axios.create({ baseURL: API_BASE, timeout: 60000 })
export function useApi<T>(path: string, params: Params = {}, enabled = true) {
  return useQuery<T, Error>({
    queryKey: [path, params],
    queryFn: async () => (await api.get<T>(path, { params })).data,
    enabled,
    retry: 1,
    staleTime: 60000,
  })
}
export function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail))
      return detail
        .map((x: { loc?: string[]; msg?: string }) =>
          [x.loc?.join('.'), x.msg].filter(Boolean).join(': '),
        )
        .join('; ')
    if (error.response)
      return (
        'API returned HTTP ' + error.response.status + '. Check the FastAPI terminal for details.'
      )
    return (
      'Unable to reach the backend. Confirm FastAPI is running at ' +
      API_BASE +
      ' and CORS allows this frontend.'
    )
  }
  return error instanceof Error ? error.message : 'An unexpected error occurred.'
}
export const money = (v: Value) =>
  typeof v === 'number'
    ? new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
      }).format(v)
    : '—'
export const number = (v: Value, digits = 0) =>
  typeof v === 'number' ? v.toLocaleString('en-US', { maximumFractionDigits: digits }) : '—'
export const percent = (v: Value) => (typeof v === 'number' ? number(v, 2) + '%' : '—')
export const compact = (v: Value) =>
  typeof v === 'number'
    ? new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(v)
    : '—'
export function downloadReport(path: string, params: Params = {}) {
  return api.get<Blob>(path, { params, responseType: 'blob' }).then((res) => {
    const disposition = res.headers['content-disposition']
    const name =
      typeof disposition === 'string' ? disposition.match(/filename="?([^";]+)"?/)?.[1] : undefined
    const safeName = name?.replace(/[/\\]/g, '_') || path.split('/').pop() + '.csv'
    const url = URL.createObjectURL(res.data)
    const link = document.createElement('a')
    link.href = url
    link.download = safeName
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  })
}
