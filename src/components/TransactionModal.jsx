import React, { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { categories } from '../data/transactions'

const emptyForm = {
  date: new Date().toISOString().split('T')[0],
  description: '',
  category: 'Food',
  type: 'expense',
  amount: '',
  note: '',
}

export default function TransactionModal({ isOpen, onClose, onSave, editData }) {
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (editData) {
      setForm({ ...editData, amount: String(editData.amount) })
    } else {
      setForm(emptyForm)
    }
    setErrors({})
  }, [editData, isOpen])

  if (!isOpen) return null

  const validate = () => {
    const e = {}
    if (!form.description.trim()) e.description = 'Description is required'
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) e.amount = 'Enter a valid amount'
    if (!form.date) e.date = 'Date is required'
    return e
  }

  const handleSubmit = () => {
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    onSave({ ...form, amount: Number(form.amount) })
    onClose()
  }

  const handleChange = (field, val) => {
    setForm(prev => ({ ...prev, [field]: val }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-surface-card border border-surface-border rounded-2xl w-full max-w-md shadow-2xl animate-slide-up">
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-border">
          <h2 className="text-white font-semibold">
            {editData ? 'Edit Transaction' : 'Add Transaction'}
          </h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          {/* type toggle */}
          <div className="flex gap-2 p-1 bg-surface-hover rounded-lg">
            {['income', 'expense'].map(t => (
              <button
                key={t}
                onClick={() => handleChange('type', t)}
                className={`flex-1 py-1.5 rounded-md text-sm font-medium capitalize transition-all duration-150
                  ${form.type === t
                    ? t === 'income'
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-rose-500/20 text-rose-400'
                    : 'text-slate-500 hover:text-slate-300'
                  }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div>
            <label className="text-xs text-slate-400 mb-1 block">Description</label>
            <input
              className={`input-base w-full ${errors.description ? 'border-rose-500' : ''}`}
              placeholder="e.g. Salary Credit"
              value={form.description}
              onChange={e => handleChange('description', e.target.value)}
            />
            {errors.description && <p className="text-rose-400 text-xs mt-1">{errors.description}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Amount (₹)</label>
              <input
                className={`input-base w-full font-mono ${errors.amount ? 'border-rose-500' : ''}`}
                placeholder="0"
                type="number"
                value={form.amount}
                onChange={e => handleChange('amount', e.target.value)}
              />
              {errors.amount && <p className="text-rose-400 text-xs mt-1">{errors.amount}</p>}
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Date</label>
              <input
                className={`input-base w-full ${errors.date ? 'border-rose-500' : ''}`}
                type="date"
                value={form.date}
                onChange={e => handleChange('date', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-400 mb-1 block">Category</label>
            <select
              className="input-base w-full"
              value={form.category}
              onChange={e => handleChange('category', e.target.value)}
            >
              {categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-slate-400 mb-1 block">Note (optional)</label>
            <input
              className="input-base w-full"
              placeholder="Any extra info..."
              value={form.note}
              onChange={e => handleChange('note', e.target.value)}
            />
          </div>
        </div>

        <div className="px-6 pb-5 flex gap-3 justify-end">
          <button onClick={onClose} className="btn-ghost">Cancel</button>
          <button onClick={handleSubmit} className="btn-primary">
            {editData ? 'Save Changes' : 'Add Transaction'}
          </button>
        </div>
      </div>
    </div>
  )
}
