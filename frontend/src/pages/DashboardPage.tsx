import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { fmt } from '../lib/utils'
import { StatusPill } from '../components/ui/StatusPill'
import type { Order, InventoryItem } from '../types'

export function DashboardPage({ onNav }: { onNav: (p: string) => void }) {
  const [summary, setSummary] = useState({ totalSales:0, alerts:0, activeEmployees:0, pendingOrders:0, openTickets:0 })
  const [orders, setOrders] = useState<Order[]>([])
  const [alertItems, setAlertItems] = useState<InventoryItem[]>([])

  useEffect(() => {
    api.dashboard().then(setSummary)
    api.orders.list().then(d => setOrders(d.slice(0,5)))
    api.inventory.list().then(d => setAlertItems(d.filter(i => i.status !== '正常')))
  }, [])

  const months = ['12月','1月','2月','3月','4月','5月']
  const salesData = [180000,250000,310000,420000,350000, summary.totalSales]
  const maxS = Math.max(...salesData, 1)

  return (
    <div id="content">
      <div className="kgrid">
        <div className="kcard"><div className="kl">売上合計</div><div className="kv">{fmt(summary.totalSales)}</div><div className="kd">受注データより集計</div></div>
        <div className="kcard"><div className="kl">受注件数</div><div className="kv">{orders.length}件</div><div className="kd">累計</div></div>
        <div className="kcard"><div className="kl">在庫アラート</div><div className="kv">{summary.alerts}件</div><div className={`kd${summary.alerts>0?' red':''}`}>{summary.alerts>0?'要対応':'問題なし'}</div></div>
        <div className="kcard"><div className="kl">従業員数</div><div className="kv">{summary.activeEmployees}名</div><div className="kd">在籍中</div></div>
      </div>
      <div className="g2">
        <div className="card">
          <div className="card-head">売上推移（入金ベース）</div>
          <div style={{display:'flex',alignItems:'flex-end',gap:3,padding:'10px 14px 0',height:100}}>
            {salesData.map((v,i) => <div key={i} className="bar-c" style={{height:Math.round(v/maxS*80),background:i===5?'#185FA5':'#B5D4F4',flex:1}} title={`${months[i]}: ${fmt(v)}`} />)}
          </div>
          <div style={{display:'flex',justifyContent:'space-between',padding:'4px 14px 8px',fontSize:9,color:'#aaa'}}>
            {months.map(m => <span key={m}>{m}</span>)}
          </div>
        </div>
        <div className="card">
          <div className="card-head">在庫アラート</div>
          {alertItems.length === 0
            ? <div className="empty">アラートなし</div>
            : <table className="tbl"><thead><tr><th>商品名</th><th>在庫</th><th>状態</th></tr></thead>
              <tbody>{alertItems.map(i => <tr key={i.id}><td>{i.productName}</td><td>{i.quantity}個</td><td><StatusPill status={i.status} /></td></tr>)}</tbody></table>
          }
        </div>
      </div>
      <div className="card">
        <div className="card-head">
          最新受注
          <button className="btn btn-sm" onClick={() => onNav('orders')}>一覧 →</button>
        </div>
        <table className="tbl">
          <thead><tr><th>受注番号</th><th>顧客名</th><th>受注日</th><th>金額</th><th>担当</th><th>状態</th></tr></thead>
          <tbody>{orders.map(o => (
            <tr key={o.id}>
              <td><span className="mono" style={{color:'#185FA5'}}>{o.orderNo}</span></td>
              <td>{o.customerName}</td><td>{o.orderDate}</td>
              <td><b>{fmt(o.totalAmount)}</b></td><td>{o.assignee}</td>
              <td><StatusPill status={o.status} /></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  )
}
