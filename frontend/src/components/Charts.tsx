import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { compact, money, type Row } from '../lib/api'
import { Empty } from './common'
export type Series = { key: string; label: string; color: string; dashed?: boolean }
export function TrendChart({
  data,
  x = 'Period',
  series,
}: {
  data: Row[]
  x?: string
  series: Series[]
}) {
  if (!data.length) return <Empty />
  return (
    <div className="min-w-0 overflow-hidden">
      <ResponsiveContainer width="100%" height={285}>
        <LineChart data={data} margin={{ top: 12, right: 20, left: 10, bottom: 8 }}>
          <CartesianGrid stroke="#e8edf3" vertical={false} />
          <XAxis
            dataKey={x}
            tick={{ fontSize: 11, fill: '#66768a' }}
            tickLine={false}
            minTickGap={36}
            axisLine={false}
          />
          <YAxis
            tickFormatter={compact}
            tick={{ fontSize: 11, fill: '#66768a' }}
            axisLine={false}
            tickLine={false}
            width={60}
          />
          <Tooltip
            formatter={(v: number) => money(v)}
            contentStyle={{ borderRadius: 12, border: '1px solid #dce5ee' }}
          />
          {series.length > 1 && <Legend iconType="plainline" />}
          {series.map((s) => (
            <Line
              key={s.key}
              type="linear"
              connectNulls={false}
              dataKey={s.key}
              name={s.label}
              stroke={s.color}
              strokeWidth={2.5}
              dot={false}
              strokeDasharray={s.dashed ? '6 4' : undefined}
              activeDot={{ r: 4 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
