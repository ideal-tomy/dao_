export type SkillTransferParticipant = {
  id: string;
  role: string;
  proxyPoints: number;
  actionCost: number;
  exitMonth?: number;
};

export type SkillTransferObservation = {
  participantId: string;
  observedMonth: number;
  confirmedOutcomePoints: number;
};

export type SkillTransferPolicyPreset = {
  id: string;
  earlyShare: number;
};

export type SkillTransferScenario = {
  schemaVersion: string;
  scenarioId: string;
  synthetic: boolean;
  currency: string;
  ratePerPoint: number;
  poolBudget: number;
  outcomeObservationMonth: number;
  policyPresets: SkillTransferPolicyPreset[];
  participants: SkillTransferParticipant[];
  observations: SkillTransferObservation[];
  researchOnly: {
    strategyLabels: Record<string, string>;
    excludeFromEvaluationInputs: boolean;
  };
};
