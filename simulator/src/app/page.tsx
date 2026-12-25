import { loadSkillTransferScenario } from "@/scenarios/loadSkillTransfer";
import { scenarioToTimeline } from "@/scenarios/toTimeline";
import { TimelineScreen } from "./TimelineScreen";

export default function Home() {
  const scenario = loadSkillTransferScenario();
  const events = scenarioToTimeline(scenario);

  return (
    <TimelineScreen
      events={events}
      policy={{
        ratePerPoint: scenario.ratePerPoint,
        poolBudget: scenario.poolBudget,
        earlyPermille: 300,
        outcomeObservationMonth: scenario.outcomeObservationMonth,
        proxyPointsCap: null,
      }}
    />
  );
}