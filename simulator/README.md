# 貢献度測定シミュレーター

行動と後日の成果を、時刻つきの記録として扱う。計算は、その時点までに見える記録から入力を作る。旧デモの文書と画面は `archive/2026-12-19-demo-ui/` に移した。親フォルダの研究文書と `plans` はそのまま残している。

## 残しているもの

- 計算の裏側: `src/engine`、`src/domain`、`src/scenarios`
- エンジン試験: `tests/engine-*.test.ts`、`tests/acceptance-08.test.ts`、`tests/scenario-load.test.ts`、`tests/timeline.test.ts`、`tests/timeline-evaluate.test.ts`、`tests/link-candidates.test.ts`、`tests/auto-apply.test.ts`、`tests/appeals.test.ts`、`tests/decision-weight-input.test.ts`、`tests/completion-loop.test.ts`
- 旧画面のURLは、見つからない案内を出す

## 起動

```bash
npm install
npm run dev
```

トップは記録の時系列。完成までの大枠は [完成までの作業.md](./完成までの作業.md)。段1〜6の実装PLANは [実装PLAN/00_全体の流れ.md](./実装PLAN/00_全体の流れ.md) から読む。提案と議決の次段は [実装PLAN/07_提案と議決の全体.md](./実装PLAN/07_提案と議決の全体.md) から読む。段13のあと体験本線は [実装PLAN/14_体験本線の全体.md](./実装PLAN/14_体験本線の全体.md) から読む。

## 確認

段6まで（裏側・静的文字色）:

```bash
npm run verify:completion
```

ビルドまで含める:

```bash
npm run verify
```

画面操作と実ブラウザの文字色（本番サーバーが必要）:

```bash
npm run build
npx next start -p 3013
# 別ターミナル
npm run test:timeline-browser
```

完成記録: [完成の確認.md](./完成の確認.md)
