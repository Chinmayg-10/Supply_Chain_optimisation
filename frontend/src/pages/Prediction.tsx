import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { NativeSelect } from '@/components/ui/native-select'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { ArrowRight, CalendarDays, ChevronDown, CircleDollarSign, Package } from 'lucide-react'
import { api, useApi, money, number, type Row, type Params } from '@/lib/api'
import { Header, Panel, DataBlock, ErrorBox } from '@/components/common'
import { DemandNav, Note } from '@/components/Planning'
import { StoreDept } from '@/components/Filters'

type Form = {
  store_id?: number
  dept_id?: number
  temperature: string
  fuel_price: string
  cpi: string
  unemployment: string
  markdown1: string
  markdown2: string
  markdown3: string
  markdown4: string
  markdown5: string
  is_holiday: boolean
}
const initial: Form = {
  temperature: '',
  fuel_price: '',
  cpi: '',
  unemployment: '',
  markdown1: '',
  markdown2: '',
  markdown3: '',
  markdown4: '',
  markdown5: '',
  is_holiday: false,
}
const fields = [
  ['temperature', 'Expected temperature (°F)', true, undefined],
  ['fuel_price', 'Fuel price ($)', true, 0],
  ['cpi', 'Consumer price index', false, 0.01],
  ['unemployment', 'Unemployment rate (%)', false, 0],
  ['markdown1', 'Promotion 1', false, undefined],
  ['markdown2', 'Promotion 2', false, undefined],
  ['markdown3', 'Promotion 3', false, undefined],
  ['markdown4', 'Promotion 4', false, undefined],
  ['markdown5', 'Promotion 5', false, undefined],
] as const

export default function Prediction() {
  const status = useApi<Row>('/api/predictions/status')
  const [form, setForm] = useState<Form>(initial)
  const [advanced, setAdvanced] = useState(false)
  const mutation = useMutation<Row, Error, Params>({
    mutationFn: async (body) => (await api.post('/api/predictions/predict', body)).data,
  })
  const renderField = ([key, label, required, min]: (typeof fields)[number]) => (
    <label key={key}>
      {label}
      <Input
        type="number"
        step="any"
        min={min}
        required={required}
        value={form[key]}
        placeholder={required ? 'Enter value' : 'Optional'}
        onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
      />
    </label>
  )
  return (
    <>
      <Header
        title="Demand planning"
        description="Estimate sales for one store and department using the next supported week."
      />
      <DemandNav active="predict" />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Panel title="Create a demand forecast">
          <DataBlock query={status}>
            {(s) => (
              <div className="mb-5 flex items-center gap-3 rounded-lg bg-slate-50 p-3">
                <CalendarDays className="text-primary" size={20} />
                <div>
                  <p className="text-xs text-muted-foreground">Forecast week</p>
                  <strong className="text-sm">{s.next_prediction_date ?? 'Unavailable'}</strong>
                </div>
              </div>
            )}
          </DataBlock>
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              if (!status.data?.next_prediction_date || !form.store_id || !form.dept_id) return
              const payload: Params = {
                store_id: form.store_id,
                dept_id: form.dept_id,
                date: status.data.next_prediction_date,
                is_holiday: form.is_holiday,
              }
              for (const [key] of fields) payload[key] = form[key] === '' ? null : Number(form[key])
              mutation.mutate(payload)
            }}
          >
            <fieldset disabled={mutation.isPending} className="grid gap-4 sm:grid-cols-2">
              <StoreDept
                required
                store={form.store_id}
                dept={form.dept_id}
                onChange={(store_id, dept_id) => setForm((p) => ({ ...p, store_id, dept_id }))}
              />
              {fields.slice(0, 2).map(renderField)}
              <label className="sm:col-span-2">
                Holiday week
                <NativeSelect
                  value={String(form.is_holiday)}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, is_holiday: e.target.value === 'true' }))
                  }
                >
                  <option value="false">No</option>
                  <option value="true">Yes</option>
                </NativeSelect>
              </label>
            </fieldset>
            <button
              type="button"
              aria-expanded={advanced}
              onClick={() => setAdvanced((v) => !v)}
              className="flex items-center justify-between rounded-lg border px-3 py-3 text-sm font-medium hover:bg-slate-50"
            >
              Optional promotion & economic inputs
              <ChevronDown size={17} className={advanced ? 'rotate-180' : ''} />
            </button>
            {advanced && (
              <fieldset disabled={mutation.isPending} className="grid gap-3 sm:grid-cols-2">
                <p className="text-xs text-muted-foreground sm:col-span-2">
                  Leave unknown optional values blank to use the backend’s missing-value handling.
                </p>
                {fields.slice(2).map(renderField)}
              </fieldset>
            )}
            <div className="flex flex-wrap gap-2">
              <Button
                type="submit"
                disabled={
                  !status.data?.next_prediction_date ||
                  mutation.isPending ||
                  !form.store_id ||
                  !form.dept_id
                }
              >
                {mutation.isPending ? 'Forecasting…' : 'Get demand forecast'}{' '}
                <ArrowRight size={16} />
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={mutation.isPending}
                onClick={() => {
                  setForm(initial)
                  mutation.reset()
                }}
              >
                Clear
              </Button>
            </div>
          </form>
          {mutation.isError && <ErrorBox error={mutation.error} />}
        </Panel>
        <Panel title="Expected demand" description="Your latest submitted forecast.">
          {mutation.data ? (
            <>
              <p className="mb-4 text-sm text-muted-foreground">
                Store {mutation.data.store_id} · Department {mutation.data.dept_id} ·{' '}
                {mutation.data.date}
              </p>
              <div className="rounded-xl bg-blue-50 p-5">
                <div className="flex items-center gap-2 text-sm text-primary">
                  <CircleDollarSign size={17} /> Expected weekly sales
                </div>
                <strong className="mt-2 block text-3xl tracking-tight text-primary">
                  {money(mutation.data.predicted_weekly_sales)}
                </strong>
              </div>
              <div className="mt-3 rounded-xl border p-5">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Package size={17} /> Estimated unit demand
                </div>
                <strong className="mt-2 block text-2xl">
                  {number(mutation.data.estimated_weekly_demand, 2)}
                </strong>
                <p className="mt-1 text-xs text-muted-foreground">
                  Assumed selling price: {money(mutation.data.assumed_unit_price)}
                </p>
              </div>
              <Button asChild variant="outline" className="mt-4 w-full">
                <Link to="/inventory">
                  Explore saved stock plan <ArrowRight size={16} />
                </Link>
              </Button>
              <p className="mt-2 text-xs text-muted-foreground">
                This custom forecast does not modify the saved inventory plan.
              </p>
            </>
          ) : (
            <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-center text-sm text-muted-foreground">
              <Package size={32} className="text-slate-300" />
              <p>Enter the required details to see expected sales and estimated demand.</p>
            </div>
          )}
        </Panel>
      </div>
      <Note>
        This project forecasts the next week after the historical dataset, not today's date. Custom
        forecasts are estimates and do not update saved reports.
      </Note>
    </>
  )
}
