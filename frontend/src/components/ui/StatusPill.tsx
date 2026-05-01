import { STATUS_COLOR } from '../../lib/utils'
export function StatusPill({ status }: { status: string }) {
  return <span className={`pill ${STATUS_COLOR[status] ?? 'p-gray'}`}>{status}</span>
}
