import React from 'react'
import { NavLink } from 'react-router-dom'
import { LayoutDashboard, ArrowLeftRight, Lightbulb, ChevronRight } from 'lucide-react'
import { useApp } from '../context/AppContext'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/insights', label: 'Insights', icon: Lightbulb },
]

export default function Sidebar() {
  const { userRole, setUserRole } = useApp()

  return (
    <aside className="hidden md:flex flex-col w-56 min-h-screen bg-surface-card border-r border-surface-border px-4 py-6 fixed left-0 top-0 z-10">
      {/* logo area */}
      <div className="flex items-center gap-2.5 mb-8 px-2">
        <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
          <span className="text-white font-bold text-sm">F</span>
        </div>
        <span className="text-white font-semibold text-base tracking-tight">Finsight</span>
      </div>

      {/* nav */}
      <nav className="flex-1 space-y-1">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group
              ${isActive
                ? 'bg-brand-600/15 text-brand-400 border border-brand-600/20'
                : 'text-slate-400 hover:text-white hover:bg-surface-hover'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={16} className={isActive ? 'text-brand-400' : ''} />
                {label}
                {isActive && <ChevronRight size={12} className="ml-auto text-brand-500" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* role switcher at bottom */}
      <div className="border-t border-surface-border pt-4 mt-4">
        <p className="text-xs text-slate-500 mb-2 px-2">Current Role</p>
        <select
          value={userRole}
          onChange={e => setUserRole(e.target.value)}
          className="w-full bg-surface-hover border border-surface-border text-sm text-slate-300 rounded-lg px-3 py-2 outline-none focus:border-brand-600 cursor-pointer"
        >
          <option value="viewer">👁 Viewer</option>
          <option value="admin">🛠 Admin</option>
        </select>
        <p className="text-xs text-slate-600 mt-2 px-1">
          {userRole === 'admin' ? 'Full access enabled' : 'Read-only mode'}
        </p>
      </div>
    </aside>
  )
}
