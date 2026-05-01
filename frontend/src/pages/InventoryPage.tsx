import { api } from '../lib/api'
import { useInventory } from '../hooks/useApi'
import { CrudPage, StatusPill } from './CrudPage'
import type { InventoryItem } from '../types'
import { today } from '../lib/utils'

export function InventoryPage({ openNew, onCloseNew, searchQuery }: { openNew:boolean; onCloseNew:()=>void; searchQuery:string }) {
  const { data, loading, create, update, remove } = useInventory()
  const calcStatus = (qty: number, safe: number) =>
    qty===0?'欠品':qty<safe*.3?'危険':qty<safe?'不足':'正常'
  return (
    <CrudPage<InventoryItem>
      title="在庫" data={data} loading={loading}
      cols={[
        { label:'商品名', render: i => <b>{i.productName}</b> },
        { label:'倉庫', render: i => i.warehouse },
        { label:'在庫数', render: i => <b>{i.quantity}個</b> },
        { label:'安全在庫', render: i => <span style={{color:'#aaa'}}>{i.safeStock}個</span> },
        { label:'在庫率', render: i => {
          const r = i.safeStock>0?Math.round(i.quantity/i.safeStock*100):100
          const bc = r>=100?'#639922':r>=50?'#BA7517':'#E24B4A'
          return <div className="bar-wrap"><div className="bar-bg"><div className="bar-fill" style={{width:`${Math.min(r,100)}%`,background:bc}} /></div><span style={{fontSize:10,color:'#aaa'}}>{r}%</span></div>
        }},
        { label:'最終更新', render: i => <span style={{color:'#aaa',fontSize:11}}>{i.lastUpdated}</span> },
        { label:'状態', render: i => <StatusPill status={i.status} /> },
      ]}
      formFields={[
        [{ id:'productName', label:'商品名 *', placeholder:'商品名' }],
        [{ id:'warehouse', label:'倉庫', options:['第1倉庫','第2倉庫','第3倉庫'] }],
        [{ id:'quantity', label:'在庫数', type:'number', defaultValue:0 }, { id:'safeStock', label:'安全在庫数', type:'number', defaultValue:0 }],
      ]}
      toForm={i => ({ productName:i.productName, warehouse:i.warehouse, quantity:String(i.quantity), safeStock:String(i.safeStock) })}
      fromForm={(f) => {
        const qty=parseInt(f.quantity)||0, safe=parseInt(f.safeStock)||0
        return { productName:f.productName, warehouse:f.warehouse, quantity:qty, safeStock:safe, status:calcStatus(qty,safe), lastUpdated:today() }
      }}
      onCreate={b => create(b, api.inventory.create).then(()=>{})}
      onUpdate={(id,b) => update(id,b,api.inventory.update).then(()=>{})}
      onDelete={id => remove(id, api.inventory.delete)}
      openNew={openNew} onCloseNew={onCloseNew} searchQuery={searchQuery}
      searchKeys={['productName','warehouse']}
    />
  )
}
