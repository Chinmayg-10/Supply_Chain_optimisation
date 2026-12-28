import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { ArrowUpRight, CalendarDays, CircleHelp } from 'lucide-react'
import { cn } from '@/lib/utils'
import { number, type Value } from '@/lib/api'

export function DemandNav({ active }: { active: 'forecast' | 'sales' | 'predict' }) {
  const links = [
    { key: 'forecast', to: '/forecasts', label: 'Demand forecast' },
    { key: 'sales', to: '/sales', label: 'Sales history' },
    { key: 'predict', to: '/predict', label: 'New forecast' },
  ]
  return (
    <nav aria-label="Demand planning" className="flex flex-wrap gap-1 border-b">
      {links.map((item) => (
        <Link
          key={item.key}
          to={item.to}
          aria-current={active === item.key ? 'page' : undefined}
          className={cn(
            'border-b-2 border-transparent px-3 py-3 text-sm font-medium text-muted-foreground hover:text-primary',
            active === item.key && 'border-primary text-primary',
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  )
}

export function Period({ start, end }: { start: Value; end: Value }) {
  if (!start && !end) return null
  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <CalendarDays size={16} />
      <span>
        {start ?? '—'}
        {end && end !== start ? ' to ' + end : ''}
      </span>
    </div>
  )
}

export function ActionLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Button asChild variant="ghost" size="sm" className="text-primary">
      <Link to={to}>
        {children}
        <ArrowUpRight size={15} />
      </Link>
    </Button>
  )
}

export function Note({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2 rounded-lg bg-blue-50/80 px-3 py-3 text-sm leading-relaxed text-slate-700">
      <CircleHelp size={17} className="mt-0.5 text-primary" />
      <div>{children}</div>
    </div>
  )
}

export const units = (v: Value) => (typeof v === 'number' ? number(v) + ' units' : '—')
