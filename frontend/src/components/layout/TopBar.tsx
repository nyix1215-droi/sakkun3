import type { PageKey } from '../../types'

const BCS: Record<PageKey,string> = {
  dashboard:'ダッシュボード', products:'在庫・販売 › 商品マスタ', inventory:'在庫・販売 › 在庫管理',
  orders:'在庫・販売 › 受注管理', invoices:'在庫・販売 › 請求管理', purchase:'在庫・販売 › 発注管理',
  employees:'人事・給与 › 従業員管理', attendance:'人事・給与 › 勤怠管理', payroll:'人事・給与 › 給与計算',
  journal:'会計・財務 › 仕訳入力', ledger:'会計・財務 › 総勘定元帳', reports:'会計・財務 › 決算書',
  customers:'顧客管理 › 顧客マスタ', deals:'顧客管理 › 商談管理', tickets:'顧客管理 › 問い合わせ',
  settings:'設定',
}
const NO_NEW: PageKey[] = ['dashboard','ledger','reports','settings']

interface Props { page: PageKey; onNew: () => void; search: string; onSearch: (q:string)=>void }

export function TopBar({ page, onNew, search, onSearch }: Props) {
  const bc = BCS[page]; const parts = bc.split(' › ')
  const showSearch = !['dashboard','ledger','reports','settings'].includes(page)
  return (
    <div id="topbar">
      <div className="bc">
        {parts.length > 1 ? <>{parts.slice(0,-1).join(' › ')} › <b>{parts.at(-1)}</b></> : <b>{bc}</b>}
      </div>
      <div style={{ marginLeft:'auto', display:'flex', gap:8 }}>
        {showSearch && <input className="search" placeholder="検索..." value={search} onChange={e=>onSearch(e.target.value)} />}
        {!NO_NEW.includes(page) && <button className="btn btn-pri" onClick={onNew}>＋ 新規登録</button>}
      </div>
    </div>
  )
}
