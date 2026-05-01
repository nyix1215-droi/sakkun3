import { api } from '../lib/api'
import { useEmployees } from '../hooks/useApi'
import { CrudPage, StatusPill, fmt } from './CrudPage'
import type { Employee } from '../types'
import { toast } from '../components/ui/Toast'

export function EmployeesPage({ openNew, onCloseNew, searchQuery }: { openNew:boolean; onCloseNew:()=>void; searchQuery:string }) {
  const { data, loading, create, update, remove } = useEmployees()
  return (
    <CrudPage<Employee>
      title="従業員" data={data} loading={loading}
      cols={[
        { label:'氏名', render: e => (
          <div style={{display:'flex',alignItems:'center',gap:7}}>
            <div style={{width:22,height:22,borderRadius:'50%',background:'#185FA5',color:'#fff',fontSize:9,display:'flex',alignItems:'center',justifyContent:'center'}}>{e.name[0]}</div>
            <b>{e.name}</b>
          </div>
        )},
        { label:'コード', render: e => <span className="mono">{e.code}</span> },
        { label:'部門', render: e => e.department },
        { label:'役職', render: e => e.title },
        { label:'雇用形態', render: e => <StatusPill status={e.employmentType} /> },
        { label:'基本給', render: e => fmt(e.baseSalary) },
        { label:'入社日', render: e => <span style={{color:'#aaa',fontSize:11}}>{e.hireDate}</span> },
        { label:'状態', render: e => <StatusPill status={e.status} /> },
      ]}
      formFields={[
        [{ id:'lastName', label:'姓 *', placeholder:'山田' }, { id:'firstName', label:'名', placeholder:'太郎' }],
        [{ id:'department', label:'部門', options:['営業部','開発部','人事部','経理部','システム部','物流部','総務部'] },
         { id:'title', label:'役職', options:['部長','課長','係長','主任','一般'] }],
        [{ id:'employmentType', label:'雇用形態', options:['正社員','契約社員','パート','アルバイト'] },
         { id:'baseSalary', label:'基本給（円）', type:'number', placeholder:'300000' }],
        [{ id:'hireDate', label:'入社日', type:'date' }, { id:'status', label:'状態', options:['在籍','休職','退職'] }],
      ]}
      toForm={e => {
        const parts = e.name.split(' ')
        return { lastName:parts[0]??'', firstName:parts[1]??'', department:e.department, title:e.title, employmentType:e.employmentType, baseSalary:String(e.baseSalary), hireDate:e.hireDate.replace(/\//g,'-'), status:e.status }
      }}
      fromForm={(f, isEdit, ex) => ({
        code: ex?.code??('EMP'+String(data.length+1).padStart(5,'0')),
        name: `${f.lastName} ${f.firstName}`.trim(),
        department:f.department, title:f.title, employmentType:f.employmentType,
        baseSalary:parseInt(f.baseSalary)||0, hireDate:f.hireDate.replace(/-/g,'/'), status:f.status
      })}
      onCreate={async b => {
        const emp = await api.employees.create(b)
        data.unshift(emp)
        // 当月勤怠を自動生成
        const now = new Date()
        await api.ensureAttendance(now.getFullYear(), now.getMonth()+1)
        toast('従業員を登録しました（勤怠も自動追加）')
      }}
      onUpdate={async (id, b) => {
        await api.employees.update(id, b)
        const idx = data.findIndex(x => x.id === id)
        if (idx !== -1) data[idx] = { ...data[idx], ...b }
      }}
      onDelete={id => remove(id, api.employees.delete)}
      openNew={openNew} onCloseNew={onCloseNew} searchQuery={searchQuery}
      searchKeys={['name','code','department']}
    />
  )
}
