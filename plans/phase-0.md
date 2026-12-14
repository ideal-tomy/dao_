# フェーズ0：環境
親文書：[実装PLAN.md](./実装PLAN.md)

## 目的
`dao_/simulator` に Next.js（App Router）/ TypeScript / Tailwind の骨格だけを置く。計算式と画面遷移は書かない。フェーズ1が「エンジンを実装」だけで着手できる状態にする。

## 前提
なし（最初のフェーズ）。

## 触るパス
- `dao_/simulator/`（新規）
- `dao_/simulator/src/domain/`、`engine/`、`scenarios/`、`assistant/`、`features/simulator/`、`tests/`（空に近い骨格）
- `dao_/simulator/src/app/`（初期ページと globals）
- `dao_/06_Codex実装指示.md`（計画への1行リンク。このフェーズの作業範囲に含む）

触らない：`ideal_official`、兄弟デモ、`dao_` 直下の仕様 Markdown の中身（06 の1行を除く）。

## やること
1. `create-next-app` で App Router、TypeScript、Tailwind、`src/` あり。ESLint は付属のみ。版は lockfile に残す
2. 上記ディレクトリを用意する。各フォルダに `.gitkeep` または最小の `index` を置いて空でない状態にする
3. シナリオJSONは複製せず、親の `../scenario_skill_transfer_v01.json` を読む読み込み関数の枠を `src/scenarios` に置く
4. `globals.css` に 07 の色トークンだけ定義する。仮の金額やグラフは出さない
5. 初期ページは「フェーズ1で計算を実装する」と書く。ナビや比較UIは置かない
6. 試験ランナーを1本通し、中身は「JSONが読める」まで
7. README に起動コマンドと「数値の正は 03 と 08」だけ書く

## やらないこと
- 支払・純便益の計算式
- 体験・研究の画面遷移
- 提案モック
- `src/features/dao-demos`
- 公開デプロイ、DB、外部API

## 完了条件
- `simulator` で lint、typecheck、build が通る
- JSON読みの試験が通る（参加者5人、ratePerPoint 10、poolBudget 5000）
- 初期ページに仮の円金額が出ていない
- 色トークンが globals に定義されている

## 次
[phase-1.md](./phase-1.md)
