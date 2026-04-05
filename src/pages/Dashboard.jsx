import React, { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { PiggyBank } from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { Wallet, ArrowUpCircle, ArrowDownCircle, ArrowRight } from 'lucide-react'
import { useApp } from '../context/AppContext'
import SummaryCard from '../components/SummaryCard'
import { monthlyStats, categoryColors } from '../data/transactions'
import { formatCurrency, formatCurrencyFull, formatDateShort } from '../utils/formatters'

// tooltip for the line chart
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surface-card border border-surface-border rounded-lg px-4 py-3 shadow-xl">
      <p className="text-slate-400 text-xs mb-2">{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.color }} className="text-sm font-medium font-mono">
          {p.name}: {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  )
}

const PieTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surface-card border border-surface-border rounded-lg px-3 py-2 shadow-xl">
      <p className="text-white text-xs font-medium">{payload[0].name}</p>
      <p className="text-slate-300 text-sm font-mono">{formatCurrencyFull(payload[0].value)}</p>
    </div>
  )
}

export default function Dashboard() {
  const { summary, transactions } = useApp()

  // spending by category — for pie chart
  const categoryBreakdown = useMemo(() => {
    const map = {}
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        map[t.category] = (map[t.category] || 0) + t.amount
      })
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
  }, [transactions])

  const recentTxns = useMemo(() => {
    return [...transactions]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5)
  }, [transactions])

  const totalSavings = summary.income - summary.expense

  return (
    <div className="space-y-6 animate-fade-in">
      {/* page header */}
      <div>
        <h1 className="text-white text-xl font-semibold">Dashboard</h1>
        <p className="text-slate-400 text-sm mt-0.5">Overview of your financial activity</p>
      </div>

      {/* summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard
          label="Total Balance"
          amount={summary.balance}
          type="balance"
          icon={Wallet}
          change={8.2}
        />
        <SummaryCard
          label="Total Income"
          amount={summary.income}
          type="income"
          icon={ArrowUpCircle}
          change={12.5}
        />
        <SummaryCard
          label="Total Expenses"
          amount={summary.expense}
          type="expense"
          icon={ArrowDownCircle}
          change={-3.1}
        />
        <SummaryCard
          label="Total Savings"
          amount={totalSavings}
          type="saving"
          icon={PiggyBank}
          change={6.4}
        />
      </div>

      {/* charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* line chart — takes 2/3 */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-white font-medium text-sm">Balance Trend</h2>
              <p className="text-slate-500 text-xs mt-0.5">Last 7 months</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={monthlyStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2535" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fill: '#64748b', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#64748b', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={v => `₹${v / 1000}K`}
              />
              <Tooltip content={<ChartTooltip />} />
              <Line
                type="monotone"
                dataKey="income"
                name="Income"
                stroke="#22c55e"
                strokeWidth={2}
                dot={{ fill: '#22c55e', r: 3 }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="expense"
                name="Expense"
                stroke="#f43f5e"
                strokeWidth={2}
                dot={{ fill: '#f43f5e', r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* pie chart */}
        <div className="card">
          <h2 className="text-white font-medium text-sm mb-1">Spending Breakdown</h2>
          <p className="text-slate-500 text-xs mb-4">By category</p>
          {categoryBreakdown.length === 0 ? (
            <div className="flex items-center justify-center h-40 text-slate-600 text-sm">
              No expense data
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={categoryBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {categoryBreakdown.map((entry, i) => (
                    <Cell
                      key={entry.name}
                      fill={categoryColors[entry.name] || '#64748b'}
                    />
                  ))}
                </Pie>
                <Tooltip content={<PieTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          )}
          {/* legend — custom so it's cleaner */}
          <div className="space-y-1.5 mt-2">
            {categoryBreakdown.slice(0, 4).map(entry => (
              <div key={entry.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: categoryColors[entry.name] || '#64748b' }}
                  />
                  <span className="text-slate-400 text-xs">{entry.name}</span>
                </div>
                <span className="text-slate-300 text-xs font-mono">{formatCurrency(entry.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* recent transactions */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-medium text-sm">Recent Transactions</h2>
          <Link to="/transactions" className="text-brand-400 text-xs hover:text-brand-300 flex items-center gap-1 transition-colors">
            See all <ArrowRight size={12} />
          </Link>
        </div>

        {recentTxns.length === 0 ? (
          <p className="text-slate-600 text-sm text-center py-8">No transactions yet</p>
        ) : (
          <div className="space-y-1">
            {recentTxns.map(txn => (
              <div
                key={txn.id}
                className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-surface-hover transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-xs"
                    style={{
                      backgroundColor: `${categoryColors[txn.category] || '#64748b'}18`,
                      color: categoryColors[txn.category] || '#64748b',
                    }}
                  >
                    {txn.category.charAt(0)}
                  </div>
                  <div>
                    <p className="text-slate-200 text-sm font-medium leading-tight">{txn.description}</p>
                    <p className="text-slate-500 text-xs">{formatDateShort(txn.date)} · {txn.category}</p>
                  </div>
                </div>
                <span className={`font-mono text-sm font-medium ${txn.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {txn.type === 'income' ? '+' : '-'}{formatCurrency(txn.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
