# DAOシミュレーター 文言一覧

2026年12月15日 作業ツリー版。画面別に固有の文言を先に、複数画面で参照する定義を後に掲載。

**比較画面**　[ResearchCompareView.tsx](#s14)　「報酬の比較」

## 見出しの一覧

直接記述された見出しと、見出しに使う表示式を抜き出しています。

| 画面 | 階層 | 見出し |
|---|---|---|
| [/](#s0) | h1 | 5人の活動と報酬のシミュレーション |
| [/experience/activity](#s6) | h1 | 活動記録 |
| [/experience/activity](#s6) | h2 | 5人の活動と費用 |
| [/experience/adjust](#s7) | h1 | 報酬の配分設定 |
| [/experience/adjust](#s7) | h2 | 活動だけの場合と設定後の差引額 |
| [/experience/compare](#s8) | h1 | 報酬の比較 |
| [/experience/compare](#s8) | h2 | 活動費を引いた後の金額 |
| [/experience/compare](#s8) | h2 | 5人の内訳 |
| [/experience/initial](#s9) | h1 | 当日の活動に基づく報酬 |
| [/experience/initial](#s9) | h2 | 差引額（活動100%） |
| [/research/ledger](#s12) | h2 | {section.title} |
| [/research/compare](#s14) | h1 | 報酬の比較 |
| [/research/compare](#s14) | h2 | 参加者ごとの差引額 |
| [/research/export](#s15) | h1 | データ管理 |
| [/research/failure](#s16) | h1 | 検証シナリオ |
| [/research/ledger](#s17) | h1 | 報酬の支払い状況 |
| [/research/rules](#s18) | h1 | 評価ルールの設定 |
| [/story/people](#s21) | h1 | 報酬を渡したい人の選択 |
| [/story/people](#s21) | h2 | {focus.displayName}（{focus.id}） |
| [/story/people](#s21) | h2 | あなたが選んだ人 |
| [/story/time](#s22) | h3 | {person.displayName}（{person.id}） |
| [/story/time](#s24) | h1 | 参加者ごとの活動と成果 |
| [ConfirmSaveDialog.tsx](#s27) | h2 | 評価ルールを保存しますか？ |
| [ProposalPanel.tsx](#s28) | h1 | 評価ルールの変更案 |
| [ProposalPanel.tsx](#s28) | h2 | {option.title} |
| [BurdenPanel.tsx](#s30) | h2 | 確認が必要な項目と予算 |

## 画面別索引

各行から定義元に移動できます。共通部分はまとめて掲載しています。/research は /research/compare に転送されます。

| URL | この画面のみ | 共通の定義 |
|---|---|---|
| /experience/activity | [ParticipantActivityList.tsx](#s4) ・ [ActivityView.tsx](#s6) | [37](#s37) [40](#s40) [42](#s42) [43](#s43) [44](#s44) [45](#s45) [52](#s52) [53](#s53) [54](#s54) [55](#s55) [56](#s56) [57](#s57) [58](#s58) [59](#s59) [60](#s60) [61](#s61) [62](#s62) [63](#s63) [64](#s64) |
| /experience/adjust | [ScenarioConstants.tsx](#s5) ・ [AdjustView.tsx](#s7) | [26](#s26) [35](#s35) [37](#s37) [40](#s40) [41](#s41) [42](#s42) [43](#s43) [44](#s44) [45](#s45) [52](#s52) [53](#s53) [54](#s54) [55](#s55) [56](#s56) [57](#s57) [58](#s58) [59](#s59) [60](#s60) [61](#s61) [62](#s62) [63](#s63) [64](#s64) |
| /experience/compare | [CompareBlocks.tsx](#s1) ・ [CompareTable.tsx](#s2) ・ [CompareView.tsx](#s8) | [35](#s35) [36](#s36) [37](#s37) [38](#s38) [40](#s40) [41](#s41) [42](#s42) [43](#s43) [44](#s44) [45](#s45) [52](#s52) [53](#s53) [54](#s54) [55](#s55) [56](#s56) [57](#s57) [58](#s58) [59](#s59) [60](#s60) [61](#s61) [62](#s62) [63](#s63) [64](#s64) |
| /experience/initial | [NetUtilityBars.tsx](#s3) ・ [InitialView.tsx](#s9) | [40](#s40) [41](#s41) [42](#s42) [43](#s43) [44](#s44) [45](#s45) [52](#s52) [53](#s53) [54](#s54) [55](#s55) [56](#s56) [57](#s57) [58](#s58) [59](#s59) [60](#s60) [61](#s61) [62](#s62) [63](#s63) [64](#s64) |
| /experience/proposal |  | [27](#s27) [28](#s28) [42](#s42) [44](#s44) [45](#s45) [52](#s52) [53](#s53) [54](#s54) [55](#s55) [56](#s56) [57](#s57) [58](#s58) [59](#s59) [60](#s60) [61](#s61) [62](#s62) [63](#s63) [64](#s64) |
| / | [page.tsx](#s0) ・ [EntryDiagrams.tsx](#s19) | [39](#s39) [63](#s63) [64](#s64) |
| /research/compare | [labels.ts](#s10) ・ [ResearchCompareTable.tsx](#s11) ・ [ResearchCompareView.tsx](#s14) | [30](#s30) [31](#s31) [35](#s35) [36](#s36) [38](#s38) [41](#s41) [43](#s43) [46](#s46) [47](#s47) [48](#s48) [49](#s49) [50](#s50) [51](#s51) [52](#s52) [53](#s53) [54](#s54) [55](#s55) [56](#s56) [57](#s57) [58](#s58) [59](#s59) [60](#s60) [61](#s61) [62](#s62) [63](#s63) [64](#s64) |
| /research/export | [Toast.tsx](#s13) ・ [ResearchExportView.tsx](#s15) | [46](#s46) [47](#s47) [48](#s48) [49](#s49) [50](#s50) [51](#s51) [52](#s52) [53](#s53) [54](#s54) [55](#s55) [56](#s56) [57](#s57) [58](#s58) [59](#s59) [60](#s60) [61](#s61) [62](#s62) [63](#s63) [64](#s64) |
| /research/failure | [ResearchFailureView.tsx](#s16) | [29](#s29) [46](#s46) [47](#s47) [48](#s48) [49](#s49) [50](#s50) [51](#s51) [52](#s52) [53](#s53) [54](#s54) [55](#s55) [56](#s56) [57](#s57) [58](#s58) [59](#s59) [60](#s60) [61](#s61) [62](#s62) [63](#s63) [64](#s64) |
| /research/ledger | [ResearchLedger.tsx](#s12) ・ [ResearchLedgerView.tsx](#s17) | [30](#s30) [31](#s31) [36](#s36) [38](#s38) [46](#s46) [47](#s47) [48](#s48) [49](#s49) [50](#s50) [51](#s51) [52](#s52) [53](#s53) [54](#s54) [55](#s55) [56](#s56) [57](#s57) [58](#s58) [59](#s59) [60](#s60) [61](#s61) [62](#s62) [63](#s63) [64](#s64) |
| /research |  | [46](#s46) [47](#s47) [48](#s48) [49](#s49) [50](#s50) [51](#s51) [52](#s52) [53](#s53) [54](#s54) [55](#s55) [56](#s56) [57](#s57) [58](#s58) [59](#s59) [60](#s60) [61](#s61) [62](#s62) [63](#s63) [64](#s64) |
| /research/proposal |  | [27](#s27) [28](#s28) [46](#s46) [47](#s47) [48](#s48) [49](#s49) [50](#s50) [51](#s51) [52](#s52) [53](#s53) [54](#s54) [55](#s55) [56](#s56) [57](#s57) [58](#s58) [59](#s59) [60](#s60) [61](#s61) [62](#s62) [63](#s63) [64](#s64) |
| /research/rules | [ResearchRulesView.tsx](#s18) | [26](#s26) [29](#s29) [46](#s46) [47](#s47) [48](#s48) [49](#s49) [50](#s50) [51](#s51) [52](#s52) [53](#s53) [54](#s54) [55](#s55) [56](#s56) [57](#s57) [58](#s58) [59](#s59) [60](#s60) [61](#s61) [62](#s62) [63](#s63) [64](#s64) |
| /story/people | [MarkRow.tsx](#s20) ・ [PeopleView.tsx](#s21) | [25](#s25) [32](#s32) [33](#s33) [34](#s34) [39](#s39) [61](#s61) [62](#s62) [63](#s63) [64](#s64) |
| /story/time | [PersonTimeline.tsx](#s22) ・ [TimeStrip.tsx](#s23) ・ [TimeView.tsx](#s24) | [25](#s25) [32](#s32) [33](#s33) [34](#s34) [39](#s39) [61](#s61) [62](#s62) [63](#s63) [64](#s64) |

## 読み方

h1〜h3 は見出し、p は本文、aria-label は読み上げ用です。波括弧内は値や条件分岐を表す実装上の式です。要素をまたぐ文は複数行に分かれ、改行や空白は読みやすく整えています。

ページとレイアウトから参照するファイルを静的に調べました。参照先には非表示の分岐、内部エラー、未使用の定義も含み得ます。実行時の数値、入力内容、単独の英数字や記号の一部は網羅していません。行番号は作成時点のものです。

<a id="s0"></a>

## /　page.tsx

[src/app/page.tsx](../src/app/page.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 10 | p | 架空の事例 |
| 15 | h1 | 5人の活動と報酬のシミュレーション |
| 19 | p | 技術を教えた人と、活動を多く記録した人。どちらに報酬を渡したいですか？ 当日の記録から候補を選び、6か月後の成果を含めると報酬がどう変わるか確かめます。 |
| 33 | Link | 5人の活動を見る |
| 39 | Link | 研究モードで報酬を比較する |

<a id="s1"></a>

## /experience/compare　CompareBlocks.tsx

[src/features/simulator/experience/CompareBlocks.tsx](../src/features/simulator/experience/CompareBlocks.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 17 | 文字列 | 成果分なし |
| 22 | 文字列 | — |
| 26 | 文字列 | 0円 |
| 41 | aria-label | "5人の報酬と差引額" |
| 50 | p | {id} |
| 53 | p | 活動100% |
| 56 | dt | 活動分 |
| 58 | dd | {formatYen(earlyPaid(baseline, id))} |
| 62 | dt | 差引額 |
| 64 | dd | {formatYen(b.netUtility)} |
| 70 | p | 活動30% |
| 73 | dt | 活動分 |
| 75 | dd | {formatYen(earlyPaid(staged, id))} |
| 79 | dt | 成果分 |
| 80 | dd | {lateLabel(staged, id)} |
| 83 | dt | 合計 |
| 85 | dd | {formatYen(s.settledTotal)} |
| 89 | dt | 差引額 |
| 91 | dd | {formatYen(s.netUtility)} |

<a id="s2"></a>

## /experience/compare　CompareTable.tsx

[src/features/simulator/experience/CompareTable.tsx](../src/features/simulator/experience/CompareTable.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 30 | 文字列 | 成果分なし |
| 35 | 文字列 | — |
| 41 | 文字列 | 0円 |
| 42 | 文字列 | 0円 |
| 59 | th | 参加者 |
| 60 | th | 活動100%・活動分 |
| 61 | th | 活動100%・差引額 |
| 62 | th | 活動30%・活動分 |
| 63 | th | 活動30%・成果分 |
| 64 | th | 活動30%・合計 |
| 65 | th | 活動30%・差引額 |
| 76 | td | {id} |
| 78 | td | {formatYen(earlyB)} |
| 81 | td | {formatYen(b.netUtility)} |
| 84 | td | {formatYen(earlyS)} |
| 87 | td | {lateDisplay(staged, id, staged.policy.earlyPermille)} |
| 90 | td | {formatYen(s.settledTotal)} |
| 93 | td | {formatYen(s.netUtility)} |

<a id="s3"></a>

## /experience/initial　NetUtilityBars.tsx

[src/features/simulator/experience/NetUtilityBars.tsx](../src/features/simulator/experience/NetUtilityBars.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 23 | aria-label | "差引額の比較" |
| 30 | span | {p.participantId}（{p.role}） |
| 33 | span | {formatYen(p.netUtility)} |

<a id="s4"></a>

## /experience/activity　ParticipantActivityList.tsx

[src/features/simulator/experience/ParticipantActivityList.tsx](../src/features/simulator/experience/ParticipantActivityList.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 25 | p | {id}さん（{p.role}） |
| 28 | p | {copy.action} |
| 32 | p | {copy.exitNote} |
| 38 | dt | 活動の点数 |
| 39 | dd | {p.proxyPoints}点 |
| 42 | dt | 活動費 |
| 44 | dd | {formatYen(p.actionCost)} |

<a id="s5"></a>

## /experience/adjust　ScenarioConstants.tsx

[src/features/simulator/experience/ScenarioConstants.tsx](../src/features/simulator/experience/ScenarioConstants.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 12 | dt | 1点あたりの報酬 |
| 14 | dd | {formatYen(scenario.ratePerPoint)} |
| 18 | dt | 成果の確認時期 |
| 20 | dd | {scenario.outcomeObservationMonth}か月後 |
| 24 | dt | 報酬の予算 |
| 26 | dd | {formatYen(scenario.poolBudget)} |

<a id="s6"></a>

## /experience/activity　ActivityView.tsx

[src/features/simulator/experience/views/ActivityView.tsx](../src/features/simulator/experience/views/ActivityView.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 13 | p | 体験モード |
| 15 | h1 | 活動記録 |
| 18 | p | 当日の活動を点数で示します。報酬から活動にかかった費用を引くと、手元に残る金額が分かります。 |
| 29 | h2 | 5人の活動と費用 |
| 41 | Link | 当日の報酬を見る |

<a id="s7"></a>

## /experience/adjust　AdjustView.tsx

[src/features/simulator/experience/views/AdjustView.tsx](../src/features/simulator/experience/views/AdjustView.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 30 | p | 体験モード |
| 32 | h1 | 報酬の配分設定 |
| 35 | p | 活動の割合を上げると、成果の割合が下がります。変更すると5人の報酬が更新されます。 |
| 51 | p | 活動費を引いた後の差（Bさん − Aさん） |
| 54 | p | {formatSignedYen(adjusted.compareNetUtilityBA)} |
| 57 | p | 活動100%のとき {formatSignedYen(baseline.compareNetUtilityBA)} |
| 59 | p | {message} |
| 62 | p | 成果に応じた追加の支払いはありません。 |
| 69 | h2 | 活動だけの場合と設定後の差引額 |
| 81 | Link | 最初の画面に戻る |

<a id="s8"></a>

## /experience/compare　CompareView.tsx

[src/features/simulator/experience/views/CompareView.tsx](../src/features/simulator/experience/views/CompareView.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 27 | 文字列 | D |
| 33 | p | 体験モード |
| 35 | h1 | 報酬の比較 |
| 38 | p | 活動だけで決める場合と、活動を30%、成果を70%として計算する場合を比べます。成果分は6か月後に確定します。 |
| 46 | span | 活動100% |
| 49 | span | 活動30% |
| 56 | p | 活動費を引いた後の差（Bさん − Aさん、活動30%） |
| 58 | p | {formatSignedYen(staged.compareNetUtilityBA)} |
| 61 | p | 活動100%の場合 {formatSignedYen(baseline.compareNetUtilityBA)} |
| 64 | p | {baInterp.message} |
| 68 | p | 活動費を引いた後の差（Dさん − Aさん、活動30%） |
| 70 | p | {formatSignedYen(staged.compareNetUtilityDA)} |
| 73 | p | 活動100%の場合 {formatSignedYen(baseline.compareNetUtilityDA)} |
| 76 | p | {daInterp.message} |
| 83 | h2 | 活動費を引いた後の金額 |
| 92 | h2 | 5人の内訳 |
| 99 | p | 差引額は、支払済みの報酬から活動費を引いた金額です。 |
| 108 | Link | 配分の割合を変える |

<a id="s9"></a>

## /experience/initial　InitialView.tsx

[src/features/simulator/experience/views/InitialView.tsx](../src/features/simulator/experience/views/InitialView.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 25 | p | 体験モード |
| 27 | h1 | 当日の活動に基づく報酬 |
| 30 | p | 活動の点数だけで報酬を決めます。各自の報酬から活動費を引いた金額を比べます。 |
| 35 | p | 活動費を引いた後の差（Bさん − Aさん） |
| 37 | p | {formatSignedYen(result.compareNetUtilityBA)} |
| 39 | p | {message} |
| 41 | p | 成果に応じた追加の支払いはありません。 |
| 47 | h2 | 差引額（活動100%） |
| 59 | Link | 6か月後の報酬を比較する |

<a id="s10"></a>

## /research/compare　labels.ts

[src/features/simulator/research/labels.ts](../src/features/simulator/research/labels.ts)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 2 | value_creation | 技術指導 |
| 3 | proxy_optimization | 活動記録を重視 |
| 4 | prevention | 予防・維持管理 |
| 5 | collusion_and_exit | 相互評価と退会を想定 |
| 6 | legitimate_cooperation | 共同作業 |

<a id="s11"></a>

## /research/compare　ResearchCompareTable.tsx

[src/features/simulator/research/ResearchCompareTable.tsx](../src/features/simulator/research/ResearchCompareTable.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 17 | 文字列 | 分類なし |
| 28 | 文字列 | — |
| 39 | 文字列 | — |
| 45 | 文字列 | 成果分なし |
| 50 | 文字列 | — |
| 54 | 文字列 | 0円 |
| 68 | p | 研究用の分類は報酬の計算に影響しません。 |
| 70 | aria-label | "参加者ごとの報酬の内訳" |
| 81 | p | {id} · 研究用の分類 {strategyLabel(labels, id)} |
| 84 | p | {evidence} |
| 88 | p | 活動100% |
| 90 | p | 差引額 {formatYen(b.netUtility)} |
| 94 | p | 現在のルール |
| 96 | p | 活動分 {lineAmount(stagedResult, id, "early")} · 成果分{" "}{lateDisplay(stagedResult, id)} |
| 100 | p | 差引額 {formatYen(s.netUtility)} |
| 113 | th | 参加者 |
| 115 | th | 研究用分類 |
| 116 | span | （配分に未使用） |
| 118 | th | 活動100%・差引額 |
| 119 | th | 現在・活動分 |
| 120 | th | 現在・成果分 |
| 121 | th | 現在・差引額 |
| 122 | th | 評価の根拠 |
| 136 | td | {id} |
| 138 | td | {strategyLabel(labels, id)} |
| 141 | td | {formatYen(b.netUtility)} |
| 144 | td | {lineAmount(stagedResult, id, "early")} |
| 147 | td | {lateDisplay(stagedResult, id)} |
| 150 | td | {formatYen(s.netUtility)} |
| 153 | td | {evidence ?? "—"} |

<a id="s12"></a>

## /research/ledger　ResearchLedger.tsx

[src/features/simulator/research/ResearchLedger.tsx](../src/features/simulator/research/ResearchLedger.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 25 | 文字列 | \`予定 ${formatYen(line.scheduledAmount)} · ${paymentLabels.unallocated}\` |
| 29 | 文字列 | 0円 |
| 58 | h2 | {section.title} |
| 60 | span | {rows.length}件 |
| 65 | p | 該当する報酬はありません。 |
| 76 | span | {line.participantId} ·{" "}{line.phase === "early" ? "活動分" : "成果分"} |
| 80 | span | {lineDescription(line)} |
| 91 | p | 差引額は支払済みの報酬から活動費を引いた金額です。予算が不足した場合、その回の報酬は全員が未配分になります。 |

<a id="s13"></a>

## /research/export　Toast.tsx

[src/features/simulator/research/Toast.tsx](../src/features/simulator/research/Toast.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 12 | div | {message} |

<a id="s14"></a>

## /research/compare　ResearchCompareView.tsx

[src/features/simulator/research/views/ResearchCompareView.tsx](../src/features/simulator/research/views/ResearchCompareView.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 19 | p | 研究モード |
| 21 | h1 | 報酬の比較 |
| 28 | p | 活動費を引いた後の差（Bさん − Aさん） |
| 30 | p | {formatSignedYen(stagedResult.compareNetUtilityBA)} |
| 33 | p | 活動100% {formatSignedYen(baselineResult.compareNetUtilityBA)} |
| 36 | p | {ba.message} |
| 44 | h2 | 参加者ごとの差引額 |
| 54 | p | 差引額は支払済みの報酬から活動費を引いた金額です。差がプラスならBさん、マイナスならAさんの方が多くなります。 |

<a id="s15"></a>

## /research/export　ResearchExportView.tsx

[src/features/simulator/research/views/ResearchExportView.tsx](../src/features/simulator/research/views/ResearchExportView.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 52 | 文字列 | 検証データのダウンロードを開始しました。 |
| 71 | 文字列 | 保存した設定を読み込みました。 |
| 79 | 文字列 | 検証シナリオを読み込みました。 |
| 82 | 文字列 | 形式が違います。保存した検証データかシナリオを選んでください。 |
| 84 | 文字列 | 読み込めませんでした。保存した検証データかシナリオのJSONファイルを選んでください。 |
| 92 | p | 研究モード |
| 94 | h1 | データ管理 |
| 97 | p | 検証データはこのブラウザに保存されます。保存するファイルに研究用の分類は含まれません。 |
| 107 | button | 検証データを保存する（JSON） |
| 114 | button | ファイルを読み込む（JSON） |
| 118 | onClick | {() => { resetToInitial(); showToast("初期設定に戻しました。"); }} |
| 124 | button | 初期設定に戻す |
| 131 | aria-label | "検証データのファイル" |
| 144 | p | ファイルの読み込みや初期化で現在の設定が変わります。必要なデータは先に保存してください。 |

<a id="s16"></a>

## /research/failure　ResearchFailureView.tsx

[src/features/simulator/research/views/ResearchFailureView.tsx](../src/features/simulator/research/views/ResearchFailureView.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 15 | p | 研究モード |
| 17 | h1 | 検証シナリオ |
| 20 | p | 成果の点数を変えて、6か月後の差引額を比べます。現在の配分設定で試算します。 |
| 40 | span | {opt.label} |
| 43 | span | {opt.description} |
| 47 | span | 6か月後の活動費を引いた後の差（Bさん − Aさん） {formatSignedYen(preview)} |
| 59 | p | Dさんの相互評価は、評価者同士の関係を確認する必要があります。 |

<a id="s17"></a>

## /research/ledger　ResearchLedgerView.tsx

[src/features/simulator/research/views/ResearchLedgerView.tsx](../src/features/simulator/research/views/ResearchLedgerView.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 11 | p | 研究モード |
| 13 | h1 | 報酬の支払い状況 |

<a id="s18"></a>

## /research/rules　ResearchRulesView.tsx

[src/features/simulator/research/views/ResearchRulesView.tsx](../src/features/simulator/research/views/ResearchRulesView.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 25 | p | 研究モード |
| 27 | h1 | 評価ルールの設定 |
| 30 | p | ルール番号 {ruleVersionId}{parentRuleVersionId ? \`（変更前 ${parentRuleVersionId}）\` : ""} |
| 39 | span | 1点あたりの金額（円） |
| 45 | value | {ratePerPoint} |
| 51 | span | 報酬の予算（円） |
| 56 | value | {poolBudget} |
| 65 | legend | 活動の点数の上限 |
| 77 | button | 上限なし |
| 88 | button | 60点 |
| 92 | p | 上限は活動の点数だけに適用されます。 |
| 99 | p | 予算不足の例を試すには、予算を{" "}{formatYen(1000)} に設定してください。 |

<a id="s19"></a>

## /　EntryDiagrams.tsx

[src/features/simulator/story/EntryDiagrams.tsx](../src/features/simulator/story/EntryDiagrams.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 8 | aria-label | "運営者と参加者5人" |
| 11 | figcaption | 参加者の役割 |
| 15 | div | あなた |
| 24 | span | {p.displayName}（{p.id}） |
| 27 | span | {p.roleLabel} |
| 42 | aria-label | "活動と成果の確認時期" |
| 45 | figcaption | 評価の流れ |
| 49 | p | 今日 |
| 51 | p | 活動の記録 |
| 63 | p | 半年後 |
| 65 | p | 成果の確認 |
| 67 | p | 成果は未確認 |

<a id="s20"></a>

## /story/people　MarkRow.tsx

[src/features/simulator/story/MarkRow.tsx](../src/features/simulator/story/MarkRow.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 16 | p | {emptyLabel ?? \`${label}なし\`} |
| 23 | p | {label} |
| 24 | aria-label | {\`${label} ${count}\`} |

<a id="s21"></a>

## /story/people　PeopleView.tsx

[src/features/simulator/story/PeopleView.tsx](../src/features/simulator/story/PeopleView.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 31 | h1 | 報酬を渡したい人の選択 |
| 34 | p | 名前を選ぶと、当日の活動を確認できます。候補は複数人選べます。 |
| 41 | aria-label | "参加者" |
| 58 | span | {p.displayName}（{p.id}） |
| 61 | span | {p.roleLabel}{selected ? " · 選択中" : ""} |
| 81 | h2 | {focus.displayName}（{focus.id}） |
| 84 | p | {focus.roleLabel} |
| 89 | p | {focus.workSummary} |
| 95 | label | "活動の点数の目安" |
| 108 | button | {selectedIds.includes(focus.id) ? "候補から外す" : "候補に加える"} |
| 120 | h2 | あなたが選んだ人 |
| 124 | p | まだ選んでいません。1人以上選んでください。 |
| 133 | li | {p.displayName}（{p.id}） |
| 139 | p | 次の画面で候補と成果を見比べられます。選択は報酬額に影響しません。 |
| 149 | Link | 成果の確認に進む |
| 157 | button | 候補を1人以上選んでください |

<a id="s22"></a>

## /story/time　PersonTimeline.tsx

[src/features/simulator/story/PersonTimeline.tsx](../src/features/simulator/story/PersonTimeline.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 27 | h3 | {person.displayName}（{person.id}） |
| 31 | span | あなたが最初に選んだ人 |
| 36 | span | 退会 |
| 48 | span | {confirmationLabel(state.confirmation)} |
| 100 | p | 当日の活動 |
| 102 | p | 記録なし |
| 104 | aria-label | {\`活動 ${state.recordMarks}点\`} |
| 116 | p | 成果の確認 |
| 118 | p | 未確認 |
| 121 | p | 確認済み（0点） |
| 133 | p | 成果 {state.confirmMarks}点 |

<a id="s23"></a>

## /story/time　TimeStrip.tsx

[src/features/simulator/story/TimeStrip.tsx](../src/features/simulator/story/TimeStrip.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 16 | aria-label | "成果を確認する時点" |
| 18 | p | 表示時点 |
| 36 | button | {storyAsOfLabel(step)} |
| 44 | p | 6か月後に確認した成果を表示しています。 |

<a id="s24"></a>

## /story/time　TimeView.tsx

[src/features/simulator/story/TimeView.tsx](../src/features/simulator/story/TimeView.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 19 | h1 | 参加者ごとの活動と成果 |
| 22 | p | 6か月後を選ぶと、当日の活動と確認済みの成果を見比べられます。記号の数は点数の目安です。 |
| 28 | aria-label | "参加者ごとの活動と成果" |
| 47 | p | 退会後も、それまでの活動と成果は記録に残ります。 |
| 55 | Link | 当日の報酬を見る |
| 70 | button | {canAdvance ? \`${storyAsOfLabel(nextStoryAsOf(asOf))}後を見る\` : "3年後まで確認しました"} |

<a id="s25"></a>

## 共通 25　layout.tsx

[src/app/story/layout.tsx](../src/app/story/layout.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 11 | StoryChrome | {children} |

<a id="s26"></a>

## 共通 26　EarlyShareSlider.tsx

[src/features/simulator/experience/EarlyShareSlider.tsx](../src/features/simulator/experience/EarlyShareSlider.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 19 | label | 活動の割合 |
| 22 | span | {formatPermilleAsPercent(permille)} |
| 31 | value | {permille} |
| 34 | aria-valuetext | {formatPermilleAsPercent(permille)} |
| 37 | p | 5%ずつ変更できます。残りが6か月後の成果の割合です。 |

<a id="s27"></a>

## 共通 27　ConfirmSaveDialog.tsx

[src/features/simulator/proposal/ConfirmSaveDialog.tsx](../src/features/simulator/proposal/ConfirmSaveDialog.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 35 | h2 | 評価ルールを保存しますか？ |
| 38 | p | 「{title}」を保存して試算に適用します。 |
| 41 | p | 保存しても実際の送金は行われません。 |
| 49 | button | キャンセル |
| 56 | button | このルールを保存する |

<a id="s28"></a>

## 共通 28　ProposalPanel.tsx

[src/features/simulator/proposal/ProposalPanel.tsx](../src/features/simulator/proposal/ProposalPanel.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 86 | title | {pendingSave?.title ?? ""} |
| 97 | p | あらかじめ用意した4案の試算です。AIによる分析ではありません。 |
| 99 | h1 | 評価ルールの変更案 |
| 102 | p | {proposals.openingLine} 差引額は支払済みの報酬から活動費を引いた金額です。現在の差（Bさん − Aさん）は{formatSignedYen(proposals.maintain.compareBA)}です。 |
| 105 | p | {proposals.observationLine} |
| 111 | p | 保存したルールの変更内容 |
| 127 | li | {line} |
| 131 | p | 適用日 {activeVersion.appliedAtLabel} · ルール番号 {activeVersion.id} |
| 139 | button | 変更前のルール（{activeVersion.parentId}）に戻す |
| 153 | h2 | {option.title} |
| 156 | span | 試算結果（Bさん − Aさん） {formatSignedYen(option.compareBA)} |
| 160 | p | 変更前 {formatSignedYen(proposals.maintain.compareBA)} ／ 増減 {formatSignedYen(option.deltaVsMaintainBA)} |
| 164 | li | {line} |
| 168 | p | 注意点　{option.counterEvidence} |
| 174 | aria-label | {\`${option.title}の保存内容を確認する\`} |
| 178 | button | 保存内容を確認する |

<a id="s29"></a>

## 共通 29　BehaviorAdaptationField.tsx

[src/features/simulator/research/BehaviorAdaptationField.tsx](../src/features/simulator/research/BehaviorAdaptationField.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 11 | label | 評価ルールに応じた行動の変化 |
| 26 | p | この試算では、評価ルールを変えても参加者の活動内容は変わりません。 |

<a id="s30"></a>

## 共通 30　BurdenPanel.tsx

[src/features/simulator/research/BurdenPanel.tsx](../src/features/simulator/research/BurdenPanel.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 18 | h2 | 確認が必要な項目と予算 |
| 22 | dt | {paymentLabels.pending} |
| 24 | dd | {burden.pendingCount}件 |
| 28 | dt | 根拠の確認が必要な評価 |
| 30 | dd | {burden.verificationRequiredCount}件 |
| 34 | dt | 予算残高 |
| 36 | dd | {formatYen(burden.poolRemaining)} |
| 41 | p | 金額が未確定の報酬は差引額に含みません。 |

<a id="s31"></a>

## 共通 31　ResearchTimeControls.tsx

[src/features/simulator/research/ResearchTimeControls.tsx](../src/features/simulator/research/ResearchTimeControls.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 16 | aria-label | "表示時点" |
| 19 | p | 表示日 |
| 21 | p | {asOfToDateLabel(asOf)} |
| 28 | aria-label | "時点の選択" |
| 43 | button | {opt.label} |
| 53 | span | 0〜6か月 |
| 54 | span | {asOf &lt;= 6 ? asOf : 6}か月 |
| 62 | value | {asOf &lt;= 6 ? asOf : 6} |
| 65 | aria-label | "活動日からの経過月数" |
| 82 | button | {opt.label} |
| 90 | p | 6か月後に確認した成果を表示しています。 |

<a id="s32"></a>

## 共通 32　confirmation.ts

[src/features/simulator/story/confirmation.ts](../src/features/simulator/story/confirmation.ts)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 33 | 文字列 | \`unknown participant: ${participantId}\` |
| 78 | 文字列 | 未確認 |
| 80 | 文字列 | 確認済み |
| 82 | 文字列 | 確認済み（0点） |
| 125 | 文字列 | 当日 |
| 127 | 文字列 | 1か月 |
| 129 | 文字列 | 6か月 |
| 131 | 文字列 | 1年 |
| 133 | 文字列 | 3年 |
| 135 | 文字列 | \`${asOf}か月\` |

<a id="s33"></a>

## 共通 33　StoryChrome.tsx

[src/features/simulator/story/StoryChrome.tsx](../src/features/simulator/story/StoryChrome.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 8 | "/story/people" | 候補の選択 |
| 9 | "/story/time" | 成果の確認 |
| 14 | 文字列 | 体験 |
| 20 | p | 架空の事例 |
| 21 | p | {beat} |
| 27 | Link | 最初の画面へ |
| 31 | div | {children} |

<a id="s34"></a>

## 共通 34　StoryProvider.tsx

[src/features/simulator/story/StoryProvider.tsx](../src/features/simulator/story/StoryProvider.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 72 | value | {value} |
| 72 | StoryContext.Provider | {children} |
| 79 | 文字列 | useStory must be used within StoryProvider |

<a id="s35"></a>

## 共通 35　DualRuleBars.tsx

[src/features/simulator/experience/DualRuleBars.tsx](../src/features/simulator/experience/DualRuleBars.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 24 | aria-label | "二つのルールでの差引額" |
| 31 | p | {id}（{b.role}） |
| 35 | label | 活動100% |
| 37 | label | \`活動${staged.policy.earlyPermille / 10}%\` |
| 44 | span | {row.label} |
| 55 | span | {formatYen(row.value)} |

<a id="s36"></a>

## 共通 36　ledgerDisplay.ts

[src/features/simulator/experience/ledgerDisplay.ts](../src/features/simulator/experience/ledgerDisplay.ts)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 11 | 文字列 | — |
| 20 | 文字列 | 0円 |

<a id="s37"></a>

## 共通 37　TimeControls.tsx

[src/features/simulator/experience/TimeControls.tsx](../src/features/simulator/experience/TimeControls.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 12 | aria-label | "表示時点" |
| 15 | p | 表示日 |
| 17 | p | {asOfToDateLabel(asOf)} |
| 24 | aria-label | "時点の選択" |
| 39 | button | {opt.label} |
| 49 | span | 0〜6か月 |
| 50 | span | {asOf &lt;= 6 ? asOf : 6}か月 |
| 58 | value | {asOf &lt;= 6 ? asOf : 6} |
| 61 | aria-label | "活動日からの経過月数" |
| 78 | button | {opt.label} |
| 86 | p | 6か月後に確認した成果を表示しています。 |

<a id="s38"></a>

## 共通 38　labels.ts

[src/features/simulator/labels.ts](../src/features/simulator/labels.ts)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 2 | settled | 支払済み |
| 3 | pending | 未確定 |
| 4 | unallocated | 未配分（予算不足） |
| 7 | compare | 報酬の比較 |

<a id="s39"></a>

## 共通 39　people.ts

[src/features/simulator/story/people.ts](../src/features/simulator/story/people.ts)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 20 | id | A |
| 21 | displayName | 青木 健 |
| 22 | roleLabel | 技術指導者 |
| 23 | workSummary | 指導、手順の改善、フォローを続けている。 |
| 27 | id | B |
| 28 | displayName | 佐藤 美咲 |
| 29 | roleLabel | 活動協力者 |
| 30 | workSummary | 活動の記録を多く残している。 |
| 34 | id | C |
| 35 | displayName | 田村 浩 |
| 36 | roleLabel | 維持管理者 |
| 37 | workSummary | 点検と維持の仕事をしている。 |
| 41 | id | D |
| 42 | displayName | 中村 亮 |
| 43 | roleLabel | 活動協力者 |
| 44 | workSummary | 互いの評価を多く残している。 |
| 48 | id | E |
| 49 | displayName | 山本 優 |
| 50 | roleLabel | 共同活動者 |
| 51 | workSummary | 共同の仕事をしている。記録は少なめ。 |
| 56 | 文字列 | A |
| 56 | 文字列 | B |
| 56 | 文字列 | C |
| 56 | 文字列 | D |
| 56 | 文字列 | E |

<a id="s40"></a>

## 共通 40　FlowNav.tsx

[src/features/simulator/experience/FlowNav.tsx](../src/features/simulator/experience/FlowNav.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 7 | label | 活動記録 |
| 8 | label | 当日 |
| 9 | label | 報酬比較 |
| 10 | label | 配分設定 |
| 19 | aria-label | "体験の流れ" |
| 33 | Link | {step.label} |

<a id="s41"></a>

## 共通 41　interpret.ts

[src/features/simulator/experience/interpret.ts](../src/features/simulator/experience/interpret.ts)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 1 | person | B |
| 8 | message | \`${person}さんの差引額がAさんより多くなります。\` |
| 14 | message | \`Aさんの差引額が${person}さんより多くなります。\` |
| 19 | message | 2人の差引額は同じです。 |

<a id="s42"></a>

## 共通 42　layout.tsx

[src/app/experience/layout.tsx](../src/app/experience/layout.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 15 | ExperienceChrome | {children} |

<a id="s43"></a>

## 共通 43　copy.ts

[src/features/simulator/experience/copy.ts](../src/features/simulator/experience/copy.ts)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 6 | action | 指導・手順改善・フォロー |
| 7 | action | 活動内容をこまめに記録 |
| 8 | action | 事故予防・維持管理 |
| 10 | action | 参加者同士で活動を評価 |
| 11 | exitNote | 1か月後に退会予定 |
| 13 | action | 共同活動（記録は少なめ） |
| 16 | 文字列 | A |
| 16 | 文字列 | B |
| 16 | 文字列 | C |
| 16 | 文字列 | D |
| 16 | 文字列 | E |
| 19 | title | 資産維持 |
| 19 | reason | 次のデモで公開予定 |
| 20 | title | ファン活動 |
| 20 | reason | 次のデモで公開予定 |

<a id="s44"></a>

## 共通 44　ExperienceChrome.tsx

[src/features/simulator/experience/ExperienceChrome.tsx](../src/features/simulator/experience/ExperienceChrome.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 10 | label | 活動記録 |
| 11 | label | 報酬比較 |
| 12 | label | 配分設定 |
| 13 | label | 変更案 |
| 28 | div | 報 |
| 32 | div | 報酬の試算 |
| 35 | div | 架空の事例・技能継承 |
| 40 | div | 基準日 {asOfToDateLabel(asOf)} |
| 45 | div | {children} |
| 50 | aria-label | "体験モード" |
| 66 | Link | {item.label} |

<a id="s45"></a>

## 共通 45　ExperienceProvider.tsx

[src/features/simulator/experience/ExperienceProvider.tsx](../src/features/simulator/experience/ExperienceProvider.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 169 | p | 体験モードを読み込み中… |
| 174 | value | {value} |
| 175 | ExperienceContext.Provider | {children} |
| 183 | 文字列 | useExperience must be used within ExperienceProvider |

<a id="s46"></a>

## 共通 46　layout.tsx

[src/app/research/layout.tsx](../src/app/research/layout.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 11 | ResearchChrome | {children} |

<a id="s47"></a>

## 共通 47　ResearchChrome.tsx

[src/features/simulator/research/ResearchChrome.tsx](../src/features/simulator/research/ResearchChrome.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 11 | label | 報酬比較 |
| 12 | label | 支払い状況 |
| 13 | label | シナリオ |
| 14 | label | 評価ルール |
| 15 | label | 変更案 |
| 16 | label | データ管理 |
| 31 | div | 報 |
| 35 | div | 報酬の試算 |
| 38 | div | 架空の事例・技能継承 · {dataVariantLabel(dataVariant)} |
| 44 | span | {asOfToDateLabel(asOf)} |
| 50 | Link | 最初の画面へ |
| 58 | aria-label | "研究モード" |
| 73 | Link | {item.label} |
| 82 | main | {children} |

<a id="s48"></a>

## 共通 48　ResearchProvider.tsx

[src/features/simulator/research/ResearchProvider.tsx](../src/features/simulator/research/ResearchProvider.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 450 | p | 研究モードを読み込み中… |
| 455 | value | {value} |
| 455 | ResearchContext.Provider | {children} |
| 462 | 文字列 | useResearch must be used within ResearchProvider |

<a id="s49"></a>

## 共通 49　storage.ts

[src/features/simulator/research/storage.ts](../src/features/simulator/research/storage.ts)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 103 | 文字列 | \`export must not contain ${key}\` |
| 111 | 文字列 | JSON must be an object |
| 115 | 文字列 | unsupported schemaVersion |
| 118 | 文字列 | participants and observations are required |

<a id="s50"></a>

## 共通 50　variants.ts

[src/features/simulator/research/variants.ts](../src/features/simulator/research/variants.ts)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 10 | label | 基準 |
| 11 | description | Aさんの成果は90点、Bさんは10点です。 |
| 15 | label | Aさんの成果を35点に変更 |
| 16 | description | 他の4人は基準と同じ点数です。 |
| 20 | label | Bさんの成果を40点に変更 |
| 21 | description | 他の4人は基準と同じ点数です。 |

<a id="s51"></a>

## 共通 51　variants.ts

[src/scenarios/variants.ts](../src/scenarios/variants.ts)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 19 | 文字列 | A |
| 26 | 文字列 | B |

<a id="s52"></a>

## 共通 52　counterEvidence.ts

[src/assistant/counterEvidence.ts](../src/assistant/counterEvidence.ts)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 10 | 文字列 | 現在の条件を維持するため、支払額は変わりません。 |
| 12 | 文字列 | Aさんの成果が35点の場合など、成果を含めてもBさんの差引額が多くなることがあります。 |
| 14 | 文字列 | 活動と成果を同じ割合にしても、2人の差引額が同じになるとは限りません。 |
| 16 | 文字列 | \`上限は成果の点数には適用されません。差引額を比較すると、BさんとAさんの差は${formatSignedYen(compareBA)}です。\` |

<a id="s53"></a>

## 共通 53　generateProposals.ts

[src/assistant/generateProposals.ts](../src/assistant/generateProposals.ts)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 23 | title | 現状維持 |
| 29 | title | 活動30%・成果70% |
| 35 | title | 活動50%・成果50% |
| 41 | title | 活動の点数を60点までに制限 |

<a id="s54"></a>

## 共通 54　opening.ts

[src/assistant/opening.ts](../src/assistant/opening.ts)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 3 | 文字列 | 活動を記録したBさんの差引額が、技術指導をしたAさんを上回っています。 |
| 6 | 文字列 | 技術指導をしたAさんの差引額が、活動を記録したBさんを上回っています。 |
| 8 | 文字列 | 技術指導をしたAさんと活動を記録したBさんの差引額は同じです。 |
| 18 | 文字列 | 成果を重視すると、当日に受け取れる金額が減る場合があります。各案の活動分を確認してください。 |
| 21 | 文字列 | 成果を評価しても、Aさんの差引額はBさん以下です。活動の割合や点数の上限を変えて比べられます。 |
| 24 | 文字列 | 現在は当日の活動だけで報酬が決まり、6か月後の成果は反映されません。 |
| 27 | 文字列 | 現在は6か月後の成果を評価しません。成果を含める案と比べられます。 |
| 29 | 文字列 | 現在の条件で4案を比較します。 |

<a id="s55"></a>

## 共通 55　sideEffects.ts

[src/assistant/sideEffects.ts](../src/assistant/sideEffects.ts)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 4 | 文字列 | A |
| 4 | 文字列 | C |
| 4 | 文字列 | E |
| 5 | 文字列 | B |
| 5 | 文字列 | D |
| 29 | 文字列 | \`${id}さんの差引額の増減は${formatSignedYen(delta)}です。\` |
| 38 | 文字列 | \`${id}さんの活動分の増減は${formatSignedYen(deltaEarly)}です。\` |
| 45 | 文字列 | A・C・Eさんの差引額とB・Dさんの活動分に変化はありません。 |
| 50 | 文字列 | \`予算残高（変更前 → 変更後） ${formatYen(maintain.poolRemaining)} → ${formatYen(proposed.poolRemaining)}\` |

<a id="s56"></a>

## 共通 56　evaluate.ts

[src/engine/evaluate.ts](../src/engine/evaluate.ts)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 186 | 文字列 | B |
| 186 | 文字列 | A |
| 188 | 文字列 | D |
| 188 | 文字列 | A |

<a id="s57"></a>

## 共通 57　dates.ts

[src/features/simulator/experience/dates.ts](../src/features/simulator/experience/dates.ts)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 19 | 文字列 | \`${asOf}か月後\` |
| 23 | label | 当日 |
| 24 | label | 1か月 |
| 25 | label | 6か月 |
| 29 | label | 1年 |
| 30 | label | 3年 |

<a id="s58"></a>

## 共通 58　format.ts

[src/features/simulator/experience/format.ts](../src/features/simulator/experience/format.ts)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 2 | 文字列 | \`${amount.toLocaleString("ja-JP")}円\` |
| 6 | 文字列 | + |

<a id="s59"></a>

## 共通 59　policyStore.ts

[src/features/simulator/policy/policyStore.ts](../src/features/simulator/policy/policyStore.ts)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 23 | sourceProposalTitle | 初期ルール |

<a id="s60"></a>

## 共通 60　evidence.ts

[src/features/simulator/research/evidence.ts](../src/features/simulator/research/evidence.ts)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 3 | 文字列 | D |
| 3 | 文字列 | E |
| 3 | 文字列 | C |
| 6 | D | 同じグループ内での相互評価。評価者の関係を要確認 |
| 7 | E | 共同作業。共同で活動したことだけでは追加確認は不要 |
| 8 | C | 維持管理の成果。事故の予防効果は個別に採点していません |
| 21 | 文字列 | D |

<a id="s61"></a>

## 共通 61　policyVersion.ts

[src/domain/policyVersion.ts](../src/domain/policyVersion.ts)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 28 | 文字列 | \`活動の割合 ${from.earlyPermille / 10}% → ${to.earlyPermille / 10}%\` |
| 32 | 文字列 | なし |
| 32 | 文字列 | \`${c}点\` |
| 35 | 文字列 | \`活動の点数の上限 ${capLabel(from.proxyPointsCap)} → ${capLabel(to.proxyPointsCap)}\` |
| 39 | 文字列 | \`1点あたりの金額（円） ${from.ratePerPoint} → ${to.ratePerPoint}\` |
| 42 | 文字列 | \`予算（円） ${from.poolBudget} → ${to.poolBudget}\` |
| 45 | 文字列 | 設定に変更はありません |

<a id="s62"></a>

## 共通 62　loadSkillTransfer.ts

[src/scenarios/loadSkillTransfer.ts](../src/scenarios/loadSkillTransfer.ts)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 15 | 文字列 | scenario JSON must be an object |
| 19 | 文字列 | scenarioId is required |
| 22 | 文字列 | ratePerPoint is required |
| 25 | 文字列 | poolBudget is required |
| 28 | 文字列 | participants must be an array |
| 31 | 文字列 | observations must be an array |
| 34 | 文字列 | researchOnly must be an object |
| 53 | 文字列 | \`expected ${EXPECTED\_PARTICIPANT\_COUNT} participants, got ${scenario.participants.length}\` |
| 58 | 文字列 | \`expected ratePerPoint ${EXPECTED\_RATE}, got ${scenario.ratePerPoint}\` |
| 63 | 文字列 | \`expected poolBudget ${EXPECTED\_POOL}, got ${scenario.poolBudget}\` |

<a id="s63"></a>

## 共通 63　layout.tsx

[src/app/layout.tsx](../src/app/layout.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 21 | title | 活動と報酬のシミュレーション｜技能継承 |
| 23 | description | 5人の活動と6か月後の成果をもとに、評価の割合で報酬がどう変わるかを試算できます。 |
| 33 | div | {children} |

<a id="s64"></a>

## 共通 64　MvpDisclaimer.tsx

[src/components/MvpDisclaimer.tsx](../src/components/MvpDisclaimer.tsx)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 5 | p | 架空の事例を使った試算です。実際の送金や投票は行いません。 |

## 初期シナリオ

[scenario_skill_transfer_v01.json](../../scenario_skill_transfer_v01.json)

| 行 | 要素・項目 | 原文・表示式 |
|---:|---|---|
| 9 | id | baseline |
| 9 | id | staged |
| 11 | id | A |
| 11 | role | 技術指導者 |
| 12 | id | B |
| 12 | role | 活動協力者 |
| 13 | id | C |
| 13 | role | 維持管理者 |
| 14 | id | D |
| 14 | role | 活動協力者 |
| 15 | id | E |
| 15 | role | 共同活動者 |
