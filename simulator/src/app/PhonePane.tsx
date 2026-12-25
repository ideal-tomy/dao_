import type { TimelineEvent, ValidityAppeal } from "@/domain";
import {
  futureCoefficientStatusLabel,
  type GovernanceState,
  type Proposal,
  type ProposalKind,
} from "@/engine";
import { dateLabelForMonth } from "./asOfOptions";
import { ActionFeedbackPanel } from "./ActionFeedbackPanel";
import type { TimelineSnapshot } from "./buildSnapshots";
import {
  coefficientLabel,
  eventDetail,
  kindLabel,
  weightOutcomeLabel,
  type ActionFeedback,
  type PhoneView,
} from "./screenFormat";

export type AppealTargetOption = {
  key: string;
  targetKind: ValidityAppeal["targetKind"];
  targetId: string;
  participantId: string;
  recordedMonth: number;
  label: string;
};

function primaryButtonClass(enabled: boolean): string {
  return `min-h-11 w-full border px-4 py-2 text-[15px] font-bold ${
    enabled
      ? "border-link bg-link text-on-dark"
      : "border-line bg-card text-text"
  }`;
}

export function PhonePane({
  optionLabel,
  dateLabel,
  voterId,
  voterRole,
  snapshot,
  visibleActivities,
  pendingLateCount,
  reviewProposal,
  currentProposal,
  proposalKind,
  setProposalKind,
  proposalReason,
  setProposalReason,
  stance,
  setStance,
  phoneView,
  setPhoneView,
  hasPipeline,
  appealTargets,
  appealTargetKey,
  setAppealTargetKey,
  appealReason,
  setAppealReason,
  canSubmitAppeal,
  appealFeedback,
  currentDecision,
  actionFeedback,
  onCreateProposal,
  onPrepareVote,
  onVote,
  onAppealSubmit,
}: {
  optionLabel: string;
  dateLabel: string;
  voterId: string;
  voterRole: string;
  snapshot: TimelineSnapshot;
  visibleActivities: TimelineEvent[];
  pendingLateCount: number;
  reviewProposal: Proposal | undefined;
  currentProposal: Proposal | undefined;
  proposalKind: ProposalKind;
  setProposalKind: (value: ProposalKind) => void;
  proposalReason: string;
  setProposalReason: (value: string) => void;
  stance: "yes" | "no";
  setStance: (value: "yes" | "no") => void;
  phoneView: PhoneView;
  setPhoneView: (value: PhoneView) => void;
  hasPipeline: boolean;
  appealTargets: AppealTargetOption[];
  appealTargetKey: string;
  setAppealTargetKey: (value: string) => void;
  appealReason: string;
  setAppealReason: (value: string) => void;
  canSubmitAppeal: boolean;
  appealFeedback: string;
  currentDecision: GovernanceState["decisions"][number] | undefined;
  actionFeedback: ActionFeedback | null;
  onCreateProposal: () => void;
  onPrepareVote: () => void;
  onVote: () => void;
  onAppealSubmit: () => void;
}) {
  const voteReady = currentProposal !== undefined;
  const reviewReady = reviewProposal !== undefined;
  const ownCoefficient = voterId
    ? snapshot.futureCoefficients.find((row) => row.participantId === voterId)
    : undefined;
  const nextTask = reviewReady
    ? "提案の内容を確認する"
    : voteReady
      ? "議案に投票する"
      : "初期割合の提案を出す";
  const nextButton = reviewReady
    ? "内容を確認する"
    : voteReady
      ? "投票する"
      : "提案する";

  function openNextTask() {
    if (reviewReady) {
      setPhoneView("propose");
      return;
    }
    if (voteReady) {
      setPhoneView("vote");
      return;
    }
    setPhoneView("propose");
  }

  return (
    <section
      className="phone-shell order-first mx-auto flex flex-col overflow-hidden rounded-[2rem] border-[6px] border-dark bg-card shadow-lg lg:order-none"
      aria-labelledby="phone-heading"
    >
      <div className="flex shrink-0 items-center justify-between bg-dark px-4 py-2.5 text-on-dark">
        <p className="text-[12px] font-semibold tabular-nums">{dateLabel}</p>
        <p className="text-[12px] font-semibold">技能継承</p>
      </div>
      <div className="phone-scroll flex flex-1 flex-col gap-3 p-3 [word-break:keep-all]">
        <h2 id="phone-heading" className="sr-only">
          体験画面
        </h2>
        <div>
          <p className="text-[12px] font-semibold leading-5">{optionLabel}</p>
          <p className="text-[1.125rem] font-bold leading-6 [word-break:keep-all]">
            {voterId ? `${voterId}　${voterRole}` : "操作する人を選ぶ"}
          </p>
        </div>

        {phoneView === "home" ? (
          <>
            <div className="grid grid-cols-3 gap-2">
              <p className="rounded bg-band px-1.5 py-2 text-center">
                <span className="flex min-h-10 items-end justify-center text-[12px] font-semibold leading-5">活動</span>
                <strong className="mt-0.5 block text-lg font-bold tabular-nums leading-6">
                  {visibleActivities.length}件
                </strong>
              </p>
              <p className="rounded bg-band px-1.5 py-2 text-center">
                <span className="flex min-h-10 items-end justify-center text-[12px] font-semibold leading-5">投票できる議案</span>
                <strong className="mt-0.5 block text-lg font-bold tabular-nums leading-6">
                  {voteReady ? "1件" : "0件"}
                </strong>
              </p>
              <p className="rounded bg-band px-1.5 py-2 text-center">
                <span className="flex min-h-10 items-end justify-center text-[12px] font-semibold leading-5">未確認の後期</span>
                <strong className="mt-0.5 block text-lg font-bold tabular-nums leading-6">
                  {pendingLateCount === 0 ? "まだない" : `${pendingLateCount}人`}
                </strong>
              </p>
            </div>
            <div className="rounded border border-line bg-select-bg p-3">
              <p className="text-[12px] font-semibold leading-5">対応が必要なこと</p>
              <p className="mt-1 text-[15px] font-bold leading-6">{nextTask}</p>
              <button
                type="button"
                onClick={openNextTask}
                className={`mt-2 ${primaryButtonClass(true)}`}
              >
                {nextButton}
              </button>
            </div>
            <nav aria-label="機能" className="grid grid-cols-4 gap-2">
              {(
                [
                  ["activity", "活動"],
                  ["propose", "提案"],
                  ["vote", "投票"],
                  ["appeal", "異議"],
                ] as const
              ).map(([view, label]) => (
                <button
                  key={view}
                  type="button"
                  onClick={() => setPhoneView(view)}
                  className="min-h-11 rounded border border-line bg-band px-1 py-2 text-[13px] font-semibold"
                >
                  {label}
                </button>
              ))}
            </nav>
          </>
        ) : null}

        {phoneView === "activity" ? (
          <div className="flex flex-col gap-2">
            <h3 className="text-[15px] font-bold leading-6">自分に見える活動</h3>
            {visibleActivities.length === 0 ? (
              <p className="text-[14px] leading-6">
                {voterId
                  ? "この人の活動は、いまの時点ではまだありません。"
                  : "操作する人を選ぶと、その人の活動だけに絞れます。"}
              </p>
            ) : (
              <ol className="flex flex-col">
                {visibleActivities.map((event) => (
                  <li key={event.id} className="border-b border-line py-2 text-[14px] leading-6">
                    <span className="block text-[12px] font-semibold tabular-nums leading-5">
                      {dateLabelForMonth(event.recordedMonth)}　{kindLabel(event.kind)}
                    </span>
                    {eventDetail(event)}
                  </li>
                ))}
              </ol>
            )}
          </div>
        ) : null}

        {phoneView === "propose" ? (
          <div className="flex flex-col gap-2">
            {reviewProposal ? (
              <>
                <h3 className="text-[15px] font-bold leading-6">提案の内容を確認</h3>
                <p className="text-[14px] leading-6">
                  {reviewProposal.target}：{reviewProposal.reason}
                </p>
                {reviewProposal.kind === "policy-change" ? (
                  <div className="grid grid-cols-2 gap-2" aria-label="制度変更の前後">
                    <p className="border border-line bg-card p-2 text-[13px] leading-5">
                      現在
                      <strong className="mt-0.5 block text-[15px] font-bold">初期30%</strong>
                    </p>
                    <p className="border border-line bg-select-bg p-2 text-[13px] leading-5">
                      提案
                      <strong className="mt-0.5 block text-[15px] font-bold">初期100%</strong>
                    </p>
                  </div>
                ) : (
                  <p className="text-[14px] leading-6">
                    対象の記録と理由を確認します。可決しても、この案だけで金額は変わりません。
                  </p>
                )}
                <button
                  type="button"
                  onClick={onPrepareVote}
                  className={primaryButtonClass(true)}
                >
                  内容を確認して議決へ進む
                </button>
              </>
            ) : !currentProposal ? (
              <form
                className="flex flex-col gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  onCreateProposal();
                }}
              >
                <h3 className="text-[15px] font-bold leading-6">提案する</h3>
                <label className="flex flex-col gap-1 text-[13px] font-semibold leading-5">
                  提案の種類
                  <select
                    className="min-h-11 border border-line bg-card px-3 text-[14px] font-normal text-text"
                    value={proposalKind}
                    onChange={(event) =>
                      setProposalKind(event.target.value as ProposalKind)
                    }
                  >
                    <option value="policy-change">初期の分配割合を100%にする</option>
                    <option value="late-review">後から確認された成果を見直す</option>
                  </select>
                </label>
                <p className="text-[12px] leading-5">
                  {proposalKind === "policy-change"
                    ? "可決した場合、投票の次の時点から適用します。すでに確定した支払いは変わりません。"
                    : "この案は記録の確認を始めます。金額や投票の重みは変えません。"}
                </p>
                <label className="flex flex-col gap-1 text-[13px] font-semibold leading-5">
                  提案する理由
                  <textarea
                    className="min-h-20 border border-line bg-card px-3 py-2 text-[14px] font-normal leading-6 text-text"
                    value={proposalReason}
                    onChange={(event) => setProposalReason(event.target.value)}
                    placeholder="何を確かめたいか書いてください"
                  />
                </label>
                <button
                  type="submit"
                  disabled={!proposalReason.trim()}
                  className={primaryButtonClass(Boolean(proposalReason.trim()))}
                >
                  議案を登録して確認する
                </button>
              </form>
            ) : (
              <p className="text-[14px] leading-6">いまは投票中です。投票の画面へ進んでください。</p>
            )}
          </div>
        ) : null}

        {phoneView === "vote" ? (
          <div className="flex flex-col gap-2">
            <h3 className="text-[15px] font-bold leading-6">投票する案</h3>
            {currentProposal ? (
              <>
                <p className="text-[14px] leading-6">
                  {currentProposal.target}：{currentProposal.reason}
                </p>
                <p className="text-[12px] leading-5">
                  体験用の可決条件：提案時点の在籍者の過半数が賛成
                </p>
                <div className="border-t border-line pt-2">
                  <p className="text-[12px] font-semibold leading-5">
                    参考：確認成果（票の強さには使いません）
                  </p>
                  {snapshot.weightInputs.length ? (
                    <ul className="mt-1 grid gap-0.5 text-[13px] leading-5">
                      {snapshot.weightInputs.map((row) => (
                        <li key={`${row.participantId}-${row.outcomeId}`}>
                          {row.participantId}　{weightOutcomeLabel(row.outcomePoints)}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[12px] leading-5">まだ確認されていません。</p>
                  )}
                </div>
                <label className="flex flex-col gap-1 text-[13px] font-semibold leading-5">
                  意思
                  <select
                    className="min-h-11 border border-line bg-card px-3 text-[14px] font-normal text-text"
                    value={stance}
                    onChange={(event) => setStance(event.target.value as "yes" | "no")}
                  >
                    <option value="yes">賛成</option>
                    <option value="no">反対</option>
                  </select>
                </label>
                <button
                  type="button"
                  disabled={!voterId}
                  onClick={onVote}
                  className={primaryButtonClass(Boolean(voterId))}
                >
                  この内容で投票する
                </button>
              </>
            ) : (
              <p className="text-[14px] leading-6">投票できる議案はまだありません。</p>
            )}
          </div>
        ) : null}

        {phoneView === "appeal" ? (
          <div className="flex flex-col gap-2">
            <h3 className="text-[15px] font-bold leading-6">異議を出す</h3>
            {!hasPipeline ? (
              <p className="text-[14px] leading-6">
                成果が確認されるまで、異議の対象はまだありません。
              </p>
            ) : (
              <form
                className="flex flex-col gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  onAppealSubmit();
                }}
              >
                <p className="text-[12px] leading-5">
                  出しただけでは、金額も将来係数も変わりません。
                </p>
                <label className="flex flex-col gap-1 text-[13px] font-semibold leading-5">
                  対象
                  <select
                    className="min-h-11 border border-line bg-card px-3 py-2 text-[14px] font-normal text-text"
                    value={appealTargetKey}
                    onChange={(event) => setAppealTargetKey(event.target.value)}
                  >
                    <option value="">選択してください</option>
                    {appealTargets
                      .filter((target) => !voterId || target.participantId === voterId)
                      .map((target) => (
                        <option key={target.key} value={target.key}>
                          {target.label}
                        </option>
                      ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-[13px] font-semibold leading-5">
                  理由
                  <textarea
                    className="min-h-20 border border-line bg-card px-3 py-2 text-[14px] font-normal leading-6 text-text"
                    value={appealReason}
                    onChange={(event) => setAppealReason(event.target.value)}
                    placeholder="確認したい前提を書く"
                  />
                </label>
                <button
                  type="submit"
                  disabled={!canSubmitAppeal}
                  className={primaryButtonClass(canSubmitAppeal)}
                >
                  {canSubmitAppeal ? "記録する" : "対象と理由が必要"}
                </button>
                {appealFeedback ? (
                  <p className="text-[14px] font-semibold leading-6 text-link" role="status">
                    {appealFeedback}
                  </p>
                ) : null}
              </form>
            )}
          </div>
        ) : null}

        {phoneView === "mypage" ? (
          <div className="flex flex-col gap-2">
            <h3 className="text-[15px] font-bold leading-6">自分の将来係数</h3>
            <p className="text-[12px] leading-5">
              円の支払とは別の変数です。体験用の値です。
            </p>
            {ownCoefficient ? (
              <>
                <p className="text-[2rem] font-bold leading-none tabular-nums text-link">
                  {coefficientLabel(ownCoefficient.coefficientMilli)}
                </p>
                <p className="text-[14px] font-semibold leading-6">
                  {futureCoefficientStatusLabel(ownCoefficient.status)}
                </p>
              </>
            ) : (
              <p className="text-[14px] leading-6">
                操作する人を選ぶと、自分の将来係数が見えます。
              </p>
            )}
          </div>
        ) : null}

        {currentDecision ? (
          <p className="border-l-4 border-link bg-select-bg p-2 text-[13px] font-bold leading-5" role="status">
            前回の結果：{currentDecision.passed ? "可決" : "否決"}　賛成 {currentDecision.yes}
            人／反対 {currentDecision.no}人
          </p>
        ) : null}
        <ActionFeedbackPanel feedback={actionFeedback} />
      </div>
      <nav
        aria-label="メインメニュー"
        className="grid shrink-0 grid-cols-4 border-t border-line bg-card"
      >
        {(
          [
            ["home", "ホーム"],
            ["activity", "活動"],
            ["vote", "投票"],
            ["mypage", "マイページ"],
          ] as const
        ).map(([view, label]) => {
          const current = phoneView === view;
          return (
            <button
              key={view}
              type="button"
              aria-current={current ? "page" : undefined}
              onClick={() => setPhoneView(view)}
              className={`min-h-12 px-1 py-2 text-[12px] font-semibold ${
                current ? "bg-select-bg text-link" : "text-text"
              }`}
            >
              {label}
            </button>
          );
        })}
      </nav>
    </section>
  );
}
