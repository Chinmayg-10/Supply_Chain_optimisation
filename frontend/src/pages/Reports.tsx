import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { FileDown, FileSpreadsheet } from 'lucide-react'
import { useMutation } from '@tanstack/react-query'
import { useApi, downloadReport, errorMessage, type Filters as F } from '@/lib/api'
import { Filters } from '@/components/Filters'
import { Header, Panel, DataBlock, Empty } from '@/components/common'
type Report = { name: string; endpoint: string; format: string; filterable: boolean }
const technical =
  /model|feature|error.analysis|metrics|validation|actual.vs.predicted|comparison|performance/i
function reportName(r: Report) {
  const source = r.name + ' ' + r.endpoint
  if (/inventory|stock/i.test(source)) return 'Inventory plan'
  if (/forecast|prediction/i.test(source)) return 'Demand forecast'
  if (/sales/i.test(source)) return 'Historical sales'
  return r.name
}
export default function Reports() {
  const reports = useApi<Report[]>('/api/reports/available')
  const [filters, setFilters] = useState<F>({})
  const download = useMutation<void, Error, Report>({
    mutationFn: (r) => downloadReport(r.endpoint, r.filterable ? filters : {}),
  })
  return (
    <>
      <Header
        title="Reports"
        description="Export sales, demand and stock plans to share with your team."
      />
      <Filters value={filters} onChange={setFilters} />
      <Panel
        title="Business reports"
        description="Downloads use the applied filters when supported."
      >
        <DataBlock query={reports}>
          {(list) => {
            const business = list.filter((r) => !technical.test(r.name + ' ' + r.endpoint))
            return business.length ? (
              <div className="divide-y">
                {business.map((r) => (
                  <div
                    key={r.endpoint}
                    className="flex flex-wrap items-center gap-3 py-4 first:pt-0 last:pb-0"
                  >
                    <span className="grid size-11 place-items-center rounded-xl bg-blue-50 text-primary">
                      <FileSpreadsheet size={21} />
                    </span>
                    <div className="min-w-[150px] flex-1">
                      <h3 className="text-sm font-semibold">{reportName(r)}</h3>
                      <p className="text-xs text-muted-foreground">
                        {r.name !== reportName(r) ? r.name + ' · ' : ''}
                        {r.filterable ? 'Selected stores and dates' : 'Complete dataset'}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={download.isPending}
                      onClick={() => download.mutate(r)}
                    >
                      <FileDown size={16} />
                      {download.isPending && download.variables?.endpoint === r.endpoint
                        ? 'Downloading…'
                        : 'Download ' + (r.format || 'CSV').toUpperCase()}
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <Empty text="No business reports are currently available." />
            )
          }}
        </DataBlock>
        {download.isError && (
          <p role="alert" className="mt-4 text-sm text-red-700">
            {errorMessage(download.error)}
          </p>
        )}
        {download.isSuccess && (
          <p role="status" className="mt-4 text-sm text-emerald-700">
            Download requested successfully.
          </p>
        )}
      </Panel>
    </>
  )
}
