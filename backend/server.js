import express from 'express'
import cors from 'cors'
import { v4 as uuidv4 } from 'uuid'
import { db } from './db.js'

const app = express()
app.use(cors())
app.use(express.json())

// ── Generic CRUD helper ────────────────────────────────────────
function crudRouter(key) {
  const r = express.Router()

  r.get('/', (req, res) => {
    let data = db[key]
    // attendance: year/month filter
    if (key === 'attendance' && (req.query.year || req.query.month)) {
      const yr = req.query.year ? parseInt(req.query.year) : null
      const mo = req.query.month ? parseInt(req.query.month) : null
      data = data.filter(a => (!yr || a.year === yr) && (!mo || a.month === mo))
    }
    // payroll: year/month filter
    if (key === 'payroll' && (req.query.year || req.query.month)) {
      const yr = req.query.year ? parseInt(req.query.year) : null
      const mo = req.query.month ? parseInt(req.query.month) : null
      data = data.filter(p => (!yr || p.year === yr) && (!mo || p.month === mo))
    }
    res.json(data)
  })

  r.get('/:id', (req, res) => {
    const item = db[key].find(x => x.id === req.params.id)
    if (!item) return res.status(404).json({ error: 'Not found' })
    res.json(item)
  })

  r.post('/', (req, res) => {
    const item = { id: uuidv4(), ...req.body }
    db[key].unshift(item)
    res.status(201).json(item)
  })

  r.put('/:id', (req, res) => {
    const idx = db[key].findIndex(x => x.id === req.params.id)
    if (idx === -1) return res.status(404).json({ error: 'Not found' })
    db[key][idx] = { ...db[key][idx], ...req.body, id: req.params.id }
    res.json(db[key][idx])
  })

  r.patch('/:id', (req, res) => {
    const idx = db[key].findIndex(x => x.id === req.params.id)
    if (idx === -1) return res.status(404).json({ error: 'Not found' })
    db[key][idx] = { ...db[key][idx], ...req.body }
    res.json(db[key][idx])
  })

  r.delete('/:id', (req, res) => {
    const idx = db[key].findIndex(x => x.id === req.params.id)
    if (idx === -1) return res.status(404).json({ error: 'Not found' })
    db[key].splice(idx, 1)
    res.json({ success: true })
  })

  return r
}

// ── Routes ─────────────────────────────────────────────────────
app.use('/api/products',   crudRouter('products'))
app.use('/api/inventory',  crudRouter('inventory'))
app.use('/api/orders',     crudRouter('orders'))
app.use('/api/invoices',   crudRouter('invoices'))
app.use('/api/purchase',   crudRouter('purchase'))
app.use('/api/employees',  crudRouter('employees'))
app.use('/api/attendance', crudRouter('attendance'))
app.use('/api/payroll',    crudRouter('payroll'))
app.use('/api/journal',    crudRouter('journal'))
app.use('/api/customers',  crudRouter('customers'))
app.use('/api/deals',      crudRouter('deals'))
app.use('/api/tickets',    crudRouter('tickets'))
app.use('/api/bsAssets',   crudRouter('bsAssets'))
app.use('/api/bsLiab',     crudRouter('bsLiab'))

// ── Ledger base ────────────────────────────────────────────────
app.get('/api/ledgerBase', (_, res) => res.json({ value: db.ledgerBase }))
app.put('/api/ledgerBase', (req, res) => {
  db.ledgerBase = req.body.value
  res.json({ value: db.ledgerBase })
})

// ── Payroll bulk actions ────────────────────────────────────────
app.post('/api/payroll/bulk-confirm', (req, res) => {
  const { year, month, ids } = req.body
  let count = 0
  if (ids) {
    ids.forEach(id => {
      const rec = db.payroll.find(p => p.id === id)
      if (rec && rec.status === '未確定') { rec.status = '確定'; count++ }
    })
  } else {
    db.payroll.filter(p => (!year || p.year === year) && (!month || p.month === month))
      .forEach(p => { if (p.status === '未確定') { p.status = '確定'; count++ } })
  }
  res.json({ updated: count })
})

app.post('/api/payroll/bulk-pay', (req, res) => {
  const { year, month } = req.body
  let count = 0
  db.payroll.filter(p => (!year || p.year === year) && (!month || p.month === month) && p.status === '確定')
    .forEach(p => { p.status = '支払済'; count++ })
  res.json({ updated: count })
})

// ── Dashboard summary ───────────────────────────────────────────
app.get('/api/dashboard', (_, res) => {
  const totalSales = db.orders.reduce((s, o) => s + o.totalAmount, 0)
  const alerts = db.inventory.filter(i => i.status !== '正常').length
  const activeEmployees = db.employees.filter(e => e.status === '在籍').length
  const pendingOrders = db.orders.filter(o => o.status === '受注' || o.status === '処理中').length
  const openTickets = db.tickets.filter(t => t.status === '未対応' || t.status === '対応中').length
  res.json({ totalSales, alerts, activeEmployees, pendingOrders, openTickets })
})

// ── Attendance ensure ───────────────────────────────────────────
app.post('/api/attendance/ensure', (req, res) => {
  const { year, month } = req.body
  const added = []
  db.employees.filter(e => e.status === '在籍').forEach(e => {
    const has = db.attendance.some(a => a.employeeId === e.id && a.year === year && a.month === month)
    if (!has) {
      const rec = { id: uuidv4(), employeeId: e.id, employeeName: e.name, year, month,
        scheduledDays: 20, workedDays: 0, paidLeaveDays: 0, overtimeHours: 0, lateCount: 0, status: '未入力' }
      db.attendance.push(rec)
      added.push(rec)
    }
  })
  res.json({ added })
})

// ── Health check ────────────────────────────────────────────────
app.get('/api/health', (_, res) => res.json({ status: 'ok', time: new Date().toISOString() }))

const PORT = process.env.PORT || 3001
app.listen(PORT, () => console.log(`✅ ERP API server running at http://localhost:${PORT}`))
