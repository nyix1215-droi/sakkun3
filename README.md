# EnterpriseCore Sakkun ERP — フルスタック版

HTMLファイルと全く同じ機能を React + Node.js/Python で実装したフルスタック構成です。

## 構成

```
erp-fullstack/
├── backend/
│   ├── server.js       # Node.js / Express API サーバー
│   ├── main.py         # Python / FastAPI API サーバー（代替）
│   ├── db.js           # インメモリDB + シードデータ
│   ├── package.json
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── App.tsx
    │   ├── pages/      # 全16画面
    │   ├── components/ # Sidebar, TopBar, Modal, Toast, StatusPill
    │   ├── hooks/      # useApi, useList (データ取得)
    │   ├── lib/        # api.ts (APIクライアント), utils.ts
    │   └── types/      # TypeScript型定義
    ├── package.json
    └── vite.config.ts  # /api → localhost:3001 プロキシ設定
```

## セットアップ & 起動

### Node.js バックエンド（推奨）

```bash
# バックエンド起動
cd backend
npm install
npm run dev
# → http://localhost:3001

# フロントエンド起動（別ターミナル）
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

### Python バックエンド（代替）

```bash
# バックエンド起動
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 3001
# → http://localhost:3001

# フロントエンド起動（別ターミナル）
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

## API エンドポイント一覧

| メソッド | パス | 説明 |
|---------|------|------|
| GET | /api/products | 商品一覧 |
| POST | /api/products | 商品登録 |
| PUT | /api/products/:id | 商品更新 |
| DELETE | /api/products/:id | 商品削除 |
| GET | /api/dashboard | ダッシュボード集計 |
| POST | /api/attendance/ensure | 勤怠自動補完 |
| POST | /api/payroll/bulk-confirm | 一括確定 |
| POST | /api/payroll/bulk-pay | 一括支払済 |
| GET/PUT | /api/ledgerBase | 元帳期首残高 |

（inventory, orders, invoices, purchase, employees, attendance, payroll, journal, customers, deals, tickets, bsAssets, bsLiab も同様の CRUD）

## 本番デプロイ（AWS）

- **フロントエンド**: `npm run build` → S3 + CloudFront
- **バックエンド**: EC2 または ECS（Node.js）/ Lambda（Python）
- **DB**: 本番環境では PostgreSQL（RDS）への移行を推奨
