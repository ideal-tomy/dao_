import type {
  AsOfMonth,
  EvaluationInput,
  EvaluationResult,
  PolicyParams,
  ScenarioParticipant,
  TimelineEvent,
  ValidityAppeal,
} from "../domain";
import { evaluate } from "./evaluate";
import { applyCurrentRules } from "./applyCurrentRules";

export type ProposalKind = "validity-appeal" | "policy-change" | "late-review";
export type ProposalStatus = "pending" | "ready-for-vote";

export type Proposal = {
  id: string;
  kind: ProposalKind;
  target: string;
  reason: string;
  author: "mock" | "human";
  recordedMonth: AsOfMonth;
  status: ProposalStatus;
  appeal?: ValidityAppeal;
  earlyPermille?: 1000;
};

export type Ballot = {
  proposalId: string;
  participantId: string;
  stance: "yes" | "no";
  recordedMonth: AsOfMonth;
};

export type GovernanceDecision = {
  proposal: Proposal;
  asOf: AsOfMonth;
  eligibleIds: string[];
  ballots: Ballot[];
  yes: number;
  no: number;
  unvoted: number;
  passed: boolean;
};

export type RuleEdition = {
  earlyPermille: 300 | 1000;
  effectiveAfter: AsOfMonth;
  decisionId: string;
};

export type GovernanceState = {
  proposals: Proposal[];
  ballots: Ballot[];
  decisions: GovernanceDecision[];
  editions: RuleEdition[];
  log: string[];
};

export const initialGovernanceState = (): GovernanceState => ({
  proposals: [],
  ballots: [],
  decisions: [],
  editions: [{ earlyPermille: 300, effectiveAfter: 0, decisionId: "current" }],
  log: [],
});

export function activeParticipantsAt(
  participants: ScenarioParticipant[],
  asOf: AsOfMonth,
) {
  return participants.filter(
    (participant) =>
      participant.exitMonth === undefined || asOf < participant.exitMonth,
  );
}

export function createGovernanceProposal(
  state: GovernanceState,
  input: Omit<Proposal, "id" | "status">,
) {
  if (!input.reason.trim()) throw Error("理由を書いてください。");
  if (
    state.proposals.some(
      (proposal) =>
        proposal.kind === input.kind &&
        proposal.target === input.target &&
        proposal.recordedMonth === input.recordedMonth,
    )
  ) {
    throw Error("同じ内容の提案を確認中です。");
  }
  if (input.kind === "policy-change" && input.earlyPermille !== 1000) {
    throw Error("体験で提案できるのは初期100%への変更です。");
  }

  const proposal: Proposal = {
    ...input,
    id: `proposal-${state.proposals.length + 1}`,
    reason: input.reason.trim(),
    status: "pending",
  };
  return {
    state: {
      ...state,
      proposals: [...state.proposals, proposal],
      log: [...state.log, `${input.recordedMonth}か月目に提案を記録`],
    },
    proposal,
  };
}

export function prepareForVote(state: GovernanceState, id: string) {
  const proposal = state.proposals.find((item) => item.id === id);
  if (!proposal) throw Error("提案が見つかりません。");
  const ready: Proposal = { ...proposal, status: "ready-for-vote" };
  return {
    ...state,
    proposals: state.proposals.map((item) => (item.id === id ? ready : item)),
    log: [...state.log, "議案の内容を確認"],
  };
}

export function castBallot(
  state: GovernanceState,
  participants: ScenarioParticipant[],
  proposalId: string,
  participantId: string,
  stance: Ballot["stance"],
  asOf: AsOfMonth,
) {
  const proposal = state.proposals.find((item) => item.id === proposalId);
  if (state.decisions.some((item) => item.proposal.id === proposalId)) {
    throw Error("この議案の投票は終了しました。");
  }
  if (!proposal || proposal.status !== "ready-for-vote") {
    throw Error("議案を確認してから投票してください。");
  }
  if (!activeParticipantsAt(participants, asOf).some((p) => p.id === participantId)) {
    throw Error("この時点では投票できません。");
  }
  if (state.ballots.some((ballot) => ballot.proposalId === proposalId && ballot.participantId === participantId)) {
    throw Error("この人は投票済みです。");
  }
  if (asOf < proposal.recordedMonth) {
    throw Error("提案より前の時点には投票できません。");
  }

  const ballot: Ballot = { proposalId, participantId, stance, recordedMonth: asOf };
  const ballots = [...state.ballots, ballot];
  const eligible = activeParticipantsAt(participants, asOf);
  const counted = ballots.filter(
    (item) =>
      item.proposalId === proposalId &&
      eligible.some((participant) => participant.id === item.participantId),
  );
  const yes = counted.filter((item) => item.stance === "yes").length;
  const no = counted.filter((item) => item.stance === "no").length;
  const unvoted = eligible.length - yes - no;
  const complete = unvoted === 0;
  const passed = yes > eligible.length / 2;
  const decision: GovernanceDecision = {
    proposal,
    asOf,
    eligibleIds: eligible.map((participant) => participant.id),
    ballots: counted,
    yes,
    no,
    unvoted,
    passed,
  };
  const editions =
    complete && passed && proposal.kind === "policy-change" && asOf < 36
      ? [
          ...state.editions,
          { earlyPermille: 1000 as const, effectiveAfter: asOf, decisionId: proposal.id },
        ]
      : state.editions;

  return {
    state: {
      ...state,
      ballots,
      decisions: complete ? [...state.decisions, decision] : state.decisions,
      editions,
      log: [
        ...state.log,
        `${participantId}さんが${stance === "yes" ? "賛成" : "反対"}に投票`,
      ],
    },
    decision: complete ? decision : null,
  };
}

export function earlyPermilleAt(editions: RuleEdition[], asOf: AsOfMonth) {
  const latest = editions
    .filter((edition) => asOf > edition.effectiveAfter)
    .reduce<RuleEdition | undefined>(
      (current, edition) =>
        current === undefined || edition.effectiveAfter >= current.effectiveAfter
          ? edition
          : current,
      undefined,
    );
  return latest?.earlyPermille ?? 300;
}

export function evaluateGovernance(
  events: TimelineEvent[],
  input: Omit<EvaluationInput, "events" | "asOf" | "policy">,
  policy: PolicyParams,
  editions: RuleEdition[],
  asOf: AsOfMonth,
): EvaluationResult {
  const earlyPermille = earlyPermilleAt(editions, asOf);
  const { input: base } = applyCurrentRules(events, asOf, {
    ...policy,
    earlyPermille,
  });
  // Keep timeline-derived observations authoritative even when the caller
  // passes an empty observations list from a view model.
  return evaluate({
    ...base,
    participants: input.participants ?? base.participants,
    policy: { ...policy, earlyPermille },
    asOf,
  });
}

export function proposeAppeal(state: GovernanceState, appeal: ValidityAppeal) {
  return createGovernanceProposal(state, {
    kind: "validity-appeal",
    target: appeal.targetId,
    reason: appeal.reason,
    author: appeal.author,
    recordedMonth: appeal.recordedMonth,
    appeal,
  });
}
