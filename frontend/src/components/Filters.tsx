import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { NativeSelect } from '@/components/ui/native-select'
import { useState } from 'react'
import { ChevronDown, RotateCcw } from 'lucide-react'
import { useApi, type Filters as FilterValues, type Row } from '../lib/api'
import { errorMessage } from '../lib/api'

export function StoreDept({
  store,
  dept,
  onChange,
  required = false,
}: {
  store?: number
  dept?: number
  onChange: (s?: number, d?: number) => void
  required?: boolean
}) {
  const stores = useApi<Row[]>('/api/stores')
  const departments = useApi<number[]>(
    store ? '/api/stores/' + store + '/departments' : '/api/departments',
  )
  return (
    <>
      <label>
        Store
        <NativeSelect
          required={required}
          value={store ?? ''}
          onChange={(e) => onChange(e.target.value ? Number(e.target.value) : undefined, undefined)}
        >
          <option value="">{required ? 'Select store' : 'All stores'}</option>
          {stores.data?.map((s) => (
            <option key={String(s.Store)} value={String(s.Store)}>
              Store {s.Store}
            </option>
          ))}
        </NativeSelect>
        {stores.isError && (
          <small className="text-xs leading-relaxed text-red-700">
            {errorMessage(stores.error)}
          </small>
        )}
      </label>
      <label>
        Department
        <NativeSelect
          required={required}
          value={dept ?? ''}
          onChange={(e) => onChange(store, e.target.value ? Number(e.target.value) : undefined)}
        >
          <option value="">{required ? 'Select department' : 'All departments'}</option>
          {departments.data?.map((d) => (
            <option key={d} value={d}>
              Department {d}
            </option>
          ))}
        </NativeSelect>
        {departments.isError && (
          <small className="text-xs leading-relaxed text-red-700">
            {errorMessage(departments.error)}
          </small>
        )}
      </label>
    </>
  )
}
export function Filters({
  value,
  onChange,
}: {
  value: FilterValues
  onChange: (v: FilterValues) => void
}) {
  const [draft, setDraft] = useState<FilterValues>(value)
  const [advanced, setAdvanced] = useState(false)
  const invalid = !!(draft.start_date && draft.end_date && draft.start_date > draft.end_date)
  const usesAdvanced = !!(value.start_date || value.end_date || value.is_holiday !== undefined)
  return (
    <form
      className="rounded-xl border bg-card p-4 sm:p-5"
      onSubmit={(e) => {
        e.preventDefault()
        if (!invalid) onChange(draft)
      }}
    >
      <div className="grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_auto_auto]">
        <StoreDept
          store={draft.store_id}
          dept={draft.dept_id}
          onChange={(store_id, dept_id) => setDraft((o) => ({ ...o, store_id, dept_id }))}
        />
        <Button
          type="button"
          variant="outline"
          aria-expanded={advanced}
          onClick={() => setAdvanced((v) => !v)}
        >
          {usesAdvanced ? 'Date filters applied' : 'More filters'}{' '}
          <ChevronDown size={16} className={advanced ? 'rotate-180' : ''} />
        </Button>
        <div className="flex gap-2">
          <Button type="submit" disabled={invalid} className="flex-1">
            Apply
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Reset filters"
            onClick={() => {
              setDraft({})
              onChange({})
            }}
          >
            <RotateCcw size={16} />
          </Button>
        </div>
      </div>
      {advanced && (
        <div className="mt-4 grid gap-3 border-t pt-4 sm:grid-cols-3">
          <label>
            From
            <Input
              type="date"
              value={draft.start_date ?? ''}
              onChange={(e) => setDraft((o) => ({ ...o, start_date: e.target.value || undefined }))}
            />
          </label>
          <label>
            To
            <Input
              type="date"
              value={draft.end_date ?? ''}
              onChange={(e) => setDraft((o) => ({ ...o, end_date: e.target.value || undefined }))}
            />
          </label>
          <label>
            Holiday weeks
            <NativeSelect
              value={draft.is_holiday === undefined ? '' : String(draft.is_holiday)}
              onChange={(e) =>
                setDraft((o) => ({
                  ...o,
                  is_holiday: e.target.value === '' ? undefined : e.target.value === 'true',
                }))
              }
            >
              <option value="">All weeks</option>
              <option value="true">Holiday</option>
              <option value="false">Non-holiday</option>
            </NativeSelect>
          </label>
        </div>
      )}
      {invalid && (
        <p className="mt-2 text-sm text-red-700">Start date must be before or equal to end date.</p>
      )}
    </form>
  )
}
