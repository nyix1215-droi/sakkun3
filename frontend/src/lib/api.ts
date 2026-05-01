const BASE = '/api'

async function req<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) throw new Error(`API ${method} ${path} failed: ${res.status}`)
  return res.json()
}

const get  = <T>(p: string) => req<T>('GET', p)
const post = <T>(p: string, b: unknown) => req<T>('POST', p, b)
const put  = <T>(p: string, b: unknown) => req<T>('PUT', p, b)
const patch = <T>(p: string, b: unknown) => req<T>('PATCH', p, b)
const del  = (p: string) => req('DELETE', p)

function crud<T>(key: string) {
  return {
    list: (params = '') => get<T[]>(`/${key}${params}`),
    get:  (id: string) => get<T>(`/${key}/${id}`),
    create: (body: Omit<T, 'id'>) => post<T>(`/${key}`, body),
    update: (id: string, body: Partial<T>) => put<T>(`/${key}/${id}`, body),
    patch:  (id: string, body: Partial<T>) => patch<T>(`/${key}/${id}`, body),
    delete: (id: string) => del(`/${key}/${id}`),
  }
}

import type { Product, InventoryItem, Order, Invoice, PurchaseOrder, Employee, Attendance, Payroll, JournalEntry, Customer, Deal, Ticket, BSItem } from '../types'

export const api = {
  products:   crud<Product>('products'),
  inventory:  crud<InventoryItem>('inventory'),
  orders:     crud<Order>('orders'),
  invoices:   crud<Invoice>('invoices'),
  purchase:   crud<PurchaseOrder>('purchase'),
  employees:  crud<Employee>('employees'),
  attendance: crud<Attendance>('attendance'),
  payroll:    crud<Payroll>('payroll'),
  journal:    crud<JournalEntry>('journal'),
  customers:  crud<Customer>('customers'),
  deals:      crud<Deal>('deals'),
  tickets:    crud<Ticket>('tickets'),
  bsAssets:   crud<BSItem>('bsAssets'),
  bsLiab:     crud<BSItem>('bsLiab'),

  dashboard:     () => get<{totalSales:number;alerts:number;activeEmployees:number;pendingOrders:number;openTickets:number}>('/dashboard'),
  ledgerBase:    () => get<{value:number}>('/ledgerBase'),
  setLedgerBase: (v: number) => put<{value:number}>('/ledgerBase', {value:v}),
  ensureAttendance: (year:number, month:number) => post('/attendance/ensure', {year,month}),
  bulkConfirm:   (year:number, month:number) => post('/payroll/bulk-confirm', {year,month}),
  bulkPay:       (year:number, month:number) => post('/payroll/bulk-pay', {year,month}),
}
