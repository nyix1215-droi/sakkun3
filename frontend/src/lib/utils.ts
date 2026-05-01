export const fmt = (n: number) => '¥' + Math.round(n).toLocaleString('ja-JP')

export const STATUS_COLOR: Record<string,string> = {
  '販売中':'p-green','在庫僅少':'p-amber','販売停止':'p-gray',
  '正常':'p-green','不足':'p-amber','欠品':'p-red','危険':'p-red',
  '完了':'p-green','入荷済':'p-green','発注済':'p-blue',
  '承認済':'p-green','申請中':'p-blue','未申請':'p-gray','差戻し':'p-red','未入力':'p-gray',
  '支払済':'p-green','確定':'p-blue','未確定':'p-gray',
  '取引中':'p-green','停止中':'p-red','検討中':'p-amber',
  '受注確定':'p-green','提案':'p-blue','交渉':'p-amber','失注':'p-red',
  '対応中':'p-blue','未対応':'p-red','処理中':'p-blue','受注':'p-blue','取消':'p-red',
  '入金済':'p-green','一部入金':'p-blue','未入金':'p-amber','承認待ち':'p-amber',
  '在籍':'p-green','休職':'p-amber','退職':'p-gray',
  '低':'p-gray','中':'p-blue','高':'p-amber','緊急':'p-red',
  '正社員':'p-green','契約社員':'p-blue','パート':'p-amber','アルバイト':'p-gray'
}

export const uid = () => 'tmp_' + Date.now() + Math.random().toString(36).slice(2,6)
export const today = () => new Date().toLocaleDateString('ja-JP')
