import { Button } from '@/components/ui/button'
import { useQueryClient } from '@tanstack/react-query'
import { ExternalLink, RefreshCw } from 'lucide-react'
import { API_BASE, useApi, type Row } from '@/lib/api'
import { Header, Panel, DataBlock } from '@/components/common'
export default function Settings() {
  const queryClient = useQueryClient()
  const health = useApi<Row>('/health')
  const status = useApi<Row>('/api/predictions/status')
  return (
    <>
      <Header
        title="Help & data"
        description="Understand the data source and refresh your planning workspace."
      />
      <Panel title="Data source">
        <p className="text-sm leading-relaxed text-slate-700">
          This application uses a historical retail sales dataset with saved demand forecasts and
          inventory simulations. It is not connected to a live warehouse, point-of-sale system or
          suppliers.
        </p>
        <DataBlock query={status}>
          {(s) => (
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-muted-foreground">Historical records through</dt>
                <dd className="mt-1 font-semibold">{s.last_historical_date ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Next supported forecast week</dt>
                <dd className="mt-1 font-semibold">{s.next_prediction_date ?? '—'}</dd>
              </div>
            </dl>
          )}
        </DataBlock>
      </Panel>
      <Panel title="Connection">
        <DataBlock query={health}>
          {() => <p className="text-sm font-medium text-emerald-700">Backend is responding.</p>}
        </DataBlock>
        <Button
          className="mt-4"
          variant="outline"
          onClick={() => {
            void queryClient.invalidateQueries()
          }}
        >
          <RefreshCw size={16} /> Refresh data
        </Button>
        <details className="mt-5 border-t pt-4">
          <summary className="cursor-pointer text-sm font-medium">Connection details</summary>
          <p className="my-3 break-all text-sm text-muted-foreground">{API_BASE}</p>
          <Button asChild variant="outline" size="sm">
            <a href={API_BASE + '/docs'} target="_blank" rel="noreferrer">
              <ExternalLink size={15} /> API documentation
            </a>
          </Button>
        </details>
      </Panel>
    </>
  )
}
