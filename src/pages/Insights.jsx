import React, { useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts'
import { TrendingDown, TrendingUp, AlertCircle, Lightbulb, Trophy } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { monthlyStats, categoryColors } from '../data/transactions'
import { formatCurrency, formatCurrencyFull } from '../utils/formatters'

const BarTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surface-card border border-surface-border rounded-lg px-4 py-3 shadow-xl">
      <p className="text-slate-400 text-xs mb-2">{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.color }} className="text-sm font-mono">
          {p.name}: {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  )
}

export default function Insights() {
  const { transactions } = useApp()

  const insights = useMemo(() => {
    // category breakdown
    const catMap = {}
    transactions.filter(t => t.type === 'expense').forEach(t => {
      catMap[t.category] = (catMap[t.category] || 0) + t.amount
    })

    const sortedCats = Object.entries(catMap)
      .sort((a, b) => b[1] - a[1])

    const topCategory = sortedCats[0] || ['—', 0]
    const totalExpense = Object.values(catMap).reduce((a, b) => a + b, 0)

    // month over month — compare last two months in data
    const lastTwo = monthlyStats.slice(-2)
    const prev = lastTwo[0]
    const curr = lastTwo[1]
    const expenseChange = prev.expense > 0
      ? (((curr.expense - prev.expense) / prev.expense) * 100).toFixed(1)
      : 0
    const incomeChange = prev.income > 0
      ? (((curr.income - prev.income) / prev.income) * 100).toFixed(1)
      : 0

    // savings rate this month (rough)
    const currIncome = curr.income
    const currExpense = curr.expense
    const savingsRate = currIncome > 0
      ? (((currIncome - currExpense) / currIncome) * 100).toFixed(1)
      : 0

    // average transaction
    const avgTxn = transactions.length > 0
      ? transactions.reduce((s, t) => s + t.amount, 0) / transactions.length
      : 0

    return {
      topCategory,
      sortedCats: sortedCats.slice(0, 5),
      totalExpense,
      expenseChange,
      incomeChange,
      savingsRate,
      avgTxn,
      prev,
      curr,
    }
  }, [transactions])

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-white text-xl font-semibold">Insights</h1>
        <p className="text-slate-400 text-sm mt-0.5">Patterns and observations from your data</p>
      </div>

      {/* insight cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* top spending */}
        <div className="card card-hover">
          <div className="flex items-center gap-2 mb-3">
            <div className="bg-amber-500/10 p-2 rounded-lg">
              <Trophy size={16} className="text-amber-400" />
            </div>
            <span className="text-slate-400 text-xs uppercase tracking-wider">Top Spending</span>
          </div>
          <p className="text-white text-lg font-semibold">{insights.topCategory[0]}</p>
          <p className="text-slate-400 text-sm mt-0.5">
            {formatCurrencyFull(insights.topCategory[1])} spent
          </p>
          <p className="text-slate-600 text-xs mt-2">
            {insights.totalExpense > 0
              ? `${((insights.topCategory[1] / insights.totalExpense) * 100).toFixed(0)}% of total expenses`
              : '—'}
          </p>
        </div>

        {/* month comparison */}
        <div className="card card-hover">
          <div className="flex items-center gap-2 mb-3">
            <div className={`p-2 rounded-lg ${Number(insights.expenseChange) <= 0 ? 'bg-emerald-500/10' : 'bg-rose-500/10'}`}>
              {Number(insights.expenseChange) <= 0
                ? <TrendingDown size={16} className="text-emerald-400" />
                : <TrendingUp size={16} className="text-rose-400" />}
            </div>
            <span className="text-slate-400 text-xs uppercase tracking-wider">Monthly Expenses</span>
          </div>
          <p className={`text-lg font-semibold ${Number(insights.expenseChange) <= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {insights.expenseChange > 0 ? '+' : ''}{insights.expenseChange}%
          </p>
          <p className="text-slate-400 text-sm mt-0.5">
            vs previous month
          </p>
          <p className="text-slate-600 text-xs mt-2">
            {insights.curr.month}: {formatCurrency(insights.curr.expense)} vs {insights.prev.month}: {formatCurrency(insights.prev.expense)}
          </p>
        </div>

        {/* savings rate */}
        <div className="card card-hover">
          <div className="flex items-center gap-2 mb-3">
            <div className="bg-brand-600/10 p-2 rounded-lg">
              <Lightbulb size={16} className="text-brand-400" />
            </div>
            <span className="text-slate-400 text-xs uppercase tracking-wider">Savings Rate</span>
          </div>
          <p className="text-white text-lg font-semibold">{insights.savingsRate}%</p>
          <p className="text-slate-400 text-sm mt-0.5">of income saved</p>
          <div className="mt-3 h-1.5 bg-surface-hover rounded-full overflow-hidden">
            <div
              className="h-full bg-brand-600 rounded-full transition-all"
              style={{ width: `${Math.min(Number(insights.savingsRate), 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* bar chart - monthly comparison */}
      <div className="card">
        <h2 className="text-white font-medium text-sm mb-1">Monthly Comparison</h2>
        <p className="text-slate-500 text-xs mb-5">Income vs Expenses — last 7 months</p>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={monthlyStats} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2535" vertical={false} />
            <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v/1000}K`} />
            <Tooltip content={<BarTooltip />} cursor={{ fill: '#1e2535' }} />
            <Bar dataKey="income" name="Income" fill="#22c55e" radius={[4, 4, 0, 0]} maxBarSize={30} opacity={0.85} />
            <Bar dataKey="expense" name="Expense" fill="#f43f5e" radius={[4, 4, 0, 0]} maxBarSize={30} opacity={0.85} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* category breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card">
          <h2 className="text-white font-medium text-sm mb-4">Top Expense Categories</h2>
          {insights.sortedCats.length === 0 ? (
            <p className="text-slate-600 text-sm text-center py-8">No data available</p>
          ) : (
            <div className="space-y-3">
              {insights.sortedCats.map(([cat, amount]) => {
                const pct = insights.totalExpense > 0 ? (amount / insights.totalExpense) * 100 : 0
                return (
                  <div key={cat}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: categoryColors[cat] || '#64748b' }}
                        />
                        <span className="text-slate-300 text-sm">{cat}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-slate-500 text-xs">{pct.toFixed(1)}%</span>
                        <span className="text-slate-200 text-sm font-mono">{formatCurrencyFull(amount)}</span>
                      </div>
                    </div>
                    <div className="h-1.5 bg-surface-hover rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: categoryColors[cat] || '#64748b',
                        }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* quick observations */}
        <div className="card">
          <h2 className="text-white font-medium text-sm mb-4">Observations</h2>
          <div className="space-y-3">
            <ObsCard
              icon={AlertCircle}
              color="amber"
              title="Housing is a big chunk"
              body={`Rent alone accounts for a significant portion of monthly expenses. Worth revisiting if possible.`}
            />
            <ObsCard
              icon={TrendingUp}
              color="brand"
              title="Income trending up"
              body={`Freelance income has been a solid supplement to salary this period. Feb saw the highest income.`}
            />
            <ObsCard
              icon={Lightbulb}
              color="emerald"
              title="Investment habit present"
              body={`SIP contributions are consistent — a good long-term habit that should be maintained regardless of expenses.`}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

function ObsCard({ icon: Icon, color, title, body }) {
  const colorMap = {
    amber: { bg: 'bg-amber-500/10', text: 'text-amber-400' },
    brand: { bg: 'bg-brand-600/10', text: 'text-brand-400' },
    emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-400' },
  }
  const c = colorMap[color]

  return (
    <div className="flex gap-3 p-3 bg-surface-hover rounded-xl">
      <div className={`${c.bg} p-2 rounded-lg flex-shrink-0 h-fit`}>
        <Icon size={14} className={c.text} />
      </div>
      <div>
        <p className="text-slate-200 text-sm font-medium">{title}</p>
        <p className="text-slate-500 text-xs mt-0.5 leading-relaxed">{body}</p>
      </div>
    </div>
  )
}
