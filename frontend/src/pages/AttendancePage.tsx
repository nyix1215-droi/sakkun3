import { useEffect } from 'react'
import { api } from '../lib/api'
import { useAttendance } from '../hooks/useApi'
import { CrudPage, StatusPill } from './CrudPage'
import type { Attendance } from '../types'

interface Props { openNew:boolean; onCloseNew:()=>void; searchQuery:string; selYear:number; selMonth:number; onChangeYM:(y:number,m:number)=>void }

export function AttendancePage({ openNew, onCloseNew, searchQuery, selYear, selMonth, onChangeYM }: Props) {
  const { data, loading, reload, update, remove } = useAttendance(selYear, selMonth)

  useEffect(() => {
    api.ensureAttendance(selYear, selMonth).then(() => reload())
  }, [selYear, selMonth, reload])

  const curYear = new Date().getFullYear()
  const yearOpts = Array.from({length:4},(_,i)=>curYear-2+i)

  return (
    <div id="content">
      <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:12}}>
        <select className="sel" style={{width:100}} value={selYear} onChange={e=>onChangeYM(parseInt(e.target.value),selMonth)}>
          {yearOpts.map(y=><option key={y} value={y}>{y}年</option>)}
        </select>
        <select className="sel" style={{width:80}} value={selMonth} onChange={e=>onChangeYM(selYear,parseInt(e.target.value))}>
          {Array.from({length:12},(_,i)=>i+1).map(m=><option key={m} value={m}>{m}月</option>)}
        </select>
        <span style={{fontSize:12,color:'#999'}}>{data.length}名</span>
      </div>
      <CrudPage<Attendance>
        title="勤怠" data={data} loading={loading}
        cols={[
          { label:'従業員名', render: a => <b>{a.employeeName}</b> },
          { label:'所定日数', render: a => `${a.scheduledDays}日` },
          { label:'出勤日数', render: a => `${a.workedDays}日` },
          { label:'有給取得', render: a => `${a.paidLeaveDays}日` },
          { label:'残業時間', render: a => `${a.overtimeHours}h` },
          { label:'遅刻/早退', render: a => `${a.lateCount}回` },
          { label:'状態', render: a => <StatusPill status={a.status} /> },
        ]}
        formFields={[
          [{ id:'employeeName', label:'従業員名 *', placeholder:'氏名' }],
          [{ id:'scheduledDays', label:'所定日数', type:'number', defaultValue:20 }, { id:'workedDays', label:'出勤日数', type:'number', defaultValue:0 }],
          [{ id:'paidLeaveDays', label:'有給取得日数', type:'number', defaultValue:0 }, { id:'overtimeHours', label:'残業時間（h）', type:'number', defaultValue:0 }],
          [{ id:'lateCount', label:'遅刻/早退（回）', type:'number', defaultValue:0 }, { id:'status', label:'状態', options:['未入力','未申請','申請中','承認済','差戻し'] }],
        ]}
        toForm={a => ({ employeeName:a.employeeName, scheduledDays:String(a.scheduledDays), workedDays:String(a.workedDays), paidLeaveDays:String(a.paidLeaveDays), overtimeHours:String(a.overtimeHours), lateCount:String(a.lateCount), status:a.status })}
        fromForm={(f, isEdit, ex) => ({ employeeId:ex?.employeeId??'', employeeName:f.employeeName, year:selYear, month:selMonth, scheduledDays:parseInt(f.scheduledDays)||20, workedDays:parseInt(f.workedDays)||0, paidLeaveDays:parseInt(f.paidLeaveDays)||0, overtimeHours:parseFloat(f.overtimeHours)||0, lateCount:parseInt(f.lateCount)||0, status:f.status })}
        onCreate={async b => { await api.attendance.create(b); reload() }}
        onUpdate={async (id,b) => { await update(id,b,api.attendance.update) }}
        onDelete={id => remove(id, api.attendance.delete)}
        openNew={openNew} onCloseNew={onCloseNew} searchQuery={searchQuery}
        searchKeys={['employeeName']}
        emptyMsg="この月の勤怠データがありません"
      />
    </div>
  )
}
