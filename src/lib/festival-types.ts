export interface FoodIdea {
  name: string;
  note: string;
}

export interface Festival {
  id: string;
  slug: string;
  name_en: string;
  name_or: string;
  start_date: string | null;
  end_date: string | null;
  abroad_start_date: string | null;
  abroad_end_date: string | null;
  recurrence_weekday: number | null;
  recurrence_note: string | null;
  season: string;
  one_line_meaning: string;
  explanation: string;
  steps: string[];
  checklist: string[];
  food_ideas: FoodIdea[];
  family_reviewed: boolean;
  sort_order: number;
}

export type RegionMode = "india" | "abroad";

export function parseFestivalRow(row: {
  id: string;
  slug: string;
  name_en: string;
  name_or: string;
  start_date: string | null;
  end_date: string | null;
  abroad_start_date: string | null;
  abroad_end_date: string | null;
  recurrence_weekday: number | null;
  recurrence_note: string | null;
  season: string;
  one_line_meaning: string;
  explanation: string;
  steps: unknown;
  checklist: unknown;
  food_ideas: unknown;
  family_reviewed: boolean;
  sort_order: number;
}): Festival {
  const steps = Array.isArray(row.steps)
    ? row.steps.filter((s): s is string => typeof s === "string")
    : [];
  const checklist = Array.isArray(row.checklist)
    ? row.checklist.filter((s): s is string => typeof s === "string")
    : [];
  const food_ideas = Array.isArray(row.food_ideas)
    ? row.food_ideas.filter(
        (f): f is FoodIdea =>
          typeof f === "object" &&
          f !== null &&
          typeof (f as Record<string, unknown>)["name"] === "string" &&
          typeof (f as Record<string, unknown>)["note"] === "string",
      )
    : [];

  return {
    id: row.id,
    slug: row.slug,
    name_en: row.name_en,
    name_or: row.name_or,
    start_date: row.start_date,
    end_date: row.end_date,
    abroad_start_date: row.abroad_start_date,
    abroad_end_date: row.abroad_end_date,
    recurrence_weekday: row.recurrence_weekday,
    recurrence_note: row.recurrence_note,
    season: row.season,
    one_line_meaning: row.one_line_meaning,
    explanation: row.explanation,
    steps,
    checklist,
    food_ideas,
    family_reviewed: row.family_reviewed,
    sort_order: row.sort_order,
  };
}

export function formatFestivalsSeedJson(festivals: Festival[]): string {
  const ordered = [...festivals].sort(
    (a, b) => a.sort_order - b.sort_order || a.slug.localeCompare(b.slug),
  );
  const records = ordered.map((f) => ({
    slug: f.slug,
    name_en: f.name_en,
    name_or: f.name_or,
    start_date: f.start_date,
    end_date: f.end_date,
    abroad_start_date: f.abroad_start_date,
    abroad_end_date: f.abroad_end_date,
    recurrence_weekday: f.recurrence_weekday,
    recurrence_note: f.recurrence_note,
    season: f.season,
    one_line_meaning: f.one_line_meaning,
    explanation: f.explanation,
    steps: f.steps,
    checklist: f.checklist,
    food_ideas: f.food_ideas,
    family_reviewed: f.family_reviewed,
    sort_order: f.sort_order,
  }));
  return `${JSON.stringify(records, null, 2)}\n`;
}