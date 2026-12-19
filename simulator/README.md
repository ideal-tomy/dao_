# 貢献度測定シミュレーター

行動と後日の成果を、時刻つきの記録として扱う。計算は、その時点までに見える記録から入力を作る。旧デモの文書と画面は `archive/2026-12-19-demo-ui/` に移した。親フォルダの研究文書と `plans` はそのまま残している。

## 残しているもの

- 計算の裏側: `src/engine`、`src/domain`、`src/scenarios`
- エンジン試験: `tests/engine-*.test.ts`、`tests/acceptance-08.test.ts`、`tests/scenario-load.test.ts`、`tests/timeline.test.ts`、`tests/timeline-evaluate.test.ts`
- 旧画面のURLは、見つからない案内を出す

## 起動

```bash
npm install
npm run dev
```

トップは記録の時系列。完成までの大枠は [完成までの作業.md](./完成までの作業.md)。

## 確認

```bash
npm run lint
npm run typecheck
npm run test
```
