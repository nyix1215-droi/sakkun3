import { api } from '../lib/api'
import { useOrders, useInvoices, usePurchase, useCustomers, useDeals, useTickets } from '../hooks/useApi'
import { CrudPage, StatusPill, fmt } from './CrudPage'
import type { Order, Invoice, PurchaseOrder, Customer, Deal, Ticket } from '../types'

// ── Orders ──────────────────────────────────────────────────────
export function OrdersPage({ openNew, onCloseNew, searchQuery }: { openNew:boolean; onCloseNew:()=>void; searchQuery:string }) {
  const { data, loading, create, update, remove } = useOrders()
  return (
    <CrudPage<Order>
      title="受注" data={data} loading={loading}
      cols={[
        { label:'受注番号', render: o => <span className="mono" style={{color:'#185FA5'}}>{o.orderNo}</span> },
        { label:'顧客名', render: o => <b>{o.customerName}</b> },
        { label:'受注日', render: o => o.orderDate },
        { label:'納期', render: o => o.dueDate },
        { label:'金額', render: o => <b>{fmt(o.totalAmount)}</b> },
        { label:'担当者', render: o => o.assignee },
        { label:'状態', render: o => <StatusPill status={o.status} /> },
      ]}
      formFields={[
        [{ id:'customerName', label:'顧客名 *', placeholder:'顧客名' }],
        [{ id:'orderDate', label:'受注日', type:'date' }, { id:'dueDate', label:'納期', type:'date' }],
        [{ id:'totalAmount', label:'合計金額（円）', type:'number', placeholder:'0' }, { id:'assignee', label:'担当者', placeholder:'担当者名' }],
        [{ id:'status', label:'ステータス', options:['受注','処理中','完了','取消'] }],
      ]}
      toForm={o => ({ customerName:o.customerName, orderDate:o.orderDate.replace(/\//g,'-'), dueDate:o.dueDate.replace(/\//g,'-'), totalAmount:String(o.totalAmount), assignee:o.assignee, status:o.status })}
      fromForm={(f, isEdit, ex) => ({ orderNo: ex?.orderNo??('SO-2026-'+String(data.length+100).padStart(3,'0')), customerName:f.customerName, orderDate:f.orderDate.replace(/-/g,'/'), dueDate:f.dueDate.replace(/-/g,'/'), totalAmount:parseInt(f.totalAmount)||0, assignee:f.assignee, status:f.status })}
      onCreate={b => create(b, api.orders.create).then(()=>{})}
      onUpdate={(id,b) => update(id,b,api.orders.update).then(()=>{})}
      onDelete={id => remove(id, api.orders.delete)}
      openNew={openNew} onCloseNew={onCloseNew} searchQuery={searchQuery}
      searchKeys={['orderNo','customerName','assignee']}
    />
  )
}

// ── Invoices ────────────────────────────────────────────────────
export function InvoicesPage({ openNew, onCloseNew, searchQuery }: { openNew:boolean; onCloseNew:()=>void; searchQuery:string }) {
  const { data, loading, create, update, remove } = useInvoices()
  return (
    <CrudPage<Invoice>
      title="請求" data={data} loading={loading}
      cols={[
        { label:'請求番号', render: i => <span className="mono" style={{color:'#185FA5'}}>{i.invoiceNo}</span> },
        { label:'顧客名', render: i => <b>{i.customerName}</b> },
        { label:'発行日', render: i => i.issueDate },
        { label:'支払期限', render: i => i.dueDate },
        { label:'金額', render: i => <b>{fmt(i.amount)}</b> },
        { label:'状態', render: i => <StatusPill status={i.status} /> },
      ]}
      formFields={[
        [{ id:'customerName', label:'請求先 *', placeholder:'顧客名' }],
        [{ id:'issueDate', label:'発行日', type:'date' }, { id:'dueDate', label:'支払期限', type:'date' }],
        [{ id:'amount', label:'請求額（円）', type:'number', placeholder:'0' }],
        [{ id:'status', label:'ステータス', options:['未入金','一部入金','入金済','期限超過'] }],
      ]}
      toForm={i => ({ customerName:i.customerName, issueDate:i.issueDate.replace(/\//g,'-'), dueDate:i.dueDate.replace(/\//g,'-'), amount:String(i.amount), status:i.status })}
      fromForm={(f, isEdit, ex) => ({ invoiceNo: ex?.invoiceNo??('INV-'+String(data.length+100).padStart(3,'0')), customerName:f.customerName, issueDate:f.issueDate.replace(/-/g,'/'), dueDate:f.dueDate.replace(/-/g,'/'), amount:parseInt(f.amount)||0, status:f.status })}
      onCreate={b => create(b, api.invoices.create).then(()=>{})}
      onUpdate={(id,b) => update(id,b,api.invoices.update).then(()=>{})}
      onDelete={id => remove(id, api.invoices.delete)}
      openNew={openNew} onCloseNew={onCloseNew} searchQuery={searchQuery}
      searchKeys={['invoiceNo','customerName']}
    />
  )
}

// ── Purchase ────────────────────────────────────────────────────
export function PurchasePage({ openNew, onCloseNew, searchQuery }: { openNew:boolean; onCloseNew:()=>void; searchQuery:string }) {
  const { data, loading, create, update, remove } = usePurchase()
  return (
    <CrudPage<PurchaseOrder>
      title="発注" data={data} loading={loading}
      cols={[
        { label:'発注番号', render: p => <span className="mono" style={{color:'#185FA5'}}>{p.poNo}</span> },
        { label:'仕入先', render: p => <b>{p.supplierName}</b> },
        { label:'発注日', render: p => p.orderDate },
        { label:'納品予定日', render: p => p.deliveryDate },
        { label:'金額', render: p => fmt(p.amount) },
        { label:'状態', render: p => <StatusPill status={p.status} /> },
      ]}
      formFields={[
        [{ id:'supplierName', label:'仕入先 *', placeholder:'仕入先名' }],
        [{ id:'orderDate', label:'発注日', type:'date' }, { id:'deliveryDate', label:'納品予定日', type:'date' }],
        [{ id:'amount', label:'発注額（円）', type:'number', placeholder:'0' }],
        [{ id:'status', label:'状態', options:['承認待ち','発注済','入荷済','取消'] }],
      ]}
      toForm={p => ({ supplierName:p.supplierName, orderDate:p.orderDate.replace(/\//g,'-'), deliveryDate:p.deliveryDate.replace(/\//g,'-'), amount:String(p.amount), status:p.status })}
      fromForm={(f, isEdit, ex) => ({ poNo: ex?.poNo??('PO-2026-'+String(data.length+100).padStart(3,'0')), supplierName:f.supplierName, orderDate:f.orderDate.replace(/-/g,'/'), deliveryDate:f.deliveryDate.replace(/-/g,'/'), amount:parseInt(f.amount)||0, status:f.status })}
      onCreate={b => create(b, api.purchase.create).then(()=>{})}
      onUpdate={(id,b) => update(id,b,api.purchase.update).then(()=>{})}
      onDelete={id => remove(id, api.purchase.delete)}
      openNew={openNew} onCloseNew={onCloseNew} searchQuery={searchQuery}
      searchKeys={['poNo','supplierName']}
    />
  )
}

// ── Customers ───────────────────────────────────────────────────
export function CustomersPage({ openNew, onCloseNew, searchQuery }: { openNew:boolean; onCloseNew:()=>void; searchQuery:string }) {
  const { data, loading, create, update, remove } = useCustomers()
  return (
    <CrudPage<Customer>
      title="顧客" data={data} loading={loading}
      cols={[
        { label:'顧客コード', render: c => <span className="mono">{c.code}</span> },
        { label:'会社名', render: c => <b style={{color:'#185FA5'}}>{c.name}</b> },
        { label:'業種', render: c => c.industry },
        { label:'与信限度額', render: c => fmt(c.creditLimit) },
        { label:'最終取引日', render: c => <span style={{fontSize:11,color:'#aaa'}}>{c.lastTransactionDate}</span> },
        { label:'状態', render: c => <StatusPill status={c.status} /> },
      ]}
      formFields={[
        [{ id:'name', label:'会社名 *', placeholder:'株式会社〇〇' }],
        [{ id:'industry', label:'業種', options:['IT・通信','製造業','卸売業','小売業','サービス業','建設業','農業','その他'] },
         { id:'creditLimit', label:'与信限度額（円）', type:'number', placeholder:'1000000' }],
        [{ id:'status', label:'ステータス', options:['取引中','検討中','停止中'] }],
      ]}
      toForm={c => ({ name:c.name, industry:c.industry, creditLimit:String(c.creditLimit), status:c.status })}
      fromForm={(f, isEdit, ex) => ({ code: ex?.code??('CUS-'+String(data.length+1).padStart(3,'0')), name:f.name, industry:f.industry, creditLimit:parseInt(f.creditLimit)||0, lastTransactionDate: ex?.lastTransactionDate??new Date().toLocaleDateString('ja-JP'), status:f.status })}
      onCreate={b => create(b, api.customers.create).then(()=>{})}
      onUpdate={(id,b) => update(id,b,api.customers.update).then(()=>{})}
      onDelete={id => remove(id, api.customers.delete)}
      openNew={openNew} onCloseNew={onCloseNew} searchQuery={searchQuery}
      searchKeys={['name','code','industry']}
    />
  )
}

// ── Deals ───────────────────────────────────────────────────────
export function DealsPage({ openNew, onCloseNew, searchQuery }: { openNew:boolean; onCloseNew:()=>void; searchQuery:string }) {
  const { data, loading, create, update, remove } = useDeals()
  return (
    <CrudPage<Deal>
      title="商談" data={data} loading={loading}
      cols={[
        { label:'商談名', render: d => <b>{d.title}</b> },
        { label:'顧客', render: d => d.customerName },
        { label:'フェーズ', render: d => <StatusPill status={d.phase} /> },
        { label:'予算', render: d => fmt(d.budget) },
        { label:'予定日', render: d => <span style={{fontSize:11,color:'#aaa'}}>{d.dueDate}</span> },
        { label:'担当', render: d => d.assignee },
        { label:'確度', render: d => <b style={{color:d.probability>=70?'#3B6D11':d.probability>=50?'#854F0B':'#A32D2D'}}>{d.probability}%</b> },
      ]}
      formFields={[
        [{ id:'title', label:'商談名 *', placeholder:'商談名' }],
        [{ id:'customerName', label:'顧客名', placeholder:'顧客名' }],
        [{ id:'phase', label:'フェーズ', options:['提案','交渉','受注確定','失注'] }, { id:'probability', label:'確度（%）', type:'number', defaultValue:50 }],
        [{ id:'budget', label:'予算（円）', type:'number', placeholder:'1000000' }, { id:'assignee', label:'担当者', placeholder:'担当者名' }],
        [{ id:'dueDate', label:'予定受注日', type:'date' }],
      ]}
      toForm={d => ({ title:d.title, customerName:d.customerName, phase:d.phase, probability:String(d.probability), budget:String(d.budget), assignee:d.assignee, dueDate:d.dueDate.replace(/\//g,'-') })}
      fromForm={f => ({ title:f.title, customerName:f.customerName, phase:f.phase, probability:parseInt(f.probability)||0, budget:parseInt(f.budget)||0, assignee:f.assignee, dueDate:f.dueDate.replace(/-/g,'/') })}
      onCreate={b => create(b, api.deals.create).then(()=>{})}
      onUpdate={(id,b) => update(id,b,api.deals.update).then(()=>{})}
      onDelete={id => remove(id, api.deals.delete)}
      openNew={openNew} onCloseNew={onCloseNew} searchQuery={searchQuery}
      searchKeys={['title','customerName','assignee']}
    />
  )
}

// ── Tickets ─────────────────────────────────────────────────────
export function TicketsPage({ openNew, onCloseNew, searchQuery }: { openNew:boolean; onCloseNew:()=>void; searchQuery:string }) {
  const { data, loading, create, update, remove } = useTickets()
  return (
    <CrudPage<Ticket>
      title="チケット" data={data} loading={loading}
      cols={[
        { label:'顧客名', render: t => t.customerName },
        { label:'件名', render: t => <b>{t.subject}</b> },
        { label:'カテゴリ', render: t => t.category },
        { label:'優先度', render: t => <StatusPill status={t.priority} /> },
        { label:'担当', render: t => t.assignee },
        { label:'状態', render: t => <StatusPill status={t.status} /> },
      ]}
      formFields={[
        [{ id:'subject', label:'件名 *', placeholder:'お問い合わせ内容' }],
        [{ id:'customerName', label:'顧客名', placeholder:'顧客名' }],
        [{ id:'category', label:'カテゴリ', options:['技術障害','請求関連','使い方','営業','書類依頼','その他'] }, { id:'priority', label:'優先度', options:['低','中','高','緊急'] }],
        [{ id:'assignee', label:'担当者', placeholder:'担当者名' }, { id:'status', label:'状態', options:['未対応','対応中','完了','保留'] }],
      ]}
      toForm={t => ({ subject:t.subject, customerName:t.customerName, category:t.category, priority:t.priority, assignee:t.assignee, status:t.status })}
      fromForm={f => ({ subject:f.subject, customerName:f.customerName, category:f.category, priority:f.priority, assignee:f.assignee, status:f.status })}
      onCreate={b => create(b, api.tickets.create).then(()=>{})}
      onUpdate={(id,b) => update(id,b,api.tickets.update).then(()=>{})}
      onDelete={id => remove(id, api.tickets.delete)}
      openNew={openNew} onCloseNew={onCloseNew} searchQuery={searchQuery}
      searchKeys={['customerName','subject','assignee']}
    />
  )
}
