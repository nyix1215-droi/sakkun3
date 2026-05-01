import { api } from '../lib/api'
import { useProducts } from '../hooks/useApi'
import { CrudPage, StatusPill, fmt } from './CrudPage'
import type { Product } from '../types'

const CATS = ['IT機器','周辺機器','消耗品','OA機器','家具','照明','その他']
const STATUSES = ['販売中','在庫僅少','販売停止']

export function ProductsPage({ openNew, onCloseNew, searchQuery }: { openNew:boolean; onCloseNew:()=>void; searchQuery:string }) {
  const { data, loading, create, update, remove } = useProducts()
  return (
    <CrudPage<Product>
      title="商品" data={data} loading={loading}
      cols={[
        { label:'商品名', render: p => <b>{p.name}</b> },
        { label:'コード', render: p => <span className="mono">{p.code}</span> },
        { label:'カテゴリ', render: p => p.category },
        { label:'単価', render: p => fmt(p.price) },
        { label:'在庫数', render: p => `${p.stock}個` },
        { label:'安全在庫', render: p => <span style={{color:'#aaa'}}>{p.safeStock}個</span> },
        { label:'状態', render: p => <StatusPill status={p.status} /> },
      ]}
      formFields={[
        [{ id:'name', label:'商品名 *', placeholder:'例: ノートPC 15インチ' }],
        [{ id:'category', label:'カテゴリ', options:CATS }, { id:'price', label:'単価（円）', type:'number', placeholder:'50000' }],
        [{ id:'stock', label:'在庫数', type:'number', defaultValue:0 }, { id:'safeStock', label:'安全在庫数', type:'number', defaultValue:10 }],
        [{ id:'status', label:'ステータス', options:STATUSES }],
      ]}
      toForm={p => ({ name:p.name, category:p.category, price:String(p.price), stock:String(p.stock), safeStock:String(p.safeStock), status:p.status })}
      fromForm={(f, isEdit, existing) => ({
        code: existing?.code ?? ('PRD-' + String(data.length+1).padStart(4,'0')),
        name: f.name, category: f.category,
        price: parseInt(f.price)||0, stock: parseInt(f.stock)||0,
        safeStock: parseInt(f.safeStock)||0, status: f.status
      })}
      onCreate={b => create(b, api.products.create).then(()=>{})}
      onUpdate={(id, b) => update(id, b, api.products.update).then(()=>{})}
      onDelete={id => remove(id, api.products.delete)}
      openNew={openNew} onCloseNew={onCloseNew} searchQuery={searchQuery}
      searchKeys={['name','code','category']}
    />
  )
}
