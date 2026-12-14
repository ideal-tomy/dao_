import type {
  AsOfMonth,
  MembershipStatus,
  ScenarioParticipant,
} from "../domain";

export function membershipAt(
  participant: ScenarioParticipant,
  asOf: AsOfMonth,
): MembershipStatus {
  const exit = participant.exitMonth;
  if (exit !== undefined && asOf >= exit) {
    return "exited";
  }
  return "active";
}