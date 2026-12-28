import { NativeSelect } from '@/components/ui/native-select'
import { useState } from 'react'
import { CalendarDays, CircleDollarSign, TrendingUp } from 'lucide-react'
import { useApi, number, money, type Row, type PageData, type Filters as F } from '@/lib/api'
import { Filters } from '@/components/Filters'
import { Header, Metric, Panel, DataBlock, Records } from '@/components/common'
import { DemandNav } from '@/components/Planning'
import { TrendChart } from '@/components/Charts'

export default function Sales() {
  const [filters, setFilters] = useState<F>({})
  const [page, setPage] = useState(1)
  const [frequency, setFrequency] = useState('weekly')
  const summary = useApi<Row>('/api/sales/summary', filters)
  const trend = useApi<Row[]>('/api/sales/trend', { ...filters, frequency })
  const records = useApi<PageData>('/api/sales', { ...filters, page, limit: 15 })
  return (
    <>
      <Header
        title="Demand planning"
        description="Review historical sales to understand demand patterns."
      />
      <DemandNav active="sales" />
      <Filters
        value={filters}
        onChange={(f) => {
          setFilters(f)
          setPage(1)
        }}
      />
      <DataBlock query={summary}>
        {(s) => (
          <div className="grid gap-4 sm:grid-cols-3">
            <Metric
              label="Total recorded sales"
              value={money(s.total_sales)}
              icon={<CircleDollarSign />}
            />
            <Metric
              label="Average weekly sales"
              value={money(s.average_weekly_sales)}
              icon={<TrendingUp />}
            />
            <Metric label="Weeks covered" value={number(s.total_weeks)} icon={<CalendarDays />} />
          </div>
        )}
      </DataBlock>
      <Panel
        title="Sales history"
        action={
          <NativeSelect
            aria-label="Aggregation frequency"
            value={frequency}
            onChange={(e) => setFrequency(e.target.value)}
          >
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </NativeSelect>
        }
      >
        <DataBlock query={trend}>
          {(d) => (
            <TrendChart
              data={d}
              series={[{ key: 'Total_Sales', label: 'Recorded sales', color: '#2563c9' }]}
            />
          )}
        </DataBlock>
      </Panel>
      <Panel title="Weekly sales records">
        <Records
          query={records}
          columns={[
            { key: 'Store', label: 'Store' },
            { key: 'Dept', label: 'Department' },
            { key: 'Date', label: 'Week' },
            { key: 'Weekly_Sales', label: 'Recorded sales', format: money, numeric: true },
          ]}
          onPage={setPage}
        />
      </Panel>
    </>
  )
}
