import type { Festival, RegionMode } from "./festival-types";

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const MONTHS_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const DAYS_LONG = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export function parseYmd(ymd: string): { year: number; month: number; day: number } {
  const parts = ymd.split("-");
  return {
    year: Number(parts[0] ?? 2026),
    month: Number(parts[1] ?? 1),
    day: Number(parts[2] ?? 1),
  };
}

export function toYmd(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function ymdToUtcMs(ymd: string): number {
  const { year, month, day } = parseYmd(ymd);
  return Date.UTC(year, month - 1, day);
}

export function addDaysYmd(ymd: string, days: number): string {
  const ms = ymdToUtcMs(ymd) + days * 86_400_000;
  const d = new Date(ms);
  return toYmd(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
}

export function diffDaysYmd(fromYmd: string, toTargetYmd: string): number {
  return Math.round((ymdToUtcMs(toTargetYmd) - ymdToUtcMs(fromYmd)) / 86_400_000);
}

export function getWeekday(ymd: string): number {
  return new Date(ymdToUtcMs(ymd)).getUTCDay();
}

export function getTodayYmd(region: RegionMode = "india"): string {
  const tz = region === "india" ? "Asia/Kolkata" : undefined;
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "11";
  const d = parts.find((p) => p.type === "day")?.value ?? "29";
  return `${y}-${m}-${d}`;
}

export function hasAnyAbroadDate(festivals: readonly Festival[]): boolean {
  return festivals.some((f) => Boolean(f.abroad_start_date));
}

export function getEffectiveDates(
  festival: Festival,
  region: RegionMode,
): { start: string | null; end: string | null; isAbroadAdjusted: boolean } {
  if (region === "abroad" && festival.abroad_start_date) {
    return {
      start: festival.abroad_start_date,
      end: festival.abroad_end_date ?? festival.end_date,
      isAbroadAdjusted: true,
    };
  }
  return {
    start: festival.start_date,
    end: festival.end_date,
    isAbroadAdjusted: false,
  };
}

/** Expand recurring weekday festivals (e.g. Manabasa Gurubara Thursdays) into individual YYYY-MM-DD dates. */
export function getOccurrenceDates(festival: Festival, region: RegionMode): string[] {
  const { start, end } = getEffectiveDates(festival, region);
  if (!start) return [];
  if (festival.recurrence_weekday !== null && end && end >= start) {
    const dates: string[] = [];
    let cur = start;
    while (cur <= end) {
      if (getWeekday(cur) === festival.recurrence_weekday) {
        dates.push(cur);
      }
      cur = addDaysYmd(cur, 1);
    }
    return dates.length > 0 ? dates : [start];
  }
  return [start];
}

export function isFestivalUpcoming(
  festival: Festival,
  todayYmd: string,
  region: RegionMode,
): boolean {
  const { start, end } = getEffectiveDates(festival, region);
  if (!start) return false;
  const effectiveEnd = end ?? start;
  return effectiveEnd >= todayYmd;
}

/** Returns the next active or upcoming date for countdown purposes. */
export function getNextOccurrenceDate(
  festival: Festival,
  todayYmd: string,
  region: RegionMode,
): string | null {
  const { start, end } = getEffectiveDates(festival, region);
  if (!start) return null;
  const effectiveEnd = end ?? start;
  if (effectiveEnd < todayYmd) return null;

  if (festival.recurrence_weekday !== null) {
    const occurrences = getOccurrenceDates(festival, region);
    return occurrences.find((d) => d >= todayYmd) ?? null;
  }
  if (start <= todayYmd && effectiveEnd >= todayYmd) {
    return todayYmd;
  }
  return start;
}

export function formatShortDate(ymd: string): string {
  const { month, day } = parseYmd(ymd);
  return `${day} ${MONTHS_SHORT[month - 1] ?? ""}`;
}

export function formatFullDateWithDay(ymd: string): string {
  const { year, month, day } = parseYmd(ymd);
  const wd = DAYS_SHORT[getWeekday(ymd)] ?? "";
  return `${wd}, ${day} ${MONTHS_SHORT[month - 1] ?? ""} ${year}`;
}

export function formatLongDateWithDay(ymd: string): string {
  const { year, month, day } = parseYmd(ymd);
  const wd = DAYS_LONG[getWeekday(ymd)] ?? "";
  return `${wd}, ${day} ${MONTHS_LONG[month - 1] ?? ""} ${year}`;
}

export function formatFestivalDateRange(festival: Festival, region: RegionMode): string {
  const { start, end } = getEffectiveDates(festival, region);
  if (!start) return "2027 date coming soon";
  if (!end || end === start) return formatFullDateWithDay(start);

  const s = parseYmd(start);
  const e = parseYmd(end);
  if (s.year === e.year && s.month === e.month) {
    return `${s.day}–${e.day} ${MONTHS_SHORT[s.month - 1] ?? ""} ${s.year}`;
  }
  return `${s.day} ${MONTHS_SHORT[s.month - 1] ?? ""} – ${e.day} ${MONTHS_SHORT[e.month - 1] ?? ""} ${e.year}`;
}

export function formatMonthHeading(ymd: string): string {
  const { year, month } = parseYmd(ymd);
  return `${MONTHS_LONG[month - 1] ?? ""} ${year}`;
}

export function groupUpcomingByMonth(
  festivals: readonly Festival[],
  todayYmd: string,
  region: RegionMode,
): {
  upcomingGroups: Array<{ monthKey: string; label: string; items: Festival[] }>;
  comingSoon: Festival[];
  nextFestival: { festival: Festival; nextDate: string; daysAway: number } | null;
} {
  const upcoming: Array<{ festival: Festival; sortDate: string; nextDate: string }> = [];
  const comingSoon: Festival[] = [];

  for (const festival of festivals) {
    if (isFestivalUpcoming(festival, todayYmd, region)) {
      const { start } = getEffectiveDates(festival, region);
      const nextDate = getNextOccurrenceDate(festival, todayYmd, region) ?? start!;
      upcoming.push({ festival, sortDate: start!, nextDate });
    } else {
      comingSoon.push(festival);
    }
  }

  upcoming.sort((a, b) => a.sortDate.localeCompare(b.sortDate));
  comingSoon.sort((a, b) => a.sort_order - b.sort_order);

  const groupMap = new Map<string, { monthKey: string; label: string; items: Festival[] }>();
  for (const entry of upcoming) {
    const monthKey = entry.sortDate.slice(0, 7);
    const existing = groupMap.get(monthKey);
    if (existing) {
      existing.items.push(entry.festival);
    } else {
      groupMap.set(monthKey, {
        monthKey,
        label: formatMonthHeading(entry.sortDate),
        items: [entry.festival],
      });
    }
  }

  const byNext = [...upcoming].sort((a, b) => a.nextDate.localeCompare(b.nextDate));
  const first = byNext[0];
  const nextFestival = first
    ? {
        festival: first.festival,
        nextDate: first.nextDate,
        daysAway: Math.max(0, diffDaysYmd(todayYmd, first.nextDate)),
      }
    : null;

  return {
    upcomingGroups: Array.from(groupMap.values()),
    comingSoon,
    nextFestival,
  };
}