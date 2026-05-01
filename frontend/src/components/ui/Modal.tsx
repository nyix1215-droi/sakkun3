import { useEffect } from 'react'

interface Props {
  open: boolean
  title: string
  children: React.ReactNode
  onClose: () => void
  onSubmit?: () => void
  submitLabel?: string
  deleteSlot?: React.ReactNode
  loading?: boolean
}

export function Modal({ open, title, children, onClose, onSubmit, submitLabel='登録', deleteSlot, loading }: Props) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    if (open) document.addEventListener('keydown', h)
    return () => document.removeEventListener('keydown', h)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="modal-bg open" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal">
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="modal-x" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">{children}</div>
        <div className="modal-foot">
          <div>{deleteSlot}</div>
          <div className="modal-foot-r">
            <button className="btn" onClick={onClose}>キャンセル</button>
            {onSubmit && (
              <button className="btn btn-pri" onClick={onSubmit} disabled={loading}>
                {loading ? '処理中...' : submitLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
