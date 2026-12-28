import { Link } from 'react-router-dom'
import { ArrowRight, Package, Store, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useApi, money, number, type Row, type PageData } from '@/lib/api'
import { DataBlock, Header, Metric, Panel, Table } from '@/components/common'
import { TrendChart } from '@/components/Charts'
import { ActionLink, Note, Period, units } from '@/components/Planning'

export default function Dashboard() {
  const summary = useApi<Row>('/api/dashboard/summary')
  const forecast = useApi<Row>('/api/forecasts/summary')
  const demand = useApi<Row[]>('/api/forecasts/trend', { frequency: 'weekly' })
  const inventory = useApi<Row>('/api/inventory/summary')
  const preview = useApi<PageData>(
    '/api/inventory',
    {
      page: 1,
      limit: 5,
      start_date: forecast.data?.forecast_start,
      end_date: forecast.data?.forecast_start,
    },
    !!forecast.data?.forecast_start,
  )

  return (
    <>
      <Header
        title="Supply chain overview"
        description="Review expected demand and prepare your stock plan."
        action={
          <Button asChild>
            <Link to="/forecasts">
              View demand plan <ArrowRight size={16} />
            </Link>
          </Button>
        }
      />
      <DataBlock query={forecast}>
        {(f) => <Period start={f.forecast_start} end={f.forecast_end} />}
      </DataBlock>
      <div className="grid gap-4 sm:grid-cols-3">
        <DataBlock query={forecast}>
          {(f) => (
            <Metric
              label="Expected sales"
              value={money(f.total_forecasted_sales)}
              icon={<TrendingUp />}
              detail="Across the saved forecast period"
            />
          )}
        </DataBlock>
        <DataBlock query={inventory}>
          {(s) => (
            <Metric
              label="Estimated unit demand"
              value={number(s.total_estimated_demand)}
              icon={<Package />}
              tone="green"
              detail="Based on assumed selling price"
            />
          )}
        </DataBlock>
        <DataBlock query={summary}>
          {(s) => (
            <Metric
              label="Stores in dataset"
              value={number(s.total_stores)}
              icon={<Store />}
              detail={number(s.total_departments) + ' departments'}
            />
          )}
        </DataBlock>
      </div>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.9fr)_minmax(270px,1fr)]">
        <Panel
          title="Demand outlook"
          description="Expected weekly sales across all stores."
          action={<ActionLink to="/forecasts">Explore</ActionLink>}
        >
          <DataBlock query={demand}>
            {(rows) => (
              <TrendChart
                data={rows}
                series={[{ key: 'Predicted_Sales', label: 'Expected sales', color: '#2563c9' }]}
              />
            )}
          </DataBlock>
        </Panel>
        <Panel
          title="Stock planning"
          description="Average recommended levels per store, department and week."
        >
          <DataBlock query={inventory}>
            {(s) => (
              <dl className="divide-y">
                {[
                  ['Buffer stock', units(s.average_safety_stock)],
                  ['Reorder when stock reaches', units(s.average_reorder_point)],
                  ['Target stock level', units(s.average_target_inventory)],
                ].map(([label, value]) => (
                  <div className="py-4 first:pt-1" key={label}>
                    <dt className="text-sm text-muted-foreground">{label}</dt>
                    <dd className="mt-1 text-xl font-semibold tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </DataBlock>
          <Button asChild variant="outline" className="mt-4 w-full">
            <Link to="/inventory">
              Open inventory plan <ArrowRight size={16} />
            </Link>
          </Button>
        </Panel>
      </div>
      <Panel
        title="Stock plan preview"
        description={
          forecast.data?.forecast_start
            ? 'Recommended levels for the first forecast week (' +
              forecast.data.forecast_start +
              ').'
            : 'Recommended levels for the first forecast week.'
        }
        action={<ActionLink to="/inventory">View all</ActionLink>}
      >
        <DataBlock query={forecast}>
          {(f) =>
            f.forecast_start ? (
              <DataBlock query={preview}>
                {(p) => (
                  <Table
                    rows={p.data}
                    columns={[
                      { key: 'Store', label: 'Store' },
                      { key: 'Dept', label: 'Department' },
                      {
                        key: 'Estimated_Weekly_Demand',
                        label: 'Demand (units)',
                        format: number,
                        numeric: true,
                      },
                      {
                        key: 'Reorder_Point',
                        label: 'Reorder point',
                        format: number,
                        numeric: true,
                      },
                      {
                        key: 'Target_Inventory',
                        label: 'Target stock',
                        format: number,
                        numeric: true,
                      },
                    ]}
                  />
                )}
              </DataBlock>
            ) : (
              <p className="text-sm text-muted-foreground">No forecast weeks available.</p>
            )
          }
        </DataBlock>
      </Panel>
      <Note>
        Planning uses historical retail data and estimated inventory requirements, not current
        warehouse balances. Check actual stock before placing any order.
      </Note>
    </>
  )
}
