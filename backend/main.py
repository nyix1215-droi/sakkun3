"""
EnterpriseCore Sakkun ERP - Python/FastAPI Backend
起動: uvicorn main:app --reload --port 3001
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, Any
from uuid import uuid4
import copy

app = FastAPI(title="EnterpriseCore Sakkun ERP API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

# ── In-memory DB ────────────────────────────────────────────────
db: dict[str, Any] = {
    "products": [
        {"id":"p1","code":"PRD-0001","name":"ノートPC 15インチ","category":"IT機器","price":120000,"stock":25,"safeStock":10,"status":"販売中"},
        {"id":"p2","code":"PRD-0002","name":"ワイヤレスマウス","category":"周辺機器","price":3500,"stock":8,"safeStock":20,"status":"在庫僅少"},
        {"id":"p3","code":"PRD-0003","name":"コピー用紙 A4","category":"消耗品","price":1200,"stock":150,"safeStock":50,"status":"販売中"},
        {"id":"p4","code":"PRD-0004","name":"モニター 24インチ","category":"IT機器","price":45000,"stock":0,"safeStock":5,"status":"販売停止"},
        {"id":"p5","code":"PRD-0005","name":"USBキーボード","category":"周辺機器","price":5800,"stock":32,"safeStock":15,"status":"販売中"},
    ],
    "inventory": [
        {"id":"i1","productName":"ノートPC 15インチ","warehouse":"第1倉庫","quantity":25,"safeStock":10,"status":"正常","lastUpdated":"2026/04/25"},
        {"id":"i2","productName":"ワイヤレスマウス","warehouse":"第1倉庫","quantity":8,"safeStock":20,"status":"不足","lastUpdated":"2026/04/26"},
        {"id":"i3","productName":"コピー用紙 A4","warehouse":"第2倉庫","quantity":150,"safeStock":50,"status":"正常","lastUpdated":"2026/04/27"},
        {"id":"i4","productName":"モニター 24インチ","warehouse":"第1倉庫","quantity":0,"safeStock":5,"status":"欠品","lastUpdated":"2026/04/20"},
    ],
    "orders": [
        {"id":"o1","orderNo":"SO-2026-001","customerName":"株式会社テック","orderDate":"2026/04/20","dueDate":"2026/04/30","totalAmount":350000,"assignee":"田中","status":"完了"},
        {"id":"o2","orderNo":"SO-2026-002","customerName":"佐藤商事","orderDate":"2026/04/25","dueDate":"2026/05/10","totalAmount":120000,"assignee":"鈴木","status":"処理中"},
        {"id":"o3","orderNo":"SO-2026-003","customerName":"山田工業","orderDate":"2026/04/28","dueDate":"2026/05/15","totalAmount":280000,"assignee":"田中","status":"受注"},
    ],
    "invoices": [
        {"id":"inv1","invoiceNo":"INV-001","customerName":"株式会社テック","issueDate":"2026/04/30","dueDate":"2026/05/31","amount":350000,"status":"入金済"},
        {"id":"inv2","invoiceNo":"INV-002","customerName":"佐藤商事","issueDate":"2026/04/30","dueDate":"2026/05/31","amount":120000,"status":"未入金"},
        {"id":"inv3","invoiceNo":"INV-003","customerName":"山田工業","issueDate":"2026/05/01","dueDate":"2026/05/31","amount":280000,"status":"一部入金"},
    ],
    "purchase": [
        {"id":"po1","poNo":"PO-2026-001","supplierName":"OAサプライ","orderDate":"2026/04/15","deliveryDate":"2026/04/22","amount":50000,"status":"入荷済"},
        {"id":"po2","poNo":"PO-2026-002","supplierName":"テックパーツ","orderDate":"2026/04/28","deliveryDate":"2026/05/05","amount":180000,"status":"発注済"},
        {"id":"po3","poNo":"PO-2026-003","supplierName":"文具堂","orderDate":"2026/05/01","deliveryDate":"2026/05/08","amount":25000,"status":"承認待ち"},
    ],
    "employees": [
        {"id":"e1","code":"EMP00001","name":"山田 太郎","department":"人事部","title":"部長","employmentType":"正社員","baseSalary":500000,"hireDate":"2020/04/01","status":"在籍"},
        {"id":"e2","code":"EMP00002","name":"佐藤 花子","department":"開発部","title":"課長","employmentType":"正社員","baseSalary":450000,"hireDate":"2021/06/01","status":"在籍"},
        {"id":"e3","code":"EMP00003","name":"鈴木 一郎","department":"営業部","title":"一般","employmentType":"正社員","baseSalary":380000,"hireDate":"2022/04/01","status":"在籍"},
        {"id":"e4","code":"EMP00004","name":"田中 美咲","department":"経理部","title":"係長","employmentType":"正社員","baseSalary":400000,"hireDate":"2021/10/01","status":"在籍"},
        {"id":"e5","code":"EMP00005","name":"伊藤 健","department":"営業部","title":"一般","employmentType":"契約社員","baseSalary":280000,"hireDate":"2023/04/01","status":"在籍"},
    ],
    "attendance": [
        {"id":"a1","employeeId":"e1","employeeName":"山田 太郎","year":2026,"month":5,"scheduledDays":20,"workedDays":20,"paidLeaveDays":0,"overtimeHours":10,"lateCount":0,"status":"承認済"},
        {"id":"a2","employeeId":"e2","employeeName":"佐藤 花子","year":2026,"month":5,"scheduledDays":20,"workedDays":18,"paidLeaveDays":2,"overtimeHours":5,"lateCount":1,"status":"承認済"},
        {"id":"a3","employeeId":"e3","employeeName":"鈴木 一郎","year":2026,"month":5,"scheduledDays":20,"workedDays":20,"paidLeaveDays":0,"overtimeHours":25,"lateCount":0,"status":"申請中"},
    ],
    "payroll": [
        {"id":"pr1","employeeId":"e1","employeeName":"山田 太郎","year":2026,"month":5,"baseSalary":500000,"overtimePay":35000,"allowances":20000,"socialInsurance":75000,"incomeTax":25000,"residentTax":20000,"netSalary":435000,"status":"支払済"},
        {"id":"pr2","employeeId":"e2","employeeName":"佐藤 花子","year":2026,"month":5,"baseSalary":450000,"overtimePay":15000,"allowances":10000,"socialInsurance":65000,"incomeTax":20000,"residentTax":18000,"netSalary":372000,"status":"確定"},
        {"id":"pr3","employeeId":"e3","employeeName":"鈴木 一郎","year":2026,"month":5,"baseSalary":380000,"overtimePay":47500,"allowances":0,"socialInsurance":55000,"incomeTax":15000,"residentTax":12000,"netSalary":345500,"status":"未確定"},
    ],
    "journal": [
        {"id":"j1","date":"2026/04/20","debitAccount":"普通預金","debitAmount":594000,"creditAccount":"売掛金","creditAmount":594000,"description":"東京物産 入金","status":"承認済"},
        {"id":"j2","date":"2026/04/15","debitAccount":"給与手当","debitAmount":825000,"creditAccount":"普通預金","creditAmount":825000,"description":"給与振込","status":"承認済"},
        {"id":"j3","date":"2026/04/10","debitAccount":"仕入高","debitAmount":245000,"creditAccount":"普通預金","creditAmount":245000,"description":"仕入代金支払","status":"承認済"},
    ],
    "customers": [
        {"id":"c1","code":"CUS-001","name":"株式会社テック","industry":"IT・通信","creditLimit":5000000,"lastTransactionDate":"2026/04/20","status":"取引中"},
        {"id":"c2","code":"CUS-002","name":"佐藤商事","industry":"卸売業","creditLimit":3000000,"lastTransactionDate":"2026/04/25","status":"取引中"},
        {"id":"c3","code":"CUS-003","name":"山田工業","industry":"製造業","creditLimit":2000000,"lastTransactionDate":"2026/04/28","status":"取引中"},
    ],
    "deals": [
        {"id":"d1","title":"サーバーリプレース","customerName":"株式会社テック","phase":"提案","budget":2000000,"dueDate":"2026/06/30","assignee":"田中","probability":70},
        {"id":"d2","title":"ERP導入支援","customerName":"佐藤商事","phase":"交渉","budget":1500000,"dueDate":"2026/07/15","assignee":"鈴木","probability":55},
        {"id":"d3","title":"セキュリティ診断","customerName":"山田工業","phase":"受注確定","budget":500000,"dueDate":"2026/05/31","assignee":"田中","probability":95},
    ],
    "tickets": [
        {"id":"t1","customerName":"佐藤商事","subject":"ログインできない","category":"技術障害","priority":"高","assignee":"佐藤","status":"対応中"},
        {"id":"t2","customerName":"株式会社テック","subject":"請求書の再発行依頼","category":"請求関連","priority":"中","assignee":"田中","status":"完了"},
        {"id":"t3","customerName":"山田工業","subject":"操作方法の確認","category":"使い方","priority":"低","assignee":"鈴木","status":"完了"},
    ],
    "ledgerBase": 38500000,
    "bsAssets": [
        {"id":"bs1","name":"現金・預金","amount":38404000},
        {"id":"bs2","name":"売掛金","amount":15000000},
        {"id":"bs3","name":"棚卸資産","amount":8000000},
        {"id":"bs4","name":"固定資産","amount":30000000},
    ],
    "bsLiab": [
        {"id":"bl1","name":"買掛金","amount":12000000},
        {"id":"bl2","name":"未払金","amount":8000000},
    ],
}

def get_collection(key: str):
    if key not in db or not isinstance(db[key], list):
        raise HTTPException(status_code=404, detail=f"Collection '{key}' not found")
    return db[key]

def make_crud(key: str):
    @app.get(f"/api/{key}")
    def list_items(year: Optional[int] = None, month: Optional[int] = None):
        items = get_collection(key)
        if key in ("attendance", "payroll") and (year or month):
            items = [i for i in items if (not year or i.get("year") == year) and (not month or i.get("month") == month)]
        return items

    @app.get(f"/api/{key}/{{item_id}}")
    def get_item(item_id: str):
        items = get_collection(key)
        item = next((i for i in items if i["id"] == item_id), None)
        if not item:
            raise HTTPException(status_code=404, detail="Not found")
        return item

    @app.post(f"/api/{key}", status_code=201)
    def create_item(body: dict):
        items = get_collection(key)
        item = {"id": str(uuid4()), **body}
        items.insert(0, item)
        return item

    @app.put(f"/api/{key}/{{item_id}}")
    def update_item(item_id: str, body: dict):
        items = get_collection(key)
        idx = next((i for i, x in enumerate(items) if x["id"] == item_id), None)
        if idx is None:
            raise HTTPException(status_code=404, detail="Not found")
        items[idx] = {**items[idx], **body, "id": item_id}
        return items[idx]

    @app.patch(f"/api/{key}/{{item_id}}")
    def patch_item(item_id: str, body: dict):
        items = get_collection(key)
        idx = next((i for i, x in enumerate(items) if x["id"] == item_id), None)
        if idx is None:
            raise HTTPException(status_code=404, detail="Not found")
        items[idx] = {**items[idx], **body}
        return items[idx]

    @app.delete(f"/api/{key}/{{item_id}}")
    def delete_item(item_id: str):
        items = get_collection(key)
        idx = next((i for i, x in enumerate(items) if x["id"] == item_id), None)
        if idx is None:
            raise HTTPException(status_code=404, detail="Not found")
        items.pop(idx)
        return {"success": True}

for col in ["products","inventory","orders","invoices","purchase","employees","attendance","payroll","journal","customers","deals","tickets","bsAssets","bsLiab"]:
    make_crud(col)

@app.get("/api/ledgerBase")
def get_ledger_base():
    return {"value": db["ledgerBase"]}

@app.put("/api/ledgerBase")
def set_ledger_base(body: dict):
    db["ledgerBase"] = body["value"]
    return {"value": db["ledgerBase"]}

@app.get("/api/dashboard")
def dashboard():
    return {
        "totalSales": sum(o["totalAmount"] for o in db["orders"]),
        "alerts": sum(1 for i in db["inventory"] if i["status"] != "正常"),
        "activeEmployees": sum(1 for e in db["employees"] if e["status"] == "在籍"),
        "pendingOrders": sum(1 for o in db["orders"] if o["status"] in ("受注","処理中")),
        "openTickets": sum(1 for t in db["tickets"] if t["status"] in ("未対応","対応中")),
    }

@app.post("/api/attendance/ensure")
def ensure_attendance(body: dict):
    year, month = body["year"], body["month"]
    added = []
    for e in db["employees"]:
        if e["status"] != "在籍":
            continue
        has = any(a["employeeId"] == e["id"] and a["year"] == year and a["month"] == month for a in db["attendance"])
        if not has:
            rec = {"id": str(uuid4()), "employeeId": e["id"], "employeeName": e["name"],
                   "year": year, "month": month, "scheduledDays": 20, "workedDays": 0,
                   "paidLeaveDays": 0, "overtimeHours": 0, "lateCount": 0, "status": "未入力"}
            db["attendance"].append(rec)
            added.append(rec)
    return {"added": added}

@app.post("/api/payroll/bulk-confirm")
def bulk_confirm(body: dict):
    year, month = body.get("year"), body.get("month")
    count = 0
    for p in db["payroll"]:
        if (not year or p.get("year") == year) and (not month or p.get("month") == month):
            if p["status"] == "未確定":
                p["status"] = "確定"
                count += 1
    return {"updated": count}

@app.post("/api/payroll/bulk-pay")
def bulk_pay(body: dict):
    year, month = body.get("year"), body.get("month")
    count = 0
    for p in db["payroll"]:
        if (not year or p.get("year") == year) and (not month or p.get("month") == month):
            if p["status"] == "確定":
                p["status"] = "支払済"
                count += 1
    return {"updated": count}

@app.get("/api/health")
def health():
    from datetime import datetime
    return {"status": "ok", "time": datetime.now().isoformat()}
