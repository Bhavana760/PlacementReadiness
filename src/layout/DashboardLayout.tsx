import { NavLink, Outlet } from 'react-router-dom'
import {
  LayoutDashboard,
  Code2,
  ClipboardList,
  BookOpen,
  User,
} from 'lucide-react'

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, to: '/app' },
  { label: 'Practice', icon: Code2, to: '/app/practice' },
  { label: 'Assessments', icon: ClipboardList, to: '/app/assessments' },
  { label: 'Resources', icon: BookOpen, to: '/app/resources' },
  { label: 'Profile', icon: User, to: '/app/profile' },
]

export function DashboardLayout() {
  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <aside className="w-64 border-r border-slate-800 bg-slate-950/80">
        <div className="px-6 py-4 border-b border-slate-800">
          <span className="text-lg font-semibold tracking-tight text-primary">
            Placement Prep
          </span>
        </div>
        <nav className="px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/app'}
                className={({ isActive }) =>
                  [
                    'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-slate-50',
                  ].join(' ')
                }
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-800 bg-slate-950/60 px-8 py-4">
          <h1 className="text-lg font-semibold tracking-tight">
            Placement Prep
          </h1>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium text-slate-100">Student</p>
              <p className="text-xs text-slate-400">Placement readiness</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/20 text-sm font-semibold text-primary">
              U
            </div>
          </div>
        </header>
        <main className="flex-1 bg-slate-950 px-8 py-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

