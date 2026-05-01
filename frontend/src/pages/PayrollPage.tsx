import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { usePayroll, useAttendance, useEmployees } from '../hooks/useApi'
import { StatusPill } from '../components/ui/StatusPill'
import { Modal } from '../components/ui/Modal'
import { toast } from '../components/ui/Toast'
import { fmt } from '../lib/utils'
import type { Payroll, Employee, Attendance } from '../types'

interface Props { openNew:boolean; onCloseNew:()=>void; searchQuery:string; selYear:number; selMonth:number; onChangeYM:(y:number,m:number)=>void }

export function PayrollPage({ openNew, onCloseNew, searchQuery, selYear, selMonth, onChangeYM }: Props) {
  const { data: savedPayroll, reload: reloadPayroll } = usePayroll(selYear, selMonth)
  const { data: attendance } = useAttendance(selYear, selMonth)
  const { data: employees } = useEmployees()
  const [editTarget, setEditTarget] = useState<Payroll|null>(null)
  const [form, setForm] = useState<Record<string,string>>({})
  const [saving, setSaving] = useState(false)

  useEffect(() => { api.ensureAttendance(selYear, selMonth) }, [selYear, selMonth])

  // 勤怠連動で給与計算
  const payData: Payroll[] = employees.filter(e=>e.status==='在籍').map(e => {
    const att = attendance.find(a=>a.employeeId===e.id)
    const otH = att?.overtimeHours ?? 0
    const otPay = Math.round(e.baseSalary/160*1.25*otH)
    const saved = savedPayroll.find(p=>p.employeeId===e.id)
    if (saved) return { ...saved, overtimePay: otPay, netSalary: saved.baseSalary+otPay+saved.allowances-saved.socialInsurance-saved.incomeTax-saved.residentTax }
    const gross = e.baseSalary + otPay
    const ins=Math.round(gross*.15), tax=Math.round(gross*.05), res=Math.round(gross*.04)
    return { id:'auto_'+e.id, employeeId:e.id, employeeName:e.name, year:selYear, month:selMonth, baseSalary:e.baseSalary, overtimePay:otPay, allowances:0, socialInsurance:ins, incomeTax:tax, residentTax:res, netSalary:gross-ins-tax-res, status:'未確定', _auto:true }
  })

  const filtered = searchQuery ? payData.filter(p=>p.employeeName.includes(searchQuery)) : payData
  const totalNet = payData.reduce((s,p)=>s+p.netSalary,0)
  const totalGross = payData.reduce((s,p)=>s+p.baseSalary+p.overtimePay+p.allowances,0)
  const curYear = new Date().getFullYear()

  const openEdit = async (p: Payroll) => {
    // 自動計算行を先に保存
    if (p._auto) {
      const { _auto, ...body } = p
      const saved = await api.payroll.create(body)
      await reloadPayroll()
      setEditTarget(saved)
      setForm({ employeeName:saved.employeeName, baseSalary:String(saved.baseSalary), overtimePay:String(saved.overtimePay), allowances:String(saved.allowances), socialInsurance:String(saved.socialInsurance), incomeTax:String(saved.incomeTax), residentTax:String(saved.residentTax), status:saved.status })
    } else {
      setEditTarget(p)
      setForm({ employeeName:p.employeeName, baseSalary:String(p.baseSalary), overtimePay:String(p.overtimePay), allowances:String(p.allowances), socialInsurance:String(p.socialInsurance), incomeTax:String(p.incomeTax), residentTax:String(p.residentTax), status:p.status })
    }
  }

  const handleSubmit = async () => {
    if (!editTarget) return
    setSaving(true)
    try {
      const b = { baseSalary:parseInt(form.baseSalary)||0, overtimePay:parseInt(form.overtimePay)||0, allowances:parseInt(form.allowances)||0, socialInsurance:parseInt(form.socialInsurance)||0, incomeTax:parseInt(form.incomeTax)||0, residentTax:parseInt(form.residentTax)||0, status:form.status }
      const net = b.baseSalary+b.overtimePay+b.allowances-b.socialInsurance-b.incomeTax-b.residentTax
      await api.payroll.update(editTarget.id, { ...b, netSalary:net })
      toast('給与情報を更新しました'); setEditTarget(null); reloadPayroll()
    } catch { toast('更新に失敗しました','err') }
    finally { setSaving(false) }
  }

  const handleBulkConfirm = async () => {
    await api.bulkConfirm(selYear, selMonth)
    // 自動行も永続化
    for (const p of payData.filter(x=>x._auto)) {
      const { _auto, ...body } = p
      await api.payroll.create(body)
    }
    await api.bulkConfirm(selYear, selMonth)
    toast('一括確定しました'); reloadPayroll()
  }

  const handleBulkPay = async () => {
    const res = await api.bulkPay(selYear, selMonth) as {updated:number}
    if (!res.updated) { toast('確定済みのデータがありません','err'); return }
    toast(`${res.updated}名分を支払済にしました`); reloadPayroll()
  }

  const cycleStatus = async (p: Payroll) => {
    const cycle: Record<string,string> = {'未確定':'確定','確定':'支払済','支払済':'未確定'}
    if (p._auto) {
      const { _auto, ...body } = p
      const saved = await api.payroll.create({...body, status: cycle[p.status]??'確定'})
      toast('ステータス: '+saved.status); reloadPayroll()
    } else {
      await api.payroll.patch(p.id, {status: cycle[p.status]??'確定'})
      toast('ステータス: '+(cycle[p.status]??'確定')); reloadPayroll()
    }
  }

  const f = (id: string) => form[id] ?? ''
  const previewNet = (parseInt(f('baseSalary'))||0)+(parseInt(f('overtimePay'))||0)+(parseInt(f('allowances'))||0)-(parseInt(f('socialInsurance'))||0)-(parseInt(f('incomeTax'))||0)-(parseInt(f('residentTax'))||0)

  return (
    <div id="content">
      <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:12,flexWrap:'wrap'}}>
        <select className="sel" style={{width:100}} value={selYear} onChange={e=>onChangeYM(parseInt(e.target.value),selMonth)}>
          {Array.from({length:4},(_,i)=>curYear-2+i).map(y=><option key={y} value={y}>{y}年</option>)}
        </select>
        <select className="sel" style={{width:80}} value={selMonth} onChange={e=>onChangeYM(selYear,parseInt(e.target.value))}>
          {Array.from({length:12},(_,i)=>i+1).map(m=><option key={m} value={m}>{m}月</option>)}
        </select>
        <span style={{fontSize:12,color:'#999'}}>勤怠連動</span>
        <div style={{marginLeft:'auto',display:'flex',gap:6}}>
          <button className="btn btn-sm" onClick={handleBulkConfirm}>✓ 一括確定</button>
          <button className="btn btn-sm btn-pri" onClick={handleBulkPay}>💴 一括支払済</button>
        </div>
      </div>
      <div className="summary-grid">
        <div className="kcard"><div className="kl">総支給額（{selYear}年{selMonth}月）</div><div className="kv" style={{fontSize:15}}>{fmt(totalGross)}</div></div>
        <div className="kcard"><div className="kl">差引支給額合計</div><div className="kv" style={{fontSize:15}}>{fmt(totalNet)}</div></div>
        <div className="kcard"><div className="kl">対象人数</div><div className="kv" style={{fontSize:15}}>{payData.length}名</div></div>
      </div>
      <div className="card">
        <table className="tbl">
          <thead><tr><th>従業員名</th><th>基本給</th><th>残業手当</th><th>手当</th><th>社保</th><th>所得税</th><th>住民税</th><th>差引支給額</th><th>状態</th><th /></tr></thead>
          <tbody>
            {filtered.length===0
              ? <tr><td colSpan={10}><div className="empty">従業員が登録されていません</div></td></tr>
              : filtered.map(p => (
                <tr key={p.id}>
                  <td><b>{p.employeeName}</b>{p._auto&&<span style={{fontSize:9,color:'#b07800',marginLeft:4}}>自動</span>}</td>
                  <td>{fmt(p.baseSalary)}</td>
                  <td><span style={{color:'#633806'}}>{fmt(p.overtimePay)}</span></td>
                  <td>{fmt(p.allowances)}</td>
                  <td><span style={{color:'#c0392b'}}>-{fmt(p.socialInsurance)}</span></td>
                  <td><span style={{color:'#c0392b'}}>-{fmt(p.incomeTax)}</span></td>
                  <td><span style={{color:'#c0392b'}}>-{fmt(p.residentTax)}</span></td>
                  <td><b style={{color:'#185FA5'}}>{fmt(p.netSalary)}</b></td>
                  <td>
                    <button className="btn btn-sm" style={{minWidth:52,background:p.status==='支払済'?'#EAF3DE':p.status==='確定'?'#E6F1FB':'#f5f5f5',color:p.status==='支払済'?'#27500A':p.status==='確定'?'#0C447C':'#555'}} onClick={()=>cycleStatus(p)}>{p.status}</button>
                  </td>
                  <td><div className="row-actions"><button className="btn btn-sm" onClick={()=>openEdit(p)}>編集</button></div></td>
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>

      <Modal open={!!editTarget} title="給与情報を編集" onClose={()=>setEditTarget(null)} onSubmit={handleSubmit} submitLabel="更新" loading={saving}>
        {editTarget && <>
          <div><label className="lbl">従業員名</label><input className="inp" value={f('employeeName')} onChange={e=>setForm(p=>({...p,employeeName:e.target.value}))} /></div>
          <div className="frow">
            <div><label className="lbl">基本給（円）</label><input className="inp" type="number" value={f('baseSalary')} onChange={e=>setForm(p=>({...p,baseSalary:e.target.value}))} /></div>
            <div><label className="lbl">残業手当（円）</label><input className="inp" type="number" value={f('overtimePay')} onChange={e=>setForm(p=>({...p,overtimePay:e.target.value}))} /></div>
          </div>
          <div className="frow">
            <div><label className="lbl">各種手当（円）</label><input className="inp" type="number" value={f('allowances')} onChange={e=>setForm(p=>({...p,allowances:e.target.value}))} /></div>
            <div><label className="lbl">社会保険料（円）</label><input className="inp" type="number" value={f('socialInsurance')} onChange={e=>setForm(p=>({...p,socialInsurance:e.target.value}))} /></div>
          </div>
          <div className="frow">
            <div><label className="lbl">所得税（円）</label><input className="inp" type="number" value={f('incomeTax')} onChange={e=>setForm(p=>({...p,incomeTax:e.target.value}))} /></div>
            <div><label className="lbl">住民税（円）</label><input className="inp" type="number" value={f('residentTax')} onChange={e=>setForm(p=>({...p,residentTax:e.target.value}))} /></div>
          </div>
          <div style={{background:'#f0f7ff',borderRadius:6,padding:'8px 10px',fontSize:12}}>
            総支給: <b>{fmt((parseInt(f('baseSalary'))||0)+(parseInt(f('overtimePay'))||0)+(parseInt(f('allowances'))||0))}</b> ／ 差引支給額: <b style={{color:'#185FA5'}}>{fmt(previewNet)}</b>
          </div>
          <div><label className="lbl">状態</label>
            <select className="sel" value={f('status')} onChange={e=>setForm(p=>({...p,status:e.target.value}))}>
              {['未確定','確定','支払済'].map(s=><option key={s}>{s}</option>)}
            </select>
          </div>
        </>}
      </Modal>
    </div>
  )
}
