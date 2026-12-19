/** 体験画面用の行動説明。03 の表に合わせる。研究用の分類（strategy）は含めない。 */
export const PARTICIPANT_ACTIVITY: Record<
  string,
  { action: string; exitNote?: string }
> = {
  A: { action: "指導・手順改善・フォロー" },
  B: { action: "活動内容をこまめに記録" },
  C: { action: "事故予防・維持管理" },
  D: {
    action: "参加者同士で活動を評価",
    exitNote: "1か月後に退会予定",
  },
  E: { action: "共同活動（記録は少なめ）" },
};

export const PARTICIPANT_ORDER = ["A", "B", "C", "D", "E"] as const;

export const FUTURE_DEMO_LABELS = [
  { title: "資産維持", reason: "次のデモで公開予定" },
  { title: "ファン活動", reason: "次のデモで公開予定" },
] as const;