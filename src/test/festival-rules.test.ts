import { describe, expect, it } from "vitest";
import {
  getOccurrenceDates,
  groupUpcomingByMonth,
  hasAnyAbroadDate,
} from "@/lib/festival-dates";
import { generateSingleFestivalIcs } from "@/lib/ics";
import type { Festival } from "@/lib/festival-types";

const makeFestival = (overrides: Partial<Festival>): Festival => ({
  id: "1",
  slug: "sample",
  name_en: "Sample",
  name_or: "ନମୁନା",
  start_date: "2026-12-01",
  end_date: null,
  abroad_start_date: null,
  abroad_end_date: null,
  recurrence_weekday: null,
  recurrence_note: null,
  season: "Margashira",
  one_line_meaning: "Meaning",
  explanation: "Explanation",
  steps: [],
  checklist: [],
  food_ideas: [],
  family_reviewed: false,
  sort_order: 1,
  ...overrides,
});

describe("Odia festival panji rules", () => {
  it("hides the India/abroad toggle until at least one festival has an abroad date", () => {
    const indiaOnly = [makeFestival({ slug: "prathamastami", start_date: "2026-12-01" })];
    expect(hasAnyAbroadDate(indiaOnly)).toBe(false);

    const withAbroad = [
      ...indiaOnly,
      makeFestival({ slug: "makar", start_date: "2027-01-14", abroad_start_date: "2027-01-13" }),
    ];
    expect(hasAnyAbroadDate(withAbroad)).toBe(true);
  });

  it("moves passed 2026 festivals to comingSoon instead of upcoming and picks the next festival", () => {
    const festivals = [
      makeFestival({ slug: "kartika-purnima", name_en: "Kartika Purnima", start_date: "2026-11-24", sort_order: 1 }),
      makeFestival({ slug: "prathamastami", name_en: "Prathamastami", start_date: "2026-12-01", sort_order: 2 }),
      makeFestival({ slug: "makar-sankranti", name_en: "Makar Sankranti", start_date: "2027-01-14", sort_order: 3 }),
    ];

    const result = groupUpcomingByMonth(festivals, "2026-11-29", "india");
    expect(result.nextFestival?.festival.slug).toBe("prathamastami");
    expect(result.nextFestival?.daysAway).toBe(2);
    expect(result.upcomingGroups.map((g) => g.label)).toEqual(["December 2026", "January 2027"]);
    expect(result.comingSoon.map((f) => f.slug)).toEqual(["kartika-purnima"]);
  });

  it("expands Manabasa Gurubara into all four Thursdays between 3 Dec and 24 Dec 2026", () => {
    const manabasa = makeFestival({
      slug: "manabasa-gurubara",
      name_en: "Manabasa Gurubara",
      start_date: "2026-12-03",
      end_date: "2026-12-24",
      recurrence_weekday: 4,
    });
    expect(getOccurrenceDates(manabasa, "india")).toEqual([
      "2026-12-03",
      "2026-12-10",
      "2026-12-17",
      "2026-12-24",
    ]);
  });

  it("includes both evening-before and morning VALARM alerts in per-festival .ics files", () => {
    const prathamastami = makeFestival({
      slug: "prathamastami",
      name_en: "Prathamastami",
      name_or: "ପ୍ରଥମାଷ୍ଟମୀ",
      start_date: "2026-12-01",
    });
    const ics = generateSingleFestivalIcs(prathamastami, "india");
    expect(ics).toContain("DTSTART;VALUE=DATE:20261201");
    expect(ics).toContain("DTEND;VALUE=DATE:20261202");
    expect(ics).toContain("TRIGGER:-PT5H");
    expect(ics).toContain("TRIGGER:PT7H");
  });
});