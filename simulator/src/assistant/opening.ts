export function openingLineFromCompareBA(compareBA: number): string {
  if (compareBA > 0) {
    return "活動を記録したBさんの差引額が、技術指導をしたAさんを上回っています。";
  }
  if (compareBA < 0) {
    return "技術指導をしたAさんの差引額が、活動を記録したBさんを上回っています。";
  }
  return "技術指導をしたAさんと活動を記録したBさんの差引額は同じです。";
}

/** a がすでに低いときに「100%の問題が残っている」とは言わない。 */
export function observationLine(
  compareBA: number,
  earlyPermille: number,
): string {
  const staged = earlyPermille < 1000;
  if (staged && compareBA < 0) {
    return "成果を重視すると、当日に受け取れる金額が減る場合があります。各案の活動分を確認してください。";
  }
  if (staged && compareBA >= 0) {
    return "成果を評価しても、Aさんの差引額はBさん以下です。活動の割合や点数の上限を変えて比べられます。";
  }
  if (!staged && compareBA > 0) {
    return "現在は当日の活動だけで報酬が決まり、6か月後の成果は反映されません。";
  }
  if (!staged && compareBA <= 0) {
    return "現在は6か月後の成果を評価しません。成果を含める案と比べられます。";
  }
  return "現在の条件で4案を比較します。";
}