import { timelineAt } from "@/engine/timeline";
import { loadSkillTransferScenario } from "@/scenarios/loadSkillTransfer";
import { scenarioToTimeline } from "@/scenarios/toTimeline";
import { AS_OF_OPTIONS } from "./asOfOptions";
import { TimelineScreen } from "./TimelineScreen";

export default function Home() {
  const scenario = loadSkillTransferScenario();
  const events = scenarioToTimeline(scenario);
  const snapshots = AS_OF_OPTIONS.map(({ asOf }) => ({
    asOf,
    events: timelineAt(events, asOf),
  }));

  return <TimelineScreen snapshots={snapshots} />;
}
