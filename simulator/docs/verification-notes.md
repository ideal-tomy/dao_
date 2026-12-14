# MVP 検証記録（フェーズ5）

2026-12-14｜技能継承シミュレーター `dao_/simulator`  
**実測データは使っていません。実AI API は接続していません。** 表示は合成シナリオとルールベース提案モックです。

## 自動検証コマンド

| コマンド | 結果（実施日 2026-12-14） |
|---|---|
| `npm run verify` | **成功**（test 27件・typecheck・lint・build） |
| `npm run test:text-color` | **成功**（fixtures + `src` 静査） |

### 単体試験の内訳

- エンジン・原資・時点・失敗3種・提案四案・JSON export/import・08 受け入れまとめ（`acceptance-08.test.ts`）
- 文字色静査（`text-color-audit.test.ts` + `src/testSupport/textColorAudit.ts`）

## 文字色検査

### 静査（リポジトリ）

- 禁止: 薄灰系リテラル、`text-muted` / `text-opacity` / `disabled:opacity`、`opacity: 0.x`、半透明 `color: rgba(..., <1)`
- placeholder / disabled は `globals.css` で `--text` + `opacity: 1` を明示

### 実ブラウザ（computed style 抜粋）

実施: `http://localhost:3010/`（Playwright、入口）

| 要素 | color | opacity | 祖先 opacity 積 |
|---|---|---:|---:|
| body | rgb(24, 35, 43) | 1 | 1 |
| footer | rgb(24, 35, 43) | 1 | 1 |
| button[disabled] | rgb(24, 35, 43) | 1 | 1 |
| h1 | rgb(24, 35, 43) | 1 | 1 |

薄灰・祖先による薄字は **0件**（`badCount: 0`）。

※ 全画面・全状態の網羅的 computed 走査は未自動化。代表画面で手順を残し、以降の変更時は `npm run test:text-color` を必須とする。

## ブラウザ操作記録

環境: `npx next dev -p 3010`、Windows、Playwright による操作（スクリーンショットのみでは完了としない）。

### 体験モード

| 幅 | 操作 | 結果 |
|---|---|---|
| 390px | 入口 → 活動 → 当初 → 6か月比較 → 調整 → **下部ナビ「提案」** → 保存ダイアログ → キャンセル | `/experience/proposal` まで到達。ダイアログに「議決でも送金でもありません」を確認 |
| 390px | `/experience/compare` で B−A **−325円** 表示、`scrollWidth === clientWidth`（横スクロールなし） | OK |
| 1280px | `/experience/compare` で `scrollWidth === clientWidth`（1265） | OK |

### 研究モード

| 幅 | 操作 | 結果 |
|---|---|---|
| 390px | 失敗ケース: **基準** B−A **−325円**、**Aの成果35** **+60円**、**Bの成果40** **−115円** | 08 と一致 |
| 390px | 台帳: 「支払済み」セクション表示 | OK |
| 390px | 書き出し: 「JSONを書き出す」「初期データへ戻す」ボタン | OK |

## 08 試験チェックリスト

| 項目 | 自動試験 | ブラウザ |
|---|---|---|
| 基準・30% の金額表 | `engine-baseline.test.ts` | 体験・比較で −325 確認 |
| 失敗3種の B−A | `engine-variants.test.ts`, `acceptance-08.test.ts` | 研究・失敗で確認 |
| asOf 0/1 で未来 O 非公開 | `engine-timing.test.ts` | — |
| 未確定を純便益に含めない | `engine-timing.test.ts` | — |
| 原資 1000/500 トランシェ拒否 | `engine-pool.test.ts` | — |
| 提案四案＝エンジン | `assistant-proposals.test.ts`, `acceptance-08.test.ts` | 提案画面で B−A 表示 |
| JSON に研究ラベル・ξ なし | `research-export.test.ts` | — |
| 研究ラベル外しても台帳不変 | `engine-variants.test.ts` | — |
| 文字色トークン | `text-color-audit.test.ts` | 入口で computed 抜粋 |

## 画面上的な免責

- 各ヘッダー: 「仮想データ・技能継承」
- 全ページフッター: `MvpDisclaimer`（合成・モック・実AI未接続）
- 提案: 「モック」「研究ラベルは入力に渡していません」
- 保存確認: 「デモ上の承認です。議決でも送金でもありません」

## 未対応一覧（意図的。08 の「実装で埋めない」）

| 項目 | 状態 |
|---|---|
| 記録負担・検証待ちの円 | **未実装**（数値なし） |
| 確認が1年後になるケースの台帳 | **未実装** |
| A の行動コスト増の試験 | **未実装** |
| 行動適応モデル（切替は無効表示のみ） | **未実装** |
| 比例配分ポリシー | **未実装** |
| T02 以外の攻略スイート | **未実装** |
| T16（退会後も正当な後期報酬）を D=0 で示す | **未実装**（08 どおり D=0 では示せない） |
| 50〜200 人・36か月生成 | **未実装** |
| 模擬投票・複数レビュアー | **未実装** |
| 業種デモ（資産維持・ファン活動画面） | **入口で無効**のみ |
| 公開デプロイ URL | **未設定** |
| 実AI API | **未接続** |
| ξ 計器・BC・ZK・トークン | **対象外** |

**上記以外で未対応の必須 MVP 項目: なし**（フェーズ0〜4 の完了条件は `npm run verify` で満たす）。

## 次の段階（MVP 外）

業種デモ、人数拡張、行動適応、公開ホスティングは別計画とする。