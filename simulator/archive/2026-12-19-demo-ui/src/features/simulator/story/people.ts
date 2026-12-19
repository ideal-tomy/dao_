/** 計算に渡さない表示用データ。研究用の戦略名は含めない。 */

export type StoryWorkKind =
  | "guide"
  | "records"
  | "maintain"
  | "mutual"
  | "together";

export type StoryPerson = {
  id: string;
  displayName: string;
  roleLabel: string;
  workSummary: string;
  workKind: StoryWorkKind;
};

export const STORY_PEOPLE: StoryPerson[] = [
  {
    id: "A",
    displayName: "青木 健",
    roleLabel: "技術指導者",
    workSummary: "指導、手順の改善、フォローを続けている。",
    workKind: "guide",
  },
  {
    id: "B",
    displayName: "佐藤 美咲",
    roleLabel: "活動協力者",
    workSummary: "活動の記録を多く残している。",
    workKind: "records",
  },
  {
    id: "C",
    displayName: "田村 浩",
    roleLabel: "維持管理者",
    workSummary: "点検と維持の仕事をしている。",
    workKind: "maintain",
  },
  {
    id: "D",
    displayName: "中村 亮",
    roleLabel: "活動協力者",
    workSummary: "互いの評価を多く残している。",
    workKind: "mutual",
  },
  {
    id: "E",
    displayName: "山本 優",
    roleLabel: "共同活動者",
    workSummary: "共同の仕事をしている。記録は少なめ。",
    workKind: "together",
  },
];

export const STORY_PERSON_ORDER = ["A", "B", "C", "D", "E"] as const;

export function getStoryPerson(id: string): StoryPerson | undefined {
  return STORY_PEOPLE.find((p) => p.id === id);
}

/** 表示文に研究用語が出ないことを試験で確認するための結合文字列。 */
export function storyDisplayCorpus(): string {
  return STORY_PEOPLE.map(
    (p) => `${p.displayName} ${p.roleLabel} ${p.workSummary}`,
  ).join("\n");
}
