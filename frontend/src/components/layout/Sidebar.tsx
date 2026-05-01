import type { PageKey } from '../../types'

interface NavItem { key: PageKey; label: string; icon: string; badge?: number }
interface Group { label: string; items: NavItem[] }

interface Props {
  current: PageKey
  onNav: (p: PageKey) => void
  pendingOrders: number
  openTickets: number
  totalEmployees: number
  totalCustomers: number
}

export function Sidebar({ current, onNav, pendingOrders, openTickets, totalEmployees, totalCustomers }: Props) {
  const groups: Group[] = [
    { label: 'メイン', items: [{ key:'dashboard', label:'ダッシュボード', icon:'▦' }] },
    { label: '在庫・販売', items: [
      { key:'products',  label:'商品マスタ',  icon:'◫' },
      { key:'inventory', label:'在庫管理',    icon:'▤' },
      { key:'orders',    label:'受注管理',    icon:'◨', badge: pendingOrders },
      { key:'invoices',  label:'請求管理',    icon:'◩' },
      { key:'purchase',  label:'発注管理',    icon:'◪' },
    ]},
    { label: '人事・給与', items: [
      { key:'employees',  label:'従業員管理', icon:'◎', badge: totalEmployees },
      { key:'attendance', label:'勤怠管理',   icon:'◷' },
      { key:'payroll',    label:'給与計算',   icon:'◈' },
    ]},
    { label: '会計・財務', items: [
      { key:'journal', label:'仕訳入力',   icon:'◰' },
      { key:'ledger',  label:'総勘定元帳', icon:'◱' },
      { key:'reports', label:'決算書',     icon:'◲' },
    ]},
    { label: '顧客管理', items: [
      { key:'customers', label:'顧客マスタ',   icon:'◉', badge: totalCustomers },
      { key:'deals',     label:'商談管理',     icon:'◍' },
      { key:'tickets',   label:'問い合わせ',   icon:'◌', badge: openTickets },
    ]},
    { label: '設定', items: [{ key:'settings', label:'設定', icon:'⚙' }] },
  ]

  return (
    <nav id="sb">
      <div className="sb-brand">
        <div className="sb-logo">ERP</div>
        <div>
          <div className="sb-title">EnterpriseCore Sakkun</div>
          <div className="sb-ver">v1.0.0</div>
        </div>
      </div>
      {groups.map(g => (
        <div key={g.label} className="sb-group">
          <div className="sb-label">{g.label}</div>
          {g.items.map(item => (
            <button key={item.key} className={`nav${current===item.key?' on':''}`} onClick={() => onNav(item.key)}>
              <span className="ic">{item.icon}</span>
              {item.label}
              {item.badge != null && item.badge > 0 && <span className="badge">{item.badge}</span>}
            </button>
          ))}
        </div>
      ))}
    </nav>
  )
}
