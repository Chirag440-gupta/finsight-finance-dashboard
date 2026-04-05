import React from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { formatCurrency } from '../utils/formatters'

export default function SummaryCard({ label, amount, type, icon: Icon, change }) {
  const colorMap = {
    balance: {
      icon: 'text-brand-400',
      bg: 'bg-brand-600/10',
      amount: 'text-white',
    },
    income: {
      icon: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
      amount: 'text-emerald-400',
    },
    expense: {
      icon: 'text-rose-400',
      bg: 'bg-rose-500/10',
      amount: 'text-rose-400',
    },
    saving: {
      icon: 'text-cyan-400',
      bg: 'bg-cyan-500/10',
      amount: 'text-cyan-400',
    }
  }

  const colors = colorMap[type] || colorMap.balance

  return (
    <div className="card card-hover animate-slide-up">
      <div className="flex items-start justify-between mb-4">
        <div className={`${colors.bg} p-2.5 rounded-lg`}>
          <Icon size={18} className={colors.icon} />
        </div>
        {change !== undefined && (
          <div className={`flex items-center gap-1 text-xs ${change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {change >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            <span>{Math.abs(change)}%</span>
          </div>
        )}
      </div>

      <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-2xl font-semibold font-mono ${colors.amount}`}>
        {formatCurrency(amount)}
      </p>
    </div>
  )
}
