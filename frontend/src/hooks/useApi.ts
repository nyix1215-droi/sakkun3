import { useState, useEffect, useCallback } from 'react'
import { api } from '../lib/api'
import { toast } from '../components/ui/Toast'

export function useList<T extends { id: string }>(
  fetcher: () => Promise<T[]>,
  deps: unknown[] = []
) {
  const [data, setData] = useState<T[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    try {
      setLoading(true)
      setData(await fetcher())
    } catch {
      toast('データ取得に失敗しました', 'err')
    } finally {
      setLoading(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  useEffect(() => { load() }, [load])

  const create = async (body: Omit<T,'id'>, create_fn: (b: Omit<T,'id'>) => Promise<T>) => {
    const item = await create_fn(body)
    setData(p => [item, ...p])
    return item
  }

  const update = async (id: string, body: Partial<T>, update_fn: (id:string, b:Partial<T>) => Promise<T>) => {
    const item = await update_fn(id, body)
    setData(p => p.map(x => x.id === id ? item : x))
    return item
  }

  const remove = async (id: string, delete_fn: (id:string) => Promise<unknown>) => {
    await delete_fn(id)
    setData(p => p.filter(x => x.id !== id))
  }

  return { data, setData, loading, reload: load, create, update, remove }
}

// Shorthand hooks for each resource
export const useProducts   = () => useList(api.products.list)
export const useInventory  = () => useList(api.inventory.list)
export const useOrders     = () => useList(api.orders.list)
export const useInvoices   = () => useList(api.invoices.list)
export const usePurchase   = () => useList(api.purchase.list)
export const useEmployees  = () => useList(api.employees.list)
export const useCustomers  = () => useList(api.customers.list)
export const useDeals      = () => useList(api.deals.list)
export const useTickets    = () => useList(api.tickets.list)
export const useJournal    = () => useList(api.journal.list)
export const useBsAssets   = () => useList(api.bsAssets.list)
export const useBsLiab     = () => useList(api.bsLiab.list)

export function useAttendance(year: number, month: number) {
  return useList(() => api.attendance.list(`?year=${year}&month=${month}`), [year, month])
}
export function usePayroll(year: number, month: number) {
  return useList(() => api.payroll.list(`?year=${year}&month=${month}`), [year, month])
}
