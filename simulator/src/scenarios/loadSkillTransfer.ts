import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { SkillTransferScenario } from "./types";

const EXPECTED_PARTICIPANT_COUNT = 5;
const EXPECTED_RATE = 10;
const EXPECTED_POOL = 5000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function assertScenario(value: unknown): SkillTransferScenario {
  if (!isRecord(value)) {
    throw new Error("scenario JSON must be an object");
  }

  if (typeof value.scenarioId !== "string") {
    throw new Error("scenarioId is required");
  }
  if (typeof value.ratePerPoint !== "number") {
    throw new Error("ratePerPoint is required");
  }
  if (typeof value.poolBudget !== "number") {
    throw new Error("poolBudget is required");
  }
  if (!Array.isArray(value.participants)) {
    throw new Error("participants must be an array");
  }
  if (!Array.isArray(value.observations)) {
    throw new Error("observations must be an array");
  }
  if (!isRecord(value.researchOnly)) {
    throw new Error("researchOnly must be an object");
  }

  return value as SkillTransferScenario;
}

/** 親フォルダの scenario_skill_transfer_v01.json を複製せず読む。 */
export function resolveSkillTransferPath(): string {
  return join(process.cwd(), "..", "scenario_skill_transfer_v01.json");
}

export function loadSkillTransferScenario(
  path = resolveSkillTransferPath(),
): SkillTransferScenario {
  const raw = JSON.parse(readFileSync(path, "utf8")) as unknown;
  const scenario = assertScenario(raw);

  if (scenario.participants.length !== EXPECTED_PARTICIPANT_COUNT) {
    throw new Error(
      `expected ${EXPECTED_PARTICIPANT_COUNT} participants, got ${scenario.participants.length}`,
    );
  }
  if (scenario.ratePerPoint !== EXPECTED_RATE) {
    throw new Error(
      `expected ratePerPoint ${EXPECTED_RATE}, got ${scenario.ratePerPoint}`,
    );
  }
  if (scenario.poolBudget !== EXPECTED_POOL) {
    throw new Error(
      `expected poolBudget ${EXPECTED_POOL}, got ${scenario.poolBudget}`,
    );
  }

  return scenario;
}
