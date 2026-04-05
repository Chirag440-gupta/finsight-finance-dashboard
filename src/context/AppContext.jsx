import React, { createContext, useContext, useState, useEffect } from 'react'
import { transactionsData } from '../data/transactions'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [userRole, setUserRole] = useState(() => {
    return localStorage.getItem('finsight_role') || 'viewer'
  })

  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('finsight_transactions')
    return saved ? JSON.parse(saved) : transactionsData
  })

  const [filters, setFilters] = useState({
    type: 'all',
    search: '',
    category: 'all',
    sortBy: 'date',
    sortOrder: 'desc',
  })

  // persist to localStorage whenever transactions change
  useEffect(() => {
    localStorage.setItem('finsight_transactions', JSON.stringify(transactions))
  }, [transactions])

  useEffect(() => {
    localStorage.setItem('finsight_role', userRole)
  }, [userRole])

  const addTransaction = (txn) => {
    const newTxn = {
      ...txn,
      id: `txn_${Date.now()}`,
    }
    setTransactions(prev => [newTxn, ...prev])
  }

  const updateTransaction = (id, updatedData) => {
    setTransactions(prev =>
      prev.map(t => t.id === id ? { ...t, ...updatedData } : t)
    )
  }

  const deleteTransaction = (id) => {
    setTransactions(prev => prev.filter(t => t.id !== id))
  }

  // computed summary values
  const summary = React.useMemo(() => {
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0)

    const expense = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0)

    return {
      income,
      expense,
      balance: income - expense,
    }
  }, [transactions])

  return (
    <AppContext.Provider value={{
      userRole,
      setUserRole,
      transactions,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      filters,
      setFilters,
      summary,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
