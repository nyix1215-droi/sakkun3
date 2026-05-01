import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { useJournal, useBsAssets, useBsLiab, useOrders, usePayroll } from '../hooks/useApi'
import { CrudPage, StatusPill, fmt } from './CrudPage'
import { Modal } from '../components/ui/Modal'
import { toast } from '../components/ui/Toast'
import type { JournalEntry, BSItem } from '../types'

// ── Journal ─────────────────────────────────────────────────────
const ACCS = ['売掛金','買掛金','普通預金','当座預金','売上高','仕入高','給与手当','未払金','未払費用','減価償却費','減価償却累計','資本金']

export function JournalPage({ openNew, onCloseNew, searchQuery }: { openNew:boolean; onCloseNew:()=>void; searchQuery:string }) {
  const { data, loading, create, update, remove } = useJournal()
  return (
    <CrudPage<JournalEntry>
      title="仕訳" data={data} loading={loading}
      cols={[
        { label:'仕訳日', render: j => <span style={{color:'#aaa',fontSize:11}}>{j.date}</span> },
        { label:'借方勘定', render: j => <b>{j.debitAccount}</b> },
        { label:'借方金額', render: j => <span className="mono">{fmt(j.debitAmount)}</span> },
        { label:'貸方勘定', render: j => <b>{j.creditAccount}</b> },
        { label:'貸方金額', render: j => <span className="mono">{fmt(j.creditAmount)}</span> },
        { label:'摘要', render: j => <span style={{color:'#666'}}>{j.description}</span> },
        { label:'状態', render: j => <StatusPill status={j.status} /> },
      ]}
      formFields={[
        [{ id:'date', label:'日付', type:'date' }],
        [{ id:'debitAccount', label:'借方勘定科目', options:ACCS }, { id:'debitAmount', label:'借方金額（円）', type:'number', defaultValue:0 }],
        [{ id:'creditAccount', label:'貸方勘定科目', options:ACCS }, { id:'creditAmount', label:'貸方金額（円）', type:'number', defaultValue:0 }],
        [{ id:'description', label:'摘要', placeholder:'取引内容' }],
        [{ id:'status', label:'状態', options:['申請中','承認済','差戻し'] }],
      ]}
      toForm={j => ({ date:j.date.replace(/\//g,'-'), debitAccount:j.debitAccount, debitAmount:String(j.debitAmount), creditAccount:j.creditAccount, creditAmount:String(j.creditAmount), description:j.description, status:j.status })}
      fromForm={f => ({ date:f.date.replace(/-/g,'/'), debitAccount:f.debitAccount, debitAmount:parseInt(f.debitAmount)||0, creditAccount:f.creditAccount, creditAmount:parseInt(f.creditAmount)||0, description:f.description, status:f.status })}
      onCreate={b => create(b, api.journal.create).then(()=>{})}
      onUpdate={(id,b) => update(id,b,api.journal.update).then(()=>{})}
      onDelete={id => remove(id, api.journal.delete)}
      openNew={openNew} onCloseNew={onCloseNew} searchQuery={searchQuery}
      searchKeys={['debitAccount','creditAccount','description']}
    />
  )
}

// ── Ledger ──────────────────────────────────────────────────────
export function LedgerPage() {
  const { data: journal } = useJournal()
  const [ledgerBase, setLedgerBase] = useState(38500000)
  const [editOpen, setEditOpen] = useState(false)
  const [inputVal, setInputVal] = useState('')

  useEffect(() => { api.ledgerBase().then(r => setLedgerBase(r.value)) }, [])

  const debit  = journal.filter(j=>j.debitAccount==='普通預金').reduce((s,j)=>s+j.debitAmount,0)
  const credit = journal.filter(j=>j.creditAccount==='普通預金').reduce((s,j)=>s+j.creditAmount,0)
  const total  = ledgerBase + debit - credit

  const handleSave = async () => {
    const v = parseInt(inputVal)
    if (isNaN(v)) { toast('正しい金額を入力してください','err'); return }
    await api.setLedgerBase(v)
    setLedgerBase(v); setEditOpen(false); toast('期首残高を更新しました')
  }

  return (
    <div id="content">
      <div style={{display:'flex',gap:12,marginBottom:12,flexWrap:'wrap'}}>
        <div className="kcard" style={{flex:1}}>
          <div className="kl">期首残高</div>
          <div style={{display:'flex',alignItems:'center',gap:8}}>
            <div className="kv" style={{fontSize:15}}>{fmt(ledgerBase)}</div>
            <button className="btn btn-sm" onClick={()=>{setInputVal(String(ledgerBase));setEditOpen(true)}}>変更</button>
          </div>
        </div>
        <div className="kcard" style={{flex:1}}><div className="kl">借方入金計</div><div className="kv" style={{fontSize:15,color:'#185FA5'}}>{fmt(debit)}</div></div>
        <div className="kcard" style={{flex:1}}><div className="kl">貸方出金計</div><div className="kv" style={{fontSize:15,color:'#c0392b'}}>-{fmt(credit)}</div></div>
        <div className="kcard" style={{flex:1}}><div className="kl">普通預金 推定残高</div><div className="kv" style={{fontSize:15}}>{fmt(total)}</div></div>
      </div>
      <div className="card">
        <div className="card-head">仕訳明細（普通預金 関連）</div>
        <table className="tbl">
          <thead><tr><th>日付</th><th>摘要</th><th>借方</th><th>貸方</th></tr></thead>
          <tbody>{journal.filter(j=>j.debitAccount==='普通預金'||j.creditAccount==='普通預金').map(j=>(
            <tr key={j.id}>
              <td style={{fontSize:11,color:'#aaa'}}>{j.date}</td>
              <td>{j.description}</td>
              <td className="mono" style={{color:'#185FA5'}}>{j.debitAccount==='普通預金'?fmt(j.debitAmount):'—'}</td>
              <td className="mono" style={{color:'#c0392b'}}>{j.creditAccount==='普通預金'?fmt(j.creditAmount):'—'}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <Modal open={editOpen} title="期首残高を変更" onClose={()=>setEditOpen(false)} onSubmit={handleSave} submitLabel="更新">
        <div><label className="lbl">普通預金 期首残高（円）</label><input className="inp" type="number" value={inputVal} onChange={e=>setInputVal(e.target.value)} /></div>
      </Modal>
    </div>
  )
}

// ── Reports ─────────────────────────────────────────────────────
export function ReportsPage() {
  const { data: orders } = useOrders()
  const { data: payroll } = usePayroll(new Date().getFullYear(), new Date().getMonth()+1)
  const { data: bsAssets, create: createAsset, update: updateAsset, remove: removeAsset, reload: reloadAssets } = useBsAssets()
  const { data: bsLiab, create: createLiab, update: updateLiab, remove: removeLiab, reload: reloadLiab } = useBsLiab()
  const [editItem, setEditItem] = useState<{item:BSItem|null;type:'asset'|'liab'}|null>(null)
  const [bsForm, setBsForm] = useState({name:'',amount:''})

  const ts = orders.reduce((s,o)=>s+o.totalAmount,0)
  const tp = payroll.filter(p=>p.status!=='未確定').reduce((s,p)=>s+p.baseSalary+p.overtimePay+p.allowances,0)
  const pl = [
    ['売上高',ts,false],['売上原価',Math.round(ts*.6),false],['売上総利益',Math.round(ts*.4),true],
    ['販売管理費',Math.round(ts*.2+tp*.1),false],['営業利益',Math.round(ts*.2-tp*.1),true],
    ['当期純利益',Math.round(ts*.15-tp*.1),true],
  ] as [string,number,boolean][]

  const ta = bsAssets.reduce((s,r)=>s+r.amount,0)
  const tl = bsLiab.reduce((s,r)=>s+r.amount,0)
  const equity = ta - tl

  const openBS = (item: BSItem|null, type: 'asset'|'liab') => {
    setEditItem({item,type}); setBsForm({name:item?.name??'',amount:String(item?.amount??'')})
  }
  const saveBS = async () => {
    if (!editItem) return
    const body = {name:bsForm.name, amount:parseInt(bsForm.amount)||0}
    if (!body.name) { toast('科目名は必須です','err'); return }
    try {
      if (editItem.item) {
        if (editItem.type==='asset') await updateAsset(editItem.item.id, body, api.bsAssets.update)
        else await updateLiab(editItem.item.id, body, api.bsLiab.update)
        toast('更新しました')
      } else {
        if (editItem.type==='asset') await createAsset(body as Omit<BSItem,'id'>, api.bsAssets.create)
        else await createLiab(body as Omit<BSItem,'id'>, api.bsLiab.create)
        toast('追加しました')
      }
      setEditItem(null)
    } catch { toast('保存に失敗しました','err') }
  }
  const deleteBS = async (id: string, type: 'asset'|'liab') => {
    if (!confirm('削除しますか？')) return
    if (type==='asset') await removeAsset(id, api.bsAssets.delete)
    else await removeLiab(id, api.bsLiab.delete)
    toast('削除しました','del')
  }

  return (
    <div id="content">
      <div className="g2">
        <div className="card">
          <div className="card-head">損益計算書（P/L）<span style={{fontSize:10,color:'#aaa',fontWeight:400,marginLeft:8}}>受注・給与データから自動計算</span></div>
          <table className="tbl">
            <thead><tr><th>科目</th><th style={{textAlign:'right'}}>金額</th></tr></thead>
            <tbody>{pl.map(([n,v,b]) => (
              <tr key={n}><td style={b?{fontWeight:500}:{}}>{n}</td>
              <td className="mono" style={{textAlign:'right',...(b?{color:'#185FA5',fontWeight:500}:{})}}>{fmt(v)}</td></tr>
            ))}</tbody>
          </table>
        </div>
        <div className="card">
          <div className="card-head">
            貸借対照表（B/S）
            <button className="btn btn-sm btn-pri" onClick={()=>openBS(null,'asset')}>＋ 資産追加</button>
          </div>
          <table className="tbl">
            <thead><tr><th>科目</th><th style={{textAlign:'right'}}>金額</th><th /></tr></thead>
            <tbody>
              <tr><td colSpan={3} style={{fontSize:10,color:'#aaa',padding:'6px 12px 2px'}}>【資産の部】</td></tr>
              {bsAssets.map(r=>(
                <tr key={r.id}>
                  <td>{r.name}</td>
                  <td className="mono" style={{textAlign:'right'}}>{fmt(r.amount)}</td>
                  <td><div className="row-actions">
                    <button className="btn btn-sm" onClick={()=>openBS(r,'asset')}>編集</button>
                    <button className="btn btn-sm btn-del" onClick={()=>deleteBS(r.id,'asset')}>削除</button>
                  </div></td>
                </tr>
              ))}
              <tr style={{background:'#fafafa'}}><td style={{fontWeight:500}}>資産合計</td><td className="mono" style={{textAlign:'right',fontWeight:500,color:'#185FA5'}}>{fmt(ta)}</td><td /></tr>
              <tr><td colSpan={3} style={{fontSize:10,color:'#aaa',padding:'6px 12px 2px'}}>【負債の部】</td></tr>
              {bsLiab.map(r=>(
                <tr key={r.id}>
                  <td>{r.name}</td>
                  <td className="mono" style={{textAlign:'right'}}>{fmt(r.amount)}</td>
                  <td><div className="row-actions">
                    <button className="btn btn-sm" onClick={()=>openBS(r,'liab')}>編集</button>
                    <button className="btn btn-sm btn-del" onClick={()=>deleteBS(r.id,'liab')}>削除</button>
                  </div></td>
                </tr>
              ))}
              <tr><td colSpan={3} style={{padding:'4px 12px',textAlign:'right'}}>
                <button className="btn btn-sm" onClick={()=>openBS(null,'liab')}>＋ 負債追加</button>
              </td></tr>
              <tr style={{background:'#fafafa'}}><td style={{fontWeight:500}}>負債合計</td><td className="mono" style={{textAlign:'right',fontWeight:500}}>{fmt(tl)}</td><td /></tr>
              <tr><td colSpan={3} style={{fontSize:10,color:'#aaa',padding:'6px 12px 2px'}}>【純資産の部】</td></tr>
              <tr><td>純資産（資産－負債）</td><td className="mono" style={{textAlign:'right',color:equity>=0?'#185FA5':'#c0392b',fontWeight:500}}>{fmt(equity)}</td><td /></tr>
              <tr style={{background:'#fafafa'}}><td style={{fontWeight:500}}>負債・純資産合計</td><td className="mono" style={{textAlign:'right',fontWeight:500,color:'#185FA5'}}>{fmt(ta)}</td><td /></tr>
            </tbody>
          </table>
        </div>
      </div>
      <Modal open={!!editItem} title={editItem?.item?(editItem.type==='asset'?'資産を編集':'負債を編集'):(editItem?.type==='asset'?'資産を追加':'負債を追加')} onClose={()=>setEditItem(null)} onSubmit={saveBS} submitLabel={editItem?.item?'更新':'追加'}>
        <div><label className="lbl">科目名 *</label><input className="inp" value={bsForm.name} onChange={e=>setBsForm(p=>({...p,name:e.target.value}))} placeholder="例: 現金・預金" /></div>
        <div><label className="lbl">金額（円）</label><input className="inp" type="number" value={bsForm.amount} onChange={e=>setBsForm(p=>({...p,amount:e.target.value}))} placeholder="0" /></div>
      </Modal>
    </div>
  )
}

// ── Settings ────────────────────────────────────────────────────
export function SettingsPage() {
  const { data: products } = useBsAssets() // just reuse for count
  return (
    <div id="content">
      <div className="g2">
        <div className="card">
          <div className="card-head">システム情報</div>
          <div style={{padding:14}}>
            {[['システム名','EnterpriseCore Sakkun'],['バージョン','v1.0.0'],['フロントエンド','React 18 + TypeScript'],['バックエンド','Node.js / Express  or  Python / FastAPI'],['デプロイ','AWS S3 + CloudFront + EC2']].map(([k,v])=>(
              <div key={k} style={{display:'flex',justifyContent:'space-between',padding:'5px 0',borderBottom:'1px solid #f0f0f0',fontSize:12}}>
                <span style={{color:'#aaa'}}>{k}</span><span>{v}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="card-head">API エンドポイント</div>
          <div style={{padding:14}}>
            {['products','inventory','orders','invoices','purchase','employees','attendance','payroll','journal','customers','deals','tickets'].map(e=>(
              <div key={e} style={{display:'flex',justifyContent:'space-between',padding:'4px 0',borderBottom:'1px solid #f0f0f0',fontSize:11}}>
                <span style={{color:'#aaa'}}>GET/POST/PUT/DELETE</span>
                <code style={{fontSize:11,color:'#185FA5'}}>/api/{e}</code>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
