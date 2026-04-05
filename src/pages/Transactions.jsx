import React, { useState, useMemo } from 'react'
import { Search, Plus, ArrowUpDown, Pencil, Trash2, ChevronUp, ChevronDown } from 'lucide-react'
import { useApp } from '../context/AppContext'
import TransactionModal from '../components/TransactionModal'
import { formatCurrencyFull, formatDate } from '../utils/formatters'
import { categoryColors, categories } from '../data/transactions'

export default function Transactions() {
  const { transactions, filters, setFilters, userRole, addTransaction, updateTransaction, deleteTransaction } = useApp()

  const [modalOpen, setModalOpen] = useState(false)
  const [editingTxn, setEditingTxn] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  const isAdmin = userRole === 'admin'

  // filter + sort logic
  const filteredTxns = useMemo(() => {
    let list = [...transactions]

    if (filters.type !== 'all') {
      list = list.filter(t => t.type === filters.type)
    }
    if (filters.category !== 'all') {
      list = list.filter(t => t.category === filters.category)
    }
    if (filters.search.trim()) {
      const q = filters.search.toLowerCase()
      list = list.filter(t =>
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      )
    }

    // sorting
    list.sort((a, b) => {
      if (filters.sortBy === 'date') {
        return filters.sortOrder === 'desc'
          ? new Date(b.date) - new Date(a.date)
          : new Date(a.date) - new Date(b.date)
      } else {
        return filters.sortOrder === 'desc'
          ? b.amount - a.amount
          : a.amount - b.amount
      }
    })

    return list
  }, [transactions, filters])

  const handleSort = (field) => {
    setFilters(prev => ({
      ...prev,
      sortBy: field,
      sortOrder: prev.sortBy === field && prev.sortOrder === 'desc' ? 'asc' : 'desc',
    }))
  }

  const handleSave = (data) => {
    if (editingTxn) {
      updateTransaction(editingTxn.id, data)
    } else {
      addTransaction(data)
    }
    setEditingTxn(null)
  }

  const openEdit = (txn) => {
    setEditingTxn(txn)
    setModalOpen(true)
  }

  const handleDelete = (id) => {
    deleteTransaction(id)
    setDeleteConfirm(null)
  }

  const SortIcon = ({ field }) => {
    if (filters.sortBy !== field) return <ArrowUpDown size={12} className="text-slate-600" />
    return filters.sortOrder === 'desc'
      ? <ChevronDown size={12} className="text-brand-400" />
      : <ChevronUp size={12} className="text-brand-400" />
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-xl font-semibold">Transactions</h1>
          <p className="text-slate-400 text-sm mt-0.5">{filteredTxns.length} records</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => { setEditingTxn(null); setModalOpen(true) }}
            className="btn-primary"
          >
            <Plus size={16} />
            Add
          </button>
        )}
      </div>

      {/* filters bar */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* search */}
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              className="input-base w-full pl-9"
              placeholder="Search transactions..."
              value={filters.search}
              onChange={e => setFilters(p => ({ ...p, search: e.target.value }))}
            />
          </div>

          {/* type filter */}
          <select
            className="input-base"
            value={filters.type}
            onChange={e => setFilters(p => ({ ...p, type: e.target.value }))}
          >
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          {/* category filter */}
          <select
            className="input-base"
            value={filters.category}
            onChange={e => setFilters(p => ({ ...p, category: e.target.value }))}
          >
            <option value="all">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* table */}
      <div className="card overflow-hidden p-0">
        {filteredTxns.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-12 h-12 rounded-xl bg-surface-hover flex items-center justify-center mb-3">
              <Search size={20} className="text-slate-600" />
            </div>
            <p className="text-slate-400 font-medium">No transactions found</p>
            <p className="text-slate-600 text-sm mt-1">Try adjusting your filters</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-border">
                  <th
                    className="text-left text-slate-500 font-medium px-5 py-3.5 cursor-pointer hover:text-slate-300 transition-colors"
                    onClick={() => handleSort('date')}
                  >
                    <span className="flex items-center gap-1.5">Date <SortIcon field="date" /></span>
                  </th>
                  <th className="text-left text-slate-500 font-medium px-4 py-3.5">Description</th>
                  <th className="text-left text-slate-500 font-medium px-4 py-3.5 hidden sm:table-cell">Category</th>
                  <th className="text-left text-slate-500 font-medium px-4 py-3.5 hidden md:table-cell">Type</th>
                  <th
                    className="text-right text-slate-500 font-medium px-5 py-3.5 cursor-pointer hover:text-slate-300 transition-colors"
                    onClick={() => handleSort('amount')}
                  >
                    <span className="flex items-center justify-end gap-1.5">Amount <SortIcon field="amount" /></span>
                  </th>
                  {isAdmin && (
                    <th className="text-right text-slate-500 font-medium px-5 py-3.5">Actions</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {filteredTxns.map((txn, idx) => (
                  <tr
                    key={txn.id}
                    className="border-b border-surface-border/50 hover:bg-surface-hover transition-colors"
                    style={{ animationDelay: `${idx * 30}ms` }}
                  >
                    <td className="px-5 py-3.5 text-slate-400 font-mono text-xs whitespace-nowrap">
                      {formatDate(txn.date)}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-slate-200 font-medium">{txn.description}</p>
                      {txn.note && <p className="text-slate-600 text-xs mt-0.5 truncate max-w-[180px]">{txn.note}</p>}
                    </td>
                    <td className="px-4 py-3.5 hidden sm:table-cell">
                      <span className="flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full flex-shrink-0"
                          style={{ backgroundColor: categoryColors[txn.category] || '#64748b' }}
                        />
                        <span className="text-slate-400 text-xs">{txn.category}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3.5 hidden md:table-cell">
                      <span className={txn.type === 'income' ? 'badge-income' : 'badge-expense'}>
                        {txn.type}
                      </span>
                    </td>
                    <td className={`px-5 py-3.5 text-right font-mono font-medium ${txn.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {txn.type === 'income' ? '+' : '-'}{formatCurrencyFull(txn.amount)}
                    </td>
                    {isAdmin && (
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openEdit(txn)}
                            className="p-1.5 text-slate-500 hover:text-brand-400 hover:bg-brand-600/10 rounded-lg transition-all"
                            title="Edit"
                          >
                            <Pencil size={13} />
                          </button>
                          {deleteConfirm === txn.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleDelete(txn.id)}
                                className="text-xs text-rose-400 hover:text-rose-300 px-2 py-1 rounded-lg hover:bg-rose-500/10 transition-all"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => setDeleteConfirm(null)}
                                className="text-xs text-slate-500 hover:text-slate-300 px-2 py-1"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirm(txn.id)}
                              className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all"
                              title="Delete"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <TransactionModal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditingTxn(null) }}
        onSave={handleSave}
        editData={editingTxn}
      />
    </div>
  )
}
