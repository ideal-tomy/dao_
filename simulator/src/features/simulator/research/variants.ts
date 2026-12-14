import type { SkillTransferDataVariant } from "@/scenarios/variants";

export const DATA_VARIANT_OPTIONS: {
  id: SkillTransferDataVariant;
  label: string;
  description: string;
}[] = [
  {
    id: "baseline",
    label: "基準",
    description: "Aさんの成果は90点、Bさんは10点です。",
  },
  {
    id: "a-outcome-35",
    label: "Aさんの成果を35点に変更",
    description: "他の4人は基準と同じ点数です。",
  },
  {
    id: "b-outcome-40",
    label: "Bさんの成果を40点に変更",
    description: "他の4人は基準と同じ点数です。",
  },
];

export function dataVariantLabel(variant: SkillTransferDataVariant): string {
  return DATA_VARIANT_OPTIONS.find((v) => v.id === variant)?.label ?? variant;
}