import { ShieldCheck, TrendingDown } from 'lucide-react'
import { useApi, money, number, percent, type Row } from '@/lib/api'
import { Header, Panel, Metric, DataBlock } from '@/components/common'
import { Note } from '@/components/Planning'

export default function ML() {
  const best = useApi<Row>('/api/ml/best-model')
  return (
    <>
      <Header
        title="Forecast quality"
        description="Understand how the selected forecasting model performed on historical validation weeks."
      />
      <DataBlock query={best}>
        {(b) => (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Metric
                label="Average absolute error (weighted)"
                value={money(b.wmae)}
                icon={<ShieldCheck />}
                detail="Per store, department and week; holiday errors receive more weight."
              />
              <Metric
                label="Error improvement vs baseline"
                value={percent(b.improvement_percentage)}
                icon={<TrendingDown />}
                tone="green"
                detail="Compared with the historical naive forecasting method."
              />
            </div>
            <Panel title="What this means for planning">
              <p className="text-sm leading-relaxed text-slate-700">
                Forecasts are an estimate of demand, not a guarantee. Use them to guide stock
                decisions, and check supplier lead times and actual inventory before replenishing.
              </p>
              <details className="mt-5 border-t pt-4">
                <summary className="cursor-pointer text-sm font-semibold text-primary">
                  Technical details of the selected model
                </summary>
                <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                  {[
                    ['Selected model', b.model],
                    ['Mean absolute error', money(b.mae)],
                    ['Root mean squared error', money(b.rmse)],
                    ['R² score', number(b.r2_score, 4)],
                  ].map(([label, value], i) => (
                    <div key={i}>
                      <dt className="text-sm text-muted-foreground">{label}</dt>
                      <dd className="mt-1 font-semibold">{value ?? '—'}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            </Panel>
          </>
        )}
      </DataBlock>
      <Note>
        These results come from historical validation, not future actual sales or a live accuracy
        check. The displayed error is not a prediction interval.
      </Note>
    </>
  )
}
