import { useState, useCallback } from 'react'
import type { PageKey } from './types'
import { Sidebar } from './components/layout/Sidebar'
import { TopBar } from './components/layout/TopBar'
import { ToastContainer } from './components/ui/Toast'
import {
  DashboardPage, ProductsPage, InventoryPage, OrdersPage, InvoicesPage, PurchasePage,
  EmployeesPage, AttendancePage, PayrollPage,
  JournalPage, LedgerPage, ReportsPage,
  CustomersPage, DealsPage, TicketsPage, SettingsPage
} from './pages/index'
import { useOrders, useEmployees, useTickets, useCustomers } from './hooks/useApi'

export default function App() {
  const [page, setPage] = useState<PageKey>('dashboard')
  const [openNew, setOpenNew] = useState(false)
  const [search, setSearch] = useState('')
  const [selYear, setSelYear]   = useState(new Date().getFullYear())
  const [selMonth, setSelMonth] = useState(new Date().getMonth() + 1)

  const { data: orders }    = useOrders()
  const { data: employees } = useEmployees()
  const { data: tickets }   = useTickets()
  const { data: customers } = useCustomers()

  const nav = useCallback((p: PageKey) => { setPage(p); setOpenNew(false); setSearch('') }, [])
  const changeYM = (y: number, m: number) => { setSelYear(y); setSelMonth(m) }

  const commonProps = { openNew, onCloseNew: () => setOpenNew(false), searchQuery: search }

  const renderPage = () => {
    switch (page) {
      case 'dashboard':  return <DashboardPage onNav={nav} />
      case 'products':   return <ProductsPage  {...commonProps} />
      case 'inventory':  return <InventoryPage {...commonProps} />
      case 'orders':     return <OrdersPage    {...commonProps} />
      case 'invoices':   return <InvoicesPage  {...commonProps} />
      case 'purchase':   return <PurchasePage  {...commonProps} />
      case 'employees':  return <EmployeesPage {...commonProps} />
      case 'attendance': return <AttendancePage {...commonProps} selYear={selYear} selMonth={selMonth} onChangeYM={changeYM} />
      case 'payroll':    return <PayrollPage   {...commonProps} selYear={selYear} selMonth={selMonth} onChangeYM={changeYM} />
      case 'journal':    return <JournalPage   {...commonProps} />
      case 'ledger':     return <LedgerPage />
      case 'reports':    return <ReportsPage />
      case 'customers':  return <CustomersPage {...commonProps} />
      case 'deals':      return <DealsPage     {...commonProps} />
      case 'tickets':    return <TicketsPage   {...commonProps} />
      case 'settings':   return <SettingsPage />
    }
  }

  return (
    <div id="erp">
      <Sidebar
        current={page} onNav={nav}
        pendingOrders={orders.filter(o=>o.status==='受注'||o.status==='処理中').length}
        openTickets={tickets.filter(t=>t.status==='未対応'||t.status==='対応中').length}
        totalEmployees={employees.filter(e=>e.status==='在籍').length}
        totalCustomers={customers.length}
      />
      <div id="main">
        <TopBar page={page} onNew={() => setOpenNew(true)} search={search} onSearch={setSearch} />
        {renderPage()}
      </div>
      <ToastContainer />
    </div>
  )
}
