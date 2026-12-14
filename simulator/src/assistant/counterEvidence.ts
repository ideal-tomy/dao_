import type { ProposalOptionId } from "./types";
import { formatSignedYen } from "@/features/simulator/experience/format";

export function counterEvidenceForOption(
  id: ProposalOptionId,
  compareBA: number,
): string {
  switch (id) {
    case "maintain":
      return "現在の条件を維持するため、支払額は変わりません。";
    case "early-30":
      return "Aさんの成果が35点の場合など、成果を含めてもBさんの差引額が多くなることがあります。";
    case "early-50":
      return "活動と成果を同じ割合にしても、2人の差引額が同じになるとは限りません。";
    case "cap-60":
      return `上限は成果の点数には適用されません。差引額を比較すると、BさんとAさんの差は${formatSignedYen(compareBA)}です。`;
    default:
      return "";
  }
}