import React, { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { LayoutDashboard, ArrowLeftRight, Lightbulb, Menu, X } from 'lucide-react'
import { useApp } from '../context/AppContext'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/insights', label: 'Insights', icon: Lightbulb },
]

export default function TopBar() {
  const { userRole, setUserRole } = useApp()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <>
      <header className="md:hidden fixed top-0 left-0 right-0 z-20 bg-surface-card border-b border-surface-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center">
            <span className="text-white font-bold text-xs">F</span>
          </div>
          <span className="text-white font-semibold text-sm">Finsight</span>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={userRole}
            onChange={e => setUserRole(e.target.value)}
            className="bg-surface-hover border border-surface-border text-xs text-slate-300 rounded-lg px-2 py-1.5 outline-none"
          >
            <option value="viewer">👁 Viewer</option>
            <option value="admin">🛠 Admin</option>
          </select>
          <button onClick={() => setMenuOpen(!menuOpen)} className="text-slate-400 p-1">
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* mobile dropdown nav */}
      {menuOpen && (
        <div className="md:hidden fixed top-[53px] left-0 right-0 z-20 bg-surface-card border-b border-surface-border px-4 py-3 space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all
                ${isActive ? 'bg-brand-600/15 text-brand-400' : 'text-slate-400'}`
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </div>
      )}
    </>
  )
}
