import { addDaysYmd, getEffectiveDates, getOccurrenceDates } from "./festival-dates";
import type { Festival, RegionMode } from "./festival-types";

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function formatIcsDate(ymd: string): string {
  return ymd.replace(/-/g, "");
}

function buildEventBlock(params: {
  uid: string;
  summary: string;
  description: string;
  dtStartYmd: string;
  dtEndExclusiveYmd: string;
  includeAlarms: boolean;
}): string {
  const lines = [
    "BEGIN:VEVENT",
    `UID:${params.uid}`,
    `DTSTAMP:20261129T000000Z`,
    `DTSTART;VALUE=DATE:${formatIcsDate(params.dtStartYmd)}`,
    `DTEND;VALUE=DATE:${formatIcsDate(params.dtEndExclusiveYmd)}`,
    `SUMMARY:${escapeIcsText(params.summary)}`,
    `DESCRIPTION:${escapeIcsText(params.description)}`,
  ];

  if (params.includeAlarms) {
    // Evening before at 7:00 PM (5 hours before midnight of festival day)
    lines.push(
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeIcsText(`Tomorrow is ${params.summary} — time to prepare.`)}`,
      "TRIGGER:-PT5H",
      "END:VALARM",
    );
    // Morning of the festival at 7:00 AM (7 hours after midnight)
    lines.push(
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeIcsText(`Subha ${params.summary} — Jai Jagannath.`)}`,
      "TRIGGER:PT7H",
      "END:VALARM",
    );
  }

  lines.push("END:VEVENT");
  return lines.join("\r\n");
}

export function buildFestivalEvents(
  festival: Festival,
  region: RegionMode,
  includeAlarms: boolean,
): string[] {
  const { start, end } = getEffectiveDates(festival, region);
  if (!start) return [];

  const summary = `${festival.name_en} (${festival.name_or})`;
  const description = festival.recurrence_note
    ? `${festival.one_line_meaning}\n${festival.recurrence_note}`
    : festival.one_line_meaning;

  if (festival.recurrence_weekday !== null && end && end >= start) {
    const occurrences = getOccurrenceDates(festival, region);
    return occurrences.map((occ, idx) =>
      buildEventBlock({
        uid: `${festival.slug}-${occ}-${region}@teraparba.app`,
        summary: `${summary} · Week ${idx + 1}`,
        description,
        dtStartYmd: occ,
        dtEndExclusiveYmd: addDaysYmd(occ, 1),
        includeAlarms,
      }),
    );
  }

  const endExclusive = addDaysYmd(end ?? start, 1);
  return [
    buildEventBlock({
      uid: `${festival.slug}-${start}-${region}@teraparba.app`,
      summary,
      description,
      dtStartYmd: start,
      dtEndExclusiveYmd: endExclusive,
      includeAlarms,
    }),
  ];
}

export function generateSingleFestivalIcs(festival: Festival, region: RegionMode): string {
  const events = buildFestivalEvents(festival, region, true);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Tera Parba//Odia Festivals//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    ...events,
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

export function generateAllFestivalsIcs(
  festivals: readonly Festival[],
  region: RegionMode,
  todayYmd: string,
): string {
  const events: string[] = [];
  for (const festival of festivals) {
    const { start, end } = getEffectiveDates(festival, region);
    if (!start) continue;
    if ((end ?? start) < todayYmd) continue;
    events.push(...buildFestivalEvents(festival, region, true));
  }
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Tera Parba//Odia Festivals//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:Tera Parba — Odia Festivals",
    "X-WR-CALDESC:Odia pujas and festivals from the family panji",
    ...events,
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

export function downloadFestivalIcs(festival: Festival, region: RegionMode): void {
  const content = generateSingleFestivalIcs(festival, region);
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${festival.slug}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}