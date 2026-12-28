import { useState } from 'react'
import { NavLink, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import {
  Boxes,
  LayoutDashboard,
  ChartNoAxesCombined,
  PackageCheck,
  FileDown,
  ShieldCheck,
  Menu,
  X,
  CircleHelp,
  ArrowUpRight,
} from 'lucide-react'
import { APP_NAME, useApi, type Row } from '@/lib/api'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import Dashboard from './pages/Dashboard'
import Sales from './pages/Sales'
import Forecasts from './pages/Forecasts'
import Inventory from './pages/Inventory'
import ML from './pages/ML'
import Prediction from './pages/Prediction'
import Reports from './pages/Reports'
import Settings from './pages/Settings'

const navigation = [
  { path: '/', label: 'Overview', icon: LayoutDashboard },
  { path: '/forecasts', label: 'Demand planning', icon: ChartNoAxesCombined },
  { path: '/inventory', label: 'Inventory planning', icon: PackageCheck },
  { path: '/reports', label: 'Reports', icon: FileDown },
]

export default function App() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const health = useApi<Row>('/health')

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[236px_minmax(0,1fr)]">
      {open && (
        <button
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/25 lg:hidden"
        />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-[236px] flex-col border-r bg-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <NavLink
          to="/"
          onClick={() => setOpen(false)}
          className="flex items-center gap-3 px-5 py-7"
        >
          <span className="grid size-10 place-items-center rounded-xl bg-primary text-white">
            <Boxes size={24} />
          </span>
          <span className="text-base font-bold tracking-tight">{APP_NAME}</span>
        </NavLink>
        <nav
          aria-label="Main navigation"
          className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 pb-4"
        >
          <div className="flex flex-col gap-1.5">
            {navigation.map(({ path, label, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                end={path === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-primary',
                    (isActive ||
                      (path === '/forecasts' && ['/sales', '/predict'].includes(pathname))) &&
                      'bg-blue-50 font-semibold text-primary',
                  )
                }
              >
                <Icon size={19} strokeWidth={1.8} />
                {label}
              </NavLink>
            ))}
          </div>
          <div className="mt-auto flex flex-col gap-1 border-t pt-4">
            <NavLink
              to="/ml"
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50',
                  isActive && 'bg-blue-50 font-semibold text-primary',
                )
              }
            >
              <ShieldCheck size={18} /> Forecast quality
            </NavLink>
            <NavLink
              to="/settings"
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50',
                  isActive && 'bg-blue-50 font-semibold text-primary',
                )
              }
            >
              <CircleHelp size={18} /> Help & data <ArrowUpRight size={13} className="ml-auto" />
            </NavLink>
          </div>
        </nav>
        <div className="border-t px-5 py-4 text-xs leading-relaxed text-muted-foreground">
          Historical retail dataset
          <br />
          <span className="font-medium text-slate-600">Planning workspace</span>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between gap-3 border-b bg-white/95 px-4 backdrop-blur sm:px-7 lg:px-9">
          <div className="flex items-center gap-3">
            <Button
              size="icon"
              variant="ghost"
              className="lg:hidden"
              aria-label={open ? 'Close navigation' : 'Open navigation'}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X /> : <Menu />}
            </Button>
            <span className="text-sm font-semibold text-slate-700">{APP_NAME}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground sm:text-sm">
            <span
              className={cn(
                'size-2 rounded-full',
                health.isPending
                  ? 'bg-amber-400'
                  : health.isError
                    ? 'bg-red-500'
                    : 'bg-emerald-500',
              )}
            />
            <span role="status">
              {health.isPending
                ? 'Connecting'
                : health.isError
                  ? 'Data unavailable'
                  : 'Data connected'}
            </span>
          </div>
        </header>
        <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 py-7 sm:px-7 lg:px-9 lg:py-9">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/forecasts" element={<Forecasts />} />
            <Route path="/sales" element={<Sales />} />
            <Route path="/predict" element={<Prediction />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/ml" element={<ML />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}
