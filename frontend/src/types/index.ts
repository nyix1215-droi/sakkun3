export interface Product { id:string; code:string; name:string; category:string; price:number; stock:number; safeStock:number; status:string }
export interface InventoryItem { id:string; productName:string; warehouse:string; quantity:number; safeStock:number; status:string; lastUpdated:string }
export interface Order { id:string; orderNo:string; customerName:string; orderDate:string; dueDate:string; totalAmount:number; assignee:string; status:string }
export interface Invoice { id:string; invoiceNo:string; customerName:string; issueDate:string; dueDate:string; amount:number; status:string }
export interface PurchaseOrder { id:string; poNo:string; supplierName:string; orderDate:string; deliveryDate:string; amount:number; status:string }
export interface Employee { id:string; code:string; name:string; department:string; title:string; employmentType:string; baseSalary:number; hireDate:string; status:string }
export interface Attendance { id:string; employeeId:string; employeeName:string; year:number; month:number; scheduledDays:number; workedDays:number; paidLeaveDays:number; overtimeHours:number; lateCount:number; status:string }
export interface Payroll { id:string; employeeId:string; employeeName:string; year:number; month:number; baseSalary:number; overtimePay:number; allowances:number; socialInsurance:number; incomeTax:number; residentTax:number; netSalary:number; status:string; _auto?:boolean }
export interface JournalEntry { id:string; date:string; debitAccount:string; debitAmount:number; creditAccount:string; creditAmount:number; description:string; status:string }
export interface Customer { id:string; code:string; name:string; industry:string; creditLimit:number; lastTransactionDate:string; status:string }
export interface Deal { id:string; title:string; customerName:string; phase:string; budget:number; dueDate:string; assignee:string; probability:number }
export interface Ticket { id:string; customerName:string; subject:string; category:string; priority:string; assignee:string; status:string }
export interface BSItem { id:string; name:string; amount:number }

export type PageKey = 'dashboard'|'products'|'inventory'|'orders'|'invoices'|'purchase'|'employees'|'attendance'|'payroll'|'journal'|'ledger'|'reports'|'customers'|'deals'|'tickets'|'settings'
