"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AsOfMonth } from "@/domain";
import type { SkillTransferScenario } from "@/scenarios/types";
import { nextStoryAsOf } from "./confirmation";

type StoryContextValue = {
  scenario: SkillTransferScenario;
  selectedIds: string[];
  toggleSelected: (id: string) => void;
  clearSelected: () => void;
  asOf: AsOfMonth;
  setAsOf: (month: AsOfMonth) => void;
  advanceMonth: () => void;
};

const StoryContext = createContext<StoryContextValue | null>(null);

export function StoryProvider({
  scenario,
  children,
}: {
  scenario: SkillTransferScenario;
  children: ReactNode;
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [asOf, setAsOf] = useState<AsOfMonth>(0);

  const toggleSelected = useCallback((id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }, []);

  const clearSelected = useCallback(() => {
    setSelectedIds([]);
  }, []);

  const advanceMonth = useCallback(() => {
    setAsOf((prev) => nextStoryAsOf(prev));
  }, []);

  const value = useMemo(
    () => ({
      scenario,
      selectedIds,
      toggleSelected,
      clearSelected,
      asOf,
      setAsOf,
      advanceMonth,
    }),
    [
      scenario,
      selectedIds,
      toggleSelected,
      clearSelected,
      asOf,
      advanceMonth,
    ],
  );

  return (
    <StoryContext.Provider value={value}>{children}</StoryContext.Provider>
  );
}

export function useStory(): StoryContextValue {
  const ctx = useContext(StoryContext);
  if (!ctx) {
    throw new Error("useStory must be used within StoryProvider");
  }
  return ctx;
}
