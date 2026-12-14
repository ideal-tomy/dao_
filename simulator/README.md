# 貢献度の比較シミュレーター

技能継承シナリオのローカル研究デモ。数値の正は親フォルダの `03_検証シナリオと初期データ.md` と `08_実装前決定事項.md`。段階手順は `../plans/実装PLAN.md`。

## 起動

```bash
npm install
npm run dev
```

## 確認

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

フェーズ1まで完了。評価エンジンは `src/engine/evaluate.ts`。単体試験は 08 の表と一致する。体験画面はフェーズ2以降。
