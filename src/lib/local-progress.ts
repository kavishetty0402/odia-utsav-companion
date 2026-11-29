import { useCallback, useEffect, useState } from "react";
import type { Festival } from "./festival-types";

const OBSERVED_KEY = "tera-parba:observed:v1";
const CHECKLIST_KEY = "tera-parba:checklists:v1";
const MANABASA_KEY = "tera-parba:manabasa-days:v1";

export interface DevotionalMilestone {
  id: string;
  title: string;
  odiaTitle: string;
  description: string;
  earned: boolean;
  progressLabel: string;
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useLocalProgress() {
  const [hydrated, setHydrated] = useState(false);
  const [observed, setObserved] = useState<string[]>([]);
  const [checklists, setChecklists] = useState<Record<string, number[]>>({});
  const [manabasaDays, setManabasaDays] = useState<string[]>([]);

  useEffect(() => {
    setObserved(readJson<string[]>(OBSERVED_KEY, []));
    setChecklists(readJson<Record<string, number[]>>(CHECKLIST_KEY, {}));
    setManabasaDays(readJson<string[]>(MANABASA_KEY, []));
    setHydrated(true);
  }, []);

  const toggleObserved = useCallback((slug: string) => {
    setObserved((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug];
      window.localStorage.setItem(OBSERVED_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const toggleChecklistItem = useCallback((slug: string, index: number) => {
    setChecklists((prev) => {
      const current = prev[slug] ?? [];
      const nextList = current.includes(index)
        ? current.filter((i) => i !== index)
        : [...current, index];
      const next = { ...prev, [slug]: nextList };
      window.localStorage.setItem(CHECKLIST_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const toggleManabasaDay = useCallback((ymd: string) => {
    setManabasaDays((prev) => {
      const next = prev.includes(ymd) ? prev.filter((d) => d !== ymd) : [...prev, ymd];
      window.localStorage.setItem(MANABASA_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return {
    hydrated,
    observed,
    checklists,
    manabasaDays,
    toggleObserved,
    toggleChecklistItem,
    toggleManabasaDay,
  };
}

export function computeMilestones(
  festivals: readonly Festival[],
  observed: readonly string[],
  manabasaDays: readonly string[],
): DevotionalMilestone[] {
  const observedSet = new Set(observed);
  const bySeason = (season: string) => festivals.filter((f) => f.season === season);

  const margashira = bySeason("Margashira");
  const margashiraDone = margashira.filter((f) => observedSet.has(f.slug)).length;

  const winterSpring = bySeason("Winter & Spring");
  const winterSpringDone = winterSpring.filter((f) => observedSet.has(f.slug)).length;

  const kartika = bySeason("Kartika");
  const kartikaDone = kartika.filter((f) => observedSet.has(f.slug)).length;

  const fullManabasa = observedSet.has("manabasa-gurubara") || manabasaDays.length >= 4;

  return [
    {
      id: "first-lamp",
      title: "First Lamp Lit",
      odiaTitle: "ପ୍ରଥମ ଦୀପ",
      description: "Marked your first Odia festival with intention.",
      earned: observed.length >= 1,
      progressLabel: `${Math.min(observed.length, 1)} of 1`,
    },
    {
      id: "full-manabasa",
      title: "Full Manabasa Month",
      odiaTitle: "ମାଣବସା ଗୁରୁବାର",
      description: "Kept all four Thursdays of Margashira or observed Manabasa Gurubara.",
      earned: fullManabasa,
      progressLabel: fullManabasa ? "Complete" : `${Math.min(manabasaDays.length, 4)} of 4 Thursdays`,
    },
    {
      id: "margashira-warmth",
      title: "Margashira Warmth",
      odiaTitle: "ମାର୍ଗଶିର",
      description: "Observed every festival of Margashira (Prathamastami & Manabasa).",
      earned: margashira.length > 0 && margashiraDone >= margashira.length,
      progressLabel: `${margashiraDone} of ${margashira.length}`,
    },
    {
      id: "winter-spring-keeper",
      title: "Winter & Spring Season",
      odiaTitle: "ଶୀତ ଓ ବସନ୍ତ",
      description: "Observed every festival from Makar Sankranti through Holi.",
      earned: winterSpring.length > 0 && winterSpringDone >= winterSpring.length,
      progressLabel: `${winterSpringDone} of ${winterSpring.length}`,
    },
    {
      id: "kartika-devotion",
      title: "Sacred Kartika",
      odiaTitle: "ପବିତ୍ର କାର୍ତ୍ତିକ",
      description: "Observed three or more Kartika season festivals.",
      earned: kartikaDone >= 3,
      progressLabel: `${Math.min(kartikaDone, 3)} of 3`,
    },
    {
      id: "tera-parba",
      title: "Bara Mase Tera Parba",
      odiaTitle: "ବାର ମାସେ ତେର ପର୍ବ",
      description: "Observed thirteen festivals across the Odia year.",
      earned: observed.length >= 13,
      progressLabel: `${Math.min(observed.length, 13)} of 13`,
    },
  ];
}