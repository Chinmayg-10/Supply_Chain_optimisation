import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, CircleDollarSign, TrendingUp, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { NativeSelect } from '@/components/ui/native-select'
import { useApi, number, money, type Row, type PageData, type Filters as F } from '@/lib/api'
import { Filters } from '@/components/Filters'
import { Header, Metric, Panel, DataBlock, Records } from '@/components/common'
import { DemandNav, Period } from '@/components/Planning'
import { TrendChart } from '@/components/Charts'

export default function Forecasts() {
  const [filters, setFilters] = useState<F>({})
  const [page, setPage] = useState(1)
  const [frequency, setFrequency] = useState('weekly')
  const summary = useApi<Row>('/api/forecasts/summary', filters)
  const trend = useApi<Row[]>('/api/forecasts/trend', { ...filters, frequency })
  const records = useApi<PageData>('/api/forecasts', { ...filters, page, limit: 15 })
  return (
    <>
      <Header
        title="Demand planning"
        description="See expected sales by store, department and week."
        action={
          <Button asChild>
            <Link to="/predict">
              <Plus size={17} /> New forecast
            </Link>
          </Button>
        }
      />
      <DemandNav active="forecast" />
      <Filters
        value={filters}
        onChange={(f) => {
          setFilters(f)
          setPage(1)
        }}
      />
      <DataBlock query={summary}>
        {(s) => (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <Metric
                label="Expected sales"
                value={money(s.total_forecasted_sales)}
                icon={<CircleDollarSign />}
                tone="green"
              />
              <Metric
                label="Average weekly forecast"
                value={money(s.average_weekly_forecast)}
                icon={<TrendingUp />}
              />
              <Metric
                label="Weeks covered"
                value={number(s.forecast_weeks)}
                icon={<CalendarDays />}
              />
            </div>
            <Period start={s.forecast_start} end={s.forecast_end} />
          </>
        )}
      </DataBlock>
      <Panel
        title="Expected sales trend"
        action={
          <NativeSelect
            aria-label="Aggregation frequency"
            value={frequency}
            onChange={(e) => setFrequency(e.target.value)}
          >
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </NativeSelect>
        }
      >
        <DataBlock query={trend}>
          {(rows) => (
            <TrendChart
              data={rows}
              series={[{ key: 'Predicted_Sales', label: 'Expected sales', color: '#2563c9' }]}
            />
          )}
        </DataBlock>
      </Panel>
      <Panel
        title="Weekly demand plan"
        description="Forecast sales in USD. These are estimates, not actual sales."
      >
        <Records
          query={records}
          onPage={setPage}
          columns={[
            { key: 'Store', label: 'Store' },
            { key: 'Dept', label: 'Department' },
            { key: 'Date', label: 'Week' },
            {
              key: 'Predicted_Weekly_Sales',
              label: 'Expected sales',
              format: money,
              numeric: true,
            },
          ]}
        />
      </Panel>
      <div className="flex items-center justify-end">
        <Button asChild variant="outline">
          <Link to="/inventory">Plan stock for forecasted demand</Link>
        </Button>
      </div>
    </>
  )
}
