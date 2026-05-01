import { useState, useMemo } from 'react'
import { StatusPill } from '../components/ui/StatusPill'
import { Modal } from '../components/ui/Modal'
import { toast } from '../components/ui/Toast'
import { fmt } from '../lib/utils'

interface Col<T> { label: string; render: (row: T) => React.ReactNode; searchKey?: keyof T }

interface FormField {
  id: string; label: string; type?: string
  options?: string[]; placeholder?: string; defaultValue?: string | number
}

interface Props<T extends { id: string }> {
  title: string
  data: T[]
  loading: boolean
  cols: Col<T>[]
  formFields: FormField[][]  // rows of fields
  formTitle?: (isEdit: boolean) => string
  toForm: (row: T) => Record<string, string>
  fromForm: (vals: Record<string, string>, isEdit: boolean, existing?: T) => Omit<T, 'id'>
  onCreate: (body: Omit<T, 'id'>) => Promise<void>
  onUpdate: (id: string, body: Partial<T>) => Promise<void>
  onDelete: (id: string) => Promise<void>
  openNew: boolean
  onCloseNew: () => void
  searchQuery: string
  searchKeys: (keyof T)[]
  emptyMsg?: string
  summarySlot?: React.ReactNode
}

export function CrudPage<T extends { id: string }>({
  title, data, loading, cols, formFields, formTitle, toForm, fromForm,
  onCreate, onUpdate, onDelete, openNew, onCloseNew, searchQuery, searchKeys, emptyMsg, summarySlot
}: Props<T>) {
  const [editTarget, setEditTarget] = useState<T | null>(null)
  const [form, setForm] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [delConfirm, setDelConfirm] = useState<T | null>(null)

  const modalOpen = openNew || !!editTarget

  const open = (row: T | null) => {
    setEditTarget(row)
    setForm(row ? toForm(row) : Object.fromEntries(
      formFields.flat().map(f => [f.id, String(f.defaultValue ?? '')])
    ))
    onCloseNew()
  }

  const handleClose = () => { setEditTarget(null); onCloseNew() }

  const handleSubmit = async () => {
    setSaving(true)
    try {
      if (editTarget) {
        await onUpdate(editTarget.id, fromForm(form, true, editTarget) as Partial<T>)
        toast('更新しました')
      } else {
        await onCreate(fromForm(form, false) as Omit<T, 'id'>)
        toast('登録しました')
      }
      handleClose()
    } catch { toast('保存に失敗しました', 'err') }
    finally { setSaving(false) }
  }

  const handleDelete = async (row: T) => {
    try {
      await onDelete(row.id)
      toast('削除しました', 'del')
      setDelConfirm(null)
      if (editTarget?.id === row.id) handleClose()
    } catch { toast('削除に失敗しました', 'err') }
  }

  const filtered = useMemo(() => {
    if (!searchQuery) return data
    const q = searchQuery.toLowerCase()
    return data.filter(row => searchKeys.some(k => String(row[k] ?? '').toLowerCase().includes(q)))
  }, [data, searchQuery, searchKeys])

  if (loading) return <div id="content"><div className="empty">読み込み中...</div></div>

  return (
    <div id="content">
      {summarySlot}
      <div className="card">
        <table className="tbl">
          <thead><tr>{cols.map(c => <th key={c.label}>{c.label}</th>)}<th /></tr></thead>
          <tbody>
            {filtered.length === 0
              ? <tr><td colSpan={cols.length + 1}><div className="empty">{emptyMsg ?? `${title}がありません`}</div></td></tr>
              : filtered.map(row => (
                <tr key={row.id} className="data-row" onClick={() => open(row)}>
                  {cols.map(c => <td key={c.label}>{c.render(row)}</td>)}
                  <td>
                    <div className="row-actions">
                      <button className="btn btn-sm" onClick={e => { e.stopPropagation(); open(row) }}>編集</button>
                      <button className="btn btn-sm btn-del" onClick={e => { e.stopPropagation(); setDelConfirm(row) }}>削除</button>
                    </div>
                  </td>
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>

      {/* Edit/Create Modal */}
      <Modal
        open={modalOpen}
        title={formTitle ? formTitle(!!editTarget) : (editTarget ? `${title}を編集` : `${title}登録`)}
        onClose={handleClose}
        onSubmit={handleSubmit}
        submitLabel={editTarget ? '更新' : '登録'}
        loading={saving}
        deleteSlot={editTarget && <button className="btn btn-del" onClick={() => setDelConfirm(editTarget)}>削除</button>}
      >
        {formFields.map((row, ri) => (
          <div key={ri} className={row.length > 1 ? 'frow' : ''}>
            {row.map(f => (
              <div key={f.id}>
                <label className="lbl">{f.label}</label>
                {f.options
                  ? <select className="sel" value={form[f.id] ?? ''} onChange={e => setForm(p => ({ ...p, [f.id]: e.target.value }))}>
                      {f.options.map(o => <option key={o}>{o}</option>)}
                    </select>
                  : <input className="inp" type={f.type ?? 'text'} placeholder={f.placeholder} value={form[f.id] ?? ''}
                      onChange={e => setForm(p => ({ ...p, [f.id]: e.target.value }))} />
                }
              </div>
            ))}
          </div>
        ))}
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        open={!!delConfirm}
        title="削除の確認"
        onClose={() => setDelConfirm(null)}
        onSubmit={() => delConfirm && handleDelete(delConfirm)}
        submitLabel="削除する"
      >
        <div className="del-confirm">このデータを削除しますか？この操作は取り消せません。</div>
      </Modal>
    </div>
  )
}

// Re-export for convenience
export { StatusPill, fmt }
