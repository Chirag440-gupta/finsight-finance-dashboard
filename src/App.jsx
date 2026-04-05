import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import Sidebar from './components/Sidebar'
import TopBar from './components/TopBar'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Insights from './pages/Insights'

function Layout({ children }) {
  return (
    <div className="min-h-screen bg-surface">
      <Sidebar />
      <TopBar />
      {/* main content — offset for sidebar on desktop, for topbar on mobile */}
      <main className="md:ml-56 pt-14 md:pt-0 px-6 md:px-10 xl:px-16 py-6 max-w-[1600px] mx-auto w-full">
        {children}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/insights" element={<Insights />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AppProvider>
  )
}
