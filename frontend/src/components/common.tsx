import type { ReactNode } from 'react'
import { AlertCircle, ArrowLeft, ArrowRight, Database, LoaderCircle, RefreshCw } from 'lucide-react'
import type { UseQueryResult } from '@tanstack/react-query'
import { errorMessage, number, type Value, type Row, type PageData } from '@/lib/api'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert'
import {
  Table as UITable,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table'

type HeaderProps = {
  eyebrow?: string
  title: string
  description: string
  action?: ReactNode
}

export function Header({ eyebrow, title, description, action }: HeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4 sm:items-end">
      <div>
        {eyebrow && (
          <p className="mb-2 text-xs font-bold tracking-wider text-primary uppercase">{eyebrow}</p>
        )}
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  )
}

export function Panel({
  title,
  description,
  action,
  children,
  className,
}: {
  title?: string
  description?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <Card className={className}>
      {(title || action) && (
        <CardHeader className="gap-3 px-4 pt-5 sm:px-6 sm:pt-6">
          <div className="min-w-0 flex-1">
            {title && <CardTitle>{title}</CardTitle>}
            {description && <CardDescription>{description}</CardDescription>}
          </div>
          {action && <div className="max-w-[45%] shrink-0">{action}</div>}
        </CardHeader>
      )}
      <CardContent className={cn('px-4 pb-5 sm:px-6 sm:pb-6', !title && !action && 'pt-5')}>
        {children}
      </CardContent>
    </Card>
  )
}

const toneStyles = {
  blue: 'bg-blue-50 text-primary',
  green: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
  violet: 'bg-violet-50 text-violet-700',
}

export function Metric({
  label,
  value,
  icon,
  detail,
  tone = 'blue',
}: {
  label: string
  value: ReactNode
  icon: ReactNode
  detail?: string
  tone?: keyof typeof toneStyles
}) {
  return (
    <Card className="gap-2 p-4 sm:p-5">
      <div className="flex min-h-9 items-center justify-between gap-2 text-xs font-semibold text-muted-foreground sm:text-sm">
        <span>{label}</span>
        <span
          className={cn(
            'grid size-9 shrink-0 place-items-center rounded-xl [&>svg]:size-5',
            toneStyles[tone],
          )}
        >
          {icon}
        </span>
      </div>
      <strong className="text-2xl leading-tight font-bold tracking-tight break-words tabular-nums lg:text-[28px]">
        {value}
      </strong>
      {detail && <small className="text-xs leading-relaxed text-muted-foreground">{detail}</small>}
    </Card>
  )
}

const stateClass =
  'flex min-h-32 flex-col items-center justify-center gap-3 text-sm text-muted-foreground [&>svg]:text-slate-400'
export function Loading() {
  return (
    <div className={stateClass} role="status">
      <LoaderCircle className="animate-spin motion-reduce:animate-none" size={22} />
      <span>Loading data…</span>
    </div>
  )
}
export function Empty({ text = 'No records match these filters.' }: { text?: string }) {
  return (
    <div className={stateClass}>
      <Database size={24} />
      <span>{text}</span>
    </div>
  )
}
export function ErrorBox({ error, retry }: { error: unknown; retry?: () => void }) {
  return (
    <Alert variant="destructive" className="my-3 break-words">
      <AlertCircle />
      <div className="min-w-0">
        <AlertTitle>Unable to load data</AlertTitle>
        <AlertDescription>{errorMessage(error)}</AlertDescription>
        {retry && (
          <Button variant="outline" size="sm" className="mt-3" onClick={retry}>
            <RefreshCw size={14} />
            Retry
          </Button>
        )}
      </div>
    </Alert>
  )
}
export function DataBlock<T>({
  query,
  children,
}: {
  query: UseQueryResult<T, Error>
  children: (data: T) => ReactNode
}) {
  if (query.isPending) return <Loading />
  if (query.isError)
    return (
      <ErrorBox
        error={query.error}
        retry={() => {
          void query.refetch()
        }}
      />
    )
  return <>{children(query.data)}</>
}
export type Column = {
  key: string
  label: string
  format?: (value: Value) => ReactNode
  numeric?: boolean
  render?: (row: Row) => ReactNode
}
export function Table({ rows, columns }: { rows: Row[]; columns: Column[] }) {
  if (!rows.length) return <Empty />
  return (
    <UITable>
      <TableHeader>
        <TableRow>
          {columns.map((c) => (
            <TableHead className={c.numeric ? 'text-right tabular-nums' : undefined} key={c.key}>
              {c.label}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((r, i) => (
          <TableRow key={i}>
            {columns.map((c) => (
              <TableCell className={c.numeric ? 'text-right tabular-nums' : undefined} key={c.key}>
                {c.render
                  ? c.render(r)
                  : c.format
                    ? c.format(r[c.key])
                    : typeof r[c.key] === 'boolean'
                      ? r[c.key]
                        ? 'Yes'
                        : 'No'
                      : (r[c.key] ?? '—')}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </UITable>
  )
}
export function Pagination({ data, onPage }: { data: PageData; onPage: (page: number) => void }) {
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
      <span>
        {data.total_records
          ? number((data.page - 1) * data.limit + 1) +
            '–' +
            number(Math.min(data.page * data.limit, data.total_records))
          : '0'}{' '}
        of {number(data.total_records)} records
      </span>
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          className="size-8"
          disabled={data.page <= 1}
          onClick={() => onPage(data.page - 1)}
          aria-label="Previous page"
        >
          <ArrowLeft size={16} />
        </Button>
        <span>
          Page {data.page} / {Math.max(data.total_pages, 1)}
        </span>
        <Button
          variant="outline"
          size="icon"
          className="size-8"
          disabled={data.page >= data.total_pages}
          onClick={() => onPage(data.page + 1)}
          aria-label="Next page"
        >
          <ArrowRight size={16} />
        </Button>
      </div>
    </div>
  )
}
export function Records({
  query,
  columns,
  onPage,
}: {
  query: UseQueryResult<PageData, Error>
  columns: Column[]
  onPage: (page: number) => void
}) {
  return (
    <DataBlock query={query}>
      {(data) => (
        <>
          <Table rows={data.data} columns={columns} />
          <Pagination data={data} onPage={onPage} />
        </>
      )}
    </DataBlock>
  )
}
