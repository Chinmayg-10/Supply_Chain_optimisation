import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { ArrowRight, Package, ShieldCheck, Truck, Boxes, SlidersHorizontal, X } from 'lucide-react'
import { api, useApi, number, type Row, type PageData, type Filters as F } from '@/lib/api'
import { Filters, StoreDept } from '@/components/Filters'
import {
  Header,
  Metric,
  Panel,
  DataBlock,
  Records,
  Table,
  ErrorBox,
  type Column,
} from '@/components/common'
import { Note, units } from '@/components/Planning'
import { checkStock } from '@/lib/stock'

type InventoryForm = {
  average_unit_price: number
  lead_time_weeks: number
  service_level: number
  review_period_weeks: number
  store_id?: number
  dept_id?: number
}
type SimResult = {
  parameters: InventoryForm
  total_recommendations: number
  summary: Row
  data: Row[]
}
const columns: Column[] = [
  { key: 'Store', label: 'Store' },
  { key: 'Dept', label: 'Department' },
  { key: 'Date', label: 'Week' },
  { key: 'Estimated_Weekly_Demand', label: 'Demand (units)', format: number, numeric: true },
  { key: 'Safety_Stock', label: 'Buffer stock', format: number, numeric: true },
  { key: 'Reorder_Point', label: 'Reorder point', format: number, numeric: true },
  { key: 'Target_Inventory', label: 'Target stock', format: number, numeric: true },
]

function StockCheck({ row, onClose }: { row: Row; onClose: () => void }) {
  const [position, setPosition] = useState('')
  const reorder = row.Reorder_Point
  const target = row.Target_Inventory
  const available =
    typeof reorder === 'number' &&
    typeof target === 'number' &&
    Number.isFinite(reorder) &&
    Number.isFinite(target) &&
    reorder >= 0 &&
    target >= reorder
  const result = checkStock(position, reorder, target)

  return (
    <Panel
      title="Check replenishment"
      description={'Store ' + row.Store + ' · Department ' + row.Dept + ' · Week ' + row.Date}
      action={
        <Button variant="ghost" size="icon" aria-label="Close stock check" onClick={onClose}>
          <X size={18} />
        </Button>
      }
    >
      {available ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg bg-slate-50 p-4">
              <div className="text-sm text-muted-foreground">Reorder point</div>
              <strong className="mt-1 block text-xl">{units(reorder)}</strong>
            </div>
            <div className="rounded-lg bg-slate-50 p-4">
              <div className="text-sm text-muted-foreground">Target stock</div>
              <strong className="mt-1 block text-xl">{units(target)}</strong>
            </div>
          </div>
          <label className="mt-4 max-w-sm">
            Inventory position (units)
            <Input
              type="number"
              step="1"
              value={position}
              placeholder="Enter actual inventory position"
              onChange={(e) => setPosition(e.target.value)}
            />
          </label>
          <p className="mt-2 text-xs text-muted-foreground">
            On-hand stock + open inbound orders − backorders, for this store and department.
          </p>
          {result && (
            <div
              role="status"
              className={
                result.needsOrder
                  ? 'mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-950'
                  : 'mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950'
              }
            >
              <strong>
                {result.needsOrder ? 'Replenishment suggested' : 'No reorder triggered'}
              </strong>
              <p className="mt-1 text-sm">
                {result.needsOrder
                  ? 'Estimated order quantity to reach target: ' +
                    number(result.quantity) +
                    ' units.'
                  : 'Your inventory position is above the reorder point.'}
              </p>
              <p className="mt-2 text-xs">
                Planning guidance only. Confirm pack sizes, supplier constraints and current stock
                before ordering.
              </p>
            </div>
          )}
        </>
      ) : (
        <p className="text-sm text-muted-foreground">
          A valid reorder point and target stock are required for this check.
        </p>
      )}
    </Panel>
  )
}

function Scenario({ defaults }: { defaults: Row }) {
  const initial: InventoryForm = {
    average_unit_price: Number(defaults.average_unit_price),
    lead_time_weeks: Number(defaults.lead_time_weeks),
    service_level: Number(defaults.service_level),
    review_period_weeks: Number(defaults.review_period_weeks),
  }
  const [form, setForm] = useState(initial)
  const sim = useMutation<SimResult, Error, InventoryForm>({
    mutationFn: async (body) => (await api.post('/api/inventory/simulate', body)).data,
  })
  const valid =
    Number.isFinite(form.average_unit_price) &&
    form.average_unit_price >= 0.01 &&
    Number.isInteger(form.lead_time_weeks) &&
    form.lead_time_weeks >= 1 &&
    form.lead_time_weeks <= 52 &&
    Number.isFinite(form.service_level) &&
    form.service_level >= 0.5 &&
    form.service_level <= 0.999 &&
    Number.isInteger(form.review_period_weeks) &&
    form.review_period_weeks >= 1 &&
    form.review_period_weeks <= 52
  const change = (key: keyof InventoryForm, value: number) =>
    setForm((p) => ({ ...p, [key]: value }))
  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (valid) sim.mutate(form)
        }}
        className="flex flex-col gap-4"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StoreDept
            store={form.store_id}
            dept={form.dept_id}
            onChange={(store_id, dept_id) => setForm((p) => ({ ...p, store_id, dept_id }))}
          />
          <label>
            Average selling price ($)
            <Input
              type="number"
              min=".01"
              step=".01"
              required
              value={Number.isFinite(form.average_unit_price) ? form.average_unit_price : ''}
              onChange={(e) => change('average_unit_price', e.target.valueAsNumber)}
            />
          </label>
          <label>
            Supplier lead time (weeks)
            <Input
              type="number"
              min="1"
              max="52"
              required
              value={Number.isFinite(form.lead_time_weeks) ? form.lead_time_weeks : ''}
              onChange={(e) => change('lead_time_weeks', e.target.valueAsNumber)}
            />
          </label>
          <label>
            Target availability (%)
            <Input
              type="number"
              min="50"
              max="99.9"
              step=".1"
              required
              value={
                Number.isFinite(form.service_level)
                  ? Number((form.service_level * 100).toFixed(3))
                  : ''
              }
              onChange={(e) => change('service_level', e.target.valueAsNumber / 100)}
            />
          </label>
          <label>
            Stock review interval (weeks)
            <Input
              type="number"
              min="1"
              max="52"
              required
              value={Number.isFinite(form.review_period_weeks) ? form.review_period_weeks : ''}
              onChange={(e) => change('review_period_weeks', e.target.valueAsNumber)}
            />
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={sim.isPending || !valid}>
            {sim.isPending ? 'Calculating…' : 'Calculate stock plan'} <ArrowRight size={16} />
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setForm(initial)
              sim.reset()
            }}
            disabled={sim.isPending}
          >
            Reset assumptions
          </Button>
        </div>
      </form>
      {sim.isError && <ErrorBox error={sim.error} />}
      {sim.data && (
        <div className="mt-5 flex flex-col gap-4 border-t pt-5">
          <h3 className="font-semibold">Scenario results</h3>
          <p className="text-sm text-muted-foreground">
            Calculated for {number(sim.data.total_recommendations)} records using the submitted
            assumptions. Preview of returned records.
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <Metric
              label="Average buffer stock"
              value={number(sim.data.summary.average_safety_stock)}
              icon={<ShieldCheck />}
            />
            <Metric
              label="Average reorder point"
              value={number(sim.data.summary.average_reorder_point)}
              icon={<Truck />}
            />
            <Metric
              label="Average target stock"
              value={number(sim.data.summary.average_target_inventory)}
              icon={<Package />}
            />
          </div>
          <Table rows={sim.data.data} columns={columns} />
        </div>
      )}
    </>
  )
}

export default function Inventory() {
  const [filters, setFilters] = useState<F>({})
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<Row | null>(null)
  const [showScenario, setShowScenario] = useState(false)
  const summary = useApi<Row>('/api/inventory/summary', filters)
  const records = useApi<PageData>('/api/inventory', { ...filters, page, limit: 15 })
  const defaults = useApi<Row>('/api/inventory/parameters', {}, showScenario)
  const check = (row: Row) => {
    setSelected(row)
    window.requestAnimationFrame(() =>
      document
        .getElementById('stock-check')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
    )
  }
  return (
    <>
      <Header
        title="Inventory planning"
        description="Review suggested stock levels and decide when to replenish."
        action={
          <Button
            onClick={() => setShowScenario((v) => !v)}
            variant="outline"
            aria-expanded={showScenario}
          >
            <SlidersHorizontal size={17} />
            {showScenario ? 'Hide scenario' : 'Adjust assumptions'}
          </Button>
        }
      />
      {showScenario && (
        <Panel
          title="What-if stock planning"
          description="Calculate alternative stock targets without changing your saved plan."
        >
          <DataBlock query={defaults}>{(d) => <Scenario defaults={d} />}</DataBlock>
        </Panel>
      )}
      <Filters
        value={filters}
        onChange={(f) => {
          setFilters(f)
          setPage(1)
          setSelected(null)
        }}
      />
      <DataBlock query={summary}>
        {(s) => (
          <div className="grid gap-4 sm:grid-cols-3">
            <Metric
              label="Estimated demand (units)"
              value={number(s.total_estimated_demand)}
              icon={<Boxes />}
              detail="Across selected weeks"
            />
            <Metric
              label="Average reorder point"
              value={number(s.average_reorder_point)}
              icon={<Truck />}
              detail="Per store, department and week"
            />
            <Metric
              label="Average target stock"
              value={number(s.average_target_inventory)}
              icon={<Package />}
              tone="green"
              detail="Per store, department and week"
            />
          </div>
        )}
      </DataBlock>
      {selected && (
        <div id="stock-check" className="scroll-mt-24">
          <StockCheck
            key={[selected.Store, selected.Dept, selected.Date].join('-')}
            row={selected}
            onClose={() => setSelected(null)}
          />
        </div>
      )}
      <Panel
        title="Recommended stock levels"
        description="Select Check stock to compare a recommended level with your inventory position."
      >
        <Records
          query={records}
          onPage={(p) => {
            setPage(p)
            setSelected(null)
          }}
          columns={[
            ...columns,
            {
              key: 'action',
              label: 'Action',
              render: (row) => (
                <Button size="sm" variant="outline" onClick={() => check(row)}>
                  Check stock
                </Button>
              ),
            },
          ]}
        />
      </Panel>
      <Note>
        <strong>How to use this plan:</strong> Buffer stock provides a demand cushion. Reorder point
        indicates when to replenish. Target stock is how much inventory to aim for. Estimates rely
        on assumed selling prices and simulated stock parameters, not actual unit or warehouse
        records.
      </Note>
    </>
  )
}
