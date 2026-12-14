'use client'

import { BarChart3, ClipboardCheck, GitCompareArrows, LayoutDashboard, ScanSearch } from 'lucide-react'
import { cn } from '@/lib/utils'
import { API_BASE_URL } from '@/lib/truthviz/api'

export type ViewId = 'dashboard' | 'analysis' | 'results' | 'comparison'

export const NAV_ITEMS: { id: ViewId; label: string; Icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'analysis', label: 'Analysis Results', Icon: ScanSearch },
  { id: 'results', label: 'Results Dashboard', Icon: ClipboardCheck },
  { id: 'comparison', label: 'Chart Comparison', Icon: GitCompareArrows },
]

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <BarChart3 className="size-4.5" aria-hidden="true" />
      </div>
      <div className="flex flex-col leading-tight">
        <span className="text-sm font-semibold">TruthViz</span>
        <span className="text-xs text-muted-foreground">Visualization detector</span>
      </div>
    </div>
  )
}

export function Sidebar({ active, onNavigate }: { active: ViewId; onNavigate: (view: ViewId) => void }) {
  const connected = Boolean(API_BASE_URL)

  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r bg-sidebar lg:flex">
        <div className="border-b px-5 py-4">
          <Logo />
        </div>
        <nav aria-label="Main" className="flex flex-1 flex-col gap-1 p-3">
          {NAV_ITEMS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              aria-current={active === id ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors',
                active === id
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </nav>
        <div className="border-t p-4">
          <div className="flex items-center gap-2 text-xs">
            <span
              className={cn('size-2 rounded-full', connected ? 'bg-teal' : 'bg-muted-foreground/40')}
              aria-hidden="true"
            />
            <span className="font-medium">{connected ? 'Backend connected' : 'Backend not connected'}</span>
          </div>
          <p className="mt-1 break-all font-mono text-xs text-muted-foreground">
            {connected ? API_BASE_URL : 'Set NEXT_PUBLIC_TRUTHVIZ_API_URL'}
          </p>
        </div>
      </aside>

      <header className="sticky top-0 z-20 border-b bg-sidebar lg:hidden">
        <div className="px-4 py-3">
          <Logo />
        </div>
        <nav aria-label="Main" className="flex gap-1 overflow-x-auto px-3 pb-2">
          {NAV_ITEMS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              aria-current={active === id ? 'page' : undefined}
              className={cn(
                'flex shrink-0 items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium',
                active === id ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-muted-foreground',
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </nav>
      </header>
    </>
  )
}
